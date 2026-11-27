import type { Metadata } from "next";

import { getTranslations } from "@/lib/i18n/server";

import { RecurringView } from "./recurring-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("Recurring") };
}

export default function RecurringPage() {
  return <RecurringView />;
}
