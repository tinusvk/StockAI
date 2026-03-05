import json
import anthropic
from typing import AsyncGenerator
from services.portfolio_analytics import get_portfolio_context
from services.cache import get_cached_analysis, cache_analysis
from database import get_db
from prompts import SYSTEM_PROMPT
from prompts.portfolio_summary import PORTFOLIO_SUMMARY_PROMPT
from prompts.market_analysis import MARKET_ANALYSIS_PROMPT
from prompts.risk_assessment import RISK_ASSESSMENT_PROMPT
from prompts.rebalancing import REBALANCING_PROMPT
from prompts.deep_research import DEEP_RESEARCH_PROMPT

PROMPT_MAP = {
    "portfolio-summary": PORTFOLIO_SUMMARY_PROMPT,
    "market-events": MARKET_ANALYSIS_PROMPT,
    "risk-assessment": RISK_ASSESSMENT_PROMPT,
    "rebalancing": REBALANCING_PROMPT,
    "deep-research": DEEP_RESEARCH_PROMPT,
}


async def _get_api_key() -> str:
    db = await get_db()
    try:
        cursor = await db.execute("SELECT value FROM settings WHERE key = 'anthropic_api_key'")
        row = await cursor.fetchone()
        return row["value"] if row else ""
    finally:
        await db.close()


async def run_analysis(analysis_type: str, force_refresh: bool = False) -> AsyncGenerator[str, None]:
    """Run AI analysis and stream results via SSE."""
    context = await get_portfolio_context()

    if not context.get("holdings"):
        yield f"data: {json.dumps({'type': 'error', 'content': 'No holdings found. Please import your portfolio first.'})}\n\n"
        return

    # Check cache
    if not force_refresh:
        cached = await get_cached_analysis(analysis_type, context)
        if cached:
            yield f"data: {json.dumps({'type': 'cached', 'content': cached})}\n\n"
            yield "data: [DONE]\n\n"
            return

    api_key = await _get_api_key()
    if not api_key:
        yield f"data: {json.dumps({'type': 'error', 'content': 'Please set your Anthropic API key in Settings.'})}\n\n"
        return

    prompt_template = PROMPT_MAP[analysis_type]
    user_prompt = prompt_template.format(context=json.dumps(context, indent=2, default=str))

    client = anthropic.Anthropic(api_key=api_key)
    use_thinking = analysis_type == "deep-research"
    model = "claude-sonnet-4-20250514"
    full_response = ""

    try:
        if use_thinking:
            yield f"data: {json.dumps({'type': 'status', 'content': 'Starting deep research with extended thinking...'})}\n\n"
            with client.messages.stream(
                model=model,
                max_tokens=16000,
                thinking={
                    "type": "enabled",
                    "budget_tokens": 10000,
                },
                system=SYSTEM_PROMPT,
                messages=[{"role": "user", "content": user_prompt}],
            ) as stream:
                for event in stream:
                    if event.type == "content_block_start":
                        if hasattr(event.content_block, "type"):
                            if event.content_block.type == "thinking":
                                yield f"data: {json.dumps({'type': 'thinking_start'})}\n\n"
                            elif event.content_block.type == "text":
                                yield f"data: {json.dumps({'type': 'text_start'})}\n\n"
                    elif event.type == "content_block_delta":
                        if hasattr(event.delta, "thinking"):
                            yield f"data: {json.dumps({'type': 'thinking', 'content': event.delta.thinking})}\n\n"
                        elif hasattr(event.delta, "text"):
                            full_response += event.delta.text
                            yield f"data: {json.dumps({'type': 'text', 'content': event.delta.text})}\n\n"
        else:
            with client.messages.stream(
                model=model,
                max_tokens=4096,
                system=SYSTEM_PROMPT,
                messages=[{"role": "user", "content": user_prompt}],
            ) as stream:
                for text in stream.text_stream:
                    full_response += text
                    yield f"data: {json.dumps({'type': 'text', 'content': text})}\n\n"

        # Cache the result
        await cache_analysis(analysis_type, context, full_response, model)
        yield "data: [DONE]\n\n"

    except anthropic.APIError as e:
        yield f"data: {json.dumps({'type': 'error', 'content': f'API Error: {str(e)}'})}\n\n"
    except Exception as e:
        yield f"data: {json.dumps({'type': 'error', 'content': f'Error: {str(e)}'})}\n\n"
