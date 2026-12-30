import React, { useEffect, useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { useStore } from '../store'
import { t } from '../i18n'
import HeroCarousel from '../components/HeroCarousel'
import AbelaAtelier from '../components/AbelaAtelier'
import CategoryChips from '../components/CategoryChips'
import ColorFilter from '../components/ColorFilter'
import ProductGrid from '../components/ProductGrid'
import { IconSearch } from '../components/ui'

export default function Storefront() {
  const { state, setActiveProduct } = useStore()
  const lang = state.lang
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const scrollTarget = location.state?.scrollTo
  const rawCategory = searchParams.get('category') || 'all'
  const category = rawCategory === 'cat_nouv' ? 'new' : rawCategory
  const [color, setColor] = useState(null)
  const [search, setSearch] = useState('')

  const selectCategory = (id) => {
    setSearchParams(id === 'all' ? {} : { category: id })
  }

  useEffect(() => {
    if (!scrollTarget) return undefined
    const timer = window.setTimeout(() => {
      document.getElementById(scrollTarget)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
    return () => window.clearTimeout(timer)
  }, [location.key, scrollTarget])

  const products = useMemo(() => {
    let list = state.products
    if (category === 'new') list = list.filter((p) => p.isNew)
    else if (category !== 'all') list = list.filter((p) => p.categoryId === category)
    if (color) list = list.filter((p) => p.colors.includes(color))
    const q = search.trim().toLowerCase()
    if (q) list = list.filter((p) => `${p.nameFR} ${p.nameAR}`.toLowerCase().includes(q))
    return list
  }, [state.products, category, color, search])

  return (
    <div className="pb-24 md:pb-12">
      <HeroCarousel />

      <div id="collection" className="max-w-7xl mx-auto px-4 mt-8 scroll-mt-24">
        <div className="flex flex-col gap-4">
          <CategoryChips selected={category} onSelect={selectCategory} />
          <ColorFilter value={color} onChange={setColor} />
          <div className="flex items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <IconSearch size={16} className="absolute ltr:left-3 rtl:right-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t(lang, 'search')}
                className="w-full pl-9 pr-3 py-2 rounded-full border border-sand bg-ivory text-sm focus:border-charcoal outline-none ltr:text-left rtl:text-right"
              />
            </div>
            <span className="hidden sm:flex items-center gap-1 text-xs text-muted whitespace-nowrap">
              <span dir="ltr" className="ltr-num">{products.length}</span> {t(lang, 'results')}
            </span>
          </div>
        </div>

        <div className="mt-8">
          <ProductGrid products={products} colorFilter={color} onOpen={setActiveProduct} />
        </div>
      </div>
      <AbelaAtelier />
    </div>
  )
}
