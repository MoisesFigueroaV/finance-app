import { Suspense } from "react";
import type { Metadata } from "next";

import { getTranslations } from "@/lib/i18n/server";

import { TablePageLoading } from "@/components/table-page-loading";
import { TransactionsView } from "./transactions-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("Transactions") };
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<TablePageLoading />}>
      <TransactionsView />
    </Suspense>
  );
}
