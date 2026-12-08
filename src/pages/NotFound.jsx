import { useEffect } from 'react'

export default function NotFound() {
  useEffect(() => { document.title = 'Page not found' }, [])
  return (
    <section className="page">
      <div className="container narrow">
        <p className="eyebrow">404</p>
        <h1 className="display-2 page__title">This page is not on the menu</h1>
        <p className="lead">The link may be old or mistyped.</p>
        <a href="/" className="btn btn--dark" style={{ marginTop: 28 }}>Back to home</a>
      </div>
    </section>
  )
}
