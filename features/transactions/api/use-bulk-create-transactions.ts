import { toast } from "sonner";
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
        result.skipped > 0 && `${result.skipped} duplicate${result.skipped === 1 ? "" : "s"} skipped`,
        result.categorized > 0 && `${result.categorized} auto-categorized`,
      ].filter(Boolean);
      toast.success(
        `${created} transaction${created === 1 ? "" : "s"} imported${details.length ? ` · ${details.join(" · ")}` : ""}`,
      );
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
    onError: () => {
      toast.error("Failed to create transactions");
    },
  });

  return mutation;
};
