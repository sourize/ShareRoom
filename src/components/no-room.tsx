"use client"

import Link from "next/link"
import { useLayoutEffect } from "react"
import { Logo } from "@/components/icons"
import { StartCard } from "@/components/start-card"
import { setLight, Wall } from "@/components/wall"

/** Shown when there is no room: after it closes, or when a link leads nowhere. */
export function NoRoom({ title, text }: { title: string; text: string }) {
    useLayoutEffect(() => {
        setLight(1)
        return () => setLight(0.2)
    }, [])
    return (
        <main className="flex min-h-svh flex-col items-center justify-center px-5 py-8 text-center">
            <Wall />
            <Link href="/" className="mb-7 flex items-center gap-2.5 text-2xl font-extrabold tracking-tight" translate="no"><Logo />ShareRoom</Link>
            <h1 className="text-[clamp(2rem,5vw,3rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">{title}</h1>
            <p className="mt-3 mb-7 max-w-md text-lg leading-snug text-pretty text-soft">{text}</p>
            <StartCard />
        </main>
    )
}
