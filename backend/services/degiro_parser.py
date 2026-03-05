import csv
import io
import re
from models.portfolio import Transaction


def _parse_number(value: str) -> float:
    """Parse a number that may use comma as decimal separator."""
    if not value or value.strip() == "":
        return 0.0
    value = value.strip()
    # Handle European format: 1.234,56 → 1234.56
    if "," in value and "." in value:
        value = value.replace(".", "").replace(",", ".")
    elif "," in value:
        value = value.replace(",", ".")
    return float(value)


def _detect_delimiter(content: str) -> str:
    """Detect CSV delimiter from the first line."""
    first_line = content.split("\n")[0]
    # Count occurrences of each potential delimiter
    tab_count = first_line.count("\t")
    semi_count = first_line.count(";")
    comma_count = first_line.count(",")

    if tab_count > semi_count and tab_count > comma_count:
        return "\t"
    if semi_count > comma_count:
        return ";"
    return ","


def _parse_trade_description(description: str) -> tuple[float, float] | None:
    """
    Parse buy/sell from Dutch DeGiro description.
    Examples:
        "Koop 2 @ 206,695 USD" → (2, 206.695)
        "Verkoop 10 @ 150,50 EUR" → (-10, 150.50)
        "Koop 1 @ 1.234,56 USD" → (1, 1234.56)
    """
    # Match: Koop/Verkoop <quantity> @ <price> <currency>
    match = re.match(
        r"(Koop|Verkoop|Buy|Sell)\s+([\d.,]+)\s+@\s+([\d.,]+)\s+(\w+)",
        description.strip(),
        re.IGNORECASE,
    )
    if not match:
        return None

    action = match.group(1).lower()
    quantity = _parse_number(match.group(2))
    price = _parse_number(match.group(3))

    if action in ("verkoop", "sell"):
        quantity = -quantity

    return quantity, price


def parse_degiro_csv(content: str, batch_id: str) -> tuple[list[Transaction], list[str]]:
    """Parse a DeGiro CSV/Account Statement export and return transactions + warnings."""
    warnings = []
    transactions = []

    delimiter = _detect_delimiter(content)
    reader = csv.DictReader(io.StringIO(content), delimiter=delimiter)

    if not reader.fieldnames:
        return [], ["Could not parse CSV headers"]

    # Normalize headers (strip whitespace and BOM)
    clean_fields = [h.strip().lstrip("\ufeff") for h in reader.fieldnames]

    # Detect format: Account Statement vs Transaction export
    is_account_statement = any(
        h.lower() in ("omschrijving", "description", "mutatie", "saldo", "valutadatum")
        for h in clean_fields
    )

    if is_account_statement:
        return _parse_account_statement(reader, clean_fields, batch_id, warnings)
    else:
        return _parse_transaction_export(reader, clean_fields, batch_id, warnings)


def _find_header(clean_fields: list[str], *candidates: str) -> str | None:
    """Find the original header name matching any candidate (case-insensitive)."""
    for field in clean_fields:
        for candidate in candidates:
            if candidate.lower() in field.lower():
                return field
    return None


def _parse_account_statement(
    reader: csv.DictReader,
    clean_fields: list[str],
    batch_id: str,
    warnings: list[str],
) -> tuple[list[Transaction], list[str]]:
    """Parse DeGiro Account Statement (Rekeningoverzicht) format."""
    transactions = []

    # Map the actual column headers
    # The account statement has columns like:
    # Datum | Tijd | Valutadatum | Product | ISIN | Omschrijving | FX | Mutatie | | Saldo | | Order Id
    # Where Mutatie and Saldo each span 2 columns (currency + amount)

    # Read all rows and group by Order Id
    trade_rows: dict[str, list[dict]] = {}
    all_rows = []

    for row in reader:
        all_rows.append(row)

    # Get column headers from the DictReader (may include None for unnamed columns)
    fieldnames = reader.fieldnames or []

    for i, row in enumerate(all_rows):
        try:
            # Extract values by position since headers can be messy with merged columns
            values = list(row.values())

            # Try to find fields by header name first
            datum = _get_field(row, fieldnames, "Datum", "Date") or ""
            tijd = _get_field(row, fieldnames, "Tijd", "Time") or ""
            product = _get_field(row, fieldnames, "Product") or ""
            isin = _get_field(row, fieldnames, "ISIN") or ""
            description = _get_field(row, fieldnames, "Omschrijving", "Description") or ""
            order_id = _get_field(row, fieldnames, "Order Id", "Order ID", "OrderId") or ""

            # Parse the Mutatie (change) amount - find currency+amount pair
            mutatie_amount = _find_amount_in_row(row, fieldnames, "Mutatie")
            mutatie_currency = _find_currency_in_row(row, fieldnames, "Mutatie")

            if not datum:
                continue

            # Only process actual buy/sell transactions
            trade_info = _parse_trade_description(description)
            if trade_info is None:
                continue

            quantity, price = trade_info
            total = quantity * price

            # Convert date format DD-MM-YYYY → YYYY-MM-DD
            date_str = datum.strip()
            if date_str and "-" in date_str:
                parts = date_str.split("-")
                if len(parts) == 3 and len(parts[0]) <= 2:
                    date_str = f"{parts[2]}-{parts[1]}-{parts[0]}"

            # Determine currency from the trade description or Mutatie
            currency = mutatie_currency or "EUR"
            # Extract currency from description if present
            desc_match = re.search(r"(EUR|USD|GBP|CHF)\s*$", description.strip())
            if desc_match:
                currency = desc_match.group(1)

            transactions.append(Transaction(
                date=date_str,
                time=tijd.strip() if tijd else None,
                product_name=product.strip(),
                isin=isin.strip() or None,
                exchange=None,
                quantity=quantity,  # positive for buy, negative for sell
                price=price,
                currency=currency,
                transaction_costs=0,
                total=quantity * price,  # negative total for sells
                import_batch_id=batch_id,
            ))

        except Exception as e:
            warnings.append(f"Row {i+2}: {str(e)}")

    # Try to match transaction costs from rows with same Order Id
    _enrich_transaction_costs(transactions, all_rows, fieldnames, batch_id)

    if not transactions:
        warnings.append(
            "No buy/sell transactions found. Make sure your export contains "
            "trade rows (e.g., 'Koop 2 @ 206,695 USD')"
        )

    return transactions, warnings


def _get_field(row: dict, fieldnames: list, *candidates: str) -> str | None:
    """Get a field value from a row, trying multiple header name candidates."""
    for key in row:
        if key is None:
            continue
        key_clean = key.strip().lstrip("\ufeff")
        for candidate in candidates:
            if candidate.lower() == key_clean.lower():
                return row[key]
    return None


def _find_amount_in_row(row: dict, fieldnames: list, after_header: str) -> float:
    """Find numeric amount value that follows a specific header region."""
    values = list(row.values())
    keys = list(row.keys())

    # Find the index of the header
    target_idx = None
    for i, key in enumerate(keys):
        if key and after_header.lower() in str(key).lower():
            target_idx = i
            break

    if target_idx is not None:
        # Look at the next few values for a number
        for j in range(target_idx, min(target_idx + 3, len(values))):
            val = values[j]
            if val and isinstance(val, str):
                try:
                    return _parse_number(val)
                except (ValueError, TypeError):
                    continue
    return 0.0


def _find_currency_in_row(row: dict, fieldnames: list, after_header: str) -> str:
    """Find currency code near a specific header region."""
    values = list(row.values())
    keys = list(row.keys())

    target_idx = None
    for i, key in enumerate(keys):
        if key and after_header.lower() in str(key).lower():
            target_idx = i
            break

    if target_idx is not None:
        for j in range(target_idx, min(target_idx + 3, len(values))):
            val = values[j]
            if val and isinstance(val, str) and val.strip() in ("EUR", "USD", "GBP", "CHF", "JPY"):
                return val.strip()
    return "EUR"


def _enrich_transaction_costs(
    transactions: list[Transaction],
    all_rows: list[dict],
    fieldnames: list,
    batch_id: str,
):
    """Match transaction cost rows to their parent transactions by Order Id."""
    # Build a map of order_id → cost amount
    costs_by_order: dict[str, float] = {}
    order_to_isin: dict[str, str] = {}

    for row in all_rows:
        description = _get_field(row, fieldnames, "Omschrijving", "Description") or ""
        order_id = _get_field(row, fieldnames, "Order Id", "Order ID", "OrderId") or ""
        isin = _get_field(row, fieldnames, "ISIN") or ""

        if not order_id:
            continue

        if isin:
            order_to_isin[order_id] = isin.strip()

        # Check if this is a cost row
        if "transactiekosten" in description.lower() or "transaction" in description.lower():
            amount = _find_amount_in_row(row, fieldnames, "Mutatie")
            if amount:
                costs_by_order[order_id] = abs(amount)

    # Match costs to transactions (by ISIN and approximate date)
    # Since we can't easily match by order_id to our Transaction objects,
    # we sum all costs for the same ISIN on the same date
    costs_by_isin_date: dict[tuple[str, str], float] = {}
    for order_id, cost in costs_by_order.items():
        isin = order_to_isin.get(order_id)
        if isin:
            # Find the date for this order
            for row in all_rows:
                row_order = _get_field(row, fieldnames, "Order Id", "Order ID", "OrderId") or ""
                if row_order == order_id:
                    datum = _get_field(row, fieldnames, "Datum", "Date") or ""
                    if datum:
                        key = (isin, datum.strip())
                        costs_by_isin_date[key] = costs_by_isin_date.get(key, 0) + cost
                    break

    # Apply costs to transactions
    for t in transactions:
        if t.isin:
            # Convert date back to DD-MM-YYYY for matching
            date_parts = t.date.split("-")
            if len(date_parts) == 3 and len(date_parts[0]) == 4:
                match_date = f"{date_parts[2]}-{date_parts[1]}-{date_parts[0]}"
            else:
                match_date = t.date
            key = (t.isin, match_date)
            if key in costs_by_isin_date:
                t.transaction_costs = costs_by_isin_date[key]


def _parse_transaction_export(
    reader: csv.DictReader,
    clean_fields: list[str],
    batch_id: str,
    warnings: list[str],
) -> tuple[list[Transaction], list[str]]:
    """Parse DeGiro Transaction export format (the original semicolon-delimited format)."""
    transactions = []

    # Map headers
    field_map = {}
    header_patterns = {
        "Datum": "date", "Date": "date",
        "Tijd": "time", "Time": "time",
        "Product": "product_name",
        "ISIN": "isin",
        "Beurs": "exchange", "Reference Exchange": "exchange", "Exchange": "exchange",
        "Aantal": "quantity", "Quantity": "quantity",
        "Koers": "price", "Price": "price",
        "Valuta": "currency", "Currency": "currency",
        "Transactiekosten": "transaction_costs", "Transaction Costs": "transaction_costs",
        "Totaal": "total", "Total": "total",
    }

    for header in (reader.fieldnames or []):
        header_clean = header.strip()
        for pattern, field in header_patterns.items():
            if pattern.lower() in header_clean.lower():
                field_map[header] = field
                break

    for i, row in enumerate(reader):
        try:
            mapped = {}
            for orig_header, value in row.items():
                if orig_header in field_map:
                    mapped[field_map[orig_header]] = value

            if "product_name" not in mapped or "quantity" not in mapped:
                warnings.append(f"Row {i+2}: Missing required fields, skipped")
                continue

            quantity = _parse_number(mapped.get("quantity", "0"))
            price = _parse_number(mapped.get("price", "0"))
            total = _parse_number(mapped.get("total", "0"))
            costs = _parse_number(mapped.get("transaction_costs", "0"))

            if quantity == 0:
                continue

            date_str = mapped.get("date", "")
            if date_str and "-" in date_str:
                parts = date_str.split("-")
                if len(parts) == 3 and len(parts[0]) <= 2:
                    date_str = f"{parts[2]}-{parts[1]}-{parts[0]}"

            transactions.append(Transaction(
                date=date_str,
                time=mapped.get("time"),
                product_name=mapped.get("product_name", "").strip(),
                isin=mapped.get("isin", "").strip() or None,
                exchange=mapped.get("exchange", "").strip() or None,
                quantity=quantity,
                price=price,
                currency=mapped.get("currency", "EUR").strip(),
                transaction_costs=costs,
                total=total,
                import_batch_id=batch_id,
            ))
        except Exception as e:
            warnings.append(f"Row {i+2}: {str(e)}")

    return transactions, warnings
