"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import type { UserSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface PortfolioScopeFormProps {
  settings: UserSettings;
  onSave: (update: Partial<UserSettings>) => Promise<void>;
}

const BENCHMARK_OPTIONS = [
  { symbol: "^GSPC", label: "S&P 500" },
  { symbol: "VWRL.AS", label: "All World ETF" },
] as const;

export function PortfolioScopeForm({
  settings,
  onSave,
}: PortfolioScopeFormProps) {
  const [currency, setCurrency] = useState(
    settings.portfolio_currency || "EUR"
  );
  const [apiKey, setApiKey] = useState(settings.anthropic_api_key || "");
  const [showApiKey, setShowApiKey] = useState(false);
  const [benchmarks, setBenchmarks] = useState<string[]>(
    settings.benchmark_indices || []
  );
  const [saving, setSaving] = useState(false);

  const toggleBenchmark = (symbol: string) => {
    setBenchmarks((prev) =>
      prev.includes(symbol)
        ? prev.filter((s) => s !== symbol)
        : [...prev, symbol]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        portfolio_currency: currency,
        anthropic_api_key: apiKey,
        benchmark_indices: benchmarks,
      });
      toast.success("Portfolio settings saved");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save settings"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Portfolio Scope</CardTitle>
        <CardDescription>
          Configure your portfolio currency, API access, and benchmark indices.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="portfolio-currency">Portfolio Currency</Label>
          <Input
            id="portfolio-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value.toUpperCase())}
            placeholder="EUR"
            maxLength={3}
            className="w-32"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="api-key">Anthropic API Key</Label>
          <div className="relative">
            <Input
              id="api-key"
              type={showApiKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-ant-..."
              className="pr-10"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-9 w-9"
              onClick={() => setShowApiKey(!showApiKey)}
            >
              {showApiKey ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Used for AI-powered portfolio analysis and recommendations.
          </p>
        </div>

        <div className="space-y-3">
          <Label>Benchmark Indices</Label>
          {BENCHMARK_OPTIONS.map((bench) => (
            <div
              key={bench.symbol}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div>
                <p className="text-sm font-medium">{bench.label}</p>
                <p className="text-xs text-muted-foreground">{bench.symbol}</p>
              </div>
              <Switch
                checked={benchmarks.includes(bench.symbol)}
                onCheckedChange={() => toggleBenchmark(bench.symbol)}
              />
            </div>
          ))}
        </div>
      </CardContent>

      <CardFooter className="justify-end">
        <Button onClick={handleSave} disabled={saving}>
          {saving && <Loader2 className="size-4 animate-spin" />}
          Save
        </Button>
      </CardFooter>
    </Card>
  );
}
