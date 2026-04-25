from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from app.database.db import get_db
from app.schemas.privacy import PrivacyCreateRequest, PrivacyAgreementResponse
from app.services import privacy_service

router = APIRouter(prefix="/privacy", tags=["Privacy Agreement Negotiator"])

@router.post("/create-agreement", response_model=PrivacyAgreementResponse)
async def create_agreement(request: PrivacyCreateRequest, db: AsyncSession = Depends(get_db)):
    """Compute agreement, persist, and return full agreement object."""
    return await privacy_service.create_privacy_agreement(request, db)

@router.get("/agreements", response_model=List[PrivacyAgreementResponse])
async def get_agreements(requester_id: Optional[str] = None, skip: int = 0, limit: int = 100, db: AsyncSession = Depends(get_db)):
    """Return all agreements, filterable by requester_id."""
    return await privacy_service.get_privacy_agreements(db, requester_id=requester_id, skip=skip, limit=limit)
