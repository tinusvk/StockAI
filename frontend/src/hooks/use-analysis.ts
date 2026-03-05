"use client";
import { useState, useCallback, useRef } from "react";
import { apiSSE } from "@/lib/api";

interface AnalysisState {
  content: string;
  thinking: string;
  isLoading: boolean;
  isThinking: boolean;
  error: string | null;
  cached: boolean;
}

export function useAnalysis(analysisType: string) {
  const [state, setState] = useState<AnalysisState>({
    content: "",
    thinking: "",
    isLoading: false,
    isThinking: false,
    error: null,
    cached: false,
  });
  const controllerRef = useRef<AbortController | null>(null);

  const run = useCallback(
    (forceRefresh = false) => {
      // Abort previous
      controllerRef.current?.abort();

      setState({
        content: "",
        thinking: "",
        isLoading: true,
        isThinking: false,
        error: null,
        cached: false,
      });

      controllerRef.current = apiSSE(
        `/api/analysis/${analysisType}`,
        (event) => {
          switch (event.type) {
            case "text":
              setState((s) => ({ ...s, content: s.content + (event.content || ""), isThinking: false }));
              break;
            case "thinking":
              setState((s) => ({ ...s, thinking: s.thinking + (event.content || ""), isThinking: true }));
              break;
            case "thinking_start":
              setState((s) => ({ ...s, isThinking: true }));
              break;
            case "text_start":
              setState((s) => ({ ...s, isThinking: false }));
              break;
            case "cached":
              setState((s) => ({ ...s, content: event.content || "", cached: true }));
              break;
            case "status":
              // Status updates, ignore for display
              break;
            case "error":
              setState((s) => ({ ...s, error: event.content || "Unknown error", isLoading: false }));
              break;
          }
        },
        () => {
          setState((s) => ({ ...s, isLoading: false, isThinking: false }));
        },
        (error) => {
          setState((s) => ({ ...s, error, isLoading: false }));
        },
        { force_refresh: forceRefresh },
      );
    },
    [analysisType],
  );

  const abort = useCallback(() => {
    controllerRef.current?.abort();
    setState((s) => ({ ...s, isLoading: false, isThinking: false }));
  }, []);

  return { ...state, run, abort };
}
