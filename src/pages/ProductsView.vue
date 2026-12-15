<script setup>
import { computed, ref } from 'vue'
import ProductCard from '../components/ProductCard.vue'
import { products, categories } from '../data/content.js'

const PAGE_SIZE = 8

const filters = computed(() => ['Todo', ...categories.value])
const active = ref('Todo')
const page = ref(1)

const filtered = computed(() =>
  active.value === 'Todo' ? products : products.filter((p) => p.category === active.value),
)

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))

const visible = computed(() => {
  if (filtered.value.length <= PAGE_SIZE) return filtered.value
  const start = (page.value - 1) * PAGE_SIZE
  return filtered.value.slice(start, start + PAGE_SIZE)
})

function setFilter(c) {
  active.value = c
  page.value = 1
}

function goPage(n) {
  if (n < 1 || n > pageCount.value || n === page.value) return
  page.value = n
  document.querySelector('.shop__grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="page">
    <header class="page__hero">
      <img src="/img/hero-bandana-lima.jpg" alt="" class="page__hero-bg" />
      <div class="container page__hero-content">
        <p class="eyebrow" v-reveal>Productos</p>
        <h1 class="page__title" v-reveal="{ delay: 80 }">Colección a mano</h1>
        <p class="page__lead" v-reveal="{ delay: 160 }">
          Piezas tejidas una a una en nuestro estudio. Series cortas y colores de la paleta de la
          casa.
        </p>
      </div>
    </header>

    <section class="shop container">
      <div class="filters" role="tablist" aria-label="Filtrar por categoría" v-reveal>
        <button
          v-for="c in filters"
          :key="c"
          class="filters__btn"
          :class="{ 'is-active': active === c }"
          role="tab"
          :aria-selected="active === c"
          @click="setFilter(c)"
        >
          {{ c }}
        </button>
        <span class="filters__count">{{ filtered.length }} piezas</span>
      </div>

      <TransitionGroup name="grid" tag="div" class="shop__grid">
        <ProductCard v-for="p in visible" :key="p.id" :product="p" />
      </TransitionGroup>

      <nav v-if="pageCount > 1" class="pager" aria-label="Paginación">
        <button
          class="pager__btn pager__arrow"
          :disabled="page === 1"
          aria-label="Página anterior"
          @click="goPage(page - 1)"
        >
          ←
        </button>
        <button
          v-for="n in pageCount"
          :key="n"
          class="pager__btn"
          :class="{ 'is-active': page === n }"
          :aria-current="page === n ? 'page' : undefined"
          :aria-label="`Página ${n}`"
          @click="goPage(n)"
        >
          {{ n }}
        </button>
        <button
          class="pager__btn pager__arrow"
          :disabled="page === pageCount"
          aria-label="Página siguiente"
          @click="goPage(page + 1)"
        >
          →
        </button>
      </nav>
    </section>

    <section class="cta">
      <div class="container cta__inner" v-reveal>
        <h2 class="cta__title">¿No encuentras tu talla?</h2>
        <p class="cta__text">Tejemos a medida. Cuéntanos qué necesitas.</p>
        <RouterLink to="/encargos" class="btn"> Ver encargos <span class="btn__arrow">→</span></RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page__hero {
  position: relative;
  overflow: hidden;
  padding: calc(var(--header-h) + clamp(48px, 8vw, 96px)) 0 clamp(40px, 6vw, 72px);
  background: var(--c-panel-soft);
}

.page__hero::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(236, 234, 231, 0.96) 0%,
    rgba(236, 234, 231, 0.88) 45%,
    rgba(236, 234, 231, 0.55) 100%
  );
}

.page__hero-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 30%;
}

.page__hero-content {
  position: relative;
  z-index: 1;
}

.page__title {
  margin-top: 16px;
  font-size: clamp(40px, 6vw, 72px);
  max-width: 14ch;
}

.page__lead {
  margin-top: 22px;
  max-width: 560px;
  font-size: 17px;
  color: var(--c-ink-soft);
}

.shop {
  padding-block: clamp(40px, 6vw, 72px) clamp(72px, 10vw, 120px);
}

.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: clamp(32px, 5vw, 48px);
}

.filters__btn {
  padding: 10px 22px;
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  border: 1px solid var(--c-line);
  transition: all 0.3s var(--ease);
}

.filters__btn:hover {
  border-color: var(--c-ink);
}

.filters__btn.is-active {
  background: var(--c-dark);
  border-color: var(--c-dark);
  color: #fff;
}

.filters__count {
  margin-left: auto;
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
}

.shop__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: clamp(28px, 4vw, 48px);
  scroll-margin-top: calc(var(--header-h) + 24px);
}

.pager {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: clamp(40px, 6vw, 64px);
}

.pager__btn {
  min-width: 44px;
  height: 44px;
  padding: 0 12px;
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  border: 1px solid var(--c-line);
  transition: all 0.3s var(--ease);
}

.pager__btn:hover:not(:disabled):not(.is-active) {
  border-color: var(--c-ink);
}

.pager__btn.is-active {
  background: var(--c-dark);
  border-color: var(--c-dark);
  color: #fff;
}

.pager__btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.pager__arrow {
  letter-spacing: 0;
}

.grid-enter-active,
.grid-leave-active {
  transition: all 0.45s var(--ease);
}

.grid-enter-from,
.grid-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

.grid-leave-active {
  position: absolute;
}

.cta {
  background: var(--c-panel);
  padding-block: clamp(64px, 9vw, 104px);
}

.cta__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
}

.cta__title {
  font-size: clamp(30px, 4vw, 48px);
}
</style>
