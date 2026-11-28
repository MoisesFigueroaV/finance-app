"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CheckCircle2, Circle, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type { MessageKey } from "@/lib/i18n";
import { useI18n } from "@/providers/i18n-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { useOnboarding } from "@/features/onboarding/use-onboarding";
import { useGetAccounts } from "@/features/accounts/api/use-get-accounts";
import { useNewAccount } from "@/features/accounts/hooks/use-new-account";
import { useGetCategories } from "@/features/categories/api/use-get-categories";
import { useNewCategories } from "@/features/categories/hooks/use-new-categories";
import { useGetAllTransactions } from "@/features/transactions/api/use-get-all-transactions";
import { useNewTransaction } from "@/features/transactions/hooks/use-new-transaction";
import { useGetBudgets } from "@/features/budgets/api/use-get-budgets";
import { useGetGoals } from "@/features/goals/api/use-goals";
import { useGoalSheet } from "@/features/goals/hooks/use-goal-sheet";

type Task = {
  id: string;
  title: MessageKey;
  description: MessageKey;
  done: boolean;
  action: { label: MessageKey; onClick?: () => void; href?: string };
};

const useIsClient = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

/** Lista de primeros pasos: se marca sola según lo que el usuario ya creó */
export const GettingStarted = () => {
  const { t } = useI18n();
  const isClient = useIsClient();
  const { checklistDismissed, dismissChecklist } = useOnboarding();

  const accounts = useGetAccounts();
  const categories = useGetCategories();
  const transactions = useGetAllTransactions();
  const budgets = useGetBudgets();
  const goals = useGetGoals();

  const newAccount = useNewAccount();
  const newCategory = useNewCategories();
  const newTransaction = useNewTransaction();
  const goalSheet = useGoalSheet();

  const isLoading = [accounts, categories, transactions, budgets, goals].some((q) => q.isLoading);

  if (!isClient || checklistDismissed || isLoading) {
    return null;
  }

  const tasks: Task[] = [
    {
      id: "account",
      title: "Create your first account",
      description: "Your bank account, card or cash. Add the balance it has today.",
      done: (accounts.data?.length ?? 0) > 0,
      action: { label: "Create account", onClick: newAccount.onOpen },
    },
    {
      id: "category",
      title: "Add a category",
      description: "For example Food, Rent or Salary, to group your transactions.",
      done: (categories.data?.length ?? 0) > 0,
      action: { label: "Create category", onClick: newCategory.onOpen },
    },
    {
      id: "transaction",
      title: "Record a transaction",
      description: "Add one by hand, or import a CSV from your bank in Transactions.",
      done: (transactions.data?.length ?? 0) > 0,
      action: { label: "Add transaction", onClick: newTransaction.onOpen },
    },
    {
      id: "budget",
      title: "Set a budget",
      description: "Give a category a monthly limit and get a warning before you go over.",
      done: (budgets.data?.items ?? []).some((item) => item.amount !== null),
      action: { label: "Go to budgets", href: "/budgets" },
    },
    {
      id: "goal",
      title: "Create a savings goal",
      description: "An emergency fund, a trip… see how much to save each month.",
      done: (goals.data?.length ?? 0) > 0,
      action: { label: "Create goal", onClick: () => goalSheet.onOpen() },
    },
  ];

  const completed = tasks.filter((task) => task.done).length;

  if (completed === tasks.length) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">{t("Getting started")}</CardTitle>
        <CardDescription>
          {t("{done} of {total} done. Follow these steps to get the most out of the app.", {
            done: completed,
            total: tasks.length,
          })}
        </CardDescription>
        <CardAction>
          <Button variant="ghost" size="icon-sm" aria-label={t("Hide")} title={t("Hide")} onClick={dismissChecklist}>
            <X />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        <Progress value={(completed / tasks.length) * 100} label={t("Getting started")} />
        <ol className="divide-y">
          {tasks.map((task) => (
            <li key={task.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 gap-3">
                {task.done ? (
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
                ) : (
                  <Circle className="mt-0.5 size-5 shrink-0 text-muted-foreground/50" />
                )}
                <div className="space-y-0.5">
                  <p className={cn("text-sm font-medium", task.done && "text-muted-foreground line-through")}>
                    {t(task.title)}
                  </p>
                  {!task.done && <p className="text-sm text-muted-foreground">{t(task.description)}</p>}
                </div>
              </div>
              {!task.done &&
                (task.action.href ? (
                  <Link
                    href={task.action.href}
                    className={buttonVariants({ variant: "outline", size: "sm", className: "self-start sm:self-auto" })}
                  >
                    {t(task.action.label)}
                  </Link>
                ) : (
                  <Button variant="outline" size="sm" className="self-start sm:self-auto" onClick={task.action.onClick}>
                    {t(task.action.label)}
                  </Button>
                ))}
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
};
