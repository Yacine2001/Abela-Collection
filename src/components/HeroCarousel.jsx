import React, { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { useNavigate } from 'react-router-dom'
import { SmartImage, IconChevronLeft, IconChevronRight, IsolatedText } from './ui'

export default function HeroCarousel() {
  const { state } = useStore()
  const lang = state.lang
  const banners = [...state.banners].sort((a, b) => a.order - b.order)
  const [idx, setIdx] = useState(0)
  const idxRef = useRef(0)
  const count = banners.length
  const trackRef = useRef(null)
  const navigate = useNavigate()

  const normalize = (n) => (count ? ((n % count) + count) % count : 0)
  const scrollTo = (n) => {
    const el = trackRef.current
    if (!el || !count) return
    el.scrollTo({ left: normalize(n) * el.clientWidth, behavior: 'smooth' })
  }
  const go = (n) => {
    const next = normalize(n)
    idxRef.current = next
    setIdx(next)
    scrollTo(next)
  }

  const goCategory = (link = '#/') => {
    if (/^https?:\/\//.test(link)) {
      window.open(link, '_blank', 'noopener,noreferrer')
      return
    }
    if (link === '#/favorites' || link === '#/cart' || link === '#/admin') {
      navigate(link.slice(1))
      return
    }
    let id = 'all'
    if (link === '#new' || link === '#/?category=new' || link === '#cat_nouv') id = 'new'
    else if (link.startsWith('#cat_')) id = link.slice(1)
    else if (link.includes('category=')) {
      id = new URLSearchParams(link.split('?')[1] || '').get('category') || 'all'
    }
    navigate(id === 'all' ? '/' : `/?category=${encodeURIComponent(id)}`)
  }

  useEffect(() => {
    if (count <= 1) return
    const id = setInterval(() => go(idxRef.current + 1), 5500)
    return () => clearInterval(id)
  }, [count])

  useEffect(() => {
    if (idx >= count) {
      idxRef.current = 0
      setIdx(0)
      scrollTo(0)
    }
  }, [count, idx])

  if (count === 0) return null

  const onScroll = () => {
    const el = trackRef.current
    if (!el || !el.clientWidth) return
    const i = Math.round(el.scrollLeft / el.clientWidth)
    if (i >= 0 && i < count && i !== idxRef.current) {
      idxRef.current = i
      setIdx(i)
    }
  }

  return (
    <section className="relative">
      <div
        ref={trackRef}
        onScroll={onScroll}
        dir="ltr"
        className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {banners.map((b) => (
          <div key={b.id} className="relative w-full shrink-0 snap-center overflow-hidden aspect-[4/5] md:aspect-[16/7] md:h-[520px]">
            <SmartImage
              src={b.image}
              mobileSrc={b.mobileImage}
              alt={lang === 'ar' ? b.titleAR : b.titleFR}
              className="absolute inset-0 w-full h-full object-cover object-top md:object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
            <div className="absolute inset-0 flex items-end overflow-hidden md:justify-end">
              <div
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                className="px-4 pb-12 md:px-12 md:pb-20 max-w-full md:max-w-xl text-ivory text-left rtl:text-right md:text-right"
              >
                <h2 className="font-display text-2xl md:text-5xl font-semibold leading-tight mb-1.5 md:mb-2">
                  <IsolatedText>{lang === 'ar' ? b.titleAR : b.titleFR}</IsolatedText>
                </h2>
                <p className="text-xs md:text-base text-ivory/85 mb-3 md:mb-5">
                  <IsolatedText>{lang === 'ar' ? b.subAR : b.subFR}</IsolatedText>
                </p>
                <a
                  href={b.link || '#/'}
                  onClick={(e) => {
                    e.preventDefault()
                    goCategory(b.link)
                  }}
                  className="inline-block bg-ivory text-charcoal font-sans text-xs md:text-sm tracking-wide px-4 py-2.5 md:px-6 md:py-3 rounded-full hover:bg-white transition-colors"
                >
                  <IsolatedText>{lang === 'ar' ? b.ctaAR : b.ctaFR}</IsolatedText>
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <button
            onClick={() => go(idxRef.current - 1)}
            className="hidden md:flex absolute ltr:left-3 rtl:right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-ivory/80 backdrop-blur items-center justify-center text-charcoal hover:bg-ivory"
            aria-label="Previous"
          >
            <IconChevronLeft size={20} className="rtl:-scale-x-100" />
          </button>
          <button
            onClick={() => go(idxRef.current + 1)}
            className="hidden md:flex absolute ltr:right-3 rtl:left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-ivory/80 backdrop-blur items-center justify-center text-charcoal hover:bg-ivory"
            aria-label="Next"
          >
            <IconChevronRight size={20} className="rtl:-scale-x-100" />
          </button>
          <div className="absolute bottom-3 md:bottom-5 inset-x-0 flex justify-center gap-1.5 md:gap-2" dir="ltr">
            {banners.map((b, i) => (
              <button
                key={b.id}
                onClick={() => go(i)}
                className={`h-1 md:h-1.5 rounded-full transition-all ${i === idx ? 'w-5 md:w-7 bg-ivory' : 'w-2 md:w-2.5 bg-ivory/50'}`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
