"""
Stage 10: Future Demand Prediction (Next-Day & 7-Day Recursive Forecast).

For multi-step horizons (day +1 to +7), each predicted day's quantity is
appended to the item's history so lag_1, lag_7, and rolling_mean_7 update
chronologically without touching any future ground truth.
"""

from __future__ import annotations

from datetime import timedelta
from pathlib import Path
import joblib
import numpy as np
import pandas as pd

from app.ml.features import FEATURE_COLUMNS
from app.ml.loader import load_sales_dataset
from app.ml.preprocessing import aggregate_daily_demand, clean_raw_orders
from app.ml.train import train_and_save_model


def generate_demand_forecast(
    data_path: Path,
    model_path: Path,
    metadata_path: Path,
    horizon_days: int = 7,
) -> dict:
    """
    Generate item-level demand predictions for `horizon_days` (default 7).
    Automatically trains the model first if the artifact does not exist yet.
    """
    if not model_path.exists():
        train_and_save_model(data_path, model_path, metadata_path)

    artifact = joblib.load(model_path)
    model = artifact["model"]
    item_encoder: dict[str, int] = artifact["item_encoder"]
    category_encoder: dict[str, int] = artifact["category_encoder"]

    raw_df = load_sales_dataset(data_path, auto_generate=True)
    cleaned_df = clean_raw_orders(raw_df)
    daily_df = aggregate_daily_demand(cleaned_df)

    last_hist_date = daily_df["order_date"].max()
    item_meta = (
        daily_df.sort_values("order_date")
        .groupby("food_item_id", as_index=False)
        .last()[["food_item_id", "food_item_name", "category", "selling_price"]]
    )

    # Maintain per-item historical series for recursive lag computation
    history_by_item: dict[str, list[float]] = {
        item_id: grp.sort_values("order_date")["quantity_sold"].astype(float).tolist()
        for item_id, grp in daily_df.groupby("food_item_id")
    }

    daily_forecasts: list[dict] = []
    item_totals: dict[str, dict] = {}

    for _, meta in item_meta.iterrows():
        code = str(meta["food_item_id"])
        item_totals[code] = {
            "food_item_id": code,
            "food_item_name": str(meta["food_item_name"]),
            "category": str(meta["category"]),
            "selling_price": float(meta["selling_price"]),
            "next_day_qty": 0,
            "total_7d_qty": 0,
            "projected_7d_revenue": 0.0,
        }

    for step in range(1, horizon_days + 1):
        target_date = last_hist_date + timedelta(days=step)
        dow = target_date.weekday()
        is_weekend = 1 if dow >= 5 else 0
        month = target_date.month
        dom = target_date.day

        batch_rows = []
        batch_meta = []

        for _, meta in item_meta.iterrows():
            code = str(meta["food_item_id"])
            hist = history_by_item.get(code, [0.0])
            lag_1 = hist[-1] if len(hist) >= 1 else 0.0
            lag_7 = hist[-7] if len(hist) >= 7 else float(np.mean(hist))
            recent_7 = hist[-7:]
            rolling_mean_7 = float(np.mean(recent_7)) if recent_7 else 0.0
            rolling_std_7 = float(np.std(recent_7, ddof=1)) if len(recent_7) > 1 else 0.0

            batch_rows.append(
                {
                    "item_code_idx": item_encoder.get(code, -1),
                    "category_idx": category_encoder.get(str(meta["category"]), -1),
                    "selling_price": float(meta["selling_price"]),
                    "day_of_week": dow,
                    "is_weekend": is_weekend,
                    "month": month,
                    "day_of_month": dom,
                    "lag_1": lag_1,
                    "lag_7": lag_7,
                    "rolling_mean_7": rolling_mean_7,
                    "rolling_std_7": rolling_std_7,
                }
            )
            batch_meta.append(meta)

        X_pred = pd.DataFrame(batch_rows, columns=FEATURE_COLUMNS)
        preds = np.clip(model.predict(X_pred), 0, None)

        for meta, pred_val in zip(batch_meta, preds):
            code = str(meta["food_item_id"])
            qty_int = max(0, int(round(float(pred_val))))
            history_by_item.setdefault(code, []).append(float(qty_int))

            if step == 1:
                item_totals[code]["next_day_qty"] = qty_int
            item_totals[code]["total_7d_qty"] += qty_int
            item_totals[code]["projected_7d_revenue"] = round(
                item_totals[code]["total_7d_qty"] * float(meta["selling_price"]), 2
            )

            daily_forecasts.append(
                {
                    "forecast_date": target_date.strftime("%Y-%m-%d"),
                    "day_name": target_date.strftime("%A"),
                    "is_weekend": bool(is_weekend),
                    "food_item_id": code,
                    "food_item_name": str(meta["food_item_name"]),
                    "category": str(meta["category"]),
                    "predicted_qty": qty_int,
                    "predicted_raw": round(float(pred_val), 2),
                }
            )

    item_summary = sorted(
        item_totals.values(), key=lambda x: x["total_7d_qty"], reverse=True
    )

    return {
        "data_source": "DEMO_SYNTHETIC",
        "last_historical_date": last_hist_date.strftime("%Y-%m-%d"),
        "horizon_days": horizon_days,
        "item_summary": item_summary,
        "daily_forecasts": daily_forecasts,
    }
