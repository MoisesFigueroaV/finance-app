import { describe, expect, it } from "vitest";

import { advanceDate, collectDueDates, monthlyEquivalent } from "@/lib/recurring";

const iso = (d: Date) => d.toISOString().slice(0, 10);

describe("advanceDate", () => {
  it("advances by frequency", () => {
    const start = new Date("2026-01-31T00:00:00Z");
    expect(iso(advanceDate(start, "weekly"))).toBe("2026-02-07");
    expect(iso(advanceDate(start, "monthly"))).toBe("2026-02-28");
    expect(iso(advanceDate(start, "yearly"))).toBe("2027-01-31");
  });
});

describe("collectDueDates", () => {
  it("returns nothing when the next date is in the future", () => {
    const result = collectDueDates(new Date("2026-05-10"), "monthly", new Date("2026-05-01"));
    expect(result.dueDates).toEqual([]);
    expect(iso(result.nextDate)).toBe("2026-05-10");
  });

  it("collects every missed occurrence including today", () => {
    const result = collectDueDates(new Date("2026-01-15"), "monthly", new Date("2026-04-15"));
    expect(result.dueDates.map(iso)).toEqual(["2026-01-15", "2026-02-15", "2026-03-15", "2026-04-15"]);
    expect(iso(result.nextDate)).toBe("2026-05-15");
  });

  it("is capped by the limit", () => {
    const result = collectDueDates(new Date("2020-01-01"), "weekly", new Date("2026-01-01"), 10);
    expect(result.dueDates).toHaveLength(10);
  });
});

describe("monthlyEquivalent", () => {
  it("normalizes to a monthly amount", () => {
    expect(monthlyEquivalent(-1200, "yearly")).toBe(-100);
    expect(monthlyEquivalent(-10, "monthly")).toBe(-10);
    expect(monthlyEquivalent(12, "weekly")).toBe(52);
  });
});
