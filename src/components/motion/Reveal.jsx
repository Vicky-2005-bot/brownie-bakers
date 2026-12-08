import { forwardRef } from 'react'
import { motion } from 'framer-motion'
import { fadeIn, slideUp, slideLeft, slideRight, stagger, viewportOnce } from './variants'

/** Generic once-only viewport reveal. `as` picks the element (div, section, li...). */
export function Reveal({ variants = slideUp, as = 'div', delay = 0, className, children, ...rest }) {
  const Comp = motion[as] ?? motion.div
  return (
    <Comp
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      transition={delay ? { delay } : undefined}
      {...rest}
    >
      {children}
    </Comp>
  )
}

export const FadeIn = (props) => <Reveal variants={fadeIn} {...props} />
export const SlideUp = (props) => <Reveal variants={slideUp} {...props} />
export const SlideLeft = (props) => <Reveal variants={slideLeft} {...props} />
export const SlideRight = (props) => <Reveal variants={slideRight} {...props} />

export const StaggerContainer = forwardRef(function StaggerContainer(
  { as = 'div', gap = 0.09, delay = 0, className, children, ...rest },
  ref
) {
  const Comp = motion[as] ?? motion.div
  return (
    <Comp
      ref={ref}
      className={className}
      variants={stagger(gap, delay)}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      {...rest}
    >
      {children}
    </Comp>
  )
})

export function StaggerItem({ as = 'div', variants = slideUp, className, children, ...rest }) {
  const Comp = motion[as] ?? motion.div
  return (
    <Comp className={className} variants={variants} {...rest}>
      {children}
    </Comp>
  )
}
