"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { useClerk, useUser } from "@clerk/nextjs";
import { Laptop, Moon, Sun, type LucideIcon } from "lucide-react";

import { useGetSubscription } from "@/features/subscriptions/api/use-get-subscription";
import { SubscriptionCheckout } from "@/features/subscriptions/components/subscription-checkout";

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

const SettingRow = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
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
  const { data: subscription, isLoading: isLoadingSubscription } =
    useGetSubscription();

  const isActive = !!subscription && subscription.status !== "expired";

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
    </div>
  );
};
