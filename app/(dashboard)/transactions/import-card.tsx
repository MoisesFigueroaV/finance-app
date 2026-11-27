import { useState } from "react";
import { toast } from "sonner";
import { format, parse } from "date-fns";

import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { convertAmountToMiliunits } from "@/lib/utils";

import { ImportTable } from "./import-table";

const dateFormat = "yyyy-MM-dd HH:mm:ss";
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

    // CAMBIO: validamos cada fila y avisamos con un toast en vez de romper
    const formattedData: ImportedRow[] = [];

    for (const [i, item] of arrayOfData.entries()) {
      const amount = parseFloat(item.amount ?? "");
      const parsedDate = parse(item.date ?? "", dateFormat, new Date());

      if (
        !item.payee ||
        Number.isNaN(amount) ||
        Number.isNaN(parsedDate.getTime())
      ) {
        toast.error(`Invalid data in row ${i + 1}. Check the selected columns.`);
        return;
      }

      formattedData.push({
        amount: convertAmountToMiliunits(amount),
        date: format(parsedDate, outputFormat),
        payee: item.payee,
      });
    }

    onSubmit(formattedData);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Import transactions"
        description="Map the columns of your CSV to amount, date and payee."
      >
        <Button onClick={onCancel} variant="outline" className="h-9">
          Cancel
        </Button>
        <Button
          disabled={progress < requiredOptions.length}
          onClick={handleContinue}
          className="h-9"
        >
          Continue ({progress} / {requiredOptions.length})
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
