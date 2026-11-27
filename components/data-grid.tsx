"use client";

import { useSearchParams } from "next/navigation";
import { Landmark, PiggyBank, TrendingDown, TrendingUp } from "lucide-react";

import { useGetSummary } from "@/features/summary/api/use-get-summary";

import { formatDateRange } from "@/lib/utils";
import { DataCard, DataCardLoading } from "@/components/date-card";

export const DataGrid = () => {
  const { data, isLoading } = useGetSummary();

  const params = useSearchParams();
  const to = params.get("to") || undefined;
  const from = params.get("from") || undefined;

  const dateRangeLabel = formatDateRange({ to, from });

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
        title="Net worth"
        value={data?.netWorth}
        icon={Landmark}
        dateRange="All accounts · today"
        hideTrend
      />
      <DataCard
        title="Remaining"
        value={data?.remainingAmount}
        percentageChange={data?.remainingChange}
        icon={PiggyBank}
        dateRange={dateRangeLabel}
      />
      <DataCard
        title="Income"
        value={data?.incomeAmount}
        percentageChange={data?.incomeChange}
        icon={TrendingUp}
        variant="success"
        dateRange={dateRangeLabel}
      />
      <DataCard
        title="Expenses"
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
