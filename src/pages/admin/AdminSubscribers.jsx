import { useEffect, useState } from 'react'
import { Trash2, Download } from 'lucide-react'
import { listRows, deleteRow } from '../../lib/adminApi'
import { isSupabaseConfigured } from '../../lib/supabase'
import SupabaseNotice from '../../components/admin/SupabaseNotice'

const MOCK = [
  { id: '1', email: 'amina@example.com', created_at: '2026-07-20' },
  { id: '2', email: 'brian@example.com', created_at: '2026-07-22' },
]

export default function AdminSubscribers() {
  const [subs, setSubs] = useState(MOCK)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    listRows('subscribers').then(setSubs).catch(() => {})
  }, [])

  async function handleDelete(id) {
    if (!isSupabaseConfigured()) {
      setSubs((prev) => prev.filter((s) => s.id !== id))
      return
    }
    await deleteRow('subscribers', id)
    setSubs((prev) => prev.filter((s) => s.id !== id))
  }

  function exportCsv() {
    const csv = ['email,subscribed_at', ...filtered.map((s) => `${s.email},${s.created_at}`)].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'novera-subscribers.csv'
    link.click()
  }

  const filtered = subs.filter((s) => s.email.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl">Subscribers</h1>
        <button onClick={exportCsv} className="inline-flex items-center gap-2 text-sm font-medium border border-charcoal px-4 py-2 rounded-sm focus-ring">
          <Download size={15} /> Export CSV
        </button>
      </div>
      <SupabaseNotice />
      <input
        placeholder="Search subscribers…" value={search} onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-sm border border-stone rounded-sm px-3 py-2.5 text-sm focus-ring bg-cream mb-4"
      />
      <ul className="bg-cream border border-stone rounded-sm divide-y divide-stone">
        {filtered.map((s) => (
          <li key={s.id} className="flex items-center justify-between px-4 py-3 text-sm">
            <span>{s.email}</span>
            <div className="flex items-center gap-4">
              <span className="text-xs text-charcoal-soft/60">{s.created_at?.slice(0, 10)}</span>
              <button onClick={() => handleDelete(s.id)} aria-label="Delete" className="p-1.5 hover:bg-cream-dim rounded-sm focus-ring">
                <Trash2 size={15} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
