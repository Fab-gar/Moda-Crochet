import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, addDoc, writeBatch } from 'firebase/firestore'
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

export async function saveProduct(fields, photoDataUrl) {
  let image = ''
  const images = []
  if (photoDataUrl) {
    const ref = await addDoc(collection(db, 'photos'), {
      b64: photoDataUrl,
      slug: fields.slug,
      created: Date.now(),
    })
    image = 'fp:' + ref.id
    images.push(image)
  }
  const product = { ...fields, image, images, order: Date.now(), created: Date.now() }
  await setDoc(doc(db, 'products', fields.slug), product)
  return product
}

export async function resolvePhoto(id) {
  const snap = await getDoc(doc(db, 'photos', id))
  if (!snap.exists()) throw new Error('Foto no encontrada.')
  return snap.data().b64
}
