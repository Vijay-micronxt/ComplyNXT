// Shapes returned by the mxt_compliance app on the ERPNext site.

export type Severity = "Critical" | "High" | "Medium" | "Low";
export type CheckStatus = "Pass" | "Fail" | "Warning" | "Manual" | "N/A";

export type AuditSummary = {
  name: string;
  audited_on: string;
  audited_by: string;
  overall_status: string;
  score: number;
  passed: number;
  failed: number;
  warnings: number;
  manual_pending: number;
  not_applicable: number;
  critical_failures: number;
};

export type Action = {
  check_id: string;
  title: string;
  status: CheckStatus;
  severity: Severity;
  category: string;
  task_ref?: string;
  finding: string;
  fix: string;
  auto_fixable: number;
};

export type Governance = {
  key: string;
  check_id: string;
  title: string;
  severity: Severity;
  state: string;
  confirmed_on: string | null;
  review_due: string | null;
  reference: string | null;
};

export type Dashboard = {
  has_audit: boolean;
  can_run: boolean;
  can_fix: boolean;
  governance: Governance[];
  consent: { purpose: string; granted: number; withdrawn: number; rate: number | null }[];
  requests: { open: number; overdue: number; due_soon: number; closed_year: number; on_time_rate: number | null; by_type: { request_type: string; n: number }[] };
  incidents: { open: { name: string; title: string; status: string; board_report_due?: string }[]; reported_year: number; reported_late_year: number; logged_year: number } | null;
  guide: { done: number; total: number } | null;
  business: { business_type: string; label: string; confirmed: boolean; points: { text: string; url: string }[] } | null;
  processors: { active: number; missing: string[]; expired: string[]; expiring: string[]; abroad: number; unlisted: number } | null;
  outside: { total: number; reviewed: number; due_soon: string[]; overdue: string[]; gaps: number } | null;
  starter_pack: { pack: string; records: number } | null;
  disclaimer: string;
  latest?: AuditSummary;
  previous?: AuditSummary | null;
  score_change?: number | null;
  days_since_audit?: number;
  trend?: { name: string; date: string; score: number }[];
  categories?: { category: string; open: number; total: number; score: number }[];
  open_by_severity?: Partial<Record<Severity, number>>;
  top_actions?: Action[];
  changes?: { new_failures: Action[]; fixed: Action[] };
};

export type GuideStep = { key: string; topic?: string; route?: string[] | string; done: boolean; title: string; why: string; how: string };
export type Guide = { steps: GuideStep[]; done: number; topics: { key: string; title: string; html: string; recommended?: boolean }[] };

export type AuditResult = {
  check_id: string;
  title: string;
  status: CheckStatus;
  severity: Severity;
  category: string;
  finding: string;
  expected?: string;
  fix: string;
  reference?: string;
  auto_fixable?: number;
};

export type RightsRequest = {
  name: string;
  request_type: string;
  status: string;
  requester_name?: string;
  received_on: string;
  due_date?: string;
  closed_on?: string;
  on_time?: number;
  for_child?: number;
  source?: string;
};

export type RightsRequestDoc = RightsRequest & {
  contact?: string;
  contact_kind?: string;
  assigned_to?: string;
  details?: string;
  child_name?: string;
  child_doctype?: string;
  child_record?: string;
  parent_on_file?: number;
  relation_note?: string;
  nominee_name?: string;
  nominee_contact?: string;
  nominee_relation?: string;
  verified?: number;
  verification_method?: string;
  verified_by?: string;
  verified_on?: string;
  records_found?: number;
  other_systems_checked?: number;
  other_systems_note?: string;
  response?: string;
  closed_by?: string;
};

export type FoundRecord = { doctype: string; name: string; matched_on?: string; via?: string | null };

export type Incident = {
  name: string;
  title: string;
  status: string;
  category?: string;
  became_aware_on?: string;
  board_report_due?: string;
  board_reported_on?: string;
  people_affected?: number;
};

export type IncidentDoc = Incident & {
  personal_data?: string;
  detected_on?: string;
  reported_by?: string;
  incident_owner?: string;
  description?: string;
  affected_doctypes?: string;
  data_categories?: string;
  people_affected_is_estimate?: number;
  likely_consequences?: string;
  containment?: string;
  root_cause?: string;
  safety_advice?: string;
  preventive_measures?: string;
  board_reference?: string;
  people_notified_on?: string;
  people_notified_count?: number;
  clients_notified_on?: string;
  timeline?: { at?: string; action?: string; by?: string }[];
  lessons?: string;
  closed_on?: string;
  reported_on_time?: number;
};

export type Processor = {
  name: string;
  service_type: string;
  storage_country?: string;
  active: number;
  dpa_signed: number;
  dpa_expires_on?: string;
  purpose?: string;
};

export type ProcessorDoc = Processor & {
  data_categories?: string;
  storage_region?: string;
  contract_ref?: string;
  dpa_start?: string;
  certifications?: string;
  breach_contact?: string;
  found_by?: string;
  notes?: string;
};

export type OutsideSystem = {
  name: string;
  system_type: string;
  data_held?: string;
  reviewed_on?: string;
  active: number;
  retention_period?: string;
};

export type OutsideSystemDoc = OutsideSystem & {
  looked_after_by?: string;
  processor?: string;
  about_whom?: string;
  reviewed_by?: string;
  review_ref?: string;
  checklist?: { question: string; answer?: string; note?: string }[];
};

export type Purpose = { name: string; consent_required: number; channel?: string; enabled: number; description?: string };
export type PurposeDoc = Purpose & { notice_version?: string; show_on_consent_page?: number; for_children?: number; modified?: string };
export type ConsentEntry = {
  name: string;
  contact: string;
  contact_kind?: string;
  status: "Granted" | "Withdrawn";
  recorded_at: string;
  source?: string;
  recorded_by?: string;
  party_type?: string;
  party?: string;
  for_child?: number;
  notice_version?: string;
};
