"use client";

import { useFormat } from "@/features/settings/hooks/use-format";
import { useI18n } from "@/providers/i18n-provider";

import { CalendarIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { Calendar } from "@/components/ui/calendar";

type Props = {
  value?: Date;
  onChange?: (date?: Date) => void;
  disabled?: boolean;
};

export const DatePicker = ({
  value,
  onChange,
  disabled,
}: Props) => {
  const { date, dateLocale } = useFormat();
  const { t } = useI18n();

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            disabled={disabled}
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal",
              !value && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 size-4" />

            {value ? (
              date(value, "PPP")
            ) : (
              <span>{t("Pick a date")}</span>
            )}
          </Button>
        }
      />

      <PopoverContent
        align="start"
        sideOffset={4}
        className="w-auto p-0"
      >
        <Calendar
          mode="single"
          locale={dateLocale}
          selected={value}
          onSelect={onChange}
          disabled={disabled}
        />
      </PopoverContent>
    </Popover>
  );
};
