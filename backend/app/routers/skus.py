from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.sku_catalog import SkuCatalog
from app.schemas.sku import SkuResponse, SkuUpdate

router = APIRouter()


@router.get("", response_model=list[SkuResponse])
def list_skus(db: Session = Depends(get_db)):
    return db.query(SkuCatalog).all()


@router.put("/{sku}", response_model=SkuResponse)
def update_sku(sku: str, payload: SkuUpdate, db: Session = Depends(get_db)):
    obj = db.query(SkuCatalog).filter(SkuCatalog.sku == sku).first()
    if not obj:
        raise HTTPException(status_code=404, detail="SKU not found")
    if payload.desc_zh is not None:
        obj.desc_zh = payload.desc_zh
    if payload.desc_en is not None:
        obj.desc_en = payload.desc_en
    db.commit()
    db.refresh(obj)
    return obj
