from pydantic import BaseModel
from typing import Dict, Any, Optional

class PrivacyCreateRequest(BaseModel):
    requester_id: str
    resource_id: str
    trust_score: float
    data_sensitivity: str  # low, medium, high, critical
    urgency: str           # normal, critical
    consent_level: str     # explicit, delegated, implicit

class PrivacyAgreementResponse(BaseModel):
    agreement_id: str
    requester_id: str
    resource_id: str
    access_level: str
    expiry_time: str
    encryption_strength: str
    conditions: Dict[str, Any]
    trust_threshold_required: float
    decision_reason: str
    created_at: str

    class Config:
        orm_mode = True
