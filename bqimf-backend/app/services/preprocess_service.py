import pandas as pd
import numpy as np
import logging
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, insert, delete
from sklearn.preprocessing import MinMaxScaler
from app.models import IoVNode, ProcessedNode
from app.schemas.preprocess import PreprocessSummaryResponse

logger = logging.getLogger(__name__)

numeric_cols = ["pdr", "packet_loss", "latency", "interaction_frequency", "reliability_score", "speed", "behavior_score"]

async def run_preprocessing_pipeline(db: AsyncSession) -> PreprocessSummaryResponse:
    # 1. Fetch raw data
    query = select(IoVNode)
    result = await db.execute(query)
    nodes = result.scalars().all()
    
    if not nodes:
        return PreprocessSummaryResponse(
            success=False, missing_handled=0, normalized_columns=[], outliers_treated=0, rows_processed=0
        )
        
    df = pd.DataFrame([n.__dict__ for n in nodes])
    if '_sa_instance_state' in df.columns:
        df = df.drop(columns=['_sa_instance_state'])

    # 2. Impute missing values
    missing_handled = df[numeric_cols].isnull().sum().sum()
    for col in numeric_cols:
        median_val = df[col].median()
        if pd.isna(median_val):
            median_val = 0.0
        df[col] = df[col].fillna(median_val)
        
    # Categorical mode imputation (only needed if location/node_type missing but they are strict in our schema)
    # However we're only projecting numeric features into ProcessedNode plus is_malicious and node_id

    # 3. Detect outliers using IQR and clip
    outliers_treated = 0
    for col in numeric_cols:
        Q1 = df[col].quantile(0.25)
        Q3 = df[col].quantile(0.75)
        IQR = Q3 - Q1
        lower_bound = Q1 - 1.5 * IQR
        upper_bound = Q3 + 1.5 * IQR
        
        # Count outliers
        outliers_treated += ((df[col] < lower_bound) | (df[col] > upper_bound)).sum()
        
        # Clip
        df[col] = df[col].clip(lower=lower_bound, upper=upper_bound)
        
    # 4. Apply min-max normalization
    scaler = MinMaxScaler()
    df[numeric_cols] = scaler.fit_transform(df[numeric_cols])
    
    # 5. Prepare records for insertion
    processed_records = df[["node_id"] + numeric_cols + ["is_malicious"]].to_dict(orient="records")
    
    # Clean previous ProcessedNode data
    await db.execute(delete(ProcessedNode))
    
    # Insert new processed data
    await db.execute(insert(ProcessedNode), processed_records)
    await db.commit()
    
    return PreprocessSummaryResponse(
        success=True,
        missing_handled=int(missing_handled),
        normalized_columns=numeric_cols,
        outliers_treated=int(outliers_treated),
        rows_processed=len(df)
    )

async def get_processed_nodes(db: AsyncSession, skip: int = 0, limit: int = 100):
    query = select(ProcessedNode).offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()
