"use client";

import { useState } from "react";

const INDUSTRIES = [
  {
    key: "retail",
    name: "Retail and e-commerce",
    who: "Customers, shoppers, suppliers' contact people",
    points: [
      "Ask before you send offers: every promotional SMS, WhatsApp or email needs the customer's consent, and an easy way to stop.",
      "Your online store, payment gateway, courier and messaging service get customer data: list them and sign an agreement with each.",
      "Customers can ask what you hold about them, or ask you to delete it. Answer within the time the law sets.",
      "Invoices stay for tax; contact details of customers who stopped buying can go.",
    ],
  },
  {
    key: "mfg",
    name: "Manufacturing and distribution",
    who: "Employees, job applicants, dealers, suppliers",
    points: [
      "Employee records hold your most sensitive data (ID numbers, bank details, health): let only HR and payroll see them.",
      "Payroll, transport, dealer and software providers get personal data: list them and sign an agreement with each.",
      "Keep ex-employees' ID and bank details only as long as labour and tax law need them.",
      "Decide now who handles a data breach, so the report to the Board goes out within 72 hours.",
    ],
  },
  {
    key: "school",
    name: "Schools and colleges",
    who: "Students, parents and guardians, staff, applicants",
    points: [
      "Students under 18 need a parent's consent you can prove. Ask separately for photos, trips, health care and messages.",
      "No advertising, tracking or profiling aimed at children, even with a parent's consent.",
      "CCTV, biometric attendance, bus tracking and learning apps hold children's data too: list each and answer its yearly checklist.",
      "Keep admission registers and marks as board rules require; clear contact details some years after students leave.",
    ],
  },
  {
    key: "health",
    name: "Hospitals and clinics",
    who: "Patients and their families, staff",
    points: [
      "Health records are the most sensitive data there is: let only the staff who treat a patient see them.",
      "Medical records must be kept as long as medical rules require: an erasure request is handled by a person, not automatically.",
      "Labs, insurers, pharmacies and software providers get patient data: list them and sign an agreement with each.",
      "A leaked health record is a data breach: report it within 72 hours and tell the patients.",
    ],
  },
  {
    key: "services",
    name: "Services and travel",
    who: "Clients, travellers, contact people, staff",
    points: [
      "Passport, visa and date-of-birth details are sensitive: let only the staff who need them see them.",
      "Hotels, airlines and agents abroad get travellers' data: list each one and sign an agreement.",
      "Ask before you send newsletters or holiday offers, and honour STOP straight away.",
      "Remove enquiries that never became work, and passport copies once the trip is over.",
    ],
  },
];

export function Industries() {
  const [active, setActive] = useState(INDUSTRIES[0].key);
  const ind = INDUSTRIES.find((x) => x.key === active)!;
  return (
    <section id="industries" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
      <div className="max-w-2xl">
        <span className="eyebrow">Made for your kind of business</span>
        <h2 className="mt-3 text-3xl font-bold tracking-tight">Choose your business type, see what matters most for you</h2>
        <p className="mt-3 text-ink-700">ComplyNXT reorders its guide and its advice to suit how your business uses personal data.</p>
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-[18rem_1fr]">
        <div className="flex gap-2 overflow-x-auto lg:flex-col" role="tablist" aria-label="Industries">
          {INDUSTRIES.map((x) => (
            <button
              key={x.key}
              role="tab"
              aria-selected={x.key === active}
              onClick={() => setActive(x.key)}
              className={`shrink-0 rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
                x.key === active ? "bg-brand-50 text-brand-700 ring-1 ring-brand-200" : "text-ink-700 hover:bg-canvas"
              }`}
            >
              {x.name}
            </button>
          ))}
        </div>
        <div key={ind.key} className="card rise p-6" role="tabpanel">
          <div className="text-sm text-ink-500">
            Whose data: <span className="font-medium text-ink-900">{ind.who}</span>
          </div>
          <ol className="mt-5 grid gap-4 sm:grid-cols-2">
            {ind.points.map((p, i) => (
              <li key={p} className="flex gap-3 rounded-lg bg-canvas p-4 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-semibold text-white">{i + 1}</span>
                <span className="text-ink-700">{p}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
