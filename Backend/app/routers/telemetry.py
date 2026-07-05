import logging

from fastapi import APIRouter

from app.models.schemas import TelemetrySnapshot
from app.services.telemetry_store import telemetry_store

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/telemetry", tags=["telemetry"])


@router.get("/live", response_model=TelemetrySnapshot)
@router.get("/dashboard", response_model=TelemetrySnapshot)
async def get_live_telemetry() -> TelemetrySnapshot:
    return telemetry_store.get_latest()


@router.get("/snapshot", response_model=TelemetrySnapshot)
async def get_telemetry_snapshot() -> TelemetrySnapshot:
    return telemetry_store.get_latest()
