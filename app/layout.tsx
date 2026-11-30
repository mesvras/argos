import type { Metadata } from "next"
import { connection } from "next/server"
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css"
import "@fontsource-variable/atkinson-hyperlegible-mono/wght.css"
import "./globals.css"

import { CspNonce } from "@/components/erp/csp-nonce"

export const metadata: Metadata = {
  title: "Argos",
  description: "Gestão de clínica de optometria",
  robots: { index: false, follow: false },
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection()
  return (
    <html lang="pt-BR">
      <body>
        <CspNonce />
        {children}
      </body>
    </html>
  )
}
