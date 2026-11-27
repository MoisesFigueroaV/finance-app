"use client";

import { useCallback, useMemo } from "react";
import { format as formatDateFns } from "date-fns";
import { enGB, enUS, es, type Locale } from "date-fns/locale";

import { useI18n } from "@/providers/i18n-provider";
import { useGetSettings } from "@/features/settings/api/use-get-settings";
import {
  DEFAULT_CURRENCY,
  DEFAULT_LOCALE,
  formatCurrency,
  formatDateRange,
  formatPercentage,
  getCurrencySymbol,
} from "@/lib/utils";

/**
 * Los nombres de meses y días siguen el idioma de la interfaz;
 * números, moneda y orden de la fecha siguen la región elegida en Ajustes.
 */
const getDateLocale = (lang: string, locale: string): Locale => {
  if (lang === "es") return es;
  return locale === "en-GB" ? enGB : enUS;
};

/** Formateadores que respetan la moneda y el formato regional del usuario. */
export const useFormat = () => {
  const { lang } = useI18n();
  const { data } = useGetSettings();
  const currency = data?.currency ?? DEFAULT_CURRENCY;
  const locale = data?.locale ?? DEFAULT_LOCALE;
  const dateLocale = getDateLocale(lang, locale);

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

  const dateRange = useCallback(
    (period?: { from?: string | Date; to?: string | Date }) =>
      formatDateRange(
        {
          from: period?.from ? new Date(period.from) : undefined,
          to: period?.to ? new Date(period.to) : undefined,
        },
        dateLocale,
      ),
    [dateLocale],
  );

  const symbol = useMemo(() => getCurrencySymbol({ currency, locale }), [currency, locale]);

  return { money, percent, date, dateRange, symbol, currency, locale, dateLocale };
};
