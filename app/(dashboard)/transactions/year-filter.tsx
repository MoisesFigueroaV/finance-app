"use client";

import { CalendarDays } from "lucide-react";
import { useI18n } from "@/providers/i18n-provider";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Cuántos años hacia atrás se ofrecen en el selector
const YEARS_BACK = 5;

export const YearFilter = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { t } = useI18n();

  const currentYear = new Date().getFullYear();
  const items = [
    { value: "all", label: t("All years") },
    ...Array.from({ length: YEARS_BACK + 1 }, (_, i) => {
      const year = String(currentYear - i);
      return { value: year, label: year };
    }),
  ];

  // El año seleccionado se deduce de from/to en la URL
  const from = params.get("from");
  const to = params.get("to");
  const year = from ? from.slice(0, 4) : "";
  const selected =
    from && to && from === `${year}-01-01` && to === `${year}-12-31`
      ? year
      : "all";

  const onChange = (value: string | null) => {
    if (!value) return;

    const query = new URLSearchParams(params.toString());

    if (value === "all") {
      query.delete("from");
      query.delete("to");
    } else {
      query.set("from", `${value}-01-01`);
      query.set("to", `${value}-12-31`);
    }

    const qs = query.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <Select items={items} value={selected} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-full bg-card sm:w-auto sm:min-w-36" aria-label={t("Filter by year")}>
        <CalendarDays className="text-muted-foreground" />
        <SelectValue />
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
