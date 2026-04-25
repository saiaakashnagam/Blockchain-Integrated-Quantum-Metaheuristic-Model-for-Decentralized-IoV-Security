from pydantic import BaseModel
from typing import List

class UploadSummaryResponse(BaseModel):
    success: bool
    message: str
    rows_inserted: int
    columns_detected: List[str]

class IoVNodeResponse(BaseModel):
    node_id: str
    node_type: str
    timestamp: str
    pdr: float
    packet_loss: float
    latency: float
    interaction_frequency: float
    reliability_score: float
    speed: float
    location: str
    behavior_score: float
    attack_type: str | None
    is_malicious: bool

    class Config:
        orm_mode = True
