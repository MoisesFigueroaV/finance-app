import { useQuery } from "@tanstack/react-query";

import { client } from "@/lib/hono";
import { convertAmountFromMiliunits } from "@/lib/utils";

export const BUDGET_WARNING = 80;

export type BudgetStatus = "none" | "ok" | "warning" | "over";

export const getBudgetStatus = (spent: number, amount: number | null): BudgetStatus => {
  if (!amount) return "none";
  const pct = (spent / amount) * 100;
  if (pct >= 100) return "over";
  if (pct >= BUDGET_WARNING) return "warning";
  return "ok";
};

export const useGetBudgets = () => {
  return useQuery({
    queryKey: ["budgets"],
    queryFn: async () => {
      const response = await client.api.budgets.$get();

      if (!response.ok) {
        throw new Error("Failed to fetch budgets");
      }

      const { data, period } = await response.json();

      return {
        period,
        items: data.map((item) => {
          const amount = item.amount === null ? null : convertAmountFromMiliunits(item.amount);
          const spent = convertAmountFromMiliunits(item.spent);
          return {
            ...item,
            amount,
            spent,
            percent: amount ? (spent / amount) * 100 : 0,
            status: getBudgetStatus(spent, amount),
          };
        }),
      };
    },
  });
};
