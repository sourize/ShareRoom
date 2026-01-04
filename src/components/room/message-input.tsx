import { useState, useRef, useEffect } from "react"
import { Image as ImageIcon, FileText, Send, Code, X, Loader2, Paperclip } from "lucide-react"
import { cn } from "@/lib/utils"

interface MessageInputProps {
    onSendMessage: (content: string, type: 'text' | 'code') => Promise<void>
    onUploadFile: (file: File) => Promise<void>
    username?: string
}

export function MessageInput({ onSendMessage, onUploadFile, username = "Me" }: MessageInputProps) {
    const [text, setText] = useState("")
    const [isCodeMode, setIsCodeMode] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [isSending, setIsSending] = useState(false)

    const fileInputRef = useRef<HTMLInputElement>(null)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    // Clean up preview URL
    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl)
        }
    }, [previewUrl])

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto"
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
        }
    }, [text])

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if ((!text.trim() && !selectedFile) || isSending) return

        setIsSending(true)
        try {
            if (selectedFile) {
                await onUploadFile(selectedFile)
            }
            if (text.trim()) {
                await onSendMessage(text, isCodeMode ? 'code' : 'text')
            }
            setText("")
            setSelectedFile(null)
            setPreviewUrl(null)
            setIsCodeMode(false)
            if (textareaRef.current) textareaRef.current.style.height = "auto"
        } catch (error) {
            console.error("Error sending message:", error)
        } finally {
            setIsSending(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            handleSubmit()
        }
    }

    const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
        const items = e.clipboardData.items
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf("image") !== -1) {
                const file = items[i].getAsFile()
                if (file) {
                    e.preventDefault()
                    setSelectedFile(file)
                    const url = URL.createObjectURL(file)
                    setPreviewUrl(url)
                    return
                }
            }
        }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const file = e.target.files[0]
            setSelectedFile(file)
            if (file.type.startsWith('image/')) {
                const url = URL.createObjectURL(file)
                setPreviewUrl(url)
            } else {
                setPreviewUrl(null)
            }
            e.target.value = ""
        }
    }

    const removeFile = () => {
        setSelectedFile(null)
        setPreviewUrl(null)
    }

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-transparent p-4 pb-6 z-50 pointer-events-none">
            <div className="container max-w-4xl mx-auto flex items-end gap-3 pointer-events-auto">

                {/* Unified Input Bar */}
                <div className={cn(
                    "flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-neutral-200 transition-colors focus-within:border-neutral-300 focus-within:ring-1 focus-within:ring-neutral-100",
                    isCodeMode && "bg-neutral-50/50"
                )}>

                    {/* Preview Area (Inside the pill, top section) */}
                    {selectedFile && (
                        <div className="p-3 border-b border-neutral-100 flex items-center gap-3">
                            <div className="relative group">
                                {previewUrl ? (
                                    <img src={previewUrl} alt="Preview" className="h-16 w-auto rounded-md object-cover border border-neutral-200" />
                                ) : (
                                    <div className="h-16 w-16 bg-neutral-100 rounded-md flex items-center justify-center text-neutral-400">
                                        <FileText className="h-6 w-6" />
                                    </div>
                                )}
                                <button
                                    onClick={removeFile}
                                    className="absolute -top-2 -right-2 bg-white rounded-full p-0.5 shadow-sm border border-neutral-200 hover:text-red-500 transition-colors"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-neutral-700 truncate max-w-[200px]">{selectedFile.name}</p>
                                <p className="text-[10px] text-neutral-400">Ready to send</p>
                            </div>
                        </div>
                    )}

                    {/* Input Row */}
                    <div className="flex items-center p-2 gap-2">
                        {/* 2. Actions */}
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="p-2 text-neutral-400 hover:text-neutral-900 transition-colors rounded-md hover:bg-neutral-100"
                                title="Upload Image"
                                disabled={isSending}
                            >
                                <ImageIcon className="h-4.5 w-4.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsCodeMode(!isCodeMode)}
                                className={cn(
                                    "p-2 transition-colors rounded-md hover:bg-neutral-100",
                                    isCodeMode ? "text-indigo-600 bg-indigo-50 hover:bg-indigo-100" : "text-neutral-400 hover:text-neutral-900"
                                )}
                                title="Code Snippet"
                                disabled={isSending}
                            >
                                <Code className="h-4.5 w-4.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="p-2 text-neutral-400 hover:text-neutral-900 transition-colors rounded-md hover:bg-neutral-100"
                                title="Attach File"
                                disabled={isSending}
                            >
                                <Paperclip className="h-4.5 w-4.5" />
                            </button>
                        </div>

                        {/* 3. Main Input */}
                        <div className="flex-1 min-w-0">
                            <textarea
                                ref={textareaRef}
                                rows={1}
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                onKeyDown={handleKeyDown}
                                onPaste={handlePaste}
                                placeholder={isCodeMode ? "Paste or type code..." : "Type a message..."}
                                className={cn(
                                    "flex w-full bg-transparent px-2 py-3 text-[15px] placeholder:text-neutral-400 focus:outline-none disabled:cursor-not-allowed resize-none overflow-hidden leading-relaxed",
                                    isCodeMode ? "font-mono" : "font-sans text-neutral-900"
                                )}
                                disabled={isSending}
                            />
                        </div>

                        {/* 4. Send Action */}
                        <button
                            onClick={() => handleSubmit()}
                            disabled={(!text.trim() && !selectedFile) || isSending}
                            className={cn(
                                "p-2.5 rounded-lg transition-all duration-200 flex-shrink-0",
                                (!text.trim() && !selectedFile)
                                    ? "text-neutral-300 bg-transparent cursor-not-allowed"
                                    : "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 hover:shadow-md active:scale-95"
                            )}
                        >
                            {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        </button>
                    </div>
                </div>
            </div>

            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileChange}
            />
        </div>
    )
}
