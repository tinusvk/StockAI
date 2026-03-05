import asyncio
import numpy as np
import yfinance as yf
from database import get_db
from services.market_data import get_current_prices


async def get_portfolio_context() -> dict:
    """Gather full portfolio context for AI analysis."""
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM holdings WHERE total_quantity > 0")
        rows = await cursor.fetchall()
        holdings = [dict(row) for row in rows]

        cursor = await db.execute("SELECT key, value FROM settings")
        settings_rows = await cursor.fetchall()
        user_settings = {row["key"]: row["value"] for row in settings_rows}
    finally:
        await db.close()

    if not holdings:
        return {"holdings": [], "settings": user_settings, "error": "No holdings found"}

    tickers = {h["ticker_symbol"]: h for h in holdings if h.get("ticker_symbol")}
    prices = await get_current_prices(list(tickers.keys())) if tickers else {}

    # Enrich holdings with current data
    total_value = 0
    for h in holdings:
        ticker = h.get("ticker_symbol")
        if ticker and ticker in prices:
            h["current_price"] = prices[ticker]
            h["current_value"] = h["total_quantity"] * prices[ticker]
            h["gain_loss"] = h["current_value"] - h["total_invested"]
            h["gain_loss_pct"] = (h["gain_loss"] / h["total_invested"] * 100) if h["total_invested"] else 0
            total_value += h["current_value"]
        else:
            h["current_value"] = h["total_invested"]
            total_value += h["total_invested"]

    # Compute allocation weights
    for h in holdings:
        h["weight"] = (h.get("current_value", 0) / total_value * 100) if total_value else 0

    # Compute risk metrics
    risk_metrics = await _compute_risk_metrics(list(tickers.keys()))

    total_invested = sum(h["total_invested"] for h in holdings)
    total_gain = total_value - total_invested

    return {
        "holdings": holdings,
        "total_invested": round(total_invested, 2),
        "total_value": round(total_value, 2),
        "total_gain_loss": round(total_gain, 2),
        "total_gain_loss_pct": round((total_gain / total_invested * 100) if total_invested else 0, 2),
        "risk_metrics": risk_metrics,
        "settings": user_settings,
    }


async def _compute_risk_metrics(tickers: list[str]) -> dict:
    """Compute portfolio risk metrics."""
    def _calc():
        if not tickers:
            return {}
        try:
            import pandas as pd
            data = {}
            for ticker in tickers:
                t = yf.Ticker(ticker)
                hist = t.history(period="1y")
                if not hist.empty:
                    data[ticker] = hist["Close"]

            if not data:
                return {}

            df = pd.DataFrame(data).dropna(how="all").ffill()
            returns = df.pct_change().dropna()

            if returns.empty:
                return {}

            # Portfolio returns (equal weight for simplicity)
            port_returns = returns.mean(axis=1)

            volatility = float(port_returns.std() * np.sqrt(252) * 100)
            sharpe = float((port_returns.mean() * 252) / (port_returns.std() * np.sqrt(252))) if port_returns.std() > 0 else 0
            cumulative = (1 + port_returns).cumprod()
            max_drawdown = float(((cumulative / cumulative.cummax()) - 1).min() * 100)

            # Beta vs S&P 500
            try:
                sp500 = yf.Ticker("^GSPC").history(period="1y")["Close"].pct_change().dropna()
                aligned = pd.DataFrame({"port": port_returns, "sp500": sp500}).dropna()
                if len(aligned) > 20:
                    cov = np.cov(aligned["port"], aligned["sp500"])
                    beta = float(cov[0][1] / cov[1][1]) if cov[1][1] != 0 else 1.0
                else:
                    beta = None
            except Exception:
                beta = None

            return {
                "annualized_volatility": round(volatility, 2),
                "sharpe_ratio": round(sharpe, 2),
                "max_drawdown": round(max_drawdown, 2),
                "beta": round(beta, 2) if beta is not None else None,
            }
        except Exception:
            return {}

    return await asyncio.to_thread(_calc)
