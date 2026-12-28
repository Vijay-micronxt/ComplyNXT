"use client";

import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import type { IncidentDoc } from "@/lib/types";
import { useData } from "@/components/app/session";
import { ErrorBox, Loading } from "@/components/app/Shell";
import { Back, Field, Section, Text, Title } from "@/components/app/Detail";
import { Pill, fmtDateTime, hoursUntil } from "@/components/ui/bits";

const CLOSED = ["Closed", "Not a breach"];

/** The 72-hour report to the Data Protection Board: how much time is left, or when it went. */
function BoardClock({ i }: { i: IncidentDoc }) {
  if (i.status === "Not a breach") return <p className="text-sm text-ink-700">Not a personal data breach: no report needed.</p>;
  if (i.board_reported_on)
    return (
      <div>
        <div className="text-2xl font-semibold text-ok">Reported</div>
        <p className="mt-1 text-sm text-ink-700">
          {fmtDateTime(i.board_reported_on)}
          {i.board_reference ? ` · reference ${i.board_reference}` : ""}
        </p>
        {i.reported_on_time === 0 && <p className="mt-1 text-xs text-warn">After the 72-hour deadline.</p>}
      </div>
    );
  if (!i.board_report_due) return <p className="text-sm text-ink-500">No deadline yet: set when the business became aware.</p>;
  const h = hoursUntil(i.board_report_due);
  const used = Math.min(100, Math.max(0, ((72 - h) / 72) * 100));
  return (
    <div>
      <div className={`text-3xl font-bold tabular-nums ${h < 24 ? "text-bad" : "text-warn"}`}>{h < 0 ? `Overdue by ${-h}h` : `${h}h left`}</div>
      <p className="mt-1 text-sm text-ink-700">Due {fmtDateTime(i.board_report_due)}</p>
      <div className="mt-3 h-2 rounded-full bg-slate-100" role="img" aria-label={`${Math.round(used)}% of the 72 hours used`}>
        <div className={`h-full rounded-full ${h < 24 ? "bg-bad" : "bg-warn"}`} style={{ width: `${used}%` }} />
      </div>
      <p className="mt-1 text-xs text-ink-500">72 hours from when you became aware</p>
    </div>
  );
}

export function BreachView() {
  const name = useSearchParams().get("name") || "";
  const { data: i, error, loading, reload } = useData(() => api.incident(name), [name]);
  const back = <Back href="/app/breaches/" label="All breaches" />;
  if (!name) return <ErrorBox error="No incident chosen." />;
  if (loading) return <Loading />;
  if (error || !i)
    return (
      <>
        {back}
        <ErrorBox error={error || "Incident not found."} retry={reload} />
      </>
    );

  const open = !CLOSED.includes(i.status);
  const people = i.people_affected != null ? `${i.people_affected}${i.people_affected_is_estimate ? " (estimate)" : ""}` : undefined;

  return (
    <>
      {back}
      <Title
        id={i.name}
        title={i.title}
        sub={i.category}
        badges={<Pill t={open ? "amber" : "grey"}>{i.status}</Pill>}
      />
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <Section title="What happened">
            <Text value={i.description} empty="No description yet." />
            <dl className="mt-3 border-t border-line pt-2">
              <Field label="Personal data involved">{i.personal_data}</Field>
              <Field label="Data affected">{i.data_categories}</Field>
              <Field label="Where on the site">{i.affected_doctypes}</Field>
              <Field label="People affected">{people}</Field>
              <Field label="Likely harm">{i.likely_consequences}</Field>
            </dl>
          </Section>
          <Section title="Response">
            <dl>
              <Field label="Contained by">{i.containment}</Field>
              <Field label="Root cause">{i.root_cause}</Field>
              <Field label="Advice to people">{i.safety_advice}</Field>
              <Field label="To stop it again">{i.preventive_measures}</Field>
              {!open && <Field label="Lessons">{i.lessons}</Field>}
            </dl>
          </Section>
          <Section title="Timeline">
            {i.timeline?.length ? (
              <ol className="relative space-y-4 border-l border-line pl-5">
                {i.timeline.map((t, n) => (
                  <li key={n} className="relative text-sm">
                    <span className="absolute -left-[1.6rem] top-1 h-2.5 w-2.5 rounded-full bg-brand-500 ring-4 ring-white" />
                    <div>{t.action}</div>
                    <div className="text-xs text-ink-500">
                      {fmtDateTime(t.at)}
                      {t.by ? ` · ${t.by}` : ""}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-ink-500">No actions logged yet.</p>
            )}
          </Section>
        </div>
        <div className="space-y-4">
          <Section title="Report to the Board">
            <BoardClock i={i} />
          </Section>
          <Section title="Who was told">
            <dl>
              <Field label="People affected">
                {i.people_notified_on ? `${fmtDateTime(i.people_notified_on)}${i.people_notified_count ? ` · ${i.people_notified_count} told` : ""}` : <span className="text-warn">Not yet</span>}
              </Field>
              <Field label="Clients">{i.clients_notified_on ? fmtDateTime(i.clients_notified_on) : undefined}</Field>
            </dl>
          </Section>
          <Section title="Key dates">
            <dl>
              <Field label="Detected">{fmtDateTime(i.detected_on)}</Field>
              <Field label="Aware since">{fmtDateTime(i.became_aware_on)}</Field>
              <Field label="Reported by">{i.reported_by}</Field>
              <Field label="Owner">{i.incident_owner}</Field>
              {i.closed_on && <Field label="Closed">{fmtDateTime(i.closed_on)}</Field>}
            </dl>
          </Section>
        </div>
      </div>
    </>
  );
}
