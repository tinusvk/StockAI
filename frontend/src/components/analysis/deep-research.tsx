"use client";

import { useEffect, useRef, useState } from "react";
import { useAnalysis } from "@/hooks/use-analysis";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { MarkdownContent } from "./markdown-content";
import { AnalysisLoading } from "./analysis-loading";
import { Brain, ChevronDown, ChevronRight, Play, RefreshCw, AlertCircle, Sparkles } from "lucide-react";

export function DeepResearch() {
  const { content, thinking, isLoading, isThinking, error, cached, run, abort } =
    useAnalysis("deep-research");
  const [thinkingOpen, setThinkingOpen] = useState(true);
  const thinkingRef = useRef<HTMLPreElement>(null);

  // Auto-scroll thinking content as it streams in
  useEffect(() => {
    if (thinkingRef.current && isThinking) {
      thinkingRef.current.scrollTop = thinkingRef.current.scrollHeight;
    }
  }, [thinking, isThinking]);

  return (
    <div className="space-y-4">
      {/* Premium header card */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 via-transparent to-primary/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <Sparkles className="size-5 text-primary" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  Deep Research
                  <Badge variant="outline" className="text-xs font-normal">
                    Premium
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Comprehensive multi-step analysis with extended thinking for deeper portfolio insights.
                </CardDescription>
              </div>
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
                    Run Deep Research
                  </Button>
                </>
              )}
            </div>
          </div>
          {!isLoading && !content && !error && (
            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
              Note: Deep research uses extended thinking and may consume more API credits than standard analysis.
            </p>
          )}
        </CardHeader>
      </Card>

      {/* Error display */}
      {error && (
        <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Thinking process section */}
      {(thinking || isThinking) && (
        <Collapsible open={thinkingOpen} onOpenChange={setThinkingOpen}>
          <Card className="border-amber-200/50 dark:border-amber-800/50">
            <CollapsibleTrigger asChild>
              <button className="flex w-full items-center gap-2 px-6 py-4 text-left hover:bg-muted/50 transition-colors rounded-t-xl">
                <Brain className="size-4 text-amber-600 dark:text-amber-400" />
                <span className="text-sm font-medium">Thinking Process</span>
                {isThinking && (
                  <span className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-500 opacity-75" />
                      <span className="relative inline-flex size-2 rounded-full bg-amber-500" />
                    </span>
                    Thinking...
                  </span>
                )}
                {thinkingOpen ? (
                  <ChevronDown className="ml-auto size-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="ml-auto size-4 text-muted-foreground" />
                )}
              </button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="px-6 pb-4">
                <pre
                  ref={thinkingRef}
                  className="max-h-80 overflow-auto rounded-lg bg-muted/50 p-4 font-mono text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap"
                >
                  {thinking || "Starting to think..."}
                </pre>
              </div>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}

      {/* Loading state */}
      {isLoading && !content && !thinking && (
        <Card>
          <CardContent className="pt-6">
            <AnalysisLoading message="Initiating deep research..." />
          </CardContent>
        </Card>
      )}

      {/* Main content */}
      {content && (
        <Card>
          <CardContent className="pt-6">
            <MarkdownContent content={content} />
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {!isLoading && !content && !error && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Brain className="mb-3 size-10 opacity-30" />
              <p className="text-sm">
                Click &quot;Run Deep Research&quot; to start a comprehensive analysis of your portfolio.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
