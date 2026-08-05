import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../../lib/supabase'

/**
 * Wraps <AdminLayout>. Requires a signed-in Supabase user whose row in
 * `admins` exists (see supabase/schema.sql). Until Supabase is connected,
 * it shows a setup notice instead of silently exposing the dashboard.
 */
export default function RequireAdmin({ children }) {
  const [status, setStatus] = useState('checking') // checking | signedOut | notAdmin | ok
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setStatus('unconfigured')
      return
    }
    checkSession()
    const { data: sub } = supabase.auth.onAuthStateChange(() => checkSession())
    return () => sub.subscription.unsubscribe()
  }, [])

  async function checkSession() {
    const { data } = await supabase.auth.getSession()
    if (!data.session) {
      setStatus('signedOut')
      return
    }
    const { data: adminRow } = await supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', data.session.user.id)
      .maybeSingle()
    setStatus(adminRow ? 'ok' : 'notAdmin')
  }

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    const { error } = await supabase.auth.signInWithPassword(form)
    if (error) setError(error.message)
  }

  if (status === 'checking') return null

  if (status === 'unconfigured') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-dim px-4">
        <div className="max-w-sm text-center">
          <p className="font-display text-2xl mb-2">Admin dashboard</p>
          <p className="text-sm text-charcoal-soft/70">
            Connect Supabase and add an <code className="font-mono text-xs">admins</code> row for your account
            to enable sign-in. See README.md.
          </p>
        </div>
      </div>
    )
  }

  if (status === 'notAdmin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-dim px-4">
        <div className="max-w-sm text-center">
          <p className="font-display text-2xl mb-2">No admin access</p>
          <p className="text-sm text-charcoal-soft/70 mb-4">
            This account isn't listed as a Novera admin. Ask an existing admin to add you.
          </p>
          <button onClick={() => supabase.auth.signOut()} className="text-sm text-forest hover:underline focus-ring">
            Sign out
          </button>
        </div>
      </div>
    )
  }

  if (status === 'signedOut') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-dim px-4">
        <form onSubmit={handleLogin} className="max-w-sm w-full bg-cream border border-stone rounded-sm p-6">
          <p className="font-display text-2xl mb-1">Admin sign in</p>
          <p className="text-sm text-charcoal-soft/70 mb-6">Novera dashboard access</p>
          <div className="space-y-3">
            <input
              type="email" required placeholder="Email" value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full border border-stone rounded-sm px-3 py-2.5 text-sm focus-ring"
            />
            <input
              type="password" required placeholder="Password" value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="w-full border border-stone rounded-sm px-3 py-2.5 text-sm focus-ring"
            />
            {error && <p className="text-xs text-red-600">{error}</p>}
            <button type="submit" className="w-full bg-charcoal text-cream text-sm font-semibold py-3 rounded-sm hover:bg-forest transition-colors focus-ring">
              Sign in
            </button>
          </div>
        </form>
      </div>
    )
  }

  return children
}
