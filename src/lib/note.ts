export type Payload = {
    from: string
    name: string
    kind: "text" | "code" | "file"
    text: string
    file?: { name: string; type: string; size: number; width?: number; height?: number }
}
export type Note = Payload & { id: string; seq?: number; blob?: Blob; error?: string }

/** A decrypted note was written by someone else's browser. One bad note must not break the room for everyone. */
export function isPayload(v: unknown): v is Payload {
    const p = v as Payload
    const text = (x: unknown, max: number) => typeof x === "string" && x.length <= max
    const side = (x: unknown) => x === undefined || (typeof x === "number" && x > 0 && x < 100_000)
    return !!p && text(p.from, 36) && text(p.name, 24) && text(p.text, 20_000) && ["text", "code", "file"].includes(p.kind)
        && (p.kind === "file"
            ? !!p.file && text(p.file.name, 255) && text(p.file.type, 255) && typeof p.file.size === "number" && side(p.file.width) && side(p.file.height)
            : p.file === undefined)
}
