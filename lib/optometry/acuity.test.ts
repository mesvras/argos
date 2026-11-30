import { describe, expect, test } from "vitest";

import { formatAcuity, isSnellenDenominator, SNELLEN_DENOMINATORS } from "@/lib/optometry/acuity";

describe("acuidade visual", () => {
  test.each([
    [20, "20/20", "1,0"],
    [25, "20/25", "0,8"],
    [30, "20/30", "0,67"],
    [40, "20/40", "0,5"],
    [200, "20/200", "0,1"],
    [400, "20/400", "0,05"],
    [10, "20/10", "2,0"],
    [15, "20/15", "1,33"],
    [50, "20/50", "0,4"],
    [60, "20/60", "0,33"],
    [70, "20/70", "0,29"],
    [80, "20/80", "0,25"],
    [100, "20/100", "0,2"],
    [150, "20/150", "0,13"],
  ] as const)("20/%i em Snellen e decimal", (denominator, snellen, decimal) => {
    expect(formatAcuity(denominator, "snellen")).toBe(snellen);
    expect(formatAcuity(denominator, "decimal")).toBe(decimal);
  });

  test("só denominadores da tabela são válidos", () => {
    expect(isSnellenDenominator(20)).toBe(true);
    expect(isSnellenDenominator(35)).toBe(false);
    expect(SNELLEN_DENOMINATORS).toContain(400);
  });
});
