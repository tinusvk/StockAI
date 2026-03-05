"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, FileSpreadsheet, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiUpload } from "@/lib/api";
import { Button } from "@/components/ui/button";
import type { ImportPreview } from "@/lib/types";

interface CsvUploadProps {
  onUpload: (preview: ImportPreview) => void;
  loading: boolean;
}

export function CsvUpload({ onUpload, loading }: CsvUploadProps) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.name.endsWith(".csv")) {
        toast.error("Please upload a .csv file");
        return;
      }
      try {
        const preview = await apiUpload<ImportPreview>(
          "/api/import/degiro",
          file
        );
        onUpload(preview);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to upload file"
        );
      }
    },
    [onUpload]
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const onDragLeave = useCallback(() => {
    setDragOver(false);
  }, []);

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      e.target.value = "";
    },
    [handleFile]
  );

  return (
    <div
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      className={`
        flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed p-12
        transition-colors cursor-pointer
        ${
          dragOver
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-muted-foreground/50"
        }
      `}
      onClick={() => inputRef.current?.click()}
    >
      {loading ? (
        <Loader2 className="size-10 animate-spin text-muted-foreground" />
      ) : (
        <FileSpreadsheet className="size-10 text-muted-foreground" />
      )}

      <div className="text-center">
        <p className="text-sm font-medium">
          {loading ? "Uploading..." : "Drop your DeGiro CSV export here"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          or click to browse files
        </p>
      </div>

      {!loading && (
        <Button variant="outline" size="sm" type="button">
          <Upload className="size-4" />
          Select CSV file
        </Button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={onFileChange}
        disabled={loading}
      />
    </div>
  );
}
