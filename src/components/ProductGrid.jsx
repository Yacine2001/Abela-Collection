import React from 'react'
import { useStore } from '../store'
import ProductCard from './ProductCard'

export default function ProductGrid({ products, colorFilter, onOpen }) {
  const { state, toggleFavorite } = useStore()
  const lang = state.lang

  if (!products.length) {
    return (
      <div className="text-center py-20 text-muted font-sans">
        {lang === 'ar' ? 'لا توجد منتجات.' : 'Aucun produit trouvé.'}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
      {products.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          colorFilter={colorFilter}
          onOpen={onOpen}
          onToggleFav={toggleFavorite}
          isFav={state.favorites.includes(p.id)}
        />
      ))}
    </div>
  )
}
