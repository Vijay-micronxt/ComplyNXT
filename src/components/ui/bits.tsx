import type { ReactNode } from "react";
import type { CheckStatus, Severity } from "@/lib/types";

const tone = {
  green: "bg-emerald-50 text-ok ring-emerald-200",
  amber: "bg-amber-50 text-warn ring-amber-200",
  red: "bg-red-50 text-bad ring-red-200",
  blue: "bg-brand-50 text-brand-700 ring-brand-200",
  grey: "bg-slate-50 text-ink-500 ring-slate-200",
};
export type Tone = keyof typeof tone;

export function Pill({ children, t = "grey" }: { children: ReactNode; t?: Tone }) {
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${tone[t]}`}>{children}</span>;
}

export const severityTone = (s: Severity): Tone => ({ Critical: "red", High: "amber", Medium: "blue", Low: "grey" } as const)[s] ?? "grey";
export const statusTone = (s: CheckStatus | string): Tone =>
  (({ Pass: "green", Fail: "red", Warning: "amber", Manual: "blue", "N/A": "grey" }) as Record<string, Tone>)[s] ?? "grey";

export function Stat({ label, value, hint, t }: { label: string; value: ReactNode; hint?: ReactNode; t?: Tone }) {
  const color = t === "red" ? "text-bad" : t === "amber" ? "text-warn" : t === "green" ? "text-ok" : "text-ink-900";
  return (
    <div className="card p-4">
      <div className="text-xs font-medium text-ink-500">{label}</div>
      <div className={`mt-1 text-2xl font-semibold tabular-nums ${color}`}>{value}</div>
      {hint && <div className="mt-1 text-xs text-ink-500">{hint}</div>}
    </div>
  );
}

export function scoreTone(score: number): Tone {
  return score >= 80 ? "green" : score >= 50 ? "amber" : "red";
}

/** A ring that fills to the score. */
export function ScoreRing({ score, size = 132, label = "Readiness" }: { score: number; size?: number; label?: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const t = scoreTone(score);
  const stroke = t === "green" ? "#16865a" : t === "amber" ? "#c27a06" : "#d23f3f";
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`${label}: ${score} out of 100`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#e3e8ef" strokeWidth="10" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke={stroke}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${(c * Math.max(0, Math.min(100, score))) / 100} ${c}`}
        transform="rotate(-90 60 60)"
        style={{ transition: "stroke-dasharray .8s ease" }}
      />
      <text x="60" y="58" textAnchor="middle" className="fill-ink-900" style={{ fontSize: 26, fontWeight: 700 }}>
        {Math.round(score)}
      </text>
      <text x="60" y="77" textAnchor="middle" className="fill-ink-500" style={{ fontSize: 10 }}>
        out of 100
      </text>
    </svg>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-500">
        <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden>
          <path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-.9 4.5h1.8v5h-1.8v-5Zm0 6.2h1.8v1.8h-1.8v-1.8Z" />
        </svg>
      </div>
      <div className="font-semibold">{title}</div>
      {children && <div className="mt-1 max-w-md text-sm text-ink-500">{children}</div>}
    </div>
  );
}

export const fmtDate = (s?: string | null) =>
  s ? new Date(s.replace(" ", "T")).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
export const fmtDateTime = (s?: string | null) =>
  s
    ? new Date(s.replace(" ", "T")).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : "—";

/** Whole hours from now until a site datetime ("2026-12-28 10:00:00"); negative once it has passed. */
export const hoursUntil = (s: string) => Math.round((new Date(s.replace(" ", "T")).getTime() - Date.now()) / 3600_000);

/** Whole days since a date ("2026-12-28"). */
export const daysSince = (s: string) => Math.floor((Date.now() - new Date(s).getTime()) / 86400_000);
