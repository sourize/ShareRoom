import { Copy, Download, Check, FileText, Image, Film, File, Clock } from 'lucide-react'
import { useState, useEffect } from 'react'
import { MESSAGE_EXPIRY_MS } from '../../lib/supabase'
import './MessageBubble.css'

function MessageBubble({ message, isOwn = false }) {
    const [copied, setCopied] = useState(false)
    const [timeLeft, setTimeLeft] = useState(null)

    // Calculate and update time remaining
    useEffect(() => {
        const expiresAt = message.expiresAt || (message.timestamp + MESSAGE_EXPIRY_MS)

        const updateTimeLeft = () => {
            const remaining = Math.max(0, expiresAt - Date.now())
            setTimeLeft(remaining)
        }

        updateTimeLeft()
        const interval = setInterval(updateTimeLeft, 1000)

        return () => clearInterval(interval)
    }, [message.expiresAt, message.timestamp])

    const handleCopy = async () => {
        if (message.type === 'text') {
            try {
                await navigator.clipboard.writeText(message.content)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
            } catch (err) {
                console.error('Failed to copy:', err)
            }
        }
    }

    const handleDownload = () => {
        if (message.fileUrl) {
            const link = document.createElement('a')
            link.href = message.fileUrl
            link.download = message.fileName || 'download'
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
        }
    }

    const getFileIcon = () => {
        switch (message.fileType) {
            case 'image':
                return <Image size={20} />
            case 'video':
                return <Film size={20} />
            case 'document':
                return <FileText size={20} />
            default:
                return <File size={20} />
        }
    }

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const formatTimeLeft = (ms) => {
        if (ms <= 0) return 'Expiring...'
        const seconds = Math.floor(ms / 1000)
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        if (mins > 0) {
            return `${mins}:${secs.toString().padStart(2, '0')}`
        }
        return `${secs}s`
    }

    const isExpiringSoon = timeLeft !== null && timeLeft < 30000 // Less than 30 seconds

    return (
        <div className={`message-bubble ${isOwn ? 'message-own' : 'message-other'} ${isExpiringSoon ? 'expiring-soon' : ''}`}>
            {!isOwn && (
                <div className="message-sender">{message.sender}</div>
            )}

            <div className="message-content-wrapper">
                {message.type === 'text' ? (
                    <p className="message-text">{message.content}</p>
                ) : (
                    <div className="message-file">
                        {message.type === 'image' && message.fileUrl && (
                            <div className="file-preview">
                                <img src={message.fileUrl} alt={message.fileName} />
                            </div>
                        )}
                        {message.type === 'video' && message.fileUrl && (
                            <div className="file-preview">
                                <video src={message.fileUrl} controls />
                            </div>
                        )}
                        {(message.type !== 'image' && message.type !== 'video') && (
                            <div className="file-info">
                                <div className="file-icon">{getFileIcon()}</div>
                                <div className="file-details">
                                    <span className="file-name">{message.fileName}</span>
                                    <span className="file-size">{message.fileSize}</span>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div className="message-actions">
                    {message.type === 'text' ? (
                        <button
                            className="action-button"
                            onClick={handleCopy}
                            title="Copy message"
                        >
                            {copied ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                    ) : (
                        <button
                            className="action-button"
                            onClick={handleDownload}
                            title="Download file"
                        >
                            <Download size={14} />
                        </button>
                    )}
                </div>
            </div>

            <div className="message-footer">
                <span className="message-time">{formatTime(message.timestamp)}</span>
                {timeLeft !== null && (
                    <span className={`message-expiry ${isExpiringSoon ? 'expiry-warning' : ''}`}>
                        <Clock size={12} />
                        {formatTimeLeft(timeLeft)}
                    </span>
                )}
            </div>
        </div>
    )
}

export default MessageBubble
