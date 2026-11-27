import { differenceInCalendarMonths, startOfDay } from "date-fns";

/** Progreso 0–100 de una meta. */
export function goalProgress(saved: number, target: number) {
  if (target <= 0) return 0;
  return Math.min(100, Math.max(0, (saved / target) * 100));
}

/** Cuánto hay que ahorrar al mes para llegar a la meta en la fecha objetivo. */
export function monthlyContributionNeeded(
  saved: number,
  target: number,
  targetDate: Date | null,
  today = new Date(),
) {
  const remaining = Math.max(0, target - saved);
  if (!targetDate || remaining === 0) return null;

  const months = differenceInCalendarMonths(startOfDay(targetDate), startOfDay(today));
  return months <= 0 ? remaining : remaining / months;
}
