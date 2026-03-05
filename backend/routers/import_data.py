import logging
from fastapi import APIRouter, UploadFile, File, HTTPException
from models.portfolio import ImportPreview, ImportBatch
from services.degiro_parser import parse_degiro_csv
from database import get_db
import uuid

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/import", tags=["import"])

# Temporary storage for previews before confirmation
_pending_imports: dict[str, ImportPreview] = {}


@router.post("/degiro", response_model=ImportPreview)
async def upload_degiro_csv(file: UploadFile = File(...)):
    if not file.filename or not file.filename.endswith(".csv"):
        raise HTTPException(400, "Please upload a CSV file")

    content = await file.read()
    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        text = content.decode("latin-1")

    logger.info(f"Parsing CSV: {file.filename}, size={len(text)} bytes")
    logger.info(f"First line: {text.split(chr(10))[0][:200]}")

    batch_id = str(uuid.uuid4())
    transactions, warnings = parse_degiro_csv(text, batch_id)

    logger.info(f"Parsed: {len(transactions)} transactions, {len(warnings)} warnings")
    for w in warnings[:5]:
        logger.warning(f"  {w}")

    if not transactions:
        detail = "No valid transactions found in CSV."
        if warnings:
            detail += f" Warnings: {'; '.join(warnings[:3])}"
        raise HTTPException(400, detail)

    preview = ImportPreview(
        batch_id=batch_id,
        filename=file.filename or "upload.csv",
        transactions=transactions,
        row_count=len(transactions),
        warnings=warnings,
    )
    _pending_imports[batch_id] = preview
    return preview


@router.post("/degiro/confirm")
async def confirm_import(batch_id: str):
    preview = _pending_imports.get(batch_id)
    if not preview:
        raise HTTPException(404, "Import batch not found. Please re-upload the file.")

    db = await get_db()
    try:
        await db.execute(
            "INSERT INTO import_batches (id, filename, row_count, status) VALUES (?, ?, ?, 'completed')",
            (preview.batch_id, preview.filename, preview.row_count),
        )

        for t in preview.transactions:
            await db.execute(
                """INSERT INTO transactions (date, time, product_name, isin, exchange, quantity, price, currency, transaction_costs, total, import_batch_id)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (t.date, t.time, t.product_name, t.isin, t.exchange, t.quantity, t.price, t.currency, t.transaction_costs, t.total, preview.batch_id),
            )

        # Recompute holdings from all transactions
        await _recompute_holdings(db)
        await db.commit()

        del _pending_imports[batch_id]
        return {"status": "ok", "imported": preview.row_count}
    except Exception as e:
        await db.rollback()
        raise HTTPException(500, f"Import failed: {str(e)}")
    finally:
        await db.close()


async def _recompute_holdings(db):
    """Recompute all holdings from transaction history."""
    await db.execute("DELETE FROM holdings")

    # SUM(quantity) nets buys (+) and sells (-) to get current position
    # For total_invested, only sum the buy transactions (positive quantity)
    cursor = await db.execute(
        """SELECT isin, product_name,
           SUM(quantity) as total_quantity,
           SUM(CASE WHEN quantity > 0 THEN quantity * price ELSE 0 END) as total_bought,
           SUM(CASE WHEN quantity < 0 THEN ABS(quantity) * price ELSE 0 END) as total_sold,
           MAX(exchange) as exchange
        FROM transactions
        WHERE isin IS NOT NULL
        GROUP BY isin"""
    )
    rows = await cursor.fetchall()

    from services.market_data import resolve_ticker

    for row in rows:
        row = dict(row)
        qty = row["total_quantity"]

        # Skip positions that are fully sold (quantity <= 0)
        if qty <= 0:
            logger.info(f"Skipping fully sold position: {row['product_name']} ({row['isin']}), qty={qty}")
            continue

        # Total invested = cost of shares still held (proportional)
        total_bought = row["total_bought"] or 0
        total_sold = row["total_sold"] or 0
        # Average cost per share from all buys
        total_buy_qty = total_bought / (total_bought / qty) if total_bought and qty else 0
        avg_cost = (total_bought / qty) if qty else 0  # This isn't quite right...

        # Better: compute average cost from buy transactions only
        buy_cursor = await db.execute(
            """SELECT SUM(quantity) as buy_qty, SUM(quantity * price) as buy_total
            FROM transactions WHERE isin = ? AND quantity > 0""",
            (row["isin"],)
        )
        buy_row = await buy_cursor.fetchone()
        buy_row = dict(buy_row)
        buy_qty = buy_row["buy_qty"] or 0
        avg_cost = (buy_row["buy_total"] / buy_qty) if buy_qty > 0 else 0

        # Total still invested = current qty * avg cost
        total_invested = qty * avg_cost

        ticker = await resolve_ticker(row["isin"], row.get("exchange"))
        logger.info(f"Holding: {row['product_name']} ({row['isin']}) exchange={row.get('exchange')} -> {ticker}, qty={qty}, avg_cost={avg_cost:.2f}")

        await db.execute(
            """INSERT OR REPLACE INTO holdings (isin, product_name, ticker_symbol, total_quantity, average_cost_basis, total_invested)
            VALUES (?, ?, ?, ?, ?, ?)""",
            (row["isin"], row["product_name"], ticker, qty, round(avg_cost, 4), round(total_invested, 2)),
        )
