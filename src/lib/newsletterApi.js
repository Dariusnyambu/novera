import { supabase } from './supabase'

export async function subscribeNewsletter(email) {
  if (!supabase) {
    // Local/dev fallback — no backend configured yet.
    console.info('[newsletter] would subscribe:', email)
    return { error: null }
  }
  const { error } = await supabase
    .from('subscribers')
    .insert({ email: email.toLowerCase().trim() })

  // Unique constraint violation = already subscribed; treat as success.
  if (error && error.code === '23505') return { error: null }
  return { error }
}
