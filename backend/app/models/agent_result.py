from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class AgentResult(Base):
    __tablename__ = "agent_results"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    sku: Mapped[str] = mapped_column(String, ForeignKey("sku_catalog.sku"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(16), nullable=False, default="pending")
    # pending | running | done | error

    # inputs captured at run time
    top_signal_state: Mapped[str] = mapped_column(String(8), nullable=True)
    signal_summary: Mapped[str] = mapped_column(Text, nullable=True)

    # agent outputs (stored as JSON text)
    search_queries_used: Mapped[str] = mapped_column(Text, nullable=True)
    news_evidence: Mapped[str] = mapped_column(Text, nullable=True)
    swi_score: Mapped[int] = mapped_column(Integer, nullable=True)
    swi_breakdown: Mapped[str] = mapped_column(Text, nullable=True)
    wave_potential: Mapped[str] = mapped_column(Text, nullable=True)
    recommendation: Mapped[str] = mapped_column(Text, nullable=True)
    reasoning_chain: Mapped[str] = mapped_column(Text, nullable=True)

    error_message: Mapped[str] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now()
    )
