from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.database.db import get_db
from app.schemas.preprocess import PreprocessSummaryResponse, ProcessedNodeResponse
from app.services import preprocess_service

router = APIRouter(prefix="/preprocess", tags=["Preprocessing Engine"])

@router.post("/run", response_model=PreprocessSummaryResponse)
async def run_preprocessing(db: AsyncSession = Depends(get_db)):
    """Execute the full pipeline on stored raw data and generate ProcessedNodes."""
    return await preprocess_service.run_preprocessing_pipeline(db)

@router.get("/results", response_model=List[ProcessedNodeResponse])
async def get_preprocessing_results(skip: int = 0, limit: int = 100, db: AsyncSession = Depends(get_db)):
    """Return paginated processed node feature vectors."""
    return await preprocess_service.get_processed_nodes(db, skip=skip, limit=limit)
