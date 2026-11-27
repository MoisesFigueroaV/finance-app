"use client";

import CurrencyInput from "react-currency-input-field";
import { Info, MinusCircle, PlusCircle } from "lucide-react";
import { Tooltip } from "@base-ui/react/tooltip";

import { useFormat } from "@/features/settings/hooks/use-format";
import { cn } from "@/lib/utils";
import { useI18n } from "@/providers/i18n-provider";

type Props = {
  value: string;
  onChange: (value: string | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Oculta el texto "income/expense" bajo el campo */
  hideHint?: boolean;
  /** Solo importes positivos (presupuestos, metas): sin botón de signo */
  positiveOnly?: boolean;
};

export const AmountInput = ({
  value,
  onChange,
  placeholder,
  disabled,
  hideHint,
  positiveOnly,
}: Props) => {
  const { symbol } = useFormat();
  const { t } = useI18n();
  const parsedValue = parseFloat(value);
  const isIncome = parsedValue > 0;
  const isExpense = parsedValue < 0;

  const onReverseValue = () => {
    if (!value) return;
    onChange((parseFloat(value) * -1).toString());
  };

  const inputClassName =
    "flex h-9 w-full rounded-lg border border-input bg-transparent py-2 pr-3 text-sm tabular-nums transition-colors placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30";

  if (positiveOnly) {
    return (
      <CurrencyInput
        prefix={symbol}
        className={cn(inputClassName, "pl-3")}
        placeholder={placeholder}
        value={value}
        decimalsLimit={2}
        decimalScale={2}
        allowNegativeValue={false}
        onValueChange={onChange}
        disabled={disabled}
      />
    );
  }

  return (
    <div>
      <div className="relative">
        <Tooltip.Root>
          <Tooltip.Trigger
            render={
              <button
                type="button"
                onClick={onReverseValue}
                aria-label={t("Toggle income or expense")}
                className={cn(
                  "absolute left-1 top-1 flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground transition hover:bg-muted/80",
                  isIncome && "bg-success/15 text-success hover:bg-success/25",
                  isExpense && "bg-destructive/15 text-destructive hover:bg-destructive/25"
                )}
              >
                {!parsedValue && <Info className="size-4" />}
                {isIncome && <PlusCircle className="size-4" />}
                {isExpense && <MinusCircle className="size-4" />}
              </button>
            }
          />
          <Tooltip.Portal>
            <Tooltip.Positioner side="bottom" sideOffset={4}>
              <Tooltip.Popup className="z-50 rounded-md bg-foreground px-2.5 py-1 text-xs text-background shadow-md">
                {t("[+] Income | [-] Expense")}
              </Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>

        <CurrencyInput
          prefix={symbol}
          className={cn(inputClassName, "pl-10")}
          placeholder={placeholder}
          value={value}
          decimalsLimit={2}
          decimalScale={2}
          onValueChange={onChange}
          disabled={disabled}
        />
      </div>
      {!hideHint && (isIncome || isExpense) && (
        <p className="mt-2 text-xs text-muted-foreground">
          {isIncome && t("This will count as income")}
          {isExpense && t("This will count as an expense")}
        </p>
      )}
    </div>
  );
};
