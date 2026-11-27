import { addMonths, addWeeks, addYears, startOfDay } from "date-fns";

import type { Frequency } from "@/db/recurring";

export function advanceDate(date: Date, frequency: Frequency): Date {
  switch (frequency) {
    case "weekly":
      return addWeeks(date, 1);
    case "monthly":
      return addMonths(date, 1);
    case "yearly":
      return addYears(date, 1);
  }
}

/**
 * Devuelve todas las fechas vencidas (<= today) a partir de nextDate y la siguiente fecha pendiente.
 * `limit` evita bucles enormes si una recurrencia lleva mucho tiempo sin procesarse.
 */
export function collectDueDates(
  nextDate: Date,
  frequency: Frequency,
  today = new Date(),
  limit = 60,
): { dueDates: Date[]; nextDate: Date } {
  const end = startOfDay(today);
  const dueDates: Date[] = [];
  let cursor = nextDate;

  while (startOfDay(cursor) <= end && dueDates.length < limit) {
    dueDates.push(cursor);
    cursor = advanceDate(cursor, frequency);
  }

  return { dueDates, nextDate: cursor };
}

/** Importe aproximado mensual de una recurrencia (para totales). */
export function monthlyEquivalent(amount: number, frequency: Frequency) {
  switch (frequency) {
    case "weekly":
      return (amount * 52) / 12;
    case "monthly":
      return amount;
    case "yearly":
      return amount / 12;
  }
}
