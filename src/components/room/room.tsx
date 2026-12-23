"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { NoRoom } from "@/components/no-room"
import { setLight, Sky } from "@/components/sky"
import { useRoom } from "@/hooks/useRoom"
import { Composer } from "./composer"
import { Dialog } from "./dialog"
import { Invite } from "./invite"
import { NoteView } from "./note"
import { People } from "./people"
import { TopBar } from "./top-bar"

export function Room({ code }: { code: string }) {
    const room = useRoom(code)
    const { status, times, notes, people, me } = room
    const [now, setNow] = useState(Date.now)
    const [below, setBelow] = useState(false)
    const list = useRef<HTMLDivElement>(null)
    const atEnd = useRef(true)
    const seen = useRef<string>(undefined)
    const invite = useRef<HTMLDialogElement>(null)
    const crowd = useRef<HTMLDialogElement>(null)
    const open = status === "open" && !!times
    const left = times ? times.ends - now : 0

    useLayoutEffect(() => {
        if (!open) return
        const tick = () => {
            const now = Date.now()
            setNow(now)
            setLight((now - times.opened) / (times.ends - times.opened))
        }
        tick()
        const timer = setInterval(tick, 1000)
        return () => clearInterval(timer)
    }, [open, times])

    // Follow new messages, unless you have scrolled up to read.
    const lastNote = notes.at(-1)
    const lastId = lastNote?.id
    const lastIsMine = lastNote?.from === me.from
    useEffect(() => {
        const el = list.current
        if (!el || !lastId) return
        // A message can also land above your own newest one, when two people send at once.
        const isNew = seen.current !== lastId
        seen.current = lastId
        if (atEnd.current || (isNew && lastIsMine)) el.scrollTo({ top: el.scrollHeight })
        else if (isNew) setBelow(true)
    }, [notes, lastId, lastIsMine])

    const onScroll = () => {
        const el = list.current!
        atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80
        if (atEnd.current) setBelow(false)
    }

    if (status === "ended") return <NoRoom title="This room is closed" text="Everything in it has been deleted, for everyone." />
    if (status === "missing") return <NoRoom title="We can’t find that room" text="It may have closed already, or the code has a typo." />
    if (status === "unreachable") return (
        <main className="grid min-h-svh place-content-center justify-items-center gap-4 px-5 text-center">
            <Sky />
            <h1 className="text-4xl font-extrabold tracking-tight">Can’t connect</h1>
            <p className="max-w-md text-lg leading-snug text-soft">ShareRoom did not answer. Check your internet, then try again.</p>
            <button className="btn btn-main" onClick={room.retry}>Try again</button>
        </main>
    )

    const minutes = Math.ceil(left / 60_000)
    const alone = people.length < 2

    return (
        <div className="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)]">
            <Sky />
            <TopBar code={code} people={people} meId={me.from} left={left} share={times ? left / (times.ends - times.opened) : 1} ready={open}
                onPeople={() => crowd.current!.showModal()} onInvite={() => invite.current!.showModal()} />

            <main className="flex min-h-0 flex-col">
                <h1 className="sr-only">Room</h1>
                <p className="sr-only" role="status">{open && (minutes === 5 || minutes === 1) ? `${minutes} minute${minutes > 1 ? "s" : ""} left` : ""}</p>
                <div ref={list} onScroll={onScroll} role="log" aria-label="Messages" tabIndex={0} className="min-h-0 grow overflow-y-auto overscroll-contain -outline-offset-3 [scrollbar-gutter:stable_both-edges]">
                    <div className="page flex min-h-full flex-col justify-end gap-1.5 pt-5 pb-4">
                        {!open && <p role="status" className="my-auto self-center text-lg text-soft">Opening the room…</p>}
                        {open && !notes.length && (
                            <div className="my-auto flex flex-col items-center text-center">
                                <p className="text-2xl font-bold">{alone ? "You’re the first one here" : "Everyone’s here"}</p>
                                <p className="mt-1.5 mb-5 max-w-sm leading-snug text-pretty text-soft">
                                    {alone ? "Invite someone, or leave something for when they arrive." : "Say hello, paste a screenshot, or drop a file anywhere."}
                                </p>
                                {alone && <div className="card w-full max-w-72 p-5"><Invite code={code} /></div>}
                            </div>
                        )}
                        {notes.map((n, i) => <NoteView key={n.id} note={n} mine={n.from === me.from} first={notes[i - 1]?.from !== n.from} room={room} />)}
                    </div>
                </div>
                <div className="page relative pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                    {below && (
                        <button className="btn btn-main absolute -top-14 left-1/2 -translate-x-1/2 shadow-lg" onClick={() => list.current!.scrollTo({ top: list.current!.scrollHeight })}>
                            New messages
                        </button>
                    )}
                    {!room.online && <p role="status" className="mb-2 rounded-xl bg-[#fff0e8] px-4 py-2 font-medium text-late">You are offline. New messages will show when you are back.</p>}
                    <Composer disabled={!open} send={room.send} />
                </div>
            </main>

            {open && <>
                <Dialog ref={invite} title="Invite people"><Invite code={code} /></Dialog>
                <Dialog ref={crowd} title={`In this room (${Math.max(1, people.length)})`}><People room={room} closes={times.ends} /></Dialog>
            </>}
        </div>
    )
}
