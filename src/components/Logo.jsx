import { useStore } from '../state/StoreContext'

/** Brand logo (round badge) with the business name beside it. */
export default function Logo({ light = false, showName = true, size = 52, href = '/' }) {
  const { business } = useStore()
  return (
    <a href={href} className={`logo ${light ? 'logo--light' : ''}`} aria-label={`${business.name}, home`}>
      <img src="/brand/logo-96.png" srcSet="/brand/logo-96.png 1x, /brand/logo-192.png 2x" width={size} height={size} alt="" className="logo__img" />
      {showName && (
        <span className="logo__text" aria-hidden="true">
          <span className="wordmark__main">{business.name.split(' ')[0]}</span>
          <span className="wordmark__sub">{business.name.split(' ').slice(1).join(' ')}</span>
        </span>
      )}
    </a>
  )
}
