"use client";

import { useState } from "react";
import { api } from "@/lib/api";

export function MockDataReloader() {
  const [loading, setLoading] = useState(false);
  const [lastReloaded, setLastReloaded] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleReload = async () => {
    setLoading(true);
    setError(null);
    try {
      await api.reloadMockData();
      setLastReloaded(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-2">Mock Data</h2>
      <p className="text-sm text-gray-500 mb-4">
        Re-seed the database from <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">mock_shipments.json</code>.
        This will overwrite all current shipment data.
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={handleReload}
          disabled={loading}
          className="rounded-md bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {loading ? "Reloading..." : "Reload from JSON"}
        </button>
        {lastReloaded && (
          <span className="text-sm text-green-600">
            Last reloaded: {lastReloaded.toLocaleTimeString()}
          </span>
        )}
        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>
    </div>
  );
}
