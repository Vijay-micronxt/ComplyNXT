"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card p-5">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-500">{title}</h2>
      {children}
    </section>
  );
}

export function Field({ label, children }: { label: string; children?: ReactNode }) {
  const empty = children === undefined || children === null || children === "";
  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-3 py-1.5 text-sm">
      <dt className="text-ink-500">{label}</dt>
      <dd className="min-w-0 whitespace-pre-line break-words">{empty ? <span className="text-ink-300">—</span> : children}</dd>
    </div>
  );
}

/** Long free text from the site, or a muted placeholder. */
export function Text({ value, empty = "Not written yet." }: { value?: string | null; empty?: string }) {
  return value ? <p className="whitespace-pre-line text-sm">{value}</p> : <p className="text-sm text-ink-500">{empty}</p>;
}

export function Back({ href, label }: { href: string; label: string }) {
  return (
    <div className="mb-4">
      <Link href={href} className="text-sm font-medium text-brand-600 hover:underline">
        ← {label}
      </Link>
    </div>
  );
}

export function Title({ id, title, sub, badges }: { id: string; title: string; sub?: ReactNode; badges?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="text-xs font-medium text-ink-500">{id}</div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 text-sm text-ink-700">{sub}</p>}
      </div>
      {badges && <div className="flex flex-wrap items-center gap-2">{badges}</div>}
    </div>
  );
}
