"use client";

import { Loader2 } from "lucide-react";

interface AnalysisLoadingProps {
  message?: string;
}

export function AnalysisLoading({
  message = "Analyzing your portfolio...",
}: AnalysisLoadingProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-4">
      <Loader2 className="size-8 animate-spin text-primary" />
      <div className="flex items-center gap-1.5">
        <span className="text-sm text-muted-foreground">{message}</span>
        <span className="inline-flex gap-0.5">
          <span className="size-1.5 rounded-full bg-primary animate-pulse" />
          <span className="size-1.5 rounded-full bg-primary animate-pulse [animation-delay:200ms]" />
          <span className="size-1.5 rounded-full bg-primary animate-pulse [animation-delay:400ms]" />
        </span>
      </div>
    </div>
  );
}
