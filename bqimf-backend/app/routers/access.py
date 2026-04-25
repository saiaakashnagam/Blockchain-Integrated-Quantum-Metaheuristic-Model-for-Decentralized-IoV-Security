from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.db import get_db
from app.schemas.access import AccessCheckRequest, AccessCheckResponse
from app.services import access_service

router = APIRouter(prefix="/access", tags=["Access Control Engine"])

@router.post("/check", response_model=AccessCheckResponse)
async def check_access(request: AccessCheckRequest, db: AsyncSession = Depends(get_db)):
    """Evaluate access request against privacy rules and trust scores."""
    return await access_service.evaluate_access_request(request, db)
