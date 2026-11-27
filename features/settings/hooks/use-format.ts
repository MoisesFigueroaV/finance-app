"use client";

import { useCallback, useMemo } from "react";
import { format as formatDateFns } from "date-fns";
import { enGB, enUS, es, fr, de, ptBR, type Locale } from "date-fns/locale";

import { useGetSettings } from "@/features/settings/api/use-get-settings";
import {
  DEFAULT_CURRENCY,
  DEFAULT_LOCALE,
  formatCurrency,
  formatPercentage,
  getCurrencySymbol,
} from "@/lib/utils";

const DATE_LOCALES: Record<string, Locale> = {
  "en-US": enUS,
  "en-GB": enGB,
  "pt-BR": ptBR,
  "fr-FR": fr,
  "de-DE": de,
};

const getDateLocale = (locale: string) =>
  DATE_LOCALES[locale] ?? (locale.startsWith("es") ? es : enUS);

/** Formateadores que respetan la moneda y el formato regional del usuario. */
export const useFormat = () => {
  const { data } = useGetSettings();
  const currency = data?.currency ?? DEFAULT_CURRENCY;
  const locale = data?.locale ?? DEFAULT_LOCALE;
  const dateLocale = getDateLocale(locale);

  const money = useCallback(
    (value: number) => formatCurrency(value, { currency, locale }),
    [currency, locale],
  );

  const percent = useCallback(
    (value: number, addPrefix = false) => formatPercentage(value, { addPrefix, locale }),
    [locale],
  );

  const date = useCallback(
    (value: Date | string | number, pattern = "PP") =>
      formatDateFns(new Date(value), pattern, { locale: dateLocale }),
    [dateLocale],
  );

  const symbol = useMemo(() => getCurrencySymbol({ currency, locale }), [currency, locale]);

  return { money, percent, date, symbol, currency, locale, dateLocale };
};
