<script setup>
import { ref, watch } from 'vue'
import { useCart } from '../composables/useCart.js'

const { state, detailed, subtotal, setQty, removeItem, clear, close } = useCart()

const checkedOut = ref(false)

watch(
  () => state.open,
  (open) => {
    document.body.style.overflow = open ? 'hidden' : ''
    if (!open) checkedOut.value = false
  },
)

const fmt = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })

function checkout() {
  checkedOut.value = true
  clear()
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
          <h2 class="drawer__title">Tu carrito <span v-if="detailed.length">({{ detailed.length }})</span></h2>
          <button class="drawer__close" aria-label="Cerrar carrito" @click="close">✕</button>
        </header>

        <div v-if="checkedOut" class="drawer__done">
          <h3>¡Pedido recibido!</h3>
          <p>Te escribimos en menos de 24 h para confirmar el envío. Gracias por apoyar el trabajo manual.</p>
          <button class="btn" @click="close">Seguir mirando <span class="btn__arrow">→</span></button>
        </div>

        <template v-else>
          <div v-if="!detailed.length" class="drawer__empty">
            <p>Tu carrito está vacío.</p>
            <RouterLink to="/productos" class="btn" @click="close">
              Ver productos <span class="btn__arrow">→</span>
            </RouterLink>
          </div>

          <ul v-else class="drawer__list">
            <li v-for="item in detailed" :key="item.id" class="line">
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
            <p class="drawer__note">Envío calculado en el siguiente paso.</p>
            <button class="btn drawer__checkout" @click="checkout">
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
  border-top: 1px solid var(--c-line);
  background: var(--c-panel-soft);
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
