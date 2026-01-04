import { useRef, useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Copy, Download, Check, File } from "lucide-react"
import { ProgressRing } from "@/components/ui/progress-ring"

export interface Message {
    id: string
    sender: string
    content: string
    type: 'text' | 'code' | 'image' | 'file'
    timestamp: Date
    isMe: boolean
}

// Helper to format time
const formatTime = (date: Date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

// Component for a Single Message Block
function MessageBlock({ message, isGrouped }: { message: Message, isGrouped: boolean }) {
    const isMe = message.isMe
    const [copied, setCopied] = useState(false)
    const [timeLeftPercent, setTimeLeftPercent] = useState(100)

    // Calculate expiry logic
    useEffect(() => {
        const expiryTime = new Date(message.timestamp.getTime() + 5 * 60 * 1000).getTime()
        const updateTimer = () => {
            const now = Date.now()
            const totalDuration = 5 * 60 * 1000
            const remaining = Math.max(0, expiryTime - now)
            const percent = (remaining / totalDuration) * 100
            setTimeLeftPercent(percent)
        }
        updateTimer()
        const interval = setInterval(updateTimer, 1000)
        return () => clearInterval(interval)
    }, [message.timestamp])

    const handleCopy = () => {
        navigator.clipboard.writeText(message.content)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const handleDownload = async () => {
        try {
            const response = await fetch(message.content);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const filename = message.content.split('/').pop() || 'download';
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Download failed:', error);
            window.open(message.content, '_blank');
        }
    };

    return (
        <div className={cn("group flex flex-col relative", isGrouped ? "mt-1" : "mt-6")}>

            {/* Sender Metadata (Only if not grouped) */}
            {/* Sender Metadata (Only if not grouped) */}
            {!isGrouped && (
                <div className={cn("flex items-center gap-2 mb-1 pl-1", isMe ? "justify-end" : "justify-start")}>
                    <span className="text-xs font-semibold text-neutral-900">{message.sender}</span>
                    <span className="text-[10px] text-neutral-400">{formatTime(message.timestamp)}</span>
                </div>
            )}

            {/* Bubble Container + Status */}
            <div className={cn("flex w-full items-end gap-2", isMe ? "justify-end" : "justify-start")}>

                {/* Left Side Status (for ME, it would be on left if we want inner-side, but let's stick to outer side for consistency? No, usually next to bubble) */}
                {/* Let's put the ring always on the 'inner' side relative to screen edge, or just consistent 'end' of bubble? */}
                {/* Design choice: For 'Me', ring on Left. For 'Others', ring on Right. */}

                {isMe && (
                    <div title="Expires in 5 minutes" className="mb-1 text-neutral-400">
                        <ProgressRing radius={9} stroke={2.5} progress={timeLeftPercent} />
                    </div>
                )}

                <div className={cn(
                    "relative max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed shadow-sm transition-all border",
                    isMe
                        ? "bg-slate-50 border-slate-100 text-slate-900 rounded-tr-sm"
                        : "bg-white border-neutral-100 text-neutral-900 rounded-tl-sm",
                    message.type === 'code' && "max-w-full w-full sm:max-w-full bg-slate-900 border-slate-800 p-0 overflow-hidden rounded-xl",
                    message.type === 'image' && "p-1 bg-white border-neutral-100"
                )}>

                    {/* Text Content */}
                    {message.type === 'text' && (
                        <div className="whitespace-pre-wrap break-words">{message.content}</div>
                    )}

                    {/* Code Content */}
                    {message.type === 'code' && (
                        <div className="relative group/code">
                            <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
                                <span className="text-xs font-mono text-slate-400">Code Snippet</span>
                                <button onClick={handleCopy} className="text-slate-400 hover:text-slate-200 transition-colors">
                                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                                </button>
                            </div>
                            <pre className="p-4 font-mono text-xs text-slate-300 overflow-x-auto">
                                <code>{message.content}</code>
                            </pre>
                        </div>
                    )}

                    {/* Image Content */}
                    {message.type === 'image' && (
                        <div className="relative">
                            <img src={message.content} alt="Shared" className="rounded-xl max-h-[400px] w-auto object-cover" />
                            <button
                                onClick={handleDownload}
                                className="absolute bottom-2 right-2 bg-black/50 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                                title="Download"
                            >
                                <Download className="h-4 w-4" />
                            </button>
                        </div>
                    )}

                    {/* File Content */}
                    {message.type === 'file' && (
                        <div className="flex items-center gap-3 pr-2">
                            <div className="bg-neutral-100 p-2.5 rounded-lg text-neutral-500">
                                <File className="h-5 w-5" />
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <p className="text-sm font-medium truncate">{message.content.split('/').pop()}</p>
                                <p className="text-[10px] text-neutral-400">Document</p>
                            </div>
                            <button onClick={handleDownload} className="text-neutral-400 hover:text-neutral-900 p-1">
                                <Download className="h-4 w-4" />
                            </button>
                        </div>
                    )}

                    {/* Text Copy Action (Hover only, outside bubble for cleaner look? Or subtle inside?) */}
                    {/* Let's put it absolute side for text messages like Linear/Slack */}
                    {message.type === 'text' && (
                        <div className={cn(
                            "absolute top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity",
                            isMe ? "-left-8" : "-right-8"
                        )}>
                            <button onClick={handleCopy} className="text-neutral-300 hover:text-neutral-500 p-1">
                                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            </button>
                        </div>
                    )}

                </div>
            </div>

            {/* Ring for Others */}
            {!isMe && (
                <div title="Expires in 5 minutes" className="mb-1 text-neutral-400">
                    <ProgressRing radius={9} stroke={2.5} progress={timeLeftPercent} />
                </div>
            )}

        </div>
    )
}

interface ChatAreaProps {
    messages: Message[]
}

export function ChatArea({ messages }: ChatAreaProps) {
    const bottomRef = useRef<HTMLDivElement>(null)

    // Auto-scroll on new message
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages.length])

    return (
        <div className="flex-1 overflow-y-auto w-full bg-[#FAFAFA]">
            {/* Central Column Constraint */}
            <div className="max-w-3xl mx-auto px-4 pb-48 pt-8 min-h-full flex flex-col justify-end">

                {messages.length === 0 && (
                    <div className="flex-1 flex flex-col items-center justify-center text-neutral-300 gap-4 select-none">
                        <div className="h-16 w-16 rounded-2xl bg-neutral-100 border border-neutral-200" />
                        <p className="text-sm font-medium">No messages yet</p>
                    </div>
                )}

                {/* Message Mapping with Grouping Logic */}
                {messages.map((msg, index) => {
                    const prevMsg = messages[index - 1]
                    // Group if same sender AND within 5 mins
                    const isGrouped = prevMsg &&
                        prevMsg.sender === msg.sender &&
                        (msg.timestamp.getTime() - prevMsg.timestamp.getTime() < 5 * 60 * 1000)

                    return (
                        <MessageBlock key={msg.id} message={msg} isGrouped={!!isGrouped} />
                    )
                })}

                <div ref={bottomRef} />
            </div>
        </div>
    )
}
