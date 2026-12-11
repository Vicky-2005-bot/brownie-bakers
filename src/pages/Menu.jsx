import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Plus, Search, X } from 'lucide-react'
import { menu, canAddToCart } from '../data/menu'
import { shown, useCatalog } from '../lib/catalog'
import { categories, groups } from '../data/categories'
import { useCart } from '../lib/cart'
import { priceLabel, rupees } from '../lib/format'
import useSeo from '../lib/useSeo'
import { pages as seo } from '../data/seo'
import ProductCard from '../components/ProductCard'
import ProductSheet from '../components/ProductSheet'
import { DietMark } from '../components/icons'
import MenuCard from '../components/MenuCard'

const PHOTO_SECTIONS = new Set(['signature-cakes', 'nuts-cakes', 'chocolate-cakes', 'special-flavour-cakes', 'fresh-cream-cakes', 'custom-cakes'])
const DIET_SECTIONS = new Set(['burgers', 'veg-pizzas', 'non-veg-pizzas', 'veg-sandwiches', 'non-veg-sandwiches', 'fries'])

export default function Menu() {
  useSeo(seo.menu)
  const [query, setQuery] = useState('')
  const [diet, setDiet] = useState('all')
  const [open, setOpen] = useState(null)
  const { hash } = useLocation()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'card' ? 'card' : 'list'

  const { version } = useCatalog()
  const q = query.trim().toLowerCase()
  const visible = useMemo(
    () =>
      menu.filter(
        (i) =>
          shown(i) &&
          (!q || i.name.toLowerCase().includes(q) || i.category.replace(/-/g, ' ').includes(q)) &&
          (diet === 'all' || i.diet === diet)
      ),
    [q, diet, version]
  )
  const sections = categories.map((c) => ({ ...c, items: visible.filter((i) => i.category === c.id) })).filter((c) => c.items.length)

  // Open a section from a link like /menu#brownies once it has rendered.
  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(hash.slice(1))
    if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }, [hash])

  return (
    <div className="menu-page">
      <header className="menu-hero">
        <div className="wrap">
          <div className="menu-hero__art" aria-hidden="true">
            <img src="/assets/products/bar45-dark-couverture-belgium-chocolate-cake.webp" alt="" width="320" height="320" />
            <img src="/assets/products/red-velvet-cake.webp" alt="" width="320" height="320" />
            <img src="/assets/menu/burger.webp" alt="" width="320" height="320" />
          </div>
          <p className="eyebrow">The menu</p>
          <h1 className="h1">Everything on our counter, with prices</h1>
          <p className="menu-hero__lead">
            Cakes come in ½ kg and 1 kg where the menu card lists both. Prices marked “GST extra” are before GST, as printed.
          </p>
          <div className="view-tabs" role="tablist" aria-label="How to view the menu">
            <button type="button" role="tab" aria-selected={view === 'list'} className={view === 'list' ? 'is-on' : ''} onClick={() => setParams({}, { replace: true })}>
              Order online
            </button>
            <button type="button" role="tab" aria-selected={view === 'card'} className={view === 'card' ? 'is-on' : ''} onClick={() => setParams({ view: 'card' }, { replace: true })}>
              Menu card
            </button>
          </div>
        </div>
      </header>

      {view === 'card' ? (
        <MenuCard />
      ) : (
      <>

      <div className="menu-tools">
        <div className="wrap menu-tools__row">
          <label className="search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Search the menu</span>
            <input type="search" placeholder="Search cakes, pizza, brownie…" value={query} onChange={(e) => setQuery(e.target.value)} />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} /></button>
            )}
          </label>
          <div className="diet-filter" role="radiogroup" aria-label="Food type">
            {[['all', 'All'], ['veg', 'Veg'], ['non-veg', 'Non-veg']].map(([v, l]) => (
              <button key={v} type="button" role="radio" aria-checked={diet === v} className={diet === v ? 'is-on' : ''} onClick={() => setDiet(v)}>
                {v !== 'all' && <DietMark diet={v} />} {l}
              </button>
            ))}
          </div>
        </div>
        <nav className="wrap chips" aria-label="Menu sections">
          {groups.map((g) => (
            <span key={g.id} className="chips__group">
              <span className="chips__glabel">{g.label}</span>
              {categories.filter((c) => c.group === g.id).map((c) => {
                const has = sections.some((s) => s.id === c.id)
                return (
                  <a key={c.id} href={`#${c.id}`} className={`chip ${has ? '' : 'is-empty'}`} aria-disabled={!has}>
                    {c.label}
                  </a>
                )
              })}
            </span>
          ))}
        </nav>
        {diet !== 'all' && <p className="wrap menu-tools__note">Only the burgers, pizzas, sandwiches and fries are marked veg or non-veg on our menu card.</p>}
      </div>

      <div className="wrap menu-body">
        {sections.length === 0 && (
          <div className="menu-empty">
            <p>Nothing matches “{query}”.</p>
            <button type="button" className="btn btn--secondary" onClick={() => { setQuery(''); setDiet('all') }}>Show the whole menu</button>
          </div>
        )}
        {sections.map((s) => (
          <section key={s.id} id={s.id} className={`msec ${PHOTO_SECTIONS.has(s.id) ? 'msec--photos' : 'msec--list'}`} aria-labelledby={`h-${s.id}`}>
            <div className="msec__head">
              <h2 id={`h-${s.id}`} className="msec__title">{s.label}</h2>
              <span className="msec__src">menu card p. {s.pages}</span>
              {s.id === 'custom-cakes' && (
                <p className="msec__intro">
                  Most of these are design charges added to the price of your chosen cake. Send an enquiry and the branch confirms the total.{' '}
                  <Link to="/custom-cakes" className="text-link">Custom cake enquiry</Link>
                </p>
              )}
              {s.id === 'pasta' && <p className="msec__intro">The menu card shows both veg and non-veg marks on each pasta. Please tell the branch which you would like.</p>}
            </div>
            {PHOTO_SECTIONS.has(s.id) ? (
              <div className="msec__grid">
                {s.items.map((item, i) => (
                  <div key={item.id}>
                    <ProductCard item={item} onOpen={setOpen} />
                  </div>
                ))}
              </div>
            ) : (
              <ListSection section={s} onOpen={setOpen} />
            )}
          </section>
        ))}
      </div>
      </>
      )}
      <ProductSheet item={open} onClose={() => setOpen(null)} />
    </div>
  )
}

/** Printed-menu style rows with dotted leaders. Pizzas show one button per size. */
function ListSection({ section, onOpen }) {
  const { add } = useCart()
  const isPizza = section.id.includes('pizza')
  return (
    <div className={`mlist ${section.cover ? 'mlist--cover' : ''}`}>
      {section.cover && (
        <figure className="mlist__cover">
          <img loading="lazy" src={section.cover} alt="" width="400" height="300" />
          <figcaption>Photo from our menu card</figcaption>
        </figure>
      )}
      <div>
        {isPizza && (
          <p className="mlist__sizes" aria-hidden="true"><span>Regular 6"</span><span>Medium 10"</span><span>Large 12"</span></p>
        )}
        <ul className="rows">
          {section.items.map((item) => (
            <li key={item.id} className={`row ${isPizza ? 'row--pizza' : ''}`}>
              <button type="button" className="row__name" onClick={() => onOpen(item)}>
                <DietMark diet={DIET_SECTIONS.has(section.id) ? item.diet : null} />
                <span>{item.name}</span>
                {item.description && <small>{item.description}</small>}
              </button>
              <span className="row__dots" aria-hidden="true" />
              {isPizza ? (
                <span className="row__sizes">
                  {item.pricing.sizes.map((sz) => (
                    <button key={sz.label} type="button" className="row__size" disabled={!item.available} onClick={() => add(item.id, sz.label)} aria-label={`Add ${item.name}, ${sz.label}, ${rupees(sz.price)}`}>
                      <span className="row__szl">{sz.label.split(' ').pop()}</span>{rupees(sz.price)}
                    </button>
                  ))}
                </span>
              ) : (
                <>
                  <span className="row__price">{priceLabel(item)}</span>
                  {!item.available && !item.enquiry && <span className="soldout">Sold out</span>}
                  {canAddToCart(item) && (
                    <button type="button" className="row__add" onClick={() => add(item.id, null)} aria-label={`Add ${item.name} to your order`}>
                      <Plus size={16} />
                    </button>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
        {isPizza && section.items.some((i) => !i.available) && <p className="mlist__hint">Greyed-out pizzas are sold out today.</p>}
        {isPizza && <p className="mlist__hint">Tap a price to add that size.</p>}
      </div>
    </div>
  )
}
