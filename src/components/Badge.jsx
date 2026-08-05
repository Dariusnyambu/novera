const BADGE_STYLES = {
  NEW: 'bg-forest text-cream',
  SALE: 'bg-gold text-charcoal',
  TRENDING: 'bg-charcoal text-cream',
  FEATURED: 'bg-cream text-charcoal border border-charcoal',
  'SOLD OUT': 'bg-stone-dark text-cream',
}

export default function Badge({ label }) {
  const style = BADGE_STYLES[label] || 'bg-charcoal text-cream'
  return (
    <span
      className={`relative inline-flex items-center h-6 pl-4 pr-2.5 text-[10px] font-semibold tracking-wider uppercase font-mono tag-shape ${style}`}
    >
      <span className="tag-hole" />
      {label}
    </span>
  )
}
