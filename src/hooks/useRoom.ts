"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { Message } from "@/components/room/chat-area"

export function useRoom(roomId: string, username: string) {
    const [messages, setMessages] = useState<Message[]>([])
    const [participants, setParticipants] = useState<string[]>([])
    const [error, setError] = useState<string | null>(null)

    // Load initial messages
    useEffect(() => {
        if (!roomId || !username) return

        const fetchMessages = async () => {
            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .eq('room_id', roomId)
                .gt('created_at', new Date(Date.now() - 5 * 60 * 1000).toISOString())
                .order('created_at', { ascending: true })

            if (error) {
                console.error("Error fetching messages:", error)
                setError(error.message)
            }

            if (data) {
                const mapped: Message[] = data.map((msg: any) => ({
                    id: msg.id,
                    sender: msg.sender,
                    content: msg.content,
                    type: msg.type,
                    timestamp: new Date(msg.created_at),
                    isMe: msg.sender === username
                }))
                setMessages(mapped)
            }
        }

        fetchMessages()

        const channel = supabase.channel(`room:${roomId}`, {
            config: {
                presence: {
                    key: username,
                },
            },
        })

        channel
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `room_id=eq.${roomId}`
                },
                (payload) => {
                    const newMsg = payload.new
                    const mappedMsg: Message = {
                        id: newMsg.id,
                        sender: newMsg.sender,
                        content: newMsg.content,
                        type: newMsg.type,
                        timestamp: new Date(newMsg.created_at),
                        isMe: newMsg.sender === username
                    }
                    setMessages((prev) => {
                        // Deduplicate: Check if message ID triggers exist
                        if (prev.some(m => m.id === newMsg.id)) return prev
                        return [...prev, mappedMsg]
                    })
                }
            )
            .on('presence', { event: 'sync' }, () => {
                const state = channel.presenceState()
                const users: string[] = []

                for (const key in state) {
                    // @ts-ignore
                    state[key].forEach((payload: any) => {
                        if (payload.user) users.push(payload.user)
                    })
                }
                setParticipants(users)
            })
            .subscribe(async (status) => {
                if (status === 'SUBSCRIBED') {
                    await channel.track({ user: username, joined_at: new Date() })
                    setError(null) // Clear error on success
                } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
                    setError(`Realtime connection failed: ${status}`)
                }
            })

        return () => {
            supabase.removeChannel(channel)
        }
    }, [roomId, username])

    // Auto-prune expired messages every 1 second
    useEffect(() => {
        const interval = setInterval(() => {
            const fiveMinutesAgo = Date.now() - 5 * 60 * 1000
            setMessages(prev => prev.filter(msg => msg.timestamp.getTime() > fiveMinutesAgo))
        }, 1000)

        return () => clearInterval(interval)
    }, [])

    const sendMessage = async (content: string, type: 'text' | 'code') => {
        // Generate stable ID for both optimistic and real message
        const messageId = crypto.randomUUID()

        const optimisticMsg: Message = {
            id: messageId,
            sender: username,
            content,
            type,
            timestamp: new Date(),
            isMe: true
        }

        setMessages(prev => [...prev, optimisticMsg])

        // Send with explicit ID
        const { error } = await supabase.from('messages').insert({
            id: messageId,
            room_id: roomId,
            content,
            type,
            sender: username
        })

        if (error) {
            console.error("Failed to send:", error)
            setError(error.message)
            setMessages(prev => prev.filter(msg => msg.id !== messageId))
        }
    }

    const uploadFile = async (file: File) => {
        const fileExt = file.name.split('.').pop()
        const fileName = `${Math.random()}.${fileExt}`
        const filePath = `${roomId}/${fileName}`

        const { error: uploadError } = await supabase.storage
            .from('shareroom-files')
            .upload(filePath, file)

        if (uploadError) {
            console.error(uploadError)
            return
        }

        const { data: { publicUrl } } = supabase.storage
            .from('shareroom-files')
            .getPublicUrl(filePath)

        // Determine type
        const type = file.type.startsWith('image/') ? 'image' : 'file'

        // Send message with URL
        await supabase.from('messages').insert({
            room_id: roomId,
            content: publicUrl, // or publicUrl for images, fileName for files? content usually is payload.
            // For file, better to store JSON or just URL. Let's store URL.
            // Ideally for file download we need name. Let's store "Name|URL" or just URL and let UI parse.
            // Simpler: Just URL.
            type,
            sender: username
        })
    }

    // Check room existence / create on join (idempotent)
    useEffect(() => {
        if (!roomId) return;
        // Try to insert room, ignore conflict
        supabase.from('rooms').insert({ id: roomId }).then(() => { })
    }, [roomId])

    return { messages, participants, sendMessage, uploadFile, error }
}
