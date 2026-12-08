/**
 * Small hand-drawn marks used across the site (underline, arrow, sprig, star).
 * Drawn as wobbly single strokes on purpose, like pen marks on a printed menu.
 */

export function Underline({ className = '' }) {
  return (
    <svg className={`doodle doodle--underline ${className}`} viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
      <path d="M3 15c38-6 79-9 121-8 41 1 63 4 98 2 27-2 48-5 75-4" />
      <path d="M26 21c46-5 92-6 139-4 34 1 66 1 104-3" opacity=".55" />
    </svg>
  )
}

export function Arrow({ className = '' }) {
  return (
    <svg className={`doodle doodle--arrow ${className}`} viewBox="0 0 90 60" aria-hidden="true">
      <path d="M4 8c14 2 30 9 41 20 9 9 15 18 20 27" />
      <path d="M52 47l13 9 3-15" />
    </svg>
  )
}

export function Sprig({ className = '' }) {
  return (
    <svg className={`doodle doodle--sprig ${className}`} viewBox="0 0 60 80" aria-hidden="true">
      <path d="M30 78C29 60 30 38 34 6" />
      <path d="M31 60c-9-2-16-9-18-18 9 1 16 7 18 18zM32 44c8-3 14-10 15-19-8 2-14 9-15 19zM33 27c-7-3-11-9-12-16 7 2 11 8 12 16z" />
    </svg>
  )
}

export function Star({ className = '' }) {
  return (
    <svg className={`doodle doodle--star ${className}`} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 3c1 8 3 14 4 16 4 1 9 1 13 1-5 2-9 4-12 6 1 4 3 8 4 11-3-3-6-6-9-7-3 2-6 5-9 7 1-4 2-8 3-11-3-2-7-4-11-6 4 0 8 0 12-1 2-4 4-10 5-16z" />
    </svg>
  )
}
