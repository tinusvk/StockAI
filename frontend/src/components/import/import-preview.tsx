"use client";

import type { ImportPreview as ImportPreviewType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertTriangle, Loader2 } from "lucide-react";

interface ImportPreviewProps {
  preview: ImportPreviewType;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}

export function ImportPreview({
  preview,
  onConfirm,
  onCancel,
  loading,
}: ImportPreviewProps) {
  const displayTransactions = preview.transactions.slice(0, 10);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Import Preview</CardTitle>
            <CardDescription className="mt-1">
              {preview.filename}
            </CardDescription>
          </div>
          <Badge variant="secondary">{preview.row_count} rows</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {preview.warnings.length > 0 && (
          <div className="rounded-md border border-amber-300 bg-amber-50 p-3 dark:border-amber-500/50 dark:bg-amber-950/30">
            <div className="flex items-center gap-2 text-sm font-medium text-amber-800 dark:text-amber-300">
              <AlertTriangle className="size-4" />
              Warnings
            </div>
            <ul className="mt-2 space-y-1 text-sm text-amber-700 dark:text-amber-400">
              {preview.warnings.map((warning, i) => (
                <li key={i}>{warning}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayTransactions.map((tx, i) => (
                <TableRow key={i}>
                  <TableCell className="whitespace-nowrap">{tx.date}</TableCell>
                  <TableCell className="max-w-[200px] truncate">
                    {tx.product_name}
                  </TableCell>
                  <TableCell className="text-right">{tx.quantity}</TableCell>
                  <TableCell className="text-right">
                    {tx.price.toFixed(2)} {tx.currency}
                  </TableCell>
                  <TableCell className="text-right">
                    {tx.total.toFixed(2)} {tx.currency}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {preview.transactions.length > 10 && (
          <p className="text-xs text-muted-foreground text-center">
            Showing 10 of {preview.transactions.length} transactions
          </p>
        )}
      </CardContent>

      <CardFooter className="gap-2 justify-end">
        <Button variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={onConfirm} disabled={loading}>
          {loading && <Loader2 className="size-4 animate-spin" />}
          Confirm Import
        </Button>
      </CardFooter>
    </Card>
  );
}
