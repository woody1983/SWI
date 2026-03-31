import type {
  AgentListItem,
  AgentResult,
  AgentTriggerResponse,
  DashboardResponse,
  SkuItem,
  ThresholdConfig,
} from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, init);
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

export const api = {
  getDashboardSignals: () =>
    apiFetch<DashboardResponse>("/api/dashboard/signals"),

  getSkus: () => apiFetch<SkuItem[]>("/api/skus"),

  updateSku: (sku: string, data: { desc_zh?: string; desc_en?: string }) =>
    apiFetch<SkuItem>(`/api/skus/${sku}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  getConfig: () => apiFetch<ThresholdConfig>("/api/admin/config"),

  updateConfig: (data: Partial<ThresholdConfig>) =>
    apiFetch<ThresholdConfig>("/api/admin/config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  reloadMockData: () =>
    apiFetch<{ status: string; message: string }>("/api/admin/mock-data/reload", {
      method: "POST",
    }),

  triggerAnalysis: (sku: string) =>
    apiFetch<AgentTriggerResponse>(`/api/agent/analyze/${sku}`, {
      method: "POST",
    }),

  getAgentResult: (sku: string) =>
    apiFetch<AgentResult>(`/api/agent/result/${sku}`),

  listAgentResults: () =>
    apiFetch<AgentListItem[]>("/api/agent/results"),
};
