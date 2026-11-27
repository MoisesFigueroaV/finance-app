import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferResponseType } from "hono";
import { toast } from "sonner";
import { tt } from "@/lib/i18n/client";

import { client } from "@/lib/hono";

type ResponseType = InferResponseType<
  typeof client.api.categories[":id"]["$delete"]
>;

export const useDeleteCategories = (id?: string) => {
  const queryClient = useQueryClient();

  const mutation = useMutation<ResponseType, Error>({
    mutationFn: async () => {
      const response = await client.api.categories[":id"]["$delete"]({
        param: { id },
      });

      if (!response.ok) {
        throw new Error("Failed to delete category");
      }

      return await response.json();
    },
    onSuccess: () => {
      toast.success(tt("Category deleted"));
      queryClient.invalidateQueries({ queryKey: ["category", { id }] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
    onError: () => {
      toast.error(tt("Failed to delete category"));
    },
  });

  return mutation;
};
