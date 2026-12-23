"use client"

import { useSyncExternalStore } from "react"
import { NoRoom } from "@/components/no-room"
import { Room } from "@/components/room/room"
import { Sky } from "@/components/sky"
import { parseCode } from "@/lib/crypto"

const onHash = (cb: () => void) => {
    addEventListener("hashchange", cb)
    return () => removeEventListener("hashchange", cb)
}

// Coming from another page, this renders just before the address changes. Until then there is no code to read.
const hashNow = () => location.pathname === "/room" ? location.hash : undefined

export default function RoomPage() {
    const hash = useSyncExternalStore(onHash, hashNow, () => undefined)
    if (hash === undefined) return <Sky />
    const code = parseCode(hash)
    return code ? <Room key={code} code={code} /> : <NoRoom title="This link is not complete" text="Ask for the whole link again, or type the room code below." />
}
