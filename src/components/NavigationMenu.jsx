import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Menu, X } from 'lucide-react'
import { useStore } from '../store'
import { SOCIAL, t } from '../i18n'
import { IconFacebook, IconInstagram, IconWhatsApp } from './ui'

const desktopLink =
  'rounded-full px-2.5 py-2 text-charcoal/75 hover:bg-cream hover:text-charcoal transition-colors whitespace-nowrap'
const drawerLink =
  'flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm text-charcoal hover:bg-cream transition-colors'

function categoryPath(id) {
  if (id === 'all') return '/'
  const filter = id === 'cat_nouv' ? 'new' : id
  return `/?category=${encodeURIComponent(filter)}`
}

function ContactLinks({ onNavigate, className = '' }) {
  const linkClass =
    'flex items-center gap-2 rounded-md px-3 py-2 text-xs text-charcoal/75 hover:bg-cream hover:text-charcoal transition-colors'
  const whatsappLink = SOCIAL.whatsappInternational || SOCIAL.whatsapp

  return (
    <div className={className}>
      <a
        href={`https://wa.me/${whatsappLink}`}
        target="_blank"
        rel="noreferrer"
        onClick={onNavigate}
        className={linkClass}
        aria-label={`WhatsApp ${SOCIAL.whatsapp}`}
      >
        <IconWhatsApp size={16} className="shrink-0" />
        <span dir="ltr" className="ltr-num">{SOCIAL.whatsapp}</span>
      </a>
      <a
        href={SOCIAL.instagram}
        target="_blank"
        rel="noreferrer"
        onClick={onNavigate}
        className={linkClass}
        aria-label="Instagram @abela.collection"
      >
        <IconInstagram size={16} className="shrink-0" />
        <span dir="ltr" className="ltr-num">@abela.collection</span>
      </a>
      <a
        href={SOCIAL.facebook}
        target="_blank"
        rel="noreferrer"
        onClick={onNavigate}
        className={linkClass}
        aria-label="Facebook"
      >
        <IconFacebook size={16} className="shrink-0" />
        <span>Facebook</span>
      </a>
    </div>
  )
}

export default function NavigationMenu() {
  const { state } = useStore()
  const lang = state.lang
  const isAr = lang === 'ar'
  const navigate = useNavigate()
  const location = useLocation()
  const desktopRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const cats = [...state.categories].sort((a, b) => (a.order || 0) - (b.order || 0))

  const closeMenus = () => {
    setOpen(false)
    setCategoriesOpen(false)
    setContactOpen(false)
  }

  const go = (to, scrollTo) => {
    closeMenus()
    navigate(to, scrollTo ? { state: { scrollTo } } : {})
  }

  const atelierPath = location.pathname === '/' ? `/${location.search}` : '/'
  const goToCatalogue = (event) => {
    event?.preventDefault()
    go('/', 'collection')
  }
  const goToAtelier = (event) => {
    event?.preventDefault()
    go(atelierPath, 'abela-atelier')
  }
  const selectCategory = (id) => go(categoryPath(id), 'collection')

  useEffect(() => {
    setOpen(false)
    setCategoriesOpen(false)
    setContactOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        setCategoriesOpen(false)
        setContactOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  useEffect(() => {
    if (!categoriesOpen && !contactOpen) return undefined
    const onPointerDown = (event) => {
      if (!desktopRef.current?.contains(event.target)) {
        setCategoriesOpen(false)
        setContactOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [categoriesOpen, contactOpen])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="lg:hidden inline-flex w-9 h-9 shrink-0 items-center justify-center rounded-full border border-sand text-charcoal hover:bg-cream transition-colors"
        aria-label={t(lang, 'nav_menu')}
        title={t(lang, 'nav_open_menu')}
        aria-expanded={open}
        aria-controls="site-menu-drawer"
      >
        <Menu size={20} strokeWidth={1.6} className="w-5 h-5 shrink-0" />
      </button>

      <nav
        ref={desktopRef}
        aria-label={t(lang, 'nav_sections')}
        className="hidden lg:flex items-center gap-0.5 text-[11px] xl:text-xs font-sans"
      >
        <Link to="/" onClick={goToCatalogue} className={desktopLink}>
          {t(lang, 'nav_boutique')}
        </Link>
        <Link to={atelierPath} onClick={goToAtelier} className={desktopLink}>
          {t(lang, 'nav_atelier')}
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setCategoriesOpen((value) => !value)
              setContactOpen(false)
            }}
            className={`${desktopLink} flex items-center gap-1`}
            aria-expanded={categoriesOpen}
            aria-haspopup="menu"
            aria-controls="desktop-category-menu"
          >
            {t(lang, 'nav_categories')}
            <ChevronDown size={13} className={`transition-transform ${categoriesOpen ? 'rotate-180' : ''}`} />
          </button>
          {categoriesOpen && (
            <div
              id="desktop-category-menu"
              role="menu"
              className="absolute z-50 mt-2 min-w-52 rounded-xl border border-sand bg-ivory p-1.5 shadow-soft ltr:left-0 rtl:right-0"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => selectCategory('all')}
                className="block w-full rounded-lg px-3 py-2 text-left rtl:text-right text-xs text-charcoal hover:bg-cream"
              >
                {t(lang, 'filter_all')}
              </button>
              {cats.map((category) => (
                <button
                  type="button"
                  role="menuitem"
                  key={category.id}
                  onClick={() => selectCategory(category.id)}
                  className="block w-full rounded-lg px-3 py-2 text-left rtl:text-right text-xs text-charcoal hover:bg-cream"
                >
                  {isAr ? category.ar : category.fr}
                </button>
              ))}
            </div>
          )}
        </div>

        <Link to="/favorites" onClick={closeMenus} className={desktopLink}>
          {t(lang, 'nav_favorites')}
        </Link>
        <Link to="/cart" onClick={closeMenus} className={desktopLink}>
          {t(lang, 'nav_cart')}
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setContactOpen((value) => !value)
              setCategoriesOpen(false)
            }}
            className={`${desktopLink} flex items-center gap-1`}
            aria-expanded={contactOpen}
            aria-haspopup="menu"
            aria-controls="desktop-contact-menu"
          >
            {t(lang, 'nav_contact')}
            <ChevronDown size={13} className={`transition-transform ${contactOpen ? 'rotate-180' : ''}`} />
          </button>
          {contactOpen && (
            <div
              id="desktop-contact-menu"
              className="absolute z-50 mt-2 min-w-56 rounded-xl border border-sand bg-ivory p-1.5 shadow-soft ltr:left-0 rtl:right-0"
            >
              <ContactLinks onNavigate={closeMenus} className="flex flex-col" />
            </div>
          )}
        </div>
      </nav>

      {typeof document !== 'undefined' && document.body
        ? createPortal(
            <div
              className={`navigation-drawer-layer lg:hidden ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
              data-open={open}
              aria-hidden={!open}
              inert={open ? undefined : 'true'}
            >
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={closeMenus}
                className={`fixed inset-0 z-[90] bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
                aria-label={t(lang, 'nav_close_menu')}
              />
              <aside
                id="site-menu-drawer"
                dir={isAr ? 'rtl' : 'ltr'}
                role="dialog"
                aria-modal="true"
                aria-label={t(lang, 'nav_menu')}
                className={`fixed top-0 bottom-0 z-[100] w-[82vw] max-w-[320px] h-[100dvh] bg-white shadow-2xl flex flex-col ${isAr ? 'right-0' : 'left-0'} transition-transform duration-300 ease-out ${
                  open ? 'translate-x-0' : isAr ? 'translate-x-full' : '-translate-x-full'
                }`}
              >
                <div className="flex shrink-0 items-center justify-between gap-4 border-b border-sand bg-white px-5 py-4">
                  <img src="/Brand%20Logo.png" alt="ABELA Collection" className="h-12 w-auto object-contain" />
                  <button
                    type="button"
                    onClick={closeMenus}
                    className="inline-flex w-9 h-9 shrink-0 items-center justify-center rounded-full border border-sand text-charcoal hover:bg-cream transition-colors"
                    aria-label={t(lang, 'nav_close_menu')}
                  >
                    <X size={20} strokeWidth={1.6} className="w-5 h-5 shrink-0" />
                  </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 space-y-6 pb-24">
                  <section aria-labelledby="drawer-sections-title">
                    <h2 id="drawer-sections-title" className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                      {t(lang, 'nav_sections')}
                    </h2>
                    <div className="mt-3 space-y-1">
                      <Link to="/" onClick={goToCatalogue} className={drawerLink}>
                        {t(lang, 'nav_boutique')}
                      </Link>
                      <Link to={atelierPath} onClick={goToAtelier} className={drawerLink}>
                        {t(lang, 'nav_atelier')}
                      </Link>
                      <Link to="/favorites" onClick={closeMenus} className={drawerLink}>
                        {t(lang, 'nav_favorites')}
                      </Link>
                      <Link to="/cart" onClick={closeMenus} className={drawerLink}>
                        {t(lang, 'nav_cart')}
                      </Link>
                      <div className="px-3 py-2.5">
                        <p className="text-sm font-medium text-charcoal">{t(lang, 'nav_contact')}</p>
                        <ContactLinks onNavigate={closeMenus} className="mt-1 flex flex-col gap-1" />
                      </div>
                    </div>
                  </section>

                  <section className="border-t border-sand pt-5" aria-labelledby="drawer-categories-title">
                    <h2 id="drawer-categories-title" className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                      {t(lang, 'nav_categories')}
                    </h2>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => selectCategory('all')}
                        className="rounded-full border border-sand px-3 py-2 text-xs text-charcoal hover:border-charcoal hover:bg-cream transition-colors"
                      >
                        {t(lang, 'filter_all')}
                      </button>
                      {cats.map((category) => (
                        <button
                          type="button"
                          key={category.id}
                          onClick={() => selectCategory(category.id)}
                          className="rounded-full border border-sand px-3 py-2 text-xs text-charcoal hover:border-charcoal hover:bg-cream transition-colors"
                        >
                          {isAr ? category.ar : category.fr}
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
              </aside>
            </div>,
            document.body
          )
        : null}
    </>
  )
}
