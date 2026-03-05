"use client";

import { toast } from "sonner";
import { useSettings } from "@/hooks/use-settings";
import { RiskToleranceForm } from "@/components/settings/risk-tolerance-form";
import { PortfolioScopeForm } from "@/components/settings/portfolio-scope-form";
import type { UserSettings } from "@/lib/types";

export default function SettingsPage() {
  const { settings, isLoading, updateSettings } = useSettings();

  const handleSave = async (update: Partial<UserSettings>) => {
    try {
      await updateSettings(update);
      toast.success("Settings saved successfully.");
    } catch {
      toast.error("Failed to save settings.");
    }
  };

  if (isLoading || !settings) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure your investment preferences and API access.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <RiskToleranceForm settings={settings} onSave={handleSave} />
        <PortfolioScopeForm settings={settings} onSave={handleSave} />
      </div>
    </div>
  );
}
