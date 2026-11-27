"use client";

import { useState } from "react";
import { PencilLine, Plus, Tags } from "lucide-react";

import { useGetBudgets } from "@/features/budgets/api/use-get-budgets";
import { BudgetDialog } from "@/features/budgets/components/budget-dialog";
import { BudgetRow } from "@/features/budgets/components/budget-row";
import { useNewCategories } from "@/features/categories/hooks/use-new-categories";
import { useFormat } from "@/features/settings/hooks/use-format";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { TablePageLoading } from "@/components/table-page-loading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/providers/i18n-provider";

type Editing = { categoryId: string; category: string; amount: number | null };

export const BudgetsView = () => {
  const { data, isLoading } = useGetBudgets();
  const { money, date } = useFormat();
  const { t } = useI18n();
  const newCategory = useNewCategories();
  const [editing, setEditing] = useState<Editing | null>(null);

  if (isLoading || !data) {
    return <TablePageLoading />;
  }

  const items = data.items;
  const withBudget = items.filter((i) => i.amount !== null);
  const totalBudget = withBudget.reduce((sum, i) => sum + (i.amount ?? 0), 0);
  const totalSpent = withBudget.reduce((sum, i) => sum + i.spent, 0);
  const atRisk = withBudget.filter((i) => i.status !== "ok").length;

  return (
    <div className="space-y-6">
      {editing && <BudgetDialog {...editing} onClose={() => setEditing(null)} />}

      <PageHeader
        title={t("Budgets")}
        description={t("Monthly limits per category · {month}", { month: date(data.period.from, "LLLL yyyy") })}
      />

      {items.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Tags}
              title={t("Create a category first")}
              description={t("Budgets are set per category.")}
              action={
                <Button onClick={newCategory.onOpen}>
                  <Plus />
                  {t("New category")}
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("Budgeted this month")}</p>
                <p className="text-2xl font-semibold tabular-nums">{money(totalBudget)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">{t("Spent in budgeted categories")}</p>
                  <p className="text-2xl font-semibold tabular-nums">{money(totalSpent)}</p>
                </div>
                {totalBudget > 0 && (
                  <Progress value={(totalSpent / totalBudget) * 100} label={t("Total budget used")} />
                )}
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-1">
                <p className="text-sm text-muted-foreground">{t("Categories at or near limit")}</p>
                <p className="text-2xl font-semibold tabular-nums">{atRisk}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t("Categories")}</CardTitle>
              <CardDescription>{t("Click a category to set or change its limit.")}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {items.map((item) => (
                  <li key={item.categoryId}>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          categoryId: item.categoryId,
                          category: item.category,
                          amount: item.amount,
                        })
                      }
                      className="group flex w-full items-center gap-4 rounded-lg px-2 py-4 text-left outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="min-w-0 flex-1">
                        <BudgetRow {...item} />
                      </div>
                      <PencilLine className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                    </button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};
