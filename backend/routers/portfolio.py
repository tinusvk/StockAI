from fastapi import APIRouter, Depends
from database import get_db
from models.portfolio import Holding, PortfolioSummary, Transaction
from services.market_data import get_current_prices

router = APIRouter(prefix="/api/portfolio", tags=["portfolio"])


@router.get("/holdings", response_model=list[Holding])
async def get_holdings():
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM holdings WHERE total_quantity > 0")
        rows = await cursor.fetchall()
        holdings = []
        tickers = {}
        for row in rows:
            h = Holding(**dict(row))
            if h.ticker_symbol:
                tickers[h.isin] = h.ticker_symbol
            holdings.append(h)

        if tickers:
            prices = await get_current_prices(list(tickers.values()))
            for h in holdings:
                if h.ticker_symbol and h.ticker_symbol in prices:
                    h.current_price = prices[h.ticker_symbol]
                    h.current_value = h.total_quantity * h.current_price
                    h.gain_loss = h.current_value - h.total_invested
                    h.gain_loss_pct = (h.gain_loss / h.total_invested * 100) if h.total_invested else 0

        return holdings
    finally:
        await db.close()


@router.get("/summary", response_model=PortfolioSummary)
async def get_summary():
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM holdings WHERE total_quantity > 0")
        rows = await cursor.fetchall()
        holdings = [Holding(**dict(row)) for row in rows]

        tickers = {h.isin: h.ticker_symbol for h in holdings if h.ticker_symbol}
        prices = await get_current_prices(list(tickers.values())) if tickers else {}

        total_invested = 0.0
        total_current = 0.0
        allocation = []

        for h in holdings:
            total_invested += h.total_invested
            current_val = h.total_invested
            if h.ticker_symbol and h.ticker_symbol in prices:
                current_val = h.total_quantity * prices[h.ticker_symbol]
            total_current += current_val
            allocation.append({
                "isin": h.isin,
                "name": h.product_name,
                "value": current_val,
            })

        for a in allocation:
            a["weight"] = (a["value"] / total_current * 100) if total_current else 0

        gain_loss = total_current - total_invested
        gain_loss_pct = (gain_loss / total_invested * 100) if total_invested else 0

        return PortfolioSummary(
            total_invested=round(total_invested, 2),
            total_current_value=round(total_current, 2),
            total_gain_loss=round(gain_loss, 2),
            total_gain_loss_pct=round(gain_loss_pct, 2),
            holdings_count=len(holdings),
            allocation=allocation,
        )
    finally:
        await db.close()


@router.get("/transactions", response_model=list[Transaction])
async def get_transactions(limit: int = 100, offset: int = 0):
    db = await get_db()
    try:
        cursor = await db.execute(
            "SELECT * FROM transactions ORDER BY date DESC, time DESC LIMIT ? OFFSET ?",
            (limit, offset),
        )
        rows = await cursor.fetchall()
        return [Transaction(**dict(row)) for row in rows]
    finally:
        await db.close()
