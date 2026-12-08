import { useEffect, useState } from 'react'

export function useMediaQuery(query) {
  const get = () => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false)
  const [matches, setMatches] = useState(get)
  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    onChange()
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])
  return matches
}

/** True when we should run heavy scroll-linked effects (desktop, motion allowed). */
export function useRichMotion() {
  const wide = useMediaQuery('(min-width: 900px)')
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  return wide && !reduced
}

export const useReducedMotionPref = () => useMediaQuery('(prefers-reduced-motion: reduce)')
