"use client";

import { useEffect, useState } from "react";
import { DemoButton, LoginButton } from "@/components/ui/LoginButton";
import { ScoreRing } from "@/components/ui/bits";

const BARS = [
  ["Access security", 72],
  ["Logging", 50],
  ["Permissions", 60],
  ["Files", 50],
  ["Governance", 44],
] as const;

/** A moving preview of the app: the score climbs as fixes are made. */
function Preview() {
  const steps = [41, 58, 74, 86];
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % steps.length), 2600);
    return () => clearInterval(id);
  }, [steps.length]);
  const score = steps[i];
  const lift = (score - 41) / 45;

  return (
    <div className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-tr from-brand-100 via-white to-sky-50 blur-2xl" />
      <div className="card overflow-hidden shadow-lift">
        <div className="flex items-center gap-1.5 border-b border-line bg-canvas px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
          <span className="ml-3 text-xs text-ink-500">ComplyNXT · Overview</span>
        </div>
        <div className="grid gap-5 p-5 sm:grid-cols-[auto_1fr]">
          <div className="flex flex-col items-center">
            <ScoreRing score={score} size={128} />
            <span className="mt-1 text-xs text-ink-500">After {i} round{i === 1 ? "" : "s"} of fixes</span>
          </div>
          <div className="space-y-2.5">
            {BARS.map(([label, base]) => {
              const v = Math.round(base + (100 - base) * lift * 0.85);
              return (
                <div key={label}>
                  <div className="flex justify-between text-xs">
                    <span className="text-ink-700">{label}</span>
                    <span className="tabular-nums text-ink-500">{v}%</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-brand-500 transition-all duration-700" style={{ width: `${v}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-3 divide-x divide-line border-t border-line text-center">
          {[
            ["Requests due", i < 2 ? "2" : "0"],
            ["Breach clock", i < 3 ? "31h left" : "Reported"],
            ["Agreements", `${2 + i} of 6`],
          ].map(([k, v]) => (
            <div key={k} className="px-2 py-3">
              <div className="text-sm font-semibold tabular-nums">{v}</div>
              <div className="text-[11px] text-ink-500">{k}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="card absolute -right-3 -top-5 hidden items-center gap-2 px-3 py-2 text-xs shadow-lift sm:flex">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-ok">✓</span>
        Fixed in one click: strong password policy
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_80%_-10%,#d7e7fa_0%,transparent_60%)]" />
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 lg:grid-cols-2 lg:pt-24">
        <div className="rise">
          <span className="eyebrow">For businesses in India running ERPNext</span>
          <h1 className="mt-4 text-4xl font-bold leading-[1.1] tracking-tight text-ink-900 sm:text-5xl">
            Get your ERPNext ready for the <span className="text-brand-500">DPDP Act</span>, one clear step at a time.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink-700">
            ComplyNXT checks how your site handles personal data, shows what to fix first, and keeps the records the law asks for: consent,
            people&apos;s requests, data breaches and the outside services you share data with.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LoginButton className="btn-primary px-5 py-3 text-base" />
            <DemoButton className="btn-ghost px-5 py-3 text-base" />
          </div>
          <ul className="mt-8 grid gap-2 text-sm text-ink-700 sm:grid-cols-2">
            {["Runs inside your own ERPNext", "Personal data never leaves your site", "Plain-language steps, in English and Hindi", "Works with ERPNext v14 and v15"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-50 text-[11px] text-brand-600">✓</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="rise [animation-delay:150ms]">
          <Preview />
        </div>
      </div>
    </section>
  );
}
