<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'
import { slugify, resizeJpeg } from '../lib/util.js'
import { saveProduct, deleteProduct, needsSeed, seedCatalog, listMessages, deleteMessage } from '../lib/backend.js'
import { resolveImg } from '../composables/usePhotos.js'
import { products, categories, seedProducts, reloadCatalog } from '../data/content.js'

const BASE = import.meta.env.BASE_URL
const router = useRouter()
const { authed, logout } = useAuth()
const fmt = new Intl.NumberFormat('es-UY', { style: 'currency', currency: 'UYU', maximumFractionDigits: 0 })

// La reactividad guarda refs CRUDAS ('img/…', 'fp:…'); rel() solo aplica en lectura.
function rawRef(u) {
  if (!u) return ''
  if (/^(https?:|data:|fp:)/.test(u)) return u
  if (u.startsWith(BASE)) return u.slice(BASE.length)
  return u.replace(/^\//, '')
}

async function previewOf(raw) {
  if (!raw) return ''
  if (raw.startsWith('fp:')) return resolveImg(raw).catch(() => '')
  if (raw.startsWith('data:')) return raw
  return BASE + raw.replace(/^\//, '')
}

const form = reactive({
  name: '',
  price: '',
  category: '',
  description: '',
  stock: 10,
  photos: [],
  colors: [],
})
const colorName = ref('')
const colorHex = ref('#c69a6b')
const colorAvailable = ref(true)
const fileInput = ref(null)
const step = ref('')
const status = ref('')
const message = ref('')
const showSeed = ref(false)
const seeding = ref(false)
const editing = ref(null)
const origRefs = ref([])
const thumbs = ref({})

const valid = computed(
  () =>
    form.name.trim() &&
    Number(form.price) > 0 &&
    form.category.trim() &&
    form.description.trim() &&
    form.photos.length > 0,
)

const messages = ref([])
const messagesError = ref('')

async function loadMessages() {
  try {
    messages.value = await listMessages()
    messagesError.value = ''
  } catch {
    messagesError.value = 'No se pudieron cargar los mensajes.'
  }
}

async function removeMessage(m) {
  if (!window.confirm(`¿Borrar el mensaje de ${m.name}?`)) return
  await deleteMessage(m.id).catch(() => {})
  await loadMessages()
}

const dateFmt = new Intl.DateTimeFormat('es-UY', { dateStyle: 'medium', timeStyle: 'short' })

onMounted(async () => {
  showSeed.value = await needsSeed().catch(() => false)
  loadMessages()
})

watch(
  () => products.map((p) => `${p.slug}:${p.image}`).join('|'),
  async () => {
    for (const p of products) {
      thumbs.value[p.slug] = await previewOf(rawRef(p.image))
    }
  },
  { immediate: true },
)

async function doSeed() {
  status.value = ''
  message.value = ''
  seeding.value = true
  try {
    await seedCatalog(seedProducts)
    await reloadCatalog()
    showSeed.value = false
    status.value = 'ok'
    message.value = '✓ Catálogo cargado con los 8 productos.'
  } catch {
    status.value = 'error'
    message.value = 'No se pudo cargar el catálogo. Probá de nuevo.'
  } finally {
    seeding.value = false
  }
}

async function addPhotos(e) {
  const files = Array.from(e.target.files || [])
  e.target.value = ''
  for (const file of files) {
    try {
      const dataUrl = await resizeJpeg(file)
      form.photos.push({ dataUrl, url: dataUrl })
      if (status.value === 'error') {
        status.value = ''
        message.value = ''
      }
    } catch (err) {
      status.value = 'error'
      message.value = err.message
    }
  }
}

function removePhoto(i) {
  form.photos.splice(i, 1)
}

function makeMain(i) {
  const [it] = form.photos.splice(i, 1)
  form.photos.unshift(it)
}

function addColor() {
  const name = colorName.value.trim()
  if (!name) return
  if (form.colors.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
    status.value = 'error'
    message.value = `El color «${name}» ya está en la lista.`
    return
  }
  status.value = ''
  message.value = ''
  form.colors.push({ name, hex: colorHex.value, available: colorAvailable.value })
  colorName.value = ''
  colorHex.value = '#c69a6b'
  colorAvailable.value = true
}

function resetForm() {
  form.name = ''
  form.price = ''
  form.category = ''
  form.description = ''
  form.stock = 10
  form.photos = []
  form.colors = []
  colorName.value = ''
  colorAvailable.value = true
  editing.value = null
  origRefs.value = []
  if (fileInput.value) fileInput.value.value = ''
}

async function startEdit(p) {
  editing.value = p.slug
  form.name = p.name
  form.price = String(p.price)
  form.category = p.category
  form.description = p.description
  form.stock = p.stock ?? 10
  form.colors = (p.colors ?? []).map((c) => ({ ...c }))
  origRefs.value = (p.images?.length ? p.images : [p.image]).filter(Boolean).map(rawRef)
  form.photos = []
  for (const r of origRefs.value) {
    form.photos.push({ ref: r, url: await previewOf(r) })
  }
  status.value = ''
  message.value = ''
  document.querySelector('.admin__form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function cancelEdit() {
  resetForm()
  status.value = ''
  message.value = ''
}

async function submit() {
  status.value = ''
  message.value = ''
  if (!valid.value) {
    status.value = 'error'
    message.value = 'Completá nombre, precio, categoría, descripción y agregá al menos una foto.'
    return
  }
  const slug = editing.value || slugify(form.name)
  if (!editing.value && products.some((p) => p.slug === slug)) {
    status.value = 'error'
    message.value = 'Ya existe un producto con ese nombre.'
    return
  }
  if (form.colors.length && !form.colors.some((c) => c.available)) {
    status.value = 'error'
    message.value = 'Marcá al menos un color como disponible.'
    return
  }
  const isEdit = !!editing.value
  step.value = isEdit ? 'Guardando…' : 'Publicando…'
  try {
    const prev = products.find((p) => p.slug === slug)
    const fields = {
      id: slug,
      slug,
      name: form.name.trim(),
      price: Number(form.price),
      category: form.category.trim(),
      description: form.description.trim(),
      stock: Number(form.stock) > 0 ? Number(form.stock) : 10,
      details: prev?.details ?? {},
      tone: prev?.tone ?? 'ph--sand',
      featured: prev?.featured ?? false,
    }
    if (form.colors.length) {
      fields.colors = form.colors.map((c) => ({
        name: c.name.trim(),
        hex: c.hex || '#c69a6b',
        available: c.available !== false,
      }))
    }
    const photoList = form.photos.map((i) => i.ref ?? i.dataUrl)
    const removedRefs = origRefs.value.filter((r) => !photoList.includes(r))
    await saveProduct(fields, photoList, removedRefs)
    await reloadCatalog()
    status.value = 'ok'
    message.value = isEdit
      ? `✓ «${fields.name}» actualizado.`
      : `✓ «${fields.name}» publicado en el catálogo.`
    resetForm()
    showSeed.value = await needsSeed().catch(() => false)
  } catch (e) {
    status.value = 'error'
    message.value = e.message || 'No se pudo guardar. Probá de nuevo.'
  } finally {
    step.value = ''
  }
}

async function doDelete(p) {
  if (!window.confirm(`¿Borrar «${p.name}» del catálogo?`)) return
  try {
    await deleteProduct(p)
    await reloadCatalog()
    if (editing.value === p.slug) resetForm()
    showSeed.value = await needsSeed().catch(() => false)
    status.value = 'ok'
    message.value = `✓ «${p.name}» borrado.`
  } catch {
    status.value = 'error'
    message.value = 'No se pudo borrar. Probá de nuevo.'
  }
}

function doLogout() {
  logout().then(() => router.replace('/ingresar'))
}
</script>

<template>
  <div v-if="authed" class="admin page">
    <section class="admin__head container">
      <div>
        <p class="eyebrow">Administración</p>
        <h1 class="admin__title">{{ editing ? 'Editar producto' : 'Ingresar producto' }}</h1>
      </div>
      <button class="admin__logout" type="button" @click="doLogout">Cerrar sesión</button>
    </section>

    <section class="admin__body container">
      <div v-if="showSeed" class="admin__seed">
        <p class="admin__seed-title">Catálogo vacío</p>
        <p class="admin__seed-hint">
          Cargá los 8 productos de ejemplo para empezar. Después podés editarlos o agregar los
          tuyos con el formulario de abajo.
        </p>
        <button class="btn admin__seed-btn" type="button" :disabled="seeding" @click="doSeed">
          {{ seeding ? 'Cargando…' : 'Sembrar catálogo' }}
        </button>
      </div>

      <div v-if="products.length" class="admin__list">
        <p class="admin__list-title">Tus productos · {{ products.length }}</p>
        <ul class="admin__list-items">
          <li
            v-for="p in products"
            :key="p.slug"
            class="admin__list-item"
            :class="{ 'is-editing': editing === p.slug }"
          >
            <span class="admin__list-thumb">
              <img v-if="thumbs[p.slug]" :src="thumbs[p.slug]" alt="" />
            </span>
            <span class="admin__list-name">{{ p.name }}</span>
            <span class="admin__list-price">{{ fmt.format(p.price) }}</span>
            <span class="admin__list-cat">{{ p.category }}</span>
            <span class="admin__list-acts">
              <button type="button" class="admin__list-edit" @click="startEdit(p)">Editar</button>
              <button type="button" class="admin__list-del" @click="doDelete(p)">Borrar</button>
            </span>
          </li>
        </ul>
      </div>

      <form class="admin__form" @submit.prevent="submit">
        <div class="admin__grid">
          <div class="field">
            <label for="p-name">Nombre</label>
            <input id="p-name" v-model="form.name" type="text" placeholder="Ej: Diadema mostaza" />
          </div>
          <div class="field">
            <label for="p-price">Precio ($)</label>
            <input id="p-price" v-model="form.price" type="number" min="1" step="1" placeholder="350" />
          </div>
          <div class="field">
            <label for="p-cat">Categoría</label>
            <input id="p-cat" v-model="form.category" type="text" list="cat-list" placeholder="Elegí o escribí una" />
            <datalist id="cat-list">
              <option v-for="c in categories" :key="c" :value="c" />
            </datalist>
          </div>
          <div class="field">
            <label for="p-stock">Stock</label>
            <input id="p-stock" v-model="form.stock" type="number" min="0" step="1" />
          </div>
          <div class="field field--full">
            <label for="p-desc">Descripción</label>
            <textarea
              id="p-desc"
              v-model="form.description"
              rows="3"
              placeholder="Contá cómo es la pieza, el punto, el material…"
            ></textarea>
          </div>
          <div class="field field--full">
            <label>Colores (opcional)</label>
            <div class="color-add">
              <input
                v-model="colorName"
                class="color-add__name"
                type="text"
                placeholder="Nombre del color"
                @keydown.enter.prevent="addColor"
              />
              <input
                v-model="colorHex"
                class="color-add__swatch"
                type="color"
                aria-label="Muestra del color"
              />
              <label class="color-add__check">
                <input v-model="colorAvailable" type="checkbox" /> Disponible
              </label>
              <button
                class="color-add__btn"
                type="button"
                :disabled="!colorName.trim()"
                @click="addColor"
              >
                Agregar
              </button>
            </div>
            <ul v-if="form.colors.length" class="color-list">
              <li v-for="(c, i) in form.colors" :key="c.name">
                <span class="color-list__dot" :style="{ background: c.hex }"></span>
                <span>{{ c.name }}</span>
                <span v-if="!c.available" class="color-list__off">Sin stock</span>
                <button
                  class="color-list__rm"
                  type="button"
                  :aria-label="`Quitar color ${c.name}`"
                  @click="form.colors.splice(i, 1)"
                >
                  ✕
                </button>
              </li>
            </ul>
          </div>
          <div class="field field--full">
            <label for="p-img">
              Fotos <span class="field__hint">La primera es la principal · mínimo 500 px</span>
            </label>
            <div v-if="form.photos.length" class="admin__preview">
              <div
                v-for="(ph, i) in form.photos"
                :key="i"
                class="admin__photo"
                :class="{ 'is-main': i === 0 }"
              >
                <img :src="ph.url" :alt="`Foto ${i + 1}`" />
                <span v-if="i === 0" class="admin__photo-tag">Principal</span>
                <span class="admin__photo-acts">
                  <button
                    v-if="i > 0"
                    type="button"
                    class="admin__photo-star"
                    title="Hacer principal"
                    @click="makeMain(i)"
                  >
                    ★
                  </button>
                  <button
                    type="button"
                    class="admin__photo-rm"
                    title="Quitar foto"
                    @click="removePhoto(i)"
                  >
                    ✕
                  </button>
                </span>
              </div>
            </div>
            <input id="p-img" ref="fileInput" type="file" accept="image/*" multiple @change="addPhotos" />
          </div>
        </div>

        <p v-if="message" class="admin__message" :class="status" role="alert">{{ message }}</p>

        <div class="admin__actions">
          <button class="btn admin__submit" type="submit" :disabled="!!step">
            {{ step || (editing ? 'Guardar cambios' : 'Publicar producto') }}
            <span v-if="!step" class="btn__arrow">→</span>
          </button>
          <button v-if="editing" class="admin__cancel" type="button" @click="cancelEdit">
            Cancelar
          </button>
        </div>
      </form>

      <div class="admin__inbox">
        <p class="admin__list-title">Mensajes de contacto · {{ messages.length }}</p>
        <p v-if="messagesError" class="admin__message error">{{ messagesError }}</p>
        <p v-else-if="!messages.length" class="admin__inbox-empty">Todavía no hay mensajes.</p>
        <ul v-else class="admin__inbox-list">
          <li v-for="m in messages" :key="m.id" class="admin__msg">
            <div class="admin__msg-head">
              <strong>{{ m.name }}</strong>
              <span>{{ m.type }} · {{ dateFmt.format(m.created) }}</span>
            </div>
            <p class="admin__msg-body">{{ m.message }}</p>
            <div class="admin__msg-acts">
              <a :href="`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + m.type)}`">
                Responder a {{ m.email }}
              </a>
              <button type="button" class="admin__list-del" @click="removeMessage(m)">Borrar</button>
            </div>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.admin {
  padding-top: calc(var(--header-h) + 40px);
  padding-bottom: clamp(72px, 10vw, 120px);
}

.admin__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.admin__title {
  margin-top: 12px;
  font-size: clamp(34px, 4.5vw, 52px);
}

.admin__logout {
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  border-bottom: 1px solid var(--c-line);
  padding-bottom: 4px;
  transition: color 0.25s, border-color 0.25s;
}

.admin__logout:hover {
  color: var(--c-ink);
  border-color: var(--c-ink);
}

.admin__body {
  margin-top: clamp(32px, 5vw, 52px);
  display: grid;
  grid-template-columns: minmax(300px, 5fr) minmax(0, 6fr);
  gap: clamp(24px, 4vw, 48px);
  align-items: start;
}

.admin__seed {
  grid-column: 1 / -1;
}

.admin__list {
  position: sticky;
  top: 24px;
  max-height: calc(100vh - 48px);
  overflow-y: auto;
}

.admin__inbox {
  grid-column: 1 / -1;
  border: 1px solid var(--c-line);
  background: var(--c-panel-soft);
  padding: 22px;
}

.admin__inbox-empty {
  font-size: 13px;
  color: var(--c-ink-soft);
}

.admin__inbox-list {
  list-style: none;
  display: flex;
  flex-direction: column;
}

.admin__msg {
  padding: 16px 0;
  border-top: 1px solid var(--c-line);
}

.admin__msg:first-child {
  border-top: 0;
}

.admin__msg-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 16px;
  font-size: 13px;
}

.admin__msg-head span {
  color: var(--c-ink-soft);
  font-size: 12px;
}

.admin__msg-body {
  margin: 10px 0;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.admin__msg-acts {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
}

.admin__msg-acts a {
  text-decoration: underline;
  overflow-wrap: anywhere;
}

@media (max-width: 900px) {
  .admin__body {
    grid-template-columns: 1fr;
  }

  .admin__list {
    position: static;
    max-height: none;
  }
}

.admin__seed {
  border: 1px solid var(--c-line);
  background: var(--c-panel-soft);
  padding: 22px;
  margin-bottom: 34px;
}

.admin__seed-title {
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.admin__seed-hint {
  margin-top: 10px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--c-ink-soft);
}

.admin__seed-btn {
  margin-top: 16px;
  padding: 11px 20px;
  font-size: 11px;
}

.admin__seed-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.admin__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px 26px;
}

.field--full {
  grid-column: 1 / -1;
}

.field label {
  display: block;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  margin-bottom: 4px;
}

.field input,
.field textarea {
  width: 100%;
  font: inherit;
  font-size: 16px;
  color: var(--c-ink);
  background: transparent;
  border: 0;
  border-bottom: 1px solid var(--c-line);
  padding: 9px 2px;
  border-radius: 0;
}

.field textarea {
  resize: vertical;
  line-height: 1.5;
}

.field input:focus,
.field textarea:focus {
  outline: none;
  border-color: var(--c-ink);
}

.field input[type='file'] {
  font-size: 14px;
  padding: 7px 0;
}

.color-add {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.color-add__name {
  flex: 1;
  min-width: 160px;
  font: inherit;
  font-size: 16px;
  color: var(--c-ink);
  background: transparent;
  border: 0;
  border-bottom: 1px solid var(--c-line);
  border-radius: 0;
  padding: 9px 2px;
}

.color-add__name:focus {
  outline: none;
  border-color: var(--c-ink);
}

.color-add__swatch {
  width: 38px;
  height: 38px;
  padding: 2px;
  border: 1px solid var(--c-line);
  background: transparent;
  cursor: pointer;
}

.color-add__check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--c-ink-soft);
  cursor: pointer;
}

.color-add__check input {
  accent-color: var(--c-ink);
}

.color-add__btn {
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  border: 1px solid var(--c-ink);
  color: var(--c-ink);
  background: transparent;
  padding: 10px 16px;
  cursor: pointer;
  transition: background 0.25s, color 0.25s;
}

.color-add__btn:hover {
  background: var(--c-ink);
  color: #fff;
}

.color-add__btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.color-list {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  list-style: none;
}

.color-list li {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--c-line);
  padding: 7px 12px;
  font-size: 13px;
}

.color-list__dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.15);
}

.color-list__off {
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #a04b3f;
}

.color-list__rm {
  font-size: 12px;
  color: var(--c-ink-soft);
  cursor: pointer;
}

.color-list__rm:hover {
  color: #a04b3f;
}

.admin__list {
  border: 1px solid var(--c-line);
  background: var(--c-panel-soft);
  padding: 22px;
  margin-bottom: 34px;
}

.admin__list-title {
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  margin-bottom: 14px;
}

.admin__list-items {
  list-style: none;
  display: flex;
  flex-direction: column;
}

.admin__list-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  padding: 10px 0;
  border-top: 1px solid var(--c-line);
}

.admin__list-item:first-child {
  border-top: 0;
}

.admin__list-item.is-editing {
  background: rgba(198, 154, 107, 0.12);
  box-shadow: inset 3px 0 0 var(--c-accent);
  padding-left: 10px;
}

.admin__list-thumb {
  width: 44px;
  height: 55px;
  flex: none;
  border: 1px solid var(--c-line);
  overflow: hidden;
  background: var(--c-panel);
}

.admin__list-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.admin__list-name {
  font-family: var(--font-display);
  font-size: 17px;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.admin__list-price {
  font-size: 14px;
  white-space: nowrap;
}

.admin__list-cat {
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  white-space: nowrap;
}

.admin__list-acts {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.admin__list-edit,
.admin__list-del {
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  border: 1px solid var(--c-line);
  background: transparent;
  padding: 7px 12px;
  cursor: pointer;
  transition: all 0.25s;
}

.admin__list-edit:hover {
  border-color: var(--c-ink);
}

.admin__list-del {
  color: #a04b3f;
}

.admin__list-del:hover {
  background: #a04b3f;
  border-color: #a04b3f;
  color: #fff;
}

.field__hint {
  letter-spacing: 0;
  text-transform: none;
  color: var(--c-ink-soft);
  font-size: 10px;
  margin-left: 6px;
}

.admin__preview {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.admin__photo {
  position: relative;
  width: 110px;
  aspect-ratio: 4 / 5;
  border: 1px solid var(--c-line);
}

.admin__photo.is-main {
  border-color: var(--c-ink);
}

.admin__photo img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.admin__photo-tag {
  position: absolute;
  left: 0;
  bottom: 0;
  z-index: 2;
  background: var(--c-dark);
  color: #fff;
  font-size: 8px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 3px 6px;
}

.admin__photo-acts {
  position: absolute;
  top: 4px;
  right: 4px;
  z-index: 2;
  display: flex;
  gap: 4px;
}

.admin__photo-star,
.admin__photo-rm {
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: var(--c-ink);
  font-size: 11px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.admin__photo-star:hover {
  background: var(--c-dark);
  color: #fff;
}

.admin__photo-rm:hover {
  background: #a04b3f;
  color: #fff;
}

.admin__cancel {
  margin-left: 18px;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  border-bottom: 1px solid var(--c-line);
  padding-bottom: 4px;
  cursor: pointer;
  transition: color 0.25s, border-color 0.25s;
}

.admin__cancel:hover {
  color: var(--c-ink);
  border-color: var(--c-ink);
}

.admin__message {
  margin-top: 24px;
  font-size: 14px;
  line-height: 1.5;
}

.admin__message.error {
  color: #a04b3f;
}

.admin__message.ok {
  color: #3c7a4e;
}

.admin__actions {
  margin-top: 28px;
}

.admin__submit {
  min-width: 220px;
  justify-content: center;
}

.admin__submit:disabled {
  opacity: 0.6;
  cursor: wait;
}

@media (max-width: 620px) {
  .admin__grid {
    grid-template-columns: 1fr;
  }

  .admin__list-cat {
    display: none;
  }

  .admin__list-item {
    flex-wrap: wrap;
  }
}
</style>
