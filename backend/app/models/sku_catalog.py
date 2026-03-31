from datetime import datetime

from sqlalchemy import DateTime, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class SkuCatalog(Base):
    __tablename__ = "sku_catalog"

    sku: Mapped[str] = mapped_column(String, primary_key=True)
    desc_zh: Mapped[str] = mapped_column(String, nullable=False, default="")
    desc_en: Mapped[str] = mapped_column(String, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now()
    )
