import { useEffect, useState } from 'react'
import { getDashboardStats } from '../../lib/adminApi'
import { isSupabaseConfigured } from '../../lib/supabase'
import { formatKes } from '../../lib/format'
import SupabaseNotice from '../../components/admin/SupabaseNotice'
import { mockProducts } from '../../data/mock'

const MOCK_STATS = {
  totalSales: 284500, totalOrders: 37, totalProducts: mockProducts.length,
  totalCustomers: 22, pendingOrders: 4, outOfStock: 1, onSale: 2,
}

export default function Overview() {
  const [stats, setStats] = useState(MOCK_STATS)
  const [loading, setLoading] = useState(isSupabaseConfigured())

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    getDashboardStats().then(setStats).finally(() => setLoading(false))
  }, [])

  const cards = [
    { label: 'Total sales', value: formatKes(stats.totalSales) },
    { label: 'Total orders', value: stats.totalOrders },
    { label: 'Total products', value: stats.totalProducts },
    { label: 'Total customers', value: stats.totalCustomers },
    { label: 'Pending orders', value: stats.pendingOrders },
    { label: 'Products on sale', value: stats.onSale },
    { label: 'Out of stock', value: stats.outOfStock },
  ]

  return (
    <div>
      <h1 className="font-display text-2xl mb-6">Overview</h1>
      <SupabaseNotice />
      {loading ? (
        <p className="text-sm text-charcoal-soft/70">Loading…</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map((c) => (
            <div key={c.label} className="bg-cream border border-stone rounded-sm p-5">
              <p className="text-xs text-charcoal-soft/70 mb-1">{c.label}</p>
              <p className="font-display text-2xl">{c.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
