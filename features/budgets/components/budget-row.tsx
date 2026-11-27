"use client";

import { AlertTriangle } from "lucide-react";

import type { BudgetStatus } from "@/features/budgets/api/use-get-budgets";
import { useFormat } from "@/features/settings/hooks/use-format";

import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/providers/i18n-provider";

type Props = {
  category: string;
  spent: number;
  amount: number | null;
  percent: number;
  status: BudgetStatus;
  compact?: boolean;
};

export const STATUS_COLOR: Record<BudgetStatus, string> = {
  none: "bg-muted-foreground/30",
  ok: "bg-success",
  warning: "bg-chart-4",
  over: "bg-destructive",
};

export const BudgetRow = ({ category, spent, amount, percent, status, compact }: Props) => {
  const { money } = useFormat();
  const { t } = useI18n();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="flex items-center gap-1.5 font-medium">
          {(status === "warning" || status === "over") && (
            <AlertTriangle
              className={cn("size-4", status === "over" ? "text-destructive" : "text-chart-4")}
              aria-label={status === "over" ? t("Over budget") : t("Close to the limit")}
            />
          )}
          {category}
        </span>
        <span className="tabular-nums text-muted-foreground">
          <span className={cn("font-medium text-foreground", status === "over" && "text-destructive")}>
            {money(spent)}
          </span>
          {amount !== null ? ` / ${money(amount)}` : compact ? "" : ` · ${t("no budget")}`}
        </span>
      </div>
      {amount !== null && (
        <Progress
          value={percent}
          label={t("{category} budget", { category })}
          indicatorClassName={STATUS_COLOR[status]}
        />
      )}
    </div>
  );
};
