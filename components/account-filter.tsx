"use client";

import qs from "query-string";
import { Wallet } from "lucide-react";
import {
  useRouter,
  usePathname,
  useSearchParams,
} from "next/navigation";

import { useGetSummary } from "@/features/summary/api/use-get-summary";
import { useGetAccounts } from "@/features/accounts/api/use-get-accounts";

import { useI18n } from "@/providers/i18n-provider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const AccountFilter = () => {
  const router = useRouter();
  const { t } = useI18n();
  const pathname = usePathname();

  const params = useSearchParams();
  const accountId = params.get("accountId") || "all";
  const from = params.get("from") || "";
  const to = params.get("to") || "";

  const { isLoading: isLoadingSummary } = useGetSummary();
  const { data: accounts, isLoading: isLoadingAccounts } = useGetAccounts();

  const onChange = (newValue: string | null) => {
    if (!newValue) return;

    const query = {
      accountId: newValue === "all" ? "" : newValue,
      from,
      to,
    };

    const url = qs.stringifyUrl(
      {
        url: pathname,
        query,
      },
      { skipNull: true, skipEmptyString: true }
    );

    router.push(url);
  };

  const items = [
    { value: "all", label: t("All accounts") },
    ...(accounts ?? []).map((account) => ({ value: account.id, label: account.name })),
  ];

  return (
    <Select
      items={items}
      value={accountId}
      onValueChange={onChange}
      disabled={isLoadingAccounts || isLoadingSummary}
    >
      <SelectTrigger className="h-9 w-full bg-card sm:w-auto sm:min-w-44">
        <Wallet className="text-muted-foreground" />
        <SelectValue placeholder={t("Select account")} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
