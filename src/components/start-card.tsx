"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { parseCode } from "@/lib/crypto"
import { LENGTHS, openRoom, saveName } from "@/lib/room"

/** Everything needed to get into a room: a name if you want one, then open a new room or join with a code. */
export function StartCard() {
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
        <div className="card w-full max-w-md p-5 text-left sm:p-6">
            <form onSubmit={open} className="grid gap-3.5">
                <div>
                    <label htmlFor="name" className="mb-1.5 block font-semibold">Your name <span className="font-normal text-soft">(optional)</span></label>
                    <input id="name" className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="What should we call you?" autoComplete="off" />
                </div>
                <fieldset>
                    <legend className="mb-1.5 font-semibold">Delete everything after</legend>
                    <div className="grid grid-cols-3 gap-1 rounded-[14px] bg-[#f1f0f8] p-1">
                        {LENGTHS.map((l) => (
                            <label key={l.minutes} className="grid min-h-10 place-items-center rounded-[10px] text-soft has-checked:bg-white has-checked:font-semibold has-checked:text-ink has-checked:shadow-sm has-focus-visible:outline-3 has-focus-visible:outline-brand">
                                <input type="radio" name="minutes" className="sr-only" checked={minutes === l.minutes} onChange={() => setMinutes(l.minutes)} />
                                {l.label}
                            </label>
                        ))}
                    </div>
                </fieldset>
                <button className="btn btn-main min-h-12 text-lg" disabled={busy}>{busy ? "Opening…" : "Open a room"}</button>
                <p role="alert" className="text-late empty:hidden">{openError}</p>
            </form>

            <form onSubmit={join} noValidate className="mt-5 border-t border-line pt-4">
                <label htmlFor="code" className="mb-1.5 block font-semibold">Have a code?</label>
                <div className="flex gap-2">
                    <input id="code" name="code" className="field font-mono" placeholder="k7m2-x9pq-41rd" onChange={() => setJoinError("")} translate="no"
                        autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-describedby="code-error" aria-invalid={!!joinError} />
                    <button className="btn btn-plain">Join</button>
                </div>
                <p id="code-error" role="alert" className="mt-2 text-late empty:hidden">{joinError}</p>
            </form>
        </div>
    )
}
