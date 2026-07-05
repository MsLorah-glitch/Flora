from datetime import datetime
from typing import Literal

from pydantic import BaseModel, EmailStr, Field


class SupportRequest(BaseModel):
    fullName: str = Field(min_length=1, max_length=120)
    email: EmailStr
    phone: str = Field(min_length=1, max_length=40)
    organization: str | None = Field(default=None, max_length=160)
    deviceName: str | None = Field(default=None, max_length=120)
    os: str = Field(min_length=1, max_length=60)
    category: str = Field(min_length=1, max_length=80)
    priority: str = Field(min_length=1, max_length=20)
    description: str = Field(min_length=1, max_length=4000)


class SupportResponse(BaseModel):
    success: bool
    ticketId: str | None = None
    message: str


class TicketOut(BaseModel):
    ticket_id: str
    full_name: str
    email: str
    phone: str
    organization: str | None = None
    device_name: str | None = None
    os: str
    category: str
    priority: str
    description: str
    status: str
    created_at: str


class TicketsResponse(BaseModel):
    success: bool
    tickets: list[TicketOut]


class ProcessInfo(BaseModel):
    name: str
    pid: int
    cpu_percent: float
    memory_percent: float


class EventLogEntry(BaseModel):
    level: Literal["INFO", "WARN", "CRIT", "OK"]
    message: str
    time: str


class NetworkStats(BaseModel):
    bytes_sent: int
    bytes_recv: int
    bytes_sent_per_sec: float
    bytes_recv_per_sec: float


class TelemetrySnapshot(BaseModel):
    cpu: float
    ram: float
    disk: float
    gpu: float
    health_score: float
    network: NetworkStats
    processes: list[ProcessInfo]
    events: list[EventLogEntry]
    history: dict[str, list[float]]
    recovery_status: str
    freeze_detection_status: str
    evidence_collector_status: str
    timestamp: str
    hostname: str


class DiagnosticsRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)


class DiagnosticsResponse(BaseModel):
    success: bool
    reply: str


class AdminDashboardResponse(BaseModel):
    success: bool
    ticket_count: int
    open_tickets: int
    recent_tickets: list[TicketOut]
    telemetry: TelemetrySnapshot
    freeze_events_24h: int
    recovery_actions_24h: int
    last_freeze: dict | None = None


class FreezeStatusResponse(BaseModel):
    active: bool
    last_event: dict | None = None
    detection_status: str


class RecoveryTriggerResponse(BaseModel):
    success: bool
    action: str
    status: str
    detail: str


class EvidenceRecord(BaseModel):
    id: int
    freeze_event_id: int | None
    file_path: str
    summary: str
    created_at: str


class HealthResponse(BaseModel):
    status: str
    version: str
    timestamp: datetime
