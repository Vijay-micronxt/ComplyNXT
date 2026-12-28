"use client";

import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { useData } from "@/components/app/session";
import { ErrorBox, Loading } from "@/components/app/Shell";
import { Back, Field, Section, Text, Title } from "@/components/app/Detail";
import { Table } from "@/components/app/Table";
import { Pill, Stat, fmtDateTime } from "@/components/ui/bits";

const SHOWN = 100;

export function PurposeView() {
  const name = useSearchParams().get("name") || "";
  const { data: p, error, loading, reload } = useData(() => api.purpose(name), [name]);
  const entries = useData(() => api.consents(name), [name]);
  const dash = useData(api.dashboard);
  const back = <Back href="/app/consent/" label="All purposes" />;
  if (!name) return <ErrorBox error="No purpose chosen." />;
  if (loading) return <Loading />;
  if (error || !p)
    return (
      <>
        {back}
        <ErrorBox error={error || "Purpose not found."} retry={reload} />
      </>
    );

  const rate = (dash.data?.consent || []).find((c) => c.purpose === p.name);
  const rows = entries.data || [];

  return (
    <>
      {back}
      <Title
        id="Purpose"
        title={p.name}
        sub={p.consent_required ? "Needs the person's consent before you use their data for it." : "Doesn't need consent: you use the data to deliver what the person asked for."}
        badges={
          <>
            {p.enabled ? <Pill t="green">In use</Pill> : <Pill>Off</Pill>}
            {p.consent_required ? <Pill t="blue">Needs consent</Pill> : <Pill>No consent needed</Pill>}
          </>
        }
      />

      {!!p.consent_required && (
        <div className="mb-4 grid gap-4 sm:grid-cols-3">
          <Stat label="Agreed now" value={rate?.granted ?? 0} t="green" hint="People whose latest entry is an agreement" />
          <Stat label="Withdrawn" value={rate?.withdrawn ?? 0} t={rate?.withdrawn ? "amber" : undefined} hint="People whose latest entry is a withdrawal" />
          <Stat label="Agreement rate" value={rate?.rate != null ? `${Math.round(rate.rate)}%` : "—"} hint="Agreed, out of everyone with an entry" />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Section title="What people are told">
          <Text value={p.description} empty="No notice text yet. Write it in DPDP Purpose on your site." />
        </Section>
        <Section title="Settings">
          <dl>
            <Field label="Channel">{p.channel}</Field>
            <Field label="Notice version">{p.notice_version}</Field>
            <Field label="Consent page">{p.show_on_consent_page ? "Shown on the public consent page" : "Not shown"}</Field>
            <Field label="Children">{p.for_children ? "A parent can agree for a child" : "Adults only"}</Field>
          </dl>
        </Section>
      </div>

      <h2 className="mb-1 mt-8 font-semibold">Consent history</h2>
      <p className="mb-3 text-sm text-ink-500">
        Every agreement and withdrawal is kept as its own entry, newest first. The latest entry for a person is the one that counts.
        {rows.length >= SHOWN && ` Showing the latest ${SHOWN}.`}
      </p>
      {entries.loading ? (
        <Loading />
      ) : entries.error ? (
        <ErrorBox error={entries.error} retry={entries.reload} />
      ) : (
        <Table
          head={["When", "Person", "Consent", "How", "Record", "Notice"]}
          empty={p.consent_required ? "No one has agreed or withdrawn yet." : "Consent isn't asked for this purpose, so there are no entries."}
          rows={rows.map((c) => [
            <span key="w" className="whitespace-nowrap">{fmtDateTime(c.recorded_at)}</span>,
            <span key="p">
              {c.contact}
              {!!c.for_child && <span className="ml-2 text-xs text-ink-500">(for a child)</span>}
            </span>,
            c.status === "Granted" ? <Pill t="green">Agreed</Pill> : <Pill t="amber">Withdrawn</Pill>,
            <span key="h">
              {c.source || "—"}
              {c.recorded_by && <span className="block text-xs text-ink-500">by {c.recorded_by}</span>}
            </span>,
            <span key="r">{c.party ? <>{c.party}<span className="block text-xs text-ink-500">{c.party_type}</span></> : "—"}</span>,
            <span key="n" className="text-xs text-ink-700">{c.notice_version || "—"}</span>,
          ])}
        />
      )}
    </>
  );
}
