import { Suspense } from "react";

import { Filters } from "@/components/filters";
import { DataGrid } from "@/components/data-grid";
import { DataCharts } from "@/components/data-charts";
import { WelcomeMsg } from "@/components/welcome-msg";
import { GettingStarted } from "@/features/onboarding/components/getting-started";
import { BudgetOverview } from "@/features/budgets/components/budget-overview";
import { UpcomingRecurring } from "@/features/recurring/components/upcoming-recurring";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <WelcomeMsg />
        <Suspense>
          <Filters />
        </Suspense>
      </div>
      <GettingStarted />
      <Suspense>
        <DataGrid />
        <DataCharts />
      </Suspense>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        <BudgetOverview />
        <UpcomingRecurring />
      </div>
    </div>
  );
}
