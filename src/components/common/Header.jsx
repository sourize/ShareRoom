import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Share2, Copy, Check, Users } from 'lucide-react'
import './Header.css'

function Header({ showBack = false, onBack, roomCode = null, participantCount = 0 }) {
    const [copied, setCopied] = useState(false)

    const handleCopyCode = async () => {
        if (roomCode) {
            try {
                await navigator.clipboard.writeText(roomCode)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
            } catch (err) {
                console.error('Failed to copy:', err)
            }
        }
    }

    return (
        <header className="header">
            <div className="header-container">
                <Link to="/" className="header-logo">
                    <div className="logo-icon">
                        <Share2 size={24} />
                    </div>
                    <span className="logo-text">ShareRoom</span>
                </Link>

                {/* Room info in center when in a room */}
                {roomCode && (
                    <div className="header-room-info">
                        <div className="room-code-section" onClick={handleCopyCode}>
                            <span className="room-code-value">{roomCode}</span>
                            <button className="copy-button" title="Copy room code">
                                {copied ? <Check size={16} /> : <Copy size={16} />}
                            </button>
                            {copied && <span className="copied-toast">Copied!</span>}
                        </div>

                        <div className="participants-badge">
                            <Users size={16} />
                            <span>{participantCount}</span>
                        </div>
                    </div>
                )}

                {showBack && (
                    <button className="header-back" onClick={onBack}>
                        ← Leave Room
                    </button>
                )}
            </div>
        </header>
    )
}

export default Header
