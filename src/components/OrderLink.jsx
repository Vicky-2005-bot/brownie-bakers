import { motion } from 'framer-motion'

/**
 * A WhatsApp CTA. When no number is configured (href is null) it renders a
 * clearly labelled demo button instead of a broken link.
 */
export default function OrderLink({ href, children, className = 'btn btn--gold', ariaLabel, icon }) {
  if (!href) {
    return (
      <button type="button" className={`${className} is-demo`} disabled title="Demo: WhatsApp number not configured yet">
        {icon}
        {children}
        <span className="demo-tag">Demo</span>
      </button>
    )
  }
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={ariaLabel}
      whileTap={{ scale: 0.97 }}
    >
      {icon}
      {children}
    </motion.a>
  )
}
