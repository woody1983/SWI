from pydantic import BaseModel


class ThresholdConfigResponse(BaseModel):
    id: int
    surge_pct_threshold: int
    state_share_threshold: int
    recent_days: int
    baseline_days: int

    model_config = {"from_attributes": True}


class ThresholdConfigUpdate(BaseModel):
    surge_pct_threshold: int | None = None
    state_share_threshold: int | None = None
    recent_days: int | None = None
    baseline_days: int | None = None
