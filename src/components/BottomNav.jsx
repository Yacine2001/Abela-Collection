import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useStore } from '../store'
import { t } from '../i18n'
import { IconStore, IconHeart, IconCart } from './ui'

export default function BottomNav() {
  const { state } = useStore()
  const loc = useLocation()
  if (loc.pathname.startsWith('/admin')) return null

  const favCount = state.favorites.length
  const cartCount = state.cart.reduce((s, c) => s + c.qty, 0)

  const item = (to, Icon, labelKey, count) => (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `relative flex flex-1 flex-col items-center justify-center gap-1 py-2 transition-colors ${
          isActive ? 'text-charcoal' : 'text-charcoal/55'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span className="relative">
            <Icon
              size={23}
              filled={Icon === IconHeart && favCount > 0}
              className={Icon === IconHeart ? `w-5 h-5 shrink-0 ${favCount > 0 ? 'text-[#5E1F2A]' : 'text-charcoal'}` : undefined}
            />
            {count > 0 && (
              <span dir="ltr" className="absolute -top-1.5 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-charcoal text-ivory text-[10px] font-semibold flex items-center justify-center ltr-num">
                {count}
              </span>
            )}
          </span>
          <span className={`text-[10px] font-sans ${isActive ? 'font-medium' : ''}`}>{t(state.lang, labelKey)}</span>
          {isActive && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-gold" />}
        </>
      )}
    </NavLink>
  )

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 glass border-t border-sand shadow-nav pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-stretch px-2">
        {item('/', IconStore, 'nav_boutique', 0)}
        {item('/favorites', IconHeart, 'nav_favorites', favCount)}
        {item('/cart', IconCart, 'nav_cart', cartCount)}
      </div>
    </nav>
  )
}
