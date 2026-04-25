from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.database.db import get_db
from app.schemas.dataset import UploadSummaryResponse, IoVNodeResponse
from app.services import dataset_service

router = APIRouter(prefix="/dataset", tags=["Dataset Management"])

@router.post("/upload", response_model=UploadSummaryResponse)
async def upload_dataset(file: UploadFile = File(...), db: AsyncSession = Depends(get_db)):
    """Accept multipart/form-data CSV, parse with Pandas, validate, and bulk-insert rows."""
    contents = await file.read()
    return await dataset_service.process_csv_upload(contents, db)

@router.get("/raw", response_model=List[IoVNodeResponse])
async def get_raw_dataset(skip: int = 0, limit: int = 100, db: AsyncSession = Depends(get_db)):
    """Return paginated raw node records."""
    return await dataset_service.get_raw_nodes(db, skip=skip, limit=limit)
