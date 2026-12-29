import React, { useEffect, useState } from 'react'
import { useStore } from '../store'
import { t, SOCIAL } from '../i18n'
import { IsolatedText, toast } from '../components/ui'

export default function AdminContent() {
  const { state, setAnnouncement } = useStore()
  const lang = state.lang
  const [fr, setFr] = useState(state.announcement.fr)
  const [ar, setAr] = useState(state.announcement.ar)
  const whatsappLink = SOCIAL.whatsappInternational || SOCIAL.whatsapp

  useEffect(() => {
    setFr(state.announcement.fr)
    setAr(state.announcement.ar)
  }, [state.announcement.fr, state.announcement.ar])

  const save = () => {
    setAnnouncement({ fr, ar })
    toast(t(lang, 'toast_saved'))
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <section>
        <h3 className="font-display text-2xl text-charcoal mb-1">{t(lang, 'admin_announcement')}</h3>
        <p className="text-sm text-muted mb-3 rtl:text-right"><IsolatedText>{t(lang, 'tagline')}</IsolatedText></p>
        <label className="text-xs text-muted block mb-1">{t(lang, 'admin_announcement_fr')}</label>
        <textarea value={fr} onChange={(e) => setFr(e.target.value)} rows={2} className="w-full px-3 py-2 rounded-md border border-sand bg-ivory text-sm mb-3" />
        <label className="text-xs text-muted block mb-1">{t(lang, 'admin_announcement_ar')}</label>
        <textarea value={ar} onChange={(e) => setAr(e.target.value)} rows={2} className="w-full px-3 py-2 rounded-md border border-sand bg-ivory text-sm mb-4" />
        <button onClick={save} className="bg-charcoal text-ivory text-sm px-6 py-3 rounded-full hover:bg-black">
          {t(lang, 'admin_save')}
        </button>
      </section>

      <section className="border-t border-sand pt-6">
        <h3 className="font-display text-xl text-charcoal mb-3">{t(lang, 'footer_contact')}</h3>
        <ul className="text-sm text-charcoal/80 space-y-1.5">
          <li>WhatsApp / {t(lang, 'footer_phone')} : <a className="underline ltr-num" dir="ltr" href={`https://wa.me/${whatsappLink}`} target="_blank" rel="noreferrer">{SOCIAL.whatsapp}</a></li>
          <li>Instagram : <a className="underline" href={SOCIAL.instagram} target="_blank" rel="noreferrer">@abela.collection</a></li>
          <li>Facebook : <a className="underline" href={SOCIAL.facebook} target="_blank" rel="noreferrer">abela.collection1003</a></li>
          <li><IsolatedText>{t(lang, 'footer_delivery')}</IsolatedText></li>
        </ul>
      </section>
    </div>
  )
}
