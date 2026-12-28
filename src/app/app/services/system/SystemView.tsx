"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { useData } from "@/components/app/session";
import { ErrorBox, Loading } from "@/components/app/Shell";
import { Back, Field, Section, Title } from "@/components/app/Detail";
import { Pill, daysSince, fmtDate, type Tone } from "@/components/ui/bits";

const ANSWER_TONE: Record<string, Tone> = { Yes: "green", No: "red", "Doesn't apply": "grey" };

export function SystemView() {
  const name = useSearchParams().get("name") || "";
  const { data: s, error, loading, reload } = useData(() => api.system(name), [name]);
  const back = <Back href="/app/services/" label="Outside services and systems" />;
  if (!name) return <ErrorBox error="No system chosen." />;
  if (loading) return <Loading />;
  if (error || !s)
    return (
      <>
        {back}
        <ErrorBox error={error || "System not found."} retry={reload} />
      </>
    );

  const age = s.reviewed_on ? daysSince(s.reviewed_on) : null;
  const review =
    age == null ? <Pill t="red">Never reviewed</Pill> : age > 365 ? <Pill t="red">Review overdue</Pill> : age > 335 ? <Pill t="amber">Review due soon</Pill> : <Pill t="green">Reviewed</Pill>;
  const list = s.checklist || [];
  const answered = list.filter((c) => c.answer).length;
  const noes = list.filter((c) => c.answer === "No").length;

  return (
    <>
      {back}
      <Title
        id="System outside your ERP"
        title={s.name}
        sub={s.system_type}
        badges={
          <>
            {!s.active && <Pill>Not in use</Pill>}
            {review}
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <Section title="Yearly checklist">
            {list.length ? (
              <>
                <p className="mb-3 text-sm text-ink-500">
                  {answered} of {list.length} answered{noes ? `, ${noes} to put right` : ""}.
                </p>
                <ul className="divide-y divide-line">
                  {list.map((c) => (
                    <li key={c.question} className="flex items-start justify-between gap-4 py-3 text-sm">
                      <div>
                        <div>{c.question}</div>
                        {c.note && <div className="mt-0.5 text-xs text-ink-500">{c.note}</div>}
                      </div>
                      {c.answer ? <Pill t={ANSWER_TONE[c.answer] ?? "grey"}>{c.answer}</Pill> : <Pill t="amber">Not answered</Pill>}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-sm text-ink-500">No checklist yet. Fill it on the site from the system&apos;s type.</p>
            )}
          </Section>
        </div>
        <div className="space-y-4">
          <Section title="About it">
            <dl>
              <Field label="Personal data">{s.data_held}</Field>
              <Field label="About whom">{s.about_whom}</Field>
              <Field label="Kept for">{s.retention_period}</Field>
              <Field label="Looked after by">{s.looked_after_by}</Field>
              <Field label="Run by">
                {s.processor ? (
                  <Link href={{ pathname: "/app/services/service/", query: { name: s.processor } }} className="text-brand-600 hover:underline">
                    {s.processor}
                  </Link>
                ) : undefined}
              </Field>
            </dl>
          </Section>
          <Section title="Last review">
            <dl>
              <Field label="On">{s.reviewed_on ? fmtDate(s.reviewed_on) : undefined}</Field>
              <Field label="By">{s.reviewed_by}</Field>
              <Field label="Evidence">{s.review_ref}</Field>
            </dl>
          </Section>
        </div>
      </div>
    </>
  );
}
