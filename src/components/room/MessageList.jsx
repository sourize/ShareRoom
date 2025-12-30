import { useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'
import './MessageList.css'

function MessageList({ messages }) {
    const listRef = useRef(null)

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight
        }
    }, [messages])

    if (messages.length === 0) {
        return (
            <div className="message-list-empty" ref={listRef}>
                <div className="empty-state">
                    <div className="empty-icon">💬</div>
                    <h3>No messages yet</h3>
                    <p>Start sharing text, images, or videos with everyone in this room!</p>
                </div>
            </div>
        )
    }

    return (
        <div className="message-list" ref={listRef}>
            {messages.map((message) => (
                <MessageBubble
                    key={message.id}
                    message={message}
                    isOwn={message.isOwn}
                />
            ))}
        </div>
    )
}

export default MessageList
