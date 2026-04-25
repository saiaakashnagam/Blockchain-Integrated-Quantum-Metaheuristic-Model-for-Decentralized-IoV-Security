from pydantic import BaseModel, RootModel
from typing import List

class ModelMetric(BaseModel):
    model: str
    accuracy: float
    f1: float
    far: float
    frr: float
    latency: float

class MetricsComparisonResponse(RootModel[List[ModelMetric]]):
    pass
