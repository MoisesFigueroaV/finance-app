"use client";

import { useState } from "react";
import { format, subDays } from "date-fns";
import { DateRange } from "react-day-picker";
import { CalendarIcon, ChevronDown } from "lucide-react";
import qs from "query-string";
import {
  useRouter,
  usePathname,
  useSearchParams,
} from "next/navigation";

import { useI18n } from "@/providers/i18n-provider";
import { useFormat } from "@/features/settings/hooks/use-format";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverClose,
} from "@/components/ui/popover";

export const DateFilter = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useI18n();
  const { dateRange, dateLocale } = useFormat();

  const params = useSearchParams();
  const accountId = params.get("accountId");
  const from = params.get("from") || "";
  const to = params.get("to") || "";

  const defaultTo = new Date();
  const defaultFrom = subDays(defaultTo, 30);

  const paramState = {
    from: from ? new Date(from) : defaultFrom,
    to: to ? new Date(to) : defaultTo,
  };

  const [date, setDate] = useState<DateRange | undefined>(
    paramState
  );

  const pushToUrl = (dateRange: DateRange | undefined) => {
    const query = {
      from: format(dateRange?.from || defaultFrom, "yyyy-MM-dd"),
      to: format(dateRange?.to || defaultTo, "yyyy-MM-dd"),
      accountId,
    };

    const url = qs.stringifyUrl(
      {
        url: pathname,
        query,
      },
      { skipEmptyString: true, skipNull: true }
    );

    router.push(url);
  };

  const onReset = () => {
    setDate(undefined);
    pushToUrl(undefined);
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            className="h-9 w-full justify-start bg-card px-3 font-normal sm:w-auto"
          >
            <CalendarIcon className="text-muted-foreground" />
            <span>{dateRange(paramState)}</span>
            <ChevronDown className="ml-auto text-muted-foreground sm:ml-1" />
          </Button>
        }
      />
      <PopoverContent
        className="lg:w-auto w-full p-0"
        align="start"
      >
        <Calendar
          autoFocus
          mode="range"
          locale={dateLocale}
          defaultMonth={date?.from}
          selected={date}
          onSelect={setDate}
          numberOfMonths={2}
        />
        <div className="p-4 w-full flex items-center gap-x-2">
          <PopoverClose
            render={
              <Button
                onClick={onReset}
                disabled={!date?.from || !date?.to}
                className="w-full"
                variant="outline"
              >
                {t("Reset")}
              </Button>
            }
          />
          <PopoverClose
            render={
              <Button
                onClick={() => pushToUrl(date)}
                disabled={!date?.from || !date?.to}
                className="w-full"
              >
                {t("Apply")}
              </Button>
            }
          />
        </div>
      </PopoverContent>
    </Popover>
  );
};
