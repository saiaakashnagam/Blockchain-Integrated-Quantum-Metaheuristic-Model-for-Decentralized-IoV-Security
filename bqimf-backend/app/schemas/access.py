from pydantic import BaseModel
from typing import Optional

class AccessCheckRequest(BaseModel):
    requester_id: str
    resource_id: str
    sensitivity: str
    consent_status: str

class AccessCheckResponse(BaseModel):
    decision: str
    reason: str
    trust_score: float
    agreement_id: Optional[str]
    blockchain_ref: Optional[int]
