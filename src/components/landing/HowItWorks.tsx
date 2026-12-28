const STEPS = [
  ["Install on your ERPNext", "Your partner adds the ComplyNXT app to your site. It runs inside your own ERPNext, so personal data stays where it already is."],
  ["Run the first check-up", "In minutes you get a score, the gaps that matter most, and plain steps to close each one. A guide walks you through the rest."],
  ["Keep it up, month by month", "Requests, consent, breaches and reviews are tracked as they happen. A monthly summary tells the owner what changed."],
];

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 border-y border-line bg-canvas">
      <div className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">How it works</span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Up and running in an afternoon</h2>
        </div>
        <ol className="relative mt-12 grid gap-6 md:grid-cols-3">
          <div className="absolute left-0 right-0 top-6 -z-0 hidden h-px bg-brand-200 md:block" />
          {STEPS.map(([title, text], i) => (
            <li key={title} className="relative card p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-lg font-bold text-white ring-8 ring-canvas">
                {i + 1}
              </span>
              <h3 className="mt-5 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-ink-700">{text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {[
            ["Your data stays home", "The check-up and all registers run on your ERPNext. This web app only shows what your site sends to your browser."],
            ["Sign in with your ERPNext", "You log in through your own site. Only users with a DPDP role on that site see anything."],
            ["Honest by design", "ComplyNXT shows where you stand and what to do. It does not certify compliance or replace a lawyer."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-xl border border-dashed border-brand-200 bg-white p-5">
              <div className="font-semibold">{t}</div>
              <p className="mt-1 text-sm text-ink-700">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
