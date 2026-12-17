from datetime import date
from pathlib import Path

from app.ml.data_generator import generate_synthetic_sales
from app.ml.loader import load_sales_dataset
from app.ml.preprocessing import aggregate_daily_demand, clean_raw_orders
from app.ml.features import build_features
from app.ml.train import chronological_split, train_and_save_model
from app.ml.predict import generate_demand_forecast


def test_end_to_end_pipeline_no_leakage(tmp_path: Path):
    data_path = tmp_path / "demo_sales.csv"
    model_path = tmp_path / "demand_rf.joblib"
    metadata_path = tmp_path / "metadata.json"

    raw_df = generate_synthetic_sales(data_path, num_days=90, end_date=date(2026, 12, 1), seed=7)
    assert not raw_df.empty
    assert (raw_df["data_source"] == "DEMO_SYNTHETIC").all()

    loaded = load_sales_dataset(data_path, auto_generate=False)
    cleaned = clean_raw_orders(loaded)
    assert "Cancelled" not in cleaned["order_status"].values

    daily = aggregate_daily_demand(cleaned)
    featured, _, _ = build_features(daily)

    sample_item = featured[featured["food_item_id"] == "101"].sort_values("order_date")
    assert sample_item["lag_1"].iloc[1] == sample_item["quantity_sold"].iloc[0]

    model_df = featured.dropna(subset=["lag_1", "lag_7", "rolling_mean_7"]).copy()
    train_df, test_df, _ = chronological_split(model_df, train_ratio=0.8)
    assert train_df["order_date"].max() < test_df["order_date"].min()

    metadata = train_and_save_model(data_path, model_path, metadata_path, n_estimators=20)
    assert model_path.exists()
    assert metadata_path.exists()
    assert metadata["metrics"]["random_forest"]["mae"] >= 0
    assert metadata["metrics"]["random_forest"]["rmse"] >= 0

    forecast = generate_demand_forecast(data_path, model_path, metadata_path, horizon_days=7)
    assert forecast["horizon_days"] == 7
    assert len(forecast["item_summary"]) == 11
    assert len(forecast["daily_forecasts"]) == 11 * 7
