import type { Frequency } from "@/db/recurring";
import type { MessageKey } from "@/lib/i18n";

export const FREQUENCY_LABEL: Record<Frequency, MessageKey> = {
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
};
