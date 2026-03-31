from sqlalchemy import Date, ForeignKey, Index, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class DailyShipment(Base):
    __tablename__ = "daily_shipments"
    __table_args__ = (
        UniqueConstraint("sku", "day", name="uq_sku_day"),
        Index("ix_daily_shipments_sku", "sku"),
        Index("ix_daily_shipments_day", "day"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    sku: Mapped[str] = mapped_column(String, ForeignKey("sku_catalog.sku"), nullable=False)
    day: Mapped[str] = mapped_column(Date, nullable=False)
    total_qty: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    destinations: Mapped[list["ShipmentDestination"]] = relationship(
        "ShipmentDestination", back_populates="shipment", cascade="all, delete-orphan"
    )


class ShipmentDestination(Base):
    __tablename__ = "shipment_destinations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    shipment_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("daily_shipments.id"), nullable=False
    )
    state: Mapped[str] = mapped_column(String(8), nullable=False)
    qty: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    zip_cluster: Mapped[str] = mapped_column(String(64), nullable=True)

    shipment: Mapped["DailyShipment"] = relationship(
        "DailyShipment", back_populates="destinations"
    )
