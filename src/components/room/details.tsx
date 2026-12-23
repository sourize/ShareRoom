"use client"

import { useMemo, useState } from "react"
import { renderSVG } from "uqr"
import type { useRoom } from "@/hooks/useRoom"

export function Details({ code, room }: { code: string; room: ReturnType<typeof useRoom> }) {
    const { people, me, canEnd } = room
    const link = `${location.origin}/room#${code}`
    const [copied, setCopied] = useState<"yes" | "no">()
    const [sure, setSure] = useState(false)
    const [error, setError] = useState("")
    const qr = useMemo(() => `data:image/svg+xml,${encodeURIComponent(renderSVG(link, { border: 1 }))}`, [link])

    const copy = async () => {
        setCopied(await navigator.clipboard.writeText(link).then(() => "yes" as const, () => "no" as const))
        setTimeout(() => setCopied(undefined), 2500)
    }

    return (
        <div className="grid gap-6">
            <div className="grid gap-3">
                <button className="btn btn-solid" onClick={copy}>{copied === "yes" ? "Link copied" : "Copy the link"}</button>
                {copied === "no" && <p role="alert">Your browser blocked copying. The code below works too.</p>}
                <div className="flex items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a data URL, nothing to optimise */}
                    <img src={qr} alt="QR code for this room's link" width={104} height={104} className="size-26 shrink-0" />
                    <p className="leading-snug">Scan it, or type<br /><b className="font-mono text-[15px] whitespace-nowrap select-all">{code}</b></p>
                </div>
            </div>

            <div>
                <h2 className="font-extrabold">In the room</h2>
                <ul className="mt-1.5 grid gap-1">
                    <li>
                        <label className="flex items-baseline gap-2">
                            <span className="sr-only">Your name</span>
                            <input className="w-36 min-w-0 border-b-2 border-current bg-transparent pt-1 text-base" defaultValue={me.name} maxLength={24} autoComplete="off"
                                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                                onBlur={(e) => {
                                    const name = e.target.value.trim()
                                    if (!name) e.target.value = me.name
                                    else if (name !== me.name) void room.rename(name)
                                }} />
                            <span aria-hidden>you</span>
                        </label>
                    </li>
                    {people.filter((p) => p.id !== me.from).map((p) => <li key={p.id} className="truncate">{p.name}</li>)}
                </ul>
            </div>

            {canEnd && (sure ? (
                <div role="group" aria-label="End the room">
                    <p className="mb-2 leading-snug">This deletes everything, for everyone, right now.</p>
                    <div className="flex gap-3">
                        <button className="btn btn-solid" onClick={() => room.end().catch((e: Error) => setError(e.message))}>Delete it</button>
                        <button className="btn btn-line" autoFocus onClick={() => setSure(false)}>Keep it</button>
                    </div>
                    <p role="alert" className="mt-2 empty:hidden">{error}</p>
                </div>
            ) : <button className="justify-self-start py-1 underline underline-offset-4" onClick={() => setSure(true)}>End the room early</button>)}
        </div>
    )
}
