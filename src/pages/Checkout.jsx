import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { formatKes } from '../lib/format'
import { useStoreSettings } from '../lib/settings'
import { createOrder } from '../lib/ordersApi'

const COUNTIES = ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Kiambu', 'Other']

export default function Checkout() {
  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore((s) => s.subtotal())
  const clear = useCartStore((s) => s.clear)
  const { settings } = useStoreSettings()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '', phone: '', email: '', address: '', county: 'Nairobi', town: '', notes: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const deliveryFee = subtotal >= settings.free_delivery_threshold ? 0 : 300
  const total = subtotal + deliveryFee

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    const { error, orderId } = await createOrder({ ...form, items, subtotal, deliveryFee, total })
    setSubmitting(false)
    if (!error) {
      clear()
      navigate('/order-confirmed', { state: { orderId, total } })
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="font-display text-2xl mb-2">Your cart is empty</p>
        <p className="text-sm text-charcoal-soft/70">Add something to your cart before checking out.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl mb-8">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Full name" value={form.fullName} onChange={(v) => update('fullName', v)} required />
            <Field label="Phone number" value={form.phone} onChange={(v) => update('phone', v)} required type="tel" />
          </div>
          <Field label="Email" value={form.email} onChange={(v) => update('email', v)} type="email" required />
          <Field label="Delivery address" value={form.address} onChange={(v) => update('address', v)} required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="text-sm font-medium mb-1.5 block">County</label>
              <select
                value={form.county}
                onChange={(e) => update('county', e.target.value)}
                className="w-full border border-stone rounded-sm px-3 py-2.5 text-sm focus-ring"
              >
                {COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <Field label="Town / City" value={form.town} onChange={(v) => update('town', v)} required />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Delivery instructions (optional)</label>
            <textarea
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              rows={3}
              className="w-full border border-stone rounded-sm px-3 py-2.5 text-sm focus-ring"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-charcoal text-cream text-sm font-semibold py-3.5 rounded-sm hover:bg-forest transition-colors disabled:opacity-50 focus-ring"
          >
            {submitting ? 'Placing order…' : 'Place Order'}
          </button>
        </form>

        <div className="border border-stone rounded-sm p-6 h-fit">
          <p className="font-medium mb-4">Order summary</p>
          <ul className="space-y-3 mb-4">
            {items.map((item) => (
              <li key={`${item.productId}-${item.size}-${item.color}`} className="flex justify-between text-sm">
                <span className="text-charcoal-soft/80">{item.name} × {item.quantity}</span>
                <span className="font-mono">{formatKes(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-2 text-sm pt-3 border-t border-stone">
            <div className="flex justify-between"><span className="text-charcoal-soft/70">Subtotal</span><span className="font-mono">{formatKes(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-charcoal-soft/70">Delivery</span><span className="font-mono">{deliveryFee === 0 ? 'Free' : formatKes(deliveryFee)}</span></div>
            <div className="flex justify-between pt-2 border-t border-stone font-medium"><span>Total</span><span className="font-mono">{formatKes(total)}</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', required }) {
  return (
    <div>
      <label className="text-sm font-medium mb-1.5 block">{label}</label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-stone rounded-sm px-3 py-2.5 text-sm focus-ring"
      />
    </div>
  )
}
