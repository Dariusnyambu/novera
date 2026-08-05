import { NavLink, Outlet, Link } from 'react-router-dom'
import {
  LayoutDashboard, Package, FolderTree, ShoppingCart, Image,
  Settings, Mail, Star, ExternalLink,
} from 'lucide-react'

const LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/banners', label: 'Banners', icon: Image },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/subscribers', label: 'Subscribers', icon: Mail },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminLayout() {
  return (
    <div className="min-h-screen flex bg-cream-dim">
      <aside className="w-60 shrink-0 bg-charcoal text-cream flex flex-col">
        <div className="px-5 py-5 border-b border-white/10 flex items-center gap-2.5">
          <img src="/logo.png" alt="Novera" className="h-8 w-8 rounded-md object-contain" />
          <div>
            <p className="font-display text-xl leading-tight">Novera</p>
            <p className="text-xs text-cream/50">Admin dashboard</p>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm transition-colors focus-ring ${
                  isActive ? 'bg-forest text-cream' : 'text-cream/70 hover:bg-white/5 hover:text-cream'
                }`
              }
            >
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="flex items-center gap-2 px-5 py-4 text-xs text-cream/50 hover:text-cream border-t border-white/10 focus-ring">
          <ExternalLink size={13} /> View storefront
        </Link>
      </aside>
      <main className="flex-1 overflow-x-hidden">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
