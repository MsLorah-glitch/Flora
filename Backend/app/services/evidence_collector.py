import json
import logging
import platform
import socket
import time
from datetime import datetime, timezone
from pathlib import Path

import psutil

from app.config import get_settings

logger = logging.getLogger(__name__)


class EvidenceCollector:
    """Captures a forensic snapshot of system state when a freeze is detected."""

    def capture(self, freeze_event_id: int, cpu: float, ram: float) -> tuple[Path, str]:
        settings = get_settings()
        settings.evidence_path.mkdir(parents=True, exist_ok=True)

        timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        file_path = settings.evidence_path / f"evidence_{freeze_event_id}_{timestamp}.json"

        processes = []
        for proc in psutil.process_iter(["pid", "name", "cpu_percent", "memory_percent", "status"]):
            try:
                processes.append(proc.info)
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                continue

        payload = {
            "freeze_event_id": freeze_event_id,
            "captured_at": datetime.now(timezone.utc).isoformat(),
            "hostname": socket.gethostname(),
            "platform": platform.platform(),
            "cpu_percent": cpu,
            "ram_percent": ram,
            "disk": {
                "percent": psutil.disk_usage("/").percent,
                "partitions": [p.mountpoint for p in psutil.disk_partitions(all=False)],
            },
            "network": dict(psutil.net_io_counters()._asdict()),
            "boot_time": psutil.boot_time(),
            "process_count": len(processes),
            "top_processes": sorted(
                processes,
                key=lambda p: float(p.get("cpu_percent") or 0),
                reverse=True,
            )[:15],
        }

        file_path.write_text(json.dumps(payload, indent=2, default=str), encoding="utf-8")
        summary = (
            f"Snapshot of {payload['process_count']} processes on {payload['hostname']} "
            f"(CPU {cpu:.0f}%, RAM {ram:.0f}%)"
        )
        logger.info("Evidence captured: %s", file_path)
        return file_path, summary
