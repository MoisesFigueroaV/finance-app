import { toast } from "sonner";
import { tt } from "@/lib/i18n/client";
import { InferRequestType } from "hono";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { client } from "@/lib/hono";
import { convertAmountFromMiliunits } from "@/lib/utils";

export type RecurringInput = InferRequestType<typeof client.api.recurring.$post>["json"];

const useInvalidate = () => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["recurring"] });
  };
};

export const useGetRecurringList = () =>
  useQuery({
    queryKey: ["recurring"],
    queryFn: async () => {
      const response = await client.api.recurring.$get();
      if (!response.ok) throw new Error("Failed to fetch recurring transactions");
      const { data } = await response.json();
      return data.map((item) => ({
        ...item,
        amount: convertAmountFromMiliunits(item.amount),
      }));
    },
  });

export const useGetRecurring = (id?: string) =>
  useQuery({
    enabled: !!id,
    queryKey: ["recurring", { id }],
    queryFn: async () => {
      const response = await client.api.recurring[":id"].$get({ param: { id: id! } });
      if (!response.ok) throw new Error("Failed to fetch recurring transaction");
      const { data } = await response.json();
      return data;
    },
  });

export const useCreateRecurring = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (json: RecurringInput) => {
      const response = await client.api.recurring.$post({ json });
      if (!response.ok) throw new Error("Failed to create");
      return await response.json();
    },
    onSuccess: () => {
      toast.success(tt("Recurring transaction created"));
      invalidate();
    },
    onError: () => toast.error(tt("Failed to create recurring transaction")),
  });
};

export const useEditRecurring = (id?: string) => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (json: Partial<RecurringInput>) => {
      const response = await client.api.recurring[":id"].$patch({ param: { id: id! }, json });
      if (!response.ok) throw new Error("Failed to update");
      return await response.json();
    },
    onSuccess: () => {
      toast.success(tt("Recurring transaction updated"));
      invalidate();
    },
    onError: () => toast.error(tt("Failed to update recurring transaction")),
  });
};

export const useToggleRecurring = () => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }) => {
      const response = await client.api.recurring[":id"].$patch({ param: { id }, json: { active } });
      if (!response.ok) throw new Error("Failed to update");
      return await response.json();
    },
    onSuccess: invalidate,
    onError: () => toast.error(tt("Failed to update recurring transaction")),
  });
};

export const useDeleteRecurring = (id?: string) => {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async () => {
      const response = await client.api.recurring[":id"].$delete({ param: { id: id! } });
      if (!response.ok) throw new Error("Failed to delete");
      return await response.json();
    },
    onSuccess: () => {
      toast.success(tt("Recurring transaction deleted"));
      invalidate();
    },
    onError: () => toast.error(tt("Failed to delete recurring transaction")),
  });
};

export const useProcessRecurring = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const response = await client.api.recurring.process.$post();
      if (!response.ok) throw new Error("Failed to process recurring transactions");
      const { data } = await response.json();
      return data;
    },
    onSuccess: ({ created }) => {
      if (created === 0) return;
      toast.success(
        tt(created === 1 ? "1 recurring transaction added" : "{count} recurring transactions added", { count: created }),
      );
      for (const key of ["recurring", "transactions", "summary", "accounts", "budgets"]) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
  });
};
