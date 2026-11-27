import type { Metadata } from "next";

import { getTranslations } from "@/lib/i18n/server";

import { PageHeader } from "@/components/page-header";
import { SettingsView } from "./settings-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("Settings") };
}

export default async function SettingsPage() {
  const t = await getTranslations();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Settings")}
        description={t("Manage your profile, appearance and language.")}
      />
      <SettingsView />
    </div>
  );
}
