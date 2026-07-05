import asyncio
import logging

from app.config import get_settings
from app.services.telemetry_store import telemetry_store

logger = logging.getLogger(__name__)

_task: asyncio.Task | None = None


async def _monitor_loop() -> None:
    settings = get_settings()
    logger.info("Monitor worker started (interval=%ss)", settings.monitor_interval_seconds)
    while True:
        try:
            await asyncio.to_thread(telemetry_store.tick)
        except asyncio.CancelledError:
            raise
        except Exception:
            logger.exception("Monitor tick failed")
        await asyncio.sleep(settings.monitor_interval_seconds)


async def start_monitor_worker() -> None:
    global _task
    if _task is None or _task.done():
        _task = asyncio.create_task(_monitor_loop(), name="witness-monitor")


async def stop_monitor_worker() -> None:
    global _task
    if _task and not _task.done():
        _task.cancel()
        try:
            await _task
        except asyncio.CancelledError:
            pass
    _task = None
    logger.info("Monitor worker stopped")
