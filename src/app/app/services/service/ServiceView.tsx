"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { useData } from "@/components/app/session";
import { ErrorBox, Loading } from "@/components/app/Shell";
import { Back, Field, Section, Text, Title } from "@/components/app/Detail";
import { Pill, fmtDate } from "@/components/ui/bits";

function daysTo(d?: string) {
  return d ? Math.ceil((new Date(d).getTime() - Date.now()) / 86400_000) : null;
}

export function ServiceView() {
  const name = useSearchParams().get("name") || "";
  const { data: p, error, loading, reload } = useData(() => api.processor(name), [name]);
  const back = <Back href="/app/services/" label="Outside services and systems" />;
  if (!name) return <ErrorBox error="No service chosen." />;
  if (loading) return <Loading />;
  if (error || !p)
    return (
      <>
        {back}
        <ErrorBox error={error || "Service not found."} retry={reload} />
      </>
    );

  const left = daysTo(p.dpa_expires_on);
  const abroad = p.storage_country && p.storage_country.trim().toLowerCase() !== "india";
  const agreement = !p.dpa_signed ? (
    <Pill t="red">No agreement</Pill>
  ) : left != null && left < 0 ? (
    <Pill t="red">Agreement expired</Pill>
  ) : left != null && left <= 60 ? (
    <Pill t="amber">Agreement expires in {left} days</Pill>
  ) : (
    <Pill t="green">Agreement signed</Pill>
  );

  return (
    <>
      {back}
      <Title
        id="Outside service"
        title={p.name}
        sub={p.service_type}
        badges={
          <>
            {!p.active && <Pill>Not in use</Pill>}
            {abroad && <Pill t="blue">Data stored outside India</Pill>}
            {agreement}
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <Section title="What it does with personal data">
            <Text value={p.purpose} empty="Not described yet." />
            <dl className="mt-3 border-t border-line pt-2">
              <Field label="Personal data shared">{p.data_categories}</Field>
              <Field label="Country">{p.storage_country}</Field>
              <Field label="Region or data centre">{p.storage_region}</Field>
              <Field label="Found by">{p.found_by}</Field>
            </dl>
          </Section>
          {p.notes && (
            <Section title="Notes">
              <Text value={p.notes} />
            </Section>
          )}
        </div>
        <div className="space-y-4">
          <Section title="Agreement">
            {!p.dpa_signed && (
              <p className="mb-2 text-sm text-ink-700">
                The DPDP Act makes you responsible for what this service does with your data. Sign a Data Processing Agreement with it.
              </p>
            )}
            <dl>
              <Field label="Signed">{p.dpa_signed ? "Yes" : "No"}</Field>
              <Field label="Starts on">{p.dpa_start ? fmtDate(p.dpa_start) : undefined}</Field>
              <Field label="Expires on">{p.dpa_expires_on ? fmtDate(p.dpa_expires_on) : undefined}</Field>
              <Field label="Contract reference">{p.contract_ref}</Field>
            </dl>
          </Section>
          <Section title="Security">
            <dl>
              <Field label="Certifications">{p.certifications}</Field>
              <Field label="Breach contact">{p.breach_contact}</Field>
            </dl>
          </Section>
          <p className="px-1 text-xs text-ink-500">
            Systems this service runs are listed under{" "}
            <Link href="/app/services/" className="text-brand-600 hover:underline">
              Systems outside your ERP
            </Link>
            .
          </p>
        </div>
      </div>
    </>
  );
}
