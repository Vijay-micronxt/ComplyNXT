"use client";

import { useState } from "react";

const FAQ = [
  [
    "Does installing ComplyNXT make my business DPDP compliant?",
    "No software can do that on its own. Compliance also depends on your contracts, your notices and how your staff work. ComplyNXT checks your ERPNext set-up, tells you what to fix, and keeps the records you need to show your work. Have a lawyer review your notices and policies.",
  ],
  [
    "Does my data leave my ERPNext site?",
    "No. ComplyNXT runs inside your site. When you use this web app, your browser fetches the figures from your own site after you log in. Nothing is stored on our servers.",
  ],
  [
    "Who can see the ComplyNXT dashboard?",
    "Users of your ERPNext site with the DPDP Owner, DPDP Auditor or System Manager role. Everyone else is refused by your site, not just hidden by this app.",
  ],
  [
    "Which ERPNext versions does it support?",
    "ERPNext and Frappe v14 and v15, with or without HRMS, Education and Healthcare.",
  ],
  [
    "We also use Tally, Zoho Books or Shopify. Is that covered?",
    "ComplyNXT reads your ERPNext. Other systems that hold personal data are listed as outside services or outside systems, with an agreement or a yearly checklist for each, so they are part of your records too.",
  ],
  ["Is it available in Hindi?", "Yes. Screens, the guide and the privacy notice work in English and Hindi."],
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-20">
      <div className="text-center">
        <span className="eyebrow">Questions</span>
        <h2 className="mt-3 text-3xl font-bold tracking-tight">Frequently asked</h2>
      </div>
      <div className="mt-10 divide-y divide-line rounded-xl border border-line">
        {FAQ.map(([q, a], i) => (
          <div key={q}>
            <button
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium"
              aria-expanded={open === i}
              onClick={() => setOpen(open === i ? null : i)}
            >
              {q}
              <span className={`text-brand-500 transition ${open === i ? "rotate-45" : ""}`} aria-hidden>
                +
              </span>
            </button>
            {open === i && <p className="rise px-5 pb-5 text-sm text-ink-700">{a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
