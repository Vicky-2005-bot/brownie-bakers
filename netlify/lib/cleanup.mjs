import { listKeys, remove } from './store.mjs'

/** Privacy policy: orders and enquiries are kept for 12 months, then deleted. */
export async function pruneOrders() {
  const cutoff = Date.now() - 365 * 24 * 3600_000
  const old = (await listKeys('orders/')).filter((k) => Number(k.slice(7, k.indexOf('-'))) < cutoff)
  await Promise.all(old.map((k) => remove(k)))
  return old.length
}
