import { motion } from 'framer-motion'
import { Minus, Plus } from 'lucide-react'
import { rupees } from '../lib/format'

/** Fade-and-lift into view, once. Respects reduced motion through MotionConfig. */
export function Reveal({ children, delay = 0, y = 22, as = 'div', className = '', ...rest }) {
  const M = motion[as]
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </M>
  )
}

/** ½ kg / 1 kg (or pizza size) toggle. Shows the price inside each option. */
export function SizePicker({ sizes, value, onChange, name, addon = false }) {
  return (
    <div className="sizes" role="radiogroup" aria-label={`${name} size`}>
      {sizes.map((s) => (
        <button
          key={s.label}
          type="button"
          role="radio"
          aria-checked={value === s.label}
          className={`size ${value === s.label ? 'is-on' : ''}`}
          onClick={() => onChange(s.label)}
        >
          <span className="size__label">{s.label}</span>
          <span className="size__price">{addon ? '+' : ''}{rupees(s.price)}</span>
        </button>
      ))}
    </div>
  )
}

export function Qty({ value, onChange, label }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="One less">
        <Minus size={15} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= 50} aria-label="One more">
        <Plus size={15} />
      </button>
    </div>
  )
}
