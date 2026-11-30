import { describe, expect, test, vi } from "vitest";

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), info: vi.fn(), warning: vi.fn(), error: vi.fn() },
}));

import { toast } from "sonner";

import { notify, NOTIFY_MESSAGES } from "@/lib/notify";

describe("notify", () => {
  test("envia só a mensagem fixa do catálogo", () => {
    notify.success("saved");
    expect(toast.success).toHaveBeenCalledWith(NOTIFY_MESSAGES.saved);
  });

  test.each(["info", "warning", "error"] as const)("%s usa o catálogo", (kind) => {
    notify[kind]("saveFailed");
    expect(toast[kind]).toHaveBeenCalledWith(NOTIFY_MESSAGES.saveFailed);
  });

  test("não aceita texto livre", () => {
    const freeText = () => {
      // @ts-expect-error texto livre pode carregar dado de paciente
      notify.success("Receita de Maria salva");
    };
    expect(freeText).toBeTypeOf("function");
  });
});
