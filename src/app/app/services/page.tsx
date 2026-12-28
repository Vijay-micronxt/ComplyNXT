"use client";

import { api } from "@/lib/api";
import { deskUrl } from "@/lib/config";
import { useData, useSession } from "@/components/app/session";
import { ErrorBox, Loading, PageHead } from "@/components/app/Shell";
import { Table } from "@/components/app/Table";
import { Pill, Stat, fmtDate } from "@/components/ui/bits";

function agreement(signed: number, expires?: string) {
  if (!signed) return <Pill t="red">No agreement</Pill>;
  if (!expires) return <Pill t="green">Signed</Pill>;
  const d = Math.ceil((new Date(expires).getTime() - Date.now()) / 86400_000);
  return d < 0 ? <Pill t="red">Expired</Pill> : d <= 60 ? <Pill t="amber">Expires in {d} d</Pill> : <Pill t="green">Signed, to {fmtDate(expires)}</Pill>;
}

function review(on?: string) {
  if (!on) return <Pill t="red">Never reviewed</Pill>;
  const d = Math.floor((Date.now() - new Date(on).getTime()) / 86400_000);
  return d > 365 ? <Pill t="red">Overdue</Pill> : d > 335 ? <Pill t="amber">Due soon</Pill> : <Pill t="green">{fmtDate(on)}</Pill>;
}

export default function Services() {
  const { mode } = useSession();
  const dash = useData(api.dashboard);
  const procs = useData(api.processors);
  const sys = useData(api.systems);
  if (procs.loading || sys.loading || dash.loading) return <Loading />;
  if (procs.error || sys.error) return <ErrorBox error={(procs.error || sys.error)!} retry={procs.reload} />;
  const p = dash.data?.processors;
  const o = dash.data?.outside;
  const link = (doctype: string, name: string) => {
    const href = mode === "live" ? deskUrl(["Form", doctype, name]) : null;
    return href ? (
      <a href={href} target="_blank" rel="noreferrer" className="font-medium text-brand-600 hover:underline">
        {name}
      </a>
    ) : (
      <span className="font-medium">{name}</span>
    );
  };

  return (
    <>
      <PageHead title="Outside services and systems" sub="Who else handles your personal data, and the paperwork for each." />
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <Stat label="Services listed" value={p?.active ?? procs.data?.length ?? 0} />
        <Stat label="Without agreement" value={p?.missing.length ?? 0} t={p?.missing.length ? "red" : "green"} />
        <Stat label="Store data outside India" value={p?.abroad ?? 0} />
        <Stat label="Systems overdue for review" value={o?.overdue.length ?? 0} t={o?.overdue.length ? "amber" : "green"} />
      </div>

      <h2 className="mb-3 font-semibold">Outside services (processors)</h2>
      <Table
        head={["Service", "Type", "What it does", "Country", "Agreement"]}
        empty="No outside services listed."
        rows={(procs.data || []).map((x) => [
          link("DPDP Processor", x.name),
          x.service_type,
          <span key="p" className="text-xs text-ink-700">{x.purpose || "—"}</span>,
          x.storage_country || "—",
          x.active ? agreement(x.dpa_signed, x.dpa_expires_on) : <Pill>Not in use</Pill>,
        ])}
      />
      {p && p.unlisted > 0 && (
        <p className="mt-2 text-xs text-warn">
          {p.unlisted} service{p.unlisted === 1 ? "" : "s"} on your site send{p.unlisted === 1 ? "s" : ""} data out but {p.unlisted === 1 ? "isn't" : "aren't"} listed yet.
        </p>
      )}

      <h2 className="mb-3 mt-8 font-semibold">Systems outside ERPNext</h2>
      <p className="-mt-2 mb-3 text-sm text-ink-500">CCTV, biometric devices, GPS, learning platforms and shared files: ComplyNXT can&apos;t read them, so each gets a yearly checklist.</p>
      <Table
        head={["System", "Type", "Personal data held", "Kept for", "Last review"]}
        empty="No outside systems listed."
        rows={(sys.data || []).map((x) => [
          link("DPDP Outside System", x.name),
          x.system_type,
          <span key="d" className="text-xs text-ink-700">{x.data_held || "—"}</span>,
          x.retention_period || "—",
          x.active ? review(x.reviewed_on) : <Pill>Not in use</Pill>,
        ])}
      />
    </>
  );
}
