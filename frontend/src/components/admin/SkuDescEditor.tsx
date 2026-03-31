"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { SkuItem } from "@/lib/types";

interface SkuDescEditorProps {
  initialSkus: SkuItem[];
}

export function SkuDescEditor({ initialSkus }: SkuDescEditorProps) {
  const [skus, setSkus] = useState(initialSkus);
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const handleChange = (
    sku: string,
    field: "desc_zh" | "desc_en",
    value: string
  ) => {
    setSkus((prev) =>
      prev.map((s) => (s.sku === sku ? { ...s, [field]: value } : s))
    );
    setSaved(null);
  };

  const handleSave = async (sku: string) => {
    const skuItem = skus.find((s) => s.sku === sku);
    if (!skuItem) return;
    setSaving(sku);
    try {
      await api.updateSku(sku, {
        desc_zh: skuItem.desc_zh,
        desc_en: skuItem.desc_en,
      });
      setSaved(sku);
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        SKU Descriptions
      </h2>
      <div className="space-y-4">
        {skus.map((sku) => (
          <div
            key={sku.sku}
            className="rounded-lg border border-gray-100 bg-gray-50 p-4"
          >
            <p className="mb-2 font-mono text-xs font-semibold text-orange-600 uppercase">
              {sku.sku}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  English
                </label>
                <input
                  type="text"
                  value={sku.desc_en}
                  onChange={(e) =>
                    handleChange(sku.sku, "desc_en", e.target.value)
                  }
                  className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-400"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Chinese
                </label>
                <input
                  type="text"
                  value={sku.desc_zh}
                  onChange={(e) =>
                    handleChange(sku.sku, "desc_zh", e.target.value)
                  }
                  className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-400"
                />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <button
                onClick={() => handleSave(sku.sku)}
                disabled={saving === sku.sku}
                className="rounded bg-orange-500 px-3 py-1 text-xs font-medium text-white hover:bg-orange-600 disabled:opacity-50"
              >
                {saving === sku.sku ? "Saving..." : "Save"}
              </button>
              {saved === sku.sku && (
                <span className="text-xs text-green-600">Saved!</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
