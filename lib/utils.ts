import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["reading"] }],
      "font-weight": [{ font: ["regular"] }],
      shadow: [{ shadow: ["popover", "overlay"] }],
      ease: [{ ease: ["standard", "exit"] }],
      h: [
        "h-control",
        "h-control-compact",
        "h-control-comfortable",
        "h-row",
        "h-row-compact",
        "h-row-comfortable",
      ],
      duration: ["duration-fast", "duration-base", "duration-slow"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
