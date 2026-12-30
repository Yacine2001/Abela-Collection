import React, { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { colorOf, discountPct } from '../utils'
import { t } from '../i18n'
import { SmartImage, Price, IconHeart, IconPlus, toast } from './ui'

export default function ProductCard({ product, colorFilter, onOpen, onToggleFav, isFav }) {
  const { state, addToCart } = useStore()
  const lang = state.lang
  const trackRef = useRef(null)
  const [activeColor, setActiveColor] = useState(product.colors[0])

  // Global color filter auto-switches the preview to that colour. Keep the
  // selection valid when an owner edits a product's color variants.
  useEffect(() => {
    const next = colorFilter && product.colors.includes(colorFilter) ? colorFilter : product.colors[0]
    setActiveColor(next)
    const index = product.colors.indexOf(next)
    const track = trackRef.current
    if (track && index >= 0) track.scrollTo({ left: index * track.clientWidth, behavior: 'smooth' })
  }, [product.id, product.colors, colorFilter])

  const colors = product.colors
  const imageFor = (c) => {
    const im = product.images.find((i) => i.color === c)
    return im ? im.url : product.baseImage
  }
  const scrollToColor = (c) => {
    setActiveColor(c)
    const el = trackRef.current
    if (el) {
      const i = colors.indexOf(c)
      el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
    }
  }

  const onScroll = () => {
    const el = trackRef.current
    if (!el || !el.clientWidth) return
    const i = Math.round(el.scrollLeft / el.clientWidth)
    if (i >= 0 && i < colors.length) {
      const c = colors[i]
      if (c !== activeColor) setActiveColor(c)
    }
  }

  const sale = product.salePrice > 0 ? product.salePrice : 0
  const hasSale = sale > 0 && sale < product.originalPrice
  const pct = discountPct(product.originalPrice, sale)

  const quickAdd = (e) => {
    e.stopPropagation()
    if (!activeColor || !product.sizes.length || product.stock === 'out') return
    const size = product.sizes.includes('Taille Unique') ? 'Taille Unique' : product.sizes[0]
    addToCart(product.id, activeColor, size, 1)
    toast(t(lang, 'toast_added'))
  }

  return (
    <article
      onClick={() => onOpen(product.id)}
      className="group cursor-pointer flex flex-col bg-ivory"
    >
      {/* Image carousel */}
      <div className="relative overflow-hidden rounded-sm">
        {hasSale && (
          <span
            dir="ltr"
            style={{ unicodeBidi: 'isolate' }}
            className="absolute top-2.5 start-2.5 z-10 w-fit max-w-max inline-flex items-center justify-center whitespace-nowrap shrink-0 px-2.5 py-1 rounded-full bg-neutral-900 text-white text-[11px] font-medium tracking-wide leading-none shadow-sm"
          >
            -{pct}%
          </span>
        )}
        {product.isNew && !hasSale && (
          <span className="absolute top-2.5 start-2.5 z-10 bg-gold text-charcoal text-[11px] font-sans px-2 py-1 rounded-sm">
            {t(lang, 'card_new')}
          </span>
        )}
        {product.stock === 'out' && (
          <span className="absolute inset-0 z-10 bg-ivory/55 flex items-center justify-center">
            <span className="bg-charcoal text-ivory text-xs px-3 py-1 rounded-full">{t(lang, 'card_soldout')}</span>
          </span>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleFav(product.id)
          }}
          className="absolute top-2.5 end-2.5 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/85 backdrop-blur-sm shadow-sm text-charcoal hover:bg-white transition-colors"
          aria-label={t(lang, 'nav_favorites')}
          aria-pressed={isFav}
        >
          <IconHeart filled={isFav} className={`w-5 h-5 shrink-0 ${isFav ? 'text-[#5E1F2A]' : 'text-charcoal'}`} />
        </button>

        <div
          ref={trackRef}
          onScroll={onScroll}
          dir="ltr"
          className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory bg-cream"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {colors.map((c) => (
            <div key={c} className="w-full shrink-0 snap-center aspect-[3/4]">
              <SmartImage
                src={imageFor(c)}
                alt={lang === 'ar' ? product.nameAR : product.nameFR}
                className="w-full h-full object-cover img-zoom"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Color swatches */}
      <div className="flex items-center gap-1.5 mt-3">
        {colors.map((c) => (
          <button
            key={c}
            onClick={(e) => {
              e.stopPropagation()
              scrollToColor(c)
            }}
            title={lang === 'ar' ? colorOf(c).ar : colorOf(c).fr}
            aria-label={lang === 'ar' ? colorOf(c).ar : colorOf(c).fr}
            className={`w-4.5 h-4.5 rounded-full border transition-transform ${
              c === activeColor ? 'ring-1 ring-charcoal ring-offset-1 scale-110' : 'border-charcoal/15'
            }`}
            style={{ backgroundColor: colorOf(c).hex, width: 18, height: 18 }}
          />
        ))}
      </div>

      {/* Info */}
      <div className="mt-2 flex-1 flex flex-col">
        <h3 className="font-display text-lg leading-tight text-charcoal">{lang === 'ar' ? product.nameAR : product.nameFR}</h3>
        <div className="mt-1 text-sm text-charcoal">
          <Price value={sale > 0 ? sale : product.originalPrice} original={product.originalPrice} />
        </div>
        <button
          onClick={quickAdd}
          disabled={product.stock === 'out'}
          className="mt-3 w-full flex items-center justify-center gap-1.5 border border-charcoal text-charcoal text-xs font-sans py-2.5 rounded-full hover:bg-charcoal hover:text-ivory transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <IconPlus size={15} />
          {t(lang, 'card_add')}
        </button>
      </div>
    </article>
  )
}
