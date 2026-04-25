from pydantic import BaseModel
from typing import List

class PreprocessSummaryResponse(BaseModel):
    success: bool
    missing_handled: int
    normalized_columns: List[str]
    outliers_treated: int
    rows_processed: int

class ProcessedNodeResponse(BaseModel):
    node_id: str
    pdr: float
    packet_loss: float
    latency: float
    interaction_frequency: float
    reliability_score: float
    speed: float
    behavior_score: float
    is_malicious: bool

    class Config:
        orm_mode = True
