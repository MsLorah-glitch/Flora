import logging

from fastapi import APIRouter, Depends, Query

from app.dependencies import require_admin_key
from app.models.schemas import TicketOut, TicketsResponse
from app.services import ticket_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["tickets"])


@router.get("/tickets", response_model=TicketsResponse)
async def list_tickets(
    limit: int = Query(default=100, ge=1, le=500),
    _: None = Depends(require_admin_key),
) -> TicketsResponse:
    rows = ticket_service.list_tickets(limit)
    tickets = [TicketOut(**row) for row in rows]
    return TicketsResponse(success=True, tickets=tickets)
