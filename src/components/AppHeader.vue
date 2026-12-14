<script setup>
import { ref, watch, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useCart } from '../composables/useCart.js'
import { useMenu } from '../composables/useMenu.js'
import { useAdmin } from '../composables/useAdmin.js'

const route = useRoute()
const scrolled = ref(false)
const { count, open: openCart } = useCart()
const { menu, close: closeMenu, toggle: toggleMenu } = useMenu()
const { state: admin } = useAdmin()

const isHome = computed(() => route.path === '/')

function onScroll() {
  scrolled.value = window.scrollY > 24
}

function onResize() {
  if (window.innerWidth > 900) closeMenu()
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  onScroll()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
})

watch(
  () => route.fullPath,
  () => {
    closeMenu()
  },
)
</script>

<template>
  <header class="header" :class="{ 'is-scrolled': scrolled || isHome }">
    <RouterLink to="/" class="logo" aria-label="The Minimal Deco — inicio">
      <span class="logo__top">The</span>
      <span class="logo__main">Minimal</span>
      <span class="logo__bottom">Deco</span>
    </RouterLink>

    <nav class="nav" aria-label="Principal">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/productos">Productos</RouterLink>
      <RouterLink to="/encargos">Encargos</RouterLink>
      <RouterLink to="/sobre-mi">Sobre mí</RouterLink>
      <RouterLink to="/contacto">Contacto</RouterLink>
    </nav>

    <RouterLink v-if="!admin.authed" to="/ingresar" class="nav__login">Ingresar</RouterLink>
    <RouterLink v-else to="/admin" class="nav__admin">Ingresar producto</RouterLink>

    <button
      class="cart"
      :class="{ 'has-items': count > 0 }"
      :aria-label="`Carrito, ${count} artículos`"
      @click="openCart"
    >
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <path d="M5 8h14l-1.2 12H6.2L5 8z" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      </svg>
      <Transition name="pop">
        <span v-if="count > 0" :key="count" class="cart__badge">{{ count }}</span>
      </Transition>
    </button>

    <button
      class="burger"
      :class="{ 'is-open': menu.open }"
      :aria-expanded="menu.open"
      aria-label="Abrir menú"
      @click="toggleMenu"
    >
      <span></span>
      <span></span>
    </button>
  </header>
</template>

<style scoped>
.header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 50;
  height: var(--header-h);
  display: flex;
  align-items: center;
  gap: 32px;
  padding-inline: clamp(20px, 4vw, 48px);
  background: transparent;
  border-bottom: 1px solid transparent;
  transition: background 0.35s var(--ease), border-color 0.35s var(--ease),
    box-shadow 0.35s var(--ease);
}

.header.is-scrolled {
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom-color: var(--c-line);
  box-shadow: 0 8px 30px rgba(60, 58, 55, 0.06);
}

.logo {
  position: relative;
  z-index: 45;
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
  text-transform: uppercase;
  color: var(--c-ink);
}

.logo__top,
.logo__bottom {
  font-size: 9px;
  letter-spacing: 0.42em;
  padding-inline: 4px;
}

.logo__top {
  border-bottom: 1px solid var(--c-ink);
  padding-bottom: 3px;
  margin-bottom: 3px;
}

.logo__main {
  font-size: 21px;
  letter-spacing: 0.14em;
  font-weight: 400;
  padding-inline: 6px;
}

.logo__bottom {
  border-top: 1px solid var(--c-ink);
  padding-top: 3px;
  margin-top: 3px;
}

.nav {
  margin-left: auto;
  display: flex;
  gap: clamp(20px, 3vw, 44px);
}

.nav a {
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  position: relative;
  padding-block: 6px;
}

.nav a::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 1px;
  background: var(--c-ink);
  transform: scaleX(0);
  transform-origin: right;
  transition: transform 0.35s var(--ease);
}

.nav a:hover::after,
.nav a.router-link-active::after {
  transform: scaleX(1);
  transform-origin: left;
}

.nav__login {
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  transition: color 0.3s;
}

.nav__login:hover {
  color: var(--c-ink);
}

.nav__admin {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  border: 1px solid var(--c-ink);
  padding: 9px 16px;
  transition: background 0.3s, color 0.3s;
}

.nav__admin:hover {
  background: var(--c-ink);
  color: #fff;
}

.burger {
  position: relative;
  z-index: 45;
  width: 34px;
  height: 22px;
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 7px;
  margin-left: clamp(4px, 2vw, 24px);
}

.burger span {
  display: block;
  height: 1.5px;
  background: var(--c-ink);
  transition: transform 0.35s var(--ease), width 0.35s var(--ease);
}

.burger span:last-child {
  width: 70%;
  margin-left: auto;
}

.burger:hover span:last-child {
  width: 100%;
}

.burger.is-open span:first-child {
  transform: translateY(4.25px) rotate(45deg);
}

.burger.is-open span:last-child {
  width: 100%;
  transform: translateY(-4.25px) rotate(-45deg);
}

.cart {
  position: relative;
  z-index: 45;
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  margin-left: clamp(4px, 1.5vw, 16px);
  transition: color 0.3s;
}

.cart:hover {
  color: var(--c-accent);
}

.cart__badge {
  position: absolute;
  top: 2px;
  right: 0;
  min-width: 17px;
  height: 17px;
  padding-inline: 4px;
  border-radius: 999px;
  background: var(--c-dark);
  color: #fff;
  font-size: 10px;
  line-height: 17px;
  text-align: center;
}

.pop-enter-active,
.pop-leave-active {
  transition: transform 0.3s var(--ease), opacity 0.3s;
}

.pop-enter-from,
.pop-leave-to {
  transform: scale(0.4);
  opacity: 0;
}

@media (max-width: 900px) {
  .header {
    gap: 14px;
  }

  .nav {
    display: none;
  }

  .nav__login,
  .nav__admin {
    margin-left: auto;
    font-size: 10px;
    letter-spacing: 0.1em;
    padding: 8px 11px;
  }

  .cart {
    margin-left: 0;
  }

  .burger {
    display: flex;
    margin-left: clamp(4px, 2vw, 24px);
  }
}
</style>
