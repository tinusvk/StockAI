"use client";

import { useMemo } from "react";
import type { Holding } from "@/lib/types";

interface HoldingsTableProps {
  holdings: Holding[];
}

function formatEur(value: number | undefined | null): string {
  if (value == null) return "\u2014";
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function formatNumber(value: number | undefined | null, decimals = 2): string {
  if (value == null) return "\u2014";
  return new Intl.NumberFormat("nl-NL", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function formatPct(value: number | undefined | null): string {
  if (value == null) return "\u2014";
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

function gainLossClass(value: number | undefined | null): string {
  if (value == null || value === 0) return "";
  return value > 0 ? "text-green-600" : "text-red-600";
}

export function HoldingsTable({ holdings }: HoldingsTableProps) {
  const sorted = useMemo(() => {
    return [...holdings].sort(
      (a, b) => (b.current_value ?? 0) - (a.current_value ?? 0)
    );
  }, [holdings]);

  if (sorted.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center text-muted-foreground">
        No holdings found
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="whitespace-nowrap px-4 py-3 text-left font-medium text-muted-foreground">
              Name
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-left font-medium text-muted-foreground">
              Ticker
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-right font-medium text-muted-foreground">
              Quantity
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-right font-medium text-muted-foreground">
              Avg Cost
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-right font-medium text-muted-foreground">
              Current Price
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-right font-medium text-muted-foreground">
              Current Value
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-right font-medium text-muted-foreground">
              Gain/Loss
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-right font-medium text-muted-foreground">
              Gain/Loss %
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((holding) => (
            <tr
              key={holding.isin}
              className="border-b transition-colors hover:bg-muted/30"
            >
              <td className="max-w-[200px] truncate px-4 py-3 font-medium">
                {holding.product_name}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                {holding.ticker_symbol ?? "\u2014"}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                {formatNumber(holding.total_quantity)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                {formatEur(holding.average_cost_basis)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                {formatEur(holding.current_price)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-medium">
                {formatEur(holding.current_value)}
              </td>
              <td
                className={`whitespace-nowrap px-4 py-3 text-right font-medium ${gainLossClass(
                  holding.gain_loss
                )}`}
              >
                {holding.gain_loss != null && holding.gain_loss >= 0 ? "+" : ""}
                {formatEur(holding.gain_loss)}
              </td>
              <td
                className={`whitespace-nowrap px-4 py-3 text-right font-medium ${gainLossClass(
                  holding.gain_loss_pct
                )}`}
              >
                {formatPct(holding.gain_loss_pct)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
