from sqlalchemy import Integer
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class ThresholdConfig(Base):
    __tablename__ = "threshold_config"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    surge_pct_threshold: Mapped[int] = mapped_column(Integer, nullable=False, default=180)
    state_share_threshold: Mapped[int] = mapped_column(Integer, nullable=False, default=40)
    recent_days: Mapped[int] = mapped_column(Integer, nullable=False, default=4)
    baseline_days: Mapped[int] = mapped_column(Integer, nullable=False, default=3)
