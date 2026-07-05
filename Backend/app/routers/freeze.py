import logging

from fastapi import APIRouter

from app.database import fetch_all, fetch_one
from app.models.schemas import FreezeStatusResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/freeze", tags=["freeze"])


@router.get("/status", response_model=FreezeStatusResponse)
async def freeze_status() -> FreezeStatusResponse:
    last = fetch_one("SELECT * FROM freeze_events ORDER BY id DESC LIMIT 1")
    active = bool(last and not last.get("resolved"))
    return FreezeStatusResponse(
        active=active,
        last_event=last,
        detection_status="TRIGGERED" if active else "ARMED",
    )


@router.get("/events")
async def freeze_events(limit: int = 20) -> dict:
    rows = fetch_all(
        "SELECT * FROM freeze_events ORDER BY id DESC LIMIT ?",
        (min(limit, 100),),
    )
    return {"success": True, "events": rows}
