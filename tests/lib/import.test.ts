import { describe, expect, it } from "vitest";

import { parseImportAmount, parseImportDate, transactionFingerprint } from "@/lib/import";

describe("parseImportDate", () => {
  it.each([
    ["2026-03-15 10:30:00", "2026-03-15"],
    ["2026-03-15", "2026-03-15"],
    ["2026/03/15", "2026-03-15"],
    ["15/03/2026", "2026-03-15"],
    ["15.03.2026", "2026-03-15"],
    ["Mar 15, 2026", "2026-03-15"],
  ])("parses %s", (input, expected) => {
    const date = parseImportDate(input);
    expect(date).not.toBeNull();
    expect(date!.toISOString().slice(0, 10)).toBe(expected);
  });

  it("prefers day-first for ambiguous slash dates", () => {
    expect(parseImportDate("03/04/2026")!.toISOString().slice(0, 10)).toBe("2026-04-03");
  });

  it("falls back to month-first when day-first is impossible", () => {
    expect(parseImportDate("12/31/2026")!.toISOString().slice(0, 10)).toBe("2026-12-31");
  });

  it("rejects garbage", () => {
    expect(parseImportDate("")).toBeNull();
    expect(parseImportDate("not a date")).toBeNull();
  });
});

describe("parseImportAmount", () => {
  it.each([
    ["12.50", 12.5],
    ["-12.50", -12.5],
    ["1,234.56", 1234.56],
    ["1.234,56", 1234.56],
    ["$ -45.00", -45],
    ["(45.00)", -45],
    ["12,5", 12.5],
  ])("parses %s", (input, expected) => {
    expect(parseImportAmount(input)).toBeCloseTo(expected);
  });

  it("returns NaN for invalid input", () => {
    expect(parseImportAmount("")).toBeNaN();
    expect(parseImportAmount("abc")).toBeNaN();
    expect(parseImportAmount("-")).toBeNaN();
  });
});

describe("transactionFingerprint", () => {
  it("ignores payee case/whitespace and time of day", () => {
    const a = transactionFingerprint({
      accountId: "acc",
      date: new Date("2026-01-05T08:00:00Z"),
      amount: -1000,
      payee: " Netflix ",
    });
    const b = transactionFingerprint({
      accountId: "acc",
      date: new Date("2026-01-05T20:00:00Z"),
      amount: -1000,
      payee: "netflix",
    });
    expect(a).toBe(b);
  });
});
