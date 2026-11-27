"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  LANG_COOKIE,
  translate,
  translateDynamic,
  type Language,
  type MessageKey,
  type Translate,
  type TranslateVars,
} from "@/lib/i18n";

type I18nContextValue = {
  lang: Language;
  t: Translate;
  /** Traduce un texto que no se conoce de antemano; si no hay traducción lo deja igual */
  td: (text: string) => string;
  setLanguage: (lang: Language) => void;
};

const I18nContext = createContext<I18nContextValue | null>(null);

type Props = {
  initialLanguage: Language;
  children: React.ReactNode;
};

export const I18nProvider = ({ initialLanguage, children }: Props) => {
  const router = useRouter();
  const [lang, setLang] = useState(initialLanguage);

  const setLanguage = useCallback(
    (next: Language) => {
      document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.lang = next;
      setLang(next);
      // Vuelve a renderizar lo del servidor (títulos, pantallas de Clerk)
      router.refresh();
    },
    [router],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      t: (key, vars) => translate(lang, key, vars),
      td: (text) => translateDynamic(lang, text),
      setLanguage,
    }),
    [lang, setLanguage],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error("useI18n must be used inside I18nProvider");
  }

  return context;
};

/** Texto traducido como componente, para lugares sin hooks (columnas de tablas, constantes) */
export const T = ({ k, vars }: { k: MessageKey; vars?: TranslateVars }) => {
  const { t } = useI18n();
  return <>{t(k, vars)}</>;
};
