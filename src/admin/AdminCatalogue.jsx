import React, { useState } from 'react'
import { useStore } from '../store'
import { t } from '../i18n'
import { COLOR_LIST, formatDA, uid } from '../utils'
import {
  Modal,
  SmartImage,
  IconPlus,
  IconTrash,
  IconEdit,
  IconUp,
  IconDown,
  IconClose,
  IconCheck,
  toast,
} from '../components/ui'
import { imageFileToDataUrl } from './imageUpload'

const IMAGE_PRESETS = [
  '/images/catalog/p1-ivoire.jpg', '/images/catalog/p2-vert.jpg',
  '/images/catalog/p3-noir.jpg', '/images/catalog/p4-bleu.jpg',
  '/images/catalog/p5-beige.jpg', '/images/catalog/p6-champagne.jpg',
  '/images/catalog/p7-bordeaux.jpg', '/images/catalog/p8-rose.jpg',
  '/images/catalog/p9-navy.jpg', '/images/catalog/p10-blanc.jpg',
]

export default function AdminCatalogue() {
  const { state, addCategory, updateCategory, deleteCategory, reorderCategory, addProduct, updateProduct, deleteProduct } = useStore()
  const lang = state.lang
  const [catForm, setCatForm] = useState(false)
  const [catDraft, setCatDraft] = useState({ fr: '', ar: '' })
  const [editing, setEditing] = useState(null)
  const cats = [...state.categories].sort((a, b) => a.order - b.order)

  const saveCat = () => {
    if (!catDraft.fr.trim()) {
      toast(t(lang, 'required'))
      return
    }
    addCategory({ fr: catDraft.fr.trim(), ar: catDraft.ar.trim() || catDraft.fr.trim() })
    setCatDraft({ fr: '', ar: '' })
    setCatForm(false)
    toast(t(lang, 'toast_saved'))
  }

  return (
    <div className="space-y-10">
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-2xl text-charcoal">{t(lang, 'admin_cat_title')}</h3>
          <button onClick={() => setCatForm((value) => !value)} className="flex items-center gap-1.5 bg-charcoal text-ivory text-sm px-4 py-2 rounded-full hover:bg-black">
            <IconPlus size={16} /> {t(lang, 'admin_new_category')}
          </button>
        </div>
        {catForm && (
          <div className="bg-cream/60 rounded-lg p-4 mb-3 flex flex-wrap gap-3 items-end">
            <input value={catDraft.fr} onChange={(e) => setCatDraft({ ...catDraft, fr: e.target.value })} placeholder={t(lang, 'admin_cat_fr')} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm flex-1 min-w-[150px]" />
            <input value={catDraft.ar} onChange={(e) => setCatDraft({ ...catDraft, ar: e.target.value })} placeholder={t(lang, 'admin_cat_ar')} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm flex-1 min-w-[150px]" />
            <button onClick={saveCat} className="bg-charcoal text-ivory text-sm px-4 py-2 rounded-full">{t(lang, 'admin_save')}</button>
            <button onClick={() => setCatForm(false)} className="text-sm px-3 py-2 text-muted">{t(lang, 'admin_cancel')}</button>
          </div>
        )}
        <div className="space-y-2">
          {cats.map((category) => (
            <CategoryRow
              key={category.id}
              cat={category}
              lang={lang}
              canDelete={cats.length > 1}
              onUp={() => reorderCategory(category.id, -1)}
              onDown={() => reorderCategory(category.id, 1)}
              onDelete={() => {
                if (window.confirm(t(lang, 'admin_confirm_delete'))) deleteCategory(category.id)
              }}
              onEdit={(fr, ar) => updateCategory(category.id, { fr, ar })}
            />
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-2xl text-charcoal">{t(lang, 'admin_products_title')}</h3>
          <button onClick={() => setEditing('new')} className="flex items-center gap-1.5 bg-charcoal text-ivory text-sm px-4 py-2 rounded-full hover:bg-black">
            <IconPlus size={16} /> {t(lang, 'admin_new_product')}
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {state.products.map((product) => {
            const category = state.categories.find((c) => c.id === product.categoryId)
            return (
              <div key={product.id} className="bg-ivory border border-sand rounded-xl p-3 flex gap-3">
                <div className="w-16 h-20 rounded-sm overflow-hidden bg-cream shrink-0">
                  <SmartImage src={product.baseImage} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display text-lg leading-tight truncate">{lang === 'ar' ? product.nameAR : product.nameFR}</p>
                  <p dir="ltr" className="text-xs text-muted ltr-num">
                    {formatDA(product.originalPrice)}{product.salePrice > 0 ? ` · ${formatDA(product.salePrice)}` : ''}
                  </p>
                  <p className="text-xs text-muted">
                    {lang === 'ar' ? category?.ar : category?.fr} · {product.stock === 'out' ? t(lang, 'admin_out_stock') : t(lang, 'admin_in_stock')}
                  </p>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => setEditing(product)} className="text-xs flex items-center gap-1 text-charcoal hover:underline">
                      <IconEdit size={14} /> {t(lang, 'admin_edit')}
                    </button>
                    <button onClick={() => { if (window.confirm(t(lang, 'admin_confirm_delete'))) deleteProduct(product.id) }} className="text-xs flex items-center gap-1 text-muted hover:text-red-600">
                      <IconTrash size={14} /> {t(lang, 'admin_delete2')}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {editing && (
        <ProductForm
          key={editing === 'new' ? 'new' : editing.id}
          product={editing === 'new' ? null : editing}
          lang={lang}
          onClose={() => setEditing(null)}
          onSave={(data) => {
            if (editing === 'new') addProduct(data)
            else updateProduct(editing.id, data)
            setEditing(null)
            toast(t(lang, 'toast_saved'))
          }}
        />
      )}
    </div>
  )
}

function CategoryRow({ cat, lang, canDelete, onUp, onDown, onDelete, onEdit }) {
  const [edit, setEdit] = useState(false)
  const [draft, setDraft] = useState({ fr: cat.fr, ar: cat.ar })
  const saveEdit = () => {
    if (!draft.fr.trim()) {
      toast(t(lang, 'required'))
      return
    }
    onEdit(draft.fr.trim(), draft.ar.trim() || draft.fr.trim())
    setEdit(false)
  }
  return (
    <div className="flex items-center gap-3 bg-ivory border border-sand rounded-lg px-4 py-2.5">
      {edit ? (
        <div className="flex flex-1 gap-2 flex-wrap">
          <input value={draft.fr} onChange={(e) => setDraft({ ...draft, fr: e.target.value })} className="flex-1 min-w-[120px] px-2 py-1 rounded border border-sand text-sm" />
          <input value={draft.ar} onChange={(e) => setDraft({ ...draft, ar: e.target.value })} className="flex-1 min-w-[120px] px-2 py-1 rounded border border-sand text-sm" />
          <button onClick={saveEdit} className="text-sm px-2 text-charcoal" aria-label={t(lang, 'admin_save')}>
            <IconCheck size={16} />
          </button>
        </div>
      ) : (
        <div className="flex-1 min-w-0">
          <span className="font-sans text-charcoal">{cat.fr}</span>
          <span className="text-muted text-sm mr-2 rtl:ml-2 rtl:mr-0"> · {cat.ar}</span>
        </div>
      )}
      <button onClick={onUp} className="text-muted hover:text-charcoal" aria-label={t(lang, 'admin_up')}><IconUp size={18} /></button>
      <button onClick={onDown} className="text-muted hover:text-charcoal" aria-label={t(lang, 'admin_down')}><IconDown size={18} /></button>
      {!edit && <button onClick={() => setEdit(true)} className="text-muted hover:text-charcoal" aria-label={t(lang, 'admin_edit')}><IconEdit size={16} /></button>}
      <button onClick={onDelete} disabled={!canDelete} className="text-muted hover:text-red-600 disabled:opacity-30 disabled:cursor-not-allowed" aria-label={t(lang, 'admin_delete')}><IconTrash size={16} /></button>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Product editor: each image row owns its URL/upload and color variant.
// ---------------------------------------------------------------------------
function ProductForm({ product, lang, onClose, onSave }) {
  const { state } = useStore()
  const [uploading, setUploading] = useState(null)
  const [form, setForm] = useState(() => ({
    nameFR: product?.nameFR || '',
    nameAR: product?.nameAR || '',
    descFR: product?.descFR || '',
    descAR: product?.descAR || '',
    categoryId: product?.categoryId || state.categories[0]?.id || '',
    originalPrice: product?.originalPrice || '',
    salePrice: product?.salePrice || 0,
    sizes: (product?.sizes || ['S', 'M', 'L', 'XL']).join(', '),
    stock: product?.stock || 'in',
    isNew: product?.isNew || false,
    images: product?.images?.length
      ? product.images.map((image) => ({ ...image, id: image.id || uid('img') }))
      : [{ id: uid('img'), url: product?.baseImage || IMAGE_PRESETS[0], color: product?.colors?.[0] || 'ivoire' }],
  }))

  const set = (patch) => setForm((current) => ({ ...current, ...patch }))
  const addImage = () => set({
    images: [...form.images, { id: uid('img'), url: IMAGE_PRESETS[form.images.length % IMAGE_PRESETS.length], color: 'ivoire' }],
  })
  const updateImage = (id, patch) => setForm((current) => ({
    ...current,
    images: current.images.map((image) => image.id === id ? { ...image, ...patch } : image),
  }))
  const removeImage = (id) => {
    if (form.images.length > 1) set({ images: form.images.filter((image) => image.id !== id) })
  }
  const uploadImage = async (id, file) => {
    if (!file) return
    setUploading(id)
    try {
      const url = await imageFileToDataUrl(file)
      updateImage(id, { url })
    } catch (error) {
      toast(t(lang, 'required'))
    } finally {
      setUploading(null)
    }
  }

  const save = () => {
    const originalPrice = Number(form.originalPrice)
    const requestedSale = Number(form.salePrice)
    const images = form.images.filter((image) => image.url?.trim())
    if (!form.nameFR.trim() || !form.categoryId || !originalPrice || originalPrice <= 0 || !images.length) {
      toast(t(lang, 'required'))
      return
    }
    const colors = [...new Set(images.map((image) => image.color).filter(Boolean))]
    if (!colors.length) {
      toast(t(lang, 'required'))
      return
    }
    const sizes = form.sizes.split(',').map((size) => size.trim()).filter(Boolean)
    onSave({
      id: product?.id || uid('p'),
      categoryId: form.categoryId,
      isNew: form.isNew,
      nameFR: form.nameFR.trim(),
      nameAR: form.nameAR.trim() || form.nameFR.trim(),
      descFR: form.descFR.trim(),
      descAR: form.descAR.trim() || form.descFR.trim(),
      originalPrice,
      salePrice: requestedSale > 0 && requestedSale < originalPrice ? requestedSale : 0,
      colors,
      sizes: sizes.length ? sizes : ['Taille Unique'],
      stock: form.stock,
      baseImage: images[0].url,
      images,
      reviews: product?.reviews || [],
    })
  }

  return (
    <Modal open onClose={onClose} className="sm:max-w-2xl w-full rounded-xl">
      <div className="sticky top-0 bg-ivory border-b border-sand px-5 py-3 flex items-center justify-between">
        <h3 className="font-display text-xl text-charcoal">{product ? t(lang, 'admin_edit') : t(lang, 'admin_new_product')}</h3>
        <button onClick={onClose} aria-label="Close"><IconClose size={22} /></button>
      </div>
      <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
        <div className="grid sm:grid-cols-2 gap-3">
          <input value={form.nameFR} onChange={(e) => set({ nameFR: e.target.value })} placeholder={t(lang, 'admin_product_fr')} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm" />
          <input value={form.nameAR} onChange={(e) => set({ nameAR: e.target.value })} placeholder={t(lang, 'admin_product_ar')} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm" />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <textarea value={form.descFR} onChange={(e) => set({ descFR: e.target.value })} placeholder={t(lang, 'admin_description_fr')} rows={2} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm" />
          <textarea value={form.descAR} onChange={(e) => set({ descAR: e.target.value })} placeholder={t(lang, 'admin_description_ar')} rows={2} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm" />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <select value={form.categoryId} onChange={(e) => set({ categoryId: e.target.value })} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm">
            {state.categories.map((category) => <option key={category.id} value={category.id}>{lang === 'ar' ? category.ar : category.fr}</option>)}
          </select>
          <select value={form.stock} onChange={(e) => set({ stock: e.target.value })} className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm">
            <option value="in">{t(lang, 'admin_in_stock')}</option>
            <option value="out">{t(lang, 'admin_out_stock')}</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-muted flex flex-col gap-1">
            {t(lang, 'admin_original_price')}
            <input value={form.originalPrice} onChange={(e) => set({ originalPrice: e.target.value })} type="number" min="0" dir="ltr" className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm ltr-num" />
          </label>
          <label className="text-xs text-muted flex flex-col gap-1">
            {t(lang, 'admin_sale_price')}
            <input value={form.salePrice} onChange={(e) => set({ salePrice: e.target.value })} type="number" min="0" dir="ltr" className="px-3 py-2 rounded-md border border-sand bg-ivory text-sm ltr-num" />
          </label>
        </div>
        <div>
          <span className="text-xs text-muted">{t(lang, 'admin_sizes')}</span>
          <input value={form.sizes} onChange={(e) => set({ sizes: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-md border border-sand bg-ivory text-sm" />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted">{t(lang, 'admin_images')}</span>
            <button onClick={addImage} className="text-xs flex items-center gap-1 text-charcoal hover:underline"><IconPlus size={14} /> {t(lang, 'admin_add_image')}</button>
          </div>
          <datalist id="product-image-presets">{IMAGE_PRESETS.map((path) => <option key={path} value={path} />)}</datalist>
          <div className="space-y-2">
            {form.images.map((image) => (
              <div key={image.id} className="flex items-center gap-2 flex-wrap bg-cream/40 rounded-md p-2">
                <div className="w-12 h-14 rounded-sm overflow-hidden bg-cream shrink-0">
                  <SmartImage src={image.url} alt="" className="w-full h-full object-cover" />
                </div>
                <input list="product-image-presets" value={image.url} onChange={(e) => updateImage(image.id, { url: e.target.value })} placeholder={t(lang, 'admin_image_url')} dir="ltr"
                className="flex-1 min-w-[150px] px-2 py-1.5 rounded border border-sand text-sm ltr-num" />
                <select value={image.color} onChange={(e) => updateImage(image.id, { color: e.target.value })} className="px-2 py-1.5 rounded border border-sand text-sm bg-ivory">
                  {COLOR_LIST.map((color) => <option key={color.id} value={color.id}>{lang === 'ar' ? color.ar : color.fr}</option>)}
                </select>
                <label className="text-xs px-2 py-1.5 rounded border border-sand text-charcoal cursor-pointer hover:border-charcoal">
                  <input type="file" accept="image/*" className="hidden" disabled={uploading === image.id} onChange={(e) => { uploadImage(image.id, e.target.files?.[0]); e.target.value = '' }} />
                  {uploading === image.id ? '…' : t(lang, 'admin_upload_image')}
                </label>
                <button onClick={() => removeImage(image.id)} disabled={form.images.length === 1} className="text-muted hover:text-red-600 disabled:opacity-30" aria-label={t(lang, 'admin_delete2')}><IconTrash size={16} /></button>
              </div>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.isNew} onChange={(e) => set({ isNew: e.target.checked })} />
          {t(lang, 'admin_is_new')}
        </label>
      </div>
      <div className="sticky bottom-0 bg-ivory border-t border-sand p-4 flex gap-2">
        <button onClick={save} className="flex-1 bg-charcoal text-ivory text-sm py-3 rounded-full hover:bg-black">{t(lang, 'admin_save')}</button>
        <button onClick={onClose} className="px-5 py-3 rounded-full border border-sand text-sm">{t(lang, 'admin_cancel')}</button>
      </div>
    </Modal>
  )
}
