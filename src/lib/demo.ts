// Made-up data for the demo: a travel agency. No real person or company.

import data from "./demo-data.json";
import type { Action, AuditResult, Dashboard, FoundRecord, Guide, Incident, OutsideSystem, Processor, Purpose, RightsRequest, RightsRequestDoc, Severity } from "./types";

export const later = <T,>(value: T, ms = 350): Promise<T> => new Promise((r) => setTimeout(() => r(value), ms));

const hours = (h: number) => new Date(Date.now() + h * 3600_000).toISOString();
const days = (d: number) => hours(d * 24).slice(0, 10);

export const me = { email: "owner@saffrontrails.example", full_name: "Demo Owner" };
export const organisation = "Saffron Trails Travel (demo)";

export const results = data.results as AuditResult[];

const SEVERITY_ORDER: Severity[] = ["Critical", "High", "Medium", "Low"];
const open = results.filter((r) => r.status === "Fail" || r.status === "Warning");

const categories = Array.from(new Set(results.map((r) => r.category))).map((category) => {
  const rows = results.filter((r) => r.category === category && r.status !== "N/A");
  const passed = rows.filter((r) => r.status === "Pass").length;
  return {
    category,
    total: rows.length,
    open: rows.filter((r) => r.status !== "Pass").length,
    score: rows.length ? Math.round((passed / rows.length) * 1000) / 10 : 100,
  };
});

const top_actions: Action[] = results
  .filter((r) => r.status === "Fail")
  .sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity))
  .slice(0, 5)
  .map((r) => ({ ...r, auto_fixable: r.auto_fixable || 0 }));

const count = (s: string) => results.filter((r) => r.status === s).length;

export const dashboard: Dashboard = {
  has_audit: true,
  can_run: true,
  can_fix: true,
  disclaimer:
    "This is a self-check of how the site is set up. It is not legal advice and not a certificate of compliance with the DPDP Act.",
  latest: {
    name: "DPDP-AUD-DEMO-0006",
    audited_on: hours(-2),
    audited_by: me.email,
    overall_status: "Partially Compliant",
    score: 58.4,
    passed: count("Pass"),
    failed: count("Fail"),
    warnings: count("Warning"),
    manual_pending: count("Manual"),
    not_applicable: count("N/A"),
    critical_failures: results.filter((r) => r.status === "Fail" && r.severity === "Critical").length,
  },
  score_change: 6.1,
  days_since_audit: 0,
  trend: [31.2, 38.7, 44.0, 47.9, 52.3, 58.4].map((score, i) => ({ name: `DPDP-AUD-DEMO-000${i + 1}`, date: days(-75 + i * 15), score })),
  categories,
  open_by_severity: Object.fromEntries(SEVERITY_ORDER.map((s) => [s, open.filter((r) => r.severity === s).length])),
  top_actions,
  changes: { new_failures: [], fixed: [] },
  governance: results
    .filter((r) => r.check_id.startsWith("GOV"))
    .map((r) => ({
      key: r.check_id,
      check_id: r.check_id,
      title: r.title,
      severity: r.severity,
      state: r.status === "Pass" ? "Confirmed" : r.status === "Manual" ? "Missing" : "Review due soon",
      confirmed_on: r.status === "Pass" ? days(-40) : null,
      review_due: r.status === "Pass" ? days(325) : null,
      reference: null,
    })),
  consent: [
    { purpose: "Holiday offers and deals", granted: 412, withdrawn: 37, rate: 91.8 },
    { purpose: "Booking updates", granted: 0, withdrawn: 0, rate: null },
  ],
  requests: { open: 3, overdue: 1, due_soon: 1, closed_year: 9, on_time_rate: 88.9, by_type: [] },
  incidents: {
    open: [{ name: "DPDP-INC-DEMO-02", title: "Laptop with passport scans stolen from the office", status: "Investigating", board_report_due: hours(31) }],
    reported_year: 1,
    reported_late_year: 0,
    logged_year: 2,
  },
  guide: { done: 6, total: 14 },
  business: {
    business_type: "Services",
    label: "Travel and tourism",
    confirmed: true,
    points: [
      { text: "Passport, visa and date-of-birth details are sensitive: let only the staff who book trips see them.", url: "/app/dpdp-data-map" },
      { text: "Hotels, airlines and visa agents abroad get travellers' data: list each as an outside service and sign an agreement.", url: "/app/dpdp-processor" },
      { text: "Ask before you send holiday offers on WhatsApp, SMS or email, and honour STOP straight away.", url: "/app/dpdp-purpose" },
      { text: "Delete passport copies once the trip and any visa follow-up are over.", url: "/app/dpdp-retention-rule" },
    ],
  },
  processors: { active: 6, missing: ["Desert Palm Hotels", "Andaman Sea Resorts", "SkyLink Air Booking", "EasyVisa Agents", "ChatReach Messaging"], expired: [], expiring: [], abroad: 4, unlisted: 1 },
  outside: { total: 3, reviewed: 1, due_soon: [], overdue: ["Office CCTV"], gaps: 2 },
  starter_pack: null,
};

const ORDER = ["owner", "contacts", "datamap", "audit", "purposes", "processors", "outside", "requests", "notice", "retention", "breach", "children", "fix", "summary"];
export const guide: Guide = {
  steps: [...data.steps].sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key)),
  done: 6,
  topics: [],
};

export const requests: RightsRequest[] = [
  { name: "DPDP-REQ-DEMO-12", request_type: "Access", status: "Verified", requester_name: "Rohit Mehta", received_on: hours(-24 * 27), due_date: days(3), source: "Web form" },
  { name: "DPDP-REQ-DEMO-11", request_type: "Erasure", status: "Open", requester_name: "Kabir Malhotra", received_on: hours(-24 * 33), due_date: days(-3), source: "Email" },
  { name: "DPDP-REQ-DEMO-10", request_type: "Withdraw consent", status: "In Progress", requester_name: "Sneha Kulkarni", received_on: hours(-24 * 4), due_date: days(26), source: "Web form" },
  { name: "DPDP-REQ-DEMO-09", request_type: "Access", status: "Completed", requester_name: "Meera Rao", received_on: hours(-24 * 60), due_date: days(-30), closed_on: hours(-24 * 41), on_time: 1, for_child: 1, source: "Web form" },
  { name: "DPDP-REQ-DEMO-08", request_type: "Correction", status: "Completed", requester_name: "Farah Siddiqui", received_on: hours(-24 * 80), due_date: days(-50), closed_on: hours(-24 * 72), on_time: 1, source: "Phone call" },
  { name: "DPDP-REQ-DEMO-07", request_type: "Erasure", status: "Completed", requester_name: "Arjun Das", received_on: hours(-24 * 120), due_date: days(-90), closed_on: hours(-24 * 85), on_time: 0, source: "Email" },
];

const REQUEST_DETAILS: Record<string, Partial<RightsRequestDoc>> = {
  "DPDP-REQ-DEMO-12": {
    contact: "rohit.mehta@example.com", contact_kind: "Email", assigned_to: me.email,
    details: "Please send me a copy of all the personal details you hold about me, including passport details from my Dubai trip.",
    verified: 1, verification_method: "One-time code", verified_on: hours(-24 * 26), records_found: 4,
  },
  "DPDP-REQ-DEMO-11": {
    contact: "kabir.m@example.com", contact_kind: "Email", assigned_to: me.email,
    details: "I no longer travel with you. Delete my account, my passport copy and my phone number.", records_found: 3,
  },
  "DPDP-REQ-DEMO-10": {
    contact: "+91 98200 00000", contact_kind: "Phone", details: "Stop sending me holiday offers on WhatsApp.",
    verified: 1, verification_method: "Matched details on file", verified_on: hours(-24 * 3), records_found: 2,
  },
  "DPDP-REQ-DEMO-09": {
    contact: "meera.rao@example.com", contact_kind: "Email", child_name: "Ananya Rao", child_doctype: "Contact", child_record: "Ananya Rao",
    parent_on_file: 1, relation_note: "Mother; listed as parent on the school-trip booking.",
    details: "As her mother, I'd like to see what you hold about my daughter from the school trip.",
    verified: 1, verification_method: "ID document seen", verified_on: hours(-24 * 58), records_found: 3,
    other_systems_checked: 1, other_systems_note: "Passport copies spreadsheet: one row, included in the reply.",
    response: "<p>We sent the access export by email on the date shown. It lists every record we hold about Ananya.</p>", closed_by: me.email,
  },
  "DPDP-REQ-DEMO-08": {
    contact: "farah.s@example.com", contact_kind: "Email", details: "My surname is misspelt on my bookings.",
    verified: 1, verification_method: "Matched details on file", verified_on: hours(-24 * 79), records_found: 2,
    response: "<p>Corrected on the customer record and both bookings.</p>", closed_by: me.email,
  },
  "DPDP-REQ-DEMO-07": {
    contact: "arjun.das@example.com", contact_kind: "Email", details: "Please delete everything you have about me.",
    verified: 1, verification_method: "One-time code", verified_on: hours(-24 * 118), records_found: 5,
    other_systems_checked: 1, other_systems_note: "Removed from the passport copies spreadsheet.",
    response: "<p>Your contact details and passport copy are deleted. Invoices are kept for 8 years, as tax law requires.</p>", closed_by: me.email,
  },
};

export function requestDoc(name: string): RightsRequestDoc {
  const base = requests.find((r) => r.name === name);
  if (!base) throw new Error(`Request ${name} was not found.`);
  return { ...base, ...REQUEST_DETAILS[name] };
}

export function requestRecords(name: string): FoundRecord[] {
  const doc = requestDoc(name);
  const person = (doc.for_child ? doc.child_name : doc.requester_name) || "";
  const rows: FoundRecord[] = [
    { doctype: "Customer", name: person, matched_on: "email" },
    { doctype: "Contact", name: person, matched_on: "email" },
    { doctype: "Sales Invoice", name: "ACC-SINV-2026-00418", matched_on: "customer", via: `Customer ${person}` },
    { doctype: "File", name: "passport_copy.pdf", matched_on: "attachment", via: `Customer ${person}` },
    { doctype: "DPDP Consent", name: "DPDP-CON-DEMO-0091", matched_on: "contact" },
  ];
  return rows.slice(0, doc.records_found || 0);
}

export const incidents: Incident[] = [
  { name: "DPDP-INC-DEMO-02", title: "Laptop with passport scans stolen from the office", status: "Investigating", category: "Loss or theft of device", became_aware_on: hours(-41), board_report_due: hours(31), people_affected: 120 },
  { name: "DPDP-INC-DEMO-01", title: "Booking confirmation emailed to the wrong traveller", status: "Closed", category: "Disclosure by mistake", became_aware_on: hours(-24 * 95), board_report_due: hours(-24 * 92), board_reported_on: hours(-24 * 93), people_affected: 1 },
];

export const processors: Processor[] = [
  { name: "Andaman Sea Resorts", service_type: "Other", storage_country: "Thailand", active: 1, dpa_signed: 0, purpose: "Resort bookings in Phuket" },
  { name: "ChatReach Messaging", service_type: "WhatsApp / SMS gateway", storage_country: "Ireland", active: 1, dpa_signed: 0, purpose: "WhatsApp booking updates and offers" },
  { name: "Desert Palm Hotels", service_type: "Other", storage_country: "United Arab Emirates", active: 1, dpa_signed: 0, purpose: "Hotel bookings in Dubai" },
  { name: "EasyVisa Agents", service_type: "Implementation partner", storage_country: "India", active: 1, dpa_signed: 0, purpose: "Visa applications" },
  { name: "PayQuick Gateway", service_type: "Payment", storage_country: "India", active: 1, dpa_signed: 1, dpa_expires_on: days(165), purpose: "Card and UPI payments" },
  { name: "SkyLink Air Booking", service_type: "Other", storage_country: "Spain", active: 1, dpa_signed: 0, purpose: "Flight booking system" },
];

export const systems: OutsideSystem[] = [
  { name: "Office CCTV", system_type: "CCTV", data_held: "Video of visitors at the front desk", active: 1, retention_period: "30 days" },
  { name: "Online booking website", system_type: "Online store", data_held: "Enquiries, bookings, traveller names and phones", active: 1, retention_period: "3 years", reviewed_on: days(-120) },
  { name: "Passport copies spreadsheet", system_type: "Spreadsheet or shared file", data_held: "Passport numbers and scans for visa files", active: 1, retention_period: "Not decided", reviewed_on: days(-20) },
];

export const purposes: Purpose[] = [
  { name: "Booking updates", consent_required: 0, channel: "Any", enabled: 1, description: "Tickets, vouchers, itinerary changes and travel alerts for a booked trip." },
  { name: "Holiday offers and deals", consent_required: 1, channel: "Any", enabled: 1, description: "Holiday packages, seasonal deals and early-bird offers by WhatsApp, SMS and email." },
];
