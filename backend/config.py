from pathlib import Path
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_path: str = str(Path(__file__).parent / "stockai.db")
    anthropic_api_key: str = ""
    cors_origins: list[str] = ["http://localhost:3000"]
    cache_ttl_hours: int = 4
    default_benchmarks: list[str] = ["^GSPC", "VWRL.AS"]
    default_currency: str = "EUR"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
