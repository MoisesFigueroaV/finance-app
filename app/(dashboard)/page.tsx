import { Suspense } from "react";

import { Filters } from "@/components/filters";
import { DataGrid } from "@/components/data-grid";
import { DataCharts } from "@/components/data-charts";
import { WelcomeMsg } from "@/components/welcome-msg";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <WelcomeMsg />
        <Suspense>
          <Filters />
        </Suspense>
      </div>
      <Suspense>
        <DataGrid />
        <DataCharts />
      </Suspense>
    </div>
  );
}
