"use client"

import { useState } from "react"
import type { useRoom } from "@/hooks/useRoom"

const COLOURS = ["#ffd9a8", "#c9e8c4", "#bfe0fb", "#f8c8da", "#d9d0ff", "#f6e39a"]

export function Avatar({ id, name, small }: { id: string; name: string; small?: boolean }) {
    const colour = COLOURS[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % COLOURS.length]
    return (
        <span aria-hidden className={`grid shrink-0 place-items-center rounded-full font-bold text-ink ring-2 ring-white ${small ? "size-8 text-sm" : "size-10"}`} style={{ background: colour }}>
            {[...name][0]?.toUpperCase()}
        </span>
    )
}

export function People({ room, closes }: { room: ReturnType<typeof useRoom>; closes: number }) {
    const { people, me, canEnd } = room
    const [name, setName] = useState(me.name)
    const [sure, setSure] = useState(false)
    const [error, setError] = useState("")
    const clean = name.trim()

    return (
        <div className="grid gap-5">
            <ul className="grid gap-3">
                <li className="flex items-center gap-3">
                    <Avatar id={me.from} name={me.name} />
                    <form className="flex min-w-0 grow gap-2" onSubmit={(e) => { e.preventDefault(); if (clean) void room.rename(clean) }}>
                        <input className="field" aria-label="Your name" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} autoComplete="off" />
                        {clean && clean !== me.name ? <button className="btn btn-main">Save</button> : <span className="self-center text-soft">You</span>}
                    </form>
                </li>
                {people.filter((p) => p.id !== me.from).map((p) => (
                    <li key={p.id} className="flex items-center gap-3"><Avatar id={p.id} name={p.name} /><span className="truncate font-medium">{p.name}</span></li>
                ))}
            </ul>
            <div className="border-t border-line pt-4">
                <p className="text-soft">Closes at {new Intl.DateTimeFormat(undefined, { timeStyle: "short" }).format(closes)}. Everything is deleted then.</p>
                {canEnd && (sure ? (
                    <div role="group" aria-label="Close the room" className="mt-3 rounded-2xl bg-[#fff3ed] p-4">
                        <p className="mb-3 font-medium">Delete everything now, for everyone?</p>
                        <div className="flex gap-2">
                            <button className="btn bg-late text-white" onClick={() => room.end().catch((e: Error) => setError(e.message))}>Delete it</button>
                            <button className="btn btn-plain" autoFocus onClick={() => setSure(false)}>Keep it</button>
                        </div>
                        <p role="alert" className="mt-2 text-late empty:hidden">{error}</p>
                    </div>
                ) : <button className="btn btn-plain mt-3 w-full text-late" onClick={() => setSure(true)}>Close the room now</button>)}
            </div>
        </div>
    )
}
