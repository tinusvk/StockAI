"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CsvUpload } from "@/components/import/csv-upload";
import { ImportPreview } from "@/components/import/import-preview";
import { apiFetch } from "@/lib/api";
import type { ImportPreview as ImportPreviewType } from "@/lib/types";

type ImportStep = "upload" | "preview" | "success";

export default function ImportPage() {
  const [step, setStep] = useState<ImportStep>("upload");
  const [preview, setPreview] = useState<ImportPreviewType | null>(null);
  const [uploading, setUploading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const handleUpload = (data: ImportPreviewType) => {
    setPreview(data);
    setStep("preview");
  };

  const handleConfirm = async () => {
    if (!preview) return;
    setConfirming(true);
    try {
      await apiFetch(`/api/import/degiro/confirm?batch_id=${preview.batch_id}`, {
        method: "POST",
      });
      setStep("success");
      toast.success(`Successfully imported ${preview.row_count} transactions`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Import failed");
    } finally {
      setConfirming(false);
    }
  };

  const handleCancel = () => {
    setPreview(null);
    setStep("upload");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Import Portfolio</h1>
        <p className="text-muted-foreground">
          Upload your DeGiro CSV export to import your transactions.
        </p>
      </div>

      {step === "upload" && (
        <CsvUpload onUpload={handleUpload} loading={uploading} />
      )}

      {step === "preview" && preview && (
        <ImportPreview
          preview={preview}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          loading={confirming}
        />
      )}

      {step === "success" && (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <CheckCircle2 className="h-12 w-12 text-green-500" />
            <div className="text-center">
              <h2 className="text-xl font-semibold">Import Successful</h2>
              <p className="mt-1 text-muted-foreground">
                {preview?.row_count || 0} transactions have been imported.
              </p>
            </div>
            <div className="flex gap-3">
              <Button asChild>
                <Link href="/">Go to Dashboard</Link>
              </Button>
              <Button variant="outline" onClick={handleCancel}>
                Import More
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
