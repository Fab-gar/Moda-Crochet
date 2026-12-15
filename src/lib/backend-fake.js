// Backend de prueba: auth y catálogo en localStorage. Sin red.
// La contraseña 'mala' siempre falla (para testear el error de login).
const DB_KEY = 'tmd-fake-db'
const AUTH_KEY = 'tmd-fake-auth'
const listeners = new Set()

function readDb() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* storage corrupto o inexistente */
  }
  return null
}

function writeDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch {
    /* sin storage */
  }
}

function db() {
  let d = readDb()
  if (!d) {
    d = { seeded: false, products: [], photos: {} }
    writeDb(d)
  }
  if (!d.photos) d.photos = {}
  return d
}

function currentUser() {
  try {
    const email = localStorage.getItem(AUTH_KEY)
    return email ? { email } : null
  } catch {
    return null
  }
}

function emit() {
  const u = currentUser()
  for (const cb of listeners) cb(u)
}

export function onAuthChange(cb) {
  listeners.add(cb)
  queueMicrotask(() => cb(currentUser()))
}

export async function login(email, password) {
  await new Promise((r) => setTimeout(r, 120))
  if (!email || !password || password === 'mala') {
    const err = new Error('invalid-credential')
    err.code = 'auth/invalid-credential'
    throw err
  }
  try {
    localStorage.setItem(AUTH_KEY, email)
  } catch {
    /* sin storage */
  }
  emit()
}

export async function logout() {
  try {
    localStorage.removeItem(AUTH_KEY)
  } catch {
    /* sin storage */
  }
  emit()
}

export async function loadRemote() {
  const d = db()
  return { products: d.products, seeded: d.seeded }
}

export async function needsSeed() {
  const d = db()
  return d.products.length === 0 && !d.seeded
}

export async function seedCatalog(seed) {
  const d = db()
  d.products = seed.map((p, i) => ({ ...p, order: i }))
  d.seeded = true
  writeDb(d)
}

function photoId() {
  return 'ph' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function usedRefs(d) {
  const used = new Set()
  for (const p of d.products) {
    for (const r of [p.image, ...(p.images ?? [])]) if (r) used.add(r)
  }
  return used
}

function dropPhotos(d, refs) {
  const used = usedRefs(d)
  for (const r of refs) {
    if (r && r.startsWith('fp:') && !used.has(r)) delete d.photos[r.slice(3)]
  }
}

// photoList: lista ordenada — 'data:...' (foto nueva) o ref existente (fp:/img/…).
export async function saveProduct(fields, photoList = [], removedRefs = []) {
  const d = db()
  const images = photoList.map((item) => {
    if (item.startsWith('data:')) {
      const id = photoId()
      d.photos[id] = item
      return 'fp:' + id
    }
    return item
  })
  const product = { ...fields, image: images[0] ?? '', images }
  const i = d.products.findIndex((p) => p.slug === fields.slug)
  if (i >= 0) {
    product.order = d.products[i].order ?? Date.now()
    d.products[i] = product
  } else {
    product.order = Date.now()
    d.products.push(product)
  }
  dropPhotos(d, removedRefs)
  writeDb(d)
  return product
}

export async function deleteProduct(product) {
  const d = db()
  const refs = [...new Set([product.image, ...(product.images ?? [])])]
  d.products = d.products.filter((p) => p.slug !== product.slug)
  dropPhotos(d, refs)
  writeDb(d)
}

export async function resolvePhoto(id) {
  const b64 = db().photos[id]
  if (!b64) throw new Error('Foto no encontrada.')
  return b64
}

export async function sendMessage(data) {
  const d = db()
  d.messages = d.messages || []
  d.messages.push({ id: 'm' + Date.now(), ...data, created: Date.now() })
  writeDb(d)
}

export async function listMessages() {
  return [...(db().messages || [])].sort((a, b) => b.created - a.created)
}

export async function deleteMessage(id) {
  const d = db()
  d.messages = (d.messages || []).filter((m) => m.id !== id)
  writeDb(d)
}
