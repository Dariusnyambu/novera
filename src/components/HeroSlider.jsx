import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function HeroSlider({ banners }) {
  const [index, setIndex] = useState(0)
  const active = banners.filter((b) => b.active).sort((a, b) => a.order - b.order)

  const next = useCallback(() => setIndex((i) => (i + 1) % active.length), [active.length])
  const prev = () => setIndex((i) => (i - 1 + active.length) % active.length)

  useEffect(() => {
    if (active.length <= 1) return
    const t = setInterval(next, 6000)
    return () => clearInterval(t)
  }, [next, active.length])

  if (active.length === 0) return null
  const banner = active[index]

  return (
    <section className="relative h-[70vh] min-h-[420px] max-h-[720px] overflow-hidden bg-charcoal">
      {active.map((b, i) => (
        <img
          key={b.id}
          src={b.image}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            i === index ? 'opacity-70' : 'opacity-0'
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/10 to-transparent" />

      <div className="relative h-full mx-auto max-w-7xl px-6 flex flex-col justify-end pb-16">
        <p className="text-cream/70 text-xs tracking-[0.2em] uppercase font-mono mb-3">{banner.subtitle}</p>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-cream max-w-xl leading-[1.05]">
          {banner.title}
        </h1>
        <Link
          to={banner.ctaLink}
          className="mt-6 inline-flex w-fit items-center bg-gold text-charcoal text-sm font-semibold px-6 py-3 rounded-sm hover:bg-gold-soft transition-colors focus-ring"
        >
          {banner.ctaText}
        </Link>
      </div>

      {active.length > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center rounded-full bg-cream/20 text-cream hover:bg-cream/30 focus-ring"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={next}
            aria-label="Next slide"
            className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center rounded-full bg-cream/20 text-cream hover:bg-cream/30 focus-ring"
          >
            <ChevronRight size={20} />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {active.map((b, i) => (
              <button
                key={b.id}
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all focus-ring ${
                  i === index ? 'w-6 bg-cream' : 'w-1.5 bg-cream/40'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
