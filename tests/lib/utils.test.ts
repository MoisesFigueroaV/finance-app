import { describe, expect, it } from "vitest";

import {
  calculatePercentageChange,
  convertAmountFromMiliunits,
  convertAmountToMiliunits,
  fillMissingDays,
  formatCurrency,
  formatPercentage,
  getCurrencySymbol,
} from "@/lib/utils";

describe("miliunits", () => {
  it("round-trips amounts without floating point drift", () => {
    expect(convertAmountToMiliunits(10.12)).toBe(10120);
    expect(convertAmountToMiliunits(0.1 + 0.2)).toBe(300);
    expect(convertAmountFromMiliunits(-12345)).toBe(-12.345);
  });
});

describe("formatCurrency", () => {
  it("defaults to USD / en-US", () => {
    expect(formatCurrency(1234.5)).toBe("$1,234.50");
  });

  it("respects currency and locale", () => {
    // Intl usa espacios especiales (NBSP / NNBSP); se normalizan para comparar
    const eur = formatCurrency(1234.5, { currency: "EUR", locale: "es-ES" }).replace(/\s/g, " ");
    expect(eur).toBe("1234,50 €");
    expect(formatCurrency(-5, { currency: "GBP", locale: "en-GB" })).toBe("-£5.00");
  });

  it("returns the currency symbol", () => {
    expect(getCurrencySymbol({ currency: "EUR", locale: "en-US" })).toBe("€");
    expect(getCurrencySymbol()).toBe("$");
  });
});

describe("calculatePercentageChange", () => {
  it("handles a zero previous value", () => {
    expect(calculatePercentageChange(0, 0)).toBe(0);
    expect(calculatePercentageChange(50, 0)).toBe(100);
  });

  it("computes relative change", () => {
    expect(calculatePercentageChange(150, 100)).toBe(50);
    expect(calculatePercentageChange(-200, -100)).toBe(100);
  });
});

describe("formatPercentage", () => {
  it("adds a + prefix for positive values when asked", () => {
    expect(formatPercentage(25, { addPrefix: true })).toBe("+25%");
    expect(formatPercentage(-10, { addPrefix: true })).toBe("-10%");
    expect(formatPercentage(25)).toBe("25%");
  });
});

describe("fillMissingDays", () => {
  it("returns an empty array when there is no activity", () => {
    expect(fillMissingDays([], new Date("2026-01-01"), new Date("2026-01-03"))).toEqual([]);
  });

  it("fills gaps with zero values", () => {
    const days = fillMissingDays(
      [{ date: new Date("2026-01-02"), income: 10, expenses: 5 }],
      new Date("2026-01-01"),
      new Date("2026-01-03"),
    );

    expect(days).toHaveLength(3);
    expect(days[0]).toMatchObject({ income: 0, expenses: 0 });
    expect(days[1]).toMatchObject({ income: 10, expenses: 5 });
  });
});
