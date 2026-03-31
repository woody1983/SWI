import json
import os
from datetime import date

from sqlalchemy.orm import Session

from app.models.config import ThresholdConfig
from app.models.shipment import DailyShipment, ShipmentDestination
from app.models.sku_catalog import SkuCatalog

MOCK_DATA_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "mock_shipments.json")


def load_mock_data(db: Session) -> None:
    with open(MOCK_DATA_PATH) as f:
        data = json.load(f)

    # Clear existing shipment data
    db.query(ShipmentDestination).delete()
    db.query(DailyShipment).delete()
    db.query(SkuCatalog).delete()

    # Seed SKUs
    for sku_data in data["skus"]:
        db.add(SkuCatalog(**sku_data))

    # Seed shipments
    for shipment_data in data["shipments"]:
        day = date.fromisoformat(shipment_data["day"])
        total_qty = sum(d["qty"] for d in shipment_data["destinations"])
        shipment = DailyShipment(
            sku=shipment_data["sku"],
            day=day,
            total_qty=total_qty,
        )
        db.add(shipment)
        db.flush()  # get shipment.id

        for dest in shipment_data["destinations"]:
            db.add(
                ShipmentDestination(
                    shipment_id=shipment.id,
                    state=dest["state"],
                    qty=dest["qty"],
                    zip_cluster=dest.get("zip_cluster"),
                )
            )

    # Ensure threshold config row exists
    config = db.query(ThresholdConfig).filter_by(id=1).first()
    if not config:
        db.add(ThresholdConfig(id=1))

    db.commit()
