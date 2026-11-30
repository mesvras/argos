"use client"

import { setNonce } from "get-nonce"

declare global {
  var __webpack_nonce__: string | undefined
}

export function documentNonce(): string | undefined {
  const script = document.querySelector<HTMLScriptElement>("script[nonce]")
  return script?.nonce || script?.getAttribute("nonce") || undefined
}

export function applyDocumentNonce(): void {
  if (typeof window === "undefined" || globalThis.__webpack_nonce__) return
  const nonce = documentNonce()
  if (!nonce) return
  setNonce(nonce)
  globalThis.__webpack_nonce__ = nonce
}

function CspNonce() {
  applyDocumentNonce()
  return null
}

export { CspNonce }
