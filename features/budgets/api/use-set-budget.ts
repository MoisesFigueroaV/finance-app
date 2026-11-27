import { toast } from "sonner";
import { tt } from "@/lib/i18n/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { client } from "@/lib/hono";
import { convertAmountToMiliunits } from "@/lib/utils";

export const useSetBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ categoryId, amount }: { categoryId: string; amount: number }) => {
      const response = await client.api.budgets[":categoryId"].$put({
        param: { categoryId },
        json: { amount: convertAmountToMiliunits(amount) },
      });

      if (!response.ok) {
        throw new Error("Failed to save budget");
      }

      return await response.json();
    },
    onSuccess: () => {
      toast.success(tt("Budget saved"));
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
    onError: () => {
      toast.error(tt("Failed to save budget"));
    },
  });
};

export const useDeleteBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (categoryId: string) => {
      const response = await client.api.budgets[":categoryId"].$delete({
        param: { categoryId },
      });

      if (!response.ok) {
        throw new Error("Failed to remove budget");
      }

      return await response.json();
    },
    onSuccess: () => {
      toast.success(tt("Budget removed"));
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
    onError: () => {
      toast.error(tt("Failed to remove budget"));
    },
  });
};
