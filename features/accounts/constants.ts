import { Banknote, CreditCard, Landmark, LineChart, PiggyBank, type LucideIcon } from "lucide-react";

import type { AccountType } from "@/db/accounts";

export const ACCOUNT_TYPE_META: Record<AccountType, { label: string; icon: LucideIcon }> = {
  bank: { label: "Bank", icon: Landmark },
  card: { label: "Credit card", icon: CreditCard },
  cash: { label: "Cash", icon: Banknote },
  savings: { label: "Savings", icon: PiggyBank },
  investment: { label: "Investment", icon: LineChart },
};
