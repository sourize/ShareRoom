"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { RoomHeader } from "@/components/room/room-header"
import { ChatArea } from "@/components/room/chat-area"
import { MessageInput } from "@/components/room/message-input"
import { ParticipantsModal } from "@/components/room/participants-modal"
import { useRoom } from "@/hooks/useRoom"
import { Loader2 } from "lucide-react"

export default function RoomPage() {
    const params = useParams()
    const router = useRouter()
    const roomId = params?.roomId as string
    const [username, setUsername] = React.useState<string>("")
    const [isClient, setIsClient] = React.useState(false)
    const [isParticipantsOpen, setIsParticipantsOpen] = React.useState(false)

    React.useEffect(() => {
        setIsClient(true)
        if (typeof window !== 'undefined') {
            const storedName = sessionStorage.getItem("share-room-username")
            if (!storedName) {
                const anon = `User-${Math.floor(Math.random() * 1000)}`
                sessionStorage.setItem("share-room-username", anon)
                setUsername(anon)
            } else {
                setUsername(storedName)
            }
        }
    }, [router, roomId])

    const { messages, participants, sendMessage, uploadFile, error } = useRoom(roomId, username)

    if (!isClient || !username) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-[#FBFBFB]">
                <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
            </div>
        )
    }

    return (
        <div className="flex h-screen flex-col bg-[#FBFBFB]">
            <RoomHeader
                roomId={roomId}
                participantCount={participants.length || 1}
                onViewParticipants={() => setIsParticipantsOpen(true)}
            />
            {error && (
                <div className="bg-red-50 text-red-600 px-4 py-2 text-sm text-center border-b border-red-100 flex items-center justify-center gap-2">
                    <span className="font-semibold">Connection Error:</span> {error}
                </div>
            )}
            <ChatArea messages={messages} />
            <MessageInput onSendMessage={sendMessage} onUploadFile={uploadFile} username={username} />

            <ParticipantsModal
                isOpen={isParticipantsOpen}
                onClose={() => setIsParticipantsOpen(false)}
                participants={participants}
                currentUsername={username}
            />
        </div>
    )
}
