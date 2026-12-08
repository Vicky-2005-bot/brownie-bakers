// Runs once a day on Netlify: deletes orders older than 12 months (see /privacy)
// and expired rate-limit entries.
import { pruneOrders } from '../lib/cleanup.mjs'
import { pruneLimits } from '../lib/ratelimit.mjs'

export const config = { schedule: '@daily' }

export default async function cleanup() {
  const orders = await pruneOrders()
  const limits = await pruneLimits()
  console.log(`cleanup: removed ${orders} old orders, ${limits} expired limits`)
}
