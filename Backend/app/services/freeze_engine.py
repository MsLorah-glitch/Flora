import logging
import time
from dataclasses import dataclass

from app.config import get_settings

logger = logging.getLogger(__name__)


@dataclass
class FreezeSignal:
    severity: str
    reason: str


class FreezeDetectionEngine:
    """Detects sustained resource pressure patterns indicative of system freezes."""

    def __init__(self) -> None:
        settings = get_settings()
        self._cpu_threshold = settings.freeze_cpu_stall_threshold
        self._ram_threshold = settings.freeze_ram_threshold
        self._stall_seconds = settings.freeze_stall_seconds
        self._high_cpu_since: float | None = None
        self._high_ram_since: float | None = None
        self._last_trigger = 0.0
        self._cooldown = 30.0

    def evaluate(self, cpu: float, ram: float) -> FreezeSignal | None:
        now = time.monotonic()

        if cpu >= self._cpu_threshold:
            if self._high_cpu_since is None:
                self._high_cpu_since = now
        else:
            self._high_cpu_since = None

        if ram >= self._ram_threshold:
            if self._high_ram_since is None:
                self._high_ram_since = now
        else:
            self._high_ram_since = None

        if now - self._last_trigger < self._cooldown:
            return None

        cpu_stalled = (
            self._high_cpu_since is not None
            and (now - self._high_cpu_since) >= self._stall_seconds
        )
        ram_stalled = (
            self._high_ram_since is not None
            and (now - self._high_ram_since) >= self._stall_seconds
        )

        if cpu_stalled and ram_stalled:
            self._last_trigger = now
            self._high_cpu_since = None
            self._high_ram_since = None
            return FreezeSignal(
                severity="CRIT",
                reason=f"CPU {cpu:.0f}% and RAM {ram:.0f}% sustained above thresholds",
            )

        if cpu_stalled:
            self._last_trigger = now
            self._high_cpu_since = None
            return FreezeSignal(
                severity="WARN",
                reason=f"CPU responsiveness gap detected at {cpu:.0f}% utilization",
            )

        return None
