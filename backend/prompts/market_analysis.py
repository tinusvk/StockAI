MARKET_ANALYSIS_PROMPT = """Analyze recent market events affecting this portfolio.

Portfolio Data:
{context}

Provide:
1. **Recent Market Events** — Key events in the last 30 days affecting the portfolio's holdings
2. **Sector Analysis** — Headwinds and tailwinds for sectors represented in the portfolio
3. **Macro Environment** — Interest rates, inflation, economic indicators relevant to holdings
4. **Earnings & News** — Any recent or upcoming earnings, major news for specific holdings
5. **Impact Assessment** — How these events are likely affecting portfolio value
6. **Outlook** — Short-term (1-3 months) outlook for the portfolio given current conditions

Focus on events specifically relevant to the holdings in this portfolio, not generic market commentary."""
