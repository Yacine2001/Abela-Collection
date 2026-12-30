import React, { forwardRef, useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { avgRating, colorOf, discountPct, formatDA } from '../utils'
import { t, WILAYAS } from '../i18n'
import {
  Modal,
  SmartImage,
  Price,
  Stars,
  IconClose,
  IconPlus,
  IconMinus,
  IconHeart,
  IconWhatsApp,
  IsolatedText,
  toast,
} from './ui'
import Reviews from './Reviews'

const sizeLabel = (size, lang) => (size === 'Taille Unique' ? t(lang, 'size_unique') : size)

export default function ProductDetail() {
  const { state, setActiveProduct, addToCart, toggleFavorite, addOrder } = useStore()
  const lang = state.lang
  const id = state.activeProduct
  const product = state.products.find((p) => p.id === id)

  const [color, setColor] = useState(null)
  const [size, setSize] = useState(null)
  const [qty, setQty] = useState(1)
  const [showOrder, setShowOrder] = useState(false)
  const [slideIndex, setSlideIndex] = useState(0)
  const trackRef = useRef(null)
  const orderRef = useRef(null)

  useEffect(() => {
    if (product) {
      setColor(product.colors?.[0] || null)
      setSize(product.sizes?.[0] || null)
      setQty(1)
      setShowOrder(false)
      setSlideIndex(0)
    }
  }, [id])

  if (!product) return null

  const colors = product.colors?.length
    ? product.colors
    : [...new Set((product.images || []).map((im) => im.color).filter(Boolean))]
  if (!colors.length) colors.push('ivoire')
  const sizes = product.sizes?.length ? product.sizes : ['Taille Unique']
  const sourceImages = product.images?.length
    ? product.images
    : colors.map((c) => ({ id: `${product.id}-${c}`, url: product.baseImage, color: c }))
  const slides = sourceImages.map((im) => ({ ...im, color: im.color || colors[0] }))
  colors.forEach((c) => {
    if (!slides.some((im) => im.color === c)) {
      slides.push({ id: `${product.id}-${c}-fallback`, url: product.baseImage, color: c })
    }
  })

  const imageFor = (c) => slides.find((im) => im.color === c)?.url || product.baseImage
  const sale = product.salePrice > 0 ? product.salePrice : 0
  const hasSale = sale > 0 && sale < product.originalPrice
  const price = hasSale ? sale : product.originalPrice
  const pct = discountPct(product.originalPrice, sale)
  const isFav = state.favorites.includes(product.id)
  const similar = state.products.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 6)
  const name = lang === 'ar' ? product.nameAR : product.nameFR
  const catName = lang === 'ar'
    ? state.categories.find((c) => c.id === product.categoryId)?.ar
    : state.categories.find((c) => c.id === product.categoryId)?.fr
  const reviews = product.reviews || []

  const scrollToSlide = (index) => {
    const i = Math.max(0, Math.min(index, slides.length - 1))
    setSlideIndex(i)
    setColor(slides[i]?.color || colors[0])
    const el = trackRef.current
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }
  const scrollToColor = (c) => {
    const index = slides.findIndex((im) => im.color === c)
    scrollToSlide(index < 0 ? 0 : index)
  }
  const onScroll = () => {
    const el = trackRef.current
    if (!el || !el.clientWidth) return
    const i = Math.round(el.scrollLeft / el.clientWidth)
    if (i >= 0 && i < slides.length) {
      setSlideIndex(i)
      if (slides[i]?.color) setColor(slides[i].color)
    }
  }

  const addCart = () => {
    if (!color || !size || product.stock === 'out') return
    addToCart(product.id, color, size, qty)
    toast(t(lang, 'toast_added'))
  }

  const placeOrder = (form) => {
    const wilayaObj = WILAYAS[form.wilayaIndex] || { fr: form.wilaya, ar: form.wilaya }
    addOrder({
      customer: form.name,
      phone: form.phone,
      wilaya: wilayaObj.fr,
      wilayaAR: wilayaObj.ar,
      commune: form.commune,
      deliveryType: form.deliveryType,
      items: [
        { productId: product.id, name: product.nameFR, nameAR: product.nameAR, color, size, qty, price },
      ],
      total: price * qty,
    })
    toast(t(lang, 'toast_order_sent'))
    setShowOrder(false)
    setActiveProduct(null)
  }

  return (
    <Modal open={!!id} onClose={() => setActiveProduct(null)} className="sm:max-w-4xl w-full rounded-none sm:rounded-xl">
      <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 bg-ivory/95 backdrop-blur border-b border-sand">
        <button onClick={() => setActiveProduct(null)} className="text-sm font-sans text-charcoal/70 hover:text-charcoal">
          {t(lang, 'detail_back')}
        </button>
        <span className="font-sans text-xs uppercase tracking-widest text-muted">{catName}</span>
        <button onClick={() => setActiveProduct(null)} aria-label="Close">
          <IconClose size={22} />
        </button>
      </div>

      <div className="p-4 sm:p-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <div className="relative overflow-hidden rounded-sm bg-cream">
              {hasSale && (
                <span
                  dir="ltr"
                  style={{ unicodeBidi: 'isolate' }}
                  className="absolute top-2.5 start-2.5 z-10 w-fit max-w-max inline-flex items-center justify-center whitespace-nowrap shrink-0 px-2.5 py-1 rounded-full bg-neutral-900 text-white text-[11px] font-medium tracking-wide leading-none shadow-sm"
                >
                  -{pct}%
                </span>
              )}
              <div
                ref={trackRef}
                onScroll={onScroll}
                dir="ltr"
                className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory"
                style={{ scrollSnapType: 'x mandatory' }}
              >
                {slides.map((im, i) => (
                  <div key={im.id || i} className="w-full shrink-0 snap-center aspect-[3/4]">
                    <SmartImage
                      src={im.url}
                      alt={`${name} — ${lang === 'ar' ? colorOf(im.color).ar : colorOf(im.color).fr}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Every uploaded image is available as a gallery thumbnail. */}
            <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar" dir="ltr">
              {slides.map((im, i) => (
                <button
                  key={im.id || i}
                  onClick={() => scrollToSlide(i)}
                  className={`shrink-0 w-12 h-12 rounded-sm overflow-hidden border-2 transition ${
                    i === slideIndex ? 'border-charcoal' : 'border-transparent'
                  }`}
                  aria-label={`${lang === 'ar' ? colorOf(im.color).ar : colorOf(im.color).fr} ${i + 1}`}
                >
                  <SmartImage src={im.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <h1 className="font-display text-3xl text-charcoal leading-tight">{name}</h1>
            <div className="mt-2 flex items-center gap-2">
              <Stars value={avgRating(reviews)} size={15} />
              <span className="text-xs text-muted">
                <span dir="ltr" className="ltr-num">{reviews.length}</span> {t(lang, 'reviews_count')}
              </span>
            </div>
            <div className="mt-3 text-lg text-charcoal">
              <Price value={price} original={product.originalPrice} />
            </div>
            {(lang === 'ar' ? product.descAR : product.descFR) && (
              <p className="mt-3 text-sm text-charcoal/70 leading-relaxed rtl:text-right">
                <IsolatedText>{lang === 'ar' ? product.descAR : product.descFR}</IsolatedText>
              </p>
            )}

            <div className="mt-5">
              <p className="text-xs uppercase tracking-widest text-muted mb-2">{t(lang, 'detail_color')}</p>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => scrollToColor(c)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-sans transition ${
                      c === color ? 'border-charcoal bg-charcoal text-ivory' : 'border-sand text-charcoal hover:border-charcoal/50'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border border-charcoal/20" style={{ backgroundColor: colorOf(c).hex }} />
                    {lang === 'ar' ? colorOf(c).ar : colorOf(c).fr}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs uppercase tracking-widest text-muted mb-2">{t(lang, 'detail_size')}</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`min-w-[44px] px-3 py-2 rounded-full border text-sm font-sans transition ${
                      s === size ? 'border-charcoal bg-charcoal text-ivory' : 'border-sand text-charcoal hover:border-charcoal/50'
                    }`}
                  >
                    {sizeLabel(s, lang)}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <span className="text-xs uppercase tracking-widest text-muted">{lang === 'ar' ? 'الكمية' : 'Quantité'}</span>
              <div className="flex items-center border border-sand rounded-full">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-9 h-9 flex items-center justify-center" aria-label="-">
                  <IconMinus size={16} />
                </button>
                <span dir="ltr" className="ltr-num w-8 text-center text-sm">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(10, q + 1))} className="w-9 h-9 flex items-center justify-center" aria-label="+">
                  <IconPlus size={16} />
                </button>
              </div>
            </div>

            <p className={`mt-4 text-sm ${product.stock === 'out' ? 'text-red-700' : 'text-emerald-700'}`}>
              {product.stock === 'out'
                ? lang === 'ar' ? 'نفذ المخزون' : 'Rupture de stock'
                : lang === 'ar' ? 'متوفر' : 'En stock'}
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              <button onClick={addCart} disabled={product.stock === 'out'} className="w-full border border-charcoal text-charcoal text-sm font-sans py-3 rounded-full hover:bg-cream transition-colors disabled:opacity-40">
                {t(lang, 'detail_add')}
              </button>
              <button
                onClick={() => {
                  setShowOrder(true)
                  setTimeout(() => orderRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
                }}
                disabled={product.stock === 'out'}
                className="w-full bg-charcoal text-ivory text-sm font-sans py-3 rounded-full hover:bg-black transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
              >
                <IconWhatsApp size={18} /> {t(lang, 'detail_order')}
              </button>
              <button
                onClick={() => {
                  toggleFavorite(product.id)
                  toast(isFav ? t(lang, 'toast_fav_remove') : t(lang, 'toast_fav_add'))
                }}
                aria-pressed={isFav}
                className="w-full text-sm font-sans py-2 text-muted hover:text-charcoal flex items-center justify-center gap-2"
              >
                <IconHeart filled={isFav} className={`w-5 h-5 shrink-0 ${isFav ? 'text-[#5E1F2A]' : 'text-charcoal'}`} />
                <span>{isFav ? (lang === 'ar' ? 'إزالة من المفضلة' : 'Retirer des favoris') : lang === 'ar' ? 'أضف إلى المفضلة' : 'Ajouter aux favoris'}</span>
              </button>
            </div>

            <div className="mt-5 space-y-2 text-sm text-charcoal/80 border-t border-sand pt-4">
              <p className="rtl:text-right"><IsolatedText>🚚 {t(lang, 'delivery_text')}</IsolatedText></p>
              <p className="rtl:text-right"><IsolatedText>🔄 {t(lang, 'exchange_text')}</IsolatedText></p>
            </div>

            {showOrder && (
              <OrderForm
                ref={orderRef}
                product={product}
                image={imageFor(color)}
                color={color}
                size={size}
                qty={qty}
                price={price}
                onSubmit={placeOrder}
                onCancel={() => setShowOrder(false)}
              />
            )}
          </div>
        </div>

        <Reviews product={product} />

        {similar.length > 0 && (
          <div className="mt-10 border-t border-sand pt-8">
            <h3 className="font-display text-2xl text-charcoal mb-4">{t(lang, 'detail_similar')}</h3>
            <div className="no-scrollbar overflow-x-auto flex gap-4">
              {similar.map((p) => (
                <button key={p.id} onClick={() => setActiveProduct(p.id)} className="shrink-0 w-36 text-left rtl:text-right">
                  <div className="aspect-[3/4] overflow-hidden rounded-sm bg-cream">
                    <SmartImage
                      src={p.baseImage}
                      alt={lang === 'ar' ? p.nameAR : p.nameFR}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="font-display text-base mt-2 leading-tight">{lang === 'ar' ? p.nameAR : p.nameFR}</p>
                  <Price value={p.salePrice > 0 ? p.salePrice : p.originalPrice} original={p.originalPrice} className="text-sm mt-1" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

// ---------------------------------------------------------------------------
// COD Order form
// ---------------------------------------------------------------------------
const OrderForm = forwardRef(function OrderForm({ product, image, color, size, qty, price, onSubmit, onCancel }, ref) {
  const { state } = useStore()
  const lang = state.lang
  const [form, setForm] = useState({ name: '', phone: '', wilayaIndex: 15, commune: '', deliveryType: 'Domicile' })

  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.commune.trim()) {
      toast(t(lang, 'required'))
      return
    }
    onSubmit({ ...form, wilaya: WILAYAS[form.wilayaIndex]?.fr })
  }

  return (
    <form ref={ref} onSubmit={submit} className="mt-6 bg-cream/70 rounded-lg p-5 border border-sand animate-slideUp">
      <h4 className="font-sans text-sm font-medium text-charcoal mb-4">{t(lang, 'order_form_title')}</h4>

      <div className="flex items-center gap-3 mb-4 p-3 bg-ivory rounded-md">
        <SmartImage src={image} alt="" className="w-14 h-16 object-cover rounded-sm" />
        <div className="text-sm">
          <p className="font-medium text-charcoal">{lang === 'ar' ? product.nameAR : product.nameFR}</p>
          <p className="text-muted">
            {lang === 'ar' ? colorOf(color).ar : colorOf(color).fr} · {sizeLabel(size, lang)} · <span dir="ltr" className="ltr-num">×{qty}</span>
          </p>
          <p dir="ltr" className="ltr-num text-charcoal mt-0.5">{formatDA(price * qty)}</p>
        </div>
      </div>

      <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t(lang, 'order_name')} className="w-full mb-3 px-3 py-2.5 rounded-md border border-sand bg-ivory text-sm focus:border-charcoal outline-none" />
      <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder={t(lang, 'order_phone')} inputMode="tel" dir="ltr" className="w-full mb-3 px-3 py-2.5 rounded-md border border-sand bg-ivory text-sm focus:border-charcoal outline-none ltr-num" />
      <select value={form.wilayaIndex} onChange={(e) => setForm({ ...form, wilayaIndex: Number(e.target.value) })} className="w-full mb-3 px-3 py-2.5 rounded-md border border-sand bg-ivory text-sm focus:border-charcoal outline-none">
        {WILAYAS.map((w, i) => (
          <option key={i} value={i} dir="ltr">
            {i + 1}. {lang === 'ar' ? w.ar : w.fr}
          </option>
        ))}
      </select>
      <input value={form.commune} onChange={(e) => setForm({ ...form, commune: e.target.value })} placeholder={t(lang, 'order_commune')} className="w-full mb-3 px-3 py-2.5 rounded-md border border-sand bg-ivory text-sm focus:border-charcoal outline-none" />

      <div className="flex gap-2 mb-4">
        {['Domicile', 'Stop Desk'].map((d) => (
          <button
            type="button"
            key={d}
            onClick={() => setForm({ ...form, deliveryType: d })}
            className={`flex-1 py-2.5 rounded-md border text-sm font-sans transition ${form.deliveryType === d ? 'border-charcoal bg-charcoal text-ivory' : 'border-sand text-charcoal'}`}
          >
            {d === 'Domicile' ? t(lang, 'order_domicile') : t(lang, 'order_stopdesk')}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button type="submit" className="flex-1 bg-charcoal text-ivory text-sm font-sans py-3 rounded-full hover:bg-black transition-colors">
          {t(lang, 'order_submit')}
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-3 rounded-full border border-sand text-sm font-sans">
          {t(lang, 'admin_cancel')}
        </button>
      </div>
      <p className="text-[11px] text-muted mt-2 text-center"><IsolatedText>{t(lang, 'order_note')}</IsolatedText></p>
    </form>
  )
})
