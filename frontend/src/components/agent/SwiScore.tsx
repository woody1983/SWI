"use client";

import type { SwiBreakdown } from "@/lib/types";

interface SwiScoreProps {
  score: number;
  breakdown: SwiBreakdown;
}

function scoreColor(score: number) {
  if (score >= 75) return { ring: "text-red-500", bg: "bg-red-50", bar: "bg-red-500" };
  if (score >= 50) return { ring: "text-orange-500", bg: "bg-orange-50", bar: "bg-orange-500" };
  if (score >= 25) return { ring: "text-yellow-500", bg: "bg-yellow-50", bar: "bg-yellow-400" };
  return { ring: "text-gray-400", bg: "bg-gray-50", bar: "bg-gray-400" };
}

function scoreLabel(score: number) {
  if (score >= 75) return "High Wave Potential";
  if (score >= 50) return "Moderate Signal";
  if (score >= 25) return "Weak Signal";
  return "No Signal";
}

export function SwiScore({ score, breakdown }: SwiScoreProps) {
  const colors = scoreColor(score);

  const bars = [
    { label: "Signal Strength", value: breakdown.signal_strength, max: 40 },
    { label: "News Validation", value: breakdown.news_validation, max: 40 },
    { label: "Pattern Match",   value: breakdown.pattern_match,   max: 20 },
  ];

  return (
    <div className={`rounded-xl border-2 p-6 ${colors.bg} ${colors.ring.replace("text-", "border-")}`}>
      <div className="flex items-center gap-6">
        {/* Big score */}
        <div className="text-center shrink-0">
          <p className={`text-7xl font-black tabular-nums ${colors.ring}`}>{score}</p>
          <p className="text-xs text-gray-500 mt-1">/ 100</p>
          <p className={`mt-1 text-sm font-semibold ${colors.ring}`}>{scoreLabel(score)}</p>
        </div>

        {/* Breakdown bars */}
        <div className="flex-1 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            SWI Breakdown
          </p>
          {bars.map(({ label, value, max }) => (
            <div key={label}>
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>{label}</span>
                <span className="font-semibold">{value} / {max}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-gray-200">
                <div
                  className={`h-2 rounded-full ${colors.bar} transition-all`}
                  style={{ width: `${(value / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
