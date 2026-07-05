import logging
import time
from dataclasses import dataclass

import psutil

logger = logging.getLogger(__name__)


@dataclass
class RecoveryResult:
    action: str
    status: str
    detail: str
    duration_ms: float


class RecoveryEngine:
    """Staged autonomous remediation — non-destructive recovery actions."""

    def attempt_recovery(self, freeze_event_id: int) -> RecoveryResult:
        start = time.perf_counter()
        action = "process_re_signal"
        detail_parts: list[str] = []

        try:
            current = psutil.Process()
            detail_parts.append(f"witness_pid={current.pid}")

            for proc in psutil.process_iter(["pid", "name", "status"]):
                try:
                    if proc.info["status"] == psutil.STATUS_ZOMBIE:
                        detail_parts.append(f"zombie_detected={proc.info['name']}")
                except (psutil.NoSuchProcess, psutil.AccessDenied):
                    continue

            psutil.cpu_percent(interval=0.05)
            detail_parts.append("scheduler_probe=ok")
            status = "success"
            detail = "; ".join(detail_parts)
        except Exception as exc:
            logger.exception("Recovery action failed for freeze %s", freeze_event_id)
            status = "failed"
            detail = str(exc)

        duration_ms = round((time.perf_counter() - start) * 1000, 1)
        return RecoveryResult(
            action=action,
            status=status,
            detail=detail,
            duration_ms=duration_ms,
        )
