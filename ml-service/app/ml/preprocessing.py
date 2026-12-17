"""
Stage 2: Data Cleaning & Preprocessing.

1. Parses dates and numeric types safely.
2. Excludes Cancelled orders (mirroring KotTicket.status == 'Cancelled').
3. Aggregates order-level rows to daily (order_date, food_item_id) demand,
   filling missing item-days with 0 so time-series lags stay aligned.
"""

from __future__ import annotations

import pandas as pd


def clean_raw_orders(df: pd.DataFrame) -> pd.DataFrame:
    """Clean raw order-item rows and remove cancelled/invalid records."""
    cleaned = df.copy()
    cleaned["order_date"] = pd.to_datetime(cleaned["order_date"], errors="coerce")
    cleaned = cleaned.dropna(subset=["order_date", "food_item_id", "food_item_name"])

    cleaned["food_item_id"] = cleaned["food_item_id"].astype(str).str.strip()
    cleaned["food_item_name"] = cleaned["food_item_name"].astype(str).str.strip()
    cleaned["category"] = cleaned["category"].fillna("Main Course").astype(str).str.strip()

    cleaned["quantity_sold"] = pd.to_numeric(cleaned["quantity_sold"], errors="coerce").fillna(0)
    cleaned["selling_price"] = pd.to_numeric(cleaned["selling_price"], errors="coerce").fillna(0.0)

    # Exclude cancelled orders & non-positive quantities
    status_norm = cleaned["order_status"].astype(str).str.strip().str.lower()
    cleaned = cleaned[(status_norm != "cancelled") & (cleaned["quantity_sold"] > 0)].copy()

    cleaned["revenue"] = cleaned["quantity_sold"] * cleaned["selling_price"]
    return cleaned


def aggregate_daily_demand(cleaned_df: pd.DataFrame) -> pd.DataFrame:
    """
    Aggregate cleaned order rows into a complete daily panel:
    one row per (order_date, food_item_id) across the full date range.
    """
    if cleaned_df.empty:
        raise ValueError("Cannot aggregate an empty cleaned dataset.")

    item_meta = (
        cleaned_df.sort_values("order_date")
        .groupby("food_item_id", as_index=False)
        .last()[["food_item_id", "food_item_name", "category", "selling_price"]]
    )

    daily = (
        cleaned_df.groupby(["order_date", "food_item_id"], as_index=False)
        .agg(quantity_sold=("quantity_sold", "sum"), revenue=("revenue", "sum"))
    )

    all_dates = pd.date_range(
        start=cleaned_df["order_date"].min(),
        end=cleaned_df["order_date"].max(),
        freq="D",
    )
    all_items = item_meta["food_item_id"].unique()

    full_index = pd.MultiIndex.from_product(
        [all_dates, all_items], names=["order_date", "food_item_id"]
    )
    panel = (
        daily.set_index(["order_date", "food_item_id"])
        .reindex(full_index, fill_value=0)
        .reset_index()
    )

    panel = panel.merge(item_meta, on="food_item_id", how="left")
    panel["day_of_week"] = panel["order_date"].dt.dayofweek
    panel["is_weekend"] = (panel["day_of_week"] >= 5).astype(int)
    panel = panel.sort_values(["food_item_id", "order_date"]).reset_index(drop=True)
    return panel
