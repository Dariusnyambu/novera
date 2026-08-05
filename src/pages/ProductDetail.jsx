import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MessageCircle, Minus, Plus, Heart } from 'lucide-react'
import Badge from '../components/Badge'
import ProductCard from '../components/ProductCard'
import { useCatalog } from '../lib/catalog'
import { formatKes } from '../lib/format'
import { useStoreSettings, buildWhatsAppLink } from '../lib/settings'
import { useCartStore } from '../store/cartStore'
import { useWishlistStore } from '../store/wishlistStore'

export default function ProductDetail() {
  const { slug } = useParams()
  const { products } = useCatalog()
  const product = products.find((p) => p.slug === slug)
  const { settings } = useStoreSettings()
  const addItem = useCartStore((s) => s.addItem)
  const isWishlisted = useWishlistStore((s) => product && s.isWishlisted(product.id))
  const toggleWishlist = useWishlistStore((s) => s.toggle)

  const [size, setSize] = useState(product?.sizes?.[0] || null)
  const [color, setColor] = useState(product?.colors?.[0] || null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  // Live product data can arrive after mount (mock fallback shows first),
  // so re-sync the default size/color once the real product loads.
  useEffect(() => {
    if (!product) return
    setSize(product.sizes?.[0] || null)
    setColor(product.colors?.[0] || null)
  }, [product?.id])

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <p className="font-display text-2xl mb-2">Product not found</p>
        <Link to="/shop" className="text-forest text-sm hover:underline">Back to shop</Link>
      </div>
    )
  }

  const inStock = product.stock > 0
  const discount =
    product.offerPrice ? Math.round(((product.price - product.offerPrice) / product.price) * 100) : null

  const whatsappMessage = [
    `Hi ${settings.store_name}, I'd like to order:`,
    `Product: ${product.name}`,
    size && `Size: ${size}`,
    color && `Color: ${color}`,
    `Quantity: ${qty}`,
    `Price: ${formatKes((product.offerPrice || product.price) * qty)}`,
  ].filter(Boolean).join('\n')

  function handleAddToCart() {
    addItem({
      productId: product.id, name: product.name, image: product.images[0],
      price: product.offerPrice || product.price, size, color, quantity: qty,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const related = products.filter((p) => p.category === product.category && p.id !== product.id)

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <div className="aspect-[3/4] overflow-hidden rounded-sm bg-stone">
            <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
          </div>
        </div>

        <div>
          {product.badges?.length > 0 && (
            <div className="flex gap-2 mb-4">
              {product.badges.map((b) => <Badge key={b} label={b} />)}
            </div>
          )}
          <h1 className="font-display text-3xl mb-2">{product.name}</h1>
          <p className="text-xs text-stone-dark font-mono mb-4">SKU: {product.sku}</p>

          <div className="flex items-center gap-3 mb-6">
            {product.offerPrice ? (
              <>
                <span className="font-mono text-xl">{formatKes(product.offerPrice)}</span>
                <span className="font-mono text-sm text-stone-dark line-through">{formatKes(product.price)}</span>
                {discount && <span className="text-sm font-medium text-forest">{discount}% off</span>}
              </>
            ) : (
              <span className="font-mono text-xl">{formatKes(product.price)}</span>
            )}
          </div>

          <p className="text-sm text-charcoal-soft leading-relaxed mb-6">{product.description}</p>

          {product.sizes?.length > 0 && (
            <div className="mb-5">
              <p className="text-sm font-medium mb-2">Size</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`h-9 min-w-9 px-3 text-sm rounded-sm border focus-ring ${
                      size === s ? 'border-charcoal bg-charcoal text-cream' : 'border-stone text-charcoal-soft'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.colors?.length > 0 && (
            <div className="mb-6">
              <p className="text-sm font-medium mb-2">Color</p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`h-9 px-3 text-sm rounded-sm border focus-ring ${
                      color === c ? 'border-charcoal bg-charcoal text-cream' : 'border-stone text-charcoal-soft'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border border-stone rounded-sm">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-10 w-10 flex items-center justify-center focus-ring" aria-label="Decrease quantity">
                <Minus size={14} />
              </button>
              <span className="w-8 text-center text-sm">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="h-10 w-10 flex items-center justify-center focus-ring" aria-label="Increase quantity">
                <Plus size={14} />
              </button>
            </div>
            <p className="text-xs text-charcoal-soft/70">
              {inStock ? `${product.stock} in stock` : 'Out of stock'}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={!inStock}
                className="flex-1 bg-charcoal text-cream text-sm font-semibold py-3.5 rounded-sm hover:bg-forest transition-colors disabled:opacity-40 focus-ring"
              >
                {added ? 'Added ✓' : 'Add to Cart'}
              </button>
              <button
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="h-[50px] w-[50px] shrink-0 flex items-center justify-center border border-stone rounded-sm focus-ring"
              >
                <Heart size={18} className={isWishlisted ? 'fill-forest text-forest' : ''} />
              </button>
            </div>
            <button
              disabled={!inStock}
              className="w-full bg-forest text-cream text-sm font-semibold py-3.5 rounded-sm hover:bg-forest-dark transition-colors disabled:opacity-40 focus-ring"
            >
              Buy Now
            </button>
            <a
              href={buildWhatsAppLink(settings.whatsapp_number, whatsappMessage)}
              target="_blank" rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 border border-forest text-forest text-sm font-semibold py-3.5 rounded-sm hover:bg-forest hover:text-cream transition-colors focus-ring"
            >
              <MessageCircle size={16} /> Order via WhatsApp
            </a>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-2xl mb-6">You may also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  )
}
