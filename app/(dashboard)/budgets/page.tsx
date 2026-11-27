import type { Metadata } from "next";

import { getTranslations } from "@/lib/i18n/server";

import { BudgetsView } from "./budgets-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("Budgets") };
}

export default function BudgetsPage() {
  return <BudgetsView />;
}
