// @vitest-environment node
import { NextRequest } from "next/server"
import { describe, expect, test } from "vitest"

import { config, proxy } from "@/proxy"

function run(headers: Record<string, string> = {}) {
  return proxy(new NextRequest("http://localhost/agenda", { headers }))
}

function nonceOf(csp: string | null) {
  return csp?.match(/'nonce-([^']+)'/)?.[1]
}

describe("proxy", () => {
  test("define CSP com nonce e no-store na resposta", () => {
    const response = run()
    const csp = response.headers.get("Content-Security-Policy")
    expect(nonceOf(csp)).toBeTruthy()
    expect(response.headers.get("Cache-Control")).toBe("no-store, max-age=0")
  })

  test("nonce muda a cada request", () => {
    const a = nonceOf(run().headers.get("Content-Security-Policy"))
    const b = nonceOf(run().headers.get("Content-Security-Policy"))
    expect(a).not.toBe(b)
  })

  test("x-nonce repassado ao render é o da CSP e ignora o valor enviado pelo cliente", () => {
    const response = run({ "x-nonce": "forjado" })
    const nonce = nonceOf(response.headers.get("Content-Security-Policy"))
    expect(response.headers.get("x-middleware-request-x-nonce")).toBe(nonce)
    expect(nonce).not.toBe("forjado")
  })

  test.each([
    ["/agenda", true],
    ["/pacientes/123", true],
    ["/apice", true],
    ["/api-docs", true],
    ["/api", false],
    ["/api/pacientes", false],
    ["/_next/static/chunks/a.js", false],
    ["/_next/image", false],
    ["/favicon.ico", false],
  ])("matcher: %s → %s", (pathname, matched) => {
    const source = config.matcher[0].source
    expect(new RegExp(`^${source}$`).test(pathname)).toBe(matched)
  })
})
