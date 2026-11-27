import { useQuery } from "@tanstack/react-query";

import { client } from "@/lib/hono";
import { BILLING_ENABLED } from "@/lib/billing";

export const useGetSubscription = () => {
  const query = useQuery({
    queryKey: ["subscription"],
    enabled: BILLING_ENABLED,
    queryFn: async () => {
      const response = await client.api.subscriptions.current.$get();

      if (!response.ok) {
        throw new Error("Failed to fetch subscription");
      }

      const { data } = await response.json();
      return data;
    },
  });

  return query;
};
