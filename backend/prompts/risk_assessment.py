RISK_ASSESSMENT_PROMPT = """Perform a detailed risk assessment of this portfolio.

Portfolio Data:
{context}

Provide:
1. **Overall Risk Score** (1-10, where 10 is highest risk) with justification
2. **Concentration Risk** — Are any positions too large? Single-stock dependency?
3. **Sector Risk** — Over/under-exposure to specific sectors
4. **Geographic Risk** — Currency and regional exposure analysis
5. **Scenario Analysis**:
   - **Mild Recession** (-15% market): Estimated portfolio impact and which holdings are most vulnerable
   - **Severe Recession** (-35% market): Estimated portfolio impact and worst-case holdings
   - **Rising Interest Rates**: Impact on portfolio given current holdings
6. **Risk-Tolerance Alignment** — Does this portfolio match the user's stated risk tolerance?
7. **Risk Mitigation Suggestions** — Specific steps to reduce the highest-priority risks

Use the portfolio's risk metrics (volatility, Sharpe ratio, beta, max drawdown) in your analysis."""
