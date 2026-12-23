import { createClient } from "@supabase/supabase-js"

export const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    // There are no accounts. detectSessionInUrl must stay off: it reads the part of the link that holds the room code.
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

const MESSAGES = {
    file_too_big: "That file is over 5 MB.",
    note_too_big: "That note is too long.",
    room_full: "This room is full. It holds 25 MB and 300 notes.",
    room_gone: "This room has closed.",
    service_full: "ShareRoom is full right now. Try again in a few minutes.",
    too_many_rooms: "You have opened a lot of rooms. Try again in an hour.",
    visitor_full: "The rooms opened from this connection are holding too much. Close one first.",
    unreachable: "Could not reach ShareRoom. Check your connection.",
}

export class RoomError extends Error {
    constructor(public code: keyof typeof MESSAGES) {
        super(MESSAGES[code])
    }
}

/** Calls one of the five room functions in supabase/migrations. */
export async function call<T>(fn: string, args: Record<string, unknown>) {
    const { data, error } = await supabase.rpc(fn, args)
    // 23505: this note already arrived, and only the reply was lost.
    if (error && !(fn === "add_note" && error.code === "23505"))
        throw new RoomError(error.message in MESSAGES ? (error.message as keyof typeof MESSAGES) : "unreachable")
    return data as T
}
