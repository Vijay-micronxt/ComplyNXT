"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { config } from "@/lib/config";
import { organisation } from "@/lib/demo";
import { SessionProvider, useSession } from "./session";

const NAV: [string, string, string][] = [
  ["/app", "Overview", "M3 3h6v8H3V3Zm8 0h6v5h-6V3ZM3 13h6v4H3v-4Zm8-3h6v7h-6v-7Z"],
  ["/app/checks", "Check-up", "M10 2 4 4.5v4.8c0 3.7 2.6 7 6 8.2 3.4-1.2 6-4.5 6-8.2V4.5L10 2Zm-1 10.6L6.2 9.8l1.4-1.4L9 9.8l3.4-3.4 1.4 1.4L9 12.6Z"],
  ["/app/requests", "Requests", "M3 4h14v9H6l-3 3V4Zm3 3v2h8V7H6Z"],
  ["/app/breaches", "Breaches", "M10 2 1 18h18L10 2Zm-1 6h2v5H9V8Zm0 6h2v2H9v-2Z"],
  ["/app/consent", "Consent", "M10 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm-1 10.6 5.3-5.3-1.4-1.4L9 9.8 7.1 7.9 5.7 9.3 9 12.6Z"],
  ["/app/services", "Outside services", "M4 4h5v5H4V4Zm7 0h5v5h-5V4ZM4 11h5v5H4v-5Zm7 0h5v5h-5v-5Z"],
  ["/app/guide", "Setup guide", "M4 2h9l3 3v13H4V2Zm3 6v2h6V8H7Zm0 4v2h6v-2H7Z"],
];

function Frame({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { me, mode, logout } = useSession();
  const [menu, setMenu] = useState(false);
  const site = mode === "demo" ? organisation : config.erpnextUrl.replace(/^https?:\/\//, "");
  const initials = me.full_name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const nav = (
    <nav className="space-y-0.5">
      {NAV.map(([href, label, d]) => {
        const active = href === "/app" ? path === "/app" : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setMenu(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
              active ? "bg-brand-50 text-brand-700" : "text-ink-700 hover:bg-canvas hover:text-ink-900"
            }`}
          >
            <svg viewBox="0 0 20 20" className={`h-4 w-4 ${active ? "text-brand-500" : "text-ink-300"}`} fill="currentColor" aria-hidden>
              <path d={d} />
            </svg>
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-white px-3 py-5 lg:flex">
        <Link href="/" className="px-3">
          <Logo />
        </Link>
        <div className="mt-6 flex-1">{nav}</div>
        <div className="rounded-lg bg-canvas px-3 py-2 text-xs text-ink-500">
          <div className="font-medium text-ink-700">{mode === "demo" ? "Demo data" : "Connected site"}</div>
          <div className="truncate">{site}</div>
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-white/95 px-5 backdrop-blur">
          <button className="rounded-md p-1.5 text-ink-700 lg:hidden" aria-label="Menu" onClick={() => setMenu(!menu)}>
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden>
              <path d="M3 5h14v2H3V5Zm0 4h14v2H3V9Zm0 4h14v2H3v-2Z" />
            </svg>
          </button>
          <span className="text-sm text-ink-500 lg:hidden">
            Comply<span className="font-semibold text-brand-500">NXT</span>
          </span>
          <div className="ml-auto flex items-center gap-3">
            {/* TODO: "Open in ERPNext" link to /app/dpdp-dashboard, hidden for now (see README, To do). */}
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-xs font-semibold text-white">{initials}</span>
              <span className="hidden text-sm font-medium sm:inline">{me.full_name}</span>
            </div>
            <button onClick={logout} className="btn-ghost px-3 py-1.5 text-xs">
              {mode === "demo" ? "Leave demo" : "Log out"}
            </button>
          </div>
        </header>
        {menu && <div className="border-b border-line bg-white p-3 lg:hidden">{nav}</div>}
        {mode === "demo" && (
          <div className="border-b border-amber-200 bg-amber-50 px-5 py-2 text-xs text-ink-700">
            You&apos;re looking at made-up data for a sample travel agency. Buttons that would change a real site only pretend.
          </div>
        )}
        <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <SessionProvider fallback={<div className="flex min-h-screen items-center justify-center text-sm text-ink-500">Loading…</div>}>
      <Frame>{children}</Frame>
    </SessionProvider>
  );
}

export function PageHead({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 text-sm text-ink-500">{sub}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export function Loading() {
  return (
    <div className="space-y-4" aria-busy>
      <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-200/70" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl bg-slate-200/70" />
    </div>
  );
}

export function ErrorBox({ error, retry }: { error: string; retry?: () => void }) {
  return (
    <div className="card border-red-200 p-6">
      <div className="font-semibold text-bad">Couldn&apos;t load this</div>
      <p className="mt-1 text-sm text-ink-700">{error}</p>
      {retry && (
        <button className="btn-ghost mt-4" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}
