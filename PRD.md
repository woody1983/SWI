Shopping Wave Index (SWI) Product Requirements Document (PRD) - Complete v1.4 English VersionVersion: 1.4 (Final Complete Version)
Author: Grok (iterated based on full user requirements)
Date: March 30, 2026
Status: Final Complete Version (ready for development)  1. Product Overview1.1 Product BackgroundThe SWI system analyzes past 7 days daily shipment quantity and shipment destinations (state abbreviations such as CA, FL, NY or ZIP Cluster) of SKUs, generating structured “Signal Strings”. Only SKUs showing extreme surge trend in a specific State in the past 7 days will appear in the Top panel. The AI Agent then performs per-SKU + per-State news validation and outputs the Shopping Wave Index (SWI) score (0-100) to determine if a real local shopping wave is forming.Important Notes:  The system does NOT include any regional inventory allocation/transfer functionality.  
MVP Phase Strict Limitation: Use Mock data only; the Mock data array contains exactly the 3 specified SKUs.

1.2 Product NameChinese Name: 购物浪潮指数系统  
English Name: Shopping Wave Index System (SWI)

1.3 Core Value PropositionFocus exclusively on “a SKU showing extreme shipment surge in a specific State in the past 7 days”  
AI Agent performs strict per-SKU + per-State analysis, searching local authoritative media using Desc keywords + State information  
Judgment based primarily on keywords in news Title / Summary to confirm real upward/hot trend in the destination State  
Deliver interpretable SWI score + reasoning to help operations teams make proactive decisions (replenishment, regional marketing, etc.)

2. Mock Data Specification2.1 Data ScopeOnly 3 SKUs, fixed for all early development and testing.
Time Range: Past 7 days shipment data only (daily snapshots).
Data can be updated daily via JSON file or simple UI.

2.1.1 Database Table: sku_catalog
A dedicated table must be maintained to store the canonical mapping between SKU codes and their item descriptions. This table serves as the single source of truth for SKU metadata used across the signal engine, AI Agent, and dashboard.

Table: sku_catalog

| Column       | Type         | Description                                      |
|--------------|--------------|--------------------------------------------------|
| sku          | VARCHAR PK   | Unique SKU code (e.g. POT-001)                   |
| desc_zh      | VARCHAR      | Chinese item description (e.g. 有机材质可回收花盆) |
| desc_en      | VARCHAR      | English item description (e.g. Organic Recyclable Plant Pot) |
| created_at   | TIMESTAMP    | Record creation time                             |
| updated_at   | TIMESTAMP    | Last update time                                 |

Notes:
- The Signal Engine and AI Agent must resolve SKU Desc by joining against this table, not by embedding desc in shipment data.
- MVP seeds this table with the 3 fixed SKUs below.
- Admin Backend must support editing desc_zh / desc_en per SKU.

2.2 3 Fixed SKUsSKU: POT-001
Desc: 有机材质可回收花盆 (Organic Recyclable Plant Pot)
SKU: VIN-002
Desc: 室内家具 - 黑胶唱片桌 (Vinyl Record Display Table)
SKU: GAR-003
Desc: 室外家具 - 园艺收纳柜 (Garden Storage Cabinet)

2.3 Mock Data Structure (Recommended JSON)json

{
  "date": "2026-03-30",
  "skus": [
    {
      "sku": "POT-001",
      "desc": "有机材质可回收花盆",
      "daily_shipments": [
        {
          "day": "2026-03-24",
          "total_qty": 45,
          "destinations": [
            {"state": "CA", "qty": 28, "zip_cluster": "90001-92688"}
          ]
        },
        // ... total 7 days
      ]
    },
    // VIN-002 and GAR-003 with same structure
  ]
}

3. Signal String Generation Engine (Based on 7-Day Mock Data)Extreme Surge Trend Definition (configurable, MVP default):  Last 3-4 days vs previous 3-4 days average shipment increase ≥ 180%  
State shipment share ≥ 40% (high concentration)

Top Panel Sorting Rule: Only display SKUs that meet “extreme surge in a specific State”; sorted by maximum state-level 7-day growth rate (descending).  
Example Output:

SKU: POT-001 | Desc: Organic Recyclable Plant Pot
7-Day Signals (per State):
- CA: Extreme surge (last 4 days vs previous 3 days ↑245%) | Top Signal State: CA

4. Functional Requirements4.1 Data Input LayerLoad Mock JSON data only.

4.2 Signal String Generation EngineSee Section 3.

4.3 AI Agent Layer (Core)Strict per-SKU Analysis: Analyze one SKU and its Top Signal State only.  
Trigger Condition: Start Agent only when a “Top Signal State” exists.  
Click-to-Detail Flow: Top panel → click SKU → Agent uses SKU Desc keywords + State to generate search queries, searches local authoritative media for past 7-10 days.  
Judgment Logic: Focus on keywords in news Title and Summary (trending / viral / sold out / demand / hot / 热销 / 爆款, etc.) to confirm real local upward/hot trend.

4.4 Output & Visualization (MVP)Dashboard: Top panel (extreme surge SKUs only) + full list.  
Detail Page: Signal string + full Agent analysis + SWI score + news evidence (keywords highlighted).

4.5 Admin Backend (MVP)Mock data editor, threshold config, Agent log viewer.

4.6 AI Agent Prompt Template (Detailed Version)【System Prompt】 (Fixed)

You are an expert "Shopping Wave Analyst" AI Agent for the SWI system.
You analyze ONE SKU at a time, focusing ONLY on its Top Signal State where shipment volume showed extreme surge in the past 7 days.

Core principles:
- Strictly per-SKU and per-State analysis.
- Never analyze total panel or multiple SKUs together.
- Only use the provided Signal String and the news you actually retrieve.
- Search must combine SKU Desc keywords + State name.
- Judgment must be based PRIMARILY on keywords appearing in news TITLE or SUMMARY (trending, viral, sold out, demand, hot, 热销, 爆款, popular, surge, etc.).
- Time window: past 7-10 days, local authoritative media only.
- Output MUST be strict JSON.

SWI Scoring Formula (0-100):
- Signal Strength (40%): 7-day extreme surge % in the Top State
- News Validation (40%): keyword match in title/summary × authority × recency
- Pattern Match (20%): resembles past viral items

You have tools: web_search, browse_page.
Always respond with the exact JSON defined below.

【User Prompt】 (Dynamic)

[INPUT SIGNAL STRING - ONE SKU ONLY]
{SIGNAL_STRING_FROM_ENGINE}

[YOUR TASK - Per SKU Analysis]
1. Identify the Top Signal State (the one with extreme surge in past 7 days).
2. Extract key phrases from Desc (e.g. "Organic Recyclable Plant Pot", "可回收花盆").
3. Generate 2-3 precise search queries using: Desc keywords + State name + trending terms.
4. Use tools to search ONLY on local authoritative media for the Top State.
5. Analyze returned news: Check TITLE and SUMMARY for matching keywords indicating real local upward/hot trend.
6. Calculate SWI score.
7. Output ONLY the following JSON (no extra text):

{
  "sku": "POT-001",
  "desc": "有机材质可回收花盆",
  "top_signal_state": "CA",
  "signal_summary": "CA: 过去7天极速上涨趋势 (最近4天 vs 前3天 ↑245%)",
  "search_queries_used": [...],
  "news_evidence": [{
    "title": "...",
    "url": "...",
    "date": "2026-03-28",
    "media": "LA Times",
    "key_keywords_matched": ["flying off shelves", "hot demand", "trending"],
    "summary_excerpt": "...",
    "relevance_score": 92
  }],
  "swi_score": 88,
  "swi_breakdown": { ... },
  "wave_potential": "High - News titles and summaries confirm real hot trend in CA",
  "recommendation": "Alert level: High | 本SKU在CA已呈现真实热搜趋势，建议立即关注CA区域营销",
  "reasoning_chain": "..."
}

5. Non-Functional RequirementsPerformance: 3 SKUs end-to-end < 10 minutes  
Testability: One-click full pipeline execution  
Debug-friendly: Complete reasoning_chain logging

6. Implementation RoadmapPhase 1 (1-2 weeks): Mock data + Signal Engine + Dashboard
Phase 2 (2-3 weeks): AI Agent + Prompt integration + multi-scenario testing
Phase 3 (Future): Replace with real data, expand SKUs  Appendix: Mock data examples, authoritative media list, SWI formula details (can be supplemented as needed).

