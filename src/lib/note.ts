export type Payload = {
    from: string
    name: string
    kind: "text" | "code" | "file"
    text: string
    file?: { name: string; type: string; size: number; width?: number; height?: number }
}
export type Note = Payload & { id: string; seq?: number; blob?: Blob; error?: string }

/**
 * A decrypted note was written by someone else's browser, and one bad note must not break the room for everyone.
 * Returns only the fields we know, or null. Anything extra, such as an `error` or `blob`, is left behind.
 */
export function readPayload(v: unknown): Payload | null {
    const p = v as Payload
    const text = (x: unknown, max: number) => typeof x === "string" && x.length <= max
    const side = (x: unknown) => x === undefined || (typeof x === "number" && x > 0 && x < 100_000)
    if (!p || !text(p.from, 36) || !text(p.name, 24) || !text(p.text, 20_000) || !["text", "code", "file"].includes(p.kind)) return null
    const note = { from: p.from, name: p.name, kind: p.kind, text: p.text }
    if (p.kind !== "file") return note
    const f = p.file
    if (!f || !text(f.name, 255) || !text(f.type, 255) || typeof f.size !== "number" || !side(f.width) || !side(f.height)) return null
    return { ...note, file: { name: f.name, type: f.type, size: f.size, width: f.width, height: f.height } }
}
