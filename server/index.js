import { loadConfig } from './config.js'
import { createApp } from './app.js'

process.removeAllListeners('warning') // hide the node:sqlite "experimental" notice
const cfg = loadConfig()
const app = createApp(cfg)
const server = app.listen(cfg.port, () => {
  console.log(`Server ready on http://localhost:${cfg.port}  (${cfg.isProd ? 'production' : 'development'})`)
  if (cfg.isProd && !cfg.https) console.warn('Warning: SITE_URL is not https. Use HTTPS in production so sign-in cookies are secure.')
  if (!cfg.razorpay.enabled) console.log('Razorpay keys not set: online payment is hidden; pay-at-store still works.')
})

const shutdown = () => {
  server.close(() => {
    app.locals.close()
    process.exit(0)
  })
  setTimeout(() => process.exit(1), 10_000).unref()
}
process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
