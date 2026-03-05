REBALANCING_PROMPT = """Provide specific rebalancing recommendations for this portfolio.

Portfolio Data:
{context}

Provide:
1. **Current vs Target Allocation** — Show current weights and suggest target weights
2. **Overweight Positions** — Which holdings should be trimmed and by how much
3. **Underweight Areas** — What's missing or should be increased
4. **Specific Actions** — Concrete buy/sell recommendations with reasoning:
   - Sell: [Stock] — reduce from X% to Y% (reason)
   - Buy: [Stock/ETF] — add Z% allocation (reason)
5. **Priority Order** — Which changes matter most
6. **Tax Considerations** — Note any tax-loss harvesting opportunities or gains to be aware of
7. **Implementation Notes** — Suggested order of trades, any timing considerations

Recommendations should align with the user's risk tolerance and investment horizon. Be specific with percentages and amounts where possible."""
