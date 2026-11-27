"use client";

import { useSearchParams } from "next/navigation";
import { Landmark, PiggyBank, TrendingDown, TrendingUp } from "lucide-react";

import { useGetSummary } from "@/features/summary/api/use-get-summary";

import { useI18n } from "@/providers/i18n-provider";
import { useFormat } from "@/features/settings/hooks/use-format";
import { DataCard, DataCardLoading } from "@/components/date-card";

export const DataGrid = () => {
  const { data, isLoading } = useGetSummary();
  const { t } = useI18n();
  const { dateRange } = useFormat();

  const params = useSearchParams();
  const to = params.get("to") || undefined;
  const from = params.get("from") || undefined;

  const dateRangeLabel = dateRange({ to, from });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 lg:gap-6">
        <DataCardLoading />
        <DataCardLoading />
        <DataCardLoading />
        <DataCardLoading />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 lg:gap-6">
      <DataCard
        title={t("Net worth")}
        value={data?.netWorth}
        icon={Landmark}
        dateRange={t("All accounts · today")}
        hideTrend
      />
      <DataCard
        title={t("Remaining")}
        value={data?.remainingAmount}
        percentageChange={data?.remainingChange}
        icon={PiggyBank}
        dateRange={dateRangeLabel}
      />
      <DataCard
        title={t("Income")}
        value={data?.incomeAmount}
        percentageChange={data?.incomeChange}
        icon={TrendingUp}
        variant="success"
        dateRange={dateRangeLabel}
      />
      <DataCard
        title={t("Expenses")}
        value={data?.expensesAmount}
        percentageChange={data?.expensesChange}
        icon={TrendingDown}
        variant="danger"
        invertTrend
        dateRange={dateRangeLabel}
      />
    </div>
  );
};
