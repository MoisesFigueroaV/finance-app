"use client";

import { useState } from "react";
import { CheckCircle2, MoreHorizontal, Plus, Target } from "lucide-react";

import { useGetGoals, type Goal } from "@/features/goals/api/use-goals";
import { useGoalSheet } from "@/features/goals/hooks/use-goal-sheet";
import { ContributeDialog } from "@/features/goals/components/contribute-dialog";
import { useFormat } from "@/features/settings/hooks/use-format";
import { goalProgress, monthlyContributionNeeded } from "@/lib/goals";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { TablePageLoading } from "@/components/table-page-loading";
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const GoalCard = ({ goal, onContribute }: { goal: Goal; onContribute: () => void }) => {
  const { money, date, percent } = useFormat();
  const sheet = useGoalSheet();

  const progress = goalProgress(goal.savedAmount, goal.targetAmount);
  const isDone = progress >= 100;
  const monthly = monthlyContributionNeeded(goal.savedAmount, goal.targetAmount, goal.targetDate);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          {isDone && <CheckCircle2 className="size-4 text-success" aria-label="Completed" />}
          {goal.name}
        </CardTitle>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${goal.name}`}
            onClick={() => sheet.onOpen(goal.id)}
          >
            <MoreHorizontal />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-2xl font-semibold tabular-nums">{money(goal.savedAmount)}</p>
          <p className="text-sm text-muted-foreground tabular-nums">of {money(goal.targetAmount)}</p>
        </div>
        <Progress
          value={progress}
          label={`${goal.name} progress`}
          indicatorClassName={isDone ? "bg-success" : undefined}
        />
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>{percent(progress)}</span>
          {goal.targetDate && <span>by {date(goal.targetDate, "PP")}</span>}
        </div>
        {monthly !== null && !isDone && (
          <p className="rounded-lg bg-muted/60 px-3 py-2 text-sm">
            Save <span className="font-medium tabular-nums">{money(monthly)}</span> per month to reach it on time.
          </p>
        )}
      </CardContent>
      <CardFooter>
        <Button variant="outline" className="w-full" onClick={onContribute}>
          Add money
        </Button>
      </CardFooter>
    </Card>
  );
};

export const GoalsView = () => {
  const { data = [], isLoading } = useGetGoals();
  const sheet = useGoalSheet();
  const { money } = useFormat();
  const [contributing, setContributing] = useState<Goal | null>(null);

  if (isLoading) {
    return <TablePageLoading />;
  }

  const totalSaved = data.reduce((sum, g) => sum + g.savedAmount, 0);
  const totalTarget = data.reduce((sum, g) => sum + g.targetAmount, 0);

  return (
    <div className="space-y-6">
      {contributing && (
        <ContributeDialog goal={contributing} onClose={() => setContributing(null)} />
      )}

      <PageHeader
        title="Savings goals"
        description={
          data.length > 0
            ? `${money(totalSaved)} saved of ${money(totalTarget)} across ${data.length} goal${data.length === 1 ? "" : "s"}.`
            : "Set targets and track your progress."
        }
      >
        <Button className="h-9" onClick={() => sheet.onOpen()}>
          <Plus />
          New goal
        </Button>
      </PageHeader>

      {data.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Target}
              title="No goals yet"
              description="An emergency fund, a trip, a new laptop… start with one."
              action={
                <Button onClick={() => sheet.onOpen()}>
                  <Plus />
                  New goal
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((goal) => (
            <GoalCard key={goal.id} goal={goal} onContribute={() => setContributing(goal)} />
          ))}
        </div>
      )}
    </div>
  );
};
