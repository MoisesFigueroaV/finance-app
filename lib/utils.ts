import { twMerge } from "tailwind-merge";
import { type ClassValue, clsx } from "clsx";
import { eachDayOfInterval, format, isSameDay, subDays, type Locale } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
};

export function convertAmountFromMiliunits(amount: number) {
  return amount / 1000;
};

export function convertAmountToMiliunits(amount: number) {
  return Math.round(amount * 1000);
};

export type FormatOptions = {
  currency?: string;
  locale?: string;
};

export const DEFAULT_CURRENCY = "USD";
export const DEFAULT_LOCALE = "en-US";

export function formatCurrency(
  value: number,
  { currency = DEFAULT_CURRENCY, locale = DEFAULT_LOCALE }: FormatOptions = {},
) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export function getCurrencySymbol(
  { currency = DEFAULT_CURRENCY, locale = DEFAULT_LOCALE }: FormatOptions = {},
) {
  const part = new Intl.NumberFormat(locale, { style: "currency", currency })
    .formatToParts(0)
    .find((p) => p.type === "currency");

  return part?.value ?? "$";
};

export function calculatePercentageChange(
  current: number,
  previous: number,
) {
  if (previous === 0) {
    return previous === current ? 0 : 100;
  }

  return ((current - previous) / previous) * 100;
};

export function fillMissingDays(
  activeDays: {
    date: Date,
    income: number;
    expenses: number;
  }[],
  startDate: Date,
  endDate: Date,
) {
  if (activeDays.length === 0) {
    return [];
  }

  const allDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const transactionsByDay = allDays.map((day) => {
    const found = activeDays.find((d) => isSameDay(d.date, day));

    if (found) {
      return found;
    } else {
      return {
        date: day,
        income: 0,
        expenses: 0,
      };
    }
  });

  return transactionsByDay;
};

type Period = {
  from: string | Date | undefined;
  to: string | Date | undefined;
};

export function formatDateRange (period?: Period, locale?: Locale) {
  const options = { locale };
  const defaultTo = new Date();
  const defaultFrom = subDays(defaultTo, 30);

  if (!period?.from) {
    return `${format(defaultFrom, "LLL dd", options)} - ${format(defaultTo, "LLL dd, y", options)}`;
  }

  if (period.to) {
    return `${format(period.from, "LLL dd", options)} - ${format(period.to, "LLL dd, y", options)}`;
  }

  return format(period.from, "LLL dd, y", options);
};

export function formatPercentage(
  value: number,
  options: { addPrefix?: boolean; locale?: string } = {
    addPrefix: false,
  },
) {
  const result = new Intl.NumberFormat(options.locale ?? DEFAULT_LOCALE, {
    style: "percent",
  }).format(value / 100);

  if (options.addPrefix && value > 0) {
    return `+${result}`;
  }

  return result;
};
