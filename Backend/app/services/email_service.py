import asyncio
import logging
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

import aiosmtplib

from app.config import get_settings

logger = logging.getLogger(__name__)


def _admin_html(ticket: dict) -> str:
    return f"""
      <div style="font-family:sans-serif;background:#07111F;color:#fff;padding:24px;border-radius:12px;">
        <h2 style="color:#00D4FF;margin-top:0;">New Support Request</h2>
        <p style="color:#8FA3BF;">Tracking ID: <strong style="color:#fff;">{ticket['ticket_id']}</strong></p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:6px 0;color:#8FA3BF;">Name</td><td>{ticket['full_name']}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">Email</td><td>{ticket['email']}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">Phone</td><td>{ticket['phone']}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">Organization</td><td>{ticket.get('organization') or '-'}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">Device</td><td>{ticket.get('device_name') or '-'}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">OS</td><td>{ticket['os']}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">Category</td><td>{ticket['category']}</td></tr>
          <tr><td style="padding:6px 0;color:#8FA3BF;">Priority</td><td>{ticket['priority']}</td></tr>
        </table>
        <p style="margin-top:16px;color:#8FA3BF;">Description</p>
        <p style="white-space:pre-wrap;">{ticket['description']}</p>
      </div>
    """


def _user_html(ticket: dict) -> str:
    return f"""
      <div style="font-family:sans-serif;background:#07111F;color:#fff;padding:24px;border-radius:12px;">
        <h2 style="color:#00D4FF;margin-top:0;">Request Submitted Successfully</h2>
        <p>Hi {ticket['full_name']},</p>
        <p style="color:#8FA3BF;">Your support request has been received and logged. Our team will respond according to the priority level you selected.</p>
        <div style="font-family:monospace;font-size:20px;padding:12px 20px;border:1px dashed #66F2FF55;border-radius:10px;display:inline-block;color:#00D4FF;margin:12px 0;">{ticket['ticket_id']}</div>
        <p style="color:#8FA3BF;font-size:13px;">— SYSTEM WITNESS™ Support</p>
      </div>
    """


async def _send_email(to: str, subject: str, text: str, html: str) -> None:
    settings = get_settings()
    if not settings.smtp_configured:
        logger.warning("SMTP not configured — skipped email to %s", to)
        return

    message = MIMEMultipart("alternative")
    message["From"] = f'"SYSTEM WITNESS Alerts" <{settings.smtp_user}>'
    message["To"] = to
    message["Subject"] = subject
    message.attach(MIMEText(text, "plain"))
    message.attach(MIMEText(html, "html"))

    await aiosmtplib.send(
        message,
        hostname=settings.smtp_host,
        port=settings.smtp_port,
        username=settings.smtp_user,
        password=settings.smtp_pass,
        start_tls=settings.smtp_port != 465,
        use_tls=settings.smtp_port == 465,
    )


async def send_admin_notification(ticket: dict) -> None:
    settings = get_settings()
    text = "\n".join(
        [
            "New support request submitted.",
            "",
            f"Tracking ID: {ticket['ticket_id']}",
            f"Name: {ticket['full_name']}",
            f"Email: {ticket['email']}",
            f"Phone: {ticket['phone']}",
            f"Organization: {ticket.get('organization') or '-'}",
            f"Device: {ticket.get('device_name') or '-'}",
            f"Operating System: {ticket['os']}",
            f"Category: {ticket['category']}",
            f"Priority: {ticket['priority']}",
            "",
            "Description:",
            ticket["description"],
        ]
    )
    await _send_email(
        settings.admin_notification_email,
        f"[{ticket['priority'].upper()}] New Support Request — {ticket['ticket_id']}",
        text,
        _admin_html(ticket),
    )


async def send_user_confirmation(ticket: dict) -> None:
    text = "\n".join(
        [
            f"Hi {ticket['full_name']},",
            "",
            "Your support request has been received and logged.",
            "",
            f"Tracking ID: {ticket['ticket_id']}",
            f"Priority: {ticket['priority']}",
            f"Category: {ticket['category']}",
            "",
            "Our team will respond according to the priority level you selected.",
            "Please keep this tracking ID for reference.",
            "",
            "— SYSTEM WITNESS™ Support",
        ]
    )
    await _send_email(
        ticket["email"],
        f"Request Received — {ticket['ticket_id']} | SYSTEM WITNESS™",
        text,
        _user_html(ticket),
    )
