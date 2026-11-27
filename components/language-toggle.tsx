"use client";

import { Languages } from "lucide-react";

import { useI18n } from "@/providers/i18n-provider";
import { Button } from "@/components/ui/button";

/** Cambia entre inglés y español con un clic */
export const LanguageToggle = () => {
  const { lang, setLanguage } = useI18n();
  const next = lang === "en" ? "es" : "en";

  return (
    <Button
      variant="ghost"
      size="sm"
      className="gap-1.5 font-medium"
      onClick={() => setLanguage(next)}
      aria-label={next === "es" ? "Cambiar a español" : "Switch to English"}
      title={next === "es" ? "Cambiar a español" : "Switch to English"}
    >
      <Languages />
      {next === "es" ? "Español" : "English"}
    </Button>
  );
};
