import { describe, expect, it } from "vitest";

import { toCsv } from "@/lib/csv";
import { goalProgress, monthlyContributionNeeded } from "@/lib/goals";

describe("toCsv", () => {
  it("escapes quotes, commas and newlines", () => {
    const csv = toCsv(["a", "b"], [["x,y", 'say "hi"'], ["line\nbreak", null]]);
    expect(csv).toBe('a,b\r\n"x,y","say ""hi"""\r\n"line\nbreak",');
  });

  it("neutralizes spreadsheet formulas but keeps negative numbers", () => {
    const csv = toCsv(["v"], [["=SUM(A1)"], ["-12.50"]]);
    expect(csv).toBe("v\r\n'=SUM(A1)\r\n-12.50");
  });
});

describe("goals", () => {
  it("clamps progress between 0 and 100", () => {
    expect(goalProgress(50, 200)).toBe(25);
    expect(goalProgress(300, 200)).toBe(100);
    expect(goalProgress(10, 0)).toBe(0);
  });

  it("computes the monthly contribution needed", () => {
    const today = new Date("2026-01-15");
    expect(monthlyContributionNeeded(200, 1200, new Date("2026-11-01"), today)).toBe(100);
    expect(monthlyContributionNeeded(200, 1200, null, today)).toBeNull();
    expect(monthlyContributionNeeded(1200, 1200, new Date("2026-11-01"), today)).toBeNull();
    // Fecha ya pasada: hay que aportar todo lo que falta
    expect(monthlyContributionNeeded(200, 1200, new Date("2025-12-01"), today)).toBe(1000);
  });
});
