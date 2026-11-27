import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { useFormat } from "@/features/settings/hooks/use-format";
import { useI18n } from "@/providers/i18n-provider";
import { CountUp } from "@/components/count-up";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

const iconBoxVariant = cva(
  "flex size-10 shrink-0 items-center justify-center rounded-xl",
  {
    variants: {
      variant: {
        default: "bg-primary/10 text-primary",
        success: "bg-success/12 text-success",
        danger: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

interface DataCardProps extends VariantProps<typeof iconBoxVariant> {
  icon: LucideIcon;
  title: string;
  value?: number;
  dateRange: string;
  percentageChange?: number;
  /** Para gastos, una subida es negativa */
  invertTrend?: boolean;
  /** Oculta la comparación con el periodo anterior */
  hideTrend?: boolean;
}

export const DataCard = ({
  icon: Icon,
  title,
  value = 0,
  variant,
  dateRange,
  percentageChange = 0,
  invertTrend = false,
  hideTrend = false,
}: DataCardProps) => {
  const { money, percent } = useFormat();
  const { t } = useI18n();
  const isUp = percentageChange > 0;
  const isGood = invertTrend ? percentageChange < 0 : percentageChange > 0;
  const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight;

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-xs text-muted-foreground/80 line-clamp-1">
              {dateRange}
            </p>
          </div>
          <div className={cn(iconBoxVariant({ variant }))}>
            <Icon className="size-5" />
          </div>
        </div>
        <p className="text-3xl font-semibold tracking-tight tabular-nums line-clamp-1 break-all">
          <CountUp
            preserveValue
            start={0}
            end={value}
            decimals={2}
            decimalPlaces={2}
            formattingFn={money}
          />
        </p>
        {hideTrend ? (
          <p className="text-sm text-muted-foreground">{t("Initial balances + all transactions")}</p>
        ) : (
          <div className="flex items-center gap-2 text-sm">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums",
                percentageChange === 0 && "bg-muted text-muted-foreground",
                percentageChange !== 0 && isGood && "bg-success/12 text-success",
                percentageChange !== 0 && !isGood && "bg-destructive/12 text-destructive",
              )}
            >
              {percentageChange !== 0 && <TrendIcon className="size-3.5" />}
              {percent(percentageChange, true)}
            </span>
            <span className="text-muted-foreground">{t("vs. last period")}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export const DataCardLoading = () => {
  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="size-10 rounded-xl" />
        </div>
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-5 w-36" />
      </CardContent>
    </Card>
  );
};
