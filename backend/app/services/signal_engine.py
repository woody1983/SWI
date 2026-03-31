from collections import defaultdict

from sqlalchemy.orm import Session

from app.models.config import ThresholdConfig
from app.models.shipment import DailyShipment, ShipmentDestination
from app.models.sku_catalog import SkuCatalog
from app.schemas.signal import DashboardResponse, FullListItem, StateSignal, TopPanelItem


def _get_config(db: Session) -> ThresholdConfig:
    config = db.query(ThresholdConfig).filter_by(id=1).first()
    if not config:
        config = ThresholdConfig()
    return config


def _build_state_qty_map(shipments: list[DailyShipment]) -> dict[str, list[int]]:
    """Return {state: [qty_per_day, ...]} for a window of shipments."""
    state_map: dict[str, list[int]] = defaultdict(list)
    for shipment in shipments:
        seen_states: set[str] = set()
        for dest in shipment.destinations:
            state_map[dest.state].append(dest.qty)
            seen_states.add(dest.state)
    return dict(state_map)


def compute_signals(db: Session) -> DashboardResponse:
    config = _get_config(db)
    total_window = config.baseline_days + config.recent_days

    skus = db.query(SkuCatalog).all()

    top_panel: list[TopPanelItem] = []
    full_list: list[FullListItem] = []

    for sku_obj in skus:
        shipments = (
            db.query(DailyShipment)
            .filter(DailyShipment.sku == sku_obj.sku)
            .order_by(DailyShipment.day.asc())
            .limit(total_window)
            .all()
        )

        # Load destinations for each shipment
        for s in shipments:
            s.destinations  # eager-ish access via relationship

        baseline_shipments = shipments[: config.baseline_days]
        recent_shipments = shipments[config.baseline_days :]

        # Build state qty maps for each window
        baseline_map: dict[str, list[int]] = defaultdict(list)
        for s in baseline_shipments:
            for dest in s.destinations:
                baseline_map[dest.state].append(dest.qty)

        recent_map: dict[str, list[int]] = defaultdict(list)
        for s in recent_shipments:
            for dest in s.destinations:
                recent_map[dest.state].append(dest.qty)

        # Total recent avg across all states
        all_recent_qty = [qty for qtys in recent_map.values() for qty in qtys]
        total_recent_avg = sum(all_recent_qty) / max(len(recent_shipments), 1) if recent_shipments else 0

        # Evaluate each state
        all_states = set(baseline_map.keys()) | set(recent_map.keys())
        per_state: list[StateSignal] = []

        best_state: str | None = None
        best_growth: float = 0.0
        best_share: float = 0.0

        for state in sorted(all_states):
            baseline_qtys = baseline_map.get(state, [])
            recent_qtys = recent_map.get(state, [])

            baseline_avg = sum(baseline_qtys) / config.baseline_days if baseline_qtys else 0.0
            recent_avg = sum(recent_qtys) / config.recent_days if recent_qtys else 0.0

            growth_pct = (recent_avg - baseline_avg) / max(baseline_avg, 1) * 100
            state_share = (recent_avg / total_recent_avg * 100) if total_recent_avg > 0 else 0.0

            qualifies = (
                growth_pct >= config.surge_pct_threshold
                and state_share >= config.state_share_threshold
            )

            per_state.append(
                StateSignal(
                    state=state,
                    growth_pct=round(growth_pct, 1),
                    state_share_pct=round(state_share, 1),
                    qualifies=qualifies,
                )
            )

            if qualifies and growth_pct > best_growth:
                best_growth = growth_pct
                best_state = state
                best_share = state_share

        # Sort per_state by growth_pct desc
        per_state.sort(key=lambda x: x.growth_pct, reverse=True)

        has_surge = best_state is not None

        full_list.append(
            FullListItem(
                sku=sku_obj.sku,
                desc_en=sku_obj.desc_en,
                desc_zh=sku_obj.desc_zh,
                has_surge=has_surge,
                top_signal_state=best_state,
                growth_pct=round(best_growth, 1) if has_surge else None,
                per_state=per_state,
            )
        )

        if has_surge:
            signal_string = (
                f"{best_state}: Extreme surge "
                f"(last {config.recent_days} days vs prev {config.baseline_days} days "
                f"↑{round(best_growth)}%) | Top Signal State: {best_state}"
            )
            top_panel.append(
                TopPanelItem(
                    sku=sku_obj.sku,
                    desc_en=sku_obj.desc_en,
                    desc_zh=sku_obj.desc_zh,
                    top_signal_state=best_state,
                    growth_pct=round(best_growth, 1),
                    state_share_pct=round(best_share, 1),
                    signal_string=signal_string,
                )
            )

    # Sort top panel by growth_pct desc
    top_panel.sort(key=lambda x: x.growth_pct, reverse=True)

    return DashboardResponse(top_panel=top_panel, full_list=full_list)
