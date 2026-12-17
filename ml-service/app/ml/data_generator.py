"""
Synthetic Restaurant Sales Dataset Generator (DEMO DATA ONLY).

Generates realistic historical restaurant order line-items compatible with
HotelERP's MenuItem and PosOrder schemas:
- Uses the exact 11 DEFAULT_MENU_ITEMS from server/src/utils/seedPropertyDefaults.js
- Never touches or writes to server/prisma/dev.db
- Clearly flags records with `is_synthetic = True` and `data_source = "DEMO_SYNTHETIC"`
"""

from __future__ import annotations

from datetime import date, timedelta
from pathlib import Path
import numpy as np
import pandas as pd

# Exact 11 menu items from server/src/utils/seedPropertyDefaults.js (DEFAULT_MENU_ITEMS)
ERP_MENU_CATALOG = [
    {"code": "001", "name": "Masala Dosa", "category": "Breakfast", "is_veg": True, "has_portions": False, "half_rate": 0.0, "rate": 120.0, "tax_rate": 5.0, "station": "Main Hot Kitchen", "base_daily": 14, "meal_weights": {"Breakfast": 0.78, "Lunch": 0.12, "Dinner": 0.10}},
    {"code": "002", "name": "Idli Sambar", "category": "Breakfast", "is_veg": True, "has_portions": False, "half_rate": 0.0, "rate": 90.0, "tax_rate": 5.0, "station": "Main Hot Kitchen", "base_daily": 12, "meal_weights": {"Breakfast": 0.82, "Lunch": 0.10, "Dinner": 0.08}},
    {"code": "005", "name": "Masala Tea", "category": "Beverages", "is_veg": True, "has_portions": False, "half_rate": 0.0, "rate": 30.0, "tax_rate": 5.0, "station": "Bakery & Pantry", "base_daily": 28, "meal_weights": {"Breakfast": 0.45, "Lunch": 0.25, "Dinner": 0.30}},
    {"code": "006", "name": "Cold Coffee with Ice Cream", "category": "Beverages", "is_veg": True, "has_portions": False, "half_rate": 0.0, "rate": 140.0, "tax_rate": 5.0, "station": "Bakery & Pantry", "base_daily": 9, "meal_weights": {"Breakfast": 0.10, "Lunch": 0.45, "Dinner": 0.45}},
    {"code": "101", "name": "Paneer Butter Masala", "category": "Main Course", "is_veg": True, "has_portions": True, "half_rate": 150.0, "rate": 260.0, "tax_rate": 5.0, "station": "Main Hot Kitchen", "base_daily": 16, "meal_weights": {"Breakfast": 0.02, "Lunch": 0.43, "Dinner": 0.55}},
    {"code": "102", "name": "Dal Makhani", "category": "Main Course", "is_veg": True, "has_portions": True, "half_rate": 130.0, "rate": 220.0, "tax_rate": 5.0, "station": "Main Hot Kitchen", "base_daily": 13, "meal_weights": {"Breakfast": 0.02, "Lunch": 0.40, "Dinner": 0.58}},
    {"code": "103", "name": "Butter Chicken Grand Heritage", "category": "Main Course", "is_veg": False, "has_portions": True, "half_rate": 210.0, "rate": 340.0, "tax_rate": 5.0, "station": "Main Hot Kitchen", "base_daily": 11, "meal_weights": {"Breakfast": 0.01, "Lunch": 0.39, "Dinner": 0.60}},
    {"code": "107", "name": "Butter Garlic Naan", "category": "Breads", "is_veg": True, "has_portions": False, "half_rate": 0.0, "rate": 65.0, "tax_rate": 5.0, "station": "Tandoor & Breads", "base_daily": 26, "meal_weights": {"Breakfast": 0.02, "Lunch": 0.40, "Dinner": 0.58}},
    {"code": "201", "name": "Subz Dum Biryani Handi", "category": "Rice & Biryani", "is_veg": True, "has_portions": True, "half_rate": 150.0, "rate": 240.0, "tax_rate": 5.0, "station": "Main Hot Kitchen", "base_daily": 8, "meal_weights": {"Breakfast": 0.02, "Lunch": 0.48, "Dinner": 0.50}},
    {"code": "202", "name": "Hyderabadi Dum Biryani (Chicken)", "category": "Rice & Biryani", "is_veg": False, "has_portions": True, "half_rate": 210.0, "rate": 320.0, "tax_rate": 5.0, "station": "Main Hot Kitchen", "base_daily": 10, "meal_weights": {"Breakfast": 0.02, "Lunch": 0.45, "Dinner": 0.53}},
    {"code": "301", "name": "Gulab Jamun with Rabdi", "category": "Desserts", "is_veg": True, "has_portions": False, "half_rate": 0.0, "rate": 110.0, "tax_rate": 5.0, "station": "Bakery & Pantry", "base_daily": 9, "meal_weights": {"Breakfast": 0.05, "Lunch": 0.35, "Dinner": 0.60}},
]

MEAL_PERIOD_HOURS = {
    "Breakfast": (7, 11),
    "Lunch": (12, 16),
    "Dinner": (19, 23),
}

ORDER_TYPES = ["Dine-In", "Room Delivery", "Takeaway", "Aggregator"]
ORDER_TYPE_WEIGHTS = [0.55, 0.25, 0.12, 0.08]


def generate_synthetic_sales(
    output_path: Path,
    num_days: int = 240,
    end_date: date | None = None,
    seed: int = 42,
) -> pd.DataFrame:
    """
    Generate realistic synthetic restaurant order-item records for `num_days`
    ending at `end_date` (defaults to today) and save to CSV.
    """
    rng = np.random.default_rng(seed)
    end_dt = end_date or date.today()
    start_dt = end_dt - timedelta(days=num_days - 1)

    rows: list[dict] = []
    order_seq = 10001

    for day_idx in range(num_days):
        current_dt = start_dt + timedelta(days=day_idx)
        dow = current_dt.weekday()
        is_weekend = 1 if dow >= 5 else 0

        day_multiplier = 1.0
        if dow == 4:
            day_multiplier = 1.18
        elif dow in (5, 6):
            day_multiplier = 1.38
        elif dow == 1:
            day_multiplier = 0.90

        seasonal_wave = 1.0 + 0.10 * np.sin(2.0 * np.pi * day_idx / 30.0)
        occupancy_factor = float(np.clip(rng.normal(1.0, 0.08), 0.75, 1.30))

        for item in ERP_MENU_CATALOG:
            expected_qty = max(
                1.0,
                item["base_daily"] * day_multiplier * seasonal_wave * occupancy_factor,
            )
            total_day_qty = int(rng.poisson(expected_qty))
            if total_day_qty <= 0:
                continue

            periods = list(item["meal_weights"].keys())
            probs = list(item["meal_weights"].values())
            period_counts = rng.multinomial(total_day_qty, probs)

            for period, qty in zip(periods, period_counts):
                if qty <= 0:
                    continue

                is_cancelled = rng.random() < 0.03
                status = "Cancelled" if is_cancelled else "Settled"

                h_start, h_end = MEAL_PERIOD_HOURS[period]
                hour = int(rng.integers(h_start, h_end))
                minute = int(rng.integers(0, 60))
                order_time = f"{hour:02d}:{minute:02d}:00"
                order_type = str(rng.choice(ORDER_TYPES, p=ORDER_TYPE_WEIGHTS))

                rows.append(
                    {
                        "order_no": f"DEMO-ORD-{order_seq}",
                        "order_date": current_dt.isoformat(),
                        "order_time": order_time,
                        "meal_period": period,
                        "order_type": order_type,
                        "order_status": status,
                        "food_item_id": item["code"],
                        "food_item_name": item["name"],
                        "category": item["category"],
                        "is_veg": item["is_veg"],
                        "has_portions": item["has_portions"],
                        "half_rate": float(item["half_rate"]),
                        "station": item["station"],
                        "tax_rate": float(item["tax_rate"]),
                        "quantity_sold": int(qty),
                        "selling_price": float(item["rate"]),
                        "revenue": round(float(qty) * float(item["rate"]), 2),
                        "day_of_week": dow,
                        "day_name": current_dt.strftime("%A"),
                        "is_weekend": is_weekend,
                        "is_synthetic": True,
                        "data_source": "DEMO_SYNTHETIC",
                        "dataset_label": "SYNTHETIC DEMO DATA",
                    }
                )
                order_seq += 1

    df = pd.DataFrame(rows)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(output_path, index=False)
    return df


def validate_synthetic_dataset(df: pd.DataFrame) -> dict:
    """
    Validate generated synthetic dataset for ERP schema compatibility,
    SYNTHETIC DEMO DATA labeling, and numeric/status integrity.
    """
    expected_codes = {item["code"] for item in ERP_MENU_CATALOG}
    actual_codes = set(df["food_item_id"].astype(str).unique())

    if df.empty:
        raise ValueError("Synthetic dataset is empty.")
    if actual_codes != expected_codes:
        raise ValueError(f"Menu item mismatch. Expected {sorted(expected_codes)}, got {sorted(actual_codes)}")
    if not (df["is_synthetic"] == True).all() or not (df["data_source"] == "DEMO_SYNTHETIC").all():
        raise ValueError("All records must be labeled is_synthetic=True and data_source='DEMO_SYNTHETIC'.")
    if "dataset_label" in df.columns and not (df["dataset_label"] == "SYNTHETIC DEMO DATA").all():
        raise ValueError("All records must carry dataset_label='SYNTHETIC DEMO DATA'.")
    if (df["quantity_sold"] <= 0).any() or (df["selling_price"] < 0).any() or (df["revenue"] < 0).any():
        raise ValueError("Found non-positive quantity_sold or negative price/revenue.")
    if not set(df["order_status"].unique()).issubset({"Settled", "Cancelled"}):
        raise ValueError("Unexpected order_status values.")
    if not set(df["order_type"].unique()).issubset(set(ORDER_TYPES)):
        raise ValueError("Unexpected order_type values.")

    return {
        "row_count": int(len(df)),
        "unique_items": int(df["food_item_id"].nunique()),
        "date_min": str(df["order_date"].min()),
        "date_max": str(df["order_date"].max()),
        "dataset_label": "SYNTHETIC DEMO DATA",
    }


if __name__ == "__main__":
    default_out = Path(__file__).resolve().parents[2] / "data" / "synthetic_restaurant_sales.csv"
    generated = generate_synthetic_sales(default_out, num_days=240, end_date=date(2026, 12, 1), seed=42)
    summary = validate_synthetic_dataset(generated)
    print(f"Generated SYNTHETIC DEMO DATA at {default_out}: {summary}")
