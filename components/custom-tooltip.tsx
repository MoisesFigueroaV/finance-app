import { format } from "date-fns";
import type { TooltipProps } from "recharts";

import { formatCurrency } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

interface ChartDatum {
  date: string | number | Date;
  income?: number;
  expenses?: number;
}

type CustomTooltipProps = TooltipProps<number, string> & {
  payload?: Array<{
    value?: number;
    payload?: ChartDatum;
  }>;
};

export const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (!active || !payload || payload.length < 2) return null;

  const rawDate = payload[0]?.payload?.date;
  const income = Number(payload[0]?.value ?? 0);
  const expenses = Number(payload[1]?.value ?? 0);

  if (!rawDate) return null;

  return (
    <div className="rounded-lg bg-popover text-popover-foreground shadow-md border overflow-hidden">
      <div className="text-sm p-2 px-3 bg-muted text-muted-foreground">
        {format(new Date(rawDate), "MMM dd, yyyy")}
      </div>
      <Separator />
      <div className="p-2 px-3 space-y-1">
        <div className="flex items-center justify-between gap-x-4">
          <div className="flex items-center gap-x-2">
            <div className="size-1.5 bg-chart-1 rounded-full" />
            <p className="text-sm text-muted-foreground">Income</p>
          </div>
          <p className="text-sm text-right font-medium tabular-nums">
            {formatCurrency(income)}
          </p>
        </div>
        <div className="flex items-center justify-between gap-x-4">
          <div className="flex items-center gap-x-2">
            <div className="size-1.5 bg-chart-3 rounded-full" />
            <p className="text-sm text-muted-foreground">Expenses</p>
          </div>
          <p className="text-sm text-right font-medium tabular-nums">
            {formatCurrency(expenses * -1)}
          </p>
        </div>
      </div>
    </div>
  );
};
