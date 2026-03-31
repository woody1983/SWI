import json
from datetime import datetime

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.agent_result import AgentResult
from app.models.sku_catalog import SkuCatalog
from app.schemas.agent import (
    AgentListItem,
    AgentResultResponse,
    AgentTriggerResponse,
    NewsEvidence,
    SwiBreakdown,
)
from app.services.ai_agent import run_agent

router = APIRouter()


def _orm_to_response(r: AgentResult) -> AgentResultResponse:
    def parse_json(val, default):
        if val is None:
            return default
        try:
            return json.loads(val)
        except Exception:
            return default

    news_raw = parse_json(r.news_evidence, [])
    news = [NewsEvidence(**n) for n in news_raw] if news_raw else None

    breakdown_raw = parse_json(r.swi_breakdown, None)
    breakdown = SwiBreakdown(**breakdown_raw) if breakdown_raw else None

    return AgentResultResponse(
        id=r.id,
        sku=r.sku,
        status=r.status,
        top_signal_state=r.top_signal_state,
        signal_summary=r.signal_summary,
        search_queries_used=parse_json(r.search_queries_used, None),
        news_evidence=news,
        swi_score=r.swi_score,
        swi_breakdown=breakdown,
        wave_potential=r.wave_potential,
        recommendation=r.recommendation,
        reasoning_chain=r.reasoning_chain,
        error_message=r.error_message,
        created_at=r.created_at,
        updated_at=r.updated_at,
    )


@router.post("/analyze/{sku}", response_model=AgentTriggerResponse)
def trigger_analysis(
    sku: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    sku_obj = db.get(SkuCatalog, sku)
    if not sku_obj:
        raise HTTPException(status_code=404, detail="SKU not found")

    # Check if already running
    running = (
        db.query(AgentResult)
        .filter(AgentResult.sku == sku, AgentResult.status == "running")
        .first()
    )
    if running:
        return AgentTriggerResponse(
            status="already_running",
            result_id=running.id,
            message="Analysis already in progress",
        )

    now = datetime.utcnow()
    result = AgentResult(sku=sku, status="pending", created_at=now, updated_at=now)
    db.add(result)
    db.commit()
    db.refresh(result)

    background_tasks.add_task(run_agent, result.id, db)

    return AgentTriggerResponse(
        status="started",
        result_id=result.id,
        message="Analysis started",
    )


@router.get("/result/{sku}", response_model=AgentResultResponse)
def get_latest_result(sku: str, db: Session = Depends(get_db)):
    result = (
        db.query(AgentResult)
        .filter(AgentResult.sku == sku)
        .order_by(AgentResult.id.desc())
        .first()
    )
    if not result:
        raise HTTPException(status_code=404, detail="No analysis result found for this SKU")
    return _orm_to_response(result)


@router.get("/results", response_model=list[AgentListItem])
def list_results(db: Session = Depends(get_db)):
    rows = db.query(AgentResult).order_by(AgentResult.id.desc()).limit(50).all()
    return rows
