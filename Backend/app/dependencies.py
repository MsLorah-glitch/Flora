from fastapi import Header, HTTPException, status

from app.config import get_settings


def require_admin_key(x_admin_key: str | None = Header(default=None, alias="x-admin-key")) -> None:
    settings = get_settings()
    if not settings.admin_api_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Server missing ADMIN_API_KEY configuration.",
        )
    if not x_admin_key or x_admin_key != settings.admin_api_key:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Unauthorized")
