"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { useRoom } from "@/hooks/useRoom"
import { clock } from "@/lib/room"
import { setLight, Wall } from "@/components/wall"
import { Composer } from "./composer"
import { Dark } from "./dark"
import { Details } from "./details"
import { NoteView } from "./note"

export function Room({ code }: { code: string }) {
    const room = useRoom(code)
    const { status, times, notes, people, me } = room
    const [now, setNow] = useState(Date.now)
    const [below, setBelow] = useState(false)
    const list = useRef<HTMLDivElement>(null)
    const atEnd = useRef(true)
    const dialog = useRef<HTMLDialogElement>(null)
    const open = status === "open"
    const left = times ? times.ends - now : 0

    useLayoutEffect(() => {
        if (!open || !times) return
        const tick = () => {
            const now = Date.now()
            setNow(now)
            setLight((now - times.opened) / (times.ends - times.opened))
        }
        tick()
        const timer = setInterval(tick, 1000)
        return () => clearInterval(timer)
    }, [open, times])

    // Follow new notes, unless you have scrolled up to read.
    const lastNote = notes.at(-1)
    const lastId = lastNote?.id
    const lastIsMine = lastNote?.from === me.from
    useEffect(() => {
        const el = list.current
        if (!el || !lastId) return
        if (atEnd.current || lastIsMine) el.scrollTo({ top: el.scrollHeight })
        else setBelow(true)
    }, [lastId, lastIsMine])

    const onScroll = () => {
        const el = list.current!
        atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80
        if (atEnd.current) setBelow(false)
    }

    if (status === "ended") return <Dark title="The light is gone. So is the room." text="Its notes and files are deleted, for everyone who was in it." />
    if (status === "missing") return <Dark title="No room behind this door." text="It has ended, or the code is off by a letter. Either way there is nothing left to read." />
    if (status === "unreachable") return (
        <main className="grid min-h-svh place-content-center gap-5 px-5">
            <Wall />
            <h1 className="max-w-xl text-5xl leading-[0.95] font-extrabold tracking-[-0.04em]">The door is stuck.</h1>
            <p className="max-w-md text-lg leading-snug">ShareRoom did not answer. Check your connection, then try again.</p>
            <button className="btn btn-solid justify-self-start" onClick={room.retry}>Try again</button>
        </main>
    )

    const minutes = Math.ceil(left / 60_000)
    const details = <Details code={code} room={room} />

    return (
        <div className="mx-auto grid h-dvh max-w-6xl grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[19rem_minmax(0,1fr)] lg:grid-rows-1 lg:gap-12 lg:px-8">
            <Wall />
            <p className="sr-only" role="status">{open && (minutes === 5 || minutes === 1) ? `${minutes} minute${minutes > 1 ? "s" : ""} left` : ""}</p>

            <header className="flex items-end justify-between gap-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 lg:flex-col lg:items-stretch lg:justify-start lg:overflow-y-auto lg:px-0 lg:pt-8 lg:pb-8">
                <div>
                    <h1 className="sr-only">Room</h1>
                    <div className="clock -ml-0.5 min-h-[0.85em] text-[3.4rem] lg:text-[7.2rem]" role="timer" aria-label="Time left">{times && clock(left)}</div>
                    <p className="mt-1.5 font-semibold lg:mt-3">{times ? "of light left" : "Opening the door…"}</p>
                </div>
                <div className="hidden lg:mt-6 lg:block">{open && details}</div>
                {open && (
                    <button className="btn btn-solid lg:hidden" onClick={() => dialog.current!.showModal()}>
                        {people.length > 1 ? `${people.length} here` : "Invite"}
                    </button>
                )}
            </header>

            <main className="flex min-h-0 flex-col">
                <div ref={list} onScroll={onScroll} role="log" aria-label="Notes" tabIndex={0}
                    className="flex min-h-0 grow flex-col gap-2 overflow-y-auto overscroll-contain px-4 pt-3 pb-5 -outline-offset-3 lg:pt-8 lg:pr-10 lg:pl-1">
                    {open && !notes.length && (
                        <div className="my-auto max-w-md">
                            <p className="text-4xl leading-[0.98] font-extrabold tracking-[-0.035em] text-balance sm:text-5xl">
                                {people.length > 1 ? "Everyone is here. Drop something in." : "It is just you in here."}
                            </p>
                            <p className="mt-4 text-lg leading-snug">
                                {people.length > 1 ? "Type, paste a screenshot, or drag a file anywhere." : "Send someone the link. Or leave something for when they come."}
                            </p>
                        </div>
                    )}
                    <div className="mt-auto" />
                    {notes.map((n, i) => <NoteView key={n.id} note={n} mine={n.from === me.from} named={notes[i - 1]?.from !== n.from} room={room} />)}
                </div>
                {below && (
                    <button className="btn btn-solid relative z-10 mx-auto -mt-12 mb-1" onClick={() => list.current!.scrollTo({ top: list.current!.scrollHeight })}>
                        New notes below
                    </button>
                )}
                {!room.online && <p role="status" className="px-4 pb-2 font-semibold lg:px-1">You are offline. New notes will show when you are back.</p>}
                <Composer disabled={!open} send={room.send} />
            </main>

            {/* Tapping the backdrop closes it: the dialog's own box has no padding, so only the backdrop hits it directly. */}
            <dialog ref={dialog} aria-label="Room details" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
                className="on-paper m-0 mt-auto w-full max-w-none bg-paper text-print lg:hidden">
                <div className="px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                    {open && details}
                    <button className="btn btn-line mt-6 w-full" onClick={() => dialog.current!.close()}>Back to the room</button>
                </div>
            </dialog>
        </div>
    )
}
