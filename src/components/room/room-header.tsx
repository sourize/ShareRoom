import Link from "next/link"
import { Users, Copy, Check, Hash } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { cn } from "@/lib/utils"

interface RoomHeaderProps {
    roomId: string
    participantCount?: number
    onViewParticipants?: () => void
}

export function RoomHeader({ roomId, participantCount = 1, onViewParticipants }: RoomHeaderProps) {
    const [copied, setCopied] = useState(false)

    const copyRoomId = () => {
        navigator.clipboard.writeText(roomId)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <header className="sticky top-0 z-40 w-full border-b border-neutral-100 bg-white/95 backdrop-blur-sm">
            <div className="container max-w-5xl mx-auto flex h-14 items-center justify-between px-4">

                {/* Left: Product Name (Muted) + Room Context */}
                <div className="flex items-center gap-4">
                    <Link href="/" className="font-serif text-base sm:text-lg font-medium text-neutral-400 hover:text-neutral-600 transition-colors hidden sm:block">
                        ShareRoom
                    </Link>

                    <div className="h-4 w-px bg-neutral-200 hidden sm:block" />

                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-50 rounded-md border border-neutral-100 text-neutral-600 group">
                            <Hash className="h-3.5 w-3.5 text-neutral-400" />
                            <span className="font-mono text-sm font-medium tracking-wide">
                                {roomId}
                            </span>
                            <button
                                onClick={copyRoomId}
                                className="ml-1 text-neutral-400 hover:text-neutral-900 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                title="Copy Room ID"
                            >
                                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right: Participants */}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onViewParticipants}
                    className="text-neutral-500 hover:text-neutral-900 h-8 gap-2 px-2.5"
                >
                    <Users className="h-4 w-4" />
                    <span className="text-sm font-medium">{participantCount}</span>
                </Button>
            </div>
        </header>
    )
}
