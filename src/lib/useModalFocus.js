import { useEffect } from 'react'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Keyboard access for every pop-up on the site (mobile menu, cart, product view, menu card viewer):
 * while a [aria-modal="true"] element is open, Tab and Shift+Tab stay inside it, and when it
 * closes, focus goes back to whatever opened it.
 */
export default function useModalFocus() {
  useEffect(() => {
    let opener = null
    let open = false
    const topModal = () => [...document.querySelectorAll('[aria-modal="true"]')].pop()

    const onKey = (e) => {
      if (e.key !== 'Tab') return
      const modal = topModal()
      if (!modal) return
      const items = [...modal.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (!modal.contains(document.activeElement)) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    // Remember the last thing focused outside any pop-up (the opener); restore it when the pop-up goes away.
    const track = () => {
      const now = !!topModal()
      if (!now && open && opener && document.contains(opener)) opener.focus({ preventScroll: true })
      open = now
    }
    const onFocusIn = (e) => {
      if (!e.target.closest?.('[aria-modal="true"]')) opener = e.target
    }
    const mo = new MutationObserver(track)
    mo.observe(document.body, { childList: true, subtree: true })
    document.addEventListener('keydown', onKey)
    document.addEventListener('focusin', onFocusIn)
    return () => {
      mo.disconnect()
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', onFocusIn)
    }
  }, [])
}
