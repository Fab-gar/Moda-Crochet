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
    if (!id) continue
    const product = products.find((p) => p.id === id)
    if (!product) continue
    const color = product.colors?.length
      ? product.colors.find((c) => c.name === item.color && c.available)?.name ?? null
      : null
    if (product.colors?.length && !color) continue
    const key = `${id}|${color ?? ''}`
    if (seen.has(key)) continue
    const qty = Math.floor(Number(item.qty))
    if (!Number.isFinite(qty) || qty < 1) continue
    seen.add(key)
    out.push({ id, color, qty: Math.min(qty, product.stock ?? 99) })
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
  items: load(), // [{ id, color, qty }]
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
        return product ? { ...product, color: item.color ?? null, qty: item.qty } : null
      })
      .filter(Boolean),
  )

  const count = computed(() => state.items.reduce((n, i) => n + i.qty, 0))
  const subtotal = computed(() => detailed.value.reduce((sum, p) => sum + p.price * p.qty, 0))

  function addItem(product, qty = 1, color) {
    let c = null
    if (product.colors?.length) {
      c =
        product.colors.find((x) => x.name === color && x.available)?.name ??
        product.colors.find((x) => x.available)?.name ??
        null
      if (!c) return
    }
    const existing = state.items.find((i) => i.id === product.id && (i.color ?? null) === c)
    if (existing) {
      existing.qty = Math.min(existing.qty + qty, product.stock ?? 99)
    } else {
      state.items.push({ id: product.id, color: c, qty: Math.min(qty, product.stock ?? 99) })
    }
    state.open = true
  }

  function setQty(item, qty) {
    const line = state.items.find(
      (i) => i.id === item.id && (i.color ?? null) === (item.color ?? null),
    )
    if (!line) return
    if (qty <= 0) {
      removeItem(item)
      return
    }
    line.qty = Math.min(qty, item.stock ?? 99)
  }

  function removeItem(item) {
    const idx = state.items.findIndex(
      (i) => i.id === item.id && (i.color ?? null) === (item.color ?? null),
    )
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
