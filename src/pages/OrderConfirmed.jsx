import { Link, useLocation } from 'react-router-dom'
import { CheckCircle2, MessageCircle } from 'lucide-react'
import { formatKes } from '../lib/format'
import { useStoreSettings, buildWhatsAppLink } from '../lib/settings'

export default function OrderConfirmed() {
  const { state } = useLocation()
  const { settings } = useStoreSettings()

  if (!state) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="font-display text-2xl mb-2">No recent order found</p>
        <Link to="/shop" className="text-forest text-sm hover:underline">Back to shop</Link>
      </div>
    )
  }

  const { orderId, total } = state
  const message = `Hi ${settings.store_name}, I just placed order ${orderId} for ${formatKes(total)}. Confirming delivery details.`

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <CheckCircle2 size={48} className="mx-auto text-forest mb-4" />
      <h1 className="font-display text-3xl mb-2">Order placed</h1>
      <p className="text-sm text-charcoal-soft/70 mb-1">Order reference: <span className="font-mono">{orderId}</span></p>
      <p className="text-sm text-charcoal-soft/70 mb-8">Total: <span className="font-mono">{formatKes(total)}</span></p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <a
          href={buildWhatsAppLink(settings.whatsapp_number, message)}
          target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-forest text-cream text-sm font-semibold px-6 py-3 rounded-sm hover:bg-forest-dark transition-colors focus-ring"
        >
          <MessageCircle size={16} /> Confirm on WhatsApp
        </a>
        <Link to="/shop" className="inline-flex items-center justify-center border border-stone text-sm font-semibold px-6 py-3 rounded-sm focus-ring">
          Continue shopping
        </Link>
      </div>
    </div>
  )
}
