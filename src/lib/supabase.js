import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// If env vars aren't set yet, `supabase` is null and pages fall back to
// mock data (see src/data/mock.js) so the storefront still renders
// during local design work before the backend is wired up.
export const supabase = url && anonKey ? createClient(url, anonKey) : null

export const isSupabaseConfigured = () => Boolean(supabase)
