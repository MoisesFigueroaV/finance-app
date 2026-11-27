import { toast } from "sonner";
import { tt } from "@/lib/i18n/client";
import { InferRequestType, InferResponseType } from "hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { client } from "@/lib/hono";

type ResponseType = InferResponseType<typeof client.api.transactions["bulk-create"]["$post"], 200>;
type RequestType = InferRequestType<typeof client.api.transactions["bulk-create"]["$post"]>["json"];

export const useBulkCreateTransactions = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    ResponseType,
    Error,
    RequestType
  >({
    mutationFn: async (json) => {
      const response = await client.api.transactions["bulk-create"]["$post"]({ json });

      if (!response.ok) {
        throw new Error("Failed to create transactions");
      }

      return await response.json();
    },
    onSuccess: (result) => {
      const created = result.data.length;
      const details = [
        result.skipped > 0 &&
          tt(result.skipped === 1 ? "1 duplicate skipped" : "{count} duplicates skipped", { count: result.skipped }),
        result.categorized > 0 && tt("{count} auto-categorized", { count: result.categorized }),
      ].filter(Boolean);
      const summary = tt(created === 1 ? "1 transaction imported" : "{count} transactions imported", { count: created });
      toast.success(details.length ? `${summary} · ${details.join(" · ")}` : summary);
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
    onError: () => {
      toast.error(tt("Failed to create transactions"));
    },
  });

  return mutation;
};
