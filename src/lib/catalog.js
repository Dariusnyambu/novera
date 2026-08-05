import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { PLACEHOLDER_IMAGE } from './placeholder'
import { mockProducts, mockCategories } from '../data/mock'

function normalizeImages(images) {
  const sorted = [...images].sort((a, b) => (b.is_primary - a.is_primary) || (a.sort_order - b.sort_order))
  const urls = sorted.map((i) => i.url)
  return urls.length > 0 ? urls : [PLACEHOLDER_IMAGE]
}

/**
 * Fetches the live storefront catalog (published products + active
 * categories) and normalizes it to the same shape src/data/mock.js uses,
 * so every storefront page (Home, Shop, ProductDetail) can consume either
 * one without caring which it got. Falls back to the mock catalog if
 * Supabase isn't configured, or a query fails, so the storefront never
 * shows a blank page.
 */
export function useCatalog() {
  const [products, setProducts] = useState(mockProducts)
  const [categories, setCategories] = useState(mockCategories)
  const [loading, setLoading] = useState(Boolean(supabase))

  useEffect(() => {
    let active = true
    if (!supabase) {
      setLoading(false)
      return
    }

    async function load() {
      const [productsRes, imagesRes, categoriesRes] = await Promise.all([
        supabase.from('products').select('*').eq('published', true).order('created_at', { ascending: false }),
        supabase.from('product_images').select('*'),
        supabase.from('categories').select('*').eq('active', true).order('sort_order', { ascending: true }),
      ])
      if (!active) return

      if (productsRes.error || imagesRes.error || categoriesRes.error) {
        // Keep the mock fallback already in state rather than breaking the page.
        setLoading(false)
        return
      }

      const categoriesById = {}
      for (const c of categoriesRes.data || []) categoriesById[c.id] = c

      const imagesByProduct = {}
      for (const img of imagesRes.data || []) {
        if (!imagesByProduct[img.product_id]) imagesByProduct[img.product_id] = []
        imagesByProduct[img.product_id].push(img)
      }

      const normalizedProducts = (productsRes.data || []).map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        category: categoriesById[p.category_id]?.slug || '',
        price: Number(p.price),
        offerPrice: p.offer_price ? Number(p.offer_price) : null,
        sku: p.sku,
        stock: p.stock,
        images: normalizeImages(imagesByProduct[p.id] || []),
        sizes: p.sizes || [],
        colors: p.colors || [],
        badges: p.badges || [],
        description: p.description || '',
      }))

      // Category tiles should feature whatever was most recently listed
      // in that category. `products` is already ordered newest-first (see
      // the query above), so the first match per category slug is the
      // newest product's own display image.
      const latestImageBySlug = {}
      for (const p of normalizedProducts) {
        if (p.category && !latestImageBySlug[p.category] && p.images[0] !== PLACEHOLDER_IMAGE) {
          latestImageBySlug[p.category] = p.images[0]
        }
      }

      const normalizedCategories = (categoriesRes.data || []).length > 0
        ? categoriesRes.data.map((c) => {
            const slug = c.slug || c.id
            return {
              id: c.slug || c.id,
              slug,
              name: c.name,
              image: latestImageBySlug[slug]
                || c.image
                || mockCategories.find((m) => m.slug === slug)?.image
                || mockCategories[0].image,
            }
          })
        : mockCategories

      // A successful query is authoritative even if it's empty (a brand
      // new store legitimately has zero products) — only a query error
      // (handled above) keeps the mock fallback.
      setProducts(normalizedProducts)
      setCategories(normalizedCategories)
      setLoading(false)
    }

    load()
    return () => { active = false }
  }, [])

  return { products, categories, loading }
}
