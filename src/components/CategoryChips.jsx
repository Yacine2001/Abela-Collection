import React from 'react'
import { useStore } from '../store'
import { t } from '../i18n'

export default function CategoryChips({ selected, onSelect }) {
  const { state } = useStore()
  const lang = state.lang
  const cats = [...state.categories].sort((a, b) => a.order - b.order)

  const base =
    'shrink-0 px-4 py-2 rounded-full text-sm font-sans whitespace-nowrap border transition-colors'
  const render = (id, label) => {
    const active = selected === id
    return (
      <button
        key={id}
        onClick={() => onSelect(id)}
        className={`${base} ${
          active
            ? 'bg-charcoal text-ivory border-charcoal'
            : 'bg-ivory text-charcoal border-sand hover:border-charcoal/50'
        }`}
      >
        {label}
      </button>
    )
  }

  return (
    <div className="no-scrollbar overflow-x-auto -mx-4 px-4 flex gap-2 pb-1">
      {render('all', t(lang, 'filter_all'))}
      {cats.map((c) =>
        c.id === 'cat_nouv'
          ? render('new', lang === 'ar' ? c.ar : c.fr)
          : render(c.id, lang === 'ar' ? c.ar : c.fr)
      )}
    </div>
  )
}
