import { reactive, computed } from 'vue'
import { products } from '../data/content.js'

const PWD_HASH = '1f848d8de63d5035d8fffdead78481583ab7cfaf242b2fbe249df4548a23be7a'
const SESSION_KEY = 'tmd-admin-session-v1'
const TOKEN_KEY = 'tmd-admin-gh-token-v1'
const REPO = '/repos/Fab-gar/Moda-Crochet'
const JSON_PATH = 'src/data/extra-products.json'

function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key, value) {
  try {
    if (value == null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    /* sin storage */
  }
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function toBase64(str) {
  const bytes = new TextEncoder().encode(str)
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin)
}

export function slugify(name) {
  return String(name)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function resizeJpeg(file, maxH = 1400, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      let w = img.naturalWidth
      let h = img.naturalHeight
      if (h > maxH) {
        w = Math.round((w * maxH) / h)
        h = maxH
      }
      const cv = document.createElement('canvas')
      cv.width = w
      cv.height = h
      cv.getContext('2d').drawImage(img, 0, 0, w, h)
      resolve(cv.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No se pudo leer la imagen.'))
    }
    img.src = url
  })
}

const state = reactive({
  authed: read(SESSION_KEY) === '1',
  token: read(TOKEN_KEY) || '',
})

export function useAdmin() {
  const hasToken = computed(() => !!state.token)

  async function login(password) {
    const hash = await sha256(password)
    if (hash !== PWD_HASH) return false
    write(SESSION_KEY, '1')
    state.authed = true
    return true
  }

  function logout() {
    write(SESSION_KEY, null)
    state.authed = false
  }

  function saveToken(token) {
    const clean = String(token || '').trim()
    state.token = clean
    write(TOKEN_KEY, clean || null)
  }

  async function gh(path, opts = {}) {
    if (!state.token) {
      const err = new Error('Falta la clave de GitHub.')
      err.status = 0
      throw err
    }
    const res = await fetch(`https://api.github.com${path}`, {
      method: opts.method || 'GET',
      headers: {
        Authorization: `Bearer ${state.token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    })
    if (!res.ok) {
      const detail = await res.json().catch(() => null)
      const messages = {
        401: 'La clave de GitHub no es válida.',
        403: 'GitHub no autorizó la operación. Revisá los permisos de la clave.',
        404: 'No se encontró el archivo en el repositorio.',
        409: 'Conflicto de versión con el repositorio. Probá de nuevo.',
      }
      const err = new Error(
        messages[res.status] || `Error de GitHub (${res.status})${detail?.message ? ': ' + detail.message : ''}`,
      )
      err.status = res.status
      throw err
    }
    return res.json()
  }

  async function publishProduct(fields, onStep) {
    const slug = slugify(fields.name)
    if (!slug) throw new Error('El nombre del producto no es válido.')
    if (products.some((p) => p.slug === slug || p.id === slug)) {
      throw new Error('Ya existe un producto con ese nombre.')
    }

    onStep?.('Leyendo catálogo…')
    let list = []
    let sha
    try {
      const file = await gh(`${REPO}/contents/${JSON_PATH}`)
      list = JSON.parse(atob(file.content.replace(/\n/g, '')))
      sha = file.sha
    } catch (e) {
      if (e.status !== 404) throw e
      list = []
    }

    let imagePath = null
    if (fields.imageFile) {
      onStep?.('Procesando foto…')
      const dataUrl = await resizeJpeg(fields.imageFile)
      const fileName = `admin-${slug}-${Date.now()}.jpg`
      onStep?.('Subiendo foto…')
      await gh(`${REPO}/contents/public/img/${fileName}`, {
        method: 'PUT',
        body: { message: `admin: foto de ${fields.name}`, content: dataUrl.split(',')[1] },
      })
      imagePath = `img/${fileName}`
    }

    const product = {
      id: slug,
      slug,
      name: String(fields.name).trim(),
      price: Number(fields.price),
      category: String(fields.category).trim(),
      description: String(fields.description).trim(),
      stock: Number(fields.stock) > 0 ? Number(fields.stock) : 10,
      details: {},
      image: imagePath,
    }
    if (Array.isArray(fields.colors) && fields.colors.length) {
      product.colors = fields.colors.map((c) => ({
        name: String(c.name).trim(),
        hex: String(c.hex || '#c69a6b'),
        available: c.available !== false,
      }))
    }
    list.push(product)

    onStep?.('Publicando producto…')
    await gh(`${REPO}/contents/${JSON_PATH}`, {
      method: 'PUT',
      body: {
        message: `admin: agrega ${product.name}`,
        content: toBase64(JSON.stringify(list, null, 2)),
        ...(sha ? { sha } : {}),
      },
    })
    return product
  }

  return { state, hasToken, login, logout, saveToken, publishProduct }
}
