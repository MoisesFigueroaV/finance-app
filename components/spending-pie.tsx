import { useState } from "react";
import type { MessageKey } from "@/lib/i18n";
import { FileSearch, Loader2, PieChart, Radar, Target } from "lucide-react";

import { useI18n } from "@/providers/i18n-provider";
import { usePaywall } from "@/features/subscriptions/hooks/use-paywall";

import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectValue,
  SelectItem,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { PieVariant } from "@/components/pie-variant";
import { RadarVariant } from "@/components/radar-variant";
import { RadialVariant } from "@/components/radial-variant";
import { Skeleton } from "@/components/ui/skeleton";

const CHART_TYPES: { value: string; label: MessageKey }[] = [
  { value: "pie", label: "Pie chart" },
  { value: "radar", label: "Radar chart" },
  { value: "radial", label: "Radial chart" },
];

type Props = {
  data?: {
    name: string;
    value: number;
  }[];
};

export const SpendingPie = ({ data = [] }: Props) => {
  const [chartType, setChartType] = useState("pie");
  const { shouldBlock, triggerPaywall } = usePaywall();
  const { t } = useI18n();
  const chartTypes = CHART_TYPES.map((item) => ({ ...item, label: t(item.label) }));

  const onTypeChange = (type: string) => {
    if (type !== "pie" && shouldBlock) {
      triggerPaywall();
      return;
    }

    setChartType(type);
  };

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle className="text-base font-semibold line-clamp-1">
          {t("Categories")}
        </CardTitle>
        <Select
          items={chartTypes}
          value={chartType}
          onValueChange={(value) => {
            if (!value) return;
            onTypeChange(value);
          }}
        >
          <SelectTrigger size="sm" className="w-auto">
            <SelectValue placeholder={t("Chart type")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pie">
              <div className="flex items-center">
                <PieChart className="size-4 mr-2 shrink-0" />
                <p className="line-clamp-1">
                  {t("Pie chart")}
                </p>
              </div>
            </SelectItem>
            <SelectItem value="radar">
              <div className="flex items-center">
                <Radar className="size-4 mr-2 shrink-0" />
                <p className="line-clamp-1">
                  {t("Radar chart")}
                </p>
              </div>
            </SelectItem>
            <SelectItem value="radial">
              <div className="flex items-center">
                <Target className="size-4 mr-2 shrink-0" />
                <p className="line-clamp-1">
                  {t("Radial chart")}
                </p>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex flex-col gap-y-3 items-center justify-center h-87.5 w-full text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-muted">
              <FileSearch className="size-5 text-muted-foreground" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium">{t("No data for this period")}</p>
              <p className="text-sm text-muted-foreground">{t("Try another date range or add transactions.")}</p>
            </div>
          </div>
        ) : (
          <>
            {chartType === "pie" && <PieVariant data={data} />}
            {chartType === "radar" && <RadarVariant data={data} />}
            {chartType === "radial" && <RadialVariant data={data} />}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export const SpendingPieLoading = () => {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-8 w-28" />
      </CardHeader>
      <CardContent>
        <div className="h-87.5 w-full flex items-center justify-center">
          <Loader2 className="size-6 text-muted-foreground animate-spin" />
        </div>
      </CardContent>
    </Card>
  );
};
