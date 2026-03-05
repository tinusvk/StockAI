"use client";

import { AnalysisDashboard } from "@/components/analysis/analysis-dashboard";

export default function AnalysisPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Analysis</h1>
        <p className="text-muted-foreground">
          AI-powered insights and recommendations for your portfolio.
        </p>
      </div>
      <AnalysisDashboard />
    </div>
  );
}
