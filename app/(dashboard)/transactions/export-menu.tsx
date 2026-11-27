"use client";

import { Download, FileSpreadsheet, FileText } from "lucide-react";

import { useFormat } from "@/features/settings/hooks/use-format";
import { downloadFile, toCsv } from "@/lib/csv";
import { useI18n } from "@/providers/i18n-provider";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { ResponseType } from "./columns";

type Props = {
  data: ResponseType[];
  disabled?: boolean;
};

export const ExportMenu = ({ data, disabled }: Props) => {
  const { currency } = useFormat();
  const { t } = useI18n();

  const exportCsv = () => {
    const csv = toCsv(
      [t("Date"), t("Payee"), t("Category"), t("Account"), `${t("Amount")} (${currency})`, t("Notes")],
      data.map((t) => [
        new Date(t.date).toISOString().slice(0, 10),
        t.payee,
        t.category ?? "",
        t.account,
        t.amount.toFixed(2),
        t.notes ?? "",
      ]),
    );
    downloadFile(csv, `${t("transactions")}-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" className="h-9" disabled={disabled || data.length === 0} />}
      >
        <Download />
        {t("Export")}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={exportCsv}>
          <FileSpreadsheet />
          {t("CSV (spreadsheet)")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => window.print()}>
          <FileText />
          {t("PDF (print report)")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
