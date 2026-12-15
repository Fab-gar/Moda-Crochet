// Selector de backend: VITE_BACKEND=fake usa un store en localStorage
// (tests locales); en producción se usa Firebase (Firestore + Auth).
let implPromise

function impl() {
  if (!implPromise) {
    implPromise =
      import.meta.env.VITE_BACKEND === 'fake'
        ? import('./backend-fake.js')
        : import('./backend-firebase.js')
  }
  return implPromise
}

export function onAuthChange(cb) {
  impl()
    .then((m) => m.onAuthChange(cb))
    .catch(() => cb(null))
}

export async function login(email, password) {
  return (await impl()).login(email, password)
}

export async function logout() {
  return (await impl()).logout()
}

export async function loadRemote() {
  return (await impl()).loadRemote()
}

export async function needsSeed() {
  return (await impl()).needsSeed()
}

export async function seedCatalog(seed) {
  return (await impl()).seedCatalog(seed)
}

export async function saveProduct(fields, photoList = [], removedRefs = []) {
  return (await impl()).saveProduct(fields, photoList, removedRefs)
}

export async function deleteProduct(product) {
  return (await impl()).deleteProduct(product)
}

export async function resolvePhoto(id) {
  return (await impl()).resolvePhoto(id)
}

export async function sendMessage(data) {
  return (await impl()).sendMessage(data)
}

export async function listMessages() {
  return (await impl()).listMessages()
}

export async function deleteMessage(id) {
  return (await impl()).deleteMessage(id)
}
