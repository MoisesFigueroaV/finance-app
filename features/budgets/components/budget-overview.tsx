"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { useGetBudgets } from "@/features/budgets/api/use-get-budgets";
import { BudgetRow } from "@/features/budgets/components/budget-row";

import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/** Presupuestos del mes en el resumen, ordenados por % usado. */
export const BudgetOverview = () => {
  const { data, isLoading } = useGetBudgets();

  const items = (data?.items ?? [])
    .filter((i) => i.amount !== null)
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 5);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Budgets this month</CardTitle>
        <CardAction>
          <Link
            href="/budgets"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            Manage <ArrowRight className="size-3.5" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-5">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)
        ) : items.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No budgets yet.{" "}
            <Link href="/budgets" className="font-medium text-primary hover:underline">
              Set your first one
            </Link>
          </p>
        ) : (
          items.map((item) => <BudgetRow key={item.categoryId} {...item} compact />)
        )}
      </CardContent>
    </Card>
  );
};
