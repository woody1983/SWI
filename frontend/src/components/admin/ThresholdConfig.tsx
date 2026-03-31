"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { ThresholdConfig } from "@/lib/types";

interface ThresholdConfigProps {
  initial: ThresholdConfig;
}

export function ThresholdConfigForm({ initial }: ThresholdConfigProps) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleChange = (field: keyof ThresholdConfig, value: string) => {
    setForm((prev) => ({ ...prev, [field]: parseInt(value, 10) || 0 }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.updateConfig({
        surge_pct_threshold: form.surge_pct_threshold,
        state_share_threshold: form.state_share_threshold,
        recent_days: form.recent_days,
        baseline_days: form.baseline_days,
      });
      setForm(updated);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const fields: { key: keyof ThresholdConfig; label: string; unit: string }[] = [
    { key: "surge_pct_threshold", label: "Surge % Threshold", unit: "%" },
    { key: "state_share_threshold", label: "State Share Threshold", unit: "%" },
    { key: "recent_days", label: "Recent Days", unit: "days" },
    { key: "baseline_days", label: "Baseline Days", unit: "days" },
  ];

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Signal Thresholds
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map(({ key, label, unit }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {label}
            </label>
            <div className="flex">
              <input
                type="number"
                value={form[key] as number}
                onChange={(e) => handleChange(key, e.target.value)}
                className="w-full rounded-l-md border border-gray-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-400"
              />
              <span className="inline-flex items-center rounded-r-md border border-l-0 border-gray-300 bg-gray-50 px-3 text-sm text-gray-500">
                {unit}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-md bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        {saved && (
          <span className="text-sm text-green-600">Saved successfully!</span>
        )}
      </div>
    </div>
  );
}
