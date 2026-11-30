import { describe, expect, test } from "vitest";

import { formatCPF, formatDate, formatDecimal, formatTime, formatWithUnit, isValidCPF, maskCPF } from "@/lib/format";

describe("formatação pt-BR", () => {
  test("decimal com vírgula e sinal tipográfico", () => {
    expect(formatDecimal(11.8)).toBe("11,8");
    expect(formatDecimal(-0.5, 2)).toBe("−0,50");
    expect(formatDecimal(1234.5)).toBe("1234,5");
  });

  test("unidade separada por espaço inseparável", () => {
    expect(formatWithUnit(16, "mmHg", 0)).toBe("16 mmHg");
  });

  test("data dd/mm/aaaa sem deslocamento de fuso", () => {
    expect(formatDate("2026-03-01")).toBe("01/03/2026");
    expect(formatDate(new Date("2026-12-31T23:30:00-03:00"))).toBe("31/12/2026");
  });

  test("hora HH:mm em 24 horas", () => {
    expect(formatTime(new Date("2026-03-01T17:05:00-03:00"))).toBe("17:05");
  });

  test("CPF mascarado por padrão e completo só quando pedido", () => {
    expect(maskCPF("123.456.789-09")).toBe("***.456.789-**");
    expect(maskCPF("12345678909")).toBe("***.456.789-**");
    expect(formatCPF("12345678909")).toBe("123.456.789-09");
    expect(maskCPF("123")).toBe("—");
    expect(formatCPF(null)).toBe("—");
    expect(maskCPF(undefined)).toBe("—");
  });

  test("dígitos verificadores do CPF", () => {
    expect(isValidCPF("529.982.247-25")).toBe(true);
    expect(isValidCPF("529.982.247-24")).toBe(false);
    expect(isValidCPF("111.111.111-11")).toBe(false);
    expect(isValidCPF(null)).toBe(false);
  });

  test("zero negativo não mostra sinal", () => {
    expect(formatDecimal(-0, 2)).toBe("0,00");
    expect(formatDecimal(-0.001, 2)).toBe("0,00");
  });

  test("data inválida ou ausente vira travessão", () => {
    expect(formatDate("")).toBe("—");
    expect(formatDate(null)).toBe("—");
    expect(formatDate("ontem")).toBe("—");
    expect(formatTime(new Date(Number.NaN))).toBe("—");
  });

  test("instante UTC é mostrado no horário de São Paulo", () => {
    expect(formatDate("2026-03-01T01:00:00Z")).toBe("28/02/2026");
    expect(formatTime("2026-03-01T01:00:00Z")).toBe("22:00");
  });

  test("data e hora sem fuso são lidas como horário de São Paulo", () => {
    expect(formatTime("2026-03-01T10:00:00")).toBe("10:00");
    expect(formatTime("2026-03-01T23:30")).toBe("23:30");
    expect(formatDate("2026-03-01T23:30")).toBe("01/03/2026");
  });
});
