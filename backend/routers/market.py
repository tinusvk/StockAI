from fastapi import APIRouter, Query
from models.market import ChartDataPoint
from services.market_data import get_chart_data, get_benchmark_data
from database import get_db

router = APIRouter(prefix="/api/market", tags=["market"])


@router.get("/chart", response_model=list[ChartDataPoint])
async def get_chart(
    isins: str = Query("", description="Comma-separated ISINs"),
    period: str = Query("1y", description="1w,1mo,3mo,6mo,ytd,1y,3y,max"),
    normalize: bool = Query(True, description="Normalize to percentage returns"),
    include_benchmarks: bool = Query(True),
):
    db = await get_db()
    try:
        # Get tickers for requested ISINs
        tickers = {}
        if isins:
            for isin in isins.split(","):
                isin = isin.strip()
                cursor = await db.execute(
                    "SELECT ticker_symbol, product_name FROM holdings WHERE isin = ?", (isin,)
                )
                row = await cursor.fetchone()
                if row and row["ticker_symbol"]:
                    tickers[row["ticker_symbol"]] = row["product_name"]

        # If no ISINs specified, use all holdings
        if not isins:
            cursor = await db.execute(
                "SELECT ticker_symbol, product_name FROM holdings WHERE ticker_symbol IS NOT NULL AND total_quantity > 0"
            )
            rows = await cursor.fetchall()
            tickers = {row["ticker_symbol"]: row["product_name"] for row in rows}

        return await get_chart_data(
            tickers=tickers,
            period=period,
            normalize=normalize,
            include_benchmarks=include_benchmarks,
        )
    finally:
        await db.close()


@router.get("/benchmarks")
async def get_benchmarks(period: str = Query("1y")):
    return await get_benchmark_data(period)
