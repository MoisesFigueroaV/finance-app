"use client";

import { useState } from "react";

import { useDeleteBudget, useSetBudget } from "@/features/budgets/api/use-set-budget";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { AmountInput } from "@/components/amount-input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/providers/i18n-provider";

type Props = {
  categoryId: string;
  category: string;
  amount: number | null;
  onClose: () => void;
};

export const BudgetDialog = ({ categoryId, category, amount, onClose }: Props) => {
  const [value, setValue] = useState(amount ? amount.toString() : "");
  const setBudget = useSetBudget();
  const deleteBudget = useDeleteBudget();
  const { t } = useI18n();

  const parsed = parseFloat(value);
  const isValid = !Number.isNaN(parsed) && parsed > 0;
  const isPending = setBudget.isPending || deleteBudget.isPending;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("Budget for {category}", { category })}</DialogTitle>
          <DialogDescription>
            {t("Monthly spending limit. You'll see a warning at 80%.")}
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isValid) return;
            setBudget.mutate({ categoryId, amount: parsed }, { onSuccess: onClose });
          }}
        >
          <Label htmlFor="budget-amount">{t("Monthly limit")}</Label>
          <AmountInput
            value={value}
            onChange={(v) => setValue(v ?? "")}
            placeholder="0.00"
            positiveOnly
            disabled={isPending}
          />
          <DialogFooter className="mt-4">
            {amount !== null && (
              <Button
                type="button"
                variant="ghost"
                className="sm:mr-auto"
                disabled={isPending}
                onClick={() => deleteBudget.mutate(categoryId, { onSuccess: onClose })}
              >
                {t("Remove budget")}
              </Button>
            )}
            <Button type="submit" disabled={!isValid || isPending}>
              {t("Save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
