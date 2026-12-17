"""
Stages 5-9:
5. Chronological Train/Test Split (no random shuffling!)
6. Baseline Demand Prediction Model (7-day rolling mean)
7. Random Forest Regression
8. Model Evaluation (MAE & RMSE vs. Baseline)
9. Save Trained Model & Metadata (.joblib + .json)
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error

from app.ml.features import FEATURE_COLUMNS, build_features
from app.ml.loader import load_sales_dataset
from app.ml.preprocessing import aggregate_daily_demand, clean_raw_orders


def chronological_split(df: pd.DataFrame, train_ratio: float = 0.8) -> tuple[pd.DataFrame, pd.DataFrame, str]:
    """
    Split a time-series DataFrame strictly by date so all training dates
    precede all test dates (prevents temporal data leakage).
    """
    unique_dates = sorted(df["order_date"].unique())
    if len(unique_dates) < 14:
        raise ValueError("Need at least 14 distinct days for chronological train/test split.")

    split_idx = max(1, min(len(unique_dates) - 1, int(len(unique_dates) * train_ratio)))
    cutoff_date = pd.Timestamp(unique_dates[split_idx])

    train_df = df[df["order_date"] < cutoff_date].copy()
    test_df = df[df["order_date"] >= cutoff_date].copy()
    return train_df, test_df, cutoff_date.strftime("%Y-%m-%d")


def evaluate_predictions(y_true: np.ndarray, y_pred: np.ndarray) -> dict[str, float]:
    """Compute MAE and RMSE rounded to 3 decimal places."""
    mae = float(mean_absolute_error(y_true, y_pred))
    rmse = float(root_mean_squared_error(y_true, y_pred))
    return {"mae": round(mae, 3), "rmse": round(rmse, 3)}


def train_and_save_model(
    data_path: Path,
    model_path: Path,
    metadata_path: Path,
    n_estimators: int = 180,
    random_state: int = 42,
) -> dict:
    """Execute the full training pipeline (Stages 1-2, 4-9) and persist artifacts."""
    raw_df = load_sales_dataset(data_path, auto_generate=True)
    cleaned_df = clean_raw_orders(raw_df)
    daily_df = aggregate_daily_demand(cleaned_df)

    featured_df, item_encoder, category_encoder = build_features(daily_df)
    # Drop initial rows where lag_7 is NaN (first 7 days per item)
    model_df = featured_df.dropna(subset=["lag_1", "lag_7", "rolling_mean_7"]).copy()

    train_df, test_df, cutoff_date = chronological_split(model_df, train_ratio=0.8)

    X_train = train_df[FEATURE_COLUMNS]
    y_train = train_df["quantity_sold"].values
    X_test = test_df[FEATURE_COLUMNS]
    y_test = test_df["quantity_sold"].values

    # Stage 6: Baseline model (7-day rolling mean from past t-7..t-1)
    baseline_preds = np.clip(test_df["rolling_mean_7"].values, 0, None)
    baseline_metrics = evaluate_predictions(y_test, baseline_preds)

    # Stage 7: Random Forest Regression
    rf_model = RandomForestRegressor(
        n_estimators=n_estimators,
        max_depth=12,
        min_samples_leaf=2,
        random_state=random_state,
        n_jobs=-1,
    )
    rf_model.fit(X_train, y_train)

    rf_preds = np.clip(rf_model.predict(X_test), 0, None)
    rf_metrics = evaluate_predictions(y_test, rf_preds)

    mae_improvement_pct = round(
        ((baseline_metrics["mae"] - rf_metrics["mae"]) / max(baseline_metrics["mae"], 0.001)) * 100,
        2,
    )

    feature_importances = [
        {"feature": feat, "importance": round(float(imp), 4)}
        for feat, imp in sorted(
            zip(FEATURE_COLUMNS, rf_model.feature_importances_),
            key=lambda x: x[1],
            reverse=True,
        )
    ]

    # Stage 9: Persist model bundle and metadata
    model_path.parent.mkdir(parents=True, exist_ok=True)
    metadata_path.parent.mkdir(parents=True, exist_ok=True)

    artifact = {
        "model": rf_model,
        "feature_columns": FEATURE_COLUMNS,
        "item_encoder": item_encoder,
        "category_encoder": category_encoder,
    }
    joblib.dump(artifact, model_path)

    metadata = {
        "model_name": "RandomForestRegressor",
        "data_source": "DEMO_SYNTHETIC",
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "dataset_rows_raw": int(len(raw_df)),
        "dataset_rows_clean": int(len(cleaned_df)),
        "daily_panel_rows": int(len(model_df)),
        "train_rows": int(len(train_df)),
        "test_rows": int(len(test_df)),
        "split_cutoff_date": cutoff_date,
        "metrics": {
            "baseline_rolling_7": baseline_metrics,
            "random_forest": rf_metrics,
            "mae_improvement_vs_baseline_pct": mae_improvement_pct,
        },
        "feature_importances": feature_importances,
    }
    metadata_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    return metadata
