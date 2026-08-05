import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-5xl mb-4">404</p>
      <p className="text-sm text-charcoal-soft/70 mb-6">This page doesn't exist.</p>
      <Link to="/" className="text-forest text-sm font-medium hover:underline focus-ring">Back to home</Link>
    </div>
  )
}
