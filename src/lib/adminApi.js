import { supabase } from './supabase'

const guard = () => {
  if (!supabase) throw new Error('Supabase is not configured yet — see README for setup.')
}

// Generic helpers reused across every admin resource table.
export async function listRows(table, { orderBy = 'created_at', ascending = false } = {}) {
  guard()
  const { data, error } = await supabase.from(table).select('*').order(orderBy, { ascending })
  if (error) throw error
  return data
}

export async function insertRow(table, values) {
  guard()
  const { data, error } = await supabase.from(table).insert(values).select().single()
  if (error) throw error
  return data
}

export async function updateRow(table, id, values) {
  guard()
  const { data, error } = await supabase.from(table).update(values).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteRow(table, id) {
  guard()
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw error
}

// Product image upload to the `product-images` storage bucket.
export async function uploadProductImage(file) {
  guard()
  const path = `${Date.now()}-${file.name}`
  const { error } = await supabase.storage.from('product-images').upload(path, file)
  if (error) throw error
  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  return data.publicUrl
}

export function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export async function listCategories() {
  guard()
  const { data, error } = await supabase.from('categories').select('*').order('sort_order', { ascending: true })
  if (error) throw error
  return data
}

// Products live in their own table; images live in `product_images` (one
// row per image, with an `is_primary` flag). We fetch both as two plain
// queries and merge them in JS rather than using a PostgREST embed
// (`products(*, product_images(*))`) — embeds depend on PostgREST having
// detected the foreign key in its schema cache, which can lag behind a
// migration and fail the whole query. Two simple queries are slower but
// far more reliable.
export async function listProductsWithImages() {
  guard()
  const [productsRes, imagesRes] = await Promise.all([
    supabase.from('products').select('*').order('created_at', { ascending: false }),
    supabase.from('product_images').select('*'),
  ])
  if (productsRes.error) throw productsRes.error
  if (imagesRes.error) throw imagesRes.error

  const imagesByProduct = {}
  for (const img of imagesRes.data || []) {
    if (!imagesByProduct[img.product_id]) imagesByProduct[img.product_id] = []
    imagesByProduct[img.product_id].push(img)
  }
  return (productsRes.data || []).map((p) => ({ ...p, product_images: imagesByProduct[p.id] || [] }))
}

// Saves a product's core fields, then replaces its image set — up to 5
// images, exactly one marked primary. Used for both create and edit.
export async function saveProductWithImages(productId, productFields, images) {
  guard()
  let product
  if (productId) {
    const { data, error } = await supabase.from('products').update(productFields).eq('id', productId).select().single()
    if (error) throw error
    product = data
  } else {
    const { data, error } = await supabase.from('products').insert(productFields).select().single()
    if (error) throw error
    product = data
  }

  // Replace the image set wholesale — simplest way to keep primary/order in sync.
  await supabase.from('product_images').delete().eq('product_id', product.id)
  if (images.length > 0) {
    const rows = images.slice(0, 5).map((img, i) => ({
      product_id: product.id, url: img.url, is_primary: img.isPrimary, sort_order: i,
    }))
    const { error: imgError } = await supabase.from('product_images').insert(rows)
    if (imgError) throw imgError
  }

  return product
}

// Orders live in their own table; the products on each order live in
// `order_items` (one row per line, with size/color/quantity/price
// captured at checkout time). Same two-plain-queries-merged-in-JS pattern
// as listProductsWithImages — reliable regardless of PostgREST's embed
// schema cache.
export async function listOrdersWithItems() {
  guard()
  const [ordersRes, itemsRes] = await Promise.all([
    supabase.from('orders').select('*').order('created_at', { ascending: false }),
    supabase.from('order_items').select('*'),
  ])
  if (ordersRes.error) throw ordersRes.error
  if (itemsRes.error) throw itemsRes.error

  const itemsByOrder = {}
  for (const item of itemsRes.data || []) {
    ;(itemsByOrder[item.order_id] ||= []).push(item)
  }
  return (ordersRes.data || []).map((o) => ({ ...o, order_items: itemsByOrder[o.id] || [] }))
}

export async function getDashboardStats() {
  guard()
  const [products, orders, customers] = await Promise.all([
    supabase.from('products').select('id, stock, offer_price', { count: 'exact' }),
    supabase.from('orders').select('id, total, status', { count: 'exact' }),
    supabase.from('customers').select('id', { count: 'exact', head: true }),
  ])
  const totalSales = (orders.data || []).reduce((sum, o) => sum + Number(o.total || 0), 0)
  const pendingOrders = (orders.data || []).filter((o) => o.status === 'pending').length
  const outOfStock = (products.data || []).filter((p) => p.stock === 0).length
  const onSale = (products.data || []).filter((p) => p.offer_price).length

  return {
    totalSales,
    totalOrders: orders.count || 0,
    totalProducts: products.count || 0,
    totalCustomers: customers.count || 0,
    pendingOrders,
    outOfStock,
    onSale,
  }
}
