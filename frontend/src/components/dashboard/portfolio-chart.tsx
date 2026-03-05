"use client";

import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { ChartDataPoint } from "@/lib/types";

interface PortfolioChartProps {
  data: ChartDataPoint[];
  visibleSeries: string[];
  loading: boolean;
}

const CHART_COLORS: Record<string, string> = {
  Portfolio: "#3b82f6",
  "S&P 500": "#6b7280",
  "All World ETF": "#9ca3af",
};

const SERIES_PALETTE = [
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#06b6d4",
  "#f97316",
  "#84cc16",
  "#e11d48",
  "#14b8a6",
  "#a855f7",
];

const BENCHMARKS = ["S&P 500", "All World ETF"];

function getSeriesColor(name: string, index: number): string {
  if (CHART_COLORS[name]) return CHART_COLORS[name];
  return SERIES_PALETTE[index % SERIES_PALETTE.length];
}

function isBenchmark(name: string): boolean {
  return BENCHMARKS.includes(name);
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number | null;
    color: string;
  }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border bg-background px-3 py-2 shadow-md">
      <p className="mb-1 text-xs font-medium text-muted-foreground">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2 text-sm">
          <span
            className="inline-block size-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-medium">
            {entry.value != null ? `${entry.value.toFixed(2)}%` : "--"}
          </span>
        </div>
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="flex h-[400px] w-full items-center justify-center rounded-lg border bg-muted/30">
      <div className="flex flex-col items-center gap-2">
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

export function PortfolioChart({
  data,
  visibleSeries,
  loading,
}: PortfolioChartProps) {
  if (loading) return <ChartSkeleton />;

  if (!data || data.length === 0) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center rounded-lg border text-muted-foreground">
        No chart data available
      </div>
    );
  }

  // Transform data for Recharts: flatten values into top-level keys
  const chartData = data.map((point) => ({
    date: point.date,
    ...point.values,
  }));

  // Determine non-benchmark series for color indexing
  let colorIndex = 0;

  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={chartData}
          margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => `${v}%`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />

          {visibleSeries.map((series) => {
            const color = getSeriesColor(series, colorIndex);
            if (!CHART_COLORS[series]) colorIndex++;

            if (series === "Portfolio") {
              return (
                <Area
                  key={series}
                  type="monotone"
                  dataKey={series}
                  stroke={color}
                  fill={color}
                  fillOpacity={0.15}
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              );
            }

            if (isBenchmark(series)) {
              return (
                <Line
                  key={series}
                  type="monotone"
                  dataKey={series}
                  stroke={color}
                  strokeWidth={1.5}
                  strokeDasharray="6 3"
                  dot={false}
                  connectNulls
                />
              );
            }

            return (
              <Line
                key={series}
                type="monotone"
                dataKey={series}
                stroke={color}
                strokeWidth={2}
                dot={false}
                connectNulls
              />
            );
          })}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
