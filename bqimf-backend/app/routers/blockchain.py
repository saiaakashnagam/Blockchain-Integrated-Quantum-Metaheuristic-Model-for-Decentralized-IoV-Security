from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from app.database.db import get_db
from app.schemas.blockchain import BlockResponse, ChainVerifyResponse
from app.services import blockchain_service

router = APIRouter(prefix="/blockchain", tags=["Blockchain Enforcement Layer"])

@router.get("/logs", response_model=List[BlockResponse])
async def get_blockchain_logs(node_id: Optional[str] = None, event_type: Optional[str] = None, skip: int = 0, limit: int = 100, db: AsyncSession = Depends(get_db)):
    """Return paginated blocks."""
    return await blockchain_service.get_logs(db, skip=skip, limit=limit, node_id=node_id, event_type=event_type)

@router.post("/verify", response_model=ChainVerifyResponse)
async def verify_blockchain(db: AsyncSession = Depends(get_db)):
    """Re-verify entire chain by comparing hashes."""
    return await blockchain_service.verify_chain(db)
