import logging

from fastapi import APIRouter

from app.models.schemas import DiagnosticsRequest, DiagnosticsResponse
from app.services import ai_diagnostics
from app.services.telemetry_store import telemetry_store

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/diagnostics", tags=["diagnostics"])


@router.post("/ask", response_model=DiagnosticsResponse)
async def ask_diagnostics(payload: DiagnosticsRequest) -> DiagnosticsResponse:
    telemetry = telemetry_store.get_latest()
    reply = ai_diagnostics.analyze(payload.question, telemetry)
    return DiagnosticsResponse(success=True, reply=reply)
