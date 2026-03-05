from fastapi import APIRouter
from models.settings import UserSettings, SettingsUpdate
from database import get_db

router = APIRouter(prefix="/api/settings", tags=["settings"])


@router.get("", response_model=UserSettings)
async def get_settings():
    db = await get_db()
    try:
        cursor = await db.execute("SELECT key, value FROM settings")
        rows = await cursor.fetchall()
        data = {row["key"]: row["value"] for row in rows}

        return UserSettings(
            risk_tolerance=data.get("risk_tolerance", "moderate"),
            investment_horizon=data.get("investment_horizon", "long"),
            portfolio_currency=data.get("portfolio_currency", "EUR"),
            benchmark_indices=data.get("benchmark_indices", "^GSPC,VWRL.AS").split(","),
            anthropic_api_key=data.get("anthropic_api_key", ""),
        )
    finally:
        await db.close()


@router.put("")
async def update_settings(update: SettingsUpdate):
    db = await get_db()
    try:
        fields = update.model_dump(exclude_none=True)
        for key, value in fields.items():
            if isinstance(value, list):
                value = ",".join(value)
            await db.execute(
                "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
                (key, str(value)),
            )
        await db.commit()
        return {"status": "ok"}
    finally:
        await db.close()
