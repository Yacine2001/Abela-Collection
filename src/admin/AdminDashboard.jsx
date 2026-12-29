import React, { useMemo, useState } from 'react'
import { useStore } from '../store'
import { t } from '../i18n'
import {
  addDays,
  colorOf,
  formatDA,
  formatDate,
  fromISODate,
  inRange,
  startOfDay,
  startOfMonth,
  toISODate,
} from '../utils'
import { IconDownload, IconTrash, IsolatedText, toast } from '../components/ui'

const CONFIRMED = ['Confirmée', 'Livrée']
const STATUSES = ['En attente', 'Confirmée', 'Livrée', 'Annulée']
const STATUS_KEYS = {
  'En attente': 'admin_status_pending',
  'Confirmée': 'admin_status_confirmed',
  'Livrée': 'admin_status_delivered',
  'Annulée': 'admin_status_cancelled',
}
const statusLabel = (lang, status) => t(lang, STATUS_KEYS[status] || 'admin_status')
const sizeLabel = (size, lang) => (size === 'Taille Unique' ? t(lang, 'size_unique') : size)
const deliveryLabel = (lang, type) => (type === 'Domicile' ? t(lang, 'order_domicile') : t(lang, 'order_stopdesk'))

function getRange(preset, fromStr, toStr) {
  const today = startOfDay(new Date())
  if (preset === 'today') return [today, today]
  if (preset === 'yesterday') {
    const yesterday = addDays(today, -1)
    return [yesterday, yesterday]
  }
  if (preset === '7days') return [addDays(today, -6), today]
  if (preset === 'month') return [startOfMonth(today), today]
  if (fromStr && toStr) return [fromISODate(fromStr), fromISODate(toStr)]
  return [addDays(today, -6), today]
}

function previousRange(preset, [start, end]) {
  if (preset === 'month') {
    const previousStart = new Date(start.getFullYear(), start.getMonth() - 1, 1)
    const previousEnd = new Date(start.getFullYear(), start.getMonth(), 0)
    return [previousStart, previousEnd]
  }
  const days = Math.round((startOfDay(end) - startOfDay(start)) / 86400000) + 1
  return [addDays(start, -days), addDays(start, -1)]
}

function kpis(orders, start, end) {
  const filtered = orders.filter((o) => inRange(o.date, start, end))
  const confirmed = filtered.filter((o) => CONFIRMED.includes(o.status))
  return {
    total: filtered.length,
    confirmed: confirmed.length,
    revenue: confirmed.reduce((sum, o) => sum + o.total, 0),
    rate: filtered.length ? (confirmed.length / filtered.length) * 100 : 0,
  }
}

function Growth({ current, previous }) {
  const pct = previous === 0 ? (current === 0 ? 0 : 100) : ((current - previous) / previous) * 100
  const positive = pct >= 0
  return (
    <span dir="ltr" className={`inline-block ltr-num text-xs font-medium ${positive ? 'text-emerald-700' : 'text-red-600'}`}>
      {positive ? '+' : '−'}{Math.abs(pct).toFixed(1)}%
    </span>
  )
}

export default function AdminDashboard() {
  const { state, updateOrderStatus, deleteOrder } = useStore()
  const lang = state.lang
  const [preset, setPreset] = useState('7days')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const range = useMemo(() => getRange(preset, from, to), [preset, from, to])
  const previous = useMemo(() => previousRange(preset, range), [preset, range])
  const currentKpis = useMemo(() => kpis(state.orders, range[0], range[1]), [state.orders, range])
  const previousKpis = useMemo(() => kpis(state.orders, previous[0], previous[1]), [state.orders, previous])
  const dateOrders = useMemo(
    () => state.orders.filter((o) => inRange(o.date, range[0], range[1])),
    [state.orders, range]
  )
  const orders = useMemo(
    () => dateOrders.filter((o) => statusFilter === 'all' || o.status === statusFilter),
    [dateOrders, statusFilter]
  )

  const kpiCards = [
    { key: 'total', title: t(lang, 'admin_kpi_orders'), value: currentKpis.total, raw: currentKpis.total, previous: previousKpis.total },
    { key: 'confirmed', title: t(lang, 'admin_kpi_confirmed'), value: currentKpis.confirmed, raw: currentKpis.confirmed, previous: previousKpis.confirmed },
    { key: 'revenue', title: t(lang, 'admin_kpi_revenue'), value: formatDA(currentKpis.revenue), raw: currentKpis.revenue, previous: previousKpis.revenue },
    { key: 'rate', title: t(lang, 'admin_kpi_rate'), value: `${currentKpis.rate.toFixed(1)}%`, raw: currentKpis.rate, previous: previousKpis.rate },
  ]

  const exportCSV = () => {
    const confirmed = dateOrders.filter((o) => CONFIRMED.includes(o.status))
    const head = ['ID', 'Date', 'Client', 'Téléphone', 'Wilaya', 'Commune', 'Livraison', 'Produit', 'Couleur', 'Taille', 'Qté', 'Prix unitaire (DA)', 'Total (DA)', 'Statut']
    const rows = confirmed.map((o) => {
      const items = o.items || []
      const join = (fn) => items.map(fn).join(' | ')
      return [
        o.id,
        toISODate(o.date),
        o.customer,
        o.phone,
        o.wilaya,
        o.commune,
        o.deliveryType,
        join((it) => it.name),
        join((it) => it.color),
        join((it) => it.size),
        join((it) => it.qty),
        join((it) => it.price),
        o.total,
        o.status,
      ]
    })
    const csv = [head, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `abela_commandes_${toISODate(range[0])}_${toISODate(range[1])}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
    toast(t(lang, 'admin_exported'))
  }

  const presets = [
    ['today', t(lang, 'admin_today')],
    ['yesterday', t(lang, 'admin_yesterday')],
    ['7days', t(lang, 'admin_7days')],
    ['month', t(lang, 'admin_month')],
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {presets.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setPreset(id)}
            className={`px-3.5 py-2 rounded-full text-sm font-sans border transition-colors ${
              preset === id ? 'bg-charcoal text-ivory border-charcoal' : 'border-sand text-charcoal hover:border-charcoal/50'
            }`}
          >
            {label}
          </button>
        ))}
        <div className="flex flex-wrap items-center gap-1.5 ml-auto w-full sm:w-auto">
          <span className="text-xs text-muted">{t(lang, 'admin_from')}</span>
          <input
            type="date"
            aria-label={t(lang, 'admin_from')}
            dir="ltr"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value)
              setPreset('custom')
            }}
            className="px-2 py-1.5 rounded-md border border-sand text-sm"
          />
          <span className="text-xs text-muted">{t(lang, 'admin_to')}</span>
          <input
            type="date"
            aria-label={t(lang, 'admin_to')}
            dir="ltr"
            value={to}
            onChange={(e) => {
              setTo(e.target.value)
              setPreset('custom')
            }}
            className="px-2 py-1.5 rounded-md border border-sand text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpiCards.map((kpi) => (
          <div key={kpi.key} className="bg-ivory border border-sand rounded-xl p-4 shadow-soft">
            <p className="text-xs text-muted mb-1">{kpi.title}</p>
            <p dir="ltr" className="ltr-num font-display text-2xl text-charcoal">{kpi.value}</p>
            <div className="mt-1">
              <Growth current={kpi.raw} previous={kpi.previous} />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-ivory border border-sand rounded-xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 p-4 border-b border-sand flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-display text-xl text-charcoal">{t(lang, 'admin_orders')}</h3>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-2 py-1.5 rounded-md border border-sand text-sm bg-ivory">
              <option value="all">{t(lang, 'admin_all_status')}</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>{statusLabel(lang, status)}</option>
              ))}
            </select>
          </div>
          <button onClick={exportCSV} className="flex items-center gap-1.5 bg-charcoal text-ivory text-sm px-4 py-2 rounded-full hover:bg-black transition-colors">
            <IconDownload size={16} /> {t(lang, 'admin_export')}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[960px]">
            <thead>
              <tr className="text-left rtl:text-right text-xs uppercase tracking-wide text-muted border-b border-sand">
                <th className="p-3 font-medium">{t(lang, 'admin_order_id')}</th>
                <th className="p-3 font-medium">{t(lang, 'admin_date')}</th>
                <th className="p-3 font-medium">{t(lang, 'admin_customer')}</th>
                <th className="p-3 font-medium">{t(lang, 'admin_phone')}</th>
                <th className="p-3 font-medium">{t(lang, 'admin_wilaya')}</th>
                <th className="p-3 font-medium">{t(lang, 'admin_product')}</th>
                <th className="p-3 font-medium">{t(lang, 'admin_total')}</th>
                <th className="p-3 font-medium">{t(lang, 'admin_status')}</th>
                <th className="p-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-muted">{t(lang, 'admin_no_orders')}</td>
                </tr>
              )}
              {orders.map((order) => {
                const items = order.items || []
                return (
                  <tr key={order.id} className="border-b border-sand/60 hover:bg-cream/40">
                    <td className="p-3"><span dir="ltr" className="ltr-num font-medium text-charcoal">{order.id}</span></td>
                    <td className="p-3 text-muted"><IsolatedText>{formatDate(order.date, lang)}</IsolatedText></td>
                    <td className="p-3 text-charcoal">{order.customer}</td>
                    <td className="p-3"><span dir="ltr" className="ltr-num text-charcoal">{order.phone}</span></td>
                    <td className="p-3 text-charcoal">{lang === 'ar' ? order.wilayaAR || order.wilaya : order.wilaya}</td>
                    <td className="p-3 max-w-[240px]">
                      <div className="text-charcoal truncate">{items.map((item) => lang === 'ar' ? item.nameAR : item.name).join(', ')}</div>
                      <div className="text-xs text-muted">
                        {items.map((item) => `${lang === 'ar' ? colorOf(item.color).ar : colorOf(item.color).fr} / ${sizeLabel(item.size, lang)}`).join(' · ')}
                      </div>
                      <div className="text-xs text-muted"><IsolatedText>{order.commune} · {deliveryLabel(lang, order.deliveryType)}</IsolatedText></div>
                    </td>
                    <td className="p-3"><span dir="ltr" className="ltr-num font-medium text-charcoal">{formatDA(order.total)}</span></td>
                    <td className="p-3">
                      <select value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value)} className="px-2 py-1.5 rounded-md border border-sand text-sm bg-ivory">
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>{statusLabel(lang, status)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => {
                          if (window.confirm(t(lang, 'admin_confirm_delete_order'))) deleteOrder(order.id)
                        }}
                        className="text-muted hover:text-red-600 transition-colors"
                        aria-label={t(lang, 'admin_delete')}
                      >
                        <IconTrash size={18} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
