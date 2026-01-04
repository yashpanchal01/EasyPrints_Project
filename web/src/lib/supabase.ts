
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error("🔴 Supabase Env Vars missing!")
    console.error("URL:", supabaseUrl)
    // Don't log the full key for security, just check presence
    console.error("Key:", supabaseKey ? "Present (Starts with " + supabaseKey.substring(0, 5) + ")" : "Missing")
}

export const supabase = createClient(supabaseUrl!, supabaseKey!)
