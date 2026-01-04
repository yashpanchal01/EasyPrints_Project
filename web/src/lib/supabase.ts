
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    // This text will show up in the Vercel Build Logs in RED
    throw new Error("❌ STARTUP FAILED: 'NEXT_PUBLIC_SUPABASE_URL' or 'NEXT_PUBLIC_SUPABASE_ANON_KEY' is missing in Vercel Settings. Please add them!");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
