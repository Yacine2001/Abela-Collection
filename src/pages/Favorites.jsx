import React from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { t } from '../i18n'
import ProductGrid from '../components/ProductGrid'

export default function Favorites() {
  const { state, setActiveProduct } = useStore()
  const lang = state.lang
  const favs = state.products.filter((p) => state.favorites.includes(p.id))

  return (
    <div className="pb-24 md:pb-12 max-w-7xl mx-auto px-4 mt-8 min-h-[60vh]">
      <h1 className="font-display text-3xl text-charcoal mb-6">{t(lang, 'fav_title')}</h1>
      {favs.length === 0 ? (
        <div className="text-center py-20">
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
