"use client"

import { useEffect, useState } from "react"
import { CodeText } from "@/components/code-text"
import type { useRoom } from "@/hooks/useRoom"
import type { Note } from "@/lib/note"
import { fileSize } from "@/lib/room"

// Only plain picture formats are shown. An SVG or HTML file can carry scripts, so those are download only.
const PICTURE = /^image\/(png|jpeg|gif|webp|avif)$/

export function NoteView({ note, mine, named, room }: { note: Note; mine: boolean; named: boolean; room: ReturnType<typeof useRoom> }) {
    const [copied, setCopied] = useState(false)
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(note.text)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch { /* the browser said no; the text can still be selected */ }
    }
    const waiting = note.seq === undefined && !note.error

    return (
        <article className={`arrive flex max-w-[94%] flex-col ${mine ? "items-end self-end" : "items-start self-start"}`}>
            {named && <p className="mb-1.5 text-sm font-bold">{mine ? "You" : note.name}</p>}
            <div className={`sheet max-w-full sm:max-w-[34rem] ${note.kind === "code" ? "sheet-code" : ""}`} aria-busy={waiting}>
                {note.kind === "text" && <p className="px-4 pt-3 pb-2.5 leading-snug whitespace-pre-wrap [overflow-wrap:anywhere]"><Linked text={note.text} /></p>}
                {note.kind === "code" && <CodeText code={note.text} />}
                {note.kind === "file" && note.file && <Attachment note={note} file={note.file} read={room.readFile} />}
            </div>
            <div className="flex min-h-9 items-center gap-4 text-sm">
                {note.error ? (
                    <p role="alert" className="font-semibold">
                        Not sent. {note.error}{" "}
                        <button className="underline underline-offset-4" onClick={() => room.deliver(note)}>Try again</button>{" "}
                        <button className="underline underline-offset-4" onClick={() => room.discard(note.id)}>Remove</button>
                    </p>
                ) : waiting ? <span>Sending…</span>
                    : note.kind !== "file" && <button className="-mx-3 px-3 py-2 underline-offset-4 hover:underline" onClick={copy}>{copied ? "Copied" : "Copy"}</button>}
            </div>
        </article>
    )
}

function Linked({ text }: { text: string }) {
    return text.split(/(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]}'])/).map((part, i) =>
        i % 2 ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{part}</a> : part)
}

function Attachment({ note, file, read }: { note: Note; file: NonNullable<Note["file"]>; read: (n: Note) => Promise<Uint8Array<ArrayBuffer>> }) {
    const picture = PICTURE.test(file.type)
    const [url, setUrl] = useState<string>()
    const [state, setState] = useState<"idle" | "busy" | "failed">("idle")
    const sent = note.seq !== undefined || !!note.blob

    useEffect(() => {
        if (!picture || !sent) return
        let made: string | undefined
        let gone = false
        read(note).then((bytes) => {
            if (gone) return
            made = URL.createObjectURL(new Blob([bytes], { type: file.type }))
            setUrl(made)
        }, () => !gone && setState("failed"))
        return () => {
            gone = true
            if (made) URL.revokeObjectURL(made)
        }
        // A note's file never changes, so its id is enough.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [note.id, picture, sent])

    const download = async () => {
        setState("busy")
        try {
            const link = URL.createObjectURL(new Blob([await read(note)], { type: "application/octet-stream" }))
            const a = document.createElement("a")
            a.href = link
            a.download = file.name
            a.click()
            setTimeout(() => URL.revokeObjectURL(link), 10_000)
            setState("idle")
        } catch {
            setState("failed")
        }
    }

    const { width = 4, height = 3 } = file
    return (
        <div>
            {picture && (
                <div className="flex max-w-full items-center justify-center overflow-hidden bg-black/10"
                    style={{ aspectRatio: `${width} / ${height}`, width: Math.min(width, 540, (420 * width) / height) }}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- decrypted in this browser, so there is no URL to optimise */}
                    {url && <img src={url} alt={file.name} className="size-full object-contain" />}
                </div>
            )}
            <div className="flex items-center justify-between gap-5 px-4 pt-2.5 pb-2">
                <p className="min-w-0 leading-snug [overflow-wrap:anywhere]"><b>{file.name}</b> <span className="whitespace-nowrap">{fileSize(file.size)}</span></p>
                <button className="on-paper shrink-0 py-2 font-semibold underline underline-offset-4" onClick={download} disabled={state === "busy"}>
                    {state === "busy" ? "Fetching…" : state === "failed" ? "Failed. Retry" : "Download"}
                </button>
            </div>
        </div>
    )
}
