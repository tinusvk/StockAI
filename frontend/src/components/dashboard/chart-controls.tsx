"use client";

import { Button } from "@/components/ui/button";

interface ChartControlsProps {
  period: string;
  onPeriodChange: (period: string) => void;
  availableSeries: string[];
  visibleSeries: string[];
  onToggleSeries: (series: string) => void;
}

const TIME_PERIODS: { label: string; value: string }[] = [
  { label: "1W", value: "1w" },
  { label: "1M", value: "1mo" },
  { label: "3M", value: "3mo" },
  { label: "6M", value: "6mo" },
  { label: "YTD", value: "ytd" },
  { label: "1Y", value: "1y" },
  { label: "3Y", value: "3y" },
  { label: "ALL", value: "max" },
];

const BENCHMARKS = ["S&P 500", "All World ETF"];

export function ChartControls({
  period,
  onPeriodChange,
  availableSeries,
  visibleSeries,
  onToggleSeries,
}: ChartControlsProps) {
  const stockSeries = availableSeries.filter((s) => !BENCHMARKS.includes(s));
  const benchmarkSeries = availableSeries.filter((s) => BENCHMARKS.includes(s));

  return (
    <div className="flex flex-col gap-4">
      {/* Time period selector */}
      <div className="flex flex-wrap gap-1">
        {TIME_PERIODS.map((tp) => (
          <Button
            key={tp.value}
            variant={period === tp.value ? "default" : "outline"}
            size="sm"
            onClick={() => onPeriodChange(tp.value)}
          >
            {tp.label}
          </Button>
        ))}
      </div>

      {/* Series toggles */}
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
        {/* Stock series */}
        {stockSeries.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Series
            </span>
            <div className="flex flex-wrap gap-2">
              {stockSeries.map((series) => {
                const isVisible = visibleSeries.includes(series);
                return (
                  <label
                    key={series}
                    className="flex cursor-pointer items-center gap-1.5 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={isVisible}
                      onChange={() => onToggleSeries(series)}
                      className="size-3.5 rounded border-gray-300 accent-primary"
                    />
                    <span
                      className={
                        isVisible
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }
                    >
                      {series}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Benchmark series */}
        {benchmarkSeries.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Benchmarks
            </span>
            <div className="flex flex-wrap gap-2">
              {benchmarkSeries.map((series) => {
                const isVisible = visibleSeries.includes(series);
                return (
                  <label
                    key={series}
                    className="flex cursor-pointer items-center gap-1.5 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={isVisible}
                      onChange={() => onToggleSeries(series)}
                      className="size-3.5 rounded border-gray-300 accent-primary"
                    />
                    <span
                      className={
                        isVisible
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }
                    >
                      {series}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
