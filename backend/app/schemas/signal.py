from pydantic import BaseModel


class StateSignal(BaseModel):
    state: str
    growth_pct: float
    state_share_pct: float
    qualifies: bool


class TopPanelItem(BaseModel):
    sku: str
    desc_en: str
    desc_zh: str
    top_signal_state: str
    growth_pct: float
    state_share_pct: float
    signal_string: str


class FullListItem(BaseModel):
    sku: str
    desc_en: str
    desc_zh: str
    has_surge: bool
    top_signal_state: str | None
    growth_pct: float | None
    per_state: list[StateSignal]


class DashboardResponse(BaseModel):
    top_panel: list[TopPanelItem]
    full_list: list[FullListItem]
