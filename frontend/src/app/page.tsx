"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PerformanceCards } from "@/components/dashboard/performance-cards";
import { PortfolioChart } from "@/components/dashboard/portfolio-chart";
import { ChartControls } from "@/components/dashboard/chart-controls";
import { HoldingsTable } from "@/components/dashboard/holdings-table";
import { useHoldings, usePortfolioSummary } from "@/hooks/use-portfolio";
import { useChartData } from "@/hooks/use-market-data";

export default function DashboardPage() {
  const { data: holdings, isLoading: holdingsLoading } = useHoldings();
  const { data: summary } = usePortfolioSummary();
  const [period, setPeriod] = useState("1y");
  const [visibleSeries, setVisibleSeries] = useState<string[]>([]);

  const { data: chartData, isLoading: chartLoading } = useChartData(period);

  const availableSeries = useMemo(() => {
    if (!chartData || chartData.length === 0) return [];
    const allKeys = new Set<string>();
    chartData.forEach((point) => {
      Object.keys(point.values).forEach((k) => allKeys.add(k));
    });
    return Array.from(allKeys);
  }, [chartData]);

  // Initialize visible series when data loads
  const effectiveSeries = visibleSeries.length > 0 ? visibleSeries : availableSeries;

  const handleToggleSeries = (series: string) => {
    setVisibleSeries((prev) => {
      const current = prev.length > 0 ? prev : availableSeries;
      return current.includes(series)
        ? current.filter((s) => s !== series)
        : [...current, series];
    });
  };

  if (!holdingsLoading && (!holdings || holdings.length === 0)) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-6 py-24">
        <div className="rounded-full bg-muted p-6">
          <Upload className="h-10 w-10 text-muted-foreground" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-semibold tracking-tight">No holdings yet</h2>
          <p className="mt-2 text-muted-foreground">
            Import your portfolio data to get started with AI-powered analysis.
          </p>
        </div>
        <Button asChild>
          <Link href="/import">Import Portfolio</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Your portfolio at a glance.</p>
      </div>

      {summary && holdings && (
        <PerformanceCards holdings={holdings} summary={summary} />
      )}

      <div className="space-y-4">
        <ChartControls
          period={period}
          onPeriodChange={setPeriod}
          availableSeries={availableSeries}
          visibleSeries={effectiveSeries}
          onToggleSeries={handleToggleSeries}
        />
        <PortfolioChart
          data={chartData || []}
          visibleSeries={effectiveSeries}
          loading={chartLoading}
        />
      </div>

      {holdings && <HoldingsTable holdings={holdings} />}
    </div>
  );
}
