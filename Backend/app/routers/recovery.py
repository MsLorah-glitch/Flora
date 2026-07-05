import logging

from fastapi import APIRouter

from app.database import execute, fetch_all
from app.models.schemas import RecoveryTriggerResponse
from app.services.recovery_engine import RecoveryEngine

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/recovery", tags=["recovery"])


@router.post("/trigger", response_model=RecoveryTriggerResponse)
async def trigger_recovery() -> RecoveryTriggerResponse:
    engine = RecoveryEngine()
    result = engine.attempt_recovery(freeze_event_id=0)
    execute(
        """INSERT INTO recovery_actions (freeze_event_id, action, status, detail, duration_ms)
           VALUES (NULL, ?, ?, ?, ?)""",
        (result.action, result.status, f"manual_trigger: {result.detail}", result.duration_ms),
    )
    return RecoveryTriggerResponse(
        success=result.status == "success",
        action=result.action,
        status=result.status,
        detail=result.detail,
    )


@router.get("/actions")
async def recovery_actions(limit: int = 20) -> dict:
    rows = fetch_all(
        "SELECT * FROM recovery_actions ORDER BY id DESC LIMIT ?",
        (min(limit, 100),),
    )
    return {"success": True, "actions": rows}
