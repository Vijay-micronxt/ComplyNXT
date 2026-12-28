"use client";

import { api } from "@/lib/api";
import { deskUrl } from "@/lib/config";
import { useData, useSession } from "@/components/app/session";
import { ErrorBox, Loading, PageHead } from "@/components/app/Shell";
import { Table } from "@/components/app/Table";
import { Pill, Stat, fmtDateTime } from "@/components/ui/bits";

function clock(dueOn?: string, reportedOn?: string) {
  if (reportedOn) return <Pill t="green">Reported {fmtDateTime(reportedOn)}</Pill>;
  if (!dueOn) return "—";
  const h = Math.round((new Date(dueOn.replace(" ", "T")).getTime() - Date.now()) / 3600_000);
  return h < 0 ? <Pill t="red">Overdue by {-h}h</Pill> : <Pill t={h < 24 ? "red" : "amber"}>{h}h left</Pill>;
}

export default function Breaches() {
  const { mode } = useSession();
  const dash = useData(api.dashboard);
  const { data, error, loading, reload } = useData(api.incidents);
  if (loading || dash.loading) return <Loading />;
  if (error) return <ErrorBox error={error} retry={reload} />;
  const s = dash.data?.incidents;

  return (
    <>
      <PageHead title="Data breaches" sub="The Data Protection Board must be told within 72 hours of becoming aware of a breach." />
      {s && (
        <div className="mb-6 grid gap-4 sm:grid-cols-4">
          <Stat label="Open" value={s.open.length} t={s.open.length ? "red" : "green"} />
          <Stat label="Logged this year" value={s.logged_year} />
          <Stat label="Reported this year" value={s.reported_year} />
          <Stat label="Reported late" value={s.reported_late_year} t={s.reported_late_year ? "amber" : undefined} />
        </div>
      )}
      <Table
        head={["Incident", "What happened", "Kind", "Aware since", "People affected", "Board report"]}
        empty="No incidents logged."
        rows={(data || []).map((i) => {
          const href = mode === "live" ? deskUrl(["Form", "DPDP Incident", i.name]) : null;
          return [
            href ? (
              <a href={href} target="_blank" rel="noreferrer" className="font-medium text-brand-600 hover:underline">
                {i.name}
              </a>
            ) : (
              <span className="font-medium">{i.name}</span>
            ),
            <span key="t">
              {i.title}
              <div className="mt-1">
                <Pill t={i.status === "Closed" || i.status === "Not a breach" ? "grey" : "amber"}>{i.status}</Pill>
              </div>
            </span>,
            i.category || "—",
            fmtDateTime(i.became_aware_on),
            i.people_affected ?? "—",
            i.status === "Not a breach" ? "Not needed" : clock(i.board_report_due, i.board_reported_on),
          ];
        })}
      />
    </>
  );
}
