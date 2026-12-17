"""
Stage 4: Feature Engineering (Leakage-Free).

All lag and rolling features are computed strictly per `food_item_id` sorted
chronologically using `.shift(1)` so only past observations up to t-1 are used
to predict demand at day t.
"""

from __future__ import annotations

import pandas as pd

FEATURE_COLUMNS = [
    "item_code_idx",
    "category_idx",
    "selling_price",
    "day_of_week",
    "is_weekend",
    "month",
    "day_of_month",
    "lag_1",
    "lag_7",
    "rolling_mean_7",
    "rolling_std_7",
]


def build_features(
    daily_df: pd.DataFrame,
    item_encoder: dict[str, int] | None = None,
    category_encoder: dict[str, int] | None = None,
) -> tuple[pd.DataFrame, dict[str, int], dict[str, int]]:
    """
    Create calendar, lag, and rolling window features without data leakage.
    Returns (featured_df, item_encoder, category_encoder).
    """
    df = daily_df.sort_values(["food_item_id", "order_date"]).copy()

    if item_encoder is None:
        unique_items = sorted(df["food_item_id"].unique())
        item_encoder = {code: idx for idx, code in enumerate(unique_items)}
    if category_encoder is None:
        unique_cats = sorted(df["category"].unique())
        category_encoder = {cat: idx for idx, cat in enumerate(unique_cats)}

    df["item_code_idx"] = df["food_item_id"].map(item_encoder).fillna(-1).astype(int)
    df["category_idx"] = df["category"].map(category_encoder).fillna(-1).astype(int)

    df["day_of_week"] = df["order_date"].dt.dayofweek
    df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)
    df["month"] = df["order_date"].dt.month
    df["day_of_month"] = df["order_date"].dt.day

    grouped = df.groupby("food_item_id")["quantity_sold"]

    # Strictly shifted by >= 1 day to prevent future data leakage
    df["lag_1"] = grouped.shift(1)
    df["lag_7"] = grouped.shift(7)
    df["rolling_mean_7"] = grouped.transform(lambda s: s.shift(1).rolling(window=7, min_periods=1).mean())
    df["rolling_std_7"] = grouped.transform(lambda s: s.shift(1).rolling(window=7, min_periods=1).std()).fillna(0.0)

    return df, item_encoder, category_encoder
