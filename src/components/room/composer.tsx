"use client"

import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react"
import { ClipIcon, CloseIcon, CodeIcon, SendIcon } from "@/components/icons"
import { looksLikeCode } from "@/lib/highlight"
import type { Note } from "@/lib/note"
import { fileSize, MAX_FILE, MAX_TEXT } from "@/lib/room"

type Send = (note: Pick<Note, "kind" | "text" | "file" | "blob">) => Promise<void>

/** Known up front, so the space for a picture is there before the picture is. */
async function dimensions(file: File) {
    if (!file.type.startsWith("image/")) return {}
    try {
        const bitmap = await createImageBitmap(file)
        const { width, height } = bitmap
        bitmap.close()
        return { width, height }
    } catch {
        return {}
    }
}

export function Composer({ disabled, send }: { disabled: boolean; send: Send }) {
    const [text, setText] = useState("")
    const [code, setCode] = useState(false)
    const [files, setFiles] = useState<File[]>([])
    const [error, setError] = useState("")
    const [dragging, setDragging] = useState(false)
    const box = useRef<HTMLTextAreaElement>(null)
    const picker = useRef<HTMLInputElement>(null)

    const add = (list: Iterable<File>) => {
        const all = [...list]
        const fits = all.filter((f) => f.size <= MAX_FILE)
        setFiles((old) => [...old, ...fits])
        setError(fits.length < all.length ? "Files can be up to 5 MB each. The bigger ones were left out." : "")
        box.current?.focus()
    }

    useEffect(() => {
        const over = (e: DragEvent) => {
            if (!e.dataTransfer?.types.includes("Files")) return
            e.preventDefault()
            setDragging(true)
        }
        const leave = (e: DragEvent) => { if (!e.relatedTarget) setDragging(false) }
        const drop = (e: DragEvent) => {
            if (!e.dataTransfer?.files.length) return
            e.preventDefault()
            setDragging(false)
            add(e.dataTransfer.files)
        }
        addEventListener("dragover", over)
        addEventListener("dragleave", leave)
        addEventListener("drop", drop)
        return () => {
            removeEventListener("dragover", over)
            removeEventListener("dragleave", leave)
            removeEventListener("drop", drop)
        }
    }, [])

    const submit = (e?: FormEvent) => {
        e?.preventDefault()
        if (disabled) return
        for (const f of files)
            void dimensions(f).then((d) => send({ kind: "file", text: "", blob: f, file: { name: f.name.slice(-255), type: f.type.slice(0, 255), size: f.size, ...d } }))
        if (text.trim()) void send({ kind: code ? "code" : "text", text: code ? text.replace(/^\n+|\s+$/g, "") : text.trim() })
        setText("")
        setFiles([])
        setCode(false)
        setError("")
        box.current?.focus()
    }

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "Enter" || e.nativeEvent.isComposing) return
        const phone = matchMedia("(pointer: coarse)").matches
        // In code, and on a phone keyboard, Enter starts a new line.
        if (e.ctrlKey || e.metaKey || (!e.shiftKey && !code && !phone)) submit(e)
    }

    const onPaste = (e: ClipboardEvent) => {
        if (e.clipboardData.files.length) {
            e.preventDefault()
            add(e.clipboardData.files)
        } else if (!text && looksLikeCode(e.clipboardData.getData("text"))) setCode(true)
    }

    const canSend = !disabled && (!!text.trim() || files.length > 0)
    return (
        <form onSubmit={submit} className="card relative rounded-[22px]! has-[textarea:focus-visible]:border-[#b9b2f5]">
            {dragging && <div className="absolute inset-0 z-10 grid place-items-center rounded-[21px] bg-brand text-lg font-semibold text-white">Drop it here</div>}
            {files.length > 0 && (
                <ul className="flex flex-wrap gap-2 px-3 pt-3">
                    {files.map((f, i) => (
                        <li key={i} className="flex max-w-full items-center gap-2 rounded-xl bg-tint pl-3">
                            <span className="truncate font-medium">{f.name}</span> <span className="shrink-0 text-sm text-soft">{fileSize(f.size)}</span>
                            <button type="button" className="btn-icon size-10!" aria-label={`Remove ${f.name}`} onClick={() => setFiles((old) => old.filter((_, j) => j !== i))}><CloseIcon size={16} /></button>
                        </li>
                    ))}
                </ul>
            )}
            <p role="alert" className="px-4 pt-3 font-medium text-late empty:hidden">{error}</p>
            <div className="flex items-end gap-0.5 p-1.5">
                <button type="button" className="btn-icon" aria-label="Code" title="Send as code" aria-pressed={code} onClick={() => { setCode(!code); box.current?.focus() }}><CodeIcon /></button>
                <button type="button" className="btn-icon" aria-label="Add a file" title="Add a file" onClick={() => picker.current!.click()}><ClipIcon /></button>
                <input ref={picker} type="file" multiple hidden onChange={(e) => { add(e.target.files!); e.target.value = "" }} />
                <textarea ref={box} value={text} rows={1} maxLength={MAX_TEXT} disabled={disabled} aria-label={code ? "Write code" : "Write a message"}
                    placeholder={code ? "Paste or type code…" : "Write a message…"} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} onPaste={onPaste}
                    spellCheck={!code} autoCapitalize={code ? "none" : undefined} autoCorrect={code ? "off" : undefined}
                    className={`field-sizing-content max-h-[38dvh] min-h-11 min-w-0 grow resize-none bg-transparent px-2 py-2.5 text-base leading-snug outline-none placeholder:text-[#6d6c83] ${code ? "font-mono" : ""}`} />
                <button className="btn btn-main size-11 shrink-0 p-0!" aria-label="Send" title={code ? "Send (Ctrl + Enter)" : "Send (Enter)"} disabled={!canSend}><SendIcon /></button>
            </div>
        </form>
    )
}
