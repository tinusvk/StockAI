"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RiskToleranceFormProps {
  settings: UserSettings;
  onSave: (update: Partial<UserSettings>) => Promise<void>;
}

const RISK_OPTIONS = [
  { value: "conservative", label: "Conservative" },
  { value: "moderate", label: "Moderate" },
  { value: "aggressive", label: "Aggressive" },
] as const;

const HORIZON_OPTIONS = [
  { value: "short", label: "Short-term (1-2 years)" },
  { value: "medium", label: "Medium-term (3-5 years)" },
  { value: "long", label: "Long-term (5+ years)" },
] as const;

export function RiskToleranceForm({
  settings,
  onSave,
}: RiskToleranceFormProps) {
  const [riskTolerance, setRiskTolerance] = useState(settings.risk_tolerance);
  const [investmentHorizon, setInvestmentHorizon] = useState(
    settings.investment_horizon
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        risk_tolerance: riskTolerance,
        investment_horizon: investmentHorizon,
      });
      toast.success("Risk settings saved");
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
        <CardTitle>Risk Profile</CardTitle>
        <CardDescription>
          Set your risk tolerance and investment horizon to receive tailored
          advice.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="risk-tolerance">Risk Tolerance</Label>
          <Select value={riskTolerance} onValueChange={setRiskTolerance}>
            <SelectTrigger id="risk-tolerance" className="w-full">
              <SelectValue placeholder="Select risk tolerance" />
            </SelectTrigger>
            <SelectContent>
              {RISK_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="investment-horizon">Investment Horizon</Label>
          <Select value={investmentHorizon} onValueChange={setInvestmentHorizon}>
            <SelectTrigger id="investment-horizon" className="w-full">
              <SelectValue placeholder="Select investment horizon" />
            </SelectTrigger>
            <SelectContent>
              {HORIZON_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
