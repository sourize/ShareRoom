"use client"

import { useSyncExternalStore } from "react"
import { Dark } from "@/components/room/dark"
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
    return code ? <Room key={code} code={code} /> : <Dark title="This link has no room in it." text="Part of it may be missing. Ask for the whole link, or type the code." />
}
