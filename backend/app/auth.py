from typing import Optional
import httpx
from fastapi import Header

from app.config import get_settings


async def get_current_user_id(authorization: Optional[str] = Header(None)) -> str:
    """
    Extracts and verifies the Supabase user ID from Bearer JWT when SUPABASE_URL is configured.
    Falls back to 'public' for unauthenticated guest sessions or local dev without Supabase Auth.
    """
    settings = get_settings()
    if not authorization or not authorization.lower().startswith("bearer "):
        return "public"

    token = authorization.split(" ", 1)[1].strip()
    if not token or not settings.supabase_url.strip():
        return "public"

    headers = {"Authorization": f"Bearer {token}"}
    if settings.supabase_anon_key.strip():
        headers["apikey"] = settings.supabase_anon_key.strip()

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(
                f"{settings.supabase_url.rstrip('/')}/auth/v1/user",
                headers=headers,
            )
            if resp.status_code == 200:
                user_data = resp.json()
                uid = user_data.get("id")
                if uid:
                    return str(uid)
    except Exception:
        pass

    return "public"
