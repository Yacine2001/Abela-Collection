// Shared utilities: currency formatting, color labels/swatches, dates, seeded RNG.

// Western-Arabic digits with thin-space thousands separators (used everywhere so
// prices read identically in FR and AR). The LTR lock is applied by the <Price/> component.
export function formatNumber(n) {
  if (n == null || isNaN(n)) return '0'
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export function formatDA(n) {
  return `${formatNumber(n)} DA`
}

// Discount percentage from original/sale prices.
export function discountPct(original, sale) {
  if (!original || !sale || sale >= original) return 0
  return Math.round((1 - sale / original) * 100)
}

// ---- Color variants -------------------------------------------------------
// Swatch metadata only. Product imagery comes from distinct editorial files;
// colours are never applied as CSS filters or flat replacement slides.
export const COLORS = {
  ivoire: { id: 'ivoire', fr: 'Ivoire', ar: 'عاجي', hex: '#E9E2D0' },
  blanc: { id: 'blanc', fr: 'Blanc', ar: 'أبيض', hex: '#F7F4EE' },
  noir: { id: 'noir', fr: 'Noir', ar: 'أسود', hex: '#1B1B1B' },
  bleu: { id: 'bleu', fr: 'Bleu nuit', ar: 'أزرق ليلي', hex: '#243B66' },
  bleu_ciel: { id: 'bleu_ciel', fr: 'Bleu ciel', ar: 'أزرق سماوي', hex: '#9CC0E0' },
  rose: { id: 'rose', fr: 'Rose', ar: 'وردي', hex: '#E2B7C0' },
  rouge: { id: 'rouge', fr: 'Rouge', ar: 'أحمر', hex: '#9E2B2B' },
  bordeaux: { id: 'bordeaux', fr: 'Bordeaux', ar: 'بوردو', hex: '#5E1F2A' },
  vert: { id: 'vert', fr: 'Vert', ar: 'أخضر', hex: '#2E5E45' },
  vert_sauge: { id: 'vert_sauge', fr: 'Vert sauge', ar: 'أخضر مريمي', hex: '#9CAE8E' },
  champagne: { id: 'champagne', fr: 'Champagne', ar: 'شامبانيا', hex: '#D8C49A' },
  beige: { id: 'beige', fr: 'Beige', ar: 'بيج', hex: '#D9C9AE' },
  gris: { id: 'gris', fr: 'Gris', ar: 'رمادي', hex: '#9A968C' },
  navy: { id: 'navy', fr: 'Navy', ar: 'كحلي', hex: '#1F2A44' },
  terracotta: { id: 'terracotta', fr: 'Terracotta', ar: 'تيراكوتا', hex: '#B5654A' },
  argent: { id: 'argent', fr: 'Argent', ar: 'فضي', hex: '#C9C9CE' },
  prune: { id: 'prune', fr: 'Prune', ar: 'برقوقي', hex: '#4A2740' },
}

export const COLOR_LIST = Object.values(COLORS)

export function colorOf(id) {
  return COLORS[id] || COLORS.ivoire
}

// ---- Dates ----------------------------------------------------------------
export function startOfDay(d = new Date()) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}
export function addDays(d, n) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
export function toISODate(d) {
  const x = new Date(d)
  const m = String(x.getMonth() + 1).padStart(2, '0')
  const day = String(x.getDate()).padStart(2, '0')
  return `${x.getFullYear()}-${m}-${day}`
}
export function fromISODate(s) {
  if (!s) return null
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d, 12, 0, 0)
}
export function startOfMonth(d = new Date()) {
  const x = new Date(d)
  return new Date(x.getFullYear(), x.getMonth(), 1, 0, 0, 0)
}

const MONTHS_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
const MONTHS_AR = ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']

export function formatDate(d, lang = 'fr') {
  const x = new Date(d)
  const day = x.getDate()
  if (lang === 'ar') return `${day} ${MONTHS_AR[x.getMonth()]} ${x.getFullYear()}`
  return `${day} ${MONTHS_FR[x.getMonth()]} ${x.getFullYear()}`
}

export function formatDateTime(d, lang = 'fr') {
  const x = new Date(d)
  const hh = String(x.getHours()).padStart(2, '0')
  const mm = String(x.getMinutes()).padStart(2, '0')
  return `${formatDate(x, lang)} · ${hh}:${mm}`
}

// Inclusive range check: orderDate within [start, end] (both inclusive, day granularity)
export function inRange(orderDate, start, end) {
  const od = startOfDay(orderDate).getTime()
  return od >= startOfDay(start).getTime() && od <= startOfDay(end).getTime()
}

// ---- Seeded PRNG (deterministic demo data) ---------------------------------
export function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Average rating helper
export function avgRating(reviews = []) {
  if (!reviews.length) return 0
  return reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}
