"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { useClerk, useUser } from "@clerk/nextjs";
import { Languages, Laptop, Moon, Sun, type LucideIcon } from "lucide-react";

import { useGetSubscription } from "@/features/subscriptions/api/use-get-subscription";
import { SubscriptionCheckout } from "@/features/subscriptions/components/subscription-checkout";
import { useGetSettings } from "@/features/settings/api/use-get-settings";
import { useUpdateSettings } from "@/features/settings/api/use-update-settings";
import { useFormat } from "@/features/settings/hooks/use-format";

import { BILLING_ENABLED } from "@/lib/billing";
import { CURRENCIES, LOCALES } from "@/lib/preferences";
import { LANGUAGES, isLanguage, type MessageKey } from "@/lib/i18n";
import { useI18n } from "@/providers/i18n-provider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const THEMES: { value: string; label: MessageKey; icon: LucideIcon }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Laptop },
];

// Evita desajustes de hidratación: el tema solo se conoce en el cliente
const useIsClient = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

const LOCALE_ITEMS = LOCALES.map((l) => ({ value: l.code, label: l.label }));

const RegionalCard = () => {
  const { data: settings, isLoading } = useGetSettings();
  const update = useUpdateSettings();
  const { money, date } = useFormat();
  const { t, lang, setLanguage } = useI18n();

  // Nombre de cada moneda en el idioma de la interfaz
  const currencyNames = new Intl.DisplayNames([lang], { type: "currency" });
  const currencyItems = CURRENCIES.map((c) => ({
    value: c.code,
    label: `${c.code} · ${currencyNames.of(c.code) ?? c.label}`,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("Language & region")}</CardTitle>
        <CardDescription>
          {t("How the app talks to you and how amounts and dates are displayed.")}
        </CardDescription>
      </CardHeader>
      <CardContent className="divide-y">
        <SettingRow title={t("Language")} description={t("Language of menus, buttons and messages.")}>
          <Select
            items={LANGUAGES}
            value={lang}
            onValueChange={(value) => isLanguage(value) && setLanguage(value)}
          >
            <SelectTrigger className="w-full sm:w-64" aria-label={t("Language")}>
              <Languages className="text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingRow>
        <SettingRow title={t("Currency")} description={t("Used for every amount you see and enter.")}>
          <Select
            items={currencyItems}
            value={settings?.currency ?? null}
            onValueChange={(currency) => currency && update.mutate({ currency })}
            disabled={isLoading || update.isPending}
          >
            <SelectTrigger className="w-full sm:w-64" aria-label={t("Currency")}>
              <SelectValue placeholder={t("Currency")} />
            </SelectTrigger>
            <SelectContent>
              {currencyItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingRow>
        <SettingRow title={t("Regional format")} description={t("Number separators and date order.")}>
          <Select
            items={LOCALE_ITEMS}
            value={settings?.locale ?? null}
            onValueChange={(locale) => locale && update.mutate({ locale })}
            disabled={isLoading || update.isPending}
          >
            <SelectTrigger className="w-full sm:w-64" aria-label={t("Regional format")}>
              <SelectValue placeholder={t("Region")} />
            </SelectTrigger>
            <SelectContent>
              {LOCALE_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingRow>
        <div className="pt-4 text-sm text-muted-foreground">
          {t("Preview:")}{" "}
          <span className="font-medium text-foreground tabular-nums">{money(-1234.5)}</span>
          {" · "}
          <span className="font-medium text-foreground">{date(new Date(), "PPP")}</span>
        </div>
      </CardContent>
    </Card>
  );
};

const SettingRow = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col gap-3 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
    <div className="space-y-0.5">
      <p className="text-sm font-medium">{title}</p>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
    {children}
  </div>
);

export const SettingsView = () => {
  const isClient = useIsClient();
  const { theme, setTheme } = useTheme();
  const { user, isLoaded } = useUser();
  const { openUserProfile } = useClerk();
  const { t } = useI18n();

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("Profile")}</CardTitle>
          <CardDescription>{t("Your personal information and security.")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {isLoaded && user ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={user.imageUrl}
                  alt=""
                  className="size-11 rounded-full object-cover ring-1 ring-border"
                />
                <div>
                  <p className="text-sm font-medium">
                    {user.fullName || user.username || t("Your account")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {user.primaryEmailAddress?.emailAddress}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Skeleton className="size-11 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-44" />
                </div>
              </div>
            )}
            <Button variant="outline" onClick={() => openUserProfile()}>
              {t("Manage account")}
            </Button>
          </div>
        </CardContent>
      </Card>

      <RegionalCard />

      <Card>
        <CardHeader>
          <CardTitle>{t("Appearance")}</CardTitle>
          <CardDescription>{t("Choose how My Finance looks on this device.")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            role="radiogroup"
            aria-label={t("Theme")}
            className="grid grid-cols-3 gap-3 sm:max-w-md"
          >
            {THEMES.map(({ value, label, icon: Icon }) => {
              const isSelected = isClient && theme === value;

              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setTheme(value)}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-xl border bg-background p-4 text-sm font-medium transition-colors",
                    "hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected && "border-primary bg-accent text-accent-foreground"
                  )}
                >
                  <Icon className="size-5" />
                  {t(label)}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {BILLING_ENABLED && <PlanCard />}
    </div>
  );
};

const PlanCard = () => {
  const { data: subscription, isLoading: isLoadingSubscription } =
    useGetSubscription();

  const isActive = !!subscription && subscription.status !== "expired";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Plan</CardTitle>
        <CardDescription>Your subscription and billing.</CardDescription>
      </CardHeader>
      <CardContent>
        <SettingRow
          title="Current plan"
          description={
            isActive
              ? "You have access to every feature."
              : "Upgrade to unlock bank sync, CSV import and all chart types."
          }
        >
          <div className="flex items-center gap-3">
            {isLoadingSubscription ? (
              <Skeleton className="h-5 w-14" />
            ) : (
              <Badge variant={isActive ? "default" : "secondary"}>
                {isActive ? "Pro" : "Free"}
              </Badge>
            )}
            <SubscriptionCheckout />
          </div>
        </SettingRow>
      </CardContent>
    </Card>
  );
};
