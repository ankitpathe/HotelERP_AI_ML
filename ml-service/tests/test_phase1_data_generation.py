from datetime import date
from pathlib import Path
import pandas as pd
import pytest

from app.ml.data_generator import (
    ERP_MENU_CATALOG,
    generate_synthetic_sales,
    validate_synthetic_dataset,
)
from app.ml.loader import load_sales_dataset


def test_reproducible_generation_with_same_seed(tmp_path: Path):
    path_a = tmp_path / "sales_a.csv"
    path_b = tmp_path / "sales_b.csv"

    df_a = generate_synthetic_sales(path_a, num_days=60, end_date=date(2026, 12, 1), seed=42)
    df_b = generate_synthetic_sales(path_b, num_days=60, end_date=date(2026, 12, 1), seed=42)

    pd.testing.assert_frame_equal(df_a, df_b)


def test_all_11_erp_menu_items_and_schema_fields(tmp_path: Path):
    out_path = tmp_path / "sales.csv"
    df = generate_synthetic_sales(out_path, num_days=60, end_date=date(2026, 12, 1), seed=42)

    summary = validate_synthetic_dataset(df)
    assert summary["unique_items"] == 11
    assert summary["dataset_label"] == "SYNTHETIC DEMO DATA"

    expected_codes = {item["code"] for item in ERP_MENU_CATALOG}
    assert set(df["food_item_id"].astype(str).unique()) == expected_codes

    required_erp_columns = {
        "order_no",
        "order_date",
        "order_time",
        "meal_period",
        "order_type",
        "order_status",
        "food_item_id",
        "food_item_name",
        "category",
        "is_veg",
        "has_portions",
        "half_rate",
        "station",
        "tax_rate",
        "quantity_sold",
        "selling_price",
        "revenue",
        "is_synthetic",
        "data_source",
        "dataset_label",
    }
    assert required_erp_columns.issubset(set(df.columns))


def test_synthetic_demo_labeling_never_empty(tmp_path: Path):
    out_path = tmp_path / "sales.csv"
    df = generate_synthetic_sales(out_path, num_days=30, end_date=date(2026, 12, 1), seed=99)

    assert (df["is_synthetic"] == True).all()
    assert (df["data_source"] == "DEMO_SYNTHETIC").all()
    assert (df["dataset_label"] == "SYNTHETIC DEMO DATA").all()
    assert df["order_no"].str.startswith("DEMO-ORD-").all()


def test_realistic_weekday_weekend_and_meal_period_patterns(tmp_path: Path):
    out_path = tmp_path / "sales.csv"
    df = generate_synthetic_sales(out_path, num_days=120, end_date=date(2026, 12, 1), seed=42)

    settled = df[df["order_status"] == "Settled"]

    # Weekend average daily quantity should exceed weekday average daily quantity
    daily_totals = settled.groupby(["order_date", "is_weekend"], as_index=False)["quantity_sold"].sum()
    weekday_avg = daily_totals[daily_totals["is_weekend"] == 0]["quantity_sold"].mean()
    weekend_avg = daily_totals[daily_totals["is_weekend"] == 1]["quantity_sold"].mean()
    assert weekend_avg > weekday_avg

    # Breakfast item (001 Masala Dosa) should sell predominantly at Breakfast
    dosa = settled[settled["food_item_id"] == "001"].groupby("meal_period")["quantity_sold"].sum()
    assert dosa.get("Breakfast", 0) > dosa.get("Dinner", 0)

    # Main Course item (101 Paneer Butter Masala) should sell predominantly at Lunch/Dinner
    pbm = settled[settled["food_item_id"] == "101"].groupby("meal_period")["quantity_sold"].sum()
    assert pbm.get("Dinner", 0) > pbm.get("Breakfast", 0)


def test_validation_rejects_corrupted_dataset(tmp_path: Path):
    out_path = tmp_path / "sales.csv"
    df = generate_synthetic_sales(out_path, num_days=30, end_date=date(2026, 12, 1), seed=42)

    bad_df = df.copy()
    bad_df["data_source"] = "PRODUCTION"
    with pytest.raises(ValueError, match="DEMO_SYNTHETIC"):
        validate_synthetic_dataset(bad_df)

    # Loader should also reject missing required columns
    incomplete_path = tmp_path / "incomplete.csv"
    df.drop(columns=["order_status"]).to_csv(incomplete_path, index=False)
    with pytest.raises(ValueError, match="missing required columns"):
        load_sales_dataset(incomplete_path, auto_generate=False)
