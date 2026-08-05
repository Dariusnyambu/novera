// Placeholder catalog so the storefront renders end-to-end before the
// Supabase project is created. Replace with live queries once
// VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set (see src/lib/*Api.js).

export const mockCategories = [
  { id: 'women', slug: 'women', name: 'Women', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600' },
  { id: 'men', slug: 'men', name: 'Men', image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=600' },
  { id: 'kids', slug: 'kids', name: 'Kids', image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600' },
  { id: 'babies', slug: 'babies', name: 'Babies', image: 'https://images.unsplash.com/photo-1522771930-78848d9293e8?w=600' },
  { id: 'shoes', slug: 'shoes', name: 'Shoes', image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600' },
  { id: 'accessories', slug: 'accessories', name: 'Accessories', image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600' },
]

export const mockProducts = [
  {
    id: 'p1', name: 'Tailored Wool Overcoat', category: 'women', slug: 'tailored-wool-overcoat',
    price: 8900, offerPrice: 6900, sku: 'NV-WC-001', stock: 12,
    images: ['https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800'],
    sizes: ['S', 'M', 'L', 'XL'], colors: ['Charcoal', 'Camel'],
    badges: ['SALE', 'FEATURED'], description: 'A structured wool-blend overcoat built for the long dry season and the odd Nairobi cold snap alike.',
  },
  {
    id: 'p2', name: 'Everyday Crewneck Tee', category: 'men', slug: 'everyday-crewneck-tee',
    price: 1800, offerPrice: null, sku: 'NV-MT-014', stock: 40,
    images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], colors: ['Black', 'White', 'Forest'],
    badges: ['NEW'], description: 'Heavyweight cotton tee, cut for a clean, non-boxy fit.',
  },
  {
    id: 'p3', name: 'Court Leather Sneaker', category: 'shoes', slug: 'court-leather-sneaker',
    price: 5200, offerPrice: 4200, sku: 'NV-SH-027', stock: 0,
    images: ['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800'],
    sizes: ['38', '39', '40', '41', '42', '43'], colors: ['White', 'Black'],
    badges: ['SOLD OUT'], description: 'Minimal full-grain leather sneaker with a cupsole build.',
  },
  {
    id: 'p4', name: 'Kids Denim Jacket', category: 'kids', slug: 'kids-denim-jacket',
    price: 2600, offerPrice: null, sku: 'NV-KD-009', stock: 18,
    images: ['https://images.unsplash.com/photo-1519457851430-5c8f0c5c8c8f?w=800'],
    sizes: ['3-4Y', '5-6Y', '7-8Y'], colors: ['Blue'],
    badges: ['TRENDING'], description: 'Durable denim jacket built for the school run and the playground.',
  },
]

export const mockBanners = [
  {
    id: 'b1', title: 'END OF SEASON SALE', subtitle: 'Up to 40% off outerwear and knitwear',
    ctaText: 'Shop Now', ctaLink: '/shop?offer=true',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600', active: true, order: 1,
  },
  {
    id: 'b2', title: 'NEW ARRIVALS', subtitle: 'The season\u2019s edit, just landed',
    ctaText: 'Explore', ctaLink: '/shop?sort=newest',
    image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1600', active: true, order: 2,
  },
]
