DEEP_RESEARCH_PROMPT = """Conduct a comprehensive deep research analysis of this portfolio. This is the most thorough analysis available — take your time and think deeply.

Portfolio Data:
{context}

Produce a full research report with the following sections:

## Executive Summary
- Portfolio verdict in 2-3 sentences
- Key metrics at a glance
- Top 3 action items

## Portfolio Composition Analysis
- Detailed breakdown of each holding: what it is, why it matters, quality assessment
- Sector allocation with ideal targets
- Geographic diversification assessment
- Asset type mix (growth vs value, large vs small cap, stocks vs ETFs)

## Performance Attribution
- Which holdings drove positive returns and why
- Which holdings underperformed and why
- Comparison to benchmarks (S&P 500, All World ETF)
- Time-weighted vs money-weighted return considerations

## Risk Deep-Dive
- Quantitative risk metrics analysis (volatility, Sharpe, beta, max drawdown)
- Correlation analysis between holdings
- Tail risk assessment
- Scenario modeling (recession, rate changes, sector rotation)
- Concentration and liquidity risk

## Market Outlook & Positioning
- Current market environment assessment
- How each holding is positioned for the next 6-12 months
- Sector rotation considerations
- Macro headwinds and tailwinds

## Actionable Recommendations
- Prioritized list of specific portfolio changes
- For each recommendation: what, why, how much, and expected impact
- Short-term actions (this month)
- Medium-term adjustments (next quarter)
- Long-term strategic changes

## Monitoring Checklist
- Key metrics to watch for each holding
- Trigger points for action (price levels, news events, earnings)
- Rebalancing schedule recommendation

Be thorough, specific, and data-driven. Reference actual portfolio numbers throughout."""
