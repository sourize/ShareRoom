"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { parseCode } from "@/lib/crypto"
import { LENGTHS, openRoom } from "@/lib/room"

export function OpenRoom({ onLength }: { onLength?: (minutes: number) => void }) {
    const router = useRouter()
    const [minutes, setMinutes] = useState(15)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState("")

    const open = async (e: FormEvent) => {
        e.preventDefault()
        setBusy(true)
        setError("")
        try {
            router.push(`/room#${await openRoom(minutes)}`)
        } catch (e) {
            setError((e as Error).message)
            setBusy(false)
        }
    }

    return (
        <form onSubmit={open}>
            <div className="flex flex-wrap gap-3">
                <fieldset className="flex shadow-[inset_0_0_0_2px_currentColor]">
                    <legend className="sr-only">How long the room lasts</legend>
                    {LENGTHS.map((l) => (
                        <label key={l.minutes} className="btn has-checked:bg-ink has-checked:text-on-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-3 px-3.5 sm:px-4">
                            <input type="radio" name="minutes" className="sr-only" checked={minutes === l.minutes}
                                onChange={() => { setMinutes(l.minutes); onLength?.(l.minutes) }} />
                            {l.label}
                        </label>
                    ))}
                </fieldset>
                <button className="btn btn-solid grow px-6 sm:grow-0" disabled={busy}>{busy ? "Opening…" : "Open a room"}</button>
            </div>
            <p role="alert" className="mt-3 font-semibold empty:hidden">{error}</p>
        </form>
    )
}

export function JoinRoom() {
    const router = useRouter()
    const [error, setError] = useState("")

    const join = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const code = parseCode(String(new FormData(e.currentTarget).get("code")))
        if (code) router.push(`/room#${code}`)
        else setError("That is not a room code. It has 12 letters and numbers.")
    }

    return (
        <form onSubmit={join} noValidate>
            <label htmlFor="code" className="font-semibold">Got a code?</label>
            <div className="mt-1.5 flex gap-3">
                <input id="code" name="code" className="field w-full min-w-0 max-w-60 font-mono" placeholder="k7m2-x9pq-41rd" onChange={() => setError("")}
                    autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-describedby="code-error" aria-invalid={!!error} />
                <button className="btn btn-line">Go in</button>
            </div>
            <p id="code-error" role="alert" className="mt-3 font-semibold empty:hidden">{error}</p>
        </form>
    )
}
