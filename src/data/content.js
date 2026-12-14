import { reactive, computed } from 'vue'
import { loadRemote } from '../lib/backend.js'

const BASE = import.meta.env.BASE_URL

function rel(url) {
  if (!url) return ''
  if (/^(https?:|data:|fp:)/.test(url)) return url
  return BASE + String(url).replace(/^\//, '')
}

function norm(p) {
  const out = { ...p, image: rel(p.image) }
  if (p.images) out.images = p.images.map(rel)
  return out
}

// Semilla embebida: se muestra mientras Firestore esté vacío (sin sembrar)
// o si el backend no responde. Las rutas son relativas; rel() agrega el BASE_URL.
export const seedProducts = [
  {
    id: 'bandanas',
    slug: 'bandanas',
    name: 'Bandanas',
    price: 350,
    category: 'Accesorios',
    tone: 'ph--sand',
    image: 'img/bandana-roja-crema.jpg',
    images: [
      'img/bandana-roja-crema.jpg',
      'img/bandana-modelo.jpg',
      'img/bandana-sage.jpg',
      'img/hero-bandana-lima.jpg',
    ],
    colors: [
      { name: 'Rojo', hex: '#c0453a', available: true },
      { name: 'Crema', hex: '#efe4d0', available: true },
      { name: 'Sage', hex: '#b4bda0', available: true },
      { name: 'Lima', hex: '#c2cf6f', available: true },
    ],
    stock: 10,
    featured: true,
    description:
      'Bandana de punto en red, tejida a mano. Se ata al cabello o al cuello y acompaña todo el año.',
    details: { material: 'Algodón 100%', medidas: '45 × 45 cm', cuidado: 'Lavado a mano' },
  },
  {
    id: 'pinza-rosa',
    slug: 'pinza-rosa',
    name: 'Pinza Rosa',
    price: 200,
    category: 'Accesorios',
    tone: 'ph--dark',
    image: 'img/pinza-rosa.jpg',
    images: ['img/pinza-rosa.jpg', 'img/pinzas-flores.jpg'],
    colors: [
      { name: 'Rosa', hex: '#d9707f', available: true },
      { name: 'Mostaza', hex: '#c68f33', available: true },
      { name: 'Amarillo', hex: '#e6d878', available: true },
    ],
    stock: 10,
    featured: false,
    description:
      'Pinza de cabello con rosa tejida a mano. Un toque rojo que levanta cualquier peinado.',
    details: { material: 'Algodón y pinza metálica', medidas: 'Rosa de 8 cm', cuidado: 'Lavado a mano' },
  },
  {
    id: 'gorro-chico',
    slug: 'gorro-invierno-chico',
    name: 'Gorro de invierno — Talle chico',
    price: 350,
    category: 'Gorros y boinas',
    tone: 'ph--blue',
    image: 'img/gorro-rosa.jpg',
    colors: [{ name: 'Rosa', hex: '#e5a2b2', available: true }],
    stock: 8,
    featured: true,
    description:
      'Gorro tejido a mano con pompón, en tonos suaves. Talle chico, abrigador sin pesar.',
    details: { material: 'Lana acrílica', medidas: 'Talle chico', cuidado: 'Lavado a mano' },
  },
  {
    id: 'gorro-adulto',
    slug: 'gorro-invierno-adulto',
    name: 'Gorro de invierno — Talle adulto',
    price: 450,
    category: 'Gorros y boinas',
    tone: 'ph--blue',
    image: 'img/gorro-rosa.jpg',
    colors: [{ name: 'Rosa', hex: '#e5a2b2', available: true }],
    stock: 8,
    featured: false,
    description:
      'El mismo gorro de invierno con pompón, en talle adulto. Clásico de la temporada fría.',
    details: { material: 'Lana acrílica', medidas: 'Talle adulto', cuidado: 'Lavado a mano' },
  },
  {
    id: 'boina-chico',
    slug: 'boina-chico',
    name: 'Boina — Talle chico',
    price: 300,
    category: 'Gorros y boinas',
    tone: 'ph--sand',
    image: 'img/boina-camel-chico.jpg',
    colors: [{ name: 'Camel', hex: '#c69a6b', available: true }],
    stock: 8,
    featured: true,
    description:
      'Boina clásica de punto, liviana y con caída suave. Talle chico.',
    details: { material: 'Algodón y acrílico', medidas: 'Talle chico', cuidado: 'Lavado a mano' },
  },
  {
    id: 'boina-adulto',
    slug: 'boina-adulto',
    name: 'Boina — Talle adulto',
    price: 400,
    category: 'Gorros y boinas',
    tone: 'ph--sand',
    image: 'img/boina-camel-adulto.jpg',
    colors: [{ name: 'Camel', hex: '#c69a6b', available: true }],
    stock: 8,
    featured: false,
    description:
      'Boina clásica de punto en tono camel, liviana y con caída suave. Talle adulto.',
    details: { material: 'Algodón y acrílico', medidas: 'Talle adulto', cuidado: 'Lavado a mano' },
  },
  {
    id: 'colgantes',
    slug: 'colgantes-para-bolsos',
    name: 'Colgantes para bolsos',
    price: 80,
    category: 'Accesorios',
    tone: 'ph--sage',
    image: 'img/colgantes-flores.jpg',
    images: [
      'img/colgantes-flores.jpg',
      'img/colgante-moño-rosa.jpg',
      'img/colgante-moños.jpg',
      'img/hero-tote-colgante.jpg',
    ],
    colors: [
      { name: 'Morado', hex: '#7b67b3', available: true },
      { name: 'Rosa', hex: '#e58aa0', available: true },
      { name: 'Rojo', hex: '#cd4036', available: true },
      { name: 'Blanco', hex: '#f1ebdf', available: true },
    ],
    stock: 20,
    featured: true,
    description:
      'Colgante floral tejido a mano con mosquetón. Para el bolso, la mochila o las llaves.',
    details: { material: 'Algodón y mosquetón', medidas: 'Flor de 8 cm', cuidado: 'Lavado a mano' },
  },
  {
    id: 'scrunchies',
    slug: 'scrunchies',
    name: 'Scrunchies',
    price: 100,
    category: 'Accesorios',
    tone: 'ph--blue',
    image: 'img/scrunchies-duo.jpg',
    colors: [
      { name: 'Violeta', hex: '#8a7cc7', available: true },
      { name: 'Amarillo', hex: '#e9d95f', available: false },
    ],
    stock: 15,
    featured: false,
    description:
      'Scrunchies de punto suave, amables con el cabello y en los colores de la casa.',
    details: { material: 'Algodón', medidas: 'Ø 10 cm', cuidado: 'Lavado a mano' },
  },
]

export const products = reactive(seedProducts.map(norm))

let loaded = false

export async function loadCatalog() {
  if (loaded) return
  loaded = true
  try {
    const remote = await loadRemote()
    if (remote && (remote.products.length > 0 || remote.seeded)) {
      const list = [...remote.products]
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map(norm)
      products.splice(0, products.length, ...list)
    }
  } catch {
    // sin backend: queda la semilla embebida
  }
}

export async function reloadCatalog() {
  loaded = false
  await loadCatalog()
}

export const categories = computed(() => [...new Set(products.map((p) => p.category))])

export const encargos = [
  {
    n: '01',
    title: 'Prendas a medida',
    text: 'Jerseys, chalecos y vestidos tejidos según tus medidas y el color que elijas de nuestra paleta.',
  },
  {
    n: '02',
    title: 'Bolsos personalizados',
    text: 'Diseñamos juntas el modelo, el tamaño y los detalles: forro, botones y tipo de asa.',
  },
  {
    n: '03',
    title: 'Regalos con historia',
    text: 'Piezas únicas para aniversarios u ocasiones especiales, con opción de incluir una nota escrita a mano.',
  },
  {
    n: '04',
    title: 'Colaboraciones',
    text: 'Series cortas para tiendas y marcas que buscan producto artesanal con identidad propia.',
  },
]

export const encargoProcess = [
  {
    step: 'Consulta',
    text: 'Nos cuentas la idea, el uso que le darás y tu presupuesto. Respondemos en 24 h.',
  },
  {
    step: 'Muestra de punto',
    text: 'Te enviamos fotos y una muestra física del punto y el color antes de empezar.',
  },
  {
    step: 'Elaboración',
    text: 'Tejemos a mano tu pieza y te avisamos del avance con fotos intermedias.',
  },
  {
    step: 'Entrega',
    text: 'Empaque de algodón reutilizable y envío a todo Uruguay en 3 – 7 días.',
  },
]
