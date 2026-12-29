import React, { useEffect, useState } from 'react'
import { formatDA } from '../utils'

// ---------------------------------------------------------------------------
// Logo — minimalist mark: white circular badge with a sleek female silhouette
// above the wordmark "ABELA Collection" in black serif.
// ---------------------------------------------------------------------------
export function Logo({ size = 38, showWord = true, className = '', inverse = false }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0" aria-hidden="true">
        <circle cx="32" cy="32" r="30.5" fill="#ffffff" stroke="#16140f" strokeWidth="1.4" />
        <g fill="#16140f">
          <circle cx="32" cy="18.5" r="3.4" />
          <path
            d="M32 22.6 C28.4 22.6 25.6 24.8 24.6 27.8 L19.4 45.4 C19 46.8 20.4 48 22 48 L42 48 C43.6 48 45 46.8 44.6 45.4 L39.4 27.8 C38.4 24.8 35.6 22.6 32 22.6 Z"
          />
        </g>
      </svg>
      {showWord && (
        <span dir="ltr" className="leading-none select-none">
          <span className={`font-display font-semibold text-[19px] tracking-wide block -mb-0.5 ${inverse ? 'text-ivory' : 'text-charcoal'}`}>
            A<span className="relative inline-block">B<svg width="9" height="13" viewBox="0 0 12 18" className="absolute -top-3 left-1/2 -translate-x-1/2" aria-hidden="true"><circle cx="6" cy="3" r="2" fill={inverse ? '#FBF9F4' : '#16140F'} /><path d="M6 6C4.8 6 4 7 3.8 8.2L2.5 15.5C2.3 16.5 3 17 4 17H8C9 17 9.7 16.5 9.5 15.5L8.2 8.2C8 7 7.2 6 6 6Z" fill={inverse ? '#FBF9F4' : '#16140F'} /></svg></span>ELA
          </span>
          <span className={`font-sans text-[9px] tracking-[0.42em] uppercase block ${inverse ? 'text-ivory/70' : 'text-charcoal/70'}`}>
            Collection
          </span>
        </span>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// LTR-locked number / price — critical for Arabic so prices never reverse.
// ---------------------------------------------------------------------------
export function LTR({ children, className = '' }) {
  return (
    <span dir="ltr" className={`ltr-num ${className}`}>
      {children}
    </span>
  )
}

// Isolate numeric runs inside otherwise translated sentences (announcements,
// banners, policy copy) without changing the surrounding Arabic direction.
export function IsolatedText({ children, className = '' }) {
  const text = String(children ?? '')
  const parts = text.split(/(\d+(?:[ .'’\/-]\d+)*)/g)
  return (
    <span className={className}>
      {parts.map((part, i) =>
        /\d/.test(part) ? (
          <span key={i} dir="ltr" className="ltr-num">
            {part}
          </span>
        ) : (
          part
        )
      )}
    </span>
  )
}

export function Price({ value, original = 0, className = '' }) {
  const hasSale = original > 0 && original > value
  return (
    <span dir="ltr" className={`ltr-num font-medium ${className}`}>
      {formatDA(value)}
      {hasSale && (
        <span className="line-through text-muted ml-2 text-sm font-normal">{formatDA(original)}</span>
      )}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Star rating
// ---------------------------------------------------------------------------
export function Stars({ value = 0, size = 15, className = '' }) {
  const full = Math.round(value)
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} dir="ltr">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 18.6 6.1 21.3l1.2-6.6L2.5 9.5l6.6-.9z"
            fill={i < full ? '#C2A35A' : 'none'}
            stroke={i < full ? '#C2A35A' : '#C9C2B4'}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Smart image with graceful fallback (prototype placeholder)
// ---------------------------------------------------------------------------
export function SmartImage({ src, alt, className = '', style }) {
  const [err, setErr] = useState(false)
  useEffect(() => setErr(false), [src])
  if (err || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-cream to-sand ${className}`}
        style={style}
        aria-label={alt}
      >
        <span className="font-display text-charcoal/30 text-sm px-4 text-center">{alt}</span>
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setErr(true)}
      className={className}
      style={style}
    />
  )
}

// ---------------------------------------------------------------------------
// Modal
// ---------------------------------------------------------------------------
export function Modal({ open, onClose, children, className = '', align = 'center' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    document.body.classList.add('scroll-lock')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('scroll-lock')
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-[60] flex justify-center bg-charcoal/40 backdrop-blur-sm animate-fadeIn"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`relative w-full ${
          align === 'center' ? 'sm:max-w-lg my-auto' : ''
        } bg-ivory shadow-soft max-h-[92vh] overflow-y-auto ${className}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Toast (module-level pub/sub — no provider needed)
// ---------------------------------------------------------------------------
let listeners = []
export function toast(message, type = 'info') {
  listeners.forEach((l) => l(message, type))
}
export function ToastHost() {
  const [items, setItems] = useState([])
  useEffect(() => {
    const fn = (message, type) => {
      const id = Math.random().toString(36).slice(2)
      setItems((i) => [...i, { id, message, type }])
      setTimeout(() => setItems((i) => i.filter((x) => x.id !== id)), 2600)
    }
    listeners.push(fn)
    return () => {
      listeners = listeners.filter((l) => l !== fn)
    }
  }, [])
  return (
    <div className="fixed bottom-24 inset-x-0 z-[80] flex flex-col items-center gap-2 px-4 pointer-events-none">
      {items.map((it) => (
        <div
          key={it.id}
          className="animate-slideUp pointer-events-auto rounded-full bg-charcoal text-ivory text-sm px-5 py-2.5 shadow-soft"
        >
          {it.message}
        </div>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------
const I = (path) => (props) => (
  <svg
    width={props.size || 22}
    height={props.size || 22}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={props.className}
    aria-hidden="true"
  >
    {path}
  </svg>
)

export const IconStore = I(
  <>
    <path d="M3 9l1.5-5h15L21 9" />
    <path d="M4 9v10h16V9" />
    <path d="M9 19v-5h6v5" />
  </>
)
export const IconHeart = ({ filled, ...p }) => (
  <svg
    width={p.size || 22}
    height={p.size || 22}
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={p.className}
    aria-hidden="true"
  >
    <path d="M12 20s-7-4.5-9.2-9C1.3 8 2.5 4.7 5.7 4.7c2 0 3.3 1.2 4.3 2.6 1-1.4 2.3-2.6 4.3-2.6 3.2 0 4.4 3.3 2.9 6.3C19 15.5 12 20 12 20z" />
  </svg>
)
export const IconCart = I(
  <>
    <circle cx="9" cy="20" r="1.4" />
    <circle cx="18" cy="20" r="1.4" />
    <path d="M2 3h2.2l2 12.2a1.5 1.5 0 0 0 1.5 1.3h9.3a1.5 1.5 0 0 0 1.5-1.2L21 7H5.2" />
  </>
)
export const IconAdmin = I(
  <>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
  </>
)
export const IconClose = I(<path d="M6 6l12 12M18 6L6 18" />)
export const IconChevronLeft = I(<path d="M15 5l-7 7 7 7" />)
export const IconChevronRight = I(<path d="M9 5l7 7-7 7" />)
export const IconPlus = I(<path d="M12 5v14M5 12h14" />)
export const IconMinus = I(<path d="M5 12h14" />)
export const IconTrash = I(
  <>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
  </>
)
export const IconEdit = I(
  <>
    <path d="M4 20h4l10-10-4-4L4 16v4z" />
    <path d="M13.5 6.5l4 4" />
  </>
)
export const IconUp = I(<path d="M6 15l6-6 6 6" />)
export const IconDown = I(<path d="M6 9l6 6 6-6" />)
export const IconCheck = I(<path d="M5 12l5 5 9-11" />)
export const IconSearch = I(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4-4" />
  </>
)
export const IconFilter = I(
  <>
    <path d="M3 5h18M6 12h12M10 19h4" />
  </>
)
export const IconGlobe = I(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
  </>
)
export const IconWhatsApp = (p) => (
  <svg width={p.size || 20} height={p.size || 20} viewBox="0 0 24 24" fill="currentColor" className={p.className} aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2zm5.5 14.2c-.2.6-1.3 1.2-1.8 1.2-.5 0-1 .2-3.3-.7-2.8-1.1-4.6-3.8-4.7-4-.1-.2-1-1.4-1-2.8 0-1.4.7-2 .95-2.3.25-.3.5-.35.7-.35.2 0 .4 0 .6.01.2.01.4-.01.6.5.2.5.8 1.8.85 1.9.1.2.15.4 0 .65-.15.25-.2.4-.4.6-.2.2-.4.45-.6.6-.2.2-.4.4-.2.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.5 2.8 1.7.3.1.5.1.65-.05.2-.2.7-1 .9-1.3.2-.4.4-.35.7-.2.3.15 1.7.8 2 .95.3.15.6.1.8-.1.2-.2.6-.9.8-1.3.2-.4.2-.75.15-.85-.05-.1-.2-.15-.4-.25z" />
  </svg>
)
export const IconInstagram = (p) => (
  <svg width={p.size || 20} height={p.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={p.className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
)
export const IconFacebook = (p) => (
  <svg width={p.size || 20} height={p.size || 20} viewBox="0 0 24 24" fill="currentColor" className={p.className} aria-hidden="true">
    <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v6h3v-6h3l1-3h-4v-2c0-.6.4-1 1-1z" />
  </svg>
)
export const IconDownload = I(
  <>
    <path d="M12 3v12M7 11l5 5 5-5" />
    <path d="M4 20h16" />
  </>
)
export const IconArrowLeft = (p) => (
  <svg width={p.size || 22} height={p.size || 22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={p.className} aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
  </svg>
)
export const IconArrowRight = (p) => (
  <svg width={p.size || 22} height={p.size || 22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={p.className} aria-hidden="true">
    <path d="M9 5l7 7-7 7" />
  </svg>
)
