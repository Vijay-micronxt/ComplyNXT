"use client";

import { useState, type ReactNode } from "react";
import { Pill } from "@/components/ui/bits";

type F = { key: string; name: string; title: string; text: string; points: string[]; preview: ReactNode };

const Row = ({ a, b, t }: { a: string; b: ReactNode; t?: "green" | "amber" | "red" | "blue" | "grey" }) => (
  <div className="flex items-center justify-between border-b border-line py-2.5 text-sm last:border-0">
    <span className="text-ink-700">{a}</span>
    {t ? <Pill t={t}>{b}</Pill> : <span className="font-medium tabular-nums">{b}</span>}
  </div>
);

const FEATURES: F[] = [
  {
    key: "audit",
    name: "Check-up",
    title: "46 checks on your real set-up, with the fix for each",
    text: "Logins, logs, permissions, files, website, governance and children's data, checked against the DPDP Act and Rules. Every finding says what is wrong, why it matters and where to click.",
    points: ["Score and trend after every run", "Some settings fixed in one click", "Monthly email summary to the owner"],
    preview: (
      <>
        <Row a="Two-factor sign-in for every desk user" b="Critical" t="red" />
        <Row a="Export history kept for a year" b="High" t="amber" />
        <Row a="Passport copies are private files" b="High" t="amber" />
        <Row a="Sessions expire within the allowed time" b="Fixed" t="green" />
        <Row a="Guests can't upload files" b="Pass" t="green" />
      </>
    ),
  },
  {
    key: "map",
    name: "Data map",
    title: "Know where personal data lives in your ERPNext",
    text: "ComplyNXT scans every DocType and custom field for names, phones, IDs, bank and health details, and asks you to confirm each one. The result is the inventory the law expects you to keep.",
    points: ["Finds custom fields and custom apps too", "Flags Aadhaar, PAN, passport and bank fields", "Shows which roles can read each one"],
    preview: (
      <>
        <Row a="Customer · Passport Number" b="Identity" t="red" />
        <Row a="Employee · Bank Account No" b="Financial" t="amber" />
        <Row a="Patient · Medical History" b="Health" t="red" />
        <Row a="Contact · Mobile No" b="Contact" t="blue" />
      </>
    ),
  },
  {
    key: "consent",
    name: "Consent",
    title: "Proof of consent, purpose by purpose",
    text: "Record consent for each purpose, such as offers or school photos. STOP replies on WhatsApp and unsubscribes from email are recorded automatically, and marketing stops for that person.",
    points: ["Separate purposes, separate consent", "Parent's consent for children", "Every change kept with its source"],
    preview: (
      <>
        <Row a="Holiday offers and deals" b="412 agreed" />
        <Row a="Withdrawn this year" b="37" />
        <Row a="Booking updates" b="No consent needed" t="grey" />
        <Row a="STOP received on WhatsApp" b="Recorded" t="green" />
      </>
    ),
  },
  {
    key: "requests",
    name: "Requests",
    title: "Answer access, correction and erasure requests on time",
    text: "A public form on your website takes requests and checks the person is who they say. A clock counts down to the due date. Access exports and erasures are prepared for you to review.",
    points: ["Due-date reminders to the owner", "Erasure keeps what tax law needs", "Requests by parents for their children"],
    preview: (
      <>
        <Row a="Access · Rohit M." b="3 days left" t="amber" />
        <Row a="Erasure · Kabir M." b="Overdue" t="red" />
        <Row a="Withdraw consent · Sneha K." b="26 days left" t="blue" />
        <Row a="Answered on time this year" b="89%" />
      </>
    ),
  },
  {
    key: "breach",
    name: "Breaches",
    title: "A 72-hour clock the moment you log a breach",
    text: "Unusual exports and logins raise alerts. Turn one into an incident and ComplyNXT estimates who is affected, starts the countdown and drafts the notices to the Board and to the people affected.",
    points: ["Alerts for mass exports and odd logins", "Notices drafted from the incident", "A timeline of every action taken"],
    preview: (
      <>
        <Row a="Laptop with passport scans stolen" b="31h left" t="red" />
        <Row a="People affected (estimate)" b="120" />
        <Row a="Board notice" b="Drafted" t="blue" />
        <Row a="Last breach reported on time" b="Yes" t="green" />
      </>
    ),
  },
  {
    key: "outside",
    name: "Outside services",
    title: "Every service and system that gets your data, in one list",
    text: "Payment gateways, couriers, messaging tools, hotels abroad: ComplyNXT finds the ones your site sends data to and tracks the agreement with each. CCTV, biometric and GPS systems get a yearly checklist.",
    points: ["Agreements and expiry dates", "Data stored outside India flagged", "Yearly review of CCTV, biometric and GPS"],
    preview: (
      <>
        <Row a="PayQuick Gateway" b="Agreement signed" t="green" />
        <Row a="Desert Palm Hotels · UAE" b="No agreement" t="red" />
        <Row a="Office CCTV" b="Review overdue" t="amber" />
        <Row a="Stored outside India" b="4 services" />
      </>
    ),
  },
  {
    key: "evidence",
    name: "Evidence pack",
    title: "Hand your auditor one file",
    text: "Download a pack with the latest check-up, governance confirmations, consent and request registers, incidents, outside services and policies, ready for an auditor, a client or the Board.",
    points: ["One ZIP of CSV files with a readme", "Retention rules and privacy notices included", "History of every check-up"],
    preview: (
      <>
        <Row a="audit_results.csv" b="Ready" t="green" />
        <Row a="consent_rates.csv" b="Ready" t="green" />
        <Row a="rights_requests.csv" b="Ready" t="green" />
        <Row a="outside_systems.csv" b="Ready" t="green" />
      </>
    ),
  },
];

export function Features() {
  const [active, setActive] = useState(FEATURES[0].key);
  const f = FEATURES.find((x) => x.key === active)!;

  return (
    <section id="features" className="scroll-mt-20 border-y border-line bg-canvas">
      <div className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">One place for DPDP</span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Everything you need to show you take personal data seriously</h2>
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Features">
          {FEATURES.map((x) => (
            <button
              key={x.key}
              role="tab"
              aria-selected={x.key === active}
              onClick={() => setActive(x.key)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                x.key === active ? "bg-brand-500 text-white shadow-card" : "bg-white text-ink-700 ring-1 ring-line hover:text-brand-600"
              }`}
            >
              {x.name}
            </button>
          ))}
        </div>
        <div key={f.key} className="rise mt-10 grid items-center gap-10 lg:grid-cols-2" role="tabpanel">
          <div>
            <h3 className="text-2xl font-bold tracking-tight">{f.title}</h3>
            <p className="mt-3 text-ink-700">{f.text}</p>
            <ul className="mt-5 space-y-2">
              {f.points.map((p) => (
                <li key={p} className="flex items-center gap-2 text-sm">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-500 text-[11px] text-white">✓</span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-5 shadow-lift">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-500">{f.name}</div>
            {f.preview}
          </div>
        </div>
      </div>
    </section>
  );
}
