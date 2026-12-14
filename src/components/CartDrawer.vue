<script setup>
import { ref, computed, watch } from 'vue'
import { useCart } from '../composables/useCart.js'
import { shop } from '../data/shop.js'

const { state, detailed, subtotal, setQty, removeItem, clear, close } = useCart()

const step = ref('cart')

const address = ref({
  nombre: '',
  direccion: '',
  ciudad: '',
  telefono: '',
  nota: '',
  envio: '',
})

const formError = ref('')

watch(
  () => state.open,
  (open) => {
    document.body.style.overflow = open ? 'hidden' : ''
    if (!open) {
      step.value = 'cart'
      formError.value = ''
      address.value = { nombre: '', direccion: '', ciudad: '', telefono: '', nota: '', envio: '' }
    }
  },
)

const fmt = new Intl.NumberFormat('es-UY', { style: 'currency', currency: 'UYU', maximumFractionDigits: 0 })

const lineLabel = (i) => (i.color ? `${i.name} (${i.color})` : i.name)

const envioSel = computed(() => shop.envios.find((e) => e.id === address.value.envio))
const envioPrecio = computed(() => envioSel.value?.precio ?? 0)
const total = computed(() => subtotal.value + envioPrecio.value)

const addressOk = computed(
  () =>
    address.value.nombre.trim() &&
    address.value.direccion.trim() &&
    address.value.ciudad.trim() &&
    address.value.telefono.trim() &&
    address.value.envio,
)

const title = computed(() => {
  if (step.value === 'address') return 'Datos de envío'
  if (step.value === 'pay') return 'Finalizar compra'
  if (step.value === 'done') return 'Pedido enviado'
  return detailed.value.length ? `Tu carrito (${detailed.value.length})` : 'Tu carrito'
})

function goBack() {
  if (step.value === 'pay') step.value = 'address'
  else step.value = 'cart'
}

function toPay() {
  if (!addressOk.value) {
    formError.value = 'Completá nombre, dirección, ciudad, teléfono y elegí cómo enviarlo.'
    return
  }
  formError.value = ''
  step.value = 'pay'
}

const waText = computed(() => {
  const lines = detailed.value.map(
    (i) => `• ${lineLabel(i)} × ${i.qty} — ${fmt.format(i.price * i.qty)}`,
  )
  const a = address.value
  return [
    '¡Hola! Quiero hacer este pedido en The Minimal Deco:',
    '',
    ...lines,
    '',
    `Subtotal: ${fmt.format(subtotal.value)}`,
    `Envío · ${envioSel.value?.label}: ${envioPrecio.value ? fmt.format(envioPrecio.value) : 'Gratis'}`,
    `Total: ${fmt.format(total.value)}`,
    '',
    'Datos de envío:',
    `Nombre: ${a.nombre}`,
    `Dirección: ${a.direccion}`,
    `Ciudad: ${a.ciudad}`,
    `Teléfono: ${a.telefono}`,
    a.nota.trim() ? `Nota: ${a.nota}` : null,
    '',
    `Pago: transferencia a ${shop.alias} (${shop.titular})`,
    'Te adjunto el comprobante de pago en el siguiente mensaje.',
  ]
    .filter((l) => l !== null)
    .join('\n')
})

const waHref = computed(
  () => `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(waText.value)}`,
)

const copied = ref('')

async function copy(text, which) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    /* sin clipboard */
  }
  copied.value = which
  setTimeout(() => {
    if (copied.value === which) copied.value = ''
  }, 1600)
}

function sendOrder() {
  clear()
  step.value = 'done'
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="state.open" class="overlay" @click="close"></div>
    </Transition>

    <Transition name="slide">
      <aside v-if="state.open" class="drawer" aria-label="Carrito de compra">
        <header class="drawer__head">
          <div class="drawer__head-left">
            <button
              v-if="step === 'address' || step === 'pay'"
              class="drawer__back"
              aria-label="Volver"
              @click="goBack"
            >
              ←
            </button>
            <h2 class="drawer__title">{{ title }}</h2>
          </div>
          <button class="drawer__close" aria-label="Cerrar carrito" @click="close">✕</button>
        </header>

        <div v-if="step === 'done'" class="drawer__done">
          <h3>¡Pedido enviado!</h3>
          <p>
            Llegó tu pedido con la dirección de envío. <strong>Importante:</strong> mandale el
            comprobante de pago por el mismo chat — sin comprobante no confirmamos el pedido.
          </p>
          <button class="btn" @click="close">Seguir mirando <span class="btn__arrow">→</span></button>
        </div>

        <div v-else-if="step === 'address'" class="drawer__pay">
          <p class="pay__intro">
            Contanos a dónde va el pedido para calcular el envío y coordinar la entrega.
          </p>

          <form class="pay__form" @submit.prevent="toPay">
            <div class="field">
              <label>Nombre y apellido</label>
              <input v-model="address.nombre" type="text" placeholder="Tu nombre" />
            </div>
            <div class="field">
              <label>Dirección</label>
              <input v-model="address.direccion" type="text" placeholder="Calle y número" />
            </div>
            <div class="field">
              <label>Ciudad / departamento</label>
              <input v-model="address.ciudad" type="text" placeholder="Ej: Salto" />
            </div>
            <div class="field">
              <label>Teléfono</label>
              <input v-model="address.telefono" type="tel" placeholder="099 123 456" />
            </div>
            <div class="field">
              <label>Envío</label>
              <select v-model="address.envio">
                <option value="" disabled>Elegí una opción</option>
                <option v-for="e in shop.envios" :key="e.id" :value="e.id">
                  {{ e.label }} — {{ e.precio ? fmt.format(e.precio) : 'Gratis' }}
                </option>
              </select>
            </div>
            <div class="field">
              <label>Nota (opcional)</label>
              <textarea
                v-model="address.nota"
                rows="2"
                placeholder="Punto de referencia, horarios…"
              ></textarea>
            </div>

            <div v-if="envioSel" class="pay__totals">
              <div class="pay__line">
                <span>Subtotal</span>
                <span>{{ fmt.format(subtotal) }}</span>
              </div>
              <div class="pay__line">
                <span>Envío · {{ envioSel.label }}</span>
                <span>{{ envioPrecio ? fmt.format(envioPrecio) : 'Gratis' }}</span>
              </div>
              <div class="pay__line pay__line--total">
                <span>Total</span>
                <strong>{{ fmt.format(total) }}</strong>
              </div>
            </div>

            <p v-if="formError" class="pay__error" role="alert">{{ formError }}</p>

            <button type="submit" class="btn drawer__checkout">
              Continuar al pago <span class="btn__arrow">→</span>
            </button>
          </form>

          <button class="drawer__clear" @click="step = 'cart'">Volver al carrito</button>
        </div>

        <div v-else-if="step === 'pay'" class="drawer__pay">
          <ul class="pay__summary">
            <li v-for="item in detailed" :key="`${item.id}-${item.color}`" class="pay__line">
              <span class="pay__name">{{ lineLabel(item) }} × {{ item.qty }}</span>
              <span class="pay__price">{{ fmt.format(item.price * item.qty) }}</span>
            </li>
            <li class="pay__line">
              <span>Envío · {{ envioSel?.label }}</span>
              <span>{{ envioPrecio ? fmt.format(envioPrecio) : 'Gratis' }}</span>
            </li>
            <li class="pay__line pay__line--total">
              <span>Total</span>
              <strong>{{ fmt.format(total) }}</strong>
            </li>
          </ul>

          <p class="pay__intro">
            Se entrega en: <strong>{{ address.nombre }}</strong> — {{ address.direccion }},
            {{ address.ciudad }}. Tel {{ address.telefono }}.
          </p>

          <section class="pay__box">
            <p class="pay__step">Paso 1 · Transferencia</p>
            <div class="pay__row">
              <div>
                <span class="pay__label">Alias</span>
                <strong class="pay__value">{{ shop.alias }}</strong>
              </div>
              <button class="pay__copy" @click="copy(shop.alias, 'alias')">
                {{ copied === 'alias' ? 'Copiado ✓' : 'Copiar' }}
              </button>
            </div>
            <div class="pay__row pay__row--sub">
              <div>
                <span class="pay__label">Titular</span>
                <span class="pay__value pay__value--soft">{{ shop.titular }} · CI {{ shop.cedula }}</span>
              </div>
              <button class="pay__copy" @click="copy(shop.cbu, 'cbu')">
                {{ copied === 'cbu' ? 'Copiado ✓' : 'Copiar CBU' }}
              </button>
            </div>
            <p class="pay__cbu">CBU {{ shop.cbu }} · {{ shop.banco }}</p>
            <p class="pay__amount">A transferir: <strong>{{ fmt.format(total) }}</strong></p>
          </section>

          <section class="pay__box pay__box--warn">
            <p class="pay__step">Paso 2 · Envía el pedido con el comprobante</p>
            <p class="pay__hint">
              Abrí WhatsApp con el resumen, la dirección y el total ya escritos. Mandá el mensaje
              y <strong>adjuntá la foto del comprobante de pago</strong> en el mismo chat.
            </p>
            <p class="pay__warn">Tu pedido solo se confirma al recibir el comprobante.</p>
            <a
              class="btn drawer__checkout"
              :href="waHref"
              target="_blank"
              rel="noopener"
              @click="sendOrder"
            >
              Abrir WhatsApp y enviar <span class="btn__arrow">→</span>
            </a>
          </section>
        </div>

        <template v-else>
          <div v-if="!detailed.length" class="drawer__empty">
            <p>Tu carrito está vacío.</p>
            <RouterLink to="/productos" class="btn" @click="close">
              Ver productos <span class="btn__arrow">→</span>
            </RouterLink>
          </div>

          <ul v-else class="drawer__list">
            <li v-for="item in detailed" :key="`${item.id}-${item.color}`" class="line">
              <div class="line__media ph" :class="item.tone">
                <img v-if="item.image" :src="item.image" :alt="item.name" class="line__img" />
              </div>
              <div class="line__body">
                <div class="line__top">
                  <RouterLink :to="`/productos/${item.slug}`" class="line__name" @click="close">
                    {{ item.name }}
                  </RouterLink>
                  <button class="line__remove" :aria-label="`Quitar ${item.name}`" @click="removeItem(item)">
                    ✕
                  </button>
                </div>
                <p class="line__price">{{ fmt.format(item.price) }}</p>
                <p v-if="item.color" class="line__color">Color: {{ item.color }}</p>
                <div class="line__qty">
                  <button aria-label="Reducir cantidad" @click="setQty(item, item.qty - 1)">−</button>
                  <span>{{ item.qty }}</span>
                  <button aria-label="Aumentar cantidad" @click="setQty(item, item.qty + 1)">+</button>
                </div>
              </div>
            </li>
          </ul>

          <footer v-if="detailed.length" class="drawer__foot">
            <div class="drawer__subtotal">
              <span>Subtotal</span>
              <strong>{{ fmt.format(subtotal) }}</strong>
            </div>
            <p class="drawer__note">Pagás por transferencia en el siguiente paso.</p>
            <button class="btn drawer__checkout" @click="step = 'address'">
              Finalizar compra <span class="btn__arrow">→</span>
            </button>
            <button class="drawer__clear" @click="clear">Vaciar carrito</button>
          </footer>
        </template>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(40, 39, 37, 0.45);
}

.drawer {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 61;
  width: min(430px, 100vw);
  height: 100vh;
  height: 100dvh;
  background: var(--c-bg);
  display: flex;
  flex-direction: column;
  box-shadow: -24px 0 60px rgba(0, 0, 0, 0.12);
}

.drawer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 26px 28px;
  border-bottom: 1px solid var(--c-line);
}

.drawer__title {
  font-size: 26px;
}

.drawer__head-left {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.drawer__back {
  font-size: 18px;
  width: 36px;
  height: 36px;
  margin-left: -8px;
  transition: transform 0.3s var(--ease);
}

.drawer__back:hover {
  transform: translateX(-4px);
}

.drawer__title span {
  font-family: var(--font-ui);
  font-size: 13px;
  letter-spacing: 0.14em;
  color: var(--c-ink-soft);
}

.drawer__close {
  font-size: 18px;
  width: 36px;
  height: 36px;
  transition: transform 0.3s var(--ease);
}

.drawer__close:hover {
  transform: rotate(90deg);
}

.drawer__empty,
.drawer__done {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 20px;
  padding: 32px 28px;
}

.drawer__empty p,
.drawer__done p {
  color: var(--c-ink-soft);
}

.drawer__done h3 {
  font-size: 30px;
}

.drawer__list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 28px;
}

.line {
  display: grid;
  grid-template-columns: 84px 1fr;
  gap: 18px;
  padding-block: 22px;
  border-bottom: 1px solid var(--c-line);
}

.line__media {
  aspect-ratio: 4 / 5;
  position: relative;
}

.line__img {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.line__top {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.line__name {
  font-family: var(--font-display);
  font-size: 19px;
}

.line__name:hover {
  color: var(--c-accent);
}

.line__remove {
  font-size: 13px;
  color: var(--c-ink-soft);
  height: fit-content;
}

.line__remove:hover {
  color: #a04b3f;
}

.line__price {
  margin-top: 4px;
  font-size: 14px;
  letter-spacing: 0.06em;
  color: var(--c-ink-soft);
}

.line__color {
  margin-top: 4px;
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--c-ink);
}

.line__qty {
  margin-top: 12px;
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--c-line);
}

.line__qty button {
  width: 32px;
  height: 30px;
  font-size: 15px;
  transition: background 0.25s;
}

.line__qty button:hover {
  background: var(--c-panel-soft);
}

.line__qty span {
  min-width: 30px;
  text-align: center;
  font-size: 14px;
  border-inline: 1px solid var(--c-line);
  line-height: 30px;
}

.drawer__foot {
  padding: 22px 28px 28px;
  padding-bottom: calc(28px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--c-line);
  background: var(--c-panel-soft);
  flex-shrink: 0;
}

.drawer__subtotal {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 15px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.drawer__subtotal strong {
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 400;
}

.drawer__note {
  margin-top: 6px;
  font-size: 13px;
  color: var(--c-ink-soft);
}

.drawer__checkout {
  margin-top: 18px;
  width: 100%;
  justify-content: center;
}

.drawer__clear {
  display: block;
  margin: 16px auto 0;
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  border-bottom: 1px solid var(--c-line);
  padding-bottom: 4px;
}

.drawer__clear:hover {
  color: var(--c-ink);
  border-color: var(--c-ink);
}

/* ——— Checkout ——— */
.drawer__pay {
  flex: 1;
  overflow-y: auto;
  padding: 28px 28px 28px;
  padding-bottom: calc(28px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.pay__summary {
  padding-block: 14px;
  border-bottom: 1px solid var(--c-line);
}

.pay__line {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding-block: 7px;
  font-size: 15px;
  color: var(--c-ink-soft);
}

.pay__line--total {
  margin-top: 8px;
  padding-top: 14px;
  border-top: 1px solid var(--c-line);
  color: var(--c-ink);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 14px;
  align-items: baseline;
}

.pay__line--total strong {
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 400;
  letter-spacing: 0;
  text-transform: none;
}

.pay__name {
  flex: 1;
}

.pay__box {
  background: var(--c-panel-soft);
  border: 1px solid var(--c-line);
  padding: 22px;
}

.pay__step {
  font-size: 12px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  margin-bottom: 16px;
}

.pay__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
}

.pay__row--sub {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed var(--c-line);
}

.pay__row--sub > div {
  flex: 1;
  min-width: 0;
}

.pay__label {
  display: block;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  margin-bottom: 4px;
}

.pay__value {
  font-family: var(--font-display);
  font-size: 21px;
  font-weight: 400;
  overflow-wrap: anywhere;
}

.pay__value--soft {
  font-family: var(--font-ui);
  font-size: 14px;
}

.pay__copy {
  flex-shrink: 0;
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  border: 1px solid var(--c-ink);
  padding: 9px 14px;
  transition: background 0.25s, color 0.25s;
}

.pay__copy:hover {
  background: var(--c-ink);
  color: #fff;
}

.pay__cbu {
  margin-top: 12px;
  font-size: 13px;
  letter-spacing: 0.08em;
  color: var(--c-ink-soft);
  word-break: break-all;
}

.pay__amount {
  margin-top: 14px;
  font-size: 14px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.pay__amount strong {
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 0;
}

.pay__hint {
  font-size: 14px;
  line-height: 1.6;
  color: var(--c-ink-soft);
  margin-bottom: 18px;
}

.drawer__pay .drawer__checkout {
  margin-top: 0;
  text-align: center;
  text-decoration: none;
}

/* ——— Formulario de envío ——— */
.pay__intro {
  font-size: 14px;
  line-height: 1.6;
  color: var(--c-ink-soft);
}

.pay__intro strong {
  color: var(--c-ink);
  font-weight: 500;
}

.pay__form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.field label {
  display: block;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  margin-bottom: 2px;
}

.field input,
.field select,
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

.field input:focus,
.field select:focus,
.field textarea:focus {
  outline: none;
  border-color: var(--c-ink);
}

.field textarea {
  resize: vertical;
}

.pay__totals {
  border-top: 1px solid var(--c-line);
  padding-top: 8px;
  margin-top: 4px;
}

.pay__error {
  color: #a04b3f;
  font-size: 14px;
}

.pay__box--warn {
  background: transparent;
  border-color: var(--c-ink);
}

.pay__warn {
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.04em;
  margin-bottom: 16px;
  color: var(--c-ink);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.35s var(--ease);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.45s var(--ease);
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}
</style>
