from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.db import get_db
from app.services import export_service

router = APIRouter(prefix="/export", tags=["Export Services"])

@router.get("/trust-report")
async def trust_csv(db: AsyncSession = Depends(get_db)):
    return await export_service.export_trust_report(db)

@router.get("/evaluation-report")
async def eval_csv(db: AsyncSession = Depends(get_db)):
    return await export_service.export_evaluation_report(db)

@router.get("/audit-report")
async def audit_csv(db: AsyncSession = Depends(get_db)):
    return await export_service.export_audit_report(db)

@router.get("/pdf-summary")
async def pdf_summary(db: AsyncSession = Depends(get_db)):
    return await export_service.generate_pdf_summary(db)
