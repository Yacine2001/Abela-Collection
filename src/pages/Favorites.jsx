import React from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { t } from '../i18n'
import ProductGrid from '../components/ProductGrid'
import { IconHeart } from '../components/ui'

export default function Favorites() {
  const { state, setActiveProduct } = useStore()
  const lang = state.lang
  const favs = state.products.filter((p) => state.favorites.includes(p.id))

  return (
    <div className="pb-24 md:pb-12 max-w-7xl mx-auto px-4 mt-8 min-h-[60vh]">
      <div className="flex items-center gap-3 mb-6">
        <IconHeart filled={favs.length > 0} className={`w-5 h-5 shrink-0 ${favs.length > 0 ? 'text-[#5E1F2A]' : 'text-charcoal'}`} />
        <h1 className="font-display text-3xl text-charcoal">{t(lang, 'fav_title')}</h1>
      </div>
      {favs.length === 0 ? (
        <div className="text-center py-20">
          <IconHeart filled={false} className="w-5 h-5 shrink-0 text-charcoal mx-auto mb-4" />
          <p className="text-muted mb-6">{t(lang, 'fav_empty')}</p>
          <Link to="/" className="inline-block bg-charcoal text-ivory text-sm font-sans px-6 py-3 rounded-full hover:bg-black transition-colors">
            {t(lang, 'fav_continue')}
          </Link>
        </div>
      ) : (
        <ProductGrid products={favs} colorFilter={null} onOpen={setActiveProduct} />
      )}
    </div>
  )
}
