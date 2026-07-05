import logging
import platform
import socket
import subprocess
import time
from dataclasses import dataclass

import psutil

logger = logging.getLogger(__name__)


@dataclass
class CpuReading:
    percent: float
    per_core: list[float]


@dataclass
class RamReading:
    percent: float
    used_gb: float
    total_gb: float


@dataclass
class DiskReading:
    percent: float
    used_gb: float
    total_gb: float


@dataclass
class NetworkReading:
    bytes_sent: int
    bytes_recv: int
    bytes_sent_per_sec: float
    bytes_recv_per_sec: float


class CpuMonitor:
    def __init__(self) -> None:
        psutil.cpu_percent(interval=None)

    def read(self) -> CpuReading:
        per_core = psutil.cpu_percent(interval=0.1, percpu=True)
        percent = sum(per_core) / len(per_core) if per_core else psutil.cpu_percent(interval=0.1)
        return CpuReading(percent=round(percent, 1), per_core=[round(c, 1) for c in per_core])


class RamMonitor:
    def read(self) -> RamReading:
        mem = psutil.virtual_memory()
        return RamReading(
            percent=round(mem.percent, 1),
            used_gb=round(mem.used / (1024**3), 2),
            total_gb=round(mem.total / (1024**3), 2),
        )


class DiskMonitor:
    def read(self) -> DiskReading:
        usage = psutil.disk_usage("/")
        return DiskReading(
            percent=round(usage.percent, 1),
            used_gb=round(usage.used / (1024**3), 2),
            total_gb=round(usage.total / (1024**3), 2),
        )


class GpuMonitor:
    """Best-effort GPU utilization; returns 0 when no GPU metrics are available."""

    def read(self) -> float:
        system = platform.system()
        try:
            if system == "Darwin":
                result = subprocess.run(
                    ["ioreg", "-r", "-d", "1", "-w", "0", "-c", "IOAccelerator"],
                    capture_output=True,
                    text=True,
                    timeout=2,
                )
                if "PerformanceStatistics" in result.stdout:
                    return 0.0
            elif system == "Linux":
                for path in (
                    "/sys/class/drm/card0/device/gpu_busy_percent",
                    "/sys/class/hwmon/hwmon0/gt_busy_percent",
                ):
                    try:
                        with open(path, encoding="utf-8") as fh:
                            return round(float(fh.read().strip()), 1)
                    except OSError:
                        continue
        except (subprocess.SubprocessError, ValueError, OSError) as exc:
            logger.debug("GPU metrics unavailable: %s", exc)
        return 0.0


class NetworkMonitor:
    def __init__(self) -> None:
        self._last = psutil.net_io_counters()
        self._last_ts = time.monotonic()

    def read(self) -> NetworkReading:
        now = time.monotonic()
        current = psutil.net_io_counters()
        elapsed = max(now - self._last_ts, 0.001)
        sent_rate = (current.bytes_sent - self._last.bytes_sent) / elapsed
        recv_rate = (current.bytes_recv - self._last.bytes_recv) / elapsed
        self._last = current
        self._last_ts = now
        return NetworkReading(
            bytes_sent=current.bytes_sent,
            bytes_recv=current.bytes_recv,
            bytes_sent_per_sec=round(sent_rate, 1),
            bytes_recv_per_sec=round(recv_rate, 1),
        )


class ProcessMonitor:
    def top_processes(self, limit: int = 6) -> list[dict]:
        psutil.cpu_percent(interval=0.05)
        procs: list[dict] = []
        for proc in psutil.process_iter(["pid", "name", "cpu_percent", "memory_percent"]):
            try:
                info = proc.info
                procs.append(
                    {
                        "pid": info["pid"],
                        "name": info["name"] or "unknown",
                        "cpu_percent": round(float(info["cpu_percent"] or 0.0), 1),
                        "memory_percent": round(float(info["memory_percent"] or 0.0), 1),
                    }
                )
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                continue
        procs.sort(key=lambda p: p["cpu_percent"], reverse=True)
        return procs[:limit]


def get_hostname() -> str:
    try:
        return socket.gethostname().upper()
    except OSError:
        return "HOST-WITNESS-LOCAL"
