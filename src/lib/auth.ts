// Sign-in with the ERPNext site's own OAuth 2 provider: authorization code with PKCE.
// Tokens live in this browser tab only (sessionStorage) and are revoked on sign-out.

import { config, redirectUri } from "./config";

const TOKEN_KEY = "complynxt.token";
const FLOW_KEY = "complynxt.flow";
const MODE_KEY = "complynxt.mode";

export type Token = { access_token: string; refresh_token?: string; expires_at: number };

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

function randomString(size = 48): string {
  const bytes = new Uint8Array(size);
  crypto.getRandomValues(bytes);
  return b64url(bytes);
}

async function challengeFor(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return b64url(new Uint8Array(digest));
}

export async function startLogin(next = "/app"): Promise<void> {
  const verifier = randomString(48);
  const state = randomString(16);
  sessionStorage.setItem(FLOW_KEY, JSON.stringify({ verifier, state, next }));
  const params = new URLSearchParams({
    client_id: config.clientId,
    response_type: "code",
    scope: "all openid",
    redirect_uri: redirectUri(),
    state,
    code_challenge: await challengeFor(verifier),
    code_challenge_method: "S256",
  });
  // The ERPNext site is another origin, so this is a full page load, not a Next.js route.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`${config.erpnextUrl}/api/method/frappe.integrations.oauth2.authorize?${params}`);
}

async function tokenRequest(body: Record<string, string>): Promise<Token> {
  const res = await fetch(`${config.erpnextUrl}/api/method/frappe.integrations.oauth2.get_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams(body),
  });
  if (!res.ok) throw new Error(`The site refused the sign-in (${res.status}).`);
  const data = await res.json();
  if (!data.access_token) throw new Error("The site did not return a sign-in token.");
  const token: Token = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
  };
  sessionStorage.setItem(TOKEN_KEY, JSON.stringify(token));
  return token;
}

/** On /auth/callback: check the state, swap the code for a token. Returns where to go next. */
export async function finishLogin(code: string | null, state: string | null, error: string | null): Promise<string> {
  const flow = JSON.parse(sessionStorage.getItem(FLOW_KEY) || "null");
  sessionStorage.removeItem(FLOW_KEY);
  if (error) throw new Error(error === "access_denied" ? "Sign-in was cancelled." : `Sign-in failed: ${error}`);
  if (!flow || !code || state !== flow.state) throw new Error("This sign-in link is not valid any more. Please sign in again.");
  await tokenRequest({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri(),
    client_id: config.clientId,
    code_verifier: flow.verifier,
  });
  setMode("live");
  return flow.next || "/app";
}

export function getToken(): Token | null {
  return JSON.parse(sessionStorage.getItem(TOKEN_KEY) || "null");
}

export async function refreshToken(): Promise<Token | null> {
  const t = getToken();
  if (!t?.refresh_token) return null;
  try {
    return await tokenRequest({ grant_type: "refresh_token", refresh_token: t.refresh_token, client_id: config.clientId });
  } catch {
    return null;
  }
}

export async function signOut(): Promise<void> {
  const t = getToken();
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(MODE_KEY);
  if (t && config.erpnextUrl) {
    try {
      await fetch(`${config.erpnextUrl}/api/method/frappe.integrations.oauth2.revoke_token`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ token: t.access_token }),
      });
    } catch {
      // The token expires on its own within the hour.
    }
  }
}

export type Mode = "live" | "demo";
export const getMode = (): Mode | null => sessionStorage.getItem(MODE_KEY) as Mode | null;
export const setMode = (mode: Mode) => sessionStorage.setItem(MODE_KEY, mode);
