"use client";

import { TrendingUp, TrendingDown, Wallet, Trophy } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Holding, PortfolioSummary } from "@/lib/types";

interface PerformanceCardsProps {
  holdings: Holding[];
  summary: PortfolioSummary;
}

function formatEur(value: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function formatPct(value: number): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

export function PerformanceCards({ holdings, summary }: PerformanceCardsProps) {
  const bestPerformer = holdings.reduce<Holding | null>((best, h) => {
    if (h.gain_loss_pct == null) return best;
    if (best == null || (best.gain_loss_pct ?? -Infinity) < h.gain_loss_pct) {
      return h;
    }
    return best;
  }, null);

  const gainIsPositive = summary.total_gain_loss >= 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Total Value */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Value
          </CardTitle>
          <Wallet className="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatEur(summary.total_current_value)}
          </div>
          <p className="text-xs text-muted-foreground">
            Invested: {formatEur(summary.total_invested)}
          </p>
        </CardContent>
      </Card>

      {/* Total Gain/Loss */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Gain/Loss
          </CardTitle>
          {gainIsPositive ? (
            <TrendingUp className="size-4 text-green-600" />
          ) : (
            <TrendingDown className="size-4 text-red-600" />
          )}
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${
              gainIsPositive ? "text-green-600" : "text-red-600"
            }`}
          >
            {gainIsPositive ? "+" : ""}
            {formatEur(summary.total_gain_loss)}
          </div>
          <p
            className={`text-xs ${
              gainIsPositive ? "text-green-600" : "text-red-600"
            }`}
          >
            {formatPct(summary.total_gain_loss_pct)}
          </p>
        </CardContent>
      </Card>

      {/* Holdings Count */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Holdings
          </CardTitle>
          <Wallet className="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{summary.holdings_count}</div>
          <p className="text-xs text-muted-foreground">
            Active positions
          </p>
        </CardContent>
      </Card>

      {/* Best Performer */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Best Performer
          </CardTitle>
          <Trophy className="size-4 text-amber-500" />
        </CardHeader>
        <CardContent>
          {bestPerformer ? (
            <>
              <div className="truncate text-2xl font-bold">
                {bestPerformer.ticker_symbol ?? bestPerformer.product_name}
              </div>
              <p
                className={`text-xs ${
                  (bestPerformer.gain_loss_pct ?? 0) >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {formatPct(bestPerformer.gain_loss_pct ?? 0)}
                {bestPerformer.gain_loss != null && (
                  <span className="ml-1 text-muted-foreground">
                    ({formatEur(bestPerformer.gain_loss)})
                  </span>
                )}
              </p>
            </>
          ) : (
            <div className="text-2xl font-bold text-muted-foreground">--</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
