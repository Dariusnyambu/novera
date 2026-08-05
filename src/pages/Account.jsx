import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Account() {
  const [session, setSession] = useState(null)
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!supabase) {
      setError('Connect Supabase to enable customer accounts.')
      return
    }
    setLoading(true)
    setError('')
    const action = mode === 'login'
      ? supabase.auth.signInWithPassword(form)
      : supabase.auth.signUp(form)
    const { error } = await action
    setLoading(false)
    if (error) setError(error.message)
  }

  if (session) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="font-display text-3xl mb-6">My Account</h1>
        <p className="text-sm text-charcoal-soft mb-1">Signed in as</p>
        <p className="text-sm font-medium mb-8">{session.user.email}</p>

        <div className="border border-stone rounded-sm p-6 mb-6">
          <p className="font-medium mb-2">Orders</p>
          <p className="text-sm text-charcoal-soft/70">Your order history will appear here once you've checked out.</p>
        </div>
        <div className="border border-stone rounded-sm p-6 mb-6">
          <p className="font-medium mb-2">Delivery addresses</p>
          <p className="text-sm text-charcoal-soft/70">No saved addresses yet.</p>
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="text-sm font-medium text-forest hover:underline focus-ring"
        >
          Sign out
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <h1 className="font-display text-3xl mb-2">{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
      <p className="text-sm text-charcoal-soft/70 mb-8">
        {mode === 'login' ? 'Welcome back.' : 'Track orders and save your details.'}
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email" required placeholder="Email"
          value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className="w-full border border-stone rounded-sm px-3 py-2.5 text-sm focus-ring"
        />
        <input
          type="password" required placeholder="Password"
          value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          className="w-full border border-stone rounded-sm px-3 py-2.5 text-sm focus-ring"
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
        <button
          type="submit" disabled={loading}
          className="w-full bg-charcoal text-cream text-sm font-semibold py-3 rounded-sm hover:bg-forest transition-colors disabled:opacity-50 focus-ring"
        >
          {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </form>
      <button
        onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
        className="mt-4 text-sm text-forest hover:underline focus-ring"
      >
        {mode === 'login' ? "Don't have an account? Create one" : 'Already have an account? Sign in'}
      </button>
    </div>
  )
}
