// Calls to the ERPNext site, as the signed-in user, with the OAuth bearer token.
// In demo mode the same calls return made-up data, so every screen works without a site.

import { config } from "./config";
import { getMode, getToken, refreshToken } from "./auth";
import * as demo from "./demo";
import type {
  AuditResult,
  Dashboard,
  FoundRecord,
  Guide,
  Incident,
  IncidentDoc,
  OutsideSystem,
  OutsideSystemDoc,
  Processor,
  ProcessorDoc,
  Purpose,
  PurposeDoc,
  ConsentEntry,
  RightsRequest,
  RightsRequestDoc,
} from "./types";

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

function errorMessage(data: { _server_messages?: string; exception?: string; message?: string } | null, status: number): string {
  try {
    if (data?._server_messages) {
      const first = JSON.parse(JSON.parse(data._server_messages)[0]);
      return String(first.message || first).replace(/<[^>]+>/g, "");
    }
  } catch {
    // fall through
  }
  if (data?.exception) return data.exception.split(":").slice(1).join(":").trim() || data.exception;
  if (status === 403) return "Your ERP user can't see DPDP data. Ask for the DPDP Owner or DPDP Auditor role.";
  return `The site answered ${status}.`;
}

async function call<T>(method: string, opts: { params?: Record<string, unknown>; post?: boolean } = {}, retried = false): Promise<T> {
  const token = getToken();
  if (!token) throw new ApiError("Not signed in.", 401);
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(opts.params || {})) params.set(k, typeof v === "string" ? v : JSON.stringify(v));
  const url = `${config.erpnextUrl}/api/method/${method}${opts.post ? "" : `?${params}`}`;
  const res = await fetch(url, {
    method: opts.post ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${token.access_token}`,
      Accept: "application/json",
      ...(opts.post ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: opts.post ? params : undefined,
  });
  if (res.status === 401 && !retried && (await refreshToken())) return call<T>(method, opts, true);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(errorMessage(data, res.status), res.status);
  return data?.message as T;
}

const isDemo = () => getMode() === "demo";

/** One full record, with its child tables, as the signed-in user may read it. */
const getDoc = <T,>(doctype: string, name: string) => call<T>("frappe.client.get", { params: { doctype, name } });

function list<T>(doctype: string, fields: string[], order_by = "modified desc", limit = 200, filters?: Record<string, unknown>): Promise<T[]> {
  return call<T[]>("frappe.client.get_list", { params: { doctype, fields, order_by, limit_page_length: limit, ...(filters ? { filters } : {}) } });
}

export const api = {
  me: async (): Promise<{ email: string; full_name: string }> => {
    if (isDemo()) return demo.me;
    const email = await call<string>("frappe.auth.get_logged_user");
    const user = await call<{ full_name?: string } | null>("frappe.client.get_value", {
      params: { doctype: "User", filters: { name: email }, fieldname: "full_name" },
    }).catch(() => null);
    return { email, full_name: user?.full_name || email };
  },
  dashboard: (): Promise<Dashboard> => (isDemo() ? demo.later(demo.dashboard) : call<Dashboard>("mxt_compliance.api.get_dashboard")),
  guide: (): Promise<Guide> => (isDemo() ? demo.later(demo.guide) : call<Guide>("mxt_compliance.api.get_guide")),
  results: async (audit: string): Promise<AuditResult[]> => {
    if (isDemo()) return demo.later(demo.results);
    const doc = await call<{ results: AuditResult[] }>("frappe.client.get", { params: { doctype: "DPDP Audit", name: audit } });
    return doc.results || [];
  },
  requests: (): Promise<RightsRequest[]> =>
    isDemo()
      ? demo.later(demo.requests)
      : list("DPDP Rights Request", ["name", "request_type", "status", "requester_name", "received_on", "due_date", "closed_on", "on_time", "for_child", "source"], "received_on desc"),
  request: (name: string): Promise<RightsRequestDoc> =>
    isDemo() ? demo.later(null).then(() => demo.requestDoc(name)) : getDoc<RightsRequestDoc>("DPDP Rights Request", name),
  /** Where the person's data was found. Only DPDP Owner and System Manager may look this up. */
  requestRecords: (name: string): Promise<FoundRecord[]> =>
    isDemo() ? demo.later(null).then(() => demo.requestRecords(name)) : call<FoundRecord[]>("mxt_compliance.dpdp.rights.get_records", { params: { name } }),
  incident: (name: string): Promise<IncidentDoc> =>
    isDemo() ? demo.later(null).then(() => demo.incidentDoc(name)) : getDoc<IncidentDoc>("DPDP Incident", name),
  processor: (name: string): Promise<ProcessorDoc> =>
    isDemo() ? demo.later(null).then(() => demo.processorDoc(name)) : getDoc<ProcessorDoc>("DPDP Processor", name),
  system: (name: string): Promise<OutsideSystemDoc> =>
    isDemo() ? demo.later(null).then(() => demo.systemDoc(name)) : getDoc<OutsideSystemDoc>("DPDP Outside System", name),
  incidents: (): Promise<Incident[]> =>
    isDemo()
      ? demo.later(demo.incidents)
      : list("DPDP Incident", ["name", "title", "status", "category", "became_aware_on", "board_report_due", "board_reported_on", "people_affected"], "became_aware_on desc"),
  processors: (): Promise<Processor[]> =>
    isDemo()
      ? demo.later(demo.processors)
      : list("DPDP Processor", ["name", "service_type", "storage_country", "active", "dpa_signed", "dpa_expires_on", "purpose"], "name asc"),
  systems: (): Promise<OutsideSystem[]> =>
    isDemo()
      ? demo.later(demo.systems)
      : list("DPDP Outside System", ["name", "system_type", "data_held", "reviewed_on", "active", "retention_period"], "name asc"),
  purposes: (): Promise<Purpose[]> =>
    isDemo() ? demo.later(demo.purposes) : list("DPDP Purpose", ["name", "consent_required", "channel", "enabled", "description"], "name asc"),
  purpose: (name: string): Promise<PurposeDoc> =>
    isDemo() ? demo.later(null).then(() => demo.purposeDoc(name)) : getDoc<PurposeDoc>("DPDP Purpose", name),
  /** Every grant and withdrawal for a purpose, newest first. The latest entry per person counts. */
  consents: (purpose: string): Promise<ConsentEntry[]> =>
    isDemo()
      ? demo.later(null).then(() => demo.consentsFor(purpose))
      : list(
          "DPDP Consent",
          ["name", "contact", "contact_kind", "status", "recorded_at", "source", "recorded_by", "party_type", "party", "for_child", "notice_version"],
          "recorded_at desc",
          100,
          { purpose },
        ),
  runAudit: (): Promise<unknown> => (isDemo() ? demo.later({}, 400) : call("mxt_compliance.api.run_audit", { post: true })),
  auditStatus: (): Promise<{ status?: string; audit?: string; error?: string } | null> =>
    isDemo() ? demo.later({ status: "done" }, 1500) : call("mxt_compliance.api.audit_status"),
};
