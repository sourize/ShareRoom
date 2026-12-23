"use client"

import Link from "next/link"
import { useLayoutEffect } from "react"
import { JoinRoom, OpenRoom } from "@/components/open-room"
import { setLight } from "@/components/wall"

/** What is left when there is no room: after it ends, or when a link leads nowhere. */
export function Dark({ title, text }: { title: string; text: string }) {
    useLayoutEffect(() => {
        setLight(1)
        return () => setLight(0)
    }, [])
    return (
        <main className="lights-out min-h-svh bg-wall text-ink">
            <div className="rise mx-auto flex min-h-svh max-w-2xl flex-col justify-center px-5 py-10 sm:px-8">
                <h1 className="text-[clamp(2.6rem,8vw,5rem)] leading-[0.95] font-light tracking-[-0.045em] text-balance">{title}</h1>
                <p className="mt-5 mb-9 max-w-md text-lg leading-snug">{text}</p>
                <OpenRoom />
                <div className="mt-7"><JoinRoom /></div>
                <Link href="/" className="mt-10 self-start underline underline-offset-4">What is ShareRoom?</Link>
            </div>
        </main>
    )
}
