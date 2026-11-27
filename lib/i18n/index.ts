import { es } from "./es";

/**
 * Traducciones: las claves son el texto en inglés y `es.ts` tiene la versión en español.
 * En inglés se devuelve la clave tal cual. Si falta una traducción, TypeScript avisa.
 */
export type Language = "es" | "en";
export type MessageKey = keyof typeof es;
export type TranslateVars = Record<string, string | number>;
export type Translate = (key: MessageKey, vars?: TranslateVars) => string;

export const LANG_COOKIE = "lang";
export const DEFAULT_LANGUAGE: Language = "en";

export const LANGUAGES: { value: Language; label: string }[] = [
  { value: "es", label: "Español" },
  { value: "en", label: "English" },
];

export const isLanguage = (value: unknown): value is Language =>
  value === "es" || value === "en";

const interpolate = (text: string, vars?: TranslateVars) =>
  vars
    ? text.replace(/\{(\w+)\}/g, (match, name: string) =>
        name in vars ? String(vars[name]) : match,
      )
    : text;

export const translate = (
  lang: Language,
  key: MessageKey,
  vars?: TranslateVars,
): string => interpolate(lang === "es" ? es[key] : key, vars);

/** Para textos que llegan en tiempo de ejecución (errores de validación, etc.) */
export const translateDynamic = (lang: Language, text: string): string =>
  lang === "es" && text in es ? es[text as MessageKey] : text;
