import { Link } from 'react-router-dom'
import useSeo from '../lib/useSeo'

export default function NotFound() {
  useSeo({ title: 'Page not found | Brownie Bakers', description: 'This page does not exist.' })
  return (
    <div className="page wrap page--narrow notfound">
      <p className="hand notfound__hand">oops, crumbs</p>
      <h1 className="h1">This page isn't on the counter</h1>
      <p className="lead">The link may be old or mistyped.</p>
      <div className="stack-actions">
        <Link to="/" className="btn btn--accent">Back to home</Link>
        <Link to="/menu" className="btn btn--outline">See the menu</Link>
      </div>
    </div>
  )
}
