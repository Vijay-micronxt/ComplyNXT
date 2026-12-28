"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { getMode, getToken, signOut, type Mode } from "@/lib/auth";

type Session = { mode: Mode; me: { email: string; full_name: string }; logout: () => Promise<void> };
const Ctx = createContext<Session | null>(null);

export function useSession(): Session {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSession outside SessionProvider");
  return s;
}

export function SessionProvider({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);

  const logout = useCallback(async () => {
    await signOut();
    router.replace("/");
  }, [router]);

  useEffect(() => {
    const mode = getMode();
    if (!mode || (mode === "live" && !getToken())) {
      router.replace("/login");
      return;
    }
    api
      .me()
      .then((me) => setSession({ mode, me, logout }))
      .catch(async (e: Error) => {
        await signOut();
        sessionStorage.setItem("complynxt.error", e instanceof ApiError && e.status === 401 ? "Your sign-in has expired. Please log in again." : e.message);
        router.replace("/login");
      });
  }, [router, logout]);

  if (!session) return <>{fallback}</>;
  return <Ctx.Provider value={session}>{children}</Ctx.Provider>;
}

/** Load data for a screen, with loading, error and reload. */
export function useData<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    load()
      .then((data) => live && setState({ data, loading: false }))
      .catch((e: Error) => live && setState({ error: e.message, loading: false }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, ...deps]);
  return {
    ...state,
    reload: () => {
      setState((s) => ({ ...s, loading: true, error: undefined }));
      setN((x) => x + 1);
    },
  };
}
