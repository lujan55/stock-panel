import { describe, expect, it } from "vitest";
import { fillDays, niceMax } from "../chart";
import { formatMoney, parseMoneyToCents, TRANSITIONS } from "../format";

describe("parseMoneyToCents", () => {
  it.each([
    ["6500", 650_000],
    ["6.500", 650_000],
    ["6.500,50", 650_050],
    ["1.234.567,8", 123_456_780],
    ["1234.5", 123_450],
    ["1,234.50", 123_450],
    ["$ 3.800", 380_000],
    ["0,99", 99],
  ])("%s → %i centavos", (input, cents) => {
    expect(parseMoneyToCents(input)).toBe(cents);
  });

  it.each(["", "abc", "12,345,6", "-5", "1.2.3,4,5", "10,999"])("rechaza %j", (input) => {
    expect(parseMoneyToCents(input)).toBeNull();
  });
});

describe("formatMoney", () => {
  it("usa formato argentino", () => {
    expect(formatMoney(650_050).replace(/\s/g, " ")).toBe("$ 6.500,50");
  });
});

describe("TRANSITIONS", () => {
  it("los estados finales no tienen salida", () => {
    expect(TRANSITIONS.shipped).toEqual([]);
    expect(TRANSITIONS.cancelled).toEqual([]);
  });
  it("un pedido pendiente no se puede enviar sin pagar", () => {
    expect(TRANSITIONS.pending).not.toContain("shipped");
  });
});

describe("fillDays", () => {
  it("completa con ceros los días sin ventas, incluyendo los extremos", () => {
    const out = fillDays([{ day: "2026-12-02", orders: 3, revenueCents: 900 }], "2026-12-01", "2026-12-03");
    expect(out).toEqual([
      { day: "2026-12-01", orders: 0, revenueCents: 0 },
      { day: "2026-12-02", orders: 3, revenueCents: 900 },
      { day: "2026-12-03", orders: 0, revenueCents: 0 },
    ]);
  });
  it("cruza fin de mes", () => {
    expect(fillDays([], "2026-11-29", "2026-12-02").map((d) => d.day)).toEqual([
      "2026-11-29",
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
    ]);
  });
});

describe("niceMax", () => {
  it.each([
    [0, 1],
    [7, 10],
    [140_000, 200_000],
    [230, 250],
    [4_100, 5_000],
    [1_000, 1_000],
  ])("%i → %i", (value, expected) => {
    expect(niceMax(value)).toBe(expected);
  });
});
