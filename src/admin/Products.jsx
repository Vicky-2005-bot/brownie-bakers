import { useRef, useState } from 'react'
import { ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react'
import { rupees } from '../lib/api'
import Field from '../components/Field'
import SmartImage from '../components/SmartImage'
import { useApi, mutate, PageHead, Loading, ErrorNote, Toast, Toggle } from './ui'

const blank = { name: '', description: '', category: '', price: '', image: '', available: true, featured: false, sort: 0 }

export default function Products() {
  const { data, loading, error, reload } = useApi('/admin/products')
  const [editing, setEditing] = useState(null)
  const [cats, setCats] = useState(false)
  const [toast, setToast] = useState('')

  const quick = async (p, patch, msg) => {
    try {
      await mutate(`/admin/products/${p.id}`, { method: 'PUT', body: toBody({ ...p, ...patch, category: p.category || '' }) })
      setToast(msg)
      reload()
    } catch (e) {
      setToast(e.message)
    }
  }
  const remove = async (p) => {
    if (!confirm(`Remove “${p.name}” from the menu? Past orders keep their record.`)) return
    await mutate(`/admin/products/${p.id}`, { method: 'DELETE' })
    setToast('Item removed')
    reload()
  }

  if (loading && !data) return <Loading />
  if (error) return <ErrorNote>{error}</ErrorNote>
  const catLabel = Object.fromEntries(data.categories.map((c) => [c.id, c.label]))

  return (
    <>
      <PageHead title="Menu & prices">
        <button className="btn btn--outline btn--sm" onClick={() => setCats(true)}>Categories</button>
        <button className="btn btn--dark btn--sm" onClick={() => setEditing({ ...blank, category: data.categories[0]?.id || '' })}><Plus size={16} aria-hidden="true" /> Add item</button>
      </PageHead>
      <p className="a-muted a-intro">Items with a price can be ordered online. Leave the price empty for made-to-order items: customers will enquire on WhatsApp instead.</p>
      <div className="a-table-wrap a-card a-card--flush">
        <table className="a-table">
          <thead><tr><th></th><th>Item</th><th>Category</th><th className="num">Price</th><th>Available</th><th>Bestseller</th><th></th></tr></thead>
          <tbody>
            {data.products.map((p) => (
              <tr key={p.id}>
                <td className="a-thumb"><SmartImage src={p.image} alt="" width={56} height={56} /></td>
                <td><strong>{p.name}</strong>{!p.verified && <span className="a-flag">placeholder, confirm</span>}<br /><span className="a-muted a-clamp">{p.description}</span></td>
                <td>{catLabel[p.category] || '—'}</td>
                <td className="num">{p.pricePaise != null ? rupees(p.pricePaise) : <span className="a-muted">On request</span>}</td>
                <td><Toggle checked={p.available} onChange={(v) => quick(p, { available: v }, v ? 'Marked available' : 'Marked sold out')} label={<span className="sr-only">Available</span>} /></td>
                <td><Toggle checked={p.featured} onChange={(v) => quick(p, { featured: v }, v ? 'Shown in bestsellers' : 'Removed from bestsellers')} label={<span className="sr-only">Bestseller</span>} /></td>
                <td className="a-actions">
                  <button className="icon-btn" onClick={() => setEditing({ ...p, price: p.price ?? '', category: p.category || '', image: p.image || '' })} aria-label={`Edit ${p.name}`}><Pencil size={16} /></button>
                  <button className="icon-btn" onClick={() => remove(p)} aria-label={`Remove ${p.name}`}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && <Editor item={editing} categories={data.categories} onClose={() => setEditing(null)} onSaved={(m) => { setEditing(null); setToast(m); reload() }} />}
      {cats && <CategoryEditor categories={data.categories} onClose={() => setCats(false)} onSaved={() => { setCats(false); setToast('Categories saved'); reload() }} />}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  )
}

const toBody = (f) => ({
  name: f.name,
  description: f.description || '',
  category: f.category || null,
  price: f.price === '' || f.price == null ? null : Number(f.price),
  image: f.image || null,
  available: Boolean(f.available),
  featured: Boolean(f.featured),
  sort: Number(f.sort) || 0,
})

function Editor({ item, categories, onClose, onSaved }) {
  const [f, setF] = useState(item)
  const [state, setState] = useState({ busy: false, error: null, fields: {}, uploading: false })
  const fileRef = useRef(null)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const upload = async (file) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) return setState((s) => ({ ...s, error: 'Image must be under 5 MB.' }))
    setState((s) => ({ ...s, uploading: true, error: null }))
    try {
      const r = await mutate('/admin/uploads', { method: 'POST', raw: file, headers: { 'Content-Type': file.type } })
      setF((x) => ({ ...x, image: r.url }))
      setState((s) => ({ ...s, uploading: false }))
    } catch (e) {
      setState((s) => ({ ...s, uploading: false, error: e.message }))
    }
  }

  const save = async (e) => {
    e.preventDefault()
    setState((s) => ({ ...s, busy: true, error: null, fields: {} }))
    try {
      if (f.id) await mutate(`/admin/products/${f.id}`, { method: 'PUT', body: toBody(f) })
      else await mutate('/admin/products', { method: 'POST', body: toBody(f) })
      onSaved(f.id ? 'Item saved' : 'Item added')
    } catch (err) {
      setState((s) => ({ ...s, busy: false, error: err.message, fields: err.fields || {} }))
    }
  }

  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal__card a-modal" role="dialog" aria-modal="true" aria-label={f.id ? 'Edit item' : 'Add item'} onSubmit={save} noValidate>
        <button type="button" className="modal__close" onClick={onClose} aria-label="Close"><X size={20} /></button>
        <h2 className="modal__title">{f.id ? 'Edit item' : 'Add item'}</h2>
        <div className="a-upload">
          <div className="a-upload__preview">{f.image ? <SmartImage src={f.image} alt="" width={160} height={160} /> : <ImagePlus size={28} aria-hidden="true" />}</div>
          <div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => upload(e.target.files[0])} />
            <button type="button" className="btn btn--outline btn--sm" onClick={() => fileRef.current.click()} disabled={state.uploading}>
              {state.uploading ? 'Uploading…' : f.image ? 'Replace photo' : 'Upload photo'}
            </button>
            {f.image && <button type="button" className="a-link" onClick={() => setF({ ...f, image: '' })}>Remove</button>}
            <p className="field__hint">JPG, PNG or WebP, up to 5 MB. Square or portrait looks best.</p>
            {state.fields.image && <p className="field__error">{state.fields.image}</p>}
          </div>
        </div>
        <Field label="Name" value={f.name} onChange={set('name')} error={state.fields.name} autoFocus />
        <Field as="textarea" rows={3} label="Description" value={f.description} onChange={set('description')} error={state.fields.description} />
        <div className="form-row">
          <Field label="Category" error={state.fields.category}>
            {(p) => (
              <select className="field__control" value={f.category} onChange={set('category')} {...p}>
                <option value="">No category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            )}
          </Field>
          <Field label="Price (₹)" type="number" min="0" step="0.5" inputMode="decimal" value={f.price} onChange={set('price')} error={state.fields.price} hint="Leave empty for “Price on request”." />
        </div>
        <div className="a-row a-row--gap">
          <Toggle checked={f.available} onChange={(v) => setF({ ...f, available: v })} label="Available today" />
          <Toggle checked={f.featured} onChange={(v) => setF({ ...f, featured: v })} label="Show in bestsellers" />
        </div>
        <Field label="Sort order" type="number" min="0" value={f.sort} onChange={set('sort')} hint="Lower numbers appear first." />
        {state.error && <ErrorNote>{state.error}</ErrorNote>}
        <div className="a-row a-row--end">
          <button type="button" className="btn btn--outline" onClick={onClose}>Cancel</button>
          <button className="btn btn--dark" disabled={state.busy || state.uploading}>{state.busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  )
}

function CategoryEditor({ categories, onClose, onSaved }) {
  const [list, setList] = useState(categories)
  const [err, setErr] = useState(null)
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30)
  const save = async (e) => {
    e.preventDefault()
    try {
      await mutate('/admin/categories', { method: 'PUT', body: list.filter((c) => c.label.trim()).map((c) => ({ id: c.id || slug(c.label), label: c.label.trim() })) })
      onSaved()
    } catch (e2) {
      setErr(e2.message)
    }
  }
  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal__card a-modal" role="dialog" aria-modal="true" aria-label="Categories" onSubmit={save}>
        <button type="button" className="modal__close" onClick={onClose} aria-label="Close"><X size={20} /></button>
        <h2 className="modal__title">Menu categories</h2>
        <p className="a-muted">These become the filter tabs on the menu. Removing one leaves its items uncategorised.</p>
        <ul className="stack" style={{ margin: '16px 0' }}>
          {list.map((c, i) => (
            <li key={i} className="a-row">
              <input className="field__control" value={c.label} aria-label={`Category ${i + 1}`} onChange={(e) => setList(list.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
              <button type="button" className="icon-btn" onClick={() => setList(list.filter((_, j) => j !== i))} aria-label="Remove category"><Trash2 size={16} /></button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn--outline btn--sm" onClick={() => setList([...list, { id: '', label: '' }])}><Plus size={15} aria-hidden="true" /> Add category</button>
        <ErrorNote>{err}</ErrorNote>
        <div className="a-row a-row--end" style={{ marginTop: 20 }}>
          <button type="button" className="btn btn--outline" onClick={onClose}>Cancel</button>
          <button className="btn btn--dark">Save</button>
        </div>
      </form>
    </div>
  )
}
