"use client";
import useSWR from "swr";
import { apiFetch } from "@/lib/api";
import type { UserSettings } from "@/lib/types";

const fetcher = <T>(url: string) => apiFetch<T>(url);

export function useSettings() {
  const { data, error, isLoading, mutate } = useSWR<UserSettings>("/api/settings", fetcher);

  const updateSettings = async (update: Partial<UserSettings>) => {
    await apiFetch("/api/settings", {
      method: "PUT",
      body: JSON.stringify(update),
    });
    mutate();
  };

  return { settings: data, error, isLoading, updateSettings, mutate };
}
