import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Quote, Star, X } from 'lucide-react'
import { useStore } from '../state/StoreContext'
import { api } from '../lib/api'
import Field, { Honeypot } from './Field'
import { SlideUp, StaggerContainer, StaggerItem } from './motion/Reveal'

/**
 * Real customer reviews only: submitted on the site and approved in the admin panel.
 * Hidden entirely when the reviews feature is off and there is nothing approved.
 */
export default function Testimonials() {
  const { features, business } = useStore()
  const [reviews, setReviews] = useState([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!features.reviews) return
    api('/reviews').then((r) => setReviews(r.reviews)).catch(() => {})
  }, [features.reviews])

  if (!features.reviews) return null

  return (
    <section id="reviews" className="section section--beige" aria-labelledby="reviews-title">
      <div className="container">
        <SlideUp className="section-head section-head--center">
          <p className="eyebrow">Kind Words</p>
          <h2 id="reviews-title" className="display-2">{reviews.length ? 'What our customers say' : 'Tried our bakes?'}</h2>
          <p className="lead">
            {reviews.length ? `Reviews from people who ordered from ${business.name}.` : 'We would love to hear what you thought. Your review appears here once approved.'}
          </p>
          <button className="btn btn--dark" style={{ marginTop: 24 }} onClick={() => setOpen(true)}>Write a review</button>
        </SlideUp>
        {reviews.length > 0 && (
          <StaggerContainer as="ul" className="reviews">
            {reviews.slice(0, 9).map((r) => (
              <StaggerItem as="li" key={r.id} className="review">
                <Quote size={22} aria-hidden="true" />
                <p className="review__stars" aria-label={`${r.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, i) => <Star key={i} size={15} aria-hidden="true" fill={i < r.rating ? 'currentColor' : 'none'} />)}
                </p>
                <blockquote>{r.message}</blockquote>
                <p className="review__who">{r.name}</p>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
      <AnimatePresence>{open && <ReviewDialog onClose={() => setOpen(false)} />}</AnimatePresence>
    </section>
  )
}

function ReviewDialog({ onClose }) {
  const [form, setForm] = useState({ name: '', rating: 5, message: '', website: '' })
  const [state, setState] = useState({ sending: false, error: null, fields: {}, done: null })

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const submit = async (e) => {
    e.preventDefault()
    setState({ sending: true, error: null, fields: {} })
    try {
      const r = await api('/reviews', { method: 'POST', body: form })
      setState({ sending: false, fields: {}, done: r.message })
    } catch (err) {
      setState({ sending: false, error: err.message, fields: err.fields || {} })
    }
  }

  return (
    <motion.div className="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div className="modal__card" role="dialog" aria-modal="true" aria-labelledby="review-dlg-title" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>
        <button className="modal__close" onClick={onClose} aria-label="Close"><X size={20} /></button>
        <h2 id="review-dlg-title" className="modal__title">Write a review</h2>
        {state.done ? (
          <>
            <p className="form-success" role="status">{state.done}</p>
            <button className="btn btn--dark" onClick={onClose}>Close</button>
          </>
        ) : (
          <form onSubmit={submit} noValidate className="stack">
            <fieldset className="stars-input">
              <legend className="field__label">Your rating</legend>
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className={n <= form.rating ? 'is-on' : ''}>
                  <input type="radio" name="rating" value={n} checked={form.rating === n} onChange={() => setForm((f) => ({ ...f, rating: n }))} />
                  <Star size={28} aria-hidden="true" fill={n <= form.rating ? 'currentColor' : 'none'} />
                  <span className="sr-only">{n} star{n > 1 ? 's' : ''}</span>
                </label>
              ))}
            </fieldset>
            <Field label="Your name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} autoComplete="name" autoFocus error={state.fields.name} />
            <Field as="textarea" rows={4} label="Your review" value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} error={state.fields.message} />
            <Honeypot value={form.website} onChange={(v) => setForm((f) => ({ ...f, website: v }))} />
            {state.error && !Object.keys(state.fields).length && <p className="form-error" role="alert">{state.error}</p>}
            <button className="btn btn--gold" disabled={state.sending}>{state.sending ? 'Sending…' : 'Submit review'}</button>
          </form>
        )}
      </motion.div>
    </motion.div>
  )
}
