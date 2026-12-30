import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../store'
import { t } from '../i18n'
import { Logo, IconGlobe, IconHeart, IconCart, IconAdmin } from './ui'
import NavigationMenu from './NavigationMenu'

export default function Header() {
  const { state, toggleLang } = useStore()
  const lang = state.lang
  const favCount = state.favorites.length
  const cartCount = state.cart.reduce((s, c) => s + c.qty, 0)
  const loc = useLocation()
  const inAdmin = loc.pathname.startsWith('/admin')

  return (
    <header className="sticky top-0 z-40 bg-ivory/90 backdrop-blur border-b border-sand/70">
      <div className="flex items-center justify-between px-4 h-14 max-w-7xl mx-auto">
        <Link to="/" aria-label="Abela Collection" className="flex items-center shrink-0">
          <Logo className="mix-blend-multiply" />
        </Link>

        <div className="flex min-w-0 flex-1 items-center justify-end px-2 lg:justify-center">
          <NavigationMenu />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Language switch */}
          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 text-xs font-sans px-2.5 py-1.5 rounded-full border border-sand hover:border-charcoal transition-colors"
            aria-label="Changer de langue"
          >
            <IconGlobe size={15} />
            <span className="hidden sm:inline">{lang === 'fr' ? t(lang, 'switch_to_ar') : t(lang, 'switch_to_fr')}</span>
            <span className="sm:hidden font-medium" dir="ltr">{lang === 'fr' ? 'AR' : 'FR'}</span>
          </button>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-1 lg:hidden">
            <Link
              to="/favorites"
              className="relative p-2 rounded-full hover:bg-cream transition-colors"
              aria-label={t(lang, 'nav_favorites')}
            >
              <IconHeart filled={favCount > 0} className={`w-5 h-5 shrink-0 ${favCount > 0 ? 'text-[#5E1F2A]' : 'text-charcoal'}`} />
              {favCount > 0 && <Badge n={favCount} />}
            </Link>
            <Link
              to="/cart"
              className="relative p-2 rounded-full hover:bg-cream transition-colors"
              aria-label={t(lang, 'nav_cart')}
            >
              <IconCart size={21} />
              {cartCount > 0 && <Badge n={cartCount} />}
            </Link>
          </div>

          {/* Admin toggle */}
          <Link
            to={inAdmin ? '/' : '/admin'}
            className="flex items-center gap-1 text-xs font-sans px-2.5 py-1.5 rounded-full border border-sand hover:border-charcoal transition-colors"
            aria-label={t(lang, 'nav_admin')}
          >
            <IconAdmin size={16} />
            <span className="hidden lg:inline">{t(lang, 'nav_admin')}</span>
          </Link>
        </div>
      </div>
    </header>
  )
}

function Badge({ n }) {
  return (
    <span dir="ltr" className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-charcoal text-ivory text-[10px] font-semibold flex items-center justify-center ltr-num">
      {n}
    </span>
  )
}
