import { useState } from 'react'
import { isDev } from '../config/site'

/**
 * <img> with object-fit cover, lazy loading and a branded fallback
 * when the file is missing or fails to load (the site never shows a broken image).
 */
export default function SmartImage({
  src,
  alt,
  label,
  className = '',
  priority = false,
  sizes,
  width = 1200,
  height = 1500,
  style,
}) {
  const [failed, setFailed] = useState(!src)

  if (failed) {
    return (
      <div className={`img-fallback ${className}`} role="img" aria-label={alt} style={style}>
        <span className="img-fallback__mark" aria-hidden="true">B</span>
        {label && <span className="img-fallback__label">{label}</span>}
        {isDev && src && <span className="img-fallback__dev">Add photo: {src.replace('/images/', '')}</span>}
      </div>
    )
  }

  return (
    <img
      className={`smart-img ${className}`}
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      {...{ fetchpriority: priority ? 'high' : 'auto' }}
      onError={() => setFailed(true)}
      style={style}
    />
  )
}
