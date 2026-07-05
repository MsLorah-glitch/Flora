import logging

from fastapi import APIRouter, Depends

from app.database import fetch_all, fetch_one
from app.dependencies import require_admin_key
from app.models.schemas import AdminDashboardResponse, TicketOut
from app.services import ticket_service
from app.services.telemetry_store import telemetry_store

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/dashboard", response_model=AdminDashboardResponse)
async def admin_dashboard(_: None = Depends(require_admin_key)) -> AdminDashboardResponse:
    stats = ticket_service.ticket_stats()
    recent = [TicketOut(**row) for row in ticket_service.list_tickets(10)]
    telemetry = telemetry_store.get_latest()

    freeze_24h = fetch_one(
        """SELECT COUNT(*) AS count FROM freeze_events
           WHERE created_at >= datetime('now', '-1 day')"""
    )
    recovery_24h = fetch_one(
        """SELECT COUNT(*) AS count FROM recovery_actions
           WHERE created_at >= datetime('now', '-1 day')"""
    )
    last_freeze = fetch_one(
        "SELECT * FROM freeze_events ORDER BY id DESC LIMIT 1"
    )

    return AdminDashboardResponse(
        success=True,
        ticket_count=stats["total"],
        open_tickets=stats["open"],
        recent_tickets=recent,
        telemetry=telemetry,
        freeze_events_24h=int(freeze_24h["count"]) if freeze_24h else 0,
        recovery_actions_24h=int(recovery_24h["count"]) if recovery_24h else 0,
        last_freeze=last_freeze,
    )


@router.get("/events")
async def admin_events(
    limit: int = 50,
    _: None = Depends(require_admin_key),
) -> dict:
    rows = fetch_all(
        "SELECT level, message, source, created_at FROM event_logs ORDER BY id DESC LIMIT ?",
        (min(limit, 200),),
    )
    return {"success": True, "events": rows}
