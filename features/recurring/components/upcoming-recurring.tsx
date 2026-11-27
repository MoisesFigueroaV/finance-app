"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { useGetRecurringList } from "@/features/recurring/api/use-recurring";
import { useFormat } from "@/features/settings/hooks/use-format";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/providers/i18n-provider";

export const UpcomingRecurring = () => {
  const { data = [], isLoading } = useGetRecurringList();
  const { money, date } = useFormat();
  const { t } = useI18n();

  const upcoming = data.filter((item) => item.active).slice(0, 5);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base font-semibold">{t("Upcoming recurring")}</CardTitle>
        <CardAction>
          <Link
            href="/recurring"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            {t("View all")} <ArrowRight className="size-3.5" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}
          </div>
        ) : upcoming.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {t("Nothing scheduled.")}{" "}
            <Link href="/recurring" className="font-medium text-primary hover:underline">
              {t("Add a recurring transaction")}
            </Link>
          </p>
        ) : (
          <ul className="divide-y">
            {upcoming.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.payee}</p>
                  <p className="text-xs text-muted-foreground">{date(item.nextDate, "PP")}</p>
                </div>
                <Badge variant={item.amount < 0 ? "destructive" : "success"} className="tabular-nums">
                  {money(item.amount)}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};
