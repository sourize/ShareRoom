"use client"

import { Modal } from "@/components/ui/modal"
import { Users } from "lucide-react"

interface ParticipantsModalProps {
    isOpen: boolean
    onClose: () => void
    participants: string[] // List of names
    currentUsername: string
}

export function ParticipantsModal({ isOpen, onClose, participants, currentUsername }: ParticipantsModalProps) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Participants (${participants.length})`}>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {participants.length === 0 && (
                    <p className="text-neutral-500 italic text-sm">No one else is here...</p>
                )}
                {participants.map((name, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded-md hover:bg-neutral-50">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                            <Users className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-medium text-neutral-900">
                                {name} {name === currentUsername && <span className="text-neutral-400 font-normal">(You)</span>}
                            </p>
                        </div>
                        <div className="h-2 w-2 rounded-full bg-green-500" />
                    </div>
                ))}
            </div>
        </Modal>
    )
}
