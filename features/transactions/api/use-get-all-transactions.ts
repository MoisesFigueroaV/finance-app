import { useQuery } from "@tanstack/react-query";

import { client } from "@/lib/hono";

/** Todas las transacciones del usuario, sin filtros (búsqueda ⌘K y primeros pasos). */
export const useGetAllTransactions = (enabled = true) =>
  useQuery({
    enabled,
    queryKey: ["transactions", { from: "", to: "", accountId: "", scope: "all" }],
    staleTime: 60_000,
    queryFn: async () => {
      const response = await client.api.transactions.$get({ query: {} });
      if (!response.ok) throw new Error("Failed to fetch transactions");
      const { data } = await response.json();
      return data;
    },
  });
