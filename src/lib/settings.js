import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// Fallback defaults — used until the admin fills in Settings in the
// dashboard, and during local dev without Supabase configured.
const DEFAULTS = {
  store_name: 'Novera',
  logo_url: '/logo.png',
  whatsapp_number: '254708039015',
  contact_email: 'hello@novera.co.ke',
  contact_phone: '+254 708 039 015',
  currency: 'KSh',
  business_location: 'Nairobi, Kenya',
  announcement_text: 'FREE delivery in Nairobi on orders over KSh 5,000',
  instagram_url: '',
  facebook_url: '',
  tiktok_url: '',
  free_delivery_threshold: 5000,
}

export function useStoreSettings() {
  const [settings, setSettings] = useState(DEFAULTS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) {
        if (active) setLoading(false)
        return
      }
      const { data } = await supabase.from('store_settings').select('*').single()
      if (active && data) {
        // Only override a default when the DB actually has a non-empty
        // value for it — an empty/null logo_url (before the admin sets
        // one in Settings) shouldn't blank out the fallback logo.
        const merged = { ...DEFAULTS }
        for (const key of Object.keys(data)) {
          if (data[key] !== null && data[key] !== '') merged[key] = data[key]
        }
        setSettings(merged)
      }
      if (active) setLoading(false)
    }
    load()
    return () => { active = false }
  }, [])

  return { settings, loading }
}

export function useBanners(fallback) {
  const [banners, setBanners] = useState(fallback)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) {
        if (active) setLoading(false)
        return
      }
      const { data } = await supabase.from('banners').select('*').order('order', { ascending: true })
      if (active && data && data.length > 0) {
        setBanners(data.map((b) => ({ ...b, ctaText: b.cta_text, ctaLink: b.cta_link })))
      }
      if (active) setLoading(false)
    }
    load()
    return () => { active = false }
  }, [])

  return { banners, loading }
}

export function buildWhatsAppLink(number, message) {
  const digits = number.replace(/[^\d]/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
