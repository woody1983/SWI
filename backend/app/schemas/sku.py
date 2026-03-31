from pydantic import BaseModel


class SkuBase(BaseModel):
    sku: str
    desc_zh: str
    desc_en: str


class SkuResponse(SkuBase):
    model_config = {"from_attributes": True}


class SkuUpdate(BaseModel):
    desc_zh: str | None = None
    desc_en: str | None = None
