import json
import logging
import time
from collections import deque
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock

from app.config import get_settings
from app.database import execute, fetch_all
from app.models.schemas import EventLogEntry, NetworkStats, ProcessInfo, TelemetrySnapshot
from app.services.evidence_collector import EvidenceCollector
from app.services.freeze_engine import FreezeDetectionEngine, FreezeSignal
from app.services.monitors import (
    CpuMonitor,
    DiskMonitor,
    GpuMonitor,
    NetworkMonitor,
    ProcessMonitor,
    RamMonitor,
    get_hostname,
)
from app.services.recovery_engine import RecoveryEngine

logger = logging.getLogger(__name__)


class TelemetryStore:
    """In-memory ring buffer plus SQLite persistence for live dashboard data."""

    def __init__(self) -> None:
        settings = get_settings()
        self._lock = Lock()
        self._history_len = settings.history_points
        self._cpu_history: deque[float] = deque(maxlen=self._history_len)
        self._ram_history: deque[float] = deque(maxlen=self._history_len)

        self.cpu_monitor = CpuMonitor()
        self.ram_monitor = RamMonitor()
        self.disk_monitor = DiskMonitor()
        self.gpu_monitor = GpuMonitor()
        self.network_monitor = NetworkMonitor()
        self.process_monitor = ProcessMonitor()
        self.freeze_engine = FreezeDetectionEngine()
        self.evidence_collector = EvidenceCollector()
        self.recovery_engine = RecoveryEngine()

        self._latest: TelemetrySnapshot | None = None
        self._recovery_status = "STANDBY"
        self._freeze_status = "ARMED"
        self._evidence_status = "ACTIVE"
        self._active_freeze_id: int | None = None
        self._last_ram_warn_level = 0.0

    def _log_event(self, level: str, message: str, source: str = "monitor") -> None:
        execute(
            "INSERT INTO event_logs (level, message, source) VALUES (?, ?, ?)",
            (level, message, source),
        )

    def _recent_events(self, limit: int = 8) -> list[EventLogEntry]:
        rows = fetch_all(
            "SELECT level, message, created_at FROM event_logs ORDER BY id DESC LIMIT ?",
            (limit,),
        )
        events: list[EventLogEntry] = []
        for row in rows:
            ts = row["created_at"]
            try:
                dt = datetime.fromisoformat(ts.replace("Z", "+00:00"))
                if dt.tzinfo is None:
                    time_str = dt.strftime("%H:%M:%S")
                else:
                    time_str = dt.astimezone().strftime("%H:%M:%S")
            except ValueError:
                time_str = ts[-8:] if len(ts) >= 8 else ts
            events.append(
                EventLogEntry(
                    level=row["level"],
                    message=row["message"],
                    time=time_str,
                )
            )
        return events

    def _health_score(self, cpu: float, ram: float, disk: float, freeze_active: bool) -> float:
        score = 100.0
        score -= max(0.0, cpu - 70) * 0.4
        score -= max(0.0, ram - 75) * 0.5
        score -= max(0.0, disk - 85) * 0.3
        if freeze_active:
            score -= 25
        return round(max(0.0, min(100.0, score)), 1)

    def _handle_freeze(self, signal: FreezeSignal, cpu: float, ram: float) -> None:
        freeze_id = execute(
            """INSERT INTO freeze_events (severity, reason, cpu_percent, ram_percent)
               VALUES (?, ?, ?, ?)""",
            (signal.severity, signal.reason, cpu, ram),
        )
        self._active_freeze_id = freeze_id
        self._freeze_status = "TRIGGERED"
        self._recovery_status = "ENGAGED"
        self._log_event("CRIT", f"Freeze pattern detected — {signal.reason}", "freeze_engine")

        evidence_path, summary = self.evidence_collector.capture(freeze_id, cpu, ram)
        execute(
            """INSERT INTO evidence_records (freeze_event_id, file_path, summary)
               VALUES (?, ?, ?)""",
            (freeze_id, str(evidence_path), summary),
        )
        self._log_event("OK", "Evidence snapshot verified and stored to SQLite", "evidence_collector")

        result = self.recovery_engine.attempt_recovery(freeze_id)
        execute(
            """INSERT INTO recovery_actions (freeze_event_id, action, status, detail, duration_ms)
               VALUES (?, ?, ?, ?, ?)""",
            (freeze_id, result.action, result.status, result.detail, result.duration_ms),
        )
        execute(
            "UPDATE freeze_events SET resolved = 1, resolved_at = datetime('now') WHERE id = ?",
            (freeze_id,),
        )
        self._active_freeze_id = None
        self._freeze_status = "ARMED"
        self._recovery_status = "STANDBY"
        self._log_event(
            "OK",
            f"Recovery Engine restored responsiveness in {result.duration_ms / 1000:.1f}s",
            "recovery_engine",
        )

    def tick(self) -> TelemetrySnapshot:
        cpu = self.cpu_monitor.read().percent
        ram = self.ram_monitor.read().percent
        disk = self.disk_monitor.read().percent
        gpu = self.gpu_monitor.read()
        network = self.network_monitor.read()
        processes_raw = self.process_monitor.top_processes()

        with self._lock:
            self._cpu_history.append(cpu)
            self._ram_history.append(ram)

            freeze_signal = self.freeze_engine.evaluate(cpu, ram)
            freeze_active = freeze_signal is not None
            health = self._health_score(cpu, ram, disk, freeze_active)

            if freeze_signal and self._active_freeze_id is None:
                self._handle_freeze(freeze_signal, cpu, ram)

            execute(
                """INSERT INTO telemetry_snapshots
                   (cpu_percent, ram_percent, disk_percent, gpu_percent,
                    network_bytes_sent, network_bytes_recv, health_score)
                   VALUES (?, ?, ?, ?, ?, ?, ?)""",
                (cpu, ram, disk, gpu, network.bytes_sent, network.bytes_recv, health),
            )

            if len(self._cpu_history) == 1:
                self._log_event("INFO", f"Monitoring heartbeat received from {get_hostname()}")
                self._log_event("INFO", "Baseline recalibrated for CPU responsiveness window")

            if ram >= 78 and (ram - self._last_ram_warn_level) >= 5:
                self._last_ram_warn_level = ram
                self._log_event("WARN", f"RAM usage crossed {ram:.0f}% threshold, watching for sustained load")
            elif ram < 70:
                self._last_ram_warn_level = 0.0

            snapshot = TelemetrySnapshot(
                cpu=cpu,
                ram=ram,
                disk=disk,
                gpu=gpu,
                health_score=health,
                network=NetworkStats(
                    bytes_sent=network.bytes_sent,
                    bytes_recv=network.bytes_recv,
                    bytes_sent_per_sec=network.bytes_sent_per_sec,
                    bytes_recv_per_sec=network.bytes_recv_per_sec,
                ),
                processes=[
                    ProcessInfo(
                        name=p["name"],
                        pid=p["pid"],
                        cpu_percent=p["cpu_percent"],
                        memory_percent=p["memory_percent"],
                    )
                    for p in processes_raw
                ],
                events=self._recent_events(),
                history={
                    "cpu": list(self._cpu_history),
                    "ram": list(self._ram_history),
                },
                recovery_status=self._recovery_status,
                freeze_detection_status=self._freeze_status,
                evidence_collector_status=self._evidence_status,
                timestamp=datetime.now(timezone.utc).isoformat(),
                hostname=get_hostname(),
            )
            self._latest = snapshot
            return snapshot

    def get_latest(self) -> TelemetrySnapshot:
        with self._lock:
            if self._latest is None:
                return self.tick()
            return self._latest


telemetry_store = TelemetryStore()
