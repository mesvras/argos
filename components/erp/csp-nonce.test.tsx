import { render } from "@testing-library/react"
import { afterEach, describe, expect, test } from "vitest"

import { CspNonce } from "@/components/erp/csp-nonce"

function addScript(nonce: string) {
  const script = document.createElement("script")
  script.setAttribute("nonce", nonce)
  document.head.appendChild(script)
  return script
}

describe("CspNonce", () => {
  afterEach(() => {
    globalThis.__webpack_nonce__ = undefined
    document.head.querySelectorAll("script[nonce]").forEach((s) => s.remove())
  })

  test("usa o nonce do documento", () => {
    addScript("doc-nonce")
    render(<CspNonce />)
    expect(globalThis.__webpack_nonce__).toBe("doc-nonce")
  })

  test("não troca o nonce em renders seguintes", () => {
    addScript("primeiro")
    const { rerender } = render(<CspNonce />)
    document.head.querySelectorAll("script[nonce]").forEach((s) => s.remove())
    addScript("segundo")
    rerender(<CspNonce />)
    expect(globalThis.__webpack_nonce__).toBe("primeiro")
  })

  test("sem script com nonce não define nada", () => {
    render(<CspNonce />)
    expect(globalThis.__webpack_nonce__).toBeUndefined()
  })
})
