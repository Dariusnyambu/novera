import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { useCatalog } from '../lib/catalog'

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
]

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const { products, categories, loading } = useCatalog()
  const category = params.get('category') || ''
  const offerOnly = params.get('offer') === 'true'
  const sort = params.get('sort') || 'newest'

  const results = useMemo(() => {
    let list = [...products]
    if (category) list = list.filter((p) => p.category === category)
    if (offerOnly) list = list.filter((p) => p.offerPrice)
    if (sort === 'price-asc') list.sort((a, b) => (a.offerPrice || a.price) - (b.offerPrice || b.price))
    if (sort === 'price-desc') list.sort((a, b) => (b.offerPrice || b.price) - (a.offerPrice || a.price))
    return list
  }, [products, category, offerOnly, sort])

  function setParam(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl capitalize">{category || 'All products'}</h1>
        <button
          onClick={() => setFiltersOpen((v) => !v)}
          className="lg:hidden inline-flex items-center gap-2 text-sm font-medium border border-charcoal px-3 py-2 rounded-sm focus-ring"
        >
          <SlidersHorizontal size={15} /> Filters
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-10">
        <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block`}>
          <div className="flex items-center justify-between lg:hidden mb-4">
            <p className="font-medium">Filters</p>
            <button onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="focus-ring">
              <X size={18} />
            </button>
          </div>
          <div className="mb-8">
            <p className="text-sm font-semibold mb-3">Category</p>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setParam('category', '')} className={`text-sm focus-ring ${!category ? 'text-forest font-medium' : 'text-charcoal-soft'}`}>
                  All
                </button>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => setParam('category', c.slug)}
                    className={`text-sm focus-ring ${category === c.slug ? 'text-forest font-medium' : 'text-charcoal-soft'}`}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={offerOnly}
                onChange={(e) => setParam('offer', e.target.checked ? 'true' : '')}
                className="focus-ring"
              />
              On offer only
            </label>
          </div>
        </aside>

        <div>
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-charcoal-soft/70">{results.length} products</p>
            <select
              value={sort}
              onChange={(e) => setParam('sort', e.target.value)}
              className="text-sm border border-stone rounded-sm px-2 py-1.5 focus-ring"
            >
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          {results.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-display text-xl mb-2">No products match yet</p>
              <p className="text-sm text-charcoal-soft/70">Try clearing a filter or checking back soon.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {results.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
