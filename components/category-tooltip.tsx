import type { TooltipProps } from "recharts";

import { useFormat } from "@/features/settings/hooks/use-format";
import { useI18n } from "@/providers/i18n-provider";
import { Separator } from "@/components/ui/separator";

interface CategoryDatum {
  name?: string;
  value?: number;
}

type CategoryTooltipProps = TooltipProps<number, string> & {
  payload?: Array<{
    value?: number;
    payload?: CategoryDatum;
  }>;
};

export const CategoryTooltip = ({ active, payload }: CategoryTooltipProps) => {
  const { money } = useFormat();
  const { t } = useI18n();

  if (!active || !payload || payload.length === 0) return null;

  const firstItem = payload[0];
  const name = firstItem?.payload?.name ?? "";
  const value = Number(firstItem?.value ?? 0);

  return (
    <div className="rounded-lg bg-popover text-popover-foreground shadow-md border overflow-hidden">
      <div className="text-sm p-2 px-3 bg-muted text-muted-foreground">
        {name}
      </div>
      <Separator />
      <div className="p-2 px-3 space-y-1">
        <div className="flex items-center justify-between gap-x-4">
          <div className="flex items-center gap-x-2">
            <div className="size-1.5 bg-chart-3 rounded-full" />
            <p className="text-sm text-muted-foreground">{t("Expenses")}</p>
          </div>
          <p className="text-sm text-right font-medium tabular-nums">
            {money(value * -1)}
          </p>
        </div>
      </div>
    </div>
  );
};
