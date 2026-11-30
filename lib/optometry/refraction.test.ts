import { describe, expect, test } from "vitest";

import {
  formatAddition,
  formatAxis,
  formatCylinder,
  formatMillimeters,
  formatSphere,
  normalizeAxis,
  parseAxis,
  parseDiopter,
  parseMillimeters,
  MILLIMETER_LIMITS,
  toCanonical,
  toConvention,
  transpose,
  validateRefraction,
  type Refraction,
} from "@/lib/optometry/refraction";

const M = "−";
const rx = (sphere: number | null, cylinder: number | null, axis: number | null, addition: number | null = null): Refraction => ({ sphere, cylinder, axis, addition });

describe("parseDiopter", () => {
  test.each([
    ["+1,25", 1.25],
    ["-0,75", -0.75],
    [`${M}2,50`, -2.5],
    ["1.5", 1.5],
    ["plano", 0],
    ["PL", 0],
    ["0", 0],
    ["-0", 0],
    ["", null],
    [",5", 0.5],
    ["1,", 1],
    ["+0", 0],
    [" 1,25 ", 1.25],
    ["- 1,25", -1.25],
    ["\u20131,25", -1.25],
    ["Plano", 0],
  ])("aceita %s", (input, expected) => {
    expect(parseDiopter(input)).toEqual({ ok: true, value: expected });
  });

  test.each(["1,30", "abc", "+-1", "1,255", "100", "\u2212", "+", "1,25 D"])("rejeita %s", (input) => {
    expect(parseDiopter(input).ok).toBe(false);
  });
});

describe("parseAxis", () => {
  test("0 é escrito como 180", () => expect(parseAxis("0")).toEqual({ ok: true, value: 180 }));
  test("aceita sufixo de grau", () => expect(parseAxis("90°")).toEqual({ ok: true, value: 90 }));
  test.each(["181", "45,5", "-10", "abc"])("rejeita %s", (input) => expect(parseAxis(input).ok).toBe(false));
});

describe("formatação por coluna", () => {
  test("esfera: sinal explícito e Plano no zero", () => {
    expect(formatSphere(1.25)).toBe("+1,25");
    expect(formatSphere(-0.75)).toBe(`${M}0,75`);
    expect(formatSphere(0)).toBe("Plano");
    expect(formatSphere(null)).toBe("");
  });

  test("cilindro e adição vazios no zero", () => {
    expect(formatCylinder(0)).toBe("");
    expect(formatCylinder(-0.5)).toBe(`${M}0,50`);
    expect(formatAddition(0)).toBe("");
    expect(formatAddition(2)).toBe("+2,00");
  });

  test("eixo com grau e milímetros com uma casa", () => {
    expect(formatAxis(90)).toBe("90°");
    expect(formatAxis(0)).toBe("180°");
    expect(formatSphere(-0)).toBe("Plano");
    expect(formatMillimeters(31.5)).toBe("31,5 mm");
  });
});

describe("transposição", () => {
  test("cilindro positivo para negativo", () => {
    expect(transpose(rx(-1.5, 0.5, 180))).toEqual(rx(-1, -0.5, 90));
  });

  test("cilindro negativo para positivo", () => {
    expect(transpose(rx(-1, -0.5, 90))).toEqual(rx(-1.5, 0.5, 180));
  });

  test("ida e volta devolve a receita original", () => {
    const original = rx(2.25, -1.75, 135, 1.5);
    expect(transpose(transpose(original))).toEqual(original);
  });

  test("eixo dá a volta em 180", () => {
    expect(transpose(rx(0, -1, 120)).axis).toBe(30);
    expect(transpose(rx(0, -1, 90)).axis).toBe(180);
    expect(normalizeAxis(270)).toBe(90);
    expect(normalizeAxis(0)).toBe(180);
  });

  test("adição não muda", () => {
    expect(transpose(rx(1, 1, 45, 2)).addition).toBe(2);
  });

  test("cilindro sem eixo também troca de convenção", () => {
    expect(transpose(rx(-1.5, 0.5, null))).toEqual(rx(-1, -0.5, null));
    expect(toCanonical(rx(-1.5, 0.5, null)).cylinder).toBe(-0.5);
  });

  test("ida e volta entre convenções preserva a receita canônica", () => {
    const canonical = rx(-2, -1.25, 15, 1);
    expect(toCanonical(toConvention(canonical, "plus"))).toEqual(canonical);
  });

  test("sem cilindro não transpõe", () => {
    expect(transpose(rx(1, 0, null))).toEqual(rx(1, 0, null));
  });

  test("forma canônica é sempre cilindro negativo", () => {
    expect(toCanonical(rx(-1.5, 0.5, 180))).toEqual(rx(-1, -0.5, 90));
    expect(toCanonical(rx(-1, -0.5, 90))).toEqual(rx(-1, -0.5, 90));
  });

  test("exibição segue a convenção da clínica", () => {
    const canonical = rx(-1, -0.5, 90);
    expect(toConvention(canonical, "minus")).toEqual(canonical);
    expect(toConvention(canonical, "plus")).toEqual(rx(-1.5, 0.5, 180));
  });
});

describe("validateRefraction", () => {
  test("receita completa é válida", () => {
    expect(validateRefraction(rx(-1, -0.5, 90, 2))).toEqual([]);
  });

  test("cilindro sem eixo bloqueia", () => {
    expect(validateRefraction(rx(-1, -0.5, null))).toEqual([{ field: "axis", message: "Informe o eixo do cilindro" }]);
  });

  test("eixo sem cilindro bloqueia", () => {
    expect(validateRefraction(rx(-1, 0, 90))).toEqual([{ field: "axis", message: "Eixo sem cilindro" }]);
  });

  test("valor fora do passo e eixo 0 são erros", () => {
    const fields = validateRefraction(rx(-1.3, -0.5, 0)).map((i) => i.field);
    expect(fields).toEqual(["sphere", "axis"]);
  });

  test("eixo 0 sem cilindro gera um único erro", () => {
    expect(validateRefraction(rx(-1, null, 0))).toEqual([{ field: "axis", message: "Eixo sem cilindro" }]);
  });

  test("eixo não inteiro é erro", () => {
    expect(validateRefraction(rx(0, -1, 45.5))[0].field).toBe("axis");
  });

  test("limites exatos", () => {
    expect(validateRefraction(rx(30, null, null))).toEqual([]);
    expect(validateRefraction(rx(-30.25, null, null))[0].field).toBe("sphere");
    expect(validateRefraction(rx(0, -10, 90))).toEqual([]);
    expect(validateRefraction(rx(0, null, null, 4))).toEqual([]);
    expect(validateRefraction(rx(0, null, null, 4.25))[0].field).toBe("addition");
    expect(validateRefraction(rx(0, null, null, 0))).toEqual([]);
  });

  test("esfera fora da faixa depois da transposição é erro", () => {
    expect(validateRefraction(rx(28, 4, 90))).toEqual([{ field: "sphere", message: "Esfera fora da faixa após transposição" }]);
  });

  test("valor fora da faixa é erro", () => {
    expect(validateRefraction(rx(-31, null, null))[0].field).toBe("sphere");
  });
});

describe("parseMillimeters", () => {
  test("aceita uma casa e sufixo mm", () => {
    expect(parseMillimeters("31,5", MILLIMETER_LIMITS.dnp)).toEqual({ ok: true, value: 31.5 });
    expect(parseMillimeters("32 mm", MILLIMETER_LIMITS.dnp)).toEqual({ ok: true, value: 32 });
    expect(parseMillimeters("", MILLIMETER_LIMITS.dnp)).toEqual({ ok: true, value: null });
  });

  test("rejeita fora da faixa e duas casas", () => {
    expect(parseMillimeters("50", MILLIMETER_LIMITS.dnp).ok).toBe(false);
    expect(parseMillimeters("31,55", MILLIMETER_LIMITS.dnp).ok).toBe(false);
  });
});
