// Settings come from the environment at build time. None of them is a secret: the site URL and the
// OAuth Client ID are public, and the browser never holds a client secret (PKCE is used instead).

export const config = {
  erpnextUrl: (process.env.NEXT_PUBLIC_ERPNEXT_URL || "").replace(/\/+$/, ""),
  clientId: process.env.NEXT_PUBLIC_OAUTH_CLIENT_ID || "",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
};

export const isConfigured = () => Boolean(config.erpnextUrl && config.clientId);

export function redirectUri(): string {
  return `${window.location.origin}/auth/callback/`;
}

/** A desk link on the ERPNext site, from a route like ["List", "DPDP Processor"] or "/app/student". */
export function deskUrl(route: string | string[] | null | undefined): string | null {
  if (!config.erpnextUrl || !route) return null;
  if (typeof route === "string") return route.startsWith("/") ? `${config.erpnextUrl}${route}` : `${config.erpnextUrl}/app/${route}`;
  const [kind, doctype, name] = route;
  if (kind === "List" || kind === "Form") {
    const slug = (doctype || "").toLowerCase().replace(/ /g, "-");
    return `${config.erpnextUrl}/app/${slug}${name ? `/${encodeURIComponent(name)}` : ""}`;
  }
  return `${config.erpnextUrl}/app/${route.join("/")}`;
}
