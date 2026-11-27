import { useState } from "react";
import { toast } from "sonner";
import { format } from "date-fns";

import { useI18n } from "@/providers/i18n-provider";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { convertAmountToMiliunits } from "@/lib/utils";
import { parseImportAmount, parseImportDate } from "@/lib/import";

import { ImportTable } from "./import-table";

const outputFormat = "yyyy-MM-dd";

const requiredOptions = [
  "amount",
  "date",
  "payee",
] as const;

interface SelectedColumnsState {
  [key: string]: string | null;
}

// CAMBIO: tipo explícito de lo que se envía (antes era `any`)
export type ImportedRow = {
  amount: number;
  date: string;
  payee: string;
};

type Props = {
  data: string[][];
  onCancel: () => void;
  onSubmit: (data: ImportedRow[]) => void; // CAMBIO: antes (data: any)
};

export const ImportCard = ({
  data,
  onCancel,
  onSubmit,
}: Props) => {
  const { t } = useI18n();
  const [selectedColumns, setSelectedColumns] =
    useState<SelectedColumnsState>({});

  const headers = data[0] ?? [];
  const body = data.slice(1);

  const onTableHeadSelectChange = (
    columnIndex: number,
    value: string | null
  ) => {
    setSelectedColumns((prev) => {
      const newSelectedColumns = { ...prev };

      for (const key in newSelectedColumns) {
        if (newSelectedColumns[key] === value) {
          newSelectedColumns[key] = null;
        }
      }

      if (value === "skip") {
        value = null;
      }

      newSelectedColumns[`column_${columnIndex}`] = value;

      return newSelectedColumns;
    });
  };

  const progress = Object.values(selectedColumns).filter(Boolean).length;

  const handleContinue = () => {
    // CAMBIO: se elimina getColumnIndex, que solo repetía el índice
    const mappedHeaders = headers.map(
      (_header, index) => selectedColumns[`column_${index}`] || null
    );

    const mappedBody = body
      .map((row) => {
        const transformedRow = row.map((cell, index) =>
          selectedColumns[`column_${index}`] ? cell : null
        );

        return transformedRow.every((item) => item === null)
          ? []
          : transformedRow;
      })
      .filter((row) => row.length > 0);

    // CAMBIO: acc tipado como Record<string, string> (antes `any`)
    const arrayOfData = mappedBody.map((row) =>
      row.reduce<Record<string, string>>((acc, cell, index) => {
        const header = mappedHeaders[index];

        if (header !== null && cell !== null) {
          acc[header] = cell;
        }

        return acc;
      }, {})
    );

    // Validamos cada fila con formatos de fecha e importe flexibles
    const formattedData: ImportedRow[] = [];
    const invalidRows: number[] = [];

    for (const [i, item] of arrayOfData.entries()) {
      const amount = parseImportAmount(item.amount ?? "");
      const parsedDate = parseImportDate(item.date ?? "");
      const payee = item.payee?.trim();

      if (!payee || Number.isNaN(amount) || !parsedDate) {
        invalidRows.push(i + 2); // +2: cabecera y base 1, igual que en la hoja de cálculo
        continue;
      }

      formattedData.push({
        amount: convertAmountToMiliunits(amount),
        date: format(parsedDate, outputFormat),
        payee,
      });
    }

    if (formattedData.length === 0) {
      toast.error(t("No valid rows found. Check the selected columns."));
      return;
    }

    if (invalidRows.length > 0) {
      const preview = invalidRows.slice(0, 5).join(", ");
      toast.warning(
        t(invalidRows.length === 1 ? "Skipped 1 invalid row (row {rows})." : "Skipped {count} invalid rows (rows {rows}).", {
          count: invalidRows.length,
          rows: `${preview}${invalidRows.length > 5 ? "…" : ""}`,
        }),
      );
    }

    onSubmit(formattedData);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Import transactions")}
        description={t("Map the columns of your CSV to amount, date and payee. Duplicates are skipped and categories are filled in from your history.")}
      >
        <Button onClick={onCancel} variant="outline" className="h-9">
          {t("Cancel")}
        </Button>
        <Button
          disabled={progress < requiredOptions.length}
          onClick={handleContinue}
          className="h-9"
        >
          {t("Continue ({done} / {total})", { done: progress, total: requiredOptions.length })}
        </Button>
      </PageHeader>
      <Card>

        <CardContent>
          <ImportTable
            headers={headers}
            body={body}
            selectedColumns={selectedColumns}
            onTableHeadSelectChange={onTableHeadSelectChange}
          />
        </CardContent>
      </Card>
    </div>
  );
};
