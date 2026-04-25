from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.db import get_db
from app.models import User
from app.schemas.auth import LoginRequest, TokenResponse
from app.services.auth_service import verify_password, create_access_token, get_password_hash

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login", response_model=TokenResponse)
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Accept { email, password }, verify, return JWT access token."""
    
    # Auto-seed admin user for prototyping if not exists
    q = await db.execute(select(User).where(User.email == req.email))
    user = q.scalars().first()
    
    if not user:
        if req.email == "admin@bqimf.io":
            user = User(email="admin@bqimf.io", hashed_password=get_password_hash(req.password))
            db.add(user)
            await db.commit()
            await db.refresh(user)
        else:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
            
    if not verify_password(req.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
        
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}
