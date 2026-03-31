"use client";

import { SkuCard } from "./SkuCard";
import type { TopPanelItem } from "@/lib/types";

interface TopPanelProps {
  items: TopPanelItem[];
}

export function TopPanel({ items }: TopPanelProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center text-gray-500">
        No surge signals detected.
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <span className="h-3 w-3 rounded-full bg-orange-500 animate-pulse" />
        <h2 className="text-lg font-semibold text-gray-800">
          Active Surge Signals
          <span className="ml-2 rounded-full bg-orange-100 px-2 py-0.5 text-sm font-medium text-orange-700">
            {items.length}
          </span>
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <SkuCard key={item.sku} item={item} />
        ))}
      </div>
    </div>
  );
}
