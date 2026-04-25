from pydantic import BaseModel
from typing import List, Dict

class QITORunRequest(BaseModel):
    population_size: int = 100
    generations: int = 50
    tunneling_probability: float = 0.15
    learning_rate: float = 0.05
    trust_threshold: float = 0.85

class TrustScoreNode(BaseModel):
    node_id: str
    trust_score: float
    classification: str

class QITORunResponse(BaseModel):
    optimized_weights: Dict[str, float]
    run_id: str
    nodes: List[TrustScoreNode]

class TrustScoreResponse(BaseModel):
    run_id: str
    node_id: str
    trust_score: float
    classification: str
    weights_used: Dict[str, float]

    class Config:
        orm_mode = True
