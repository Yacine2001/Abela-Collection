import React, { createContext, useContext, useEffect, useState } from 'react'
import { mulberry32, addDays, uid } from './utils'
import { ANNOUNCEMENT_TEXT, WILAYAS } from './i18n'

const KEY = 'abela_state_v1'

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------
const CATEGORIES = [
  { id: 'cat_caftan', fr: 'Caftans', ar: 'قفاطين', order: 1 },
  { id: 'cat_robe', fr: 'Robes', ar: 'فساتين', order: 2 },
  { id: 'cat_soiree', fr: 'Soirée', ar: 'سهرة', order: 3 },
  { id: 'cat_abaya', fr: 'Abayas & Sets', ar: 'عبايات وبدلات', order: 4 },
  { id: 'cat_nouv', fr: 'Nouveautés', ar: 'جديد', order: 5 },
]

const BANNERS = [
  {
    id: 'b1',
    order: 0,
    image: '/images/hero-desktop-1.jpg',
    mobileImage: '/images/hero-mobile-1.jpg',
    titleFR: 'La Collection Printemps',
    titleAR: 'مجموعة الربيع',
    subFR: 'Élégance algérienne, faite avec passion et amour.',
    subAR: 'أناقة جزائرية، صُنعت بشغف وحب.',
    ctaFR: 'Découvrir',
    ctaAR: 'اكتشف',
    link: '#cat_caftan',
  },
  {
    id: 'b2',
    order: 1,
    image: '/images/hero-desktop-2.jpg',
    mobileImage: '/images/hero-mobile-2.jpg',
    titleFR: 'Soirée & Élégance',
    titleAR: 'سهرة وأناقة',
    subFR: 'Brillez lors de vos plus belles soirées.',
    subAR: 'تألقي في أجمل سهراتك.',
    ctaFR: 'Shop Soirée',
    ctaAR: 'تسوق السهرة',
    link: '#cat_soiree',
  },
  {
    id: 'b3',
    order: 2,
    image: '/images/hero-desktop-3.jpg',
    mobileImage: '/images/hero-mobile-3.jpg',
    titleFR: 'Livraison 58 Wilayas',
    titleAR: 'توصيل 58 ولاية',
    subFR: 'Commandez où que vous soyez en Algérie.',
    subAR: 'اطلبي من أي مكان في الجزائر.',
    ctaFR: 'Commander',
    ctaAR: 'اطلبي الآن',
    link: '#/',
  },
]

const ATELIER_DEFAULT = {
  image: '/Abela%20Atelier.png',
  headingFR: 'Abela Atelier — Façonné avec passion',
  headingAR: 'أتيليه أبيلا — صُنع بشغف وحب',
  storyFR: "Créée par Abela Asma, Abela Collection est née d'une passion pour la couture et l'élégance féminine algérienne. Chaque caftan, robe et création est imaginé et confectionné avec soin dans notre atelier pour sublimer chaque femme — livré dans les 58 wilayas et en Europe.",
  storyAR: 'تأسست أبيلا كوليكشن على يد أسماء أبيلا انطلاقاً من شغف حقيقي بالخياطة والأناقة النسائية الجزائرية. كل قفطان وفستان يُصمم ويُخاط بعناية في الأتيليه الخاص بنا ليمنحكِ إطلالة راقية، مع التوصيل إلى 58 ولاية وأوروبا.',
}

const sampleReview = (id, name, rating, commentFR, commentAR) => ({
  id,
  name,
  rating,
  verified: true,
  comment: commentFR,
  commentFR,
  commentAR,
})

const REVIEWS = {
  p1: [
    sampleReview('r1', 'Yasmina B.', 5, 'Magnifique caftan, la broderie est sublime et la taille parfaite. Livraison rapide à Alger !', 'قفطان جميل، التطريز رائع والمقاس مثالي. التوصيل سريع في مدينة الجزائر!'),
    sampleReview('r2', 'Nour K.', 4, 'Très élégant, le bleu nuit est magnifique. Je recommande.', 'أناقة رائعة، اللون الأزرق الليلي جميل جداً. أنصح به.'),
  ],
  p2: [
    sampleReview('r3', 'Amel T.', 5, 'Le vert émeraude est à couper le souffle. Qualité haute couture.', 'اللون الأخضر الزمردي خلاب. جودة هوت كوتور.'),
  ],
  p3: [
    sampleReview('r4', 'Sofia M.', 5, 'Robe de soirée parfaite pour un mariage. Coupe impeccable.', 'فستان سهرة مثالي لزفاف. القصّة متقنة.'),
    sampleReview('r5', 'Lina D.', 4, 'Très belle, un peu chère mais ça vaut le coup.', 'جميل جداً، السعر مرتفع قليلاً لكنه يستحق.'),
  ],
  p4: [
    sampleReview('r6', 'Rim A.', 5, 'La robe sirène bleue est un rêve. Je l’ai portée en Tunisie !', 'فستان سيرين الأزرق حلم. ارتديته في تونس!'),
  ],
  p5: [
    sampleReview('r7', 'Houda F.', 5, 'Abaya confortable et chic, parfaite pour le travail.', 'عباية مريحة وأنيقة، مناسبة للعمل.'),
  ],
  p6: [
    sampleReview('r8', 'Chahrazad B.', 5, 'Le set champagne est magnifique, je l’adore.', 'البدلة الشامبانيا جميلة جداً، أعشقها.'),
    sampleReview('r9', 'Imene Z.', 4, 'Très joli, taille un peu grande.', 'جميل جداً، المقاس كبير قليلاً.'),
  ],
  p7: [
    sampleReview('r10', 'Dalia R.', 5, 'Le velours bordeaux est somptueux.', 'المخمل البوردو فاخر للغاية.'),
  ],
  p8: [
    sampleReview('r11', 'Mariam L.', 5, 'Robe princesse magnifique, ma fille était ravie.', 'فستان الأميرة جميل جداً، ابنتي كانت سعيدة.'),
  ],
  p9: [
    sampleReview('r12', 'Kawther S.', 4, 'Abaya moderne et élégante.', 'عباية حديثة وأنيقة.'),
  ],
  p10: [
    sampleReview('r13', 'Fatima Z.', 5, 'Caftan de mariée splendide, merci Abela Collection !', 'قفطان عروس لؤلؤي رائع، شكراً ألبا كوليكشن!'),
    sampleReview('r14', 'Nadia H.', 5, 'Parfait pour ma cérémonie, travail soigné.', 'مثالي لحفلتي، العمل متقن.'),
  ],
}

function img(productId, colorId, url) {
  return { id: `${productId}_${colorId}`, url, color: colorId }
}

const PRODUCT_DEFS = [
  { id: 'p1', cat: 'cat_caftan', isNew: false, fr: 'Caftan Zahra', ar: 'قفطان زهرة', original: 12500, sale: 9900, colors: ['ivoire', 'bleu', 'rose'], sizes: ['S', 'M', 'L', 'XL'], stock: 'in', img: 'catalog/p1-ivoire.jpg', descFR: 'Caftan brodé main en dentelle ivoire, finitions haute couture.', descAR: 'قفطان مطرز يدوياً من الدانتيل العاجي، لمسات هوت كوتور.' },
  { id: 'p2', cat: 'cat_caftan', isNew: true, fr: 'Caftan Lalla', ar: 'قفطان للا', original: 15000, sale: 0, colors: ['vert', 'noir', 'champagne'], sizes: ['S', 'M', 'L', 'XL', 'XXL'], stock: 'in', img: 'catalog/p2-vert.jpg', descFR: 'Caftan velours vert émeraude avec ceinture dorée.', descAR: 'قفطان مخمل أخضر زمردي مع حزام ذهبي.' },
  { id: 'p3', cat: 'cat_soiree', isNew: false, fr: 'Robe de Soirée Étoile', ar: 'فستان سهرة إيتوال', original: 18000, sale: 14500, colors: ['noir', 'rouge', 'champagne'], sizes: ['S', 'M', 'L', 'XL'], stock: 'in', img: 'catalog/p3-noir.jpg', descFR: 'Robe longue noire, dos nu et fentes élégantes.', descAR: 'فستان طويل أسود، ظهر مكشوف وفتحات أنيقة.' },
  { id: 'p4', cat: 'cat_robe', isNew: true, fr: 'Robe Sirène Lumière', ar: 'فستان سيرين لوميير', original: 16500, sale: 0, colors: ['bleu', 'ivoire', 'bordeaux'], sizes: ['S', 'M', 'L', 'XL'], stock: 'in', img: 'catalog/p4-bleu.jpg', descFR: 'Robe moulante bleu nuit, sequins discrets.', descAR: 'فستان ملتصق أزرق ليلي، ترتر خفيف.' },
  { id: 'p5', cat: 'cat_abaya', isNew: false, fr: 'Abaya Nour', ar: 'عباية نور', original: 9800, sale: 0, colors: ['beige', 'noir', 'gris'], sizes: ['Taille Unique'], stock: 'in', img: 'catalog/p5-beige.jpg', descFR: 'Abaya ouverte beige, doublure confortable.', descAR: 'عباية مفتوحة بيج، بطانة مريحة.' },
  { id: 'p6', cat: 'cat_abaya', isNew: true, fr: 'Set Sahra', ar: 'بدلة صحراء', original: 13200, sale: 10900, colors: ['champagne', 'terracotta', 'vert_sauge'], sizes: ['S', 'M', 'L', 'XL'], stock: 'in', img: 'catalog/p6-champagne.jpg', descFR: 'Deux-pièces satin champagne, jupe fluide.', descAR: 'بدلة ساتان شامبانيا، تنورة منسدلة.' },
  { id: 'p7', cat: 'cat_caftan', isNew: false, fr: 'Kaftan Amande', ar: 'قفطان أمال', original: 17000, sale: 0, colors: ['bordeaux', 'noir', 'prune'], sizes: ['M', 'L', 'XL'], stock: 'out', img: 'catalog/p7-bordeaux.jpg', descFR: 'Kaftan velours bordeaux, broderie ton sur ton.', descAR: 'قفطان مخمل بوردو، تطريز متناغم.' },
  { id: 'p8', cat: 'cat_robe', isNew: true, fr: 'Robe Princesse Layla', ar: 'فستان الأميرة ليلى', original: 19500, sale: 0, colors: ['rose', 'ivoire', 'bleu_ciel'], sizes: ['S', 'M', 'L', 'XL'], stock: 'in', img: 'catalog/p8-rose.jpg', descFR: 'Robe tulle rose, jupe volumineuse de princesse.', descAR: 'فستان تول وردي، تنورة أميرية متألقة.' },
  { id: 'p9', cat: 'cat_abaya', isNew: false, fr: 'Abaya Moderne Yasmine', ar: 'عباية ياسمين الحديثة', original: 11000, sale: 0, colors: ['navy', 'beige', 'noir'], sizes: ['Taille Unique'], stock: 'in', img: 'catalog/p9-navy.jpg', descFR: 'Abaya moderne navy, coupe structurée.', descAR: 'عباية كحلي حديثة، قصة منظمة.' },
  { id: 'p10', cat: 'cat_soiree', isNew: true, fr: 'Caftan Mariée Amira', ar: 'قفطان العروس أميرة', original: 22000, sale: 18000, colors: ['blanc', 'ivoire', 'argent'], sizes: ['S', 'M', 'L', 'XL', 'XXL'], stock: 'in', img: 'catalog/p10-blanc.jpg', descFR: 'Caftan de mariée perle, strass et dentelle.', descAR: 'قفطان عروس لؤلؤي، ترتر ودانتيل.' },
]

// One real editorial photograph per product colour. These are deliberately
// separate files: no CSS tint, gradient, or duplicated colour slide is used.
const PRODUCT_PHOTOS = {
  p1: { ivoire: 'p1-ivoire.jpg', bleu: 'p1-bleu.jpg', rose: 'p1-rose.jpg' },
  p2: { vert: 'p2-vert.jpg', noir: 'p2-noir.jpg', champagne: 'p2-champagne.jpg' },
  p3: { noir: 'p3-noir.jpg', rouge: 'p3-rouge.jpg', champagne: 'p3-champagne.jpg' },
  p4: { bleu: 'p4-bleu.jpg', ivoire: 'p4-ivoire.jpg', bordeaux: 'p4-bordeaux.webp' },
  p5: { beige: 'p5-beige.jpg', noir: 'p5-noir.jpg', gris: 'p5-gris.jpg' },
  p6: { champagne: 'p6-champagne.jpg', terracotta: 'p6-terracotta.jpg', vert_sauge: 'p6-vert_sauge.jpg' },
  p7: { bordeaux: 'p7-bordeaux.jpg', noir: 'p7-noir.jpg', prune: 'p7-prune.jpg' },
  p8: { rose: 'p8-rose.jpg', ivoire: 'p8-ivoire.jpg', bleu_ciel: 'p8-bleu_ciel.jpg' },
  p9: { navy: 'p9-navy.jpg', beige: 'p9-beige.jpg', noir: 'p9-noir.jpg' },
  p10: { blanc: 'p10-blanc.jpg', ivoire: 'p10-ivoire.jpg', argent: 'p10-argent.jpg' },
}

const STATE_VERSION = 2

const LEGACY_ANNOUNCEMENT = {
  fr: '✦ Livraison 58 wilayas 🇩🇿 & Europe 🇪🇺 · Aucun remboursement, échange de taille sous 24h sur Alger · WhatsApp 0542 03 48 01',
  ar: '✦ توصيل 58 ولاية 🇩🇿 و أوروبا 🇪🇺 · لا يوجد استرداد للمال، استبدال المقاس خلال 24 ساعة في مدينة الجزائر · واتساب 0542 03 48 01',
}

function photoFor(productId, colorId, fallback) {
  const filename = PRODUCT_PHOTOS[productId]?.[colorId]
  return filename ? `/images/catalog/${filename}` : fallback
}

function buildProducts() {
  return PRODUCT_DEFS.map((d) => {
    const images = d.colors.map((color) =>
      img(d.id, color, photoFor(d.id, color, `/images/${d.img}`))
    )
    return {
      id: d.id,
      categoryId: d.cat,
      isNew: d.isNew,
      nameFR: d.fr,
      nameAR: d.ar,
      descFR: d.descFR,
      descAR: d.descAR,
      originalPrice: d.original,
      salePrice: d.sale,
      colors: d.colors,
      sizes: d.sizes,
      stock: d.stock,
      baseImage: images[0]?.url || `/images/${d.img}`,
      images,
      reviews: (REVIEWS[d.id] || []).map((r) => ({ ...r })),
    }
  })
}

// Upgrade only obsolete image URLs. In particular, never replace a saved
// product's colours or gallery: admin edits and custom products must survive.
function migrateLegacyImages(state) {
  const products = (Array.isArray(state.products) ? state.products : []).map((product) => {
    const definition = PRODUCT_DEFS.find((item) => item.id === product.id)
    if (!definition || !PRODUCT_PHOTOS[product.id]) return product

    const obsoleteUrls = new Set([`/images/${product.id}.jpg`])
    if (product.id === 'p3') obsoleteUrls.add('/images/catalog/p3-noir.webp')
    if (product.id === 'p8') obsoleteUrls.add('/images/catalog/p8-ivoire.webp')
    if (product.id === 'p9') obsoleteUrls.add('/images/catalog/p9-navy.webp')

    const colors = Array.isArray(product.colors) && product.colors.length
      ? product.colors
      : definition.colors
    const fallback = `/images/${definition.img}`
    const replaceUrl = (url, color) => obsoleteUrls.has(url)
      ? photoFor(product.id, color || colors[0] || definition.colors[0], fallback)
      : url

    const savedImages = Array.isArray(product.images) ? product.images : null
    const baseImageColor = savedImages?.find((image) =>
      image.url === product.baseImage && obsoleteUrls.has(image.url)
    )?.color || colors[0] || definition.colors[0]
    const baseImage = replaceUrl(product.baseImage, baseImageColor)
    let changed = baseImage !== product.baseImage

    const images = savedImages?.map((image) => {
      const url = replaceUrl(image.url, image.color)
      if (url !== image.url) changed = true
      return url === image.url ? image : { ...image, url }
    }) || product.images

    if (!changed) return product
    return { ...product, baseImage, images }
  })
  return { ...state, version: STATE_VERSION, products }
}

const DEFAULT_BANNER_ASSETS = {
  b1: { legacy: '/images/hero1.jpg', desktop: '/images/hero-desktop-1.jpg', mobile: '/images/hero-mobile-1.jpg' },
  b2: { legacy: '/images/hero2.jpg', desktop: '/images/hero-desktop-2.jpg', mobile: '/images/hero-mobile-2.jpg' },
  b3: { legacy: '/images/hero3.jpg', desktop: '/images/hero-desktop-3.jpg', mobile: '/images/hero-mobile-3.jpg' },
}

// Refresh only the original seed banner URLs. Owner-edited banners keep their
// own artwork and continue to use the same image on both breakpoints.
function migrateLegacyBanners(state) {
  const banners = (Array.isArray(state.banners) ? state.banners : []).map((banner) => {
    const assets = DEFAULT_BANNER_ASSETS[banner.id]
    if (!assets || ![assets.legacy, assets.desktop].includes(banner.image)) return banner
    return {
      ...banner,
      image: assets.desktop,
      mobileImage: banner.mobileImage || assets.mobile,
    }
  })
  return { ...state, banners }
}

const CUSTOMER_NAMES = ['Yasmina', 'Nour', 'Amel', 'Sofia', 'Lina', 'Rim', 'Houda', 'Chahrazad', 'Imene', 'Dalia', 'Mariam', 'Kawther', 'Fatima', 'Nadia', 'Salima', 'Ines', 'Sarah', 'Leila', 'Aicha', 'Rania']
const COMMUNES = ['Bab El Oued', 'Hydra', 'Kouba', 'Birkhadem', 'Chéraga', 'Centre-ville', 'Bab Ezzouar', 'Hussein Dey', 'Staoueli', 'El Madina', 'Oued Smar', 'Dely Ibrahim', 'Béjaïa', 'Oran Centre', 'Constantine', 'Sétif']

function seedOrders() {
  const rng = mulberry32(20250501)
  const products = buildProducts()
  const statuses = ['En attente', 'Confirmée', 'Livrée', 'Annulée']
  const weights = [0.34, 0.34, 0.22, 0.1]
  const pick = (arr) => arr[Math.floor(rng() * arr.length)]
  const pickW = () => {
    const r = rng()
    let acc = 0
    for (let i = 0; i < weights.length; i++) {
      acc += weights[i]
      if (r <= acc) return statuses[i]
    }
    return statuses[0]
  }
  const today = new Date()
  const orders = []
  const COUNT = 46
  for (let i = 0; i < COUNT; i++) {
    const r = rng()
    let offset
    if (r < 0.18) offset = 0 // today
    else if (r < 0.34) offset = 1 // yesterday
    else if (r < 0.7) offset = 2 + Math.floor(rng() * 5) // 2..6 days ago
    else offset = 7 + Math.floor(rng() * 48) // 7..54 days ago, including the previous month
    const date = addDays(today, -offset)
    const p = pick(products)
    const color = pick(p.colors)
    const size = pick(p.sizes)
    const qty = rng() > 0.7 ? 2 : 1
    const price = p.salePrice > 0 ? p.salePrice : p.originalPrice
    const status = pickW()
    const w = WILAYAS[Math.floor(rng() * WILAYAS.length)]
    const name = pick(CUSTOMER_NAMES)
    const phone = '0' + (5 + Math.floor(rng() * 4)) + Math.floor(rng() * 1e7).toString().padStart(7, '0')
    orders.push({
      id: 'AB-' + (1000 + i),
      date: date.toISOString(),
      customer: name,
      phone,
      wilaya: w.fr,
      wilayaAR: w.ar,
      commune: pick(COMMUNES),
      deliveryType: rng() > 0.5 ? 'Domicile' : 'Stop Desk',
      status,
      items: [
        {
          productId: p.id,
          name: p.nameFR,
          nameAR: p.nameAR,
          color,
          size,
          qty,
          price,
        },
      ],
      total: price * qty,
    })
  }
  orders.sort((a, b) => new Date(b.date) - new Date(a.date))
  return orders
}

function buildSeed() {
  return {
    version: STATE_VERSION,
    lang: 'fr',
    announcement: { ...ANNOUNCEMENT_TEXT },
    atelier: { ...ATELIER_DEFAULT },
    banners: BANNERS,
    categories: CATEGORIES,
    products: buildProducts(),
    orders: seedOrders(),
    cart: [],
    favorites: [],
    activeProduct: null,
  }
}

function normalizeState(parsed) {
  const products = (Array.isArray(parsed.products) ? parsed.products : []).map((product) => {
    const images = Array.isArray(product.images) && product.images.length
      ? product.images
      : [{ id: `${product.id || 'product'}-base`, url: product.baseImage || '', color: product.colors?.[0] || 'ivoire' }]
    const colors = Array.isArray(product.colors) && product.colors.length
      ? product.colors
      : [...new Set(images.map((image) => image.color).filter(Boolean))]
    return {
      ...product,
      images,
      colors: colors.length ? colors : ['ivoire'],
      sizes: Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ['Taille Unique'],
      reviews: Array.isArray(product.reviews) ? product.reviews : [],
    }
  })
  const announcement = {
    fr: parsed.announcement?.fr || ANNOUNCEMENT_TEXT.fr,
    ar: parsed.announcement?.ar || ANNOUNCEMENT_TEXT.ar,
  }
  // Refresh the original seed copy without overwriting owner-edited announcements.
  if (announcement.fr === LEGACY_ANNOUNCEMENT.fr) announcement.fr = ANNOUNCEMENT_TEXT.fr
  if (announcement.ar === LEGACY_ANNOUNCEMENT.ar) announcement.ar = ANNOUNCEMENT_TEXT.ar

  return {
    ...parsed,
    activeProduct: null,
    announcement,
    atelier: {
      ...ATELIER_DEFAULT,
      ...(parsed.atelier || {}),
    },
    categories: Array.isArray(parsed.categories) ? parsed.categories : [],
    banners: Array.isArray(parsed.banners) ? parsed.banners : [],
    products,
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    cart: Array.isArray(parsed.cart) ? parsed.cart : [],
    favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return buildSeed()
    const parsed = JSON.parse(raw)
    if (!parsed || (parsed.version !== 1 && parsed.version !== STATE_VERSION)) return buildSeed()
    return normalizeState(migrateLegacyBanners(migrateLegacyImages(parsed)))
  } catch (e) {
    return buildSeed()
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------
const StoreContext = createContext(null)
export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadState)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch (e) {
      /* ignore quota */
    }
  }, [state])

  // keep document direction in sync
  useEffect(() => {
    const dir = state.lang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.dir = dir
    document.documentElement.lang = state.lang
    document.title = state.lang === 'ar'
      ? 'ألبا كوليكشن — أزياء جزائرية للمرأة'
      : 'ABELA Collection — Mode algérienne pour femme'
  }, [state.lang])

  const setLang = (lang) => setState((s) => ({ ...s, lang }))
  const toggleLang = () => setState((s) => ({ ...s, lang: s.lang === 'fr' ? 'ar' : 'fr' }))
  const setActiveProduct = (id) => setState((s) => ({ ...s, activeProduct: id }))

  // ---- Cart --------------------------------------------------------------
  const cartKey = (productId, color, size) => `${productId}__${color}__${size}`
  const addToCart = (productId, color, size, qty = 1) => {
    setState((s) => {
      const key = cartKey(productId, color, size)
      const existing = s.cart.find((c) => c.key === key)
      let cart
      if (existing) {
        cart = s.cart.map((c) => (c.key === key ? { ...c, qty: c.qty + qty } : c))
      } else {
        cart = [...s.cart, { key, productId, color, size, qty }]
      }
      return { ...s, cart }
    })
  }
  const updateCartQty = (key, qty) => {
    setState((s) => ({
      ...s,
      cart: qty <= 0 ? s.cart.filter((c) => c.key !== key) : s.cart.map((c) => (c.key === key ? { ...c, qty } : c)),
    }))
  }
  const removeFromCart = (key) => setState((s) => ({ ...s, cart: s.cart.filter((c) => c.key !== key) }))
  const clearCart = () => setState((s) => ({ ...s, cart: [] }))

  // ---- Favorites ---------------------------------------------------------
  const toggleFavorite = (productId) =>
    setState((s) => ({
      ...s,
      favorites: s.favorites.includes(productId)
        ? s.favorites.filter((id) => id !== productId)
        : [...s.favorites, productId],
    }))

  // ---- Reviews -----------------------------------------------------------
  const addReview = (productId, review) =>
    setState((s) => ({
      ...s,
      products: s.products.map((p) =>
        p.id === productId
          ? { ...p, reviews: [{ id: uid('r'), ...review }, ...(p.reviews || [])] }
          : p
      ),
    }))

  // ---- Orders ------------------------------------------------------------
  const nextOrderId = (orders) => {
    let max = 1000
    orders.forEach((o) => {
      const n = parseInt(String(o.id).replace(/\D/g, ''), 10)
      if (!isNaN(n) && n > max) max = n
    })
    return 'AB-' + (max + 1)
  }
  const addOrder = (order) =>
    setState((s) => {
      const id = nextOrderId(s.orders)
      return {
        ...s,
        orders: [{ ...order, id, date: new Date().toISOString(), status: 'En attente' }, ...s.orders],
      }
    })
  const updateOrderStatus = (id, status) =>
    setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) }))
  const deleteOrder = (id) => setState((s) => ({ ...s, orders: s.orders.filter((o) => o.id !== id) }))

  // ---- Categories --------------------------------------------------------
  const addCategory = ({ fr, ar }) =>
    setState((s) => {
      const order = s.categories.reduce((m, c) => Math.max(m, c.order), 0) + 1
      return { ...s, categories: [...s.categories, { id: uid('cat'), fr, ar, order }] }
    })
  const updateCategory = (id, patch) =>
    setState((s) => ({ ...s, categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) }))
  const deleteCategory = (id) =>
    setState((s) => {
      const categories = s.categories.filter((c) => c.id !== id)
      const fallback = categories[0]?.id
      return {
        ...s,
        categories,
        products: s.products.map((p) =>
          p.categoryId === id && fallback ? { ...p, categoryId: fallback } : p
        ),
      }
    })
  const reorderCategory = (id, dir) =>
    setState((s) => {
      const list = [...s.categories].sort((a, b) => a.order - b.order)
      const i = list.findIndex((c) => c.id === id)
      const j = i + dir
      if (i < 0 || j < 0 || j >= list.length) return s
      const a = list[i]
      const b = list[j]
      return {
        ...s,
        categories: s.categories.map((c) => {
          if (c.id === a.id) return { ...c, order: b.order }
          if (c.id === b.id) return { ...c, order: a.order }
          return c
        }),
      }
    })

  // ---- Products ----------------------------------------------------------
  const addProduct = (data) => setState((s) => ({ ...s, products: [data, ...s.products] }))
  const updateProduct = (id, data) =>
    setState((s) => ({ ...s, products: s.products.map((p) => (p.id === id ? { ...p, ...data } : p)) }))
  const deleteProduct = (id) =>
    setState((s) => ({
      ...s,
      products: s.products.filter((p) => p.id !== id),
      favorites: s.favorites.filter((fid) => fid !== id),
      cart: s.cart.filter((c) => c.productId !== id),
    }))

  // ---- Banners -----------------------------------------------------------
  const addBanner = (data) =>
    setState((s) => ({
      ...s,
      banners: [
        ...s.banners,
        { ...data, id: uid('b'), order: s.banners.reduce((max, banner) => Math.max(max, banner.order), -1) + 1 },
      ],
    }))
  const updateBanner = (id, patch) =>
    setState((s) => ({ ...s, banners: s.banners.map((b) => (b.id === id ? { ...b, ...patch } : b)) }))
  const deleteBanner = (id) => setState((s) => ({ ...s, banners: s.banners.filter((b) => b.id !== id) }))
  const reorderBanner = (id, dir) =>
    setState((s) => {
      const list = [...s.banners].sort((a, b) => a.order - b.order)
      const i = list.findIndex((b) => b.id === id)
      const j = i + dir
      if (i < 0 || j < 0 || j >= list.length) return s
      const a = list[i]
      const b = list[j]
      return {
        ...s,
        banners: s.banners.map((x) => {
          if (x.id === a.id) return { ...x, order: b.order }
          if (x.id === b.id) return { ...x, order: a.order }
          return x
        }),
      }
    })

  // ---- Announcement ------------------------------------------------------
  const setAnnouncement = (patch) => setState((s) => ({ ...s, announcement: { ...s.announcement, ...patch } }))
  const updateAtelier = (patch) => setState((s) => ({ ...s, atelier: { ...s.atelier, ...patch } }))

  const resetDemo = () => setState(buildSeed())

  const value = {
    state,
    setLang,
    toggleLang,
    setActiveProduct,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartKey,
    toggleFavorite,
    addReview,
    addOrder,
    updateOrderStatus,
    deleteOrder,
    addCategory,
    updateCategory,
    deleteCategory,
    reorderCategory,
    addProduct,
    updateProduct,
    deleteProduct,
    addBanner,
    updateBanner,
    deleteBanner,
    reorderBanner,
    setAnnouncement,
    updateAtelier,
    resetDemo,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
