import { describe, expect, test } from "vitest";

import { getStatus, STATUS, UNKNOWN_STATUS } from "@/lib/status";

describe("mapa de status", () => {
  const entries = Object.entries(STATUS).flatMap(([domain, map]) =>
    Object.entries(map).map(([key, def]) => [`${domain}.${key}`, def] as const)
  );

  test.each(entries)("%s tem rótulo, tom e ícone", (_, def) => {
    expect(def.label.length).toBeGreaterThan(0);
    expect(["neutral", "info", "success", "warning", "danger"]).toContain(def.tone);
    expect(def.icon).toBeDefined();
  });

  test("status do mesmo domínio não repetem rótulo nem ícone", () => {
    for (const map of Object.values(STATUS)) {
      const defs = Object.values(map);
      expect(new Set(defs.map((d) => d.label)).size).toBe(defs.length);
      expect(new Set(defs.map((d) => d.icon)).size).toBe(defs.length);
    }
  });

  test("status desconhecido vindo da API cai no padrão neutro", () => {
    expect(getStatus("appointment", "rescheduled")).toBe(UNKNOWN_STATUS);
    expect(getStatus("appointment", "toString")).toBe(UNKNOWN_STATUS);
  });

  test("getStatus resolve pelo domínio", () => {
    expect(getStatus("document", "issued").label).toBe("Emitido");
  });
});
