import React, { useState } from 'react'
import { useStore } from '../store'
import { t } from '../i18n'
import { Modal, SmartImage, IconPlus, IconTrash, IconUp, IconDown, IconClose, toast } from '../components/ui'
import { imageFileToDataUrl } from './imageUpload'

const IMG_PRESETS = [
  '/images/hero-desktop-1.jpg', '/images/hero-desktop-2.jpg', '/images/hero-desktop-3.jpg',
  '/images/hero1.jpg', '/images/hero2.jpg', '/images/hero3.jpg',
  '/images/catalog/p1-ivoire.jpg', '/images/catalog/p2-vert.jpg',
  '/images/catalog/p3-noir.jpg', '/images/catalog/p4-bleu.jpg',
  '/images/catalog/p5-beige.jpg', '/images/catalog/p6-champagne.jpg',
  '/images/catalog/p7-bordeaux.jpg', '/images/catalog/p8-rose.jpg',
  '/images/catalog/p9-navy.jpg', '/images/catalog/p10-blanc.jpg',
]
const MOBILE_IMG_PRESETS = [
  '/images/hero-mobile-1.jpg', '/images/hero-mobile-2.jpg', '/images/hero-mobile-3.jpg',
  ...IMG_PRESETS,
]

export default function AdminBanners() {
  const { state, addBanner, updateBanner, deleteBanner, reorderBanner } = useStore()
  const lang = state.lang
  const [editing, setEditing] = useState(null)

  const banners = [...state.banners].sort((a, b) => a.order - b.order)

  const blank = () => ({
    image: IMG_PRESETS[0],
    mobileImage: MOBILE_IMG_PRESETS[0],
    titleFR: '', titleAR: '', subFR: '', subAR: '', ctaFR: 'Découvrir', ctaAR: 'اكتشف', link: '#/',
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl text-charcoal">{t(lang, 'admin_banners')}</h3>
        <button onClick={() => setEditing(blank())} className="flex items-center gap-1.5 bg-charcoal text-ivory text-sm px-4 py-2 rounded-full hover:bg-black">
          <IconPlus size={16} /> {t(lang, 'admin_new_banner')}
        </button>
      </div>

      {banners.map((b) => (
        <div key={b.id} className="bg-ivory border border-sand rounded-xl p-3 flex gap-3 items-center">
          <div className="w-24 h-16 rounded-sm overflow-hidden bg-cream shrink-0">
            <SmartImage src={b.image} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-lg leading-tight truncate">{lang === 'ar' ? b.titleAR : b.titleFR}</p>
            <p className="text-xs text-muted truncate">{b.link}</p>
          </div>
          <div className="flex flex-col gap-1">
            <button onClick={() => reorderBanner(b.id, -1)} className="text-muted hover:text-charcoal" aria-label={t(lang, 'admin_up')}>
              <IconUp size={16} />
            </button>
            <button onClick={() => reorderBanner(b.id, 1)} className="text-muted hover:text-charcoal" aria-label={t(lang, 'admin_down')}>
              <IconDown size={16} />
            </button>
          </div>
          <button onClick={() => setEditing(b)} className="text-sm px-2 text-charcoal hover:underline">
            {t(lang, 'admin_edit')}
          </button>
          <button
            onClick={() => {
              if (window.confirm(t(lang, 'admin_confirm_delete'))) deleteBanner(b.id)
            }}
            className="text-muted hover:text-red-600"
            aria-label={t(lang, 'admin_delete')}
          >
            <IconTrash size={16} />
          </button>
        </div>
      ))}

      {editing && (
        <BannerForm
          banner={editing.id ? editing : null}
          lang={lang}
          onClose={() => setEditing(null)}
          onSave={(data) => {
            if (editing.id) updateBanner(editing.id, data)
            else addBanner(data)
            setEditing(null)
            toast(t(lang, 'toast_saved'))
          }}
        />
      )}
    </div>
  )
}

function BannerImageField({ id, label, value, presets, placeholder, uploading, onChange, onUpload, uploadLabel }) {
  return (
    <div>
      <label className="text-xs text-muted block">{label}</label>
      <input list={id} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} dir="ltr" className="w-full px-3 py-2 rounded-md border border-sand bg-ivory text-sm ltr-num" />
      <label className="inline-block mt-2 text-xs px-3 py-2 rounded-full border border-sand text-charcoal cursor-pointer hover:border-charcoal">
        <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => { onUpload(e.target.files?.[0]); e.target.value = '' }} />
        {uploading ? '…' : uploadLabel}
      </label>
      <datalist id={id}>
        {presets.map((p) => <option key={p} value={p} />)}
      </datalist>
    </div>
  )
}

function BannerForm({ banner, lang, onClose, onSave }) {
  const [uploading, setUploading] = useState(null)
  const [form, setForm] = useState(() => banner
    ? { ...banner, mobileImage: banner.mobileImage || banner.image }
    : {
        image: IMG_PRESETS[0],
        mobileImage: MOBILE_IMG_PRESETS[0],
        titleFR: '', titleAR: '', subFR: '', subAR: '', ctaFR: 'Découvrir', ctaAR: 'اكتشف', link: '#/',
      })
  const set = (p) => setForm((f) => ({ ...f, ...p }))
  const upload = async (field, file) => {
    if (!file) return
    setUploading(field)
    try {
      set({ [field]: await imageFileToDataUrl(file) })
    } catch (error) {
      toast(t(lang, 'required'))
    } finally {
      setUploading(null)
    }
  }
  const save = () => {
    if (!form.titleFR.trim()) return toast(t(lang, 'required'))
    onSave({ ...form, mobileImage: form.mobileImage || form.image })
  }
  return (
    <Modal open onClose={onClose} className="sm:max-w-xl w-full rounded-xl">
      <div className="sticky top-0 bg-ivory border-b border-sand px-5 py-3 flex items-center justify-between">
        <h3 className="font-display text-xl text-charcoal">{banner ? t(lang, 'admin_edit') : t(lang, 'admin_banners')}</h3>
        <button onClick={onClose} aria-label="Close">
          <IconClose size={22} />
        </button>
      </div>
      <div className="p-5 space-y-3">
        <BannerImageField
          id="banner-imgs"
          label="Desktop (16:7)"
          placeholder={t(lang, 'admin_image_url')}
          value={form.image}
          presets={IMG_PRESETS}
          uploading={uploading === 'image'}
          onChange={(value) => set({ image: value })}
          onUpload={(file) => upload('image', file)}
          uploadLabel={t(lang, 'admin_upload_image')}
        />
        <BannerImageField
          id="banner-mobile-imgs"
          label="Mobile (4:5)"
          placeholder={t(lang, 'admin_image_url')}
          value={form.mobileImage}
          presets={MOBILE_IMG_PRESETS}
          uploading={uploading === 'mobileImage'}
          onChange={(value) => set({ mobileImage: value })}
          onUpload={(file) => upload('mobileImage', file)}
          uploadLabel={t(lang, 'admin_upload_image')}
        />
        <div className="grid sm:grid-cols-2 gap-3">
          <input value={form.titleFR} onChange={(e) => set({ titleFR: e.target.value })} placeholder={`${t(lang, 'admin_banner_title')} (FR)`} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm" />
          <input value={form.titleAR} onChange={(e) => set({ titleAR: e.target.value })} placeholder={`${t(lang, 'admin_banner_title')} (AR)`} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm" />
          <input value={form.subFR} onChange={(e) => set({ subFR: e.target.value })} placeholder={`${t(lang, 'admin_banner_sub')} (FR)`} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm" />
          <input value={form.subAR} onChange={(e) => set({ subAR: e.target.value })} placeholder={`${t(lang, 'admin_banner_sub')} (AR)`} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm" />
          <input value={form.ctaFR} onChange={(e) => set({ ctaFR: e.target.value })} placeholder={`${t(lang, 'admin_banner_cta')} (FR)`} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm" />
          <input value={form.ctaAR} onChange={(e) => set({ ctaAR: e.target.value })} placeholder={`${t(lang, 'admin_banner_cta')} (AR)`} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm" />
        </div>
        <input value={form.link} onChange={(e) => set({ link: e.target.value })} placeholder={t(lang, 'admin_banner_link')} dir="ltr" className="w-full px-3 py-2 rounded-md border border-sand bg-ivory text-sm ltr-num" />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-muted mb-1">Desktop</p>
            <div className="w-full h-32 rounded-md overflow-hidden bg-cream">
              <SmartImage src={form.image} alt="" className="w-full h-full object-cover" />
            </div>
          </div>
          <div>
            <p className="text-xs text-muted mb-1">Mobile</p>
            <div className="w-full h-32 rounded-md overflow-hidden bg-cream">
              <SmartImage src={form.mobileImage || form.image} alt="" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </div>
      <div className="sticky bottom-0 bg-ivory border-t border-sand p-4 flex gap-2">
        <button onClick={save} className="flex-1 bg-charcoal text-ivory text-sm py-3 rounded-full hover:bg-black">
          {t(lang, 'admin_save')}
        </button>
        <button onClick={onClose} className="px-5 py-3 rounded-full border border-sand text-sm">
          {t(lang, 'admin_cancel')}
        </button>
      </div>
    </Modal>
  )
}
