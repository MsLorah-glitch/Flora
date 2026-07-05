import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import get_connection
from app.logging_config import setup_logging
from app.routers import (
    admin,
    diagnostics,
    evidence,
    freeze,
    health,
    recovery,
    support,
    telemetry,
    tickets,
)
from app.worker.monitor_worker import start_monitor_worker, stop_monitor_worker

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging()
    settings = get_settings()
    settings.db_path.parent.mkdir(parents=True, exist_ok=True)
    settings.evidence_path.mkdir(parents=True, exist_ok=True)
    get_connection()
    await start_monitor_worker()
    logger.info("%s backend ready on %s:%s", settings.app_name, settings.host, settings.port)
    yield
    await stop_monitor_worker()


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="Autonomous System Freeze Detection & Recovery Monitor — REST API",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router)
    app.include_router(support.router)
    app.include_router(tickets.router)
    app.include_router(telemetry.router)
    app.include_router(admin.router)
    app.include_router(diagnostics.router)
    app.include_router(freeze.router)
    app.include_router(recovery.router)
    app.include_router(evidence.router)

    return app


app = create_app()
