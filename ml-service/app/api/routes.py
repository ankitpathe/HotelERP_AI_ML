"""
FastAPI ML Endpoints for Restaurant Food Demand Prediction.
Protected by internal `X-ML-Service-Key` header (called only by Node.js Express).
"""

from __future__ import annotations

import json
from fastapi import APIRouter, Depends, Header, HTTPException, Query
from pydantic import BaseModel, Field

from app.core.config import settings
from app.ml.data_generator import generate_synthetic_sales
from app.ml.eda import compute_eda_summary
from app.ml.loader import load_sales_dataset
from app.ml.predict import generate_demand_forecast
from app.ml.preprocessing import aggregate_daily_demand, clean_raw_orders
from app.ml.train import train_and_save_model


def verify_internal_key(x_ml_service_key: str | None = Header(default=None)) -> None:
    if x_ml_service_key != settings.api_key:
        raise HTTPException(status_code=401, detail="Invalid or missing X-ML-Service-Key")


router = APIRouter(prefix="/api/v1", dependencies=[Depends(verify_internal_key)])


class TrainRequest(BaseModel):
    n_estimators: int = Field(default=180, ge=20, le=500)
    regenerate_demo_data: bool = Field(default=False)
    num_days: int = Field(default=240, ge=60, le=730)


@router.get("/eda")
def get_eda_summary():
    raw_df = load_sales_dataset(settings.data_path, auto_generate=True)
    cleaned_df = clean_raw_orders(raw_df)
    daily_df = aggregate_daily_demand(cleaned_df)
    return {"success": True, "eda": compute_eda_summary(raw_df, cleaned_df, daily_df)}


@router.post("/train")
def trigger_training(body: TrainRequest | None = None):
    req = body or TrainRequest()
    if req.regenerate_demo_data:
        generate_synthetic_sales(settings.data_path, num_days=req.num_days)

    metadata = train_and_save_model(
        data_path=settings.data_path,
        model_path=settings.model_path,
        metadata_path=settings.metadata_path,
        n_estimators=req.n_estimators,
    )
    return {"success": True, "training": metadata}


@router.get("/model-info")
def get_model_info():
    if not settings.metadata_path.exists():
        metadata = train_and_save_model(
            data_path=settings.data_path,
            model_path=settings.model_path,
            metadata_path=settings.metadata_path,
        )
        return {"success": True, "model": metadata}

    metadata = json.loads(settings.metadata_path.read_text(encoding="utf-8"))
    return {"success": True, "model": metadata}


@router.get("/forecast")
def get_forecast(horizon_days: int = Query(default=7, ge=1, le=14)):
    forecast = generate_demand_forecast(
        data_path=settings.data_path,
        model_path=settings.model_path,
        metadata_path=settings.metadata_path,
        horizon_days=horizon_days,
    )
    return {"success": True, "forecast": forecast}
