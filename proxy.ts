import { NextResponse, type NextRequest } from "next/server"

import { apiOriginFrom, buildCsp, createNonce } from "@/lib/security-headers"

export function proxy(request: NextRequest) {
  const nonce = createNonce()
  const isDev = process.env.NODE_ENV !== "production"
  const csp = buildCsp({
    nonce,
    isDev,
    apiOrigin: apiOriginFrom(process.env.NEXT_PUBLIC_API_URL, isDev),
  })

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-nonce", nonce)
  requestHeaders.set("Content-Security-Policy", csp)

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set("Content-Security-Policy", csp)
  response.headers.set("Cache-Control", "no-store, max-age=0")
  return response
}

export const config = {
  matcher: [
    {
      source: "/((?!api(?:/|$)|_next/static/|_next/image|favicon\\.ico$).*)",
      missing: [{ type: "header", key: "next-router-prefetch" }],
    },
  ],
}
