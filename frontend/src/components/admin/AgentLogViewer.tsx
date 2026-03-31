"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import type { AgentListItem } from "@/lib/types";

function statusBadge(status: string) {
  const styles: Record<string, string> = {
    done:    "bg-green-100 text-green-700",
    running: "bg-blue-100 text-blue-700 animate-pulse",
    pending: "bg-gray-100 text-gray-600",
    error:   "bg-red-100 text-red-700",
  };
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${styles[status] ?? "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

export function AgentLogViewer() {
  const [logs, setLogs] = useState<AgentListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      const data = await api.listAgentResults();
      setLogs(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Agent Run Log</h2>
        <button
          onClick={refresh}
          className="rounded-md border border-gray-300 px-3 py-1 text-xs text-gray-600 hover:bg-gray-50"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : logs.length === 0 ? (
        <p className="text-sm text-gray-400">No agent runs yet. Click "View AI Analysis" on a surge SKU.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-xs font-medium uppercase tracking-wide text-gray-400 text-left">
                <th className="pb-2 pr-4">ID</th>
                <th className="pb-2 pr-4">SKU</th>
                <th className="pb-2 pr-4">Status</th>
                <th className="pb-2 pr-4">SWI Score</th>
                <th className="pb-2 pr-4">Top State</th>
                <th className="pb-2 pr-4">Run At</th>
                <th className="pb-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.map((log) => (
                <tr key={log.id} className="text-sm">
                  <td className="py-2 pr-4 font-mono text-gray-400 text-xs">{log.id}</td>
                  <td className="py-2 pr-4 font-mono font-semibold text-orange-600">{log.sku}</td>
                  <td className="py-2 pr-4">{statusBadge(log.status)}</td>
                  <td className="py-2 pr-4">
                    {log.swi_score != null ? (
                      <span className="font-bold text-orange-600">{log.swi_score}</span>
                    ) : "—"}
                  </td>
                  <td className="py-2 pr-4">{log.top_signal_state ?? "—"}</td>
                  <td className="py-2 pr-4 text-gray-400 text-xs">
                    {new Date(log.updated_at).toLocaleString()}
                  </td>
                  <td className="py-2">
                    {log.status === "done" && (
                      <a
                        href={`/sku/${log.sku}`}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        View →
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
