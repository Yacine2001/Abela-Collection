import React, { useMemo } from 'react'
import { useStore } from '../store'
import { COLOR_LIST, colorOf } from '../utils'
import { t } from '../i18n'

export default function ColorFilter({ value, onChange }) {
  const { state } = useStore()
  const lang = state.lang

  // Only show colors that actually exist across the catalogue.
  const used = useMemo(() => {
    const set = new Set()
    state.products.forEach((p) => p.colors.forEach((c) => set.add(c)))
    return COLOR_LIST.filter((c) => set.has(c.id))
  }, [state.products])

  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 py-1">
      <span className="shrink-0 text-xs uppercase tracking-widest text-muted font-sans hidden sm:block">
        {t(lang, 'filter_color')}
      </span>
      <button
        onClick={() => onChange(null)}
        className={`shrink-0 text-xs px-3 py-1.5 rounded-full border font-sans whitespace-nowrap transition-colors ${
          value == null ? 'bg-charcoal text-ivory border-charcoal' : 'border-sand text-charcoal hover:border-charcoal/50'
        }`}
      >
        {t(lang, 'filter_allColors')}
      </button>
      {used.map((c) => {
        const active = value === c.id
        return (
          <button
            key={c.id}
            onClick={() => onChange(active ? null : c.id)}
            title={lang === 'ar' ? c.ar : c.fr}
            aria-label={lang === 'ar' ? c.ar : c.fr}
            className={`relative shrink-0 w-7 h-7 rounded-full border transition-transform ${
              active ? 'ring-2 ring-offset-2 ring-charcoal scale-110' : 'border-charcoal/20'
            }`}
            style={{ backgroundColor: c.hex }}
          >
            {active && (
              <span
                className="absolute inset-0 rounded-full border-2"
                style={{ borderColor: c.hex === '#F7F4EE' || c.hex === '#E9E2D0' ? '#16140f' : 'transparent' }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
