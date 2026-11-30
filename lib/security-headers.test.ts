import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import path from "node:path"

import { describe, expect, test } from "vitest"

import {
  apiOriginFrom,
  buildCsp,
  createNonce,
  EMPTY_STYLE_HASH,
  SONNER_STYLE_HASH,
  staticSecurityHeaders,
} from "@/lib/security-headers"

function directives(csp: string) {
  return Object.fromEntries(
    csp.split("; ").map((d) => {
      const [name, ...values] = d.split(" ")
      return [name, values]
    }),
  )
}

describe("CSP", () => {
  const prod = directives(
    buildCsp({ nonce: "abc", isDev: false, apiOrigin: "https://api.exemplo.com" }),
  )
  const dev = directives(buildCsp({ nonce: "abc", isDev: true }))

  test("scripts só com nonce e strict-dynamic, sem unsafe em produção", () => {
    expect(prod["script-src"]).toEqual(["'self'", "'nonce-abc'", "'strict-dynamic'"])
    expect(prod["script-src"].join(" ")).not.toMatch(/unsafe/)
  })

  test("estilos em produção: nonce e o hash do CSS do sonner, sem unsafe-inline em tags", () => {
    expect(prod["style-src"]).toEqual([
      "'self'",
      "'nonce-abc'",
      `'${SONNER_STYLE_HASH}'`,
      `'${EMPTY_STYLE_HASH}'`,
    ])
    expect(prod["style-src-attr"]).toEqual(["'unsafe-inline'"])
  })

  test("nenhuma diretiva repetida", () => {
    const names = buildCsp({ nonce: "abc", isDev: false })
      .split("; ")
      .map((d) => d.split(" ")[0])
    expect(new Set(names).size).toBe(names.length)
  })

  test("frames, workers, manifest e mídia restritos", () => {
    expect(prod["frame-src"]).toEqual(["'none'"])
    expect(prod["worker-src"]).toEqual(["'self'"])
    expect(prod["manifest-src"]).toEqual(["'self'"])
    expect(prod["media-src"]).toEqual(["'self'"])
  })

  test("bloqueia frames, objetos, base e formulários externos", () => {
    expect(prod["frame-ancestors"]).toEqual(["'none'"])
    expect(prod["object-src"]).toEqual(["'none'"])
    expect(prod["base-uri"]).toEqual(["'self'"])
    expect(prod["form-action"]).toEqual(["'self'"])
    expect(prod["default-src"]).toEqual(["'self'"])
    expect(prod).toHaveProperty("upgrade-insecure-requests")
  })

  test("conexões só com a própria origem e a API", () => {
    expect(prod["connect-src"]).toEqual(["'self'", "https://api.exemplo.com"])
  })

  test("desenvolvimento libera só o necessário para o Next em modo dev", () => {
    expect(dev["script-src"]).toContain("'unsafe-eval'")
    expect(dev["style-src"]).toContain("'unsafe-inline'")
    expect(dev["connect-src"]).toEqual(["'self'", "ws://localhost:*", "ws://127.0.0.1:*"])
    expect(dev).not.toHaveProperty("upgrade-insecure-requests")
  })

  test("hash do sonner corresponde ao CSS que a versão instalada injeta", () => {
    const source = readFileSync(
      path.join(path.dirname(require.resolve("sonner")), "index.mjs"),
      "utf8",
    )
    const literal = source.match(/__insertCSS\(("[\s\S]*?")\);/)?.[1]
    expect(literal).toBeDefined()
    const css = JSON.parse(literal!) as string
    const hash = `sha256-${createHash("sha256").update(css).digest("base64")}`
    expect(hash).toBe(SONNER_STYLE_HASH)
  })

  test("hash vazio corresponde à string vazia", () => {
    expect(`sha256-${createHash("sha256").update("").digest("base64")}`).toBe(EMPTY_STYLE_HASH)
  })
})

describe("nonce", () => {
  test("128 bits em base64 válido para CSP e único em 1000 chamadas", () => {
    const nonces = Array.from({ length: 1000 }, createNonce)
    expect(new Set(nonces).size).toBe(1000)
    for (const nonce of nonces) {
      expect(nonce).toMatch(/^[A-Za-z0-9+/]{22}==$/)
      expect(Buffer.from(nonce, "base64")).toHaveLength(16)
    }
  })
})

describe("origem da API", () => {
  test.each([
    ["https://api.argos.com.br/v1", false, "https://api.argos.com.br"],
    ["http://localhost:4000", true, "http://localhost:4000"],
    [undefined, false, null],
  ])("%s (http permitido: %s) → %s", (input, allowHttp, expected) => {
    expect(apiOriginFrom(input, allowHttp)).toBe(expected)
  })

  test.each([
    ["http://api.argos.com.br", false],
    ["javascript:alert(1)", true],
    ["não é url", true],
  ])("rejeita %s", (input, allowHttp) => {
    expect(() => apiOriginFrom(input, allowHttp)).toThrow(/NEXT_PUBLIC_API_URL/)
  })
})

describe("cabeçalhos fixos", () => {
  test("produção inclui HSTS; desenvolvimento não", () => {
    const keys = (prod: boolean) => staticSecurityHeaders(prod).map((h) => h.key)
    expect(keys(true)).toContain("Strict-Transport-Security")
    expect(keys(false)).not.toContain("Strict-Transport-Security")
  })

  test("valores de proteção", () => {
    const headers = Object.fromEntries(staticSecurityHeaders(true).map((h) => [h.key, h.value]))
    expect(headers).toMatchObject({
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Cross-Origin-Opener-Policy": "same-origin",
      "X-Robots-Tag": "noindex, nofollow",
      "Cross-Origin-Resource-Policy": "same-origin",
      "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
    })
    for (const feature of headers["Permissions-Policy"].split(", ")) {
      expect(feature).toMatch(/^[a-z-]+=\(\)$/)
    }
  })
})
