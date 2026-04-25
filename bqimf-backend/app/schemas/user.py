from pydantic import BaseModel
from typing import Optional

class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    car_make: Optional[str] = None
    car_model: Optional[str] = None
    car_year: Optional[int] = None
    license_plate: Optional[str] = None
    total_distance_km: Optional[float] = None
    node_id: Optional[str] = None

class UserProfile(BaseModel):
    id: int
    email: str
    full_name: Optional[str]
    car_make: Optional[str]
    car_model: Optional[str]
    car_year: Optional[int]
    license_plate: Optional[str]
    total_distance_km: float
    is_admin: bool
    node_id: Optional[str]


    class Config:
        from_attributes = True
