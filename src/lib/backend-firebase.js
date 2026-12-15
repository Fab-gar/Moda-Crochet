import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore'
import { firebaseConfig } from './firebase-config.js'

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const db = getFirestore(app)

export function onAuthChange(cb) {
  onAuthStateChanged(auth, cb)
}

export async function login(email, password) {
  await signInWithEmailAndPassword(auth, email, password)
}

export async function logout() {
  await signOut(auth)
}

export async function loadRemote() {
  const [snap, meta] = await Promise.all([
    getDocs(collection(db, 'products')),
    getDoc(doc(db, 'meta', 'seeded')),
  ])
  return {
    products: snap.docs.map((d) => d.data()),
    seeded: meta.exists(),
  }
}

export async function needsSeed() {
  const [snap, meta] = await Promise.all([
    getDocs(collection(db, 'products')),
    getDoc(doc(db, 'meta', 'seeded')),
  ])
  return snap.empty && !meta.exists()
}

export async function seedCatalog(seed) {
  const batch = writeBatch(db)
  seed.forEach((p, i) => {
    batch.set(doc(db, 'products', p.slug), { ...p, order: i, created: Date.now() })
  })
  batch.set(doc(db, 'meta', 'seeded'), { at: Date.now() })
  await batch.commit()
}

async function createPhoto(dataUrl, slug) {
  const ref = await addDoc(collection(db, 'photos'), {
    b64: dataUrl,
    slug,
    created: Date.now(),
  })
  return 'fp:' + ref.id
}

async function photoInUse(ref) {
  const snap = await getDocs(collection(db, 'products'))
  return snap.docs.some((d) => {
    const p = d.data()
    return [p.image, ...(p.images ?? [])].includes(ref)
  })
}

async function removePhotos(refs) {
  for (const r of refs) {
    if (!r || !r.startsWith('fp:')) continue
    if (await photoInUse(r)) continue
    await deleteDoc(doc(db, 'photos', r.slice(3))).catch(() => {})
  }
}

// photoList: lista ordenada — 'data:...' (foto nueva) o ref existente (fp:/img/…).
// removedRefs: refs que se quitaron del producto (se borran si ningún otro las usa).
export async function saveProduct(fields, photoList = [], removedRefs = []) {
  const images = []
  for (const item of photoList) {
    images.push(item.startsWith('data:') ? await createPhoto(item, fields.slug) : item)
  }
  const prev = await getDoc(doc(db, 'products', fields.slug))
  const product = {
    ...fields,
    image: images[0] ?? '',
    images,
    order: prev.exists() ? (prev.data().order ?? Date.now()) : Date.now(),
    created: prev.exists() ? (prev.data().created ?? Date.now()) : Date.now(),
  }
  await setDoc(doc(db, 'products', fields.slug), product)
  await removePhotos(removedRefs)
  return product
}

export async function deleteProduct(product) {
  await deleteDoc(doc(db, 'products', product.slug))
  const refs = [...new Set([product.image, ...(product.images ?? [])])]
  await removePhotos(refs)
}

export async function resolvePhoto(id) {
  const snap = await getDoc(doc(db, 'photos', id))
  if (!snap.exists()) throw new Error('Foto no encontrada.')
  return snap.data().b64
}

export async function sendMessage({ name, email, type, message }) {
  await addDoc(collection(db, 'messages'), {
    name: String(name).slice(0, 100),
    email: String(email).slice(0, 150),
    type: String(type).slice(0, 60),
    message: String(message).slice(0, 2000),
    created: Date.now(),
  })
}

export async function listMessages() {
  const snap = await getDocs(collection(db, 'messages'))
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.created ?? 0) - (a.created ?? 0))
}

export async function deleteMessage(id) {
  await deleteDoc(doc(db, 'messages', id))
}
