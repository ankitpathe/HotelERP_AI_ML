"""
Stage 1: Dataset Loading using Pandas.
"""

from __future__ import annotations

from pathlib import Path
import pandas as pd
from app.ml.data_generator import generate_synthetic_sales

REQUIRED_COLUMNS = {
    "order_date",
    "food_item_id",
    "food_item_name",
    "category",
    "quantity_sold",
    "selling_price",
    "order_status",
}


def load_sales_dataset(data_path: Path, auto_generate: bool = True) -> pd.DataFrame:
    """
    Load the restaurant sales CSV into a Pandas DataFrame.
    If the demo CSV does not exist yet and `auto_generate` is True,
    generate the synthetic demo dataset first.
    """
    if not data_path.exists():
        if not auto_generate:
            raise FileNotFoundError(f"Dataset not found at {data_path}")
        generate_synthetic_sales(data_path)

    df = pd.read_csv(data_path, dtype={"food_item_id": str})
    missing = REQUIRED_COLUMNS - set(df.columns)
    if missing:
        raise ValueError(f"Dataset missing required columns: {sorted(missing)}")

    return df
