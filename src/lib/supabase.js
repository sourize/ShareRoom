import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase credentials not found. Running in demo mode.')
}

export const supabase = supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

// Message expiration time in milliseconds (2 minutes)
export const MESSAGE_EXPIRY_MS = 2 * 60 * 1000

/**
 * Check if Supabase is configured
 */
export function isSupabaseConfigured() {
    return supabase !== null
}
