"use client";

import { SignalBadge } from "./SignalBadge";
import type { TopPanelItem } from "@/lib/types";

interface SkuCardProps {
  item: TopPanelItem;
}

export function SkuCard({ item }: SkuCardProps) {
  return (
    <div className="rounded-xl border-2 border-orange-300 bg-orange-50 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-mono text-orange-600 uppercase tracking-wide">
            {item.sku}
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-gray-900 truncate">
            {item.desc_en}
          </h3>
          <p className="text-sm text-gray-500">{item.desc_zh}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-3xl font-bold text-orange-600">
            ↑{Math.round(item.growth_pct)}%
          </p>
          <p className="text-xs text-gray-500">growth</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <SignalBadge state={item.top_signal_state} growthPct={item.growth_pct} />
        <span className="text-xs text-gray-500">
          {item.state_share_pct}% state share
        </span>
      </div>

      <p className="mt-3 text-xs text-gray-600 italic">{item.signal_string}</p>

      <a
        href={`/sku/${item.sku}`}
        className="mt-4 inline-block rounded-md bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-600"
      >
        View AI Analysis →
      </a>
    </div>
  );
}
