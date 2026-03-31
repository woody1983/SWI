export interface StateSignal {
  state: string;
  growth_pct: number;
  state_share_pct: number;
  qualifies: boolean;
}

export interface TopPanelItem {
  sku: string;
  desc_en: string;
  desc_zh: string;
  top_signal_state: string;
  growth_pct: number;
  state_share_pct: number;
  signal_string: string;
}

export interface FullListItem {
  sku: string;
  desc_en: string;
  desc_zh: string;
  has_surge: boolean;
  top_signal_state: string | null;
  growth_pct: number | null;
  per_state: StateSignal[];
}

export interface DashboardResponse {
  top_panel: TopPanelItem[];
  full_list: FullListItem[];
}

export interface SkuItem {
  sku: string;
  desc_zh: string;
  desc_en: string;
}

export interface ThresholdConfig {
  id: number;
  surge_pct_threshold: number;
  state_share_threshold: number;
  recent_days: number;
  baseline_days: number;
}

export interface NewsEvidence {
  title: string;
  url: string;
  date: string;
  media: string;
  key_keywords_matched: string[];
  summary_excerpt: string;
  relevance_score: number;
}

export interface SwiBreakdown {
  signal_strength: number;
  news_validation: number;
  pattern_match: number;
}

export interface AgentResult {
  id: number;
  sku: string;
  status: "pending" | "running" | "done" | "error";
  top_signal_state: string | null;
  signal_summary: string | null;
  search_queries_used: string[] | null;
  news_evidence: NewsEvidence[] | null;
  swi_score: number | null;
  swi_breakdown: SwiBreakdown | null;
  wave_potential: string | null;
  recommendation: string | null;
  reasoning_chain: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface AgentTriggerResponse {
  status: string;
  result_id: number;
  message: string;
}

export interface AgentListItem {
  id: number;
  sku: string;
  status: string;
  swi_score: number | null;
  top_signal_state: string | null;
  created_at: string;
  updated_at: string;
}
