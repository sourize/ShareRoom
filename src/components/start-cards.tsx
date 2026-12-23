"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Avatar } from "@/components/room/people"
import { parseCode } from "@/lib/crypto"
import { LENGTHS, openRoom, saveName } from "@/lib/room"

/** Everything needed to get into a room: a name if you want one, then a new room or a code. */
export function StartCards() {
    const router = useRouter()
    const [name, setName] = useState("")
    const [minutes, setMinutes] = useState(15)
    const [busy, setBusy] = useState(false)
    const [openError, setOpenError] = useState("")
    const [joinError, setJoinError] = useState("")

    const enter = (code: string) => {
        if (name.trim()) saveName(name.trim())
        router.push(`/room#${code}`)
    }
    const open = async (e: FormEvent) => {
        e.preventDefault()
        setBusy(true)
        setOpenError("")
        try {
            enter(await openRoom(minutes))
        } catch (e) {
            setOpenError((e as Error).message)
            setBusy(false)
        }
    }
    const join = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const code = parseCode(String(new FormData(e.currentTarget).get("code")))
        if (code) enter(code)
        else {
            setJoinError("That code is not complete. It has 12 letters and numbers.")
            e.currentTarget.querySelector("input")!.focus()
        }
    }

    return (
        <div className="grid w-full gap-3 text-left sm:gap-4 md:grid-cols-2">
            <div className="card flex items-center gap-3 p-3 sm:px-5 md:col-span-2">
                <Avatar id="you" name={name.trim() || "?"} />
                <label htmlFor="name" className="font-semibold whitespace-nowrap">Your name</label>
                <input id="name" className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="Optional" autoComplete="off" />
            </div>

            <form onSubmit={open} className="card flex flex-col p-4 sm:p-5">
                <fieldset className="mb-4">
                    <legend className="text-lg font-bold">New room</legend>
                    <p className="mb-3 text-soft" id="when">Everything in it is deleted after</p>
                    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="when">
                        {LENGTHS.map((l) => (
                            <label key={l.minutes} className="flex min-h-11 items-center justify-center gap-2 rounded-[14px] border border-[#cfcde0] text-soft hover:bg-tint has-checked:border-brand has-checked:bg-tint has-checked:font-semibold has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:outline-brand">
                                <input type="radio" name="minutes" className="sr-only" checked={minutes === l.minutes} onChange={() => setMinutes(l.minutes)} />
                                <Dial share={l.minutes / 60} />{l.label}
                            </label>
                        ))}
                    </div>
                </fieldset>
                <button className="btn btn-main mt-auto" disabled={busy}>{busy ? "Opening…" : "Open a room"}</button>
                <p role="alert" className="mt-2 text-late empty:hidden">{openError}</p>
            </form>

            <form onSubmit={join} noValidate className="card flex flex-col p-4 sm:p-5">
                <label htmlFor="code" className="text-lg font-bold">Have a code?</label>
                <p className="mb-3 text-soft">Type it to join someone’s room</p>
                <input id="code" name="code" className="field mb-4 font-mono" placeholder="k7m2-x9pq-41rd" onChange={() => setJoinError("")} translate="no"
                    autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-describedby="code-error" aria-invalid={!!joinError} />
                <button className="btn btn-plain mt-auto">Join</button>
                <p id="code-error" role="alert" className="mt-2 text-late empty:hidden">{joinError}</p>
            </form>
        </div>
    )
}

/** How much of an hour this is. */
const Dial = ({ share }: { share: number }) => (
    <svg width="18" height="18" viewBox="0 0 20 20" className="-rotate-90" aria-hidden>
        <circle cx="10" cy="10" r="9" fill="#fff" stroke="#f5a623" strokeWidth="2" />
        <circle cx="10" cy="10" r="4.5" fill="none" stroke="#f5a623" strokeWidth="9" pathLength="100" strokeDasharray={share < 1 ? `${share * 100} 100` : undefined} />
    </svg>
)
