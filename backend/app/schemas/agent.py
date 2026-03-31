from datetime import datetime

from pydantic import BaseModel


class NewsEvidence(BaseModel):
    title: str
    url: str
    date: str
    media: str
    key_keywords_matched: list[str]
    summary_excerpt: str
    relevance_score: int


class SwiBreakdown(BaseModel):
    signal_strength: int
    news_validation: int
    pattern_match: int


class AgentResultResponse(BaseModel):
    id: int
    sku: str
    status: str  # pending | running | done | error
    top_signal_state: str | None
    signal_summary: str | None
    search_queries_used: list[str] | None
    news_evidence: list[NewsEvidence] | None
    swi_score: int | None
    swi_breakdown: SwiBreakdown | None
    wave_potential: str | None
    recommendation: str | None
    reasoning_chain: str | None
    error_message: str | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class AgentTriggerResponse(BaseModel):
    status: str
    result_id: int
    message: str


class AgentListItem(BaseModel):
    id: int
    sku: str
    status: str
    swi_score: int | None
    top_signal_state: str | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
