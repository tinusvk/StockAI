from pydantic import BaseModel


class AnalysisRequest(BaseModel):
    force_refresh: bool = False


class AnalysisResult(BaseModel):
    analysis_type: str
    content: str
    model_used: str
    cached: bool = False
    thinking: str | None = None
