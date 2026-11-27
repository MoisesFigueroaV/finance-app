import { BILLING_ENABLED } from "@/lib/billing";
import { useGetSubscription } from "@/features/subscriptions/api/use-get-subscription";
import { useSubscriptionModal } from "@/features/subscriptions/hooks/use-subscription-modal";

export const usePaywall = () => {
  const subscriptionModal = useSubscriptionModal();
  const {
    data: subscription,
    isLoading: isLoadingSubscription,
  } = useGetSubscription();

  const shouldBlock =
    BILLING_ENABLED && (!subscription || subscription.status === "expired");

  return {
    isLoading: isLoadingSubscription,
    shouldBlock,
    triggerPaywall: () => {
      subscriptionModal.onOpen();
    },
  };
};
