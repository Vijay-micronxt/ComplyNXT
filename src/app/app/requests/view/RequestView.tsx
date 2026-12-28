"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { api } from "@/lib/api";
import type { FoundRecord, RightsRequestDoc } from "@/lib/types";
import { useData } from "@/components/app/session";
import { ErrorBox, Loading } from "@/components/app/Shell";
import { Pill, fmtDate, fmtDateTime, type Tone } from "@/components/ui/bits";

const DONE = ["Completed", "Rejected"];
const STATUS_TONE: Record<string, Tone> = { Open: "blue", Verified: "blue", "In Progress": "amber", Completed: "green", Rejected: "grey" };

const WHAT: Record<string, string> = {
  Access: "The person wants a copy of the personal data you hold about them.",
  Correction: "The person wants wrong or out-of-date details corrected.",
  Erasure: "The person wants their personal data deleted, except what the law makes you keep.",
  Nomination: "The person names someone to act for them if they die or can't act themselves.",
  Grievance: "The person has a complaint about how their data was handled.",
  "Withdraw consent": "The person no longer agrees to a use of their data, such as offers.",
};

function daysLeft(due?: string): number | null {
  return due ? Math.ceil((new Date(due).getTime() - Date.now()) / 86400_000) : null;
}

/** The site stores the reply as rich text: show it as plain text, never as HTML. */
function plain(html?: string): string {
  if (!html) return "";
  return new DOMParser().parseFromString(html, "text/html").body.textContent?.trim() || "";
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card p-5">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-500">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[9rem_1fr] gap-3 py-1.5 text-sm">
      <dt className="text-ink-500">{label}</dt>
      <dd className="min-w-0 break-words">{children ?? "—"}</dd>
    </div>
  );
}

function Steps({ r }: { r: RightsRequestDoc }) {
  const done = DONE.includes(r.status);
  const steps: [string, string | undefined, boolean][] = [
    ["Received", fmtDateTime(r.received_on), true],
    ["Identity checked", r.verified ? fmtDateTime(r.verified_on) : undefined, Boolean(r.verified)],
    ["Records found", r.records_found != null ? `${r.records_found} place${r.records_found === 1 ? "" : "s"}` : undefined, (r.records_found ?? 0) > 0],
    [r.status === "Rejected" ? "Rejected" : "Answered", done ? fmtDateTime(r.closed_on) : undefined, done],
  ];
  return (
    <ol className="space-y-4">
      {steps.map(([label, when, ok], i) => (
        <li key={label} className="flex gap-3">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
              ok ? "bg-emerald-50 text-ok" : "bg-slate-100 text-ink-500"
            }`}
          >
            {ok ? "✓" : i + 1}
          </span>
          <div className="text-sm">
            <div className={ok ? "font-medium" : "text-ink-500"}>{label}</div>
            <div className="text-xs text-ink-500">{when || "Not yet"}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Records({ name }: { name: string }) {
  const { data, error, loading } = useData(() => api.requestRecords(name), [name]);
  if (loading) return <p className="text-sm text-ink-500">Looking for this person&apos;s records…</p>;
  if (error) return <p className="text-sm text-ink-500">{error}</p>;
  if (!data?.length) return <p className="text-sm text-ink-500">No records found for this person on the site.</p>;
  return (
    <ul className="divide-y divide-line text-sm">
      {data.map((x: FoundRecord) => (
        <li key={`${x.doctype}/${x.name}`} className="py-2">
          <div className="font-medium">{x.name}</div>
          <div className="text-xs text-ink-500">
            {x.doctype}
            {x.matched_on ? ` · matched on ${x.matched_on}` : ""}
            {x.via ? ` · through ${x.via}` : ""}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function RequestView() {
  const name = useSearchParams().get("name") || "";
  const { data: r, error, loading, reload } = useData(() => api.request(name), [name]);

  const back = (
    <Link href="/app/requests/" className="text-sm font-medium text-brand-600 hover:underline">
      ← All requests
    </Link>
  );
  if (!name) return <ErrorBox error="No request chosen." />;
  if (loading) return <Loading />;
  if (error || !r)
    return (
      <>
        <div className="mb-4">{back}</div>
        <ErrorBox error={error || "Request not found."} retry={reload} />
      </>
    );

  const left = daysLeft(r.due_date);
  const open = !DONE.includes(r.status);
  const reply = plain(r.response);

  return (
    <>
      <div className="mb-4">{back}</div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-ink-500">{r.name}</div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            {r.request_type} request from {r.requester_name || "someone"}
          </h1>
          <p className="mt-1 text-sm text-ink-700">{WHAT[r.request_type]}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Pill t={STATUS_TONE[r.status] ?? "grey"}>{r.status}</Pill>
          {open && left != null && (
            <Pill t={left < 0 ? "red" : left <= 7 ? "amber" : "blue"}>{left < 0 ? `Overdue by ${-left} days` : `${left} days left`}</Pill>
          )}
          {!open && r.closed_on && <Pill t={r.on_time ? "green" : "amber"}>{r.on_time ? "Answered on time" : "Answered late"}</Pill>}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <Section title="What they asked">
            <p className="whitespace-pre-line text-sm text-ink-900">{r.details || "No details given."}</p>
            <dl className="mt-3 border-t border-line pt-2">
              <Field label="Received">{fmtDateTime(r.received_on)}</Field>
              <Field label="Came in by">{r.source}</Field>
              <Field label="Answer due by">{fmtDate(r.due_date)}</Field>
              <Field label="Handled by">{r.assigned_to}</Field>
            </dl>
          </Section>

          <Section title="Who is asking">
            <dl>
              <Field label="Name">{r.requester_name}</Field>
              <Field label={r.contact_kind || "Contact"}>{r.contact}</Field>
              <Field label="Identity checked">
                {r.verified ? (
                  <span>
                    Yes{r.verification_method ? `: ${r.verification_method}` : ""}
                    <span className="text-ink-500"> · {fmtDateTime(r.verified_on)}</span>
                  </span>
                ) : (
                  <span className="text-warn">Not yet</span>
                )}
              </Field>
            </dl>
            {r.for_child ? (
              <div className="mt-3 rounded-lg bg-canvas p-3">
                <div className="text-sm font-medium">Asking for a child: {r.child_name || r.child_record}</div>
                <dl className="mt-1">
                  <Field label="Parent on file">{r.parent_on_file ? "Yes" : <span className="text-warn">No: check the relationship first</span>}</Field>
                  {r.relation_note && <Field label="How we know">{r.relation_note}</Field>}
                </dl>
              </div>
            ) : null}
            {r.nominee_name && (
              <div className="mt-3 rounded-lg bg-canvas p-3">
                <div className="text-sm font-medium">Nominee</div>
                <dl className="mt-1">
                  <Field label="Name">{r.nominee_name}</Field>
                  <Field label="Contact">{r.nominee_contact}</Field>
                  <Field label="Relation">{r.nominee_relation}</Field>
                </dl>
              </div>
            )}
          </Section>

          <Section title="The answer">
            {reply ? <p className="whitespace-pre-line text-sm">{reply}</p> : <p className="text-sm text-ink-500">Not answered yet.</p>}
            {(r.closed_on || r.other_systems_checked) && (
              <dl className="mt-3 border-t border-line pt-2">
                {r.closed_on && <Field label="Closed">{`${fmtDateTime(r.closed_on)}${r.closed_by ? ` by ${r.closed_by}` : ""}`}</Field>}
                <Field label="Other systems">
                  {r.other_systems_checked ? `Checked. ${r.other_systems_note || ""}` : <span className="text-ink-500">Not checked</span>}
                </Field>
              </dl>
            )}
          </Section>
        </div>

        <div className="space-y-4">
          <Section title="Progress">
            <Steps r={r} />
          </Section>
          <Section title="Where their data is">
            <Records name={r.name} />
          </Section>
        </div>
      </div>
    </>
  );
}
