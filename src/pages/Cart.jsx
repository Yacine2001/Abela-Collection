import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { t, WILAYAS, SOCIAL } from '../i18n'
import { colorOf, formatDA } from '../utils'
import { SmartImage, IconClose, IconPlus, IconMinus, IconWhatsApp, toast } from '../components/ui'

export default function Cart() {
  const { state, updateCartQty, removeFromCart, clearCart, addOrder } = useStore()
  const lang = state.lang
  const [form, setForm] = useState({ name: '', phone: '', wilayaIndex: 15, commune: '', deliveryType: 'Domicile', open: false })
  const whatsappLink = SOCIAL.whatsappInternational || SOCIAL.whatsapp

  const lines = state.cart
    .map((c) => {
      const p = state.products.find((x) => x.id === c.productId)
      return p ? { ...c, product: p } : null
    })
    .filter(Boolean)

  const subtotal = lines.reduce((s, l) => {
    const price = l.product.salePrice > 0 ? l.product.salePrice : l.product.originalPrice
    return s + price * l.qty
  }, 0)

  const checkout = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.commune.trim()) {
      toast(t(lang, 'required'))
      return
    }
    const w = WILAYAS[form.wilayaIndex]
    const items = lines.map((l) => {
      const price = l.product.salePrice > 0 ? l.product.salePrice : l.product.originalPrice
      return {
        productId: l.product.id,
        name: l.product.nameFR,
        nameAR: l.product.nameAR,
        color: l.color,
        size: l.size,
        qty: l.qty,
        price,
      }
    })
    addOrder({
      customer: form.name,
      phone: form.phone,
      wilaya: w.fr,
      wilayaAR: w.ar,
      commune: form.commune,
      deliveryType: form.deliveryType,
      items,
      total: subtotal,
    })
    clearCart()
    toast(t(lang, 'toast_order_sent'))
  }

  if (lines.length === 0) {
    return (
      <div className="pb-24 md:pb-12 max-w-3xl mx-auto px-4 mt-8 min-h-[60vh]">
        <h1 className="font-display text-3xl text-charcoal mb-6">{t(lang, 'cart_title')}</h1>
        <div className="text-center py-20">
          <p className="text-muted mb-6">{t(lang, 'cart_empty')}</p>
          <Link to="/" className="inline-block bg-charcoal text-ivory text-sm font-sans px-6 py-3 rounded-full hover:bg-black transition-colors">
            {t(lang, 'cart_continue')}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="pb-24 md:pb-12 max-w-3xl mx-auto px-4 mt-8 min-h-[60vh]">
      <h1 className="font-display text-3xl text-charcoal mb-6">{t(lang, 'cart_title')}</h1>

        <div className="space-y-4">
          {lines.map((l) => {
            const price = l.product.salePrice > 0 ? l.product.salePrice : l.product.originalPrice
            const image = l.product.images?.find((item) => item.color === l.color)?.url || l.product.baseImage
            return (
            <div key={l.key} className="flex gap-4 bg-ivory border border-sand rounded-lg p-3">
              <div className="w-20 h-24 shrink-0 rounded-sm overflow-hidden bg-cream">
                <SmartImage
                  src={image}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between gap-2">
                  <p className="font-display text-lg leading-tight">{lang === 'ar' ? l.product.nameAR : l.product.nameFR}</p>
                  <button onClick={() => removeFromCart(l.key)} className="text-muted hover:text-charcoal" aria-label={t(lang, 'cart_remove')}>
                    <IconClose size={18} />
                  </button>
                </div>
                <p className="text-sm text-muted">
                  {lang === 'ar' ? colorOf(l.color).ar : colorOf(l.color).fr} · {l.size === 'Taille Unique' ? t(lang, 'size_unique') : l.size}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center border border-sand rounded-full">
                    <button onClick={() => updateCartQty(l.key, l.qty - 1)} className="w-8 h-8 flex items-center justify-center" aria-label="-">
                      <IconMinus size={14} />
                    </button>
                    <span dir="ltr" className="ltr-num w-7 text-center text-sm">{l.qty}</span>
                    <button onClick={() => updateCartQty(l.key, l.qty + 1)} className="w-8 h-8 flex items-center justify-center" aria-label="+">
                      <IconPlus size={14} />
                    </button>
                  </div>
                  <span dir="ltr" className="ltr-num font-medium text-charcoal">{formatDA(price * l.qty)}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 border-t border-sand pt-4 flex items-center justify-between">
        <span className="font-sans text-sm text-muted">{t(lang, 'cart_subtotal')}</span>
        <span dir="ltr" className="ltr-num font-display text-2xl text-charcoal">{formatDA(subtotal)}</span>
      </div>

      {!form.open ? (
        <button
          onClick={() => setForm({ ...form, open: true })}
          className="mt-5 w-full bg-charcoal text-ivory text-sm font-sans py-3.5 rounded-full hover:bg-black transition-colors flex items-center justify-center gap-2"
        >
          <IconWhatsApp size={18} /> {t(lang, 'cart_checkout')}
        </button>
      ) : (
        <form onSubmit={checkout} className="mt-5 bg-cream/70 rounded-lg p-5 border border-sand animate-slideUp space-y-3">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder={t(lang, 'order_name')}
            className="w-full px-3 py-2.5 rounded-md border border-sand bg-ivory text-sm focus:border-charcoal outline-none"
          />
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder={t(lang, 'order_phone')}
            inputMode="tel"
            dir="ltr"
            className="w-full px-3 py-2.5 rounded-md border border-sand bg-ivory text-sm focus:border-charcoal outline-none ltr-num"
          />
          <select
            value={form.wilayaIndex}
            onChange={(e) => setForm({ ...form, wilayaIndex: Number(e.target.value) })}
            className="w-full px-3 py-2.5 rounded-md border border-sand bg-ivory text-sm focus:border-charcoal outline-none"
          >
            {WILAYAS.map((w, i) => (
              <option key={i} value={i} dir="ltr">
                {i + 1}. {lang === 'ar' ? w.ar : w.fr}
              </option>
            ))}
          </select>
          <input
            value={form.commune}
            onChange={(e) => setForm({ ...form, commune: e.target.value })}
            placeholder={t(lang, 'order_commune')}
            className="w-full px-3 py-2.5 rounded-md border border-sand bg-ivory text-sm focus:border-charcoal outline-none"
          />
          <div className="flex gap-2">
            {['Domicile', 'Stop Desk'].map((d) => (
              <button
                type="button"
                key={d}
                onClick={() => setForm({ ...form, deliveryType: d })}
                className={`flex-1 py-2.5 rounded-md border text-sm font-sans transition ${
                  form.deliveryType === d ? 'border-charcoal bg-charcoal text-ivory' : 'border-sand text-charcoal'
                }`}
              >
                {d === 'Domicile' ? t(lang, 'order_domicile') : t(lang, 'order_stopdesk')}
              </button>
            ))}
          </div>
          <button type="submit" className="w-full bg-charcoal text-ivory text-sm font-sans py-3 rounded-full hover:bg-black transition-colors">
            {t(lang, 'order_submit')}
          </button>
        </form>
      )}

      <p className="text-[11px] text-muted mt-3 text-center ltr-num">{t(lang, 'order_note')}</p>
      <div className="mt-4 text-center">
        <a href={`https://wa.me/${whatsappLink}`} target="_blank" rel="noreferrer" dir="ltr" className="text-sm text-muted hover:text-charcoal underline ltr-num">
          {SOCIAL.whatsapp}
        </a>
      </div>
    </div>
  )
}
