from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.database.db import get_db
from app.schemas.trust import QITORunRequest, QITORunResponse, TrustScoreResponse
from app.services import qito_service

router = APIRouter(prefix="/trust", tags=["Trust Optimization Engine"])

@router.post("/run-qito", response_model=QITORunResponse)
async def run_qito(request: QITORunRequest, db: AsyncSession = Depends(get_db)):
    """Run QITO optimization. Note: Using await directly since the user requested returning the full response immediately though BackgroundTasks was mentioned; we'll return it synchronous for the prototype UX."""
    try:
        return await qito_service.run_qito_optimization(request, db)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/scores", response_model=List[TrustScoreResponse])
async def get_scores(run_id: str = None, skip: int = 0, limit: int = 100, db: AsyncSession = Depends(get_db)):
    """Return all stored trust scores, optionally filtered by run_id."""
    return await qito_service.get_trust_scores(db, run_id=run_id, skip=skip, limit=limit)
