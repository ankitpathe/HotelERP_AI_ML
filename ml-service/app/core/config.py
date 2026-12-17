import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")


class Settings:
    """Environment-driven configuration for the Restaurant Demand ML Service."""

    def __init__(self) -> None:
        self.port: int = int(os.getenv("ML_PORT", "8001"))
        self.env: str = os.getenv("ML_ENV", "development")
        self.api_key: str = os.getenv(
            "ML_SERVICE_API_KEY",
            "pench-ml-internal-dev-key-change-in-production",
        )
        self.data_path: Path = self._resolve_path(
            os.getenv("ML_DATA_PATH", "./data/synthetic_restaurant_sales.csv")
        )
        self.model_path: Path = self._resolve_path(
            os.getenv("ML_MODEL_PATH", "./artifacts/demand_rf_model.joblib")
        )
        self.metadata_path: Path = self._resolve_path(
            os.getenv("ML_METADATA_PATH", "./artifacts/model_metadata.json")
        )
        raw_origins = os.getenv("ML_ALLOWED_ORIGINS", "http://localhost:4000")
        self.allowed_origins: list[str] = [
            o.strip() for o in raw_origins.split(",") if o.strip()
        ]

    @staticmethod
    def _resolve_path(raw: str) -> Path:
        p = Path(raw)
        return p if p.is_absolute() else (BASE_DIR / p).resolve()


settings = Settings()
