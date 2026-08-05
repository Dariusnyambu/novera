import { useState } from 'react'
import { supabase, isSupabaseConfigured } from '../../lib/supabase'
import { useStoreSettings } from '../../lib/settings'
import SupabaseNotice from '../../components/admin/SupabaseNotice'

export default function AdminSettings() {
  const { settings: initial } = useStoreSettings()
  const [form, setForm] = useState(initial)
  const [saved, setSaved] = useState(false)

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (isSupabaseConfigured()) {
      await supabase.from('store_settings').upsert(form)
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-2xl mb-6">Store Settings</h1>
      <SupabaseNotice />
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Store name" value={form.store_name} onChange={(v) => update('store_name', v)} />
        <Field label="Logo URL" value={form.logo_url} onChange={(v) => update('logo_url', v)} />
        <Field label="WhatsApp number (e.g. 2547XXXXXXXX)" value={form.whatsapp_number} onChange={(v) => update('whatsapp_number', v)} />
        <Field label="Contact phone" value={form.contact_phone} onChange={(v) => update('contact_phone', v)} />
        <Field label="Contact email" value={form.contact_email} onChange={(v) => update('contact_email', v)} />
        <Field label="Business location" value={form.business_location} onChange={(v) => update('business_location', v)} />
        <Field label="Announcement bar text" value={form.announcement_text} onChange={(v) => update('announcement_text', v)} />
        <Field label="Free delivery threshold (KSh)" type="number" value={form.free_delivery_threshold} onChange={(v) => update('free_delivery_threshold', v)} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Instagram URL" value={form.instagram_url} onChange={(v) => update('instagram_url', v)} />
          <Field label="Facebook URL" value={form.facebook_url} onChange={(v) => update('facebook_url', v)} />
          <Field label="TikTok URL" value={form.tiktok_url} onChange={(v) => update('tiktok_url', v)} />
        </div>
        <button type="submit" className="bg-charcoal text-cream text-sm font-semibold px-6 py-3 rounded-sm hover:bg-forest transition-colors focus-ring">
          Save settings
        </button>
        {saved && <p className="text-xs text-forest">Saved.</p>}
      </form>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="text-sm font-medium mb-1.5 block">{label}</label>
      <input type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} className="w-full border border-stone rounded-sm px-3 py-2.5 text-sm focus-ring bg-cream" />
    </div>
  )
}
