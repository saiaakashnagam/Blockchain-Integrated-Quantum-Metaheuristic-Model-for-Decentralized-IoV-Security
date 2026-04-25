from pydantic import BaseModel
from typing import Dict, Any, List, Optional

class BlockResponse(BaseModel):
    block_id: int
    previous_hash: str
    current_hash: str
    event_type: str
    node_id: str
    trust_score: float
    policy_id: Optional[str]
    timestamp: str
    verifier: str
    decision_payload: Dict[str, Any]

    class Config:
        orm_mode = True

class ChainVerifyResponse(BaseModel):
    valid: bool
    total_blocks: int
    first_invalid_block_id: Optional[int]
