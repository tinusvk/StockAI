"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PortfolioSummary } from "./portfolio-summary";
import { MarketEvents } from "./market-events";
import { RiskAssessment } from "./risk-assessment";
import { RebalancingSuggestions } from "./rebalancing-suggestions";
import { DeepResearch } from "./deep-research";
import {
  BarChart3,
  Newspaper,
  ShieldAlert,
  ArrowLeftRight,
  Sparkles,
} from "lucide-react";

export function AnalysisDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">AI Analysis</h2>
        <p className="text-sm text-muted-foreground">
          AI-powered insights and recommendations for your investment portfolio.
        </p>
      </div>

      <Tabs defaultValue="portfolio-summary">
        <TabsList className="w-full">
          <TabsTrigger value="portfolio-summary" className="gap-1.5">
            <BarChart3 className="size-4" />
            Portfolio Summary
          </TabsTrigger>
          <TabsTrigger value="market-events" className="gap-1.5">
            <Newspaper className="size-4" />
            Market Events
          </TabsTrigger>
          <TabsTrigger value="risk-assessment" className="gap-1.5">
            <ShieldAlert className="size-4" />
            Risk Assessment
          </TabsTrigger>
          <TabsTrigger value="rebalancing" className="gap-1.5">
            <ArrowLeftRight className="size-4" />
            Rebalancing
          </TabsTrigger>
          <TabsTrigger value="deep-research" className="gap-1.5">
            <Sparkles className="size-4" />
            Deep Research
          </TabsTrigger>
        </TabsList>

        <TabsContent value="portfolio-summary">
          <PortfolioSummary />
        </TabsContent>
        <TabsContent value="market-events">
          <MarketEvents />
        </TabsContent>
        <TabsContent value="risk-assessment">
          <RiskAssessment />
        </TabsContent>
        <TabsContent value="rebalancing">
          <RebalancingSuggestions />
        </TabsContent>
        <TabsContent value="deep-research">
          <DeepResearch />
        </TabsContent>
      </Tabs>
    </div>
  );
}
