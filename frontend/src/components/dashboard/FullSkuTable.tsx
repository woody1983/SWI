"use client";

import { useState } from "react";
import type { FullListItem, StateSignal } from "@/lib/types";

interface FullSkuTableProps {
  items: FullListItem[];
}

function StateRow({ s }: { s: StateSignal }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs ${
        s.qualifies
          ? "bg-orange-100 text-orange-800 font-semibold"
          : "bg-gray-100 text-gray-600"
      }`}
    >
      {s.state} {s.growth_pct > 0 ? "+" : ""}
      {s.growth_pct.toFixed(0)}% ({s.state_share_pct.toFixed(0)}% share)
      {s.qualifies && " ✓"}
    </span>
  );
}

export function FullSkuTable({ items }: FullSkuTableProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold text-gray-800">All SKUs</h2>
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Top State</th>
              <th className="px-4 py-3">Growth %</th>
              <th className="px-4 py-3">Per-State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item) => (
              <tr
                key={item.sku}
                className={`transition-colors ${
                  item.has_surge ? "bg-orange-50/50" : "bg-white"
                }`}
              >
                <td className="px-4 py-3 font-mono text-xs text-gray-700">
                  {item.sku}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{item.desc_en}</p>
                  <p className="text-xs text-gray-400">{item.desc_zh}</p>
                </td>
                <td className="px-4 py-3">
                  {item.has_surge ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                      SURGE
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-500">
                      Normal
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 font-medium text-gray-800">
                  {item.top_signal_state ?? "—"}
                </td>
                <td className="px-4 py-3">
                  {item.growth_pct != null ? (
                    <span className="font-semibold text-orange-600">
                      ↑{Math.round(item.growth_pct)}%
                    </span>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() =>
                      setExpanded(expanded === item.sku ? null : item.sku)
                    }
                    className="text-xs text-blue-600 hover:underline"
                  >
                    {expanded === item.sku ? "Hide" : "Show"} ({item.per_state.length})
                  </button>
                  {expanded === item.sku && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {item.per_state.map((s) => (
                        <StateRow key={s.state} s={s} />
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
