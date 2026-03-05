import asyncio
import logging
import yfinance as yf
from models.market import ChartDataPoint
from config import settings

logger = logging.getLogger(__name__)

# Common ISIN → Ticker mappings for European stocks
ISIN_TICKER_MAP = {
    "IE00B4L5Y983": "IWDA.AS",   # iShares Core MSCI World
    "IE00B3RBWM25": "VWRL.AS",   # Vanguard FTSE All-World
    "IE00BK5BQT80": "VWCE.DE",   # Vanguard FTSE All-World Acc
    "US0378331005": "AAPL",       # Apple
    "US5949181045": "MSFT",       # Microsoft
    "US02079K3059": "GOOGL",      # Alphabet
    "US0231351067": "AMZN",       # Amazon
    "US88160R1014": "TSLA",       # Tesla
    "US67066G1040": "NVDA",       # NVIDIA
    "US30303M1027": "META",       # Meta
    "NL0010273215": "ASML.AS",    # ASML
    "NL0000235190": "AIR.PA",     # Airbus
    "DE0007164600": "SAP.DE",     # SAP
    "DE0007100000": "DAI.DE",     # Mercedes-Benz
    "FR0000121014": "MC.PA",      # LVMH
    "CH0038863350": "NESN.SW",    # Nestle
    "GB0002374006": "DGE.L",      # Diageo
    "US4781601046": "JNJ",        # J&J
    "US7427181091": "PG",         # P&G
    "US92826C8394": "V",          # Visa
    "IE00B3XXRP09": "VUSA.AS",   # Vanguard S&P 500
    "LU0378449770": "C500.PA",   # Comgest Growth Europe
    "IE0031442068": "IUSA.AS",   # iShares S&P 500
    "US4642874659": "IVV",       # iShares Core S&P 500
}


async def resolve_ticker(isin: str) -> str | None:
    """Resolve ISIN to ticker symbol using local map + yfinance search fallback."""
    if isin in ISIN_TICKER_MAP:
        return ISIN_TICKER_MAP[isin]

    # Try yfinance search as fallback
    try:
        def _search():
            # yfinance 1.2+: use Search class
            search = yf.Search(isin)
            if search.quotes:
                symbol = search.quotes[0].get("symbol")
                if symbol:
                    logger.info(f"Resolved ISIN {isin} -> {symbol} via yfinance search")
                    return symbol
            logger.warning(f"Could not resolve ISIN {isin} to ticker")
            return None
        result = await asyncio.to_thread(_search)
        if result:
            ISIN_TICKER_MAP[isin] = result
        return result
    except Exception as e:
        logger.warning(f"yfinance search failed for {isin}: {e}")
        return None


async def get_current_prices(tickers: list[str]) -> dict[str, float]:
    """Get current prices for a list of tickers."""
    def _fetch():
        prices = {}
        for ticker in tickers:
            try:
                t = yf.Ticker(ticker)
                hist = t.history(period="5d")
                if not hist.empty:
                    price = float(hist["Close"].iloc[-1])
                    prices[ticker] = price
                    logger.info(f"Price for {ticker}: {price}")
                else:
                    logger.warning(f"No price data for {ticker}")
            except Exception as e:
                logger.warning(f"Failed to get price for {ticker}: {e}")
                continue
        return prices
    return await asyncio.to_thread(_fetch)


async def get_chart_data(
    tickers: dict[str, str],
    period: str = "1y",
    normalize: bool = True,
    include_benchmarks: bool = True,
) -> list[ChartDataPoint]:
    """Get historical price data for chart visualization."""
    all_tickers = dict(tickers)
    if include_benchmarks:
        all_tickers["^GSPC"] = "S&P 500"
        for bench in settings.default_benchmarks:
            if bench not in all_tickers:
                if bench == "VWRL.AS":
                    all_tickers[bench] = "All World ETF"

    def _fetch():
        import pandas as pd
        logger.info(f"Fetching chart data for {len(all_tickers)} tickers, period={period}")
        dfs = {}
        for ticker, name in all_tickers.items():
            try:
                t = yf.Ticker(ticker)
                hist = t.history(period=period)
                if not hist.empty:
                    dfs[name] = hist["Close"]
                    logger.info(f"Chart data for {ticker} ({name}): {len(hist)} points")
                else:
                    logger.warning(f"No chart data for {ticker} ({name})")
            except Exception as e:
                logger.warning(f"Failed chart data for {ticker} ({name}): {e}")
                continue
        if not dfs:
            return []
        combined = pd.DataFrame(dfs)
        combined = combined.dropna(how="all").ffill()

        if normalize and not combined.empty:
            first_vals = combined.iloc[0]
            for col in combined.columns:
                if first_vals[col] and first_vals[col] != 0:
                    combined[col] = ((combined[col] / first_vals[col]) - 1) * 100

        result = []
        for date, row in combined.iterrows():
            values = {}
            for col in combined.columns:
                val = row[col]
                values[col] = round(float(val), 2) if pd.notna(val) else None
            result.append(ChartDataPoint(
                date=date.strftime("%Y-%m-%d"),
                values=values,
            ))
        return result

    return await asyncio.to_thread(_fetch)


async def get_benchmark_data(period: str = "1y") -> list[ChartDataPoint]:
    """Get benchmark data only."""
    return await get_chart_data(tickers={}, period=period, normalize=True, include_benchmarks=True)
