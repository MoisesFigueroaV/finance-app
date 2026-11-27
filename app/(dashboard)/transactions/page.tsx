import { Suspense } from "react";
import type { Metadata } from "next";

import { TablePageLoading } from "@/components/table-page-loading";
import { TransactionsView } from "./transactions-view";

export const metadata: Metadata = {
  title: "Transactions",
};

export default function TransactionsPage() {
  return (
    <Suspense fallback={<TablePageLoading />}>
      <TransactionsView />
    </Suspense>
  );
}
