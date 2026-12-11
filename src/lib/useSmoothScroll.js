import { useEffect } from 'react'
import Lenis from 'lenis'

/** Lenis smooth scrolling for the storefront. Off with reduced motion; modals and the cart scroll natively. */
export default function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({
      lerp: 0.11,
      prevent: (node) => !!node.closest?.('.overlay, .viewer, .nav-sheet, .chips, .rail'),
    })
    let id = requestAnimationFrame(function raf(t) { lenis.raf(t); id = requestAnimationFrame(raf) })
    window.__lenis = lenis
    return () => { cancelAnimationFrame(id); lenis.destroy(); delete window.__lenis }
  }, [])
}
