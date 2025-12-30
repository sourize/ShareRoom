import { supabase, isSupabaseConfigured, MESSAGE_EXPIRY_MS } from '../lib/supabase'

/**
 * Create a new room in the database
 */
export async function createRoom(code) {
    if (!isSupabaseConfigured()) {
        return { success: true, demo: true }
    }

    const { data, error } = await supabase
        .from('rooms')
        .insert({ code })
        .select()
        .single()

    if (error) {
        // Room might already exist, that's okay
        if (error.code === '23505') {
            return { success: true, exists: true }
        }
        console.error('Error creating room:', error)
        return { success: false, error }
    }

    return { success: true, data }
}

/**
 * Check if a room exists
 */
export async function checkRoomExists(code) {
    if (!isSupabaseConfigured()) {
        return { exists: true, demo: true }
    }

    const { data, error } = await supabase
        .from('rooms')
        .select('code')
        .eq('code', code)
        .single()

    if (error && error.code !== 'PGRST116') {
        console.error('Error checking room:', error)
    }

    return { exists: !!data }
}

/**
 * Send a message to a room
 */
export async function sendMessage({ roomCode, senderId, senderName, type, content, fileUrl, fileName, fileSize }) {
    if (!isSupabaseConfigured()) {
        return { success: true, demo: true }
    }

    const { data, error } = await supabase
        .from('messages')
        .insert({
            room_code: roomCode,
            sender_id: senderId,
            sender_name: senderName,
            type,
            content,
            file_url: fileUrl,
            file_name: fileName,
            file_size: fileSize
        })
        .select()
        .single()

    if (error) {
        console.error('Error sending message:', error)
        return { success: false, error }
    }

    return { success: true, data }
}

/**
 * Get recent messages for a room (non-expired)
 */
export async function getMessages(roomCode) {
    if (!isSupabaseConfigured()) {
        return { messages: [], demo: true }
    }

    const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('room_code', roomCode)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: true })

    if (error) {
        console.error('Error fetching messages:', error)
        return { messages: [], error }
    }

    return { messages: data || [] }
}

/**
 * Subscribe to new messages in a room
 */
export function subscribeToMessages(roomCode, onMessage) {
    if (!isSupabaseConfigured()) {
        return { unsubscribe: () => { } }
    }

    const channel = supabase
        .channel(`room:${roomCode}`)
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `room_code=eq.${roomCode}`
            },
            (payload) => {
                onMessage(payload.new)
            }
        )
        .subscribe()

    return {
        unsubscribe: () => {
            supabase.removeChannel(channel)
        }
    }
}

/**
 * Subscribe to message deletions (for expired messages)
 */
export function subscribeToMessageDeletions(roomCode, onDelete) {
    if (!isSupabaseConfigured()) {
        return { unsubscribe: () => { } }
    }

    const channel = supabase
        .channel(`room-deletions:${roomCode}`)
        .on(
            'postgres_changes',
            {
                event: 'DELETE',
                schema: 'public',
                table: 'messages',
                filter: `room_code=eq.${roomCode}`
            },
            (payload) => {
                onDelete(payload.old.id)
            }
        )
        .subscribe()

    return {
        unsubscribe: () => {
            supabase.removeChannel(channel)
        }
    }
}

/**
 * Upload a file to Supabase Storage
 */
export async function uploadFile(file, roomCode) {
    if (!isSupabaseConfigured()) {
        // Return local URL for demo mode
        return {
            success: true,
            url: URL.createObjectURL(file),
            demo: true
        }
    }

    const fileExt = file.name.split('.').pop()
    const fileName = `${roomCode}/${Date.now()}.${fileExt}`

    const { data, error } = await supabase.storage
        .from('shareroom-files')
        .upload(fileName, file, {
            cacheControl: '120', // 2 minutes
            upsert: false
        })

    if (error) {
        console.error('Error uploading file:', error)
        return { success: false, error }
    }

    const { data: urlData } = supabase.storage
        .from('shareroom-files')
        .getPublicUrl(data.path)

    return { success: true, url: urlData.publicUrl }
}

/**
 * Track room presence (users online)
 */
export function trackPresence(roomCode, userId, onPresenceChange) {
    if (!isSupabaseConfigured()) {
        return {
            unsubscribe: () => { },
            getCount: () => 1
        }
    }

    const channel = supabase.channel(`presence:${roomCode}`, {
        config: {
            presence: {
                key: userId
            }
        }
    })

    channel
        .on('presence', { event: 'sync' }, () => {
            const state = channel.presenceState()
            const count = Object.keys(state).length
            onPresenceChange(count)
        })
        .subscribe(async (status) => {
            if (status === 'SUBSCRIBED') {
                await channel.track({ user_id: userId, online_at: new Date().toISOString() })
            }
        })

    return {
        unsubscribe: () => {
            channel.untrack()
            supabase.removeChannel(channel)
        },
        getCount: () => Object.keys(channel.presenceState()).length
    }
}
