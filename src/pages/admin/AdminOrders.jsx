import { Fragment, useEffect, useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { listOrdersWithItems, updateRow } from '../../lib/adminApi'
import { isSupabaseConfigured } from '../../lib/supabase'
import { formatKes } from '../../lib/format'
import SupabaseNotice from '../../components/admin/SupabaseNotice'

const STATUSES = ['pending', 'confirmed', 'processing', 'ready_for_delivery', 'out_for_delivery', 'delivered', 'cancelled']

const MOCK_ORDERS = [
  {
    id: 'ORD-1001', customer_name: 'Wanjiru M.', customer_phone: '0712 345 678', customer_email: 'wanjiru@example.com',
    delivery_address: '14 Riverside Drive', county: 'Nairobi', town: 'Westlands', delivery_notes: 'Leave with the gate guard',
    subtotal: 6600, delivery_fee: 300, total: 6900, payment_status: 'unpaid', status: 'pending', created_at: '2026-07-28',
    order_items: [
      { id: 'i1', product_name: 'Tailored Wool Overcoat', size: 'M', color: 'Charcoal', quantity: 1, unit_price: 6900 },
    ],
  },
  {
    id: 'ORD-1002', customer_name: 'Otieno K.', customer_phone: '0722 111 222', customer_email: 'otieno@example.com',
    delivery_address: '9 Moi Avenue', county: 'Mombasa', town: 'Nyali', delivery_notes: '',
    subtotal: 4200, delivery_fee: 0, total: 4200, payment_status: 'paid', status: 'delivered', created_at: '2026-07-25',
    order_items: [
      { id: 'i2', product_name: 'Court Leather Sneaker', size: '41', color: 'White', quantity: 1, unit_price: 4200 },
    ],
  },
]

export default function AdminOrders() {
  const [orders, setOrders] = useState(MOCK_ORDERS)
  const [loading, setLoading] = useState(isSupabaseConfigured())
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    listOrdersWithItems()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleStatusChange(order, status) {
    if (!isSupabaseConfigured()) {
      setOrders((prev) => prev.map((o) => o.id === order.id ? { ...o, status } : o))
      return
    }
    try {
      const updated = await updateRow('orders', order.id, { status })
      setOrders((prev) => prev.map((o) => o.id === order.id ? { ...updated, order_items: o.order_items } : o))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl mb-6">Orders</h1>
      <SupabaseNotice />
      {error && <p className="text-sm text-red-600 mb-4">Couldn't load orders: {error}</p>}

      {loading ? (
        <p className="text-sm text-charcoal-soft/70">Loading…</p>
      ) : orders.length === 0 ? (
        <div className="bg-cream border border-stone rounded-sm p-10 text-center text-sm text-charcoal-soft/70">
          No orders yet — they'll appear here as soon as a customer checks out.
        </div>
      ) : (
        <div className="bg-cream border border-stone rounded-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-cream-dim text-left text-xs uppercase tracking-wide text-charcoal-soft/70">
              <tr>
                <th className="px-4 py-3"></th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone">
              {orders.map((o) => {
                const isOpen = expanded === o.id
                const itemCount = (o.order_items || []).reduce((sum, i) => sum + i.quantity, 0)
                return (
                  <Fragment key={o.id}>
                    <tr className="cursor-pointer hover:bg-cream-dim/50" onClick={() => setExpanded(isOpen ? null : o.id)}>
                      <td className="px-4 py-3 text-charcoal-soft/50">
                        {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{String(o.id).slice(0, 8)}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{o.customer_name}</p>
                        <p className="text-xs text-charcoal-soft/60">{o.customer_phone}</p>
                      </td>
                      <td className="px-4 py-3 text-charcoal-soft/70">{itemCount} item{itemCount === 1 ? '' : 's'}</td>
                      <td className="px-4 py-3 font-mono">{formatKes(o.total)}</td>
                      <td className="px-4 py-3 text-charcoal-soft/70">{o.created_at?.slice(0, 10)}</td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={o.status}
                          onChange={(e) => handleStatusChange(o, e.target.value)}
                          className="text-xs border border-stone rounded-sm px-2 py-1.5 focus-ring bg-cream capitalize"
                        >
                          {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                        </select>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-cream-dim/40">
                        <td></td>
                        <td colSpan={6} className="px-4 py-5">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-soft/60 mb-2">Products</p>
                              <ul className="space-y-2">
                                {(o.order_items || []).map((item) => (
                                  <li key={item.id} className="flex items-center justify-between bg-cream border border-stone rounded-sm px-3 py-2">
                                    <div>
                                      <p className="font-medium">{item.product_name}</p>
                                      <p className="text-xs text-charcoal-soft/60">
                                        {[item.size && `Size ${item.size}`, item.color, `Qty ${item.quantity}`].filter(Boolean).join(' · ')}
                                      </p>
                                    </div>
                                    <p className="font-mono">{formatKes(item.unit_price * item.quantity)}</p>
                                  </li>
                                ))}
                              </ul>
                              <div className="mt-3 space-y-1 text-xs text-charcoal-soft/70">
                                <div className="flex justify-between"><span>Subtotal</span><span className="font-mono">{formatKes(o.subtotal)}</span></div>
                                <div className="flex justify-between"><span>Delivery</span><span className="font-mono">{o.delivery_fee ? formatKes(o.delivery_fee) : 'Free'}</span></div>
                                <div className="flex justify-between font-medium text-charcoal"><span>Total</span><span className="font-mono">{formatKes(o.total)}</span></div>
                              </div>
                            </div>
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-soft/60 mb-2">Delivery details</p>
                              <dl className="space-y-1.5 text-sm">
                                <Row label="Email" value={o.customer_email} />
                                <Row label="Address" value={o.delivery_address} />
                                <Row label="County" value={o.county} />
                                <Row label="Town" value={o.town} />
                                {o.delivery_notes && <Row label="Notes" value={o.delivery_notes} />}
                                <Row label="Payment" value={o.payment_status} capitalize />
                              </dl>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function Row({ label, value, capitalize }) {
  if (!value) return null
  return (
    <div className="flex gap-2">
      <dt className="text-charcoal-soft/60 w-16 shrink-0">{label}</dt>
      <dd className={capitalize ? 'capitalize' : ''}>{value}</dd>
    </div>
  )
}
