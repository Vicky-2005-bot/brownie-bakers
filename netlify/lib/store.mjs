// Netlify Blobs is the database: one strongly consistent store for the bakery.
// Keys: admins, catalog, settings, orders/<time>-<ref>, rl/<bucket>/<id>, qr
import { getStore } from '@netlify/blobs'

const store = () => getStore({ name: 'bakery', consistency: 'strong' })

export async function getJSON(key, fallback = null) {
  const v = await store().get(key, { type: 'json' })
  return v ?? fallback
}
export const setJSON = (key, value) => store().setJSON(key, value)
export const remove = (key) => store().delete(key)

export async function listKeys(prefix) {
  const { blobs } = await store().list({ prefix })
  return blobs.map((b) => b.key)
}

export async function getBinary(key) {
  const r = await store().getWithMetadata(key, { type: 'arrayBuffer' })
  return r ? { data: r.data, metadata: r.metadata } : null
}
export const setBinary = (key, data, metadata) => store().set(key, data, { metadata })
