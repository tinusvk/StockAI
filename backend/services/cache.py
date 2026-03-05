import hashlib
import json
from datetime import datetime, timedelta
from database import get_db
from config import settings


def _hash_request(context: dict) -> str:
    """Create a stable hash of the analysis context."""
    serialized = json.dumps(context, sort_keys=True, default=str)
    return hashlib.sha256(serialized.encode()).hexdigest()[:16]


async def get_cached_analysis(analysis_type: str, context: dict) -> str | None:
    """Check if a valid cached analysis exists."""
    request_hash = _hash_request(context)
    db = await get_db()
    try:
        cursor = await db.execute(
            """SELECT result_json FROM analysis_cache
            WHERE analysis_type = ? AND request_hash = ? AND expires_at > datetime('now')
            ORDER BY created_at DESC LIMIT 1""",
            (analysis_type, request_hash),
        )
        row = await cursor.fetchone()
        return row["result_json"] if row else None
    finally:
        await db.close()


async def cache_analysis(analysis_type: str, context: dict, result: str, model: str):
    """Cache an analysis result."""
    request_hash = _hash_request(context)
    expires_at = (datetime.utcnow() + timedelta(hours=settings.cache_ttl_hours)).isoformat()
    db = await get_db()
    try:
        await db.execute(
            """INSERT INTO analysis_cache (analysis_type, request_hash, result_json, model_used, expires_at)
            VALUES (?, ?, ?, ?, ?)""",
            (analysis_type, request_hash, result, model, expires_at),
        )
        await db.commit()
    finally:
        await db.close()
