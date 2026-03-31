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
