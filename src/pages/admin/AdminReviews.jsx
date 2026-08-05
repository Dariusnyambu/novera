import { useEffect, useState } from 'react'
import { Check, X, Trash2, Star } from 'lucide-react'
import { listRows, updateRow, deleteRow } from '../../lib/adminApi'
import { isSupabaseConfigured } from '../../lib/supabase'
import SupabaseNotice from '../../components/admin/SupabaseNotice'

const MOCK = [
  { id: '1', reviewer_name: 'Faith N.', rating: 5, comment: 'Fit perfectly, delivery was quick.', approved: null, product_name: 'Tailored Wool Overcoat' },
  { id: '2', reviewer_name: 'Dennis O.', rating: 4, comment: 'Good quality, runs slightly large.', approved: true, product_name: 'Everyday Crewneck Tee' },
]

export default function AdminReviews() {
  const [reviews, setReviews] = useState(MOCK)

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    listRows('reviews').then(setReviews).catch(() => {})
  }, [])

  async function setApproval(review, approved) {
    if (!isSupabaseConfigured()) {
      setReviews((prev) => prev.map((r) => r.id === review.id ? { ...r, approved } : r))
      return
    }
    const updated = await updateRow('reviews', review.id, { approved })
    setReviews((prev) => prev.map((r) => r.id === review.id ? updated : r))
  }

  async function handleDelete(id) {
    if (!isSupabaseConfigured()) {
      setReviews((prev) => prev.filter((r) => r.id !== id))
      return
    }
    await deleteRow('reviews', id)
    setReviews((prev) => prev.filter((r) => r.id !== id))
  }

  return (
    <div>
      <h1 className="font-display text-2xl mb-6">Reviews</h1>
      <SupabaseNotice />
      <ul className="space-y-3">
        {reviews.map((r) => (
          <li key={r.id} className="bg-cream border border-stone rounded-sm p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm font-medium">{r.reviewer_name} <span className="text-charcoal-soft/50 font-normal">on {r.product_name}</span></p>
                <div className="flex gap-0.5 mt-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={12} className={i < r.rating ? 'fill-gold text-gold' : 'text-stone'} />
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setApproval(r, true)} aria-label="Approve" className={`p-1.5 rounded-sm focus-ring ${r.approved ? 'bg-forest text-cream' : 'hover:bg-cream-dim'}`}>
                  <Check size={14} />
                </button>
                <button onClick={() => setApproval(r, false)} aria-label="Reject" className={`p-1.5 rounded-sm focus-ring ${r.approved === false ? 'bg-charcoal text-cream' : 'hover:bg-cream-dim'}`}>
                  <X size={14} />
                </button>
                <button onClick={() => handleDelete(r.id)} aria-label="Delete" className="p-1.5 hover:bg-cream-dim rounded-sm focus-ring">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <p className="text-sm text-charcoal-soft/80">{r.comment}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
