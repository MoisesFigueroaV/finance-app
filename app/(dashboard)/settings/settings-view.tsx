"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { useClerk, useUser } from "@clerk/nextjs";
import { Laptop, Moon, Sun, type LucideIcon } from "lucide-react";

import { useGetSubscription } from "@/features/subscriptions/api/use-get-subscription";
import { SubscriptionCheckout } from "@/features/subscriptions/components/subscription-checkout";
import { useGetSettings } from "@/features/settings/api/use-get-settings";
import { useUpdateSettings } from "@/features/settings/api/use-update-settings";
import { useFormat } from "@/features/settings/hooks/use-format";

import { BILLING_ENABLED } from "@/lib/billing";
import { CURRENCIES, LOCALES } from "@/lib/preferences";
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

const THEMES: { value: string; label: string; icon: LucideIcon }[] = [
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

const CURRENCY_ITEMS = CURRENCIES.map((c) => ({ value: c.code, label: `${c.code} · ${c.label}` }));
const LOCALE_ITEMS = LOCALES.map((l) => ({ value: l.code, label: l.label }));

const RegionalCard = () => {
  const { data: settings, isLoading } = useGetSettings();
  const update = useUpdateSettings();
  const { money, date } = useFormat();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Currency & region</CardTitle>
        <CardDescription>
          How amounts and dates are displayed across the app.
        </CardDescription>
      </CardHeader>
      <CardContent className="divide-y">
        <SettingRow title="Currency" description="Used for every amount you see and enter.">
          <Select
            items={CURRENCY_ITEMS}
            value={settings?.currency ?? null}
            onValueChange={(currency) => currency && update.mutate({ currency })}
            disabled={isLoading || update.isPending}
          >
            <SelectTrigger className="w-full sm:w-64" aria-label="Currency">
              <SelectValue placeholder="Currency" />
            </SelectTrigger>
            <SelectContent>
              {CURRENCY_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingRow>
        <SettingRow title="Regional format" description="Number separators, date format and month names.">
          <Select
            items={LOCALE_ITEMS}
            value={settings?.locale ?? null}
            onValueChange={(locale) => locale && update.mutate({ locale })}
            disabled={isLoading || update.isPending}
          >
            <SelectTrigger className="w-full sm:w-64" aria-label="Regional format">
              <SelectValue placeholder="Region" />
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
          Preview:{" "}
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

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your personal information and security.</CardDescription>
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
                    {user.fullName || user.username || "Your account"}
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
              Manage account
            </Button>
          </div>
        </CardContent>
      </Card>

      <RegionalCard />

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose how Finance looks on this device.</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            role="radiogroup"
            aria-label="Theme"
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
                  {label}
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
