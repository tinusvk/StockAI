"use client";

import { useAnalysis } from "@/hooks/use-analysis";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MarkdownContent } from "./markdown-content";
import { AnalysisLoading } from "./analysis-loading";
import { Play, RefreshCw, AlertCircle } from "lucide-react";

export function MarketEvents() {
  const { content, isLoading, error, cached, run, abort } = useAnalysis("market-events");

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Market Events</CardTitle>
            <CardDescription>
              Recent market events and news that may impact your portfolio holdings.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {cached && (
              <Badge variant="secondary">Cached</Badge>
            )}
            {isLoading ? (
              <Button variant="outline" size="sm" onClick={abort}>
                Stop
              </Button>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={() => run(true)}>
                  <RefreshCw className="size-4" />
                  Refresh
                </Button>
                <Button size="sm" onClick={() => run()}>
                  <Play className="size-4" />
                  Run Analysis
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </div>
        )}
        {isLoading && !content && <AnalysisLoading message="Scanning market events..." />}
        {content && <MarkdownContent content={content} />}
        {!isLoading && !content && !error && (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <p className="text-sm">Click &quot;Run Analysis&quot; to scan for relevant market events.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
