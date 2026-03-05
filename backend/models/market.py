from pydantic import BaseModel


class StockPrice(BaseModel):
    date: str
    open: float | None = None
    high: float | None = None
    low: float | None = None
    close: float
    volume: int | None = None


class ChartDataPoint(BaseModel):
    date: str
    values: dict[str, float | None]


class ChartRequest(BaseModel):
    isins: list[str] = []
    tickers: list[str] = []
    period: str = "1y"
    include_benchmarks: bool = True
    normalize: bool = True
