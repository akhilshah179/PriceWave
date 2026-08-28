"""
Migration script: adds new columns & tables for the Account & Orders upgrade.
Safe to run multiple times — uses IF NOT EXISTS / try-except for columns.
"""
import asyncio
import os
import sys

sys.path.append(os.getcwd())

from backend.database import engine, Base
from backend.models import db_models

COLUMN_MIGRATIONS = [
    # (table, column, type_sql, default)
    ("users", "name", "VARCHAR", None),
    ("orders", "status", "VARCHAR", "'processing'"),
    ("orders", "delivery_address", "VARCHAR", None),
    ("orders", "order_number", "VARCHAR", None),
    ("orders", "seller_id", "INTEGER", None),
    ("orders", "delivery_charges", "FLOAT", "0.0"),
    ("orders", "order_status", "VARCHAR", "'PLACED'"),
    ("orders", "payment_status", "VARCHAR", "'PENDING'"),
    ("orders", "updated_at", "DATETIME", None),
    ("order_items", "variant_id", "INTEGER", None),
    ("order_items", "seller_id", "INTEGER", None),
    ("products", "subcategory", "VARCHAR", None),
    ("products", "brand", "VARCHAR", None),
    ("products", "product_type", "VARCHAR", None),
    ("products", "images", "TEXT", None),
    ("products", "specifications", "TEXT", None),
    ("products", "available_stock", "INTEGER", "100"),
    ("products", "reserved_stock", "INTEGER", "0"),
    ("products", "sold_stock", "INTEGER", "0"),
    ("products", "returned_stock", "INTEGER", "0"),
    ("products", "rating", "FLOAT", "4.5"),
    ("products", "review_count", "INTEGER", "12"),
    ("products", "seller_id", "INTEGER", None),
    ("products", "status", "VARCHAR", "'approved'"),
    ("products", "updated_at", "DATETIME", None),
    ("addresses", "address_line_2", "VARCHAR", None),
    ("addresses", "country", "VARCHAR", "'United States'"),
    ("addresses", "address_type", "VARCHAR", "'Home'"),
    ("cart_items", "variant_id", "INTEGER", None),
]

async def main():
    async with engine.begin() as conn:
        # 1. Add missing columns to existing tables
        for table, col, col_type, default in COLUMN_MIGRATIONS:
            default_clause = f" DEFAULT {default}" if default else ""
            sql = f"ALTER TABLE {table} ADD COLUMN {col} {col_type}{default_clause}"
            try:
                await conn.execute(__import__('sqlalchemy').text(sql))
                print(f"  Added column {table}.{col}")
            except Exception as e:
                if "duplicate column" in str(e).lower() or "already exists" in str(e).lower():
                    print(f"  Column {table}.{col} already exists — skipping")
                else:
                    print(f"  Column {table}.{col} — {e}")

        # 2. Create any new tables
        await conn.run_sync(Base.metadata.create_all)
        print("  New tables created (if any)")

    print("Migration complete.")


if __name__ == "__main__":
    asyncio.run(main())

