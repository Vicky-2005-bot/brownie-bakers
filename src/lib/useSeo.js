import { useEffect } from 'react'

const SITE = import.meta.env.VITE_SITE_URL || ''

function setMeta(selector, attr, value) {
  const el = document.head.querySelector(selector)
  if (el) el.setAttribute(attr, value)
}

/** Per-page title, description and canonical URL (the static tags live in index.html). */
export default function useSeo({ title, description, path }) {
  useEffect(() => {
    document.title = title
    if (description) {
      setMeta('meta[name="description"]', 'content', description)
      setMeta('meta[property="og:description"]', 'content', description)
    }
    setMeta('meta[property="og:title"]', 'content', title)
    if (path != null) {
      setMeta('link[rel="canonical"]', 'href', `${SITE}${path}`)
      setMeta('meta[property="og:url"]', 'content', `${SITE}${path}`)
    }
  }, [title, description, path])
}
