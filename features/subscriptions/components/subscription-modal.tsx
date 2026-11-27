"use client";

import { CheckCircle2, Sparkles } from "lucide-react";

import { useCheckoutSubscription } from "@/features/subscriptions/api/use-checkout-subscription";
import { useSubscriptionModal } from "@/features/subscriptions/hooks/use-subscription-modal";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const FEATURES = [
  "Bank account syncing",
  "Upload CSV files",
  "Different chart types",
];

export const SubscriptionModal = () => {
  const checkout = useCheckoutSubscription();
  const { isOpen, onClose } = useSubscriptionModal();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader className="items-center text-center">
          <span className="mb-2 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Sparkles className="size-5" />
          </span>
          <DialogTitle>Upgrade to a paid plan</DialogTitle>
          <DialogDescription>
            Unlock more features to manage your finances.
          </DialogDescription>
        </DialogHeader>
        <ul className="space-y-2.5 rounded-lg border bg-muted/40 p-4">
          {FEATURES.map((feature) => (
            <li key={feature} className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="size-4 text-primary" />
              {feature}
            </li>
          ))}
        </ul>
        <DialogFooter>
          <Button
            className="w-full"
            disabled={checkout.isPending}
            onClick={() => checkout.mutate()}
          >
            Upgrade
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
