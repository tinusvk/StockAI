from pydantic import BaseModel
from datetime import datetime


class Transaction(BaseModel):
    id: int | None = None
    date: str
    time: str | None = None
    product_name: str
    isin: str | None = None
    exchange: str | None = None
    quantity: float
    price: float
    currency: str = "EUR"
    transaction_costs: float = 0
    total: float
    import_batch_id: str | None = None
    created_at: str | None = None


class Holding(BaseModel):
    isin: str
    product_name: str
    ticker_symbol: str | None = None
    total_quantity: float
    average_cost_basis: float
    total_invested: float
    sector: str | None = None
    asset_type: str = "stock"
    current_price: float | None = None
    current_value: float | None = None
    gain_loss: float | None = None
    gain_loss_pct: float | None = None


class PortfolioSummary(BaseModel):
    total_invested: float
    total_current_value: float
    total_gain_loss: float
    total_gain_loss_pct: float
    holdings_count: int
    allocation: list[dict]


class ImportBatch(BaseModel):
    id: str
    filename: str
    row_count: int
    imported_at: str | None = None
    status: str = "pending"


class ImportPreview(BaseModel):
    batch_id: str
    filename: str
    transactions: list[Transaction]
    row_count: int
    warnings: list[str] = []
