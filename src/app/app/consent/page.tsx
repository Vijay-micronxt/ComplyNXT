"use client";

import Link from "next/link";
import { api } from "@/lib/api";
import { useData } from "@/components/app/session";
import { ErrorBox, Loading, PageHead } from "@/components/app/Shell";
import { Table } from "@/components/app/Table";
import { Pill } from "@/components/ui/bits";

export default function Consent() {
  const dash = useData(api.dashboard);
  const { data, error, loading, reload } = useData(api.purposes);
  if (loading || dash.loading) return <Loading />;
  if (error) return <ErrorBox error={error} retry={reload} />;
  const rates = new Map((dash.data?.consent || []).map((c) => [c.purpose, c]));

  return (
    <>
      <PageHead title="Consent" sub="Why you use personal data, and who has agreed to each purpose that needs consent." />
      <Table
        head={["Purpose", "Needs consent", "Agreed", "Withdrawn", "Agreement rate", "What people are told"]}
        empty="No purposes set up yet. Add them in DPDP Purpose on your site."
        rows={(data || []).map((p) => {
          const r = rates.get(p.name);
          return [
            <span key="n">
              <Link href={{ pathname: "/app/consent/view/", query: { name: p.name } }} className="font-medium text-brand-600 hover:underline">
                {p.name}
              </Link>
              {!p.enabled && <span className="ml-2 text-xs text-ink-500">(off)</span>}
            </span>,
            p.consent_required ? <Pill t="blue">Yes</Pill> : <Pill>No</Pill>,
            <span key="g" className="tabular-nums">{p.consent_required ? (r?.granted ?? 0) : "—"}</span>,
            <span key="w" className="tabular-nums">{p.consent_required ? (r?.withdrawn ?? 0) : "—"}</span>,
            p.consent_required && r?.rate != null ? (
              <div key="r" className="flex min-w-28 items-center gap-2">
                <div className="h-2 flex-1 rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${r.rate}%` }} />
                </div>
                <span className="text-xs tabular-nums">{Math.round(r.rate)}%</span>
              </div>
            ) : (
              "—"
            ),
            <span key="d" className="text-xs text-ink-700">{p.description || "—"}</span>,
          ];
        })}
      />
    </>
  );
}
