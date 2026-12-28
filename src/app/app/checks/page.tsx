"use client";

import { useMemo, useState } from "react";
import { api } from "@/lib/api";
import type { AuditResult } from "@/lib/types";
import { useData } from "@/components/app/session";
import { ErrorBox, Loading, PageHead } from "@/components/app/Shell";
import { Empty, Pill, severityTone, statusTone } from "@/components/ui/bits";

const STATUS_LABEL: Record<string, string> = { Pass: "Passed", Fail: "Failed", Warning: "Warning", Manual: "To confirm", "N/A": "Doesn't apply" };
const ORDER = ["Fail", "Warning", "Manual", "Pass", "N/A"];
const SEV = ["Critical", "High", "Medium", "Low"];

function Row({ r }: { r: AuditResult }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="border-b border-line last:border-0">
      <button className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-canvas" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="w-16 shrink-0 font-mono text-xs text-ink-500">{r.check_id}</span>
        <span className="flex-1 text-sm font-medium">{r.title}</span>
        <span className="hidden sm:inline">
          <Pill t={severityTone(r.severity)}>{r.severity}</Pill>
        </span>
        <Pill t={statusTone(r.status)}>{STATUS_LABEL[r.status] || r.status}</Pill>
      </button>
      {open && (
        <div className="space-y-2 bg-canvas px-4 py-3 pl-[5.75rem] text-sm">
          <p>
            <span className="font-medium">Found:</span> <span className="text-ink-700">{r.finding}</span>
          </p>
          {r.status !== "Pass" && r.fix && (
            <p>
              <span className="font-medium">How to fix:</span> <span className="text-ink-700">{r.fix}</span>
            </p>
          )}
          {r.reference && <p className="text-xs text-ink-500">Reference: {r.reference} (draft, for legal review)</p>}
        </div>
      )}
    </li>
  );
}

export default function Checks() {
  const dash = useData(api.dashboard);
  const audit = dash.data?.latest?.name;
  const res = useData(() => (audit ? api.results(audit) : Promise.resolve([] as AuditResult[])), [audit]);
  const [status, setStatus] = useState("open");
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const all = res.data || [];
    return all
      .filter((r) => (status === "open" ? r.status === "Fail" || r.status === "Warning" : status === "all" ? true : r.status === status))
      .filter((r) => !q || `${r.check_id} ${r.title} ${r.category}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || SEV.indexOf(a.severity) - SEV.indexOf(b.severity));
  }, [res.data, status, q]);

  if (dash.loading || res.loading) return <Loading />;
  if (dash.error || res.error) return <ErrorBox error={(dash.error || res.error)!} retry={dash.reload} />;
  if (!audit) return <Empty title="No check-up yet">Run one from the Overview.</Empty>;

  const cats = Array.from(new Set(rows.map((r) => r.category)));
  const count = (s: string) => (res.data || []).filter((r) => (s === "open" ? r.status === "Fail" || r.status === "Warning" : s === "all" || r.status === s)).length;

  return (
    <>
      <PageHead title="Check-up results" sub={`${audit} · ${res.data?.length} checks`} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[
          ["open", "To fix"],
          ["Manual", "To confirm"],
          ["Pass", "Passed"],
          ["all", "All"],
        ].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setStatus(k)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ${status === k ? "bg-brand-500 text-white" : "bg-white text-ink-700 ring-1 ring-line"}`}
          >
            {label} <span className="opacity-70">{count(k)}</span>
          </button>
        ))}
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search checks"
          className="ml-auto w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 sm:w-64"
        />
      </div>
      {rows.length === 0 ? (
        <Empty title="Nothing here">No checks match this filter.</Empty>
      ) : (
        cats.map((c) => (
          <div key={c} className="card mb-4 overflow-hidden">
            <div className="border-b border-line bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink-500">{c}</div>
            <ul>
              {rows
                .filter((r) => r.category === c)
                .map((r) => (
                  <Row key={r.check_id} r={r} />
                ))}
            </ul>
          </div>
        ))
      )}
    </>
  );
}
