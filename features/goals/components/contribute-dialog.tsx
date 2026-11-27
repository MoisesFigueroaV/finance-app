"use client";

import { useState } from "react";

import { useContributeGoal, type Goal } from "@/features/goals/api/use-goals";

import { cn } from "@/lib/utils";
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
  goal: Goal;
  onClose: () => void;
};

export const ContributeDialog = ({ goal, onClose }: Props) => {
  const [mode, setMode] = useState<"add" | "withdraw">("add");
  const [value, setValue] = useState("");
  const contribute = useContributeGoal();
  const { t } = useI18n();

  const parsed = parseFloat(value);
  const isValid = !Number.isNaN(parsed) && parsed > 0;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{goal.name}</DialogTitle>
          <DialogDescription>{t("Record money you set aside for this goal.")}</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isValid) return;
            contribute.mutate(
              { id: goal.id, amount: mode === "add" ? parsed : -parsed },
              { onSuccess: onClose },
            );
          }}
        >
          <div role="radiogroup" className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
            {(["add", "withdraw"] as const).map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={mode === option}
                onClick={() => setMode(option)}
                className={cn(
                  "rounded-md py-1.5 text-sm font-medium text-muted-foreground transition-colors",
                  mode === option && "bg-background text-foreground shadow-sm",
                )}
              >
                {option === "add" ? t("Add") : t("Withdraw")}
              </button>
            ))}
          </div>
          <Label>{t("Amount")}</Label>
          <AmountInput value={value} onChange={(v) => setValue(v ?? "")} positiveOnly placeholder="0.00" />
          <DialogFooter className="mt-2">
            <Button type="submit" disabled={!isValid || contribute.isPending}>
              {mode === "add" ? t("Add to goal") : t("Withdraw")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
