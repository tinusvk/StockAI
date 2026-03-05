"use client";
import useSWR from "swr";
import { apiFetch } from "@/lib/api";
import type { ChartDataPoint } from "@/lib/types";

const fetcher = <T>(url: string) => apiFetch<T>(url);

export function useChartData(
  period: string = "1y",
  isins: string[] = [],
  normalize: boolean = true,
  includeBenchmarks: boolean = true,
) {
  const params = new URLSearchParams({
    period,
    isins: isins.join(","),
    normalize: String(normalize),
    include_benchmarks: String(includeBenchmarks),
  });

  return useSWR<ChartDataPoint[]>(
    `/api/market/chart?${params}`,
    fetcher,
    { revalidateOnFocus: false, dedupingInterval: 60000 },
  );
}
