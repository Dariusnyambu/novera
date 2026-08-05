import { AlertCircle } from 'lucide-react'
import { isSupabaseConfigured } from '../../lib/supabase'

export default function SupabaseNotice() {
  if (isSupabaseConfigured()) return null
  return (
    <div className="flex items-start gap-3 bg-gold-soft/30 border border-gold rounded-sm px-4 py-3 mb-6 text-sm">
      <AlertCircle size={16} className="mt-0.5 shrink-0 text-charcoal" />
      <p>
        Supabase isn't connected yet, so this section is showing sample data only.
        Add <code className="font-mono text-xs">VITE_SUPABASE_URL</code> and{' '}
        <code className="font-mono text-xs">VITE_SUPABASE_ANON_KEY</code> to your{' '}
        <code className="font-mono text-xs">.env</code> file to make it live — see README.md.
      </p>
    </div>
  )
}
