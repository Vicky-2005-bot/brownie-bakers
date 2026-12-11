import { useEffect } from 'react'

/** Adds .is-in to every .reveal element as it scrolls into view, once. Watches for elements that
 *  pages (loaded on demand) add later. */
export default function useReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document.documentElement.classList.add('no-io')
      return
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    const seen = new WeakSet()
    const scan = () => document.querySelectorAll('.reveal:not(.is-in)').forEach((el) => { if (!seen.has(el)) { seen.add(el); io.observe(el) } })
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.getElementById('root'), { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
}
