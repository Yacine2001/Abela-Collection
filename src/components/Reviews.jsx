import React, { useState } from 'react'
import { useStore } from '../store'
import { avgRating } from '../utils'
import { t } from '../i18n'
import { Stars, toast } from './ui'

const reviewText = (review, lang) =>
  lang === 'ar' ? review.commentAR || review.comment || '' : review.commentFR || review.comment || ''

export default function Reviews({ product }) {
  const { state, addReview } = useStore()
  const lang = state.lang
  const list = product.reviews || []
  const avg = avgRating(list)
  const [form, setForm] = useState({ name: '', rating: 0, comment: '' })

  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.comment.trim() || form.rating === 0) {
      toast(t(lang, 'required'))
      return
    }
    addReview(product.id, {
      name: form.name.trim(),
      rating: form.rating,
      comment: form.comment.trim(),
      commentFR: lang === 'fr' ? form.comment.trim() : '',
      commentAR: lang === 'ar' ? form.comment.trim() : '',
      verified: false,
    })
    setForm({ name: '', rating: 0, comment: '' })
    toast(t(lang, 'review_thanks'))
  }

  return (
    <section className="mt-10 border-t border-sand pt-8">
      <div className="flex items-end justify-between mb-6">
        <h3 className="font-display text-2xl text-charcoal">{t(lang, 'reviews_title')}</h3>
        <div className="flex items-center gap-2">
          <Stars value={avg} size={18} />
          <span dir="ltr" className="ltr-num text-sm text-muted">
            {avg.toFixed(1)} · {list.length} {t(lang, 'reviews_count')}
          </span>
        </div>
      </div>

      {/* List */}
      <div className="space-y-5 mb-8">
        {list.length === 0 && <p className="text-muted text-sm">{t(lang, 'reviews_empty')}</p>}
        {list.map((r) => (
          <div key={r.id} className="border-b border-sand/70 pb-5">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-sans text-sm font-medium text-charcoal">{r.name}</span>
              {r.verified && (
                <span className="text-[10px] uppercase tracking-wide text-gold border border-gold/50 rounded-full px-2 py-0.5">
                  {t(lang, 'review_verified')}
                </span>
              )}
            </div>
            <Stars value={r.rating} size={14} className="mb-1.5" />
            <p className="text-sm text-charcoal/80 leading-relaxed rtl:text-right">{reviewText(r, lang)}</p>
          </div>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={submit} className="bg-cream/60 rounded-lg p-5">
        <h4 className="font-sans text-sm font-medium text-charcoal mb-3">{t(lang, 'review_form_title')}</h4>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder={t(lang, 'review_name')}
          className="w-full mb-3 px-3 py-2.5 rounded-md border border-sand bg-ivory text-sm focus:border-charcoal outline-none"
        />
        <div className="flex items-center gap-3 mb-3">
          <span className="text-sm text-muted">{t(lang, 'review_rating')}</span>
          <StarInput value={form.rating} onChange={(v) => setForm({ ...form, rating: v })} />
        </div>
        <textarea
          value={form.comment}
          onChange={(e) => setForm({ ...form, comment: e.target.value })}
          placeholder={t(lang, 'review_comment')}
          rows={3}
          className="w-full mb-3 px-3 py-2.5 rounded-md border border-sand bg-ivory text-sm focus:border-charcoal outline-none resize-none"
        />
        <button
          type="submit"
          className="bg-charcoal text-ivory text-sm font-sans px-6 py-2.5 rounded-full hover:bg-black transition-colors"
        >
          {t(lang, 'review_submit')}
        </button>
      </form>
    </section>
  )
}

function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0)
  return (
    <span className="inline-flex gap-1" dir="ltr" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          onMouseEnter={() => setHover(i)}
          onClick={() => onChange(i)}
          aria-label={`${i}`}
        >
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path
              d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 18.6 6.1 21.3l1.2-6.6L2.5 9.5l6.6-.9z"
              fill={i <= (hover || value) ? '#C2A35A' : 'none'}
              stroke={i <= (hover || value) ? '#C2A35A' : '#C9C2B4'}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      ))}
    </span>
  )
}
