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

export async function saveProduct(fields, photoDataUrl) {
  const d = db()
  let image = ''
  const images = []
  if (photoDataUrl) {
    const id = 'ph' + Date.now().toString(36)
    d.photos[id] = photoDataUrl
    image = 'fp:' + id
    images.push(image)
  }
  const product = { ...fields, image, images, order: Date.now() }
  d.products.push(product)
  writeDb(d)
  return product
}

export async function resolvePhoto(id) {
  const b64 = db().photos[id]
  if (!b64) throw new Error('Foto no encontrada.')
  return b64
}
