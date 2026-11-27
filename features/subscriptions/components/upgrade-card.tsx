"use client";

import { Sparkles } from "lucide-react";

import { useGetSubscription } from "@/features/subscriptions/api/use-get-subscription";
import { useSubscriptionModal } from "@/features/subscriptions/hooks/use-subscription-modal";

import { Button } from "@/components/ui/button";

export const UpgradeCard = () => {
  const { data: subscription, isLoading } = useGetSubscription();
  const { onOpen } = useSubscriptionModal();

  if (isLoading || (subscription && subscription.status !== "expired")) {
    return null;
  }

  return (
    <div className="rounded-xl border bg-linear-to-br from-accent to-background p-4">
      <div className="mb-3 flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Sparkles className="size-4" />
      </div>
      <p className="text-sm font-medium">Upgrade to Pro</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Unlock all chart types, bank sync and more.
      </p>
      <Button size="sm" className="mt-3 w-full" onClick={onOpen}>
        Upgrade
      </Button>
    </div>
  );
};
