import { useEffect, useState } from 'react'
import { Plus, Trash2, Eye, EyeOff } from 'lucide-react'
import { listRows, insertRow, updateRow, deleteRow, slugify } from '../../lib/adminApi'
import { isSupabaseConfigured } from '../../lib/supabase'
import SupabaseNotice from '../../components/admin/SupabaseNotice'
import { mockCategories } from '../../data/mock'

export default function AdminCategories() {
  const [categories, setCategories] = useState(mockCategories.map((c) => ({ ...c, active: true })))
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    listRows('categories', { orderBy: 'sort_order', ascending: true })
      .then(setCategories)
      .catch((err) => setError(err.message))
  }, [])

  async function handleAdd(e) {
    e.preventDefault()
    if (!name.trim()) return
    setError('')
    if (!isSupabaseConfigured()) {
      setCategories((prev) => [...prev, { id: `local-${Date.now()}`, slug: slugify(name), name, active: true, image: '' }])
      setName('')
      return
    }
    try {
      // Slug drives storefront category matching (Shop filters, category
      // tiles) — without one, this category silently can't be linked to.
      const created = await insertRow('categories', { name, slug: slugify(name), active: true })
      setCategories((prev) => [...prev, created])
      setName('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function toggleActive(cat) {
    if (!isSupabaseConfigured()) {
      setCategories((prev) => prev.map((c) => c.id === cat.id ? { ...c, active: !c.active } : c))
      return
    }
    try {
      const updated = await updateRow('categories', cat.id, { active: !cat.active })
      setCategories((prev) => prev.map((c) => c.id === cat.id ? updated : c))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    if (!isSupabaseConfigured()) {
      setCategories((prev) => prev.filter((c) => c.id !== id))
      return
    }
    try {
      await deleteRow('categories', id)
      setCategories((prev) => prev.filter((c) => c.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl mb-6">Categories</h1>
      <SupabaseNotice />
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      <form onSubmit={handleAdd} className="flex gap-3 mb-6 max-w-md">
        <input
          value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name"
          className="flex-1 border border-stone rounded-sm px-3 py-2.5 text-sm focus-ring bg-cream"
        />
        <button type="submit" className="inline-flex items-center gap-1.5 bg-forest text-cream text-sm font-medium px-4 py-2.5 rounded-sm focus-ring">
          <Plus size={15} /> Add
        </button>
      </form>

      <ul className="bg-cream border border-stone rounded-sm divide-y divide-stone">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between px-4 py-3">
            <span className={`text-sm ${c.active === false ? 'text-charcoal-soft/50 line-through' : ''}`}>{c.name}</span>
            <div className="flex items-center gap-3">
              <button onClick={() => toggleActive(c)} aria-label="Toggle active" className="p-1.5 hover:bg-cream-dim rounded-sm focus-ring">
                {c.active === false ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
              <button onClick={() => handleDelete(c.id)} aria-label="Delete" className="p-1.5 hover:bg-cream-dim rounded-sm focus-ring">
                <Trash2 size={15} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
