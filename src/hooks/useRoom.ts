"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { RealtimeChannel } from "@supabase/supabase-js"
import { deriveRoom, seal, sealJson, unseal, unsealJson, type RoomKey } from "@/lib/crypto"
import { call, supabase } from "@/lib/supabase"
import { isPayload, type Note, type Payload } from "@/lib/note"
import { ownerToken, whoAmI } from "@/lib/room"

type Snapshot = { now: string; opened: string; ends: string; notes: { seq: number; id: string; body: string }[] }
export type Status = "loading" | "open" | "ended" | "missing" | "unreachable"
export type Person = { id: string; name: string }

// Realtime only says "something changed". The notes themselves always come from read_room, so a missed
// message, a dropped socket and a late arrival are all handled by the same call.
export function useRoom(code: string) {
    const [status, setStatus] = useState<Status>("loading")
    const [times, setTimes] = useState<{ opened: number; ends: number } | null>(null)
    const [notes, setNotes] = useState<Note[]>([])
    const [people, setPeople] = useState<Person[]>([])
    const [online, setOnline] = useState(true)
    const [canEnd, setCanEnd] = useState(false)
    const [me, setMe] = useState(whoAmI)
    const [attempt, setAttempt] = useState(0)
    const room = useRef<RoomKey & { channel: RealtimeChannel; sync: () => Promise<void> }>(undefined)
    const myName = useRef(me.name)

    useEffect(() => {
        let stopped = false
        let live = false
        let last = 0
        let seen = false
        let running: Promise<void> | null = null
        let again = false
        let timer: ReturnType<typeof setTimeout>
        let ending: ReturnType<typeof setTimeout>
        let channel: RealtimeChannel | undefined

        const finish = (how: Status) => {
            stopped = true
            clearTimeout(timer)
            clearTimeout(ending)
            if (channel) supabase.removeChannel(channel)
            setNotes([])
            setPeople([])
            setStatus(how)
        }

        const pull = async ({ id, key }: RoomKey) => {
            let snap: Snapshot | null
            try {
                snap = await call<Snapshot | null>("read_room", { p_room: id, p_after: last })
            } catch {
                if (stopped) return
                setOnline(false)
                if (!seen) setStatus("unreachable")
                return
            }
            if (stopped) return
            if (!snap) return finish(seen ? "ended" : "missing")
            setOnline(true)

            const fresh = (await Promise.all(snap.notes.map(async ({ id, seq, body }) => {
                try {
                    const note = await unsealJson<unknown>(key, id, body)
                    return isPayload(note) ? { ...note, id, seq } : null
                } catch {
                    return null // not written with this room's key
                }
            }))).filter((n) => n !== null)
            if (stopped) return
            last = snap.notes.at(-1)?.seq ?? last
            if (fresh.length) setNotes((old) => {
                const mine = new Map(old.map((n) => [n.id, n]))
                const ids = new Set(fresh.map((n) => n.id))
                const all: Note[] = [...old.filter((n) => !ids.has(n.id)), ...fresh.map((n) => ({ ...n, blob: mine.get(n.id)?.blob }))]
                return all.sort((a, b) => (a.seq ?? Infinity) - (b.seq ?? Infinity) || 0)
            })
            if (!seen) {
                seen = true
                const skew = Date.now() - Date.parse(snap.now) // this device's clock may be wrong
                const ends = Date.parse(snap.ends) + skew
                setTimes({ opened: Date.parse(snap.opened) + skew, ends })
                setCanEnd(!!ownerToken(id))
                setStatus("open")
                // Ends on time even when offline. The last read also makes the server delete the room now, not at the next purge.
                ending = setTimeout(() => {
                    finish("ended")
                    call("read_room", { p_room: id, p_after: last }).catch(() => {})
                }, ends - Date.now() + 250)
            }
        }

        const start = async () => {
            const keys = await deriveRoom(code)
            if (stopped) return
            const sync = () => {
                if (stopped) return Promise.resolve()
                again = !!running
                return (running ??= (async () => {
                    do {
                        again = false
                        await pull(keys)
                    } while (again && !stopped)
                    running = null
                })())
            }
            const tick = () => {
                timer = setTimeout(() => void sync().finally(() => stopped || tick()), live ? 30_000 : 4_000)
            }
            await sync()
            if (stopped) return
            tick()

            channel = supabase.channel(`room:${keys.id}`, { config: { presence: { key: me.from } } })
            room.current = { ...keys, channel, sync }
            channel
                .on("broadcast", { event: "changed" }, () => void sync())
                .on("presence", { event: "sync" }, async () => {
                    const here = Object.entries(channel!.presenceState<{ name: string }>())
                    const named = await Promise.all(here.map(async ([id, [p]]) => ({
                        id, name: await unsealJson<unknown>(keys.key, id, p.name).then((n) => String(n).slice(0, 24), () => "Someone"),
                    })))
                    if (!stopped) setPeople(named)
                })
                .subscribe(async (state) => {
                    live = state === "SUBSCRIBED"
                    if (!live || stopped) return
                    void sync()
                    await channel!.track({ name: await sealJson(keys.key, me.from, myName.current) })
                })
        }
        const wake = () => { if (document.visibilityState === "visible") void room.current?.sync() }
        const lost = () => setOnline(false)
        window.addEventListener("online", wake)
        window.addEventListener("offline", lost)
        document.addEventListener("visibilitychange", wake)
        void start()

        return () => {
            stopped = true
            room.current = undefined
            clearTimeout(timer)
            clearTimeout(ending)
            if (channel) supabase.removeChannel(channel)
            window.removeEventListener("online", wake)
            window.removeEventListener("offline", lost)
            document.removeEventListener("visibilitychange", wake)
        }
    }, [code, me.from, attempt])

    const deliver = useCallback(async (note: Note) => {
        const r = room.current
        if (!r) return
        const { id, blob, ...rest } = note
        const payload: Payload = { from: rest.from, name: rest.name, kind: rest.kind, text: rest.text, file: rest.file }
        setNotes((old) => old.some((n) => n.id === id) ? old.map((n) => n.id === id ? { ...n, error: undefined } : n) : [...old, note])
        try {
            await call("add_note", {
                p_room: r.id, p_id: id,
                p_body: await sealJson(r.key, id, payload),
                p_file: blob ? await seal(r.key, `${id}:file`, new Uint8Array(await blob.arrayBuffer())) : null,
            })
            void r.channel.send({ type: "broadcast", event: "changed", payload: {} })
            void r.sync()
        } catch (e) {
            setNotes((old) => old.map((n) => n.id === id ? { ...n, error: (e as Error).message } : n))
        }
    }, [])

    const send = useCallback((note: Pick<Note, "kind" | "text" | "file" | "blob">) =>
        deliver({ ...note, ...me, id: crypto.randomUUID() }), [deliver, me])

    const discard = useCallback((id: string) => setNotes((old) => old.filter((n) => n.id !== id)), [])

    const readFile = useCallback(async (note: Note): Promise<Uint8Array<ArrayBuffer>> => {
        if (note.blob) return new Uint8Array(await note.blob.arrayBuffer())
        const r = room.current!
        const file = await call<string | null>("read_file", { p_room: r.id, p_id: note.id })
        if (!file) throw new Error("This file is gone.")
        return unseal(r.key, `${note.id}:file`, file)
    }, [])

    const rename = useCallback(async (name: string) => {
        sessionStorage.setItem("name", name)
        myName.current = name
        setMe((m) => ({ ...m, name }))
        const r = room.current
        if (r) await r.channel.track({ name: await sealJson(r.key, me.from, name) })
    }, [me.from])

    const end = useCallback(async () => {
        const r = room.current!
        await call("end_room", { p_room: r.id, p_owner: ownerToken(r.id) })
        await r.channel.send({ type: "broadcast", event: "changed", payload: {} })
        await r.sync()
    }, [])

    const retry = useCallback(() => {
        setStatus("loading")
        setAttempt((n) => n + 1)
    }, [])

    return { status, times, notes, people, online, canEnd, me, send, deliver, discard, readFile, rename, end, retry }
}
