import type { Metadata } from "next";

import { getTranslations } from "@/lib/i18n/server";

import { GoalsView } from "./goals-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("Goals") };
}

export default function GoalsPage() {
  return <GoalsView />;
}
