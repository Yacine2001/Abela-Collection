import React from 'react'
import { useStore } from '../store'
import { SOCIAL } from '../i18n'
import { IconCheck, IconEdit, IconGlobe, IsolatedText, SmartImage } from './ui'

export default function AbelaAtelier() {
  const { state } = useStore()
  const lang = state.lang
  const isAr = lang === 'ar'
  const atelier = state.atelier
  const heading = isAr ? atelier.headingAR : atelier.headingFR
  const story = isAr ? atelier.storyAR : atelier.storyFR
  const highlights = isAr
    ? ['تصميم جزائري', 'خياطة متقنة', 'توصيل 58 ولاية 🇩🇿 وأوروبا 🇪🇺']
    : ['Création algérienne', 'Confection soignée', 'Livraison 58 wilayas 🇩🇿 & Europe 🇪🇺']
  const highlightIcons = [IconEdit, IconCheck, IconGlobe]

  const scrollToCollection = () => {
    const collection = document.getElementById('collection')
    collection?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="abela-atelier" aria-labelledby="abela-atelier-title" className="mt-16 border-t border-sand bg-cream/35 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 py-10 md:py-16">
        <div dir={isAr ? 'rtl' : 'ltr'} className="grid gap-8 md:grid-cols-2 md:items-center">
          <div className="aspect-[4/5] w-full overflow-hidden rounded-sm bg-ivory">
            <SmartImage
              src={atelier.image}
              alt={isAr ? 'أتيليه أبيلا — أسماء أبيلا' : 'Abela Atelier — Abela Asma'}
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="text-left rtl:text-right">
            <p className="text-xs font-sans tracking-[0.22em] text-gold uppercase">
              {isAr ? 'أتيليه أبيلا' : "L'ATELIER"}
            </p>
            <h2 id="abela-atelier-title" className="font-display text-3xl md:text-4xl leading-tight text-charcoal mt-2">
              <IsolatedText>{heading}</IsolatedText>
            </h2>
            <p className="mt-4 text-sm leading-7 text-charcoal/75 max-w-xl">
              <IsolatedText>{story}</IsolatedText>
            </p>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3">
              {highlights.map((item, index) => {
                const Icon = highlightIcons[index]
                return (
                  <span key={item} className="flex items-center gap-2 text-xs text-charcoal/75">
                    <Icon size={15} className="shrink-0 text-gold" />
                    <IsolatedText>{item}</IsolatedText>
                  </span>
                )
              })}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={scrollToCollection}
                className="bg-charcoal text-ivory text-sm font-sans px-6 py-3 rounded-full hover:bg-black transition-colors"
              >
                {isAr ? 'اكتشفي التشكيلة' : 'Découvrir nos créations'}
              </button>
              <a
                href={SOCIAL.instagram}
                target="_blank"
                rel="noreferrer"
                dir="ltr"
                className="text-xs text-muted underline underline-offset-4 hover:text-charcoal"
              >
                @abela.collection
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
