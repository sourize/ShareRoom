"use client"

import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react"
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

    return (
        <form onSubmit={submit} className="on-paper sheet relative has-[textarea:focus-visible]:outline-2 outline-print lg:mr-10 lg:mb-8 lg:ml-1">
            {dragging && <div className="absolute inset-0 z-10 grid place-items-center bg-print text-xl font-extrabold text-white">Let go to add it</div>}
            {files.length > 0 && (
                <ul className="flex flex-wrap gap-2 px-3 pt-3">
                    {files.map((f, i) => (
                        <li key={i} className="flex max-w-full items-center gap-2 bg-print pl-3 text-white">
                            <span className="truncate">{f.name}</span> <span className="shrink-0">{fileSize(f.size)}</span>
                            <button type="button" className="size-10 shrink-0 -outline-offset-3" aria-label={`Remove ${f.name}`} onClick={() => setFiles((old) => old.filter((_, j) => j !== i))}>✕</button>
                        </li>
                    ))}
                </ul>
            )}
            <p role="alert" className="px-4 pt-3 font-semibold empty:hidden">{error}</p>
            <textarea ref={box} value={text} rows={1} maxLength={MAX_TEXT} disabled={disabled} aria-label={code ? "Write code" : "Write a note"}
                placeholder={code ? "Paste or type code" : "Write a note"} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} onPaste={onPaste}
                spellCheck={!code} autoCapitalize={code ? "none" : undefined} autoCorrect={code ? "off" : undefined}
                className={`block field-sizing-content max-h-[38dvh] min-h-13 w-full resize-none bg-transparent px-4 pt-4 pb-2 text-base leading-snug outline-none placeholder:text-[#4a2e40] ${code ? "font-mono" : ""}`} />
            <div className="flex items-center gap-1 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:pb-2">
                <button type="button" className={`btn px-3 ${code ? "btn-solid" : ""}`} aria-pressed={code} onClick={() => { setCode(!code); box.current?.focus() }}>Code</button>
                <button type="button" className="btn px-3" onClick={() => picker.current!.click()}>Add a file</button>
                <input ref={picker} type="file" multiple hidden onChange={(e) => { add(e.target.files!); e.target.value = "" }} />
                <span className="ml-auto hidden pt-1 pr-2 text-sm text-[#4a2e40] sm:inline">{code ? "Ctrl + Enter to send" : ""}</span>
                <button className="btn btn-solid ml-auto px-6 sm:ml-0" disabled={disabled || (!text.trim() && !files.length)}>Send</button>
            </div>
        </form>
    )
}
