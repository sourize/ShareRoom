import type { Metadata, Viewport } from "next"
import { Epilogue, JetBrains_Mono } from "next/font/google"
import { connection } from "next/server"
import type { CSSProperties } from "react"
import { lightVars } from "@/lib/light"
import "./globals.css"

const epilogue = Epilogue({ variable: "--font-epilogue", subsets: ["latin"] })
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] })

const title = "ShareRoom: borrow a room until the light goes"
const description = "A private room for code, files and notes. No account. When the time is up, everything in it is deleted."

export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website" }, twitter: { card: "summary_large_image" } }

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    interactiveWidget: "resizes-content",
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
    await connection() // the script nonce in proxy.ts is new for every request
    return (
        <html lang="en" style={lightVars(0) as CSSProperties} className={`${epilogue.variable} ${jetbrains.variable}`} suppressHydrationWarning>
            <body className="font-sans antialiased">{children}</body>
        </html>
    )
}
