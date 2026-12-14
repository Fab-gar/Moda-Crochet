<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'
import { slugify, resizeJpeg } from '../lib/util.js'
import { saveProduct, needsSeed, seedCatalog } from '../lib/backend.js'
import { products, categories, seedProducts, reloadCatalog } from '../data/content.js'

const router = useRouter()
const { authed, logout } = useAuth()

const form = reactive({
  name: '',
  price: '',
  category: '',
  description: '',
  stock: 10,
  imageFile: null,
  colors: [],
})
const colorName = ref('')
const colorHex = ref('#c69a6b')
const colorAvailable = ref(true)
const imagePreview = ref('')
const fileInput = ref(null)
const step = ref('')
const status = ref('')
const message = ref('')
const showSeed = ref(false)
const seeding = ref(false)

const valid = computed(
  () =>
    form.name.trim() &&
    Number(form.price) > 0 &&
    form.category.trim() &&
    form.description.trim() &&
    form.imageFile,
)

onMounted(async () => {
  showSeed.value = await needsSeed().catch(() => false)
})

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

function onImage(e) {
  const file = e.target.files?.[0]
  if (!file) return
  form.imageFile = file
  imagePreview.value = URL.createObjectURL(file)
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
  form.imageFile = null
  form.colors = []
  colorName.value = ''
  colorAvailable.value = true
  imagePreview.value = ''
  if (fileInput.value) fileInput.value.value = ''
}

async function submit() {
  status.value = ''
  message.value = ''
  if (!valid.value) {
    status.value = 'error'
    message.value = 'Completá nombre, precio, categoría, descripción y elegí una foto.'
    return
  }
  if (products.some((p) => p.slug === slugify(form.name))) {
    status.value = 'error'
    message.value = 'Ya existe un producto con ese nombre.'
    return
  }
  if (form.colors.length && !form.colors.some((c) => c.available)) {
    status.value = 'error'
    message.value = 'Marcá al menos un color como disponible.'
    return
  }
  step.value = 'Publicando…'
  try {
    const slug = slugify(form.name)
    const photo = form.imageFile ? await resizeJpeg(form.imageFile) : null
    const fields = {
      id: slug,
      slug,
      name: form.name.trim(),
      price: Number(form.price),
      category: form.category.trim(),
      description: form.description.trim(),
      stock: Number(form.stock) > 0 ? Number(form.stock) : 10,
      details: {},
      tone: 'ph--sand',
      featured: false,
    }
    if (form.colors.length) {
      fields.colors = form.colors.map((c) => ({
        name: c.name.trim(),
        hex: c.hex || '#c69a6b',
        available: c.available !== false,
      }))
    }
    await saveProduct(fields, photo)
    status.value = 'ok'
    message.value = `✓ «${fields.name}» publicado en el catálogo.`
    resetForm()
    showSeed.value = await needsSeed().catch(() => false)
  } catch (e) {
    status.value = 'error'
    message.value = e.message || 'No se pudo publicar. Probá de nuevo.'
  } finally {
    step.value = ''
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
        <h1 class="admin__title">Ingresar producto</h1>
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
            <label for="p-img">Foto</label>
            <input id="p-img" ref="fileInput" type="file" accept="image/*" @change="onImage" />
          </div>
        </div>

        <div v-if="imagePreview" class="admin__preview">
          <img :src="imagePreview" alt="Vista previa del producto" />
        </div>

        <p v-if="message" class="admin__message" :class="status" role="alert">{{ message }}</p>

        <div class="admin__actions">
          <button class="btn admin__submit" type="submit" :disabled="!!step">
            {{ step || 'Publicar producto' }}
            <span v-if="!step" class="btn__arrow">→</span>
          </button>
        </div>
      </form>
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
  max-width: 640px;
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

.admin__preview {
  margin-top: 26px;
  width: 150px;
  aspect-ratio: 4 / 5;
  position: relative;
  border: 1px solid var(--c-line);
}

.admin__preview img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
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
}
</style>
