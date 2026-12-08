// Builds the static owner-preview demo into dist-demo/ for Netlify (no backend).
// Sample prices, stock photos, orders not sent, hidden from search engines.
import { build } from 'vite'
import { writeFileSync } from 'node:fs'

process.env.VITE_DEMO = '1'
const outDir = 'dist-demo'
await build({ build: { outDir, emptyOutDir: true } })

// Netlify: send every path to the single-page app, keep the demo out of search results.
writeFileSync(`${outDir}/_redirects`, '/*  /index.html  200\n')
writeFileSync(`${outDir}/_headers`, '/*\n  X-Robots-Tag: noindex, nofollow\n')
writeFileSync(`${outDir}/robots.txt`, 'User-agent: *\nDisallow: /\n')
console.log(`\nDemo built in ${outDir}/`)
