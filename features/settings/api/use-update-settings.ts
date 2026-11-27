import { toast } from "sonner";
import { tt } from "@/lib/i18n/client";
import { InferRequestType } from "hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { client } from "@/lib/hono";

type RequestType = InferRequestType<typeof client.api.settings.$patch>["json"];

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (json: RequestType) => {
      const response = await client.api.settings.$patch({ json });

      if (!response.ok) {
        throw new Error("Failed to update settings");
      }

      const { data } = await response.json();
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["settings"], data);
      toast.success(tt("Preferences saved"));
    },
    onError: () => {
      toast.error(tt("Failed to save preferences"));
    },
  });
};
