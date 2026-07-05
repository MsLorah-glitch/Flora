import logging

from fastapi import APIRouter, HTTPException, status

from app.models.schemas import SupportRequest, SupportResponse
from app.services import ticket_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["support"])


@router.post("/support", response_model=SupportResponse)
async def create_support_ticket(payload: SupportRequest) -> SupportResponse:
    try:
        ticket = await ticket_service.create_ticket(payload)
        return SupportResponse(
            success=True,
            ticketId=ticket["ticket_id"],
            message="Request submitted successfully.",
        )
    except Exception as exc:
        logger.exception("Failed to create support ticket")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal error creating support ticket.",
        ) from exc
