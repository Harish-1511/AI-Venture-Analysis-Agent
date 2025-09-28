import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import "./globals.css"
import BackendConfig from "@/components/backend-config"

export const metadata: Metadata = {
  title: "AI Venture Agent - Blockchain Intelligence & Startup Analysis",
  description:
    "AI-powered venture analysis with blockchain insights, risk assessment, and strategic recommendations for startups and investors.",
  generator: "v0.app",
  keywords: ["AI", "venture capital", "blockchain", "startup analysis", "crypto", "investment"],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Suspense fallback={null}>
          {children}
          <BackendConfig />
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
