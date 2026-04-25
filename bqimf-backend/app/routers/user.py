from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.db import get_db
from app.models import User, AccessLog, TrustScore
from app.schemas.user import UserProfile, UserProfileUpdate
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/user", tags=["User Profile"])

@router.get("/me", response_model=UserProfile)
async def get_profile(email: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Fetch current user profile."""
    q = await db.execute(select(User).where(User.email == email))
    user = q.scalars().first()
    
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
    return user

@router.put("/me", response_model=UserProfile)
async def update_profile(
    profile_data: UserProfileUpdate, 
    email: str = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    """Update current user profile."""
    q = await db.execute(select(User).where(User.email == email))
    user = q.scalars().first()
    
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
    # Update fields
    if profile_data.full_name is not None:
        user.full_name = profile_data.full_name
    if profile_data.car_make is not None:
        user.car_make = profile_data.car_make
    if profile_data.car_model is not None:
        user.car_model = profile_data.car_model
    if profile_data.car_year is not None:
        user.car_year = profile_data.car_year
    if profile_data.license_plate is not None:
        user.license_plate = profile_data.license_plate
    if profile_data.total_distance_km is not None:
        user.total_distance_km = profile_data.total_distance_km
    if profile_data.node_id is not None:
        user.node_id = profile_data.node_id
        
    await db.commit()
    await db.refresh(user)
    return user

@router.get("/me/logs")
async def get_user_logs(email: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Fetch access logs for the current user's node."""
    q = await db.execute(select(User).where(User.email == email))
    user = q.scalars().first()
    
    if not user or not user.node_id:
        return []
        
    logs_q = await db.execute(
        select(AccessLog)
        .where(AccessLog.requester_id == user.node_id)
        .order_by(AccessLog.timestamp.desc())
        .limit(20)
    )
    return logs_q.scalars().all()

@router.get("/me/trust")
async def get_user_trust(email: str = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Fetch current trust score for the user's node."""
    q = await db.execute(select(User).where(User.email == email))
    user = q.scalars().first()
    
    if not user or not user.node_id:
        return {"trust_score": 0.0, "classification": "Unknown"}
        
    trust_q = await db.execute(
        select(TrustScore)
        .where(TrustScore.node_id == user.node_id)
        .order_by(TrustScore.created_at.desc())
    )
    latest_trust = trust_q.scalars().first()
    
    if not latest_trust:
        return {"trust_score": 0.5, "classification": "Initial"}
        
    return {
        "trust_score": latest_trust.trust_score,
        "classification": latest_trust.classification
    }
