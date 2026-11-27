import {
  DEFAULT_LANGUAGE,
  isLanguage,
  translate,
  type Language,
  type Translate,
} from "@/lib/i18n";

/** Idioma actual leído de <html lang>, para código fuera de componentes (toasts de mutaciones) */
export const currentLanguage = (): Language => {
  if (typeof document === "undefined") return DEFAULT_LANGUAGE;
  const lang = document.documentElement.lang;
  return isLanguage(lang) ? lang : DEFAULT_LANGUAGE;
};

export const tt: Translate = (key, vars) => translate(currentLanguage(), key, vars);
