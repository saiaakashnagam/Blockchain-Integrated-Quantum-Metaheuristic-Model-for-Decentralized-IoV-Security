from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.database.db import get_db
from app.schemas.metrics import ModelMetric
from app.services import metrics_service

router = APIRouter(prefix="/metrics", tags=["Metrics & Comparison Engine"])

@router.get("/comparison", response_model=List[ModelMetric])
async def get_comparison(db: AsyncSession = Depends(get_db)):
    """Return structured JSON array of all seven methods with their metrics."""
    return await metrics_service.generate_metrics_comparison(db)

@router.get("/dashboard", response_model=ModelMetric)
async def get_dashboard(db: AsyncSession = Depends(get_db)):
    """Return metrics for the most recent QITO run."""
    return await metrics_service.get_dashboard_metrics(db)
