import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X, Star } from 'lucide-react'
import {
  listProductsWithImages, saveProductWithImages, deleteRow,
  uploadProductImage, listCategories, slugify,
} from '../../lib/adminApi'
import { isSupabaseConfigured } from '../../lib/supabase'
import { formatKes } from '../../lib/format'
import SupabaseNotice from '../../components/admin/SupabaseNotice'
import { mockProducts, mockCategories } from '../../data/mock'

const BADGE_OPTIONS = ['NEW', 'SALE', 'TRENDING', 'FEATURED', 'SOLD OUT']
const MAX_IMAGES = 5

const emptyForm = {
  id: null, name: '', category_id: '', price: '', offer_price: '',
  sku: '', stock: '', description: '', sizes: '', colors: '', badges: [],
}

// Local (mock-mode) products keep a flat `images: []`; live products keep
// the joined `product_images` rows. This normalizes either shape down to
// [{ url, isPrimary }] for the form and thumbnail display.
function normalizeImages(product) {
  if (product.product_images) {
    return product.product_images
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((img) => ({ url: img.url, isPrimary: img.is_primary }))
  }
  return (product.images || []).map((url, i) => ({ url, isPrimary: i === 0 }))
}

function thumbnailFor(product) {
  const images = normalizeImages(product)
  return (images.find((i) => i.isPrimary) || images[0])?.url
}

export default function AdminProducts() {
  const [products, setProducts] = useState(mockProducts)
  const [categories, setCategories] = useState(mockCategories)
  const [loading, setLoading] = useState(isSupabaseConfigured())
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [images, setImages] = useState([]) // [{ url, isPrimary }]
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    Promise.all([listProductsWithImages(), listCategories()])
      .then(([prods, cats]) => {
        setProducts(prods)
        if (cats.length > 0) setCategories(cats)
        else setCategories([])
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  function openNew() {
    setForm({ ...emptyForm, category_id: categories[0]?.id || '' })
    setImages([])
    setError('')
    setShowForm(true)
  }

  function openEdit(p) {
    setForm({
      id: p.id, name: p.name,
      category_id: p.category_id || p.category || categories[0]?.id || '',
      price: p.price, offer_price: p.offer_price ?? p.offerPrice ?? '',
      sku: p.sku || '', stock: p.stock, description: p.description || '',
      sizes: (p.sizes || []).join(', '), colors: (p.colors || []).join(', '),
      badges: p.badges || [],
    })
    setImages(normalizeImages(p))
    setError('')
    setShowForm(true)
  }

  async function handleDelete(id) {
    if (!isSupabaseConfigured()) {
      setProducts((prev) => prev.filter((p) => p.id !== id))
      return
    }
    try {
      await deleteRow('products', id)
      setProducts((prev) => prev.filter((p) => p.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  function toggleBadge(badge) {
    setForm((f) => ({
      ...f,
      badges: f.badges.includes(badge) ? f.badges.filter((b) => b !== badge) : [...f.badges, badge],
    }))
  }

  // Fills one specific placeholder slot (used by the 5-box grid below) —
  // same upload path, but replaces/sets a single index instead of appending.
  async function handleSlotFile(e, index) {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    try {
      const url = isSupabaseConfigured() ? await uploadProductImage(file) : URL.createObjectURL(file)
      setImages((prev) => {
        const next = [...prev]
        next[index] = { url, isPrimary: prev[index]?.isPrimary ?? prev.length === 0 }
        // Compact out any holes (e.g. slot 3 filled before slot 1) so every
        // later operation can assume a dense array of real image objects.
        return withAtLeastOnePrimary(next.filter(Boolean))
      })
    } catch (err) {
      setError(err.message)
    } finally {
      e.target.value = ''
    }
  }

  function withAtLeastOnePrimary(list) {
    if (list.length > 0 && !list.some((i) => i?.isPrimary)) {
      return list.map((img, i) => (i === 0 ? { ...img, isPrimary: true } : img))
    }
    return list
  }

  function setPrimary(index) {
    setImages((prev) => prev.map((img, i) => ({ ...img, isPrimary: i === index })))
  }

  function removeImage(index) {
    setImages((prev) => withAtLeastOnePrimary(prev.filter((_, i) => i !== index)))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const fields = {
      name: form.name,
      slug: `${slugify(form.name)}-${Date.now().toString().slice(-5)}`,
      category_id: form.category_id || null,
      price: Number(form.price),
      offer_price: form.offer_price ? Number(form.offer_price) : null,
      sku: form.sku || null,
      stock: Number(form.stock),
      description: form.description,
      sizes: form.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: form.colors.split(',').map((s) => s.trim()).filter(Boolean),
      badges: form.badges,
    }

    try {
      if (!isSupabaseConfigured()) {
        const category = categories.find((c) => c.id === form.category_id)
        const local = {
          ...fields, id: form.id || `local-${Date.now()}`,
          category: category?.id, offerPrice: fields.offer_price,
          images: images.map((i) => i.url),
        }
        setProducts((prev) => form.id ? prev.map((p) => p.id === form.id ? local : p) : [local, ...prev])
      } else {
        const saved = await saveProductWithImages(form.id, fields, images)
        const withImages = { ...saved, product_images: images.map((img, i) => ({ url: img.url, is_primary: img.isPrimary, sort_order: i })) }
        setProducts((prev) => form.id ? prev.map((p) => p.id === form.id ? withImages : p) : [withImages, ...prev])
      }
      setShowForm(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl">Products</h1>
        <button onClick={openNew} className="inline-flex items-center gap-2 bg-forest text-cream text-sm font-medium px-4 py-2.5 rounded-sm hover:bg-forest-dark focus-ring">
          <Plus size={15} /> Add product
        </button>
      </div>
      <SupabaseNotice />
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      {isSupabaseConfigured() && !loading && categories.length === 0 && (
        <p className="text-sm bg-gold-soft/30 border border-gold rounded-sm px-4 py-3 mb-4">
          No categories found yet — run <code className="font-mono text-xs">supabase/migrations/003_seed_categories.sql</code>,
          or add one from the Categories tab, before assigning products to a category.
        </p>
      )}

      {loading ? (
        <p className="text-sm text-charcoal-soft/70">Loading…</p>
      ) : products.length === 0 ? (
        <div className="bg-cream border border-stone rounded-sm p-10 text-center text-sm text-charcoal-soft/70">
          No products yet — add your first one above.
        </div>
      ) : (
        <div className="bg-cream border border-stone rounded-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="bg-cream-dim text-left text-xs uppercase tracking-wide text-charcoal-soft/70">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Badges</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 flex items-center gap-3">
                    <img src={thumbnailFor(p)} alt="" className="h-10 w-8 object-cover rounded-sm bg-stone" />
                    <span className="font-medium">{p.name}</span>
                  </td>
                  <td className="px-4 py-3 capitalize text-charcoal-soft/80">
                    {categories.find((c) => c.id === (p.category_id || p.category))?.name || '—'}
                  </td>
                  <td className="px-4 py-3 font-mono">
                    {(p.offer_price || p.offerPrice) ? formatKes(p.offer_price || p.offerPrice) : formatKes(p.price)}
                  </td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3 text-xs text-charcoal-soft/70">{(p.badges || []).join(', ') || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openEdit(p)} aria-label="Edit" className="p-1.5 hover:bg-cream-dim rounded-sm focus-ring"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(p.id)} aria-label="Delete" className="p-1.5 hover:bg-cream-dim rounded-sm focus-ring"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-charcoal/50 flex items-center justify-center p-4 z-50">
          <div className="bg-cream rounded-sm max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl">{form.id ? 'Edit product' : 'Add product'}</h2>
              <button onClick={() => setShowForm(false)} aria-label="Close" className="focus-ring"><X size={18} /></button>
            </div>
            {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input label="Name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} required />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Category</label>
                  <select value={form.category_id} onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))} className="w-full border border-stone rounded-sm px-3 py-2 text-sm focus-ring">
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <Input label="SKU" value={form.sku} onChange={(v) => setForm((f) => ({ ...f, sku: v }))} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Input label="Price (KSh)" type="number" value={form.price} onChange={(v) => setForm((f) => ({ ...f, price: v }))} required />
                <Input label="Offer price" type="number" value={form.offer_price} onChange={(v) => setForm((f) => ({ ...f, offer_price: v }))} />
                <Input label="Stock qty" type="number" value={form.stock} onChange={(v) => setForm((f) => ({ ...f, stock: v }))} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Sizes (comma-separated)" value={form.sizes} onChange={(v) => setForm((f) => ({ ...f, sizes: v }))} />
                <Input label="Colors (comma-separated)" value={form.colors} onChange={(v) => setForm((f) => ({ ...f, colors: v }))} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Description</label>
                <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} className="w-full border border-stone rounded-sm px-3 py-2 text-sm focus-ring" />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Badges</label>
                <div className="flex flex-wrap gap-2">
                  {BADGE_OPTIONS.map((b) => (
                    <button type="button" key={b} onClick={() => toggleBadge(b)} className={`text-xs px-3 py-1.5 rounded-sm border focus-ring ${form.badges.includes(b) ? 'bg-charcoal text-cream border-charcoal' : 'border-stone text-charcoal-soft'}`}>
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Product images ({images.length}/{MAX_IMAGES}) — click a slot to add an image, click the star to set the thumbnail
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {Array.from({ length: MAX_IMAGES }).map((_, i) => {
                    const img = images[i]
                    return (
                      <div key={i} className="relative group aspect-square">
                        {img ? (
                          <>
                            <img src={img.url} alt="" className="h-full w-full object-cover rounded-sm bg-stone" />
                            <button
                              type="button"
                              onClick={() => setPrimary(i)}
                              aria-label="Set as thumbnail"
                              className={`absolute top-1 left-1 h-6 w-6 flex items-center justify-center rounded-full focus-ring ${img.isPrimary ? 'bg-gold text-charcoal' : 'bg-charcoal/50 text-cream opacity-0 group-hover:opacity-100'}`}
                            >
                              <Star size={12} className={img.isPrimary ? 'fill-charcoal' : ''} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeImage(i)}
                              aria-label="Remove image"
                              className="absolute top-1 right-1 h-6 w-6 flex items-center justify-center rounded-full bg-charcoal/50 text-cream opacity-0 group-hover:opacity-100 focus-ring"
                            >
                              <X size={12} />
                            </button>
                            {img.isPrimary && (
                              <span className="absolute bottom-1 left-1 right-1 text-center text-[9px] font-semibold uppercase tracking-wide bg-charcoal/70 text-cream rounded-sm py-0.5">
                                Thumbnail
                              </span>
                            )}
                          </>
                        ) : (
                          <label className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-sm border-2 border-dashed border-stone-dark/50 text-stone-dark hover:border-forest hover:text-forest cursor-pointer transition-colors focus-ring">
                            <Plus size={18} />
                            <span className="text-[10px] font-medium">Add image</span>
                            <input type="file" accept="image/*" onChange={(e) => handleSlotFile(e, i)} className="sr-only" />
                          </label>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              <button type="submit" disabled={saving} className="w-full bg-charcoal text-cream text-sm font-semibold py-3 rounded-sm hover:bg-forest transition-colors disabled:opacity-50 focus-ring">
                {saving ? 'Saving…' : 'Save product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function Input({ label, value, onChange, type = 'text', required }) {
  return (
    <div>
      <label className="text-sm font-medium mb-1.5 block">{label}</label>
      <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)} className="w-full border border-stone rounded-sm px-3 py-2 text-sm focus-ring" />
    </div>
  )
}
