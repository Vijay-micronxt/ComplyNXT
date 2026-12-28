"use client";

import { useState } from "react";
import { ScoreRing, scoreTone } from "@/components/ui/bits";
import { DemoButton } from "@/components/ui/LoginButton";

type Q = { q: string; weight: number; gap: string; how: string };

const QUESTIONS: Q[] = [
  { q: "Does every staff login use two-factor sign-in?", weight: 15, gap: "Logins rely on passwords only", how: "The check-up lists every user without it and shows exactly where to switch it on." },
  { q: "Is there a published privacy notice with a named grievance contact?", weight: 12, gap: "No privacy notice", how: "Generate one from what your site actually holds, in English and Hindi." },
  { q: "Do you record consent before sending offers by WhatsApp, SMS or email?", weight: 14, gap: "No proof of marketing consent", how: "Consent per purpose, with STOP replies and opt-outs recorded automatically." },
  { q: "Could you answer a request to see or erase someone's data within the deadline?", weight: 13, gap: "No process for people's requests", how: "A public request form, a due-date clock, and an erasure that keeps what tax law needs." },
  { q: "Do you know who would report a data breach, and that it is due in 72 hours?", weight: 14, gap: "No breach plan", how: "Log an incident and a countdown starts, with the Board and people notices drafted." },
  { q: "Do you have a signed agreement with every outside service that gets customer data?", weight: 11, gap: "Outside services without agreements", how: "ComplyNXT finds the services your site sends data to and tracks each agreement." },
  { q: "Are passport, PAN, Aadhaar and bank details hidden from staff who don't need them?", weight: 11, gap: "Sensitive fields visible to everyone", how: "The data map finds these fields and the check-up shows who can see them." },
  { q: "Do you delete old personal data on a schedule?", weight: 10, gap: "Personal data kept for ever", how: "Retention rules that clear old records, with a preview before anything is deleted." },
];

type A = "yes" | "no" | "unsure";

export function ReadinessCheck() {
  const [answers, setAnswers] = useState<Record<number, A>>({});
  const [step, setStep] = useState(0);
  const done = step >= QUESTIONS.length;
  const score = Math.round(
    QUESTIONS.reduce((s, q, i) => s + (answers[i] === "yes" ? q.weight : answers[i] === "unsure" ? q.weight * 0.25 : 0), 0),
  );
  const gaps = QUESTIONS.filter((_, i) => answers[i] !== "yes");

  function answer(a: A) {
    setAnswers({ ...answers, [step]: a });
    setStep(step + 1);
  }

  return (
    <section id="check" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <span className="eyebrow">Two-minute readiness check</span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight">Where does your business stand today?</h2>
          <p className="mt-3 text-ink-700">
            Answer eight quick questions. You&apos;ll see a rough readiness score and the gaps to close first. Nothing you click here is sent
            anywhere.
          </p>
          <p className="mt-4 text-sm text-ink-500">
            Once installed, ComplyNXT runs 46 checks on your actual ERPNext set-up, so the real picture is far more precise than this quick quiz.
          </p>
        </div>

        <div className="card p-6 sm:p-8" aria-live="polite">
          {!done ? (
            <div key={step} className="rise">
              <div className="flex items-center justify-between text-xs text-ink-500">
                <span>
                  Question {step + 1} of {QUESTIONS.length}
                </span>
                {step > 0 && (
                  <button className="font-medium text-brand-600 hover:underline" onClick={() => setStep(step - 1)}>
                    ← Back
                  </button>
                )}
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(step / QUESTIONS.length) * 100}%` }} />
              </div>
              <p className="mt-6 text-lg font-semibold">{QUESTIONS[step].q}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {(
                  [
                    ["yes", "Yes"],
                    ["no", "No"],
                    ["unsure", "Not sure"],
                  ] as const
                ).map(([v, label]) => (
                  <button
                    key={v}
                    onClick={() => answer(v)}
                    className={`btn-ghost py-3 ${answers[step] === v ? "border-brand-500 text-brand-600" : ""}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="rise">
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                <ScoreRing score={score} size={140} />
                <div>
                  <p className="text-lg font-semibold">
                    {scoreTone(score) === "green"
                      ? "A good start. A full check-up will confirm the details."
                      : scoreTone(score) === "amber"
                        ? "Some of the basics are in place, with real gaps to close."
                        : "Most of the groundwork is still to do. ComplyNXT walks you through it."}
                  </p>
                  <p className="mt-1 text-sm text-ink-500">
                    This is an indication from your answers, not an assessment of your site, and not legal advice.
                  </p>
                </div>
              </div>
              {gaps.length > 0 && (
                <div className="mt-6">
                  <div className="text-sm font-semibold">Close these first</div>
                  <ul className="mt-3 space-y-3">
                    {gaps
                      .sort((a, b) => b.weight - a.weight)
                      .slice(0, 4)
                      .map((g) => (
                        <li key={g.gap} className="flex gap-3 rounded-lg bg-canvas p-3 text-sm">
                          <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-bad" />
                          <span>
                            <span className="font-medium">{g.gap}.</span> <span className="text-ink-700">{g.how}</span>
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <DemoButton className="btn-primary" label="See it in the demo" />
                <button
                  className="btn-ghost"
                  onClick={() => {
                    setAnswers({});
                    setStep(0);
                  }}
                >
                  Start again
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
