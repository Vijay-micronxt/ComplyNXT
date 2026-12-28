"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { deskUrl } from "@/lib/config";
import { useData, useSession } from "@/components/app/session";
import { ErrorBox, Loading, PageHead } from "@/components/app/Shell";

export default function GuidePage() {
  const { mode } = useSession();
  const { data, error, loading, reload } = useData(api.guide);
  const [open, setOpen] = useState<string | null>(null);
  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} retry={reload} />;
  if (!data) return null;
  const total = data.steps.length;
  const firstOpen = data.steps.find((s) => !s.done)?.key;
  const current = open ?? firstOpen ?? null;

  return (
    <>
      <PageHead title="Setup guide" sub={`${data.done} of ${total} steps done`} />
      <div className="mb-6 h-2 rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(data.done / Math.max(total, 1)) * 100}%` }} />
      </div>
      <ol className="space-y-3">
        {data.steps.map((s, i) => {
          const href = mode === "live" ? deskUrl(s.route) : null;
          const isOpen = current === s.key;
          return (
            <li key={s.key} className={`card overflow-hidden ${isOpen ? "ring-1 ring-brand-200" : ""}`}>
              <button className="flex w-full items-center gap-4 px-5 py-4 text-left" onClick={() => setOpen(isOpen ? "" : s.key)} aria-expanded={isOpen}>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                    s.done ? "bg-emerald-50 text-ok" : "bg-brand-50 text-brand-600"
                  }`}
                >
                  {s.done ? "✓" : i + 1}
                </span>
                <span className={`flex-1 font-medium ${s.done ? "text-ink-500" : ""}`}>{s.title}</span>
                <span className="text-xs text-ink-500">{s.done ? "Done" : "To do"}</span>
              </button>
              {isOpen && (
                <div className="rise space-y-3 border-t border-line bg-canvas px-5 py-4 pl-[4.25rem] text-sm">
                  <p>
                    <span className="font-medium">Why:</span> <span className="text-ink-700">{s.why}</span>
                  </p>
                  <p>
                    <span className="font-medium">How:</span> <span className="text-ink-700">{s.how}</span>
                  </p>
                  {href && (
                    <a href={href} target="_blank" rel="noreferrer" className="btn-primary">
                      Do this in your ERP ↗
                    </a>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
