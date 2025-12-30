import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Header from '../components/common/Header'
import MessageList from '../components/room/MessageList'
import ChatInput from '../components/room/ChatInput'
import { isSupabaseConfigured, MESSAGE_EXPIRY_MS } from '../lib/supabase'
import {
    createRoom,
    sendMessage,
    getMessages,
    subscribeToMessages,
    uploadFile,
    trackPresence
} from '../services/roomService'
import './RoomPage.css'

function RoomPage() {
    const { roomCode } = useParams()
    const navigate = useNavigate()
    const [messages, setMessages] = useState([])
    const [participantCount, setParticipantCount] = useState(1)
    const [isLoading, setIsLoading] = useState(true)

    // Generate a session ID for this user
    const [sessionId] = useState(() =>
        Math.random().toString(36).substring(2, 10)
    )

    // Initialize room and load messages
    useEffect(() => {
        let messageSubscription;
        let presenceSubscription;
        let expiryInterval;

        async function initialize() {
            setIsLoading(true)

            // Create room if it doesn't exist (or join existing)
            await createRoom(roomCode)

            // Load existing messages
            const { messages: existingMessages } = await getMessages(roomCode)

            // Transform messages to component format
            const formattedMessages = existingMessages.map(msg => ({
                id: msg.id,
                type: msg.type,
                content: msg.content,
                fileName: msg.file_name,
                fileSize: msg.file_size,
                fileUrl: msg.file_url,
                fileType: msg.type,
                sender: msg.sender_name,
                timestamp: new Date(msg.created_at).getTime(),
                expiresAt: new Date(msg.expires_at).getTime(),
                isOwn: msg.sender_id === sessionId
            }))

            setMessages(formattedMessages)
            setIsLoading(false)

            // Subscribe to new messages
            messageSubscription = subscribeToMessages(roomCode, (newMsg) => {
                const formatted = {
                    id: newMsg.id,
                    type: newMsg.type,
                    content: newMsg.content,
                    fileName: newMsg.file_name,
                    fileSize: newMsg.file_size,
                    fileUrl: newMsg.file_url,
                    fileType: newMsg.type,
                    sender: newMsg.sender_name,
                    timestamp: new Date(newMsg.created_at).getTime(),
                    expiresAt: new Date(newMsg.expires_at).getTime(),
                    isOwn: newMsg.sender_id === sessionId
                }
                setMessages(prev => [...prev, formatted])
            })

            // Track presence
            presenceSubscription = trackPresence(roomCode, sessionId, (count) => {
                setParticipantCount(count)
            })

            // Client-side expiry check (removes expired messages from UI)
            expiryInterval = setInterval(() => {
                const now = Date.now()
                setMessages(prev => prev.filter(msg => {
                    const expiresAt = msg.expiresAt || (msg.timestamp + MESSAGE_EXPIRY_MS)
                    return expiresAt > now
                }))
            }, 5000) // Check every 5 seconds
        }

        initialize()

        // Cleanup on unmount
        return () => {
            messageSubscription?.unsubscribe()
            presenceSubscription?.unsubscribe()
            if (expiryInterval) clearInterval(expiryInterval)
        }
    }, [roomCode, sessionId])

    const handleLeaveRoom = () => {
        navigate('/')
    }

    const handleSendMessage = useCallback(async (content) => {
        // Optimistically add message
        const tempId = `temp-${Date.now()}`
        const newMessage = {
            id: tempId,
            type: 'text',
            content,
            sender: 'You',
            timestamp: Date.now(),
            expiresAt: Date.now() + MESSAGE_EXPIRY_MS,
            isOwn: true
        }

        setMessages(prev => [...prev, newMessage])

        // Send to Supabase if configured
        if (isSupabaseConfigured()) {
            const result = await sendMessage({
                roomCode,
                senderId: sessionId,
                senderName: 'You',
                type: 'text',
                content
            })

            // Update temp message with real ID
            if (result.success && result.data) {
                setMessages(prev =>
                    prev.map(msg =>
                        msg.id === tempId
                            ? { ...msg, id: result.data.id }
                            : msg
                    )
                )
            }
        }
    }, [roomCode, sessionId])

    const handleSendFile = useCallback(async (fileData) => {
        // Upload file first
        const uploadResult = await uploadFile(fileData.file, roomCode)

        if (!uploadResult.success) {
            console.error('Failed to upload file')
            return
        }

        // Optimistically add message
        const tempId = `temp-${Date.now()}`
        const newMessage = {
            id: tempId,
            type: fileData.fileType,
            content: fileData.fileName,
            fileName: fileData.fileName,
            fileSize: fileData.fileSize,
            fileUrl: uploadResult.url,
            fileType: fileData.fileType,
            sender: 'You',
            timestamp: Date.now(),
            expiresAt: Date.now() + MESSAGE_EXPIRY_MS,
            isOwn: true
        }

        setMessages(prev => [...prev, newMessage])

        // Send to Supabase if configured
        if (isSupabaseConfigured()) {
            const result = await sendMessage({
                roomCode,
                senderId: sessionId,
                senderName: 'You',
                type: fileData.fileType,
                content: fileData.fileName,
                fileUrl: uploadResult.url,
                fileName: fileData.fileName,
                fileSize: fileData.fileSize
            })

            if (result.success && result.data) {
                setMessages(prev =>
                    prev.map(msg =>
                        msg.id === tempId
                            ? { ...msg, id: result.data.id }
                            : msg
                    )
                )
            }
        }
    }, [roomCode, sessionId])

    return (
        <div className="room-page">
            <Header
                showBack
                onBack={handleLeaveRoom}
                roomCode={roomCode}
                participantCount={participantCount}
            />

            <main className="room-main">
                <div className="room-container">
                    <div className="room-chat-wrapper">
                        {/* Expiry notice */}
                        <div className="expiry-notice">
                            ⏱️ Messages auto-delete after 2 minutes
                        </div>

                        <div className="room-messages">
                            {isLoading ? (
                                <div className="loading-state">
                                    <div className="loading-spinner"></div>
                                    <p>Connecting to room...</p>
                                </div>
                            ) : (
                                <MessageList messages={messages} />
                            )}
                        </div>

                        <div className="room-input">
                            <ChatInput
                                onSendMessage={handleSendMessage}
                                onSendFile={handleSendFile}
                            />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}

export default RoomPage
