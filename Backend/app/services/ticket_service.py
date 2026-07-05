import asyncio
import logging
from datetime import datetime

from app.database import execute, fetch_all, fetch_one
from app.models.schemas import SupportRequest
from app.services.email_service import send_admin_notification, send_user_confirmation

logger = logging.getLogger(__name__)


def next_ticket_id() -> str:
    year = datetime.utcnow().year
    row = fetch_one(
        "SELECT COUNT(*) AS count FROM tickets WHERE ticket_id LIKE ?",
        (f"SW-{year}-%",),
    )
    count = int(row["count"]) if row else 0
    return f"SW-{year}-{str(count + 1).zfill(4)}"


async def create_ticket(payload: SupportRequest) -> dict:
    ticket_id = next_ticket_id()
    execute(
        """INSERT INTO tickets
           (ticket_id, full_name, email, phone, organization, device_name,
            os, category, priority, description)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            ticket_id,
            payload.fullName.strip(),
            str(payload.email).strip(),
            payload.phone.strip(),
            payload.organization.strip() if payload.organization else None,
            payload.deviceName.strip() if payload.deviceName else None,
            payload.os.strip(),
            payload.category.strip(),
            payload.priority.strip(),
            payload.description.strip(),
        ),
    )

    ticket = fetch_one("SELECT * FROM tickets WHERE ticket_id = ?", (ticket_id,))
    if not ticket:
        raise RuntimeError("Failed to retrieve created ticket")

    results = await asyncio.gather(
        send_admin_notification(ticket),
        send_user_confirmation(ticket),
        return_exceptions=True,
    )
    for idx, result in enumerate(results):
        if isinstance(result, Exception):
            logger.error("Email #%s failed for %s: %s", idx, ticket_id, result)

    return ticket


def list_tickets(limit: int = 100) -> list[dict]:
    limit = min(max(limit, 1), 500)
    return fetch_all("SELECT * FROM tickets ORDER BY created_at DESC LIMIT ?", (limit,))


def ticket_stats() -> dict:
    total = fetch_one("SELECT COUNT(*) AS count FROM tickets")
    open_count = fetch_one("SELECT COUNT(*) AS count FROM tickets WHERE status = 'Open'")
    return {
        "total": int(total["count"]) if total else 0,
        "open": int(open_count["count"]) if open_count else 0,
    }
