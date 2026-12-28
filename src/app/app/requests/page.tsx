"use client";

import { api } from "@/lib/api";
import { deskUrl } from "@/lib/config";
import { useData, useSession } from "@/components/app/session";
import { ErrorBox, Loading, PageHead } from "@/components/app/Shell";
import { Table } from "@/components/app/Table";
import { Pill, Stat, fmtDate } from "@/components/ui/bits";

const DONE = ["Completed", "Rejected"];

function due(dueDate?: string, status?: string) {
  if (!dueDate || DONE.includes(status || "")) return null;
  const d = Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86400_000);
  return d < 0 ? <Pill t="red">Overdue by {-d} d</Pill> : d <= 7 ? <Pill t="amber">{d} days left</Pill> : <Pill t="blue">{d} days left</Pill>;
}

export default function Requests() {
  const { mode } = useSession();
  const dash = useData(api.dashboard);
  const { data, error, loading, reload } = useData(api.requests);
  if (loading || dash.loading) return <Loading />;
  if (error) return <ErrorBox error={error} retry={reload} />;
  const s = dash.data?.requests;
  const link = (name: string) => (mode === "live" ? deskUrl(["Form", "DPDP Rights Request", name]) : null);

  return (
    <>
      <PageHead title="Requests from people" sub="Access, correction, erasure, nomination, grievance and consent withdrawal requests." />
      {s && (
        <div className="mb-6 grid gap-4 sm:grid-cols-4">
          <Stat label="Open" value={s.open} />
          <Stat label="Overdue" value={s.overdue} t={s.overdue ? "red" : "green"} />
          <Stat label="Closed this year" value={s.closed_year} />
          <Stat label="Answered on time" value={s.on_time_rate == null ? "—" : `${Math.round(s.on_time_rate)}%`} />
        </div>
      )}
      <Table
        head={["Request", "Type", "From", "Received", "Status", "Due"]}
        empty="No requests yet."
        rows={(data || []).map((r) => {
          const href = link(r.name);
          return [
            href ? (
              <a href={href} target="_blank" rel="noreferrer" className="font-medium text-brand-600 hover:underline">
                {r.name}
              </a>
            ) : (
              <span className="font-medium">{r.name}</span>
            ),
            <span key="t">
              {r.request_type}
              {r.for_child ? <span className="ml-1 text-xs text-ink-500">(for a child)</span> : null}
            </span>,
            r.requester_name || "—",
            fmtDate(r.received_on),
            <Pill key="s" t={r.status === "Completed" ? "green" : r.status === "Rejected" ? "grey" : "blue"}>
              {r.status}
            </Pill>,
            due(r.due_date, r.status) ?? (r.on_time === 0 && r.closed_on ? <Pill t="amber">Closed late</Pill> : fmtDate(r.closed_on)),
          ];
        })}
      />
    </>
  );
}
