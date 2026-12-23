import type { Metadata, Viewport } from "next"
import { Figtree, JetBrains_Mono } from "next/font/google"
import { connection } from "next/server"
import type { CSSProperties } from "react"
import { lightVars } from "@/lib/light"
import "./globals.css"

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] })
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] })

const title = "ShareRoom: share code and files, then they disappear"
const description = "A private room for code, files and messages. No account. When the time is up, everything in it is deleted."

export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website" }, twitter: { card: "summary_large_image" } }

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: "#d6eaff",
    interactiveWidget: "resizes-content",
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
    await connection() // the script nonce in proxy.ts is new for every request
    return (
        <html lang="en" style={lightVars(0.2) as CSSProperties} className={`${figtree.variable} ${jetbrains.variable}`} suppressHydrationWarning>
            <body className="font-sans antialiased">{children}</body>
        </html>
    )
}
