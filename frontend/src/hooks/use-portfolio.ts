"use client";
import useSWR from "swr";
import { apiFetch } from "@/lib/api";
import type { Holding, PortfolioSummary, Transaction } from "@/lib/types";

const fetcher = <T>(url: string) => apiFetch<T>(url);

export function useHoldings() {
  return useSWR<Holding[]>("/api/portfolio/holdings", fetcher);
}

export function usePortfolioSummary() {
  return useSWR<PortfolioSummary>("/api/portfolio/summary", fetcher);
}

export function useTransactions(limit = 100, offset = 0) {
  return useSWR<Transaction[]>(
    `/api/portfolio/transactions?limit=${limit}&offset=${offset}`,
    fetcher,
  );
}
