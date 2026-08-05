import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Heart, ShoppingBag, User, Menu, X } from 'lucide-react'
import { useCartStore } from '../store/cartStore'
import { useWishlistStore } from '../store/wishlistStore'
import { useStoreSettings } from '../lib/settings'

const NAV_LINKS = [
  { label: 'Women', to: '/shop?category=women' },
  { label: 'Men', to: '/shop?category=men' },
  { label: 'Kids', to: '/shop?category=kids' },
  { label: 'Babies', to: '/shop?category=babies' },
  { label: 'Shoes', to: '/shop?category=shoes' },
  { label: 'Accessories', to: '/shop?category=accessories' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const cartCount = useCartStore((s) => s.count())
  const wishlistCount = useWishlistStore((s) => s.productIds.length)
  const { settings } = useStoreSettings()

  return (
    <header className="sticky top-0 z-50 bg-cream/95 backdrop-blur border-b border-stone">
      <div className="bg-charcoal text-cream text-center text-xs py-2 px-4 font-medium tracking-wide">
        {settings.announcement_text}
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <button
          className="lg:hidden focus-ring"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <Link to="/" className="flex items-center gap-2 focus-ring" aria-label={settings.store_name}>
          {settings.logo_url ? (
            <img src={settings.logo_url} alt={settings.store_name} className="h-9 w-9 rounded-md object-contain" />
          ) : null}
          <span className="font-display text-2xl tracking-tight text-charcoal">{settings.store_name}</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="text-sm font-medium text-charcoal-soft hover:text-forest transition-colors focus-ring"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link to="/shop" aria-label="Search" className="hidden sm:inline-flex focus-ring">
            <Search size={19} />
          </Link>
          <Link to="/account" aria-label="Account" className="hidden sm:inline-flex focus-ring">
            <User size={19} />
          </Link>
          <Link to="/wishlist" aria-label="Wishlist" className="relative focus-ring">
            <Heart size={19} />
            {wishlistCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-forest text-[10px] text-cream">
                {wishlistCount}
              </span>
            )}
          </Link>
          <Link to="/cart" aria-label="Cart" className="relative focus-ring">
            <ShoppingBag size={19} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-forest text-[10px] text-cream">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {menuOpen && (
        <nav className="lg:hidden border-t border-stone px-4 py-4 flex flex-col gap-3 bg-cream">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className="text-sm font-medium py-1 focus-ring"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
