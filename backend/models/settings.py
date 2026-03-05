from pydantic import BaseModel


class UserSettings(BaseModel):
    risk_tolerance: str = "moderate"  # conservative, moderate, aggressive
    investment_horizon: str = "long"  # short, medium, long
    portfolio_currency: str = "EUR"
    benchmark_indices: list[str] = ["^GSPC", "VWRL.AS"]
    anthropic_api_key: str = ""


class SettingsUpdate(BaseModel):
    risk_tolerance: str | None = None
    investment_horizon: str | None = None
    portfolio_currency: str | None = None
    benchmark_indices: list[str] | None = None
    anthropic_api_key: str | None = None
