import { resolvePhoto } from '../lib/backend.js'

const cache = new Map()

// Devuelve una promesa con la URL final: las rutas 'fp:<id>' se resuelven
// desde Firestore (lazy, con cache); el resto pasa tal cual.
export function resolveImg(url) {
  if (!url) return Promise.resolve('')
  if (!url.startsWith('fp:')) return Promise.resolve(url)
  const id = url.slice(3)
  if (!cache.has(id)) cache.set(id, resolvePhoto(id))
  return cache.get(id)
}
