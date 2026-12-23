"use client"

import { useSyncExternalStore } from "react"
import { NoRoom } from "@/components/no-room"
import { Room } from "@/components/room/room"
import { Wall } from "@/components/wall"
import { parseCode } from "@/lib/crypto"

const onHash = (cb: () => void) => {
    addEventListener("hashchange", cb)
    return () => removeEventListener("hashchange", cb)
}

export default function RoomPage() {
    const hash = useSyncExternalStore(onHash, () => location.hash, () => undefined)
    if (hash === undefined) return <Wall />
    const code = parseCode(hash)
    return code ? <Room key={code} code={code} /> : <NoRoom title="This link is not complete" text="Ask for the whole link again, or type the room code below." />
}
