"use client";

import { useSearchParams } from "next/navigation";

import { useFormat } from "@/features/settings/hooks/use-format";
import { useI18n } from "@/providers/i18n-provider";

import type { ResponseType } from "./columns";

/** Informe solo visible al imprimir (Exportar → PDF). Incluye todas las filas filtradas. */
export const PrintReport = ({ data }: { data: ResponseType[] }) => {
  const { money, date, dateRange } = useFormat();
  const { t } = useI18n();
  const params = useSearchParams();
  const from = params.get("from") || undefined;
  const to = params.get("to") || undefined;

  const income = data.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const expenses = data.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0);

  return (
    <div className="hidden text-black print:block">
      <h1 className="text-xl font-semibold">{t("Transactions report")}</h1>
      <p className="mb-4 text-sm text-neutral-600">
        {from || to ? dateRange({ from, to }) : t("All dates")} · {t("Generated {date}", { date: date(new Date(), "PPP") })}
      </p>
      <div className="mb-4 flex gap-8 text-sm">
        <p>{t("Income")}: <strong>{money(income)}</strong></p>
        <p>{t("Expenses")}: <strong>{money(expenses)}</strong></p>
        <p>{t("Net")}: <strong>{money(income + expenses)}</strong></p>
      </div>
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="border-b border-neutral-400 text-left">
            <th className="py-1 pr-2">{t("Date")}</th>
            <th className="py-1 pr-2">{t("Payee")}</th>
            <th className="py-1 pr-2">{t("Category")}</th>
            <th className="py-1 pr-2">{t("Account")}</th>
            <th className="py-1 text-right">{t("Amount")}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((t) => (
            <tr key={t.id} className="break-inside-avoid border-b border-neutral-200">
              <td className="py-1 pr-2 whitespace-nowrap">{date(t.date, "P")}</td>
              <td className="py-1 pr-2">{t.payee}</td>
              <td className="py-1 pr-2">{t.category ?? "—"}</td>
              <td className="py-1 pr-2">{t.account}</td>
              <td className="py-1 text-right tabular-nums">{money(t.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
