import { describe, expect, test } from "vitest";
import { cn } from "@/lib/utils";

describe("cn", () => {
  test.each([
    ["text-reading text-sm", "text-sm"],
    ["h-control h-row", "h-row"],
    ["h-control-compact h-control", "h-control"],
    ["duration-fast duration-slow", "duration-slow"],
    ["shadow-popover shadow-overlay", "shadow-overlay"],
    ["shadow-popover shadow-none", "shadow-none"],
    ["ease-standard ease-exit", "ease-exit"],
    ["ease-in-out ease-standard", "ease-standard"],
    ["font-regular font-semibold", "font-semibold"],
    ["text-text text-primary-fg", "text-primary-fg"],
  ])("resolve conflito: %s → %s", (input, expected) => {
    expect(cn(input)).toBe(expected);
  });

  test.each([
    "text-sm text-text-muted",
    "text-reading text-primary-fg",
    "shadow-popover bg-surface",
    "font-sans font-regular",
    "h-control min-h-0 w-full",
    "duration-fast ease-standard",
  ])("mantém classes de grupos diferentes: %s", (input) => {
    expect(cn(input)).toBe(input);
  });

  test("ignora valores falsos", () => {
    expect(cn("bg-surface", false && "bg-primary", undefined, null)).toBe("bg-surface");
  });
});
