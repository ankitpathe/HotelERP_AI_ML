"""
Stage 3: Exploratory Data Analysis (EDA).
"""

from __future__ import annotations

import pandas as pd


def compute_eda_summary(raw_df: pd.DataFrame, cleaned_df: pd.DataFrame, daily_df: pd.DataFrame) -> dict:
    """Compute structured EDA insights for learning and dashboard display."""
    total_raw_rows = int(len(raw_df))
    cancelled_rows = int((raw_df["order_status"].astype(str).str.lower() == "cancelled").sum())
    total_valid_rows = int(len(cleaned_df))
    total_units_sold = int(cleaned_df["quantity_sold"].sum())
    total_revenue = round(float(cleaned_df["revenue"].sum()), 2)

    date_min = daily_df["order_date"].min().strftime("%Y-%m-%d")
    date_max = daily_df["order_date"].max().strftime("%Y-%m-%d")
    num_days = int(daily_df["order_date"].nunique())
    num_items = int(daily_df["food_item_id"].nunique())

    top_items_df = (
        cleaned_df.groupby(["food_item_id", "food_item_name", "category"], as_index=False)
        .agg(
            total_qty=("quantity_sold", "sum"),
            total_revenue=("revenue", "sum"),
        )
        .sort_values("total_qty", ascending=False)
    )
    top_items = [
        {
            "food_item_id": row["food_item_id"],
            "food_item_name": row["food_item_name"],
            "category": row["category"],
            "total_qty": int(row["total_qty"]),
            "avg_daily_qty": round(float(row["total_qty"]) / max(num_days, 1), 2),
            "total_revenue": round(float(row["total_revenue"]), 2),
        }
        for _, row in top_items_df.iterrows()
    ]

    category_df = (
        cleaned_df.groupby("category", as_index=False)
        .agg(total_qty=("quantity_sold", "sum"), total_revenue=("revenue", "sum"))
        .sort_values("total_qty", ascending=False)
    )
    category_breakdown = [
        {
            "category": row["category"],
            "total_qty": int(row["total_qty"]),
            "total_revenue": round(float(row["total_revenue"]), 2),
        }
        for _, row in category_df.iterrows()
    ]

    weekday_avg = round(float(daily_df[daily_df["is_weekend"] == 0]["quantity_sold"].mean()), 2)
    weekend_avg = round(float(daily_df[daily_df["is_weekend"] == 1]["quantity_sold"].mean()), 2)

    meal_period_breakdown = []
    if "meal_period" in cleaned_df.columns:
        mp_df = (
            cleaned_df.groupby("meal_period", as_index=False)
            .agg(total_qty=("quantity_sold", "sum"))
            .sort_values("total_qty", ascending=False)
        )
        meal_period_breakdown = [
            {"meal_period": row["meal_period"], "total_qty": int(row["total_qty"])}
            for _, row in mp_df.iterrows()
        ]

    return {
        "data_source": "DEMO_SYNTHETIC",
        "date_range": {"start": date_min, "end": date_max, "num_days": num_days},
        "counts": {
            "raw_rows": total_raw_rows,
            "cancelled_rows_excluded": cancelled_rows,
            "valid_rows": total_valid_rows,
            "unique_items": num_items,
            "total_units_sold": total_units_sold,
            "total_revenue": total_revenue,
        },
        "weekend_vs_weekday": {
            "weekday_avg_per_item_day": weekday_avg,
            "weekend_avg_per_item_day": weekend_avg,
            "weekend_lift_pct": round(((weekend_avg - weekday_avg) / max(weekday_avg, 0.01)) * 100, 1),
        },
        "top_items": top_items,
        "category_breakdown": category_breakdown,
        "meal_period_breakdown": meal_period_breakdown,
    }
