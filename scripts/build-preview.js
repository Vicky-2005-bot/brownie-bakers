// Builds the owner-review preview into dist-preview/ for Netlify (static, no backend).
// Real menu and prices, WhatsApp ordering, hidden from search engines until the owner approves.
import { build } from 'vite'
import { writeFileSync } from 'node:fs'

process.env.VITE_SITE_URL = process.env.PREVIEW_URL || 'https://brownie-bakers-demo.netlify.app'
const outDir = 'dist-preview'
await build({ build: { outDir, emptyOutDir: true } })

writeFileSync(`${outDir}/_redirects`, '/*  /index.html  200\n')
writeFileSync(`${outDir}/_headers`, '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n')
writeFileSync(`${outDir}/robots.txt`, 'User-agent: *\nDisallow: /\n')
console.log(`\nPreview built in ${outDir}/`)
