import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import Badge from './Badge'
import { useWishlistStore } from '../store/wishlistStore'
import { formatKes } from '../lib/format'

export default function ProductCard({ product }) {
  const isWishlisted = useWishlistStore((s) => s.isWishlisted(product.id))
  const toggle = useWishlistStore((s) => s.toggle)
  const discount =
    product.offerPrice && product.price > product.offerPrice
      ? Math.round(((product.price - product.offerPrice) / product.price) * 100)
      : null

  return (
    <div className="group relative">
      <Link to={`/product/${product.slug}`} className="block focus-ring rounded-sm">
        <div className="relative aspect-[3/4] overflow-hidden bg-stone rounded-sm">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          {product.badges?.length > 0 && (
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {product.badges.map((b) => (
                <Badge key={b} label={b} />
              ))}
            </div>
          )}
          <button
            onClick={(e) => {
              e.preventDefault()
              toggle(product.id)
            }}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 backdrop-blur transition-transform hover:scale-110 focus-ring"
          >
            <Heart
              size={16}
              className={isWishlisted ? 'fill-forest text-forest' : 'text-charcoal'}
            />
          </button>
        </div>
      </Link>
      <div className="mt-3">
        <Link to={`/product/${product.slug}`} className="focus-ring">
          <h3 className="font-display text-[15px] leading-tight text-charcoal">{product.name}</h3>
        </Link>
        <div className="mt-1 flex items-center gap-2">
          {product.offerPrice ? (
            <>
              <span className="font-mono text-sm text-charcoal">{formatKes(product.offerPrice)}</span>
              <span className="font-mono text-xs text-stone-dark line-through">{formatKes(product.price)}</span>
              {discount && <span className="text-xs font-medium text-forest">{discount}% off</span>}
            </>
          ) : (
            <span className="font-mono text-sm text-charcoal">{formatKes(product.price)}</span>
          )}
        </div>
      </div>
    </div>
  )
}
