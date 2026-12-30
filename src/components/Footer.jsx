import React from 'react'
import { useStore } from '../store'
import { useNavigate } from 'react-router-dom'
import { t, SOCIAL } from '../i18n'
import { Logo, IconInstagram, IconFacebook, IconWhatsApp, IsolatedText } from './ui'

export default function Footer() {
  const { state } = useStore()
  const lang = state.lang
  const navigate = useNavigate()
  const goCat = (id) => navigate(id === 'all' ? '/' : `/?category=${encodeURIComponent(id)}`)
  const cats = [...state.categories].sort((a, b) => a.order - b.order)
  const whatsappLink = SOCIAL.whatsappInternational || SOCIAL.whatsapp

  return (
    <footer className="bg-charcoal text-ivory mt-16 pb-24 md:pb-0">
      <div className="max-w-7xl mx-auto px-6 py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo imageClassName="h-20 md:h-24" className="shrink-0 rounded-full bg-white" />
          <p className="mt-4 text-sm text-ivory/70 leading-relaxed max-w-xs rtl:text-right">
            <IsolatedText>{t(lang, 'tagline')}</IsolatedText>
          </p>
          <p className="mt-3 text-xs text-gold tracking-wide">{t(lang, 'founder')}</p>
        </div>

        <div>
          <h4 className="font-display text-lg mb-4">{t(lang, 'footer_about')}</h4>
          <ul className="space-y-2 text-sm text-ivory/70">
            {cats.map((c) => (
              <li key={c.id}>
                <button onClick={() => goCat(c.id === 'cat_nouv' ? 'new' : c.id)} className="hover:text-ivory transition-colors">
                  {lang === 'ar' ? c.ar : c.fr}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg mb-4">{t(lang, 'footer_policies')}</h4>
          <ul className="space-y-2 text-sm text-ivory/70">
            <li><IsolatedText>🚚 {t(lang, 'footer_delivery')}</IsolatedText></li>
            <li><IsolatedText>🔄 {t(lang, 'footer_return')}</IsolatedText></li>
            <li>
              📞 {t(lang, 'footer_phone')} : <span dir="ltr" className="ltr-num">{SOCIAL.whatsapp}</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg mb-4">{t(lang, 'footer_follow')}</h4>
          <div className="flex gap-3">
            <a href={SOCIAL.instagram} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full border border-ivory/30 flex items-center justify-center hover:bg-ivory hover:text-charcoal transition-colors" aria-label="Instagram">
              <IconInstagram size={18} />
            </a>
            <a href={SOCIAL.facebook} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full border border-ivory/30 flex items-center justify-center hover:bg-ivory hover:text-charcoal transition-colors" aria-label="Facebook">
              <IconFacebook size={18} />
            </a>
            <a href={`https://wa.me/${whatsappLink}`} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full border border-ivory/30 flex items-center justify-center hover:bg-ivory hover:text-charcoal transition-colors" aria-label="WhatsApp">
              <IconWhatsApp size={18} />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-ivory/10 py-5 text-center text-xs text-ivory/50">
        <IsolatedText>© {new Date().getFullYear()} ABELA Collection · {t(lang, 'footer_rights')}</IsolatedText>
      </div>
    </footer>
  )
}
