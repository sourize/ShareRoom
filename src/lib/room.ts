import { deriveRoom, newCode } from "./crypto"
import { call } from "./supabase"

export const MAX_FILE = 5 * 1024 * 1024
export const MAX_TEXT = 20_000
export const LENGTHS = [{ minutes: 5, label: "5 min" }, { minutes: 15, label: "15 min" }, { minutes: 60, label: "1 hour" }]

const NAMES = "Heron Wren Swift Finch Robin Plover Osprey Kestrel Magpie Starling Lark Egret Ibis Curlew Dunlin Siskin Linnet Avocet Petrel Tern Bunting Bulbul Hoopoe Myna Kite Drongo Barbet Pitta Shrike Oriole".split(" ")

/** Kept for this tab only, so a refresh does not turn you into someone else. */
export function remember(key: string, fallback: () => string) {
    const value = sessionStorage.getItem(key) ?? fallback()
    sessionStorage.setItem(key, value)
    return value
}
export const whoAmI = () => ({
    from: remember("me", () => crypto.randomUUID()),
    name: remember("name", () => NAMES[Math.floor(Math.random() * NAMES.length)]),
})
export const saveName = (name: string) => sessionStorage.setItem("name", name)
export const ownerToken = (roomId: string) => sessionStorage.getItem(`owner:${roomId}`)

/** Opens a new room and returns its code. */
export async function openRoom(minutes: number) {
    const code = newCode()
    const { id } = await deriveRoom(code)
    const owner = crypto.randomUUID()
    await call("open_room", { p_room: id, p_owner: owner, p_minutes: minutes })
    sessionStorage.setItem(`owner:${id}`, owner)
    return code
}

export const clock = (ms: number) => {
    const s = Math.max(0, Math.ceil(ms / 1000))
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}
export const fileSize = (n: number) => (n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`)
