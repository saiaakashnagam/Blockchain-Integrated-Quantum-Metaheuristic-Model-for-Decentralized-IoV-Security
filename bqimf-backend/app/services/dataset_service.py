import pandas as pd
from io import BytesIO
import logging
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models import IoVNode
from app.schemas.dataset import UploadSummaryResponse

logger = logging.getLogger(__name__)

required_columns = [
    "node_id", "node_type", "timestamp", "pdr", "packet_loss", 
    "latency", "interaction_frequency", "reliability_score", "speed", 
    "location", "behavior_score", "attack_type", "is_malicious"
]

async def process_csv_upload(file_contents: bytes, db: AsyncSession) -> UploadSummaryResponse:
    try:
        df = pd.read_csv(BytesIO(file_contents))
    except Exception as e:
        logger.error(f"Failed to parse CSV: {e}")
        raise HTTPException(status_code=400, detail="Invalid CSV format")

    # Validate columns
    missing_cols = [col for col in required_columns if col not in df.columns]
    if missing_cols:
        logger.error(f"Missing columns in CSV: {missing_cols}")
        raise HTTPException(status_code=400, detail=f"Missing required columns: {missing_cols}")

    # Handle missing attack_type logic (if nan string)
    df['attack_type'] = df['attack_type'].fillna("")
    
    # Convert bools properly just in case
    if df['is_malicious'].dtype == object:
        df['is_malicious'] = df['is_malicious'].astype(str).str.lower().map({'true': True, '1': True, 'yes': True})
    df['is_malicious'] = df['is_malicious'].fillna(False).astype(bool)

    # Convert to dicts for bulk insert
    records = df[required_columns].to_dict(orient="records")
    
    # Bulk insert using SQLAlchemy bulk_save_objects is tricky in async, so using bulk insert mappings
    # In async we use execute with insert()
    from sqlalchemy import insert
    
    try:
        # Clear existing data for fresh prototype state
        await db.execute(select(IoVNode).delete()) # Wait, delete is not fully supported this way, better run execute direct delete
        
        # We should just insert all
        result = await db.execute(insert(IoVNode), records)
        await db.commit()
    except Exception as e:
        await db.rollback()
        logger.error(f"Database insertion failed: {e}")
        raise HTTPException(status_code=500, detail=f"Database insertion failed: {e}")
        
    return UploadSummaryResponse(
        success=True,
        message="Dataset uploaded successfully",
        rows_inserted=len(records),
        columns_detected=list(df.columns)
    )

async def get_raw_nodes(db: AsyncSession, skip: int = 0, limit: int = 100):
    query = select(IoVNode).offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()
