import aiosqlite
from config import settings

DB_PATH = settings.database_path

SCHEMA = """
CREATE TABLE IF NOT EXISTS import_batches (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    row_count INTEGER NOT NULL DEFAULT 0,
    imported_at TEXT NOT NULL DEFAULT (datetime('now')),
    status TEXT NOT NULL DEFAULT 'pending'
);

CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    time TEXT,
    product_name TEXT NOT NULL,
    isin TEXT,
    exchange TEXT,
    quantity REAL NOT NULL,
    price REAL NOT NULL,
    currency TEXT DEFAULT 'EUR',
    transaction_costs REAL DEFAULT 0,
    total REAL NOT NULL,
    import_batch_id TEXT REFERENCES import_batches(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS holdings (
    isin TEXT PRIMARY KEY,
    product_name TEXT NOT NULL,
    ticker_symbol TEXT,
    total_quantity REAL NOT NULL DEFAULT 0,
    average_cost_basis REAL NOT NULL DEFAULT 0,
    total_invested REAL NOT NULL DEFAULT 0,
    sector TEXT,
    asset_type TEXT DEFAULT 'stock'
);

CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS analysis_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    analysis_type TEXT NOT NULL,
    request_hash TEXT NOT NULL,
    result_json TEXT NOT NULL,
    model_used TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_transactions_isin ON transactions(isin);
CREATE INDEX IF NOT EXISTS idx_transactions_batch ON transactions(import_batch_id);
CREATE INDEX IF NOT EXISTS idx_analysis_cache_lookup ON analysis_cache(analysis_type, request_hash);
"""


async def get_db() -> aiosqlite.Connection:
    db = await aiosqlite.connect(DB_PATH)
    db.row_factory = aiosqlite.Row
    await db.execute("PRAGMA journal_mode=WAL")
    await db.execute("PRAGMA foreign_keys=ON")
    return db


async def init_db():
    db = await get_db()
    try:
        await db.executescript(SCHEMA)
        await db.commit()
    finally:
        await db.close()
