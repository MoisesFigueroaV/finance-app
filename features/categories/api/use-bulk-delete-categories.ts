import { InferRequestType, InferResponseType } from "hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { tt } from "@/lib/i18n/client";

import { client } from "@/lib/hono";

type BulkDeleteRequest = typeof client.api.categories["bulk-delete"]["$post"];

type ResponseType = InferResponseType<BulkDeleteRequest>;
type RequestType = InferRequestType<BulkDeleteRequest>["json"];

export const useBulkDeleteCategories = () => {
  const queryClient = useQueryClient();

  return useMutation<ResponseType, Error, RequestType>({
    mutationFn: async (json) => {
      const response = await client.api.categories["bulk-delete"].$post({ json });

      if (!response.ok) {
        throw new Error("Failed to delete categories");
      }

      return await response.json();
    },
    onSuccess: () => {
      toast.success(tt("Categories deleted"));
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
    onError: () => {
      toast.error(tt("Failed to delete categories"));
    },
  });
};
