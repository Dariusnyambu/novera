import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useCatalog } from '../lib/catalog'
import { useWishlistStore } from '../store/wishlistStore'

export default function Wishlist() {
  const productIds = useWishlistStore((s) => s.productIds)
  const { products } = useCatalog()
  const items = products.filter((p) => productIds.includes(p.id))

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl mb-8">Your Wishlist</h1>
      {items.length === 0 ? (
        <div className="text-center py-20">
          <p className="font-display text-xl mb-2">Nothing saved yet</p>
          <p className="text-sm text-charcoal-soft/70 mb-6">Tap the heart on any product to save it here.</p>
          <Link to="/shop" className="inline-flex bg-charcoal text-cream text-sm font-semibold px-6 py-3 rounded-sm hover:bg-forest transition-colors focus-ring">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  )
}
