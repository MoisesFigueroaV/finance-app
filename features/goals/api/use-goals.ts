import { toast } from "sonner";
import { tt } from "@/lib/i18n/client";
import { InferRequestType } from "hono";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { client } from "@/lib/hono";
import { convertAmountFromMiliunits, convertAmountToMiliunits } from "@/lib/utils";

export type GoalInput = InferRequestType<typeof client.api.goals.$post>["json"];

export const useGetGoals = () =>
  useQuery({
    queryKey: ["goals"],
    queryFn: async () => {
      const response = await client.api.goals.$get();
      if (!response.ok) throw new Error("Failed to fetch goals");
      const { data } = await response.json();
      return data.map((goal) => ({
        ...goal,
        targetAmount: convertAmountFromMiliunits(goal.targetAmount),
        savedAmount: convertAmountFromMiliunits(goal.savedAmount),
        targetDate: goal.targetDate ? new Date(goal.targetDate) : null,
      }));
    },
  });

export type Goal = NonNullable<ReturnType<typeof useGetGoals>["data"]>[number];

const useInvalidateGoals = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["goals"] });
};

export const useCreateGoal = () => {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: async (json: GoalInput) => {
      const response = await client.api.goals.$post({ json });
      if (!response.ok) throw new Error("Failed to create goal");
      return await response.json();
    },
    onSuccess: () => {
      toast.success(tt("Goal created"));
      invalidate();
    },
    onError: () => toast.error(tt("Failed to create goal")),
  });
};

export const useEditGoal = (id?: string) => {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: async (json: Partial<GoalInput>) => {
      const response = await client.api.goals[":id"].$patch({ param: { id: id! }, json });
      if (!response.ok) throw new Error("Failed to update goal");
      return await response.json();
    },
    onSuccess: () => {
      toast.success(tt("Goal updated"));
      invalidate();
    },
    onError: () => toast.error(tt("Failed to update goal")),
  });
};

export const useDeleteGoal = (id?: string) => {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: async () => {
      const response = await client.api.goals[":id"].$delete({ param: { id: id! } });
      if (!response.ok) throw new Error("Failed to delete goal");
      return await response.json();
    },
    onSuccess: () => {
      toast.success(tt("Goal deleted"));
      invalidate();
    },
    onError: () => toast.error(tt("Failed to delete goal")),
  });
};

export const useContributeGoal = () => {
  const invalidate = useInvalidateGoals();
  return useMutation({
    mutationFn: async ({ id, amount }: { id: string; amount: number }) => {
      const response = await client.api.goals[":id"].contribute.$post({
        param: { id },
        json: { amount: convertAmountToMiliunits(amount) },
      });
      if (!response.ok) throw new Error("Failed to update goal");
      return await response.json();
    },
    onSuccess: (_data, { amount }) => {
      toast.success(amount >= 0 ? tt("Contribution added") : tt("Withdrawal recorded"));
      invalidate();
    },
    onError: () => toast.error(tt("Failed to update goal")),
  });
};
