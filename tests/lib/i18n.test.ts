import { describe, expect, it } from "vitest";

import { translate, translateDynamic } from "@/lib/i18n";
import { es } from "@/lib/i18n/es";

describe("translate", () => {
  it("devuelve el texto en inglés tal cual", () => {
    expect(translate("en", "Overview")).toBe("Overview");
  });

  it("traduce e interpola variables", () => {
    expect(translate("es", "Overview")).toBe("Resumen");
    expect(translate("es", "Page {page} of {pages}", { page: 2, pages: 5 })).toBe("Página 2 de 5");
    expect(translate("en", "Page {page} of {pages}", { page: 2, pages: 5 })).toBe("Page 2 of 5");
  });

  it("deja igual un texto desconocido", () => {
    expect(translateDynamic("es", "Add a name")).toBe("Agrega un nombre");
    expect(translateDynamic("es", "Some server error")).toBe("Some server error");
  });

  it("mantiene las mismas variables en ambos idiomas", () => {
    const vars = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const [en, translated] of Object.entries(es)) {
      expect(vars(translated), en).toEqual(vars(en));
    }
  });
});
