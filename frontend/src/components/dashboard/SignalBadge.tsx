"use client";

interface SignalBadgeProps {
  state: string;
  growthPct: number;
}

export function SignalBadge({ state, growthPct }: SignalBadgeProps) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-800">
      <span className="h-2 w-2 rounded-full bg-orange-500" />
      {state} ↑{Math.round(growthPct)}%
    </span>
  );
}
