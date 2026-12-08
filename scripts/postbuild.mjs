// Runs after `vite build`. Gives every public page its own static HTML file with the right
// title, description, canonical and Open Graph tags (so search engines and WhatsApp/Instagram
// link previews see them without running JavaScript), then writes sitemap.xml, robots.txt and
// the Netlify routing rules. NOINDEX=1 keeps the whole site out of search (owner preview).
import { readFileSync, writeFileSync } from 'node:fs'
import { loadEnv } from 'vite'
import { pages } from '../src/data/seo.js'

const env = { ...loadEnv('production', process.cwd(), ''), ...process.env }
const SITE = (env.VITE_SITE_URL || '').replace(/\/+$/, '')
const NOINDEX = env.NOINDEX === '1' || env.NOINDEX === 'true'
if (!/^https:\/\//.test(SITE)) {
  if (env.NETLIFY === 'true') {
    console.error('postbuild: set VITE_SITE_URL to the https address of the site in Netlify (Site settings > Environment variables).')
    process.exit(1)
  }
  console.warn('postbuild: VITE_SITE_URL is not an https URL; canonicals will point at it (fine for local builds).')
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const template = readFileSync('dist/index.html', 'utf8')

function render(page) {
  const url = SITE + page.path
  let html = template
    .replace(/<title>.*?<\/title>/s, `<title>${esc(page.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(page.description)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(page.title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(page.description)}`)
  if (page.path !== '/') html = html.replace(/\s*<link rel="preload" as="image"[^>]*>/, '')
  if (NOINDEX || page.noindex) html = html.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n    <meta name="robots" content="noindex" />')
  return html
}

for (const page of Object.values(pages)) {
  // /menu -> dist/menu.html: Netlify serves it at /menu with no trailing-slash redirect, matching the canonical.
  writeFileSync(page.path === '/' ? 'dist/index.html' : `dist${page.path}.html`, render(page))
}

// Pages that are files are served as they are; /admin is the app shell; anything else is a real 404.
writeFileSync('dist/_redirects', ['/admin    /index.html  200', '/admin/*  /index.html  200', '/*        /index.html  404', ''].join('\n'))

const indexable = Object.values(pages).filter((p) => !p.noindex)
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable
    .map((p) => `  <url><loc>${SITE}${p.path}</loc></url>`)
    .join('\n')}\n</urlset>\n`
)

writeFileSync(
  'dist/robots.txt',
  NOINDEX
    ? 'User-agent: *\nDisallow: /\n'
    : readFileSync('public/robots.txt', 'utf8').replace(/^Sitemap:.*$/m, `Sitemap: ${SITE}/sitemap.xml`)
)
// Content-Security-Policy for the built site only (the dev server needs an inline script, so it's not in netlify.toml).
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'"
writeFileSync('dist/_headers', `/*\n  Content-Security-Policy: ${CSP}\n${NOINDEX ? '  X-Robots-Tag: noindex, nofollow\n' : ''}`)

console.log(`postbuild: ${Object.keys(pages).length} pages, sitemap for ${SITE}${NOINDEX ? ' (NOINDEX: hidden from search)' : ''}`)
