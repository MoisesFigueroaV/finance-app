import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { SettingsView } from "./settings-view";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your profile, appearance and plan."
      />
      <SettingsView />
    </div>
  );
}
