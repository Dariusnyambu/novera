import { useEffect, useState } from 'react'
import { Plus, Trash2, Eye, EyeOff, Pencil, X } from 'lucide-react'
import { listRows, insertRow, updateRow, deleteRow } from '../../lib/adminApi'
import { isSupabaseConfigured } from '../../lib/supabase'
import SupabaseNotice from '../../components/admin/SupabaseNotice'
import BannerPreview from '../../components/admin/BannerPreview'
import { mockBanners } from '../../data/mock'

const emptyForm = { id: null, title: '', subtitle: '', ctaText: 'Shop Now', ctaLink: '/shop', image: '' }

// Local (mock) banners use ctaText/ctaLink; live Supabase rows use
// cta_text/cta_link (the real column names). Normalize either shape down
// to one for display.
function normalize(b) {
  return {
    ...b,
    ctaText: b.ctaText ?? b.cta_text,
    ctaLink: b.ctaLink ?? b.cta_link,
  }
}

export default function AdminBanners() {
  const [banners, setBanners] = useState(mockBanners)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    listRows('banners', { orderBy: 'order', ascending: true })
      .then((rows) => setBanners(rows.map(normalize)))
      .catch((err) => setError(err.message))
  }, [])

  function startEdit(b) {
    setForm({ id: b.id, title: b.title, subtitle: b.subtitle || '', ctaText: b.ctaText, ctaLink: b.ctaLink, image: b.image })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelEdit() {
    setForm(emptyForm)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaving(true)

    if (!isSupabaseConfigured()) {
      if (form.id) {
        setBanners((prev) => prev.map((b) => b.id === form.id ? { ...b, ...form } : b))
      } else {
        setBanners((prev) => [...prev, { ...form, active: true, order: prev.length + 1, id: `local-${Date.now()}` }])
      }
      setForm(emptyForm)
      setSaving(false)
      return
    }

    try {
      const payload = {
        title: form.title, subtitle: form.subtitle, image: form.image,
        cta_text: form.ctaText, cta_link: form.ctaLink,
      }
      if (form.id) {
        const updated = await updateRow('banners', form.id, payload)
        setBanners((prev) => prev.map((b) => b.id === form.id ? normalize(updated) : b))
      } else {
        const created = await insertRow('banners', { ...payload, active: true, order: banners.length + 1 })
        setBanners((prev) => [...prev, normalize(created)])
      }
      setForm(emptyForm)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(b) {
    if (!isSupabaseConfigured()) {
      setBanners((prev) => prev.map((x) => x.id === b.id ? { ...x, active: !x.active } : x))
      return
    }
    try {
      const updated = await updateRow('banners', b.id, { active: !b.active })
      setBanners((prev) => prev.map((x) => x.id === b.id ? normalize(updated) : x))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    if (!isSupabaseConfigured()) {
      setBanners((prev) => prev.filter((b) => b.id !== id))
      return
    }
    try {
      await deleteRow('banners', id)
      setBanners((prev) => prev.filter((b) => b.id !== id))
      if (form.id === id) setForm(emptyForm)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl mb-6">Banners</h1>
      <SupabaseNotice />
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-cream border border-stone rounded-sm p-6">
          <p className="font-medium mb-4">{form.id ? 'Edit banner' : 'Add banner'}</p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input required placeholder="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="w-full border border-stone rounded-sm px-3 py-2 text-sm focus-ring" />
            <input placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))} className="w-full border border-stone rounded-sm px-3 py-2 text-sm focus-ring" />
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="CTA text" value={form.ctaText} onChange={(e) => setForm((f) => ({ ...f, ctaText: e.target.value }))} className="border border-stone rounded-sm px-3 py-2 text-sm focus-ring" />
              <input placeholder="CTA link" value={form.ctaLink} onChange={(e) => setForm((f) => ({ ...f, ctaLink: e.target.value }))} className="border border-stone rounded-sm px-3 py-2 text-sm focus-ring" />
            </div>
            <input required placeholder="Image URL" value={form.image} onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))} className="w-full border border-stone rounded-sm px-3 py-2 text-sm focus-ring" />
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 bg-forest text-cream text-sm font-medium px-4 py-2.5 rounded-sm focus-ring disabled:opacity-50">
                {form.id ? <Pencil size={15} /> : <Plus size={15} />}
                {saving ? 'Saving…' : form.id ? 'Save changes' : 'Add banner'}
              </button>
              {form.id && (
                <button type="button" onClick={cancelEdit} className="inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2.5 rounded-sm border border-stone focus-ring">
                  <X size={15} /> Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div>
          <p className="text-sm font-medium mb-2 text-charcoal-soft/70">Live preview — this is what customers will see</p>
          <BannerPreview title={form.title} subtitle={form.subtitle} ctaText={form.ctaText} ctaLink={form.ctaLink} image={form.image} />
        </div>
      </div>

      <p className="text-sm font-medium mb-2 text-charcoal-soft/70">All banners</p>
      <ul className="bg-cream border border-stone rounded-sm divide-y divide-stone">
        {banners.map((b) => (
          <li key={b.id} className="flex items-center gap-4 px-4 py-3">
            <img src={b.image} alt="" className="h-12 w-20 object-cover rounded-sm bg-stone shrink-0" />
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium truncate ${b.active === false ? 'text-charcoal-soft/50' : ''}`}>{b.title}</p>
              <p className="text-xs text-charcoal-soft/60 truncate">{b.subtitle}</p>
            </div>
            <button onClick={() => startEdit(b)} aria-label="Edit" className="p-1.5 hover:bg-cream-dim rounded-sm focus-ring">
              <Pencil size={15} />
            </button>
            <button onClick={() => toggleActive(b)} aria-label="Toggle active" className="p-1.5 hover:bg-cream-dim rounded-sm focus-ring">
              {b.active === false ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
            <button onClick={() => handleDelete(b.id)} aria-label="Delete" className="p-1.5 hover:bg-cream-dim rounded-sm focus-ring">
              <Trash2 size={15} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
