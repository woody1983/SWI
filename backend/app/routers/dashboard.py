from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.signal import DashboardResponse
from app.services.signal_engine import compute_signals

router = APIRouter()


@router.get("/signals", response_model=DashboardResponse)
def get_signals(db: Session = Depends(get_db)):
    return compute_signals(db)
