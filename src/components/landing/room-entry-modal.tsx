"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Modal } from "@/components/ui/modal"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label" // I might need a label component or just use html
import { ArrowRight, Loader2 } from "lucide-react"

// Simple Label component inline or standard html
function SimpleLabel({ children, htmlFor }: { children: React.ReactNode, htmlFor: string }) {
    return <label htmlFor={htmlFor} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-neutral-600 block mb-2">{children}</label>
}

interface RoomEntryModalProps {
    isOpen: boolean
    onClose: () => void
    mode: "create" | "join"
}

export function RoomEntryModal({ isOpen, onClose, mode }: RoomEntryModalProps) {
    const router = useRouter()
    const [name, setName] = React.useState("")
    const [roomCode, setRoomCode] = React.useState("")
    const [isLoading, setIsLoading] = React.useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        // Simulate delay for "Serious Tool" feel or network
        await new Promise(resolve => setTimeout(resolve, 600))

        let targetCode = roomCode
        if (mode === "create") {
            // Generate random 6-char code
            targetCode = Math.random().toString(36).substring(2, 8).toUpperCase()
        }

        // Store user name in local storage or pass via query param?
        // Supabase is authless. Better to store "displayName" in sessionStorage or localStorage for this session.
        if (typeof window !== 'undefined') {
            sessionStorage.setItem("share-room-username", name)
        }

        router.push(`/room/${targetCode}`)
        // Modal stays open or loading state until redirect happens
    }

    const title = mode === "create" ? "Generate a New Room" : "Join Existing Room"
    const actionLabel = mode === "create" ? "Generate & Enter" : "Join Room"

    // Reset state on open
    React.useEffect(() => {
        if (isOpen) {
            setName("")
            setRoomCode("")
            setIsLoading(false)
        }
    }, [isOpen])

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <SimpleLabel htmlFor="name">Display Name</SimpleLabel>
                    <Input
                        id="name"
                        placeholder="Jane Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        autoFocus
                    />
                </div>

                {mode === "join" && (
                    <div>
                        <SimpleLabel htmlFor="roomCode">Room Code</SimpleLabel>
                        <Input
                            id="roomCode"
                            placeholder="e.g. X7K9P2"
                            value={roomCode}
                            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                            required
                        />
                    </div>
                )}

                <div className="pt-2 flex justify-end gap-2">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={isLoading || !name || (mode === 'join' && !roomCode)}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {actionLabel}
                        {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
                    </Button>
                </div>
            </form>
        </Modal>
    )
}
