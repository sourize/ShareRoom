"use client"

import { useEffect, useState } from "react"
import { CheckIcon, CopyIcon, DownloadIcon, FileIcon } from "@/components/icons"
import type { useRoom } from "@/hooks/useRoom"
import { highlight } from "@/lib/highlight"
import type { Note } from "@/lib/note"
import { fileSize } from "@/lib/room"
import { Avatar } from "./people"

// Only plain picture formats are shown. An SVG or HTML file can carry scripts, so those are download only.
const PICTURE = /^image\/(png|jpeg|gif|webp|avif)$/

export function NoteView({ note, mine, first, room }: { note: Note; mine: boolean; first: boolean; room: ReturnType<typeof useRoom> }) {
    const waiting = note.seq === undefined && !note.error
    return (
        <article className={`arrive flex max-w-full gap-2.5 ${mine ? "flex-row-reverse" : ""} ${first ? "mt-4" : ""}`}>
            {!mine && <div className="w-8 shrink-0 pt-6">{first && <Avatar id={note.from} name={note.name} small />}</div>}
            <div className={`flex min-w-0 flex-col ${mine ? "max-w-[min(88%,38rem)] items-end" : "max-w-[min(84%,38rem)] items-start"}`}>
                {first && <p className="mb-1 px-1 text-sm font-semibold text-soft">{mine ? "You" : note.name}</p>}
                <div aria-busy={waiting} className={`flex max-w-full items-center gap-1 ${mine ? "flex-row-reverse" : ""} ${waiting ? "opacity-60" : ""}`}>
                    {note.kind === "text" && <>
                        <p className={`min-w-0 rounded-[20px] px-4 py-2.5 leading-snug whitespace-pre-wrap [overflow-wrap:anywhere] ${mine ? "rounded-br-md bg-brand text-white" : "rounded-bl-md border border-line bg-white"}`}>
                            <Linked text={note.text} />
                        </p>
                        <Copy text={note.text} />
                    </>}
                    {note.kind === "code" && <Code text={note.text} />}
                    {note.kind === "file" && note.file && <Attachment note={note} file={note.file} read={room.readFile} />}
                </div>
                {note.error && (
                    <p role="alert" className="mt-1 px-1 text-sm font-medium text-late">
                        Not sent. {note.error}{" "}
                        <button className="py-1 font-bold underline underline-offset-4" onClick={() => room.deliver(note)}>Try again</button>{" "}
                        <button className="py-1 underline underline-offset-4" onClick={() => room.discard(note.id)}>Remove</button>
                    </p>
                )}
                {waiting && <p className="sr-only">Sending…</p>}
            </div>
        </article>
    )
}

function Copy({ text, onDark }: { text: string; onDark?: boolean }) {
    const [copied, setCopied] = useState(false)
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch { /* the browser said no; the text can still be selected */ }
    }
    const look = onDark ? "flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium hover:bg-white/10 outline-white!" : "btn-icon size-9!"
    return (
        <button className={look} onClick={copy} aria-label={copied ? "Copied" : "Copy"}>
            {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}{onDark && (copied ? "Copied" : "Copy")}
        </button>
    )
}

function Code({ text }: { text: string }) {
    return (
        <div className="max-w-full min-w-0 overflow-hidden rounded-[18px] bg-glass text-[#f3f1ff]">
            <div className="flex items-center justify-between gap-8 border-b border-white/10 py-1 pr-1.5 pl-4 text-sm text-[#c3bfe6]">Code<Copy text={text} onDark /></div>
            <pre className="overflow-x-auto overscroll-x-contain p-4 font-mono text-[13px] leading-relaxed outline-white! -outline-offset-3!" tabIndex={0} aria-label="Code">
                <code translate="no">{highlight(text).map((t, i) => t.kind ? <span key={i} className={`tok-${t.kind}`}>{t.text}</span> : t.text)}</code>
            </pre>
        </div>
    )
}

function Linked({ text }: { text: string }) {
    return text.split(/(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]}'])/).map((part, i) =>
        i % 2 ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 outline-current!">{part}</a> : part)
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
        <div className="max-w-full min-w-0 overflow-hidden rounded-[18px] border border-line bg-white">
            {picture && (
                <div className="flex max-w-full items-center justify-center overflow-hidden bg-[#f1f0f8]"
                    style={{ aspectRatio: `${width} / ${height}`, width: Math.min(width, 460, (380 * width) / height) }}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- decrypted in this browser, so there is no URL to optimise */}
                    {url && <img src={url} alt={file.name} width={width} height={height} className="size-full object-contain" />}
                </div>
            )}
            <div className="flex items-center gap-3 py-2 pr-2 pl-3">
                {!picture && <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint text-brand"><FileIcon /></span>}
                <p className="min-w-0 grow leading-snug [overflow-wrap:anywhere]"><b className="font-semibold">{file.name}</b><br /><span className="text-sm text-soft">{fileSize(file.size)}</span></p>
                <button className="btn-icon" onClick={download} disabled={state === "busy"} aria-label={`Download ${file.name}`}><DownloadIcon /></button>
            </div>
            <p role="alert" className="px-3 pb-3 text-sm text-late empty:hidden">{state === "failed" ? "Could not load this file. Try the download button again." : ""}</p>
        </div>
    )
}
