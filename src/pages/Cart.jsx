import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCartStore } from '../store/cartStore'
import { formatKes } from '../lib/format'
import { useStoreSettings } from '../lib/settings'

export default function Cart() {
  const items = useCartStore((s) => s.items)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const removeItem = useCartStore((s) => s.removeItem)
  const subtotal = useCartStore((s) => s.subtotal())
  const { settings } = useStoreSettings()

  const deliveryFee = subtotal >= settings.free_delivery_threshold || subtotal === 0 ? 0 : 300
  const total = subtotal + deliveryFee

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="font-display text-2xl mb-2">Your cart is empty</p>
        <p className="text-sm text-charcoal-soft/70 mb-6">Nothing here yet — go find something you'll love.</p>
        <Link to="/shop" className="inline-flex bg-charcoal text-cream text-sm font-semibold px-6 py-3 rounded-sm hover:bg-forest transition-colors focus-ring">
          Continue shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl mb-8">Your Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10">
        <ul className="divide-y divide-stone">
          {items.map((item) => (
            <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 py-5">
              <img src={item.image} alt={item.name} className="h-24 w-20 object-cover rounded-sm bg-stone" />
              <div className="flex-1">
                <p className="font-medium text-sm">{item.name}</p>
                <p className="text-xs text-charcoal-soft/70 mt-1">
                  {[item.size, item.color].filter(Boolean).join(' · ')}
                </p>
                <p className="font-mono text-sm mt-2">{formatKes(item.price)}</p>
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center border border-stone rounded-sm">
                    <button onClick={() => updateQuantity(item, item.quantity - 1)} className="h-8 w-8 flex items-center justify-center focus-ring" aria-label="Decrease quantity">
                      <Minus size={12} />
                    </button>
                    <span className="w-6 text-center text-xs">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item, item.quantity + 1)} className="h-8 w-8 flex items-center justify-center focus-ring" aria-label="Increase quantity">
                      <Plus size={12} />
                    </button>
                  </div>
                  <button onClick={() => removeItem(item)} aria-label="Remove item" className="text-charcoal-soft/60 hover:text-charcoal focus-ring">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="border border-stone rounded-sm p-6 h-fit">
          <p className="font-medium mb-4">Order summary</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-charcoal-soft/70">Subtotal</span><span className="font-mono">{formatKes(subtotal)}</span></div>
            <div className="flex justify-between">
              <span className="text-charcoal-soft/70">Delivery</span>
              <span className="font-mono">{deliveryFee === 0 ? 'Free' : formatKes(deliveryFee)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-stone font-medium">
              <span>Total</span><span className="font-mono">{formatKes(total)}</span>
            </div>
          </div>
          <Link
            to="/checkout"
            className="mt-6 block text-center bg-charcoal text-cream text-sm font-semibold py-3.5 rounded-sm hover:bg-forest transition-colors focus-ring"
          >
            Proceed to Checkout
          </Link>
          <Link to="/shop" className="mt-3 block text-center text-sm text-forest hover:underline focus-ring">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
