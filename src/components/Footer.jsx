import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Truck, ShieldCheck, MessageCircle } from 'lucide-react'
import { useStoreSettings } from '../lib/settings'
import { subscribeNewsletter } from '../lib/newsletterApi'

export default function Footer() {
  const { settings } = useStoreSettings()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')

  async function handleSubscribe(e) {
    e.preventDefault()
    setStatus('loading')
    const { error } = await subscribeNewsletter(email)
    setStatus(error ? 'error' : 'success')
    if (!error) setEmail('')
  }

  return (
    <footer className="bg-charcoal text-cream mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-white/10">
        <div className="flex items-start gap-3">
          <Truck size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-sm">Home delivery</p>
            <p className="text-xs text-cream/60 mt-1">
              Nairobi delivery available. Other counties on request.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <ShieldCheck size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-sm">Why shop with {settings.store_name}</p>
            <p className="text-xs text-cream/60 mt-1">Genuine products, easy returns, real support.</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MessageCircle size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-sm">Order on WhatsApp</p>
            <p className="text-xs text-cream/60 mt-1">Chat with us about sizing, stock, or delivery.</p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div>
          <p className="font-display text-xl mb-3">{settings.store_name}</p>
          <p className="text-cream/60 text-xs leading-relaxed">{settings.business_location}</p>
        </div>
        <div>
          <p className="font-medium mb-3">Shop</p>
          <ul className="space-y-2 text-cream/60 text-xs">
            <li><Link to="/shop?category=women" className="hover:text-cream">Women</Link></li>
            <li><Link to="/shop?category=men" className="hover:text-cream">Men</Link></li>
            <li><Link to="/shop?category=kids" className="hover:text-cream">Kids</Link></li>
            <li><Link to="/shop?category=shoes" className="hover:text-cream">Shoes</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-medium mb-3">Support</p>
          <ul className="space-y-2 text-cream/60 text-xs">
            <li><Link to="/account/orders" className="hover:text-cream">Track order</Link></li>
            <li>{settings.contact_phone}</li>
            <li>{settings.contact_email}</li>
          </ul>
        </div>
        <div>
          <p className="font-medium mb-3">Stay in the loop</p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="flex-1 min-w-0 bg-white/10 text-cream placeholder:text-cream/40 text-xs px-3 py-2 rounded-sm focus-ring"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="bg-gold text-charcoal text-xs font-semibold px-3 py-2 rounded-sm focus-ring shrink-0"
            >
              Join
            </button>
          </form>
          {status === 'success' && <p className="text-xs text-gold-soft mt-2">Subscribed — welcome in.</p>}
          {status === 'error' && <p className="text-xs text-red-300 mt-2">Something went wrong. Try again.</p>}
        </div>
      </div>

      <div className="text-center text-xs text-cream/40 pb-8">
        © {new Date().getFullYear()} {settings.store_name}. All rights reserved.
      </div>
    </footer>
  )
}
