import { Copy, Users, Check } from 'lucide-react'
import { useState } from 'react'
import './RoomHeader.css'

function RoomHeader({ roomCode, participantCount = 1 }) {
    const [copied, setCopied] = useState(false)

    const handleCopyCode = async () => {
        try {
            await navigator.clipboard.writeText(roomCode)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error('Failed to copy:', err)
        }
    }

    return (
        <div className="room-header">
            <div className="room-code-section" onClick={handleCopyCode}>
                <span className="room-code-label">Room:</span>
                <span className="room-code-value">{roomCode}</span>
                <button className="copy-button" title="Copy room code">
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
                {copied && <span className="copied-toast">Copied!</span>}
            </div>

            <div className="participants-section">
                <Users size={18} />
                <span className="participant-count">{participantCount}</span>
                <span className="participant-label">online</span>
            </div>
        </div>
    )
}

export default RoomHeader
