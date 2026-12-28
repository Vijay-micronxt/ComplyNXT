const ITEMS = [
  ["Tell people", "Publish a clear privacy notice: what you collect, why, and how to complain.", "M4 5h12v2H4V5Zm0 4h12v2H4V9Zm0 4h8v2H4v-2Z"],
  ["Ask first", "Get consent before marketing, keep proof of it, and stop when someone says stop.", "M10 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm-1 10.6 5.3-5.3-1.4-1.4L9 9.8 7.1 7.9 5.7 9.3 9 12.6Z"],
  ["Answer requests", "People can ask to see, correct or erase their data. Reply within the time set.", "M3 4h14v9H6l-3 3V4Zm3 3v2h8V7H6Z"],
  ["Keep it safe", "Limit who sees what, sign in securely, keep logs, and protect backups.", "M10 2 4 4.5v4.8c0 3.7 2.6 7 6 8.2 3.4-1.2 6-4.5 6-8.2V4.5L10 2Z"],
  ["Report breaches", "Tell the Data Protection Board, and the people affected, within 72 hours.", "M10 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm-1 3v6l4.5 2.7.9-1.5-3.4-2V5H9Z"],
  ["Don't keep for ever", "Delete personal data once it is no longer needed for its purpose.", "M7 2h6l1 2h3v2H3V4h3l1-2Zm-2 6h10l-1 10H6L5 8Z"],
];

export function Obligations() {
  return (
    <section className="border-y border-line bg-canvas">
      <div className="mx-auto max-w-7xl px-5 py-16">
        <div className="max-w-2xl">
          <span className="eyebrow">What the DPDP Act asks of you</span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Six duties every business holding personal data has to meet</h2>
          <p className="mt-3 text-ink-700">
            The Digital Personal Data Protection Act, 2023 and its Rules apply to customer, employee, student and patient data alike. Penalties
            under the Act go up to ₹250 crore.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ITEMS.map(([title, text, d]) => (
            <div key={title} className="card p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden>
                  <path d={d} />
                </svg>
              </div>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-ink-700">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
