"use client"

import { useEffect, useRef, useState } from "react"
import { CodeText } from "@/components/code-text"
import { JoinRoom, OpenRoom } from "@/components/open-room"
import { setLight, Wall } from "@/components/wall"
import { clock } from "@/lib/room"

const SAMPLE = `export function retry(fn, times = 3) {
  // waits a bit longer after each miss
  return fn().catch((e) =>
    times ? wait(400 / times).then(
      () => retry(fn, times - 1)) : Promise.reject(e))
}`

const STEPS = [
    { title: "Pass the link.", text: "Whoever has it walks straight in. No account and no app. On a phone, scan the code." },
    { title: "Drop things in.", text: "Code keeps its shape and colours. Paste a screenshot. Drag in a file, up to 5 MB each." },
    { title: "Nobody else can read it.", text: "Everything is locked in your browser before it is sent. The key stays in the link. We never get it." },
]

export default function Home() {
    const [minutes, setMinutes] = useState(15)
    const time = useRef<HTMLSpanElement>(null)

    // Scrolling the page spends the room's time.
    useEffect(() => {
        let frame = 0
        const paint = () => {
            frame = 0
            const room = document.documentElement.scrollHeight - innerHeight
            const t = room > 0 ? Math.min(1, Math.max(0, scrollY / room)) : 0
            setLight(t)
            time.current!.textContent = clock((1 - t) * minutes * 60_000)
        }
        const onScroll = () => { frame ||= requestAnimationFrame(paint) }
        paint()
        addEventListener("scroll", onScroll, { passive: true })
        addEventListener("resize", onScroll)
        return () => {
            cancelAnimationFrame(frame)
            removeEventListener("scroll", onScroll)
            removeEventListener("resize", onScroll)
        }
    }, [minutes])

    return (
        <>
            <Wall />
            <div className="sheet fixed top-[max(1rem,env(safe-area-inset-top))] right-4 z-10 px-3 pt-3 pb-2 sm:right-8" aria-hidden>
                <span ref={time} className="clock block text-4xl sm:text-5xl">{clock(minutes * 60_000)}</span>
            </div>
            <header className="absolute inset-x-0 top-0 mx-auto max-w-6xl px-5 pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-8">
                <span className="text-lg font-extrabold tracking-tight">ShareRoom</span>
            </header>

            <main className="mx-auto max-w-6xl px-5 sm:px-8">
                <section className="grid min-h-svh content-center items-center gap-x-12 gap-y-12 pt-24 pb-12 lg:grid-cols-[1.15fr_1fr]">
                    <div>
                        <h1 className="text-[clamp(2.9rem,8.2vw,6.2rem)] leading-[0.92] font-extrabold tracking-[-0.045em] text-balance">
                            Borrow a room until the light goes.
                        </h1>
                        <p className="mt-6 max-w-md text-lg leading-snug sm:text-xl">
                            A private place to pass code, files and notes. When the time is up, all of it is deleted.
                        </p>
                        <div className="mt-8"><OpenRoom onLength={setMinutes} /></div>
                        <div className="mt-7"><JoinRoom /></div>
                    </div>

                    <div className="hidden gap-5 lg:grid" aria-hidden inert>
                        <div className="sheet w-fit px-4 pt-3 pb-2.5">Is this the bit that keeps failing?</div>
                        <div className="sheet sheet-code ml-8"><CodeText code={SAMPLE} /></div>
                        <div className="sheet ml-auto flex w-fit items-baseline gap-3 px-4 pt-3 pb-2.5"><b>error-log.txt</b> 84 KB</div>
                        <div className="sheet w-fit px-4 pt-3 pb-2.5">Got it. Trying now.</div>
                    </div>
                </section>

                {STEPS.map((s, i) => (
                    <section key={s.title} className={`flex min-h-[62svh] flex-col justify-center ${i % 2 ? "lg:items-end" : ""}`}>
                        <div className="max-w-xl">
                            <h2 className="text-[clamp(2.2rem,5.5vw,4rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-balance">{s.title}</h2>
                            <p className="mt-4 max-w-md text-lg leading-snug sm:text-xl">{s.text}</p>
                        </div>
                    </section>
                ))}

                <section className="flex min-h-svh flex-col justify-end pb-[max(2rem,env(safe-area-inset-bottom))]">
                    <div className="my-auto">
                        <h2 className="text-[clamp(2.9rem,8.2vw,6.2rem)] leading-[0.92] font-light tracking-[-0.045em] text-balance">
                            Then it is gone.
                        </h2>
                        <p className="mt-6 mb-8 max-w-md text-lg leading-snug sm:text-xl">
                            Not hidden. Not archived. The room, the notes and the files are deleted from the database.
                        </p>
                        <a href="#top" className="btn btn-solid px-6" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0 }) }}>Back to daylight</a>
                    </div>
                    <footer className="flex flex-wrap gap-x-6 gap-y-2">
                        <span>Made by <a className="underline underline-offset-4" href="https://sourish.vercel.app">Sourish Chatterjee</a></span>
                        <a className="underline underline-offset-4" href="https://github.com/sourize/ShareRoom">Read the code</a>
                    </footer>
                </section>
            </main>
        </>
    )
}
