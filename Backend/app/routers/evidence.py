import logging
from pathlib import Path

from fastapi import APIRouter, HTTPException, status
from fastapi.responses import FileResponse

from app.database import fetch_all, fetch_one
from app.models.schemas import EvidenceRecord

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/evidence", tags=["evidence"])


@router.get("/records")
async def list_evidence(limit: int = 20) -> dict:
    rows = fetch_all(
        "SELECT * FROM evidence_records ORDER BY id DESC LIMIT ?",
        (min(limit, 100),),
    )
    return {"success": True, "records": rows}


@router.get("/records/{record_id}", response_model=EvidenceRecord)
async def get_evidence_record(record_id: int) -> EvidenceRecord:
    row = fetch_one("SELECT * FROM evidence_records WHERE id = ?", (record_id,))
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence record not found")
    return EvidenceRecord(**row)


@router.get("/records/{record_id}/download")
async def download_evidence(record_id: int) -> FileResponse:
    row = fetch_one("SELECT file_path FROM evidence_records WHERE id = ?", (record_id,))
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence record not found")
    path = Path(row["file_path"])
    if not path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence file missing")
    return FileResponse(path, filename=path.name, media_type="application/json")
