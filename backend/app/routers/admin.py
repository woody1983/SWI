import json
import os

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.config import ThresholdConfig
from app.schemas.config import ThresholdConfigResponse, ThresholdConfigUpdate
from app.services.mock_loader import MOCK_DATA_PATH, load_mock_data

router = APIRouter()


@router.get("/config", response_model=ThresholdConfigResponse)
def get_config(db: Session = Depends(get_db)):
    config = db.query(ThresholdConfig).filter_by(id=1).first()
    if not config:
        config = ThresholdConfig(id=1)
        db.add(config)
        db.commit()
        db.refresh(config)
    return config


@router.put("/config", response_model=ThresholdConfigResponse)
def update_config(payload: ThresholdConfigUpdate, db: Session = Depends(get_db)):
    config = db.query(ThresholdConfig).filter_by(id=1).first()
    if not config:
        config = ThresholdConfig(id=1)
        db.add(config)

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(config, field, value)

    db.commit()
    db.refresh(config)
    return config


@router.get("/mock-data")
def get_mock_data():
    with open(MOCK_DATA_PATH) as f:
        return json.load(f)


@router.post("/mock-data/reload")
def reload_mock_data(db: Session = Depends(get_db)):
    load_mock_data(db)
    return {"status": "ok", "message": "Database reloaded from mock_shipments.json"}
