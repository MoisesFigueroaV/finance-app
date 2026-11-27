"use client";

import { differenceInCalendarDays } from "date-fns";
import { CalendarClock, Plus, Repeat } from "lucide-react";

import { useGetRecurringList, useToggleRecurring } from "@/features/recurring/api/use-recurring";
import { useRecurringSheet } from "@/features/recurring/hooks/use-recurring-sheet";
import { FREQUENCY_LABEL } from "@/features/recurring/constants";
import { useFormat } from "@/features/settings/hooks/use-format";
import { monthlyEquivalent } from "@/lib/recurring";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { TablePageLoading } from "@/components/table-page-loading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const RecurringView = () => {
  const { data = [], isLoading } = useGetRecurringList();
  const sheet = useRecurringSheet();
  const toggle = useToggleRecurring();
  const { money, date } = useFormat();

  if (isLoading) {
    return <TablePageLoading />;
  }

  const active = data.filter((item) => item.active);
  const monthlyIncome = active
    .filter((i) => i.amount > 0)
    .reduce((sum, i) => sum + monthlyEquivalent(i.amount, i.frequency), 0);
  const monthlyExpenses = active
    .filter((i) => i.amount < 0)
    .reduce((sum, i) => sum + monthlyEquivalent(i.amount, i.frequency), 0);

  const today = new Date();
  const upcoming = active.filter((i) => differenceInCalendarDays(new Date(i.nextDate), today) <= 30);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recurring"
        description="Subscriptions, bills and income that repeat automatically."
      >
        <Button className="h-9" onClick={() => sheet.onOpen()}>
          <Plus />
          New recurring
        </Button>
      </PageHeader>

      {data.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Repeat}
              title="No recurring transactions yet"
              description="Add your rent, subscriptions or salary and they'll be logged for you."
              action={
                <Button onClick={() => sheet.onOpen()}>
                  <Plus />
                  New recurring
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="space-y-1">
                <p className="text-sm text-muted-foreground">Monthly recurring income</p>
                <p className="text-2xl font-semibold tabular-nums text-success">{money(monthlyIncome)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-1">
                <p className="text-sm text-muted-foreground">Monthly recurring expenses</p>
                <p className="text-2xl font-semibold tabular-nums text-destructive">{money(monthlyExpenses)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-1">
                <p className="text-sm text-muted-foreground">Due in the next 30 days</p>
                <p className="text-2xl font-semibold tabular-nums">{upcoming.length}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All recurring transactions</CardTitle>
              <CardDescription>Sorted by next date. Pause one to stop generating it.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {data.map((item) => {
                  const days = differenceInCalendarDays(new Date(item.nextDate), today);

                  return (
                    <li key={item.id} className="flex items-center gap-4 py-3">
                      <span className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex">
                        <CalendarClock className="size-5" />
                      </span>
                      <button
                        type="button"
                        onClick={() => sheet.onOpen(item.id)}
                        className="min-w-0 flex-1 text-left outline-none focus-visible:underline"
                      >
                        <p className={cn("truncate font-medium", !item.active && "text-muted-foreground line-through")}>
                          {item.payee}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {FREQUENCY_LABEL[item.frequency]} · {item.account}
                          {item.category ? ` · ${item.category}` : ""}
                        </p>
                      </button>
                      <div className="hidden text-right text-sm sm:block">
                        <p className="text-muted-foreground">Next</p>
                        <p className="font-medium">
                          {date(item.nextDate, "PP")}
                          {item.active && days >= 0 && days <= 7 && (
                            <Badge variant="secondary" className="ml-2">
                              {days === 0 ? "Today" : `in ${days}d`}
                            </Badge>
                          )}
                        </p>
                      </div>
                      <Badge
                        variant={item.amount < 0 ? "destructive" : "success"}
                        className="tabular-nums"
                      >
                        {money(item.amount)}
                      </Badge>
                      <Switch
                        checked={item.active}
                        onCheckedChange={(checked) => toggle.mutate({ id: item.id, active: checked })}
                        aria-label={item.active ? `Pause ${item.payee}` : `Resume ${item.payee}`}
                      />
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};
