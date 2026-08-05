import { Link } from 'react-router-dom'
import HeroSlider from '../components/HeroSlider'
import ProductCard from '../components/ProductCard'
import { mockBanners } from '../data/mock'
import { useBanners } from '../lib/settings'
import { useCatalog } from '../lib/catalog'

function Section({ title, subtitle, viewAllHref, children }) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl text-charcoal">{title}</h2>
          {subtitle && <p className="text-sm text-charcoal-soft/70 mt-1">{subtitle}</p>}
        </div>
        {viewAllHref && (
          <Link to={viewAllHref} className="text-sm font-medium text-forest hover:underline focus-ring shrink-0">
            View all
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

export default function Home() {
  const { banners } = useBanners(mockBanners)
  const { products, categories } = useCatalog()

  const featured = products.filter((p) => p.badges?.includes('FEATURED'))
  const newArrivals = products.filter((p) => p.badges?.includes('NEW'))
  const onOffer = products.filter((p) => p.offerPrice)
  // If nothing has been tagged with a badge yet, still show the catalog
  // rather than a near-empty homepage — this is the common state right
  // after adding your first products.
  const showAllFallback = featured.length === 0 && newArrivals.length === 0 && onOffer.length === 0

  return (
    <div>
      <HeroSlider banners={banners} />

      <Section title="Shop by category">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((c) => (
            <Link key={c.id} to={`/shop?category=${c.slug}`} className="group focus-ring rounded-sm">
              <div className="aspect-square overflow-hidden rounded-sm bg-stone">
                <img
                  src={c.image}
                  alt={c.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="mt-2 text-sm font-medium text-center">{c.name}</p>
            </Link>
          ))}
        </div>
      </Section>

      {featured.length > 0 && (
        <Section title="Featured" subtitle="Curated picks from this season" viewAllHref="/shop">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </Section>
      )}

      {newArrivals.length > 0 && (
        <Section title="New arrivals" viewAllHref="/shop?sort=newest">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {newArrivals.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </Section>
      )}

      {onOffer.length > 0 && (
        <Section title="On offer" subtitle="Limited-time price drops" viewAllHref="/shop?offer=true">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {onOffer.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </Section>
      )}

      {showAllFallback && products.length > 0 && (
        <Section title="Shop the collection" viewAllHref="/shop">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </Section>
      )}

      <section className="bg-forest text-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
          <div>
            <p className="font-display text-xl mb-2">Genuine, always</p>
            <p className="text-sm text-cream/70">Every piece checked before it ships.</p>
          </div>
          <div>
            <p className="font-display text-xl mb-2">Fast Nairobi delivery</p>
            <p className="text-sm text-cream/70">Order today, wear it this week.</p>
          </div>
          <div>
            <p className="font-display text-xl mb-2">Real human support</p>
            <p className="text-sm text-cream/70">Reach us on WhatsApp, any time.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
