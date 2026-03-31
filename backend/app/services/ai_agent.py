"""
Gemini-powered SWI AI Agent.
Uses gemini-2.5-flash + Google Search grounding to find local news and compute the SWI score.
"""
import json
import re
import logging
from datetime import datetime

from sqlalchemy.orm import Session

from app.config import settings
from app.models.agent_result import AgentResult
from app.models.sku_catalog import SkuCatalog
from app.services.signal_engine import compute_signals

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Prompt templates (from PRD section 4.6)
# ---------------------------------------------------------------------------

SYSTEM_PROMPT = """\
You are an expert "Shopping Wave Analyst" AI Agent for the SWI system.
You analyze ONE SKU at a time, focusing ONLY on its Top Signal State where \
shipment volume showed extreme surge in the past 7 days.

Core principles:
- Strictly per-SKU and per-State analysis.
- Never analyze multiple SKUs together.
- Search must combine SKU Desc keywords + State name.
- Judgment must be based PRIMARILY on keywords in news TITLE or SUMMARY \
  (trending, viral, sold out, demand, hot, popular, surge, 热销, 爆款).
- Time window: past 7-10 days, local authoritative media only.
- Output MUST be valid JSON only — no markdown fences, no extra text.

SWI Scoring Formula (0-100):
- Signal Strength  (40 pts): proportional to surge % — capped at 40.
- News Validation  (40 pts): keyword hits × source authority × recency.
- Pattern Match    (20 pts): similarity to known viral patterns.
"""

USER_PROMPT_TMPL = """\
[INPUT SIGNAL — ONE SKU ONLY]
{signal_string}

[SKU INFO]
SKU: {sku}
Desc (EN): {desc_en}
Desc (ZH): {desc_zh}
Top Signal State: {top_state}
Surge Growth: +{growth_pct}%

[YOUR TASK]
1. Extract 3-4 key phrases from the Desc above.
2. Generate exactly 3 precise search queries combining:
   Desc keywords + "{top_state}" + trending terms (2026).
3. Use Google Search to find news from the past 10 days about this item in {top_state}.
4. Analyze each result: check TITLE and SUMMARY for keywords:
   trending / viral / sold out / hot / demand / popular / surge / 热销 / 爆款.
5. Calculate the SWI score (0-100) using the formula above.
   signal_strength = min(40, round({growth_pct} / 10))
   news_validation = based on number and quality of matching news (0-40)
   pattern_match   = your expert estimate (0-20)
6. Output ONLY the following JSON (absolutely no extra text, no ```):

{{
  "sku": "{sku}",
  "desc": "{desc_en}",
  "top_signal_state": "{top_state}",
  "signal_summary": "{signal_string}",
  "search_queries_used": ["...", "...", "..."],
  "news_evidence": [
    {{
      "title": "...",
      "url": "...",
      "date": "YYYY-MM-DD",
      "media": "...",
      "key_keywords_matched": ["keyword1", "keyword2"],
      "summary_excerpt": "...",
      "relevance_score": 85
    }}
  ],
  "swi_score": 0,
  "swi_breakdown": {{
    "signal_strength": 0,
    "news_validation": 0,
    "pattern_match": 0
  }},
  "wave_potential": "High / Medium / Low — one-line explanation",
  "recommendation": "Alert level + action suggestion (bilingual OK)",
  "reasoning_chain": "Step-by-step explanation of how you arrived at the score."
}}
"""


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _extract_json(text: str) -> dict:
    """Strip markdown fences and parse the first JSON object found."""
    text = text.strip()
    # Remove ```json ... ``` fences
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    # Find first { ... } block
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        raise ValueError(f"No JSON object found in response: {text[:200]}")
    return json.loads(match.group())


def _save_error(db: Session, result: AgentResult, msg: str) -> None:
    result.status = "error"
    result.error_message = msg
    result.updated_at = datetime.utcnow()
    db.commit()


# ---------------------------------------------------------------------------
# Main agent runner — called as a background task
# ---------------------------------------------------------------------------

def run_agent(result_id: int, db: Session) -> None:
    """Execute the Gemini agent for a given AgentResult row (by id)."""
    result = db.get(AgentResult, result_id)
    if not result:
        return

    result.status = "running"
    result.updated_at = datetime.utcnow()
    db.commit()

    try:
        # --- gather context ------------------------------------------------
        sku_obj = db.get(SkuCatalog, result.sku)
        if not sku_obj:
            _save_error(db, result, f"SKU {result.sku} not found in catalog")
            return

        dashboard = compute_signals(db)
        top_item = next(
            (i for i in dashboard.top_panel if i.sku == result.sku), None
        )
        if not top_item:
            _save_error(db, result, f"SKU {result.sku} has no active surge signal")
            return

        result.top_signal_state = top_item.top_signal_state
        result.signal_summary = top_item.signal_string
        db.commit()

        # --- build prompt --------------------------------------------------
        user_prompt = USER_PROMPT_TMPL.format(
            signal_string=top_item.signal_string,
            sku=sku_obj.sku,
            desc_en=sku_obj.desc_en,
            desc_zh=sku_obj.desc_zh,
            top_state=top_item.top_signal_state,
            growth_pct=round(top_item.growth_pct, 1),
        )

        # --- call Gemini ---------------------------------------------------
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=settings.gemini_api_key)

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                types.Content(role="user", parts=[
                    types.Part(text=SYSTEM_PROMPT + "\n\n" + user_prompt)
                ])
            ],
            config=types.GenerateContentConfig(
                tools=[types.Tool(google_search=types.GoogleSearch())],
                temperature=0.2,
            ),
        )

        raw_text = response.text

        # --- parse output --------------------------------------------------
        data = _extract_json(raw_text)

        result.search_queries_used = json.dumps(
            data.get("search_queries_used", []), ensure_ascii=False
        )
        result.news_evidence = json.dumps(
            data.get("news_evidence", []), ensure_ascii=False
        )
        result.swi_score = int(data.get("swi_score", 0))
        result.swi_breakdown = json.dumps(
            data.get("swi_breakdown", {}), ensure_ascii=False
        )
        result.wave_potential = data.get("wave_potential", "")
        result.recommendation = data.get("recommendation", "")
        result.reasoning_chain = data.get("reasoning_chain", "")
        result.status = "done"

    except Exception as exc:
        logger.exception("Agent run failed for result_id=%s", result_id)
        _save_error(db, result, str(exc))
        return

    result.updated_at = datetime.utcnow()
    db.commit()
