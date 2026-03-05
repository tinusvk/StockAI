from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from models.analysis import AnalysisRequest
from services.ai_analysis import run_analysis

router = APIRouter(prefix="/api/analysis", tags=["analysis"])

ANALYSIS_TYPES = [
    "portfolio-summary",
    "market-events",
    "risk-assessment",
    "rebalancing",
    "deep-research",
]


@router.post("/{analysis_type}")
async def stream_analysis(analysis_type: str, request: AnalysisRequest = AnalysisRequest()):
    if analysis_type not in ANALYSIS_TYPES:
        raise HTTPException(400, f"Unknown analysis type: {analysis_type}")

    return StreamingResponse(
        run_analysis(analysis_type, request.force_refresh),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
