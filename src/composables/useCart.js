import { reactive, computed, watch } from 'vue'
import { products } from '../data/content.js'

const STORAGE_KEY = 'tmd-cart-v1'

function sanitize(list) {
  if (!Array.isArray(list)) return []
  const seen = new Set()
  const out = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const id = typeof item.id === 'string' ? item.id : null
    if (!id || seen.has(id)) continue
    const product = products.find((p) => p.id === id)
    if (!product) continue
    const qty = Math.floor(Number(item.qty))
    if (!Number.isFinite(qty) || qty < 1) continue
    seen.add(id)
    out.push({ id, qty: Math.min(qty, product.stock ?? 99) })
  }
  return out
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return sanitize(raw ? JSON.parse(raw) : [])
  } catch {
    return []
  }
}

const state = reactive({
  items: load(), // [{ id, qty }]
  open: false,
})

try {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items))
} catch {
  /* sin storage */
}

watch(
  () => state.items,
  (items) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* sin storage */
    }
  },
  { deep: true },
)

export function useCart() {
  const detailed = computed(() =>
    state.items
      .map((item) => {
        const product = products.find((p) => p.id === item.id)
        return product ? { ...product, qty: item.qty } : null
      })
      .filter(Boolean),
  )

  const count = computed(() => state.items.reduce((n, i) => n + i.qty, 0))
  const subtotal = computed(() => detailed.value.reduce((sum, p) => sum + p.price * p.qty, 0))

  function addItem(product, qty = 1) {
    const existing = state.items.find((i) => i.id === product.id)
    if (existing) {
      existing.qty = Math.min(existing.qty + qty, product.stock ?? 99)
    } else {
      state.items.push({ id: product.id, qty: Math.min(qty, product.stock ?? 99) })
    }
    state.open = true
  }

  function setQty(product, qty) {
    const item = state.items.find((i) => i.id === product.id)
    if (!item) return
    if (qty <= 0) {
      removeItem(product)
      return
    }
    item.qty = Math.min(qty, product.stock ?? 99)
  }

  function removeItem(product) {
    const idx = state.items.findIndex((i) => i.id === product.id)
    if (idx !== -1) state.items.splice(idx, 1)
  }

  function clear() {
    state.items.splice(0)
  }

  function open() {
    state.open = true
  }

  function close() {
    state.open = false
  }

  return { state, detailed, count, subtotal, addItem, setQty, removeItem, clear, open, close }
}
