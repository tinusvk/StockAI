PORTFOLIO_SUMMARY_PROMPT = """Analyze this portfolio and provide a comprehensive summary.

Portfolio Data:
{context}

Provide:
1. **Portfolio Health Score** (1-10) with brief justification
2. **Key Strengths** — What's working well (diversification, quality holdings, performance)
3. **Key Concerns** — Areas needing attention (concentration risk, underperformers, missing sectors)
4. **Diversification Analysis** — Sector/geographic breakdown assessment
5. **Performance Attribution** — Which holdings are driving returns (positive and negative)
6. **Quick Verdict** — One paragraph summary of overall portfolio health

Be specific — reference actual holdings, numbers, and percentages from the data."""
