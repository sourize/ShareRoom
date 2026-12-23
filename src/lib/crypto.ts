// The room code is the only secret. It gives both the room id (sent to the server)
// and the key (never sent), and neither can be worked back to the code.
// 60 random bits is the real protection; the 50,000 rounds only make each guess dearer without slowing a phone.

const ALPHABET = "0123456789abcdefghjkmnpqrstvwxyz" // no i, l, o or u, so a code can be read out loud
const LENGTH = 12 // 60 bits

export type RoomKey = { id: string; key: CryptoKey }

export function newCode() {
    return format([...crypto.getRandomValues(new Uint8Array(LENGTH))].map((b) => ALPHABET[b % 32]).join(""))
}

const format = (s: string) => s.match(/.{1,4}/g)?.join("-") ?? ""

/** Accepts a code or a whole link, in any case, with or without dashes. Null if it cannot be a room code. */
export function parseCode(input: string) {
    const code = input.slice(input.lastIndexOf("#") + 1).toLowerCase()
        .replace(/[\s-]/g, "").replace(/o/g, "0").replace(/[il]/g, "1")
    return code.length === LENGTH && [...code].every((c) => ALPHABET.includes(c)) ? format(code) : null
}

export async function deriveRoom(code: string): Promise<RoomKey> {
    const raw = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveBits"])
    const bits = await crypto.subtle.deriveBits(
        { name: "PBKDF2", hash: "SHA-512", salt: new TextEncoder().encode("shareroom/v1"), iterations: 50_000 }, raw, 384)
    return {
        id: [...new Uint8Array(bits, 0, 16)].map((b) => b.toString(16).padStart(2, "0")).join(""),
        key: await crypto.subtle.importKey("raw", new Uint8Array(bits, 16, 32), "AES-GCM", false, ["encrypt", "decrypt"]),
    }
}

// `label` ties the text to where it belongs, so the server cannot swap one note or file for another.
export async function seal(key: CryptoKey, label: string, data: Uint8Array<ArrayBuffer>) {
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(label) }, key, data)
    return toBase64(new Blob([iv, sealed]))
}

export async function unseal(key: CryptoKey, label: string, base64: string) {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
    return new Uint8Array(await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: bytes.subarray(0, 12), additionalData: new TextEncoder().encode(label) }, key, bytes.subarray(12)))
}

export const sealJson = (key: CryptoKey, label: string, value: unknown) =>
    seal(key, label, new TextEncoder().encode(JSON.stringify(value)))

export const unsealJson = async <T>(key: CryptoKey, label: string, base64: string): Promise<T> =>
    JSON.parse(new TextDecoder().decode(await unseal(key, label, base64)))

async function toBase64(blob: Blob) {
    const bytes = new Uint8Array(await blob.arrayBuffer())
    let s = ""
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
    return btoa(s)
}
