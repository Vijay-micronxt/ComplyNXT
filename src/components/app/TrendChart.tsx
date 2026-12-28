"use client";

import { useState } from "react";
import { fmtDate } from "@/components/ui/bits";

/** Readiness score over time: one line, hover for each check-up, with a table view. */
export function TrendChart({ points }: { points: { name: string; date: string; score: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const W = 560, H = 180, L = 32, R = 12, T = 12, B = 26;
  const x = (i: number) => L + (points.length < 2 ? (W - L - R) / 2 : (i * (W - L - R)) / (points.length - 1));
  const y = (v: number) => T + ((100 - v) * (H - T - B)) / 100;
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.score)}`).join(" ");
  const h = hover !== null ? points[hover] : null;

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <button className="text-xs font-medium text-brand-600 hover:underline" onClick={() => setTable(!table)}>
          {table ? "Show chart" : "Show as table"}
        </button>
      </div>
      {table ? (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-ink-500">
              <th className="py-1 font-medium">Check-up</th>
              <th className="py-1 font-medium">Date</th>
              <th className="py-1 text-right font-medium">Score</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.name} className="border-t border-line">
                <td className="py-1.5">{p.name}</td>
                <td className="py-1.5">{fmtDate(p.date)}</td>
                <td className="py-1.5 text-right tabular-nums">{p.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Readiness score over time" onMouseLeave={() => setHover(null)}>
            {[0, 50, 100].map((v) => (
              <g key={v}>
                <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#eef1f5" />
                <text x={L - 6} y={y(v) + 3} textAnchor="end" className="fill-ink-500" style={{ fontSize: 10 }}>
                  {v}
                </text>
              </g>
            ))}
            {h && <line x1={x(hover!)} x2={x(hover!)} y1={T} y2={H - B} stroke="#a9b1c0" strokeDasharray="3 3" />}
            <path d={path} fill="none" stroke="#1f6fd6" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {points.map((p, i) => (
              <g key={p.name}>
                <circle cx={x(i)} cy={y(p.score)} r={hover === i ? 5 : 4} fill="#1f6fd6" stroke="#fff" strokeWidth="2" />
                <rect
                  x={x(i) - (W - L - R) / Math.max(points.length, 2) / 2}
                  y={T}
                  width={(W - L - R) / Math.max(points.length, 2)}
                  height={H - T - B}
                  fill="transparent"
                  onMouseEnter={() => setHover(i)}
                />
              </g>
            ))}
            {points.length > 0 && (
              <>
                <text x={x(0)} y={H - 8} textAnchor="start" className="fill-ink-500" style={{ fontSize: 10 }}>
                  {fmtDate(points[0].date)}
                </text>
                <text x={x(points.length - 1)} y={H - 8} textAnchor="end" className="fill-ink-500" style={{ fontSize: 10 }}>
                  {fmtDate(points[points.length - 1].date)}
                </text>
              </>
            )}
          </svg>
          {h && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 rounded-md bg-ink-900 px-2 py-1 text-xs text-white shadow-lift"
              style={{ left: `${(x(hover!) / W) * 100}%`, top: 0 }}
            >
              <span className="font-semibold tabular-nums">{h.score}</span> · {fmtDate(h.date)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
