"use client";

import { Logo } from "@/components/logo";
import { Navigation } from "@/components/navigation";
import { BILLING_ENABLED } from "@/lib/billing";
import { useI18n } from "@/providers/i18n-provider";
import { UpgradeCard } from "@/features/subscriptions/components/upgrade-card";

export const Sidebar = () => {
  const { t } = useI18n();

  return (
    <aside className="print:hidden! hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex h-16 items-center px-6">
        <Logo />
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {t("Menu")}
        </p>
        <Navigation />
      </div>
      {BILLING_ENABLED && (
        <div className="p-3">
          <UpgradeCard />
        </div>
      )}
    </aside>
  );
};
