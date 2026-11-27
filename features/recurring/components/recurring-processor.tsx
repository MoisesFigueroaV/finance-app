"use client";

import { useEffect, useRef } from "react";

import { useProcessRecurring } from "@/features/recurring/api/use-recurring";

/** Al abrir la app genera las transacciones recurrentes vencidas (una vez por carga). */
export const RecurringProcessor = () => {
  const { mutate } = useProcessRecurring();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;
    mutate();
  }, [mutate]);

  return null;
};
