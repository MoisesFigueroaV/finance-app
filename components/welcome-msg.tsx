"use client";

import { useUser } from "@clerk/nextjs";

import { useI18n } from "@/providers/i18n-provider";

export const WelcomeMsg = () => {
  const { user, isLoaded } = useUser();
  const { t } = useI18n();
  const name = isLoaded ? user?.firstName : null;

  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight">
        {name ? t("Welcome back, {name}", { name }) : t("Welcome back")} 👋
      </h1>
      <p className="text-sm text-muted-foreground">
        {t("Here's your financial overview.")}
      </p>
    </div>
  );
};
