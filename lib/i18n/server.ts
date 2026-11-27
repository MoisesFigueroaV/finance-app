import { cookies } from "next/headers";

import {
  DEFAULT_LANGUAGE,
  LANG_COOKIE,
  isLanguage,
  translate,
  type Language,
  type Translate,
} from "@/lib/i18n";

/** Idioma elegido con el botón (cookie). Si no hay, inglés. */
export const getLanguage = async (): Promise<Language> => {
  const saved = (await cookies()).get(LANG_COOKIE)?.value;
  return isLanguage(saved) ? saved : DEFAULT_LANGUAGE;
};

export const getTranslations = async (): Promise<Translate> => {
  const lang = await getLanguage();
  return (key, vars) => translate(lang, key, vars);
};
