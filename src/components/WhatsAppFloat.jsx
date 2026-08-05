import { MessageCircle } from 'lucide-react'
import { useStoreSettings } from '../lib/settings'
import { buildWhatsAppLink } from '../lib/settings'

export default function WhatsAppFloat() {
  const { settings } = useStoreSettings()
  const link = buildWhatsAppLink(
    settings.whatsapp_number,
    `Hi ${settings.store_name}, I'd like to ask about a product.`
  )

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-forest text-cream shadow-lg hover:bg-forest-dark transition-colors focus-ring"
      style={{ height: 52, width: 52 }}
    >
      <MessageCircle size={24} />
    </a>
  )
}
