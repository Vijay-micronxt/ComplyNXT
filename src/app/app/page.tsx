"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { deskUrl } from "@/lib/config";
import type { Severity } from "@/lib/types";
import { useData, useSession } from "@/components/app/session";
import { ErrorBox, Loading, PageHead } from "@/components/app/Shell";
import { TrendChart } from "@/components/app/TrendChart";
import { Empty, Pill, ScoreRing, Stat, fmtDateTime, hoursUntil, scoreTone, severityTone } from "@/components/ui/bits";

function RunButton({ onDone }: { onDone: () => void }) {
  const [state, setState] = useState<"idle" | "running" | "error">("idle");
  const [msg, setMsg] = useState("");
  async function run() {
    setState("running");
    try {
      await api.runAudit();
      for (let i = 0; i < 90; i++) {
        await new Promise((r) => setTimeout(r, 2000));
        const s = await api.auditStatus();
        if (s?.status === "done") {
          setState("idle");
          onDone();
          return;
        }
        if (s?.status === "failed") throw new Error(s.error || "The check-up failed on the site.");
      }
      throw new Error("Still running. Refresh in a minute.");
    } catch (e) {
      setMsg((e as Error).message);
      setState("error");
    }
  }
  return (
    <div className="flex items-center gap-3">
      {state === "error" && <span className="text-xs text-bad">{msg}</span>}
      <button className="btn-primary" onClick={run} disabled={state === "running"}>
        {state === "running" ? "Running check-up…" : "Run check-up"}
      </button>
    </div>
  );
}

const SEV: Severity[] = ["Critical", "High", "Medium", "Low"];

export default function Overview() {
  const { mode } = useSession();
  const { data: d, error, loading, reload } = useData(api.dashboard);
  if (loading && !d) return <Loading />;
  if (error) return <ErrorBox error={error} retry={reload} />;
  if (!d) return null;

  const actions = d.can_run ? <RunButton onDone={reload} /> : null;
  if (!d.has_audit || !d.latest)
    return (
      <>
        <PageHead title="Overview" actions={actions} />
        <Empty title="No check-up yet">Run the first check-up to see your readiness score and what to fix first.</Empty>
      </>
    );

  const L = d.latest;
  const openTotal = SEV.reduce((s, k) => s + (d.open_by_severity?.[k] || 0), 0);
  const breach = d.incidents?.open?.find((i) => i.board_report_due);
  const hoursLeft = breach?.board_report_due ? hoursUntil(breach.board_report_due) : null;

  return (
    <>
      <PageHead title="Overview" sub={`Last check-up ${fmtDateTime(L.audited_on)} by ${L.audited_by}`} actions={actions} />

      <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
        <div className="card flex flex-col items-center p-6 text-center">
          <ScoreRing score={L.score} size={150} />
          <div className="mt-3 font-semibold">
            {scoreTone(L.score) === "green" ? "In good shape" : scoreTone(L.score) === "amber" ? "Getting there" : "Needs attention"}
          </div>
          {d.score_change != null &&
            (d.score_change === 0 ? (
              <div className="mt-1 text-sm text-ink-500">No change since the last check-up</div>
            ) : (
              <div className={`mt-1 text-sm ${d.score_change > 0 ? "text-ok" : "text-bad"}`}>
                {d.score_change > 0 ? "▲" : "▼"} {Math.abs(d.score_change)} since the last check-up
              </div>
            ))}
          <div className="mt-5 grid w-full grid-cols-4 gap-2 text-xs">
            {[
              ["Passed", L.passed, "text-ok"],
              ["Failed", L.failed, "text-bad"],
              ["Warnings", L.warnings, "text-warn"],
              ["To confirm", L.manual_pending, "text-brand-600"],
            ].map(([k, v, c]) => (
              <div key={k as string} className="rounded-lg bg-canvas py-2">
                <div className={`text-base font-semibold tabular-nums ${c}`}>{v}</div>
                <div className="text-ink-500">{k}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Readiness over time</h2>
            <span className="text-xs text-ink-500">{d.trend?.length || 0} check-ups</span>
          </div>
          <TrendChart points={d.trend || []} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Open items" value={openTotal} hint={`${d.open_by_severity?.Critical || 0} critical, ${d.open_by_severity?.High || 0} high`} t={d.open_by_severity?.Critical ? "red" : undefined} />
        <Stat
          label="Requests from people"
          value={d.requests.open}
          hint={d.requests.overdue ? `${d.requests.overdue} overdue` : d.requests.due_soon ? `${d.requests.due_soon} due soon` : "None overdue"}
          t={d.requests.overdue ? "red" : undefined}
        />
        <Stat
          label="Breach report to the Board"
          value={breach ? (hoursLeft! > 0 ? `${hoursLeft}h left` : "Overdue") : "None open"}
          hint={breach ? breach.title : `${d.incidents?.reported_year || 0} reported this year`}
          t={breach ? "red" : "green"}
        />
        <Stat
          label="Outside services without agreement"
          value={d.processors?.missing.length ?? 0}
          hint={`${d.processors?.active ?? 0} services listed, ${d.processors?.abroad ?? 0} store data abroad`}
          t={d.processors?.missing.length ? "amber" : "green"}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Fix these first</h2>
            <Link href="/app/checks" className="text-sm font-medium text-brand-600 hover:underline">
              All checks →
            </Link>
          </div>
          {d.top_actions?.length ? (
            <ul className="mt-3 divide-y divide-line">
              {d.top_actions.map((a) => (
                <li key={a.check_id} className="py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-sm font-medium">{a.title}</div>
                    <Pill t={severityTone(a.severity)}>{a.severity}</Pill>
                  </div>
                  <p className="mt-1 text-xs text-ink-500">{a.finding}</p>
                  <p className="mt-1 text-xs text-ink-700">
                    <span className="font-medium">Fix:</span> {a.fix}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink-500">Nothing failing. Well done.</p>
          )}
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="font-semibold">By area</h2>
            <div className="mt-3 space-y-3">
              {d.categories?.map((c) => (
                <div key={c.category}>
                  <div className="flex justify-between text-xs">
                    <span className="text-ink-700">{c.category}</span>
                    <span className="tabular-nums text-ink-500">
                      {Math.round(c.score)}% · {c.open} open
                    </span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-slate-100" title={`${c.category}: ${Math.round(c.score)}%`}>
                    <div className="h-full rounded-full bg-brand-500" style={{ width: `${c.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          {d.business && (
            <div className="card p-5">
              <h2 className="font-semibold">For {d.business.label.toLowerCase()}</h2>
              <ul className="mt-3 space-y-2">
                {d.business.points.map((p) => {
                  const href = mode === "live" ? deskUrl(p.url) : null;
                  return (
                    <li key={p.text} className="flex gap-2 text-sm text-ink-700">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                      {href ? (
                        <a href={href} target="_blank" rel="noreferrer" className="hover:text-brand-600">
                          {p.text}
                        </a>
                      ) : (
                        p.text
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>

      <p className="mt-8 text-xs text-ink-500">{d.disclaimer}</p>
    </>
  );
}
