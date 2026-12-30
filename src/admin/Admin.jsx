import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { t } from '../i18n'
import { IconArrowLeft, IconGlobe, Logo, toast } from '../components/ui'
import AdminDashboard from './AdminDashboard'
import AdminCatalogue from './AdminCatalogue'
import AdminBanners from './AdminBanners'
import AdminContent from './AdminContent'

export default function Admin() {
  const { state, toggleLang, resetDemo } = useStore()
  const lang = state.lang
  const [tab, setTab] = useState('dashboard')

  const tabs = [
    ['dashboard', t(lang, 'admin_dashboard')],
    ['catalogue', t(lang, 'admin_catalogue')],
    ['banners', t(lang, 'admin_banners')],
    ['content', t(lang, 'admin_content')],
  ]

  return (
    <div className="min-h-screen bg-ivory">
      <div className="sticky top-0 z-40 bg-charcoal text-ivory">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-2 sm:gap-3">
          <Link to="/" aria-label={t(lang, 'admin_back_store')} className="flex items-center gap-1.5 text-sm hover:text-gold shrink-0">
            <IconArrowLeft size={18} className="rtl:-scale-x-100" /> <span className="hidden sm:inline">{t(lang, 'admin_back_store')}</span>
          </Link>
          <Link to="/" aria-label="ABELA Collection" className="flex items-center gap-2 shrink-0">
            <Logo imageClassName="h-10 md:h-12 w-auto object-contain" className="rounded-full bg-white" />
            <span className="font-display text-lg hidden lg:block">{t(lang, 'admin_title')}</span>
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleLang}
              className="text-xs border border-ivory/30 rounded-full px-3 py-1.5 flex items-center gap-1 hover:bg-ivory hover:text-charcoal transition-colors"
            >
              <IconGlobe size={14} /> {lang === 'fr' ? 'العربية' : 'Français'}
            </button>
            <button
              onClick={() => {
                if (window.confirm(t(lang, 'admin_confirm_reset'))) {
                  resetDemo()
                  toast(t(lang, 'toast_deleted'))
                }
              }}
              className="text-xs border border-ivory/30 rounded-full px-3 py-1.5 hover:bg-ivory hover:text-charcoal transition-colors"
            >
              {t(lang, 'admin_reset')}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-5">
        <div className="flex gap-1 overflow-x-auto no-scrollbar border-b border-sand mb-6">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-2.5 text-sm font-sans whitespace-nowrap border-b-2 -mb-px transition-colors ${
                tab === id ? 'border-charcoal text-charcoal' : 'border-transparent text-muted hover:text-charcoal'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'dashboard' && <AdminDashboard />}
        {tab === 'catalogue' && <AdminCatalogue />}
        {tab === 'banners' && <AdminBanners />}
        {tab === 'content' && <AdminContent />}
      </div>
    </div>
  )
}
