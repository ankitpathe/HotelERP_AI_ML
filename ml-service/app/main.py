from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as ml_router
from app.core.config import settings

app = FastAPI(
    title="HotelERP Restaurant Demand ML Service",
    version="1.0.0",
    description="Demo ML microservice for Restaurant Food Demand Prediction",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {
        "success": True,
        "service": "hotelerp-ml-service",
        "env": settings.env,
        "model_ready": settings.model_path.exists(),
    }


app.include_router(ml_router)
