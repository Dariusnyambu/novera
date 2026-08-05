export default function BannerPreview({ title, subtitle, ctaText, ctaLink, image }) {
  return (
    <div className="relative h-64 overflow-hidden rounded-sm bg-charcoal">
      {image ? (
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-cream/40 text-xs">
          Add an image URL to preview
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/10 to-transparent" />
      <div className="relative h-full flex flex-col justify-end p-6">
        {subtitle && (
          <p className="text-cream/70 text-[10px] tracking-[0.2em] uppercase font-mono mb-2">{subtitle}</p>
        )}
        <h2 className="font-display text-2xl text-cream max-w-xs leading-tight">
          {title || 'Banner title'}
        </h2>
        <span className="mt-4 inline-flex w-fit items-center bg-gold text-charcoal text-xs font-semibold px-4 py-2 rounded-sm">
          {ctaText || 'Shop Now'}
        </span>
      </div>
    </div>
  )
}
