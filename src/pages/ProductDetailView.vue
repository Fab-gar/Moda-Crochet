<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProductCard from '../components/ProductCard.vue'
import { products } from '../data/content.js'
import { useCart } from '../composables/useCart.js'

const route = useRoute()
const router = useRouter()
const { addItem } = useCart()

const product = computed(() => products.find((p) => p.slug === route.params.slug))

watch(
  product,
  (p) => {
    if (!p) router.replace('/productos')
  },
  { immediate: true },
)

const qty = ref(1)
const added = ref(false)
const gallery = ref([])

watch(
  product,
  (p) => {
    qty.value = 1
    added.value = false
    if (!p) return
    const others = products
      .filter((x) => x.id !== p.id && x.category === p.category && x.image)
      .map((x) => x.image)
    gallery.value = [p.image, ...others, ...products.filter((x) => x.image).map((x) => x.image)]
      .filter(Boolean)
      .slice(0, 3)
  },
  { immediate: true },
)

const related = computed(() =>
  product.value
    ? products.filter((p) => p.id !== product.value.id && p.category === product.value.category).slice(0, 3)
    : [],
)

const fmt = new Intl.NumberFormat('es-UY', { style: 'currency', currency: 'UYU', maximumFractionDigits: 0 })

function add() {
  if (!product.value || added.value) return
  addItem(product.value, qty.value)
  added.value = true
  setTimeout(() => {
    added.value = false
  }, 1600)
}
</script>

<template>
  <div v-if="product" class="page">
    <nav class="crumbs container" aria-label="Migas de pan">
      <RouterLink to="/productos">Productos</RouterLink>
      <span aria-hidden="true">→</span>
      <span>{{ product.category }}</span>
      <span aria-hidden="true">→</span>
      <span class="crumbs__current">{{ product.name }}</span>
    </nav>

    <section class="detail container">
      <div class="detail__gallery">
        <div class="detail__main ph" :class="product.tone">
          <img
            v-if="product.image"
            :src="gallery[0]"
            :alt="product.name"
            class="detail__img"
          />
          <span class="ph__label">{{ product.name }}</span>
          <span v-if="product.stock <= 3" class="detail__stock">Últimas unidades</span>
        </div>
        <div class="detail__thumbs">
          <button
            v-for="(img, i) in gallery"
            :key="i"
            class="detail__thumb ph"
            :class="[product.tone, { 'is-active': i === 0 }]"
            type="button"
            :aria-label="`Vista ${i + 1}`"
            @click="gallery = [img, ...gallery.filter((g) => g !== img)]"
          >
            <img v-if="img" :src="img" alt="" class="detail__img" />
          </button>
        </div>
      </div>

      <div class="detail__info">
        <p class="eyebrow">{{ product.category }}</p>
        <h1 class="detail__name">{{ product.name }}</h1>
        <p class="detail__price">{{ fmt.format(product.price) }}</p>
        <p class="detail__desc">{{ product.description }}</p>

        <dl class="detail__specs">
          <div v-for="(value, key) in product.details" :key="key">
            <dt>{{ key }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>

        <p class="detail__stock-text" :class="{ low: product.stock <= 3 }">
          {{ product.stock <= 3 ? `Solo quedan ${product.stock} unidades` : `${product.stock} disponibles` }}
        </p>

        <div class="detail__buy">
          <div class="qty" aria-label="Cantidad">
            <button aria-label="Reducir" @click="qty = Math.max(1, qty - 1)">−</button>
            <span>{{ qty }}</span>
            <button aria-label="Aumentar" @click="qty = Math.min(product.stock, qty + 1)">+</button>
          </div>
          <button class="btn detail__add" :class="{ 'is-added': added }" @click="add">
            {{ added ? '✓ Añadido al carrito' : 'Añadir al carrito' }}
            <span v-if="!added" class="btn__arrow">→</span>
          </button>
        </div>

        <ul class="detail__perks">
          <li>Envío a todo Uruguay</li>
          <li>Hecho a mano en 2 – 5 días</li>
          <li>Cambios durante 14 días</li>
        </ul>
      </div>
    </section>

    <section v-if="related.length" class="related container">
      <h2 class="related__title" v-reveal>También te puede gustar</h2>
      <div class="related__grid">
        <ProductCard
          v-for="(p, i) in related"
          :key="p.id"
          :product="p"
          v-reveal="{ delay: i * 100 }"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.crumbs {
  padding-top: calc(var(--header-h) + 32px);
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
}

.crumbs a:hover {
  color: var(--c-ink);
}

.crumbs__current {
  color: var(--c-ink);
}

.detail {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: clamp(36px, 6vw, 88px);
  padding-block: clamp(32px, 5vw, 56px) clamp(72px, 10vw, 120px);
  align-items: start;
}

.detail__main {
  aspect-ratio: 4 / 5;
  position: relative;
}

.detail__img {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail__main .ph__label,
.detail__main .detail__stock {
  z-index: 2;
}

.detail__stock {
  position: absolute;
  z-index: 1;
  top: 18px;
  right: 18px;
  background: var(--c-dark);
  color: #fff;
  font-size: 10px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  padding: 7px 12px;
}

.detail__thumbs {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

.detail__thumb {
  aspect-ratio: 1;
  position: relative;
  opacity: 0.75;
  transition: opacity 0.3s;
}

.detail__thumb:hover,
.detail__thumb.is-active {
  opacity: 1;
}

.detail__info {
  position: sticky;
  top: calc(var(--header-h) + 24px);
}

.detail__name {
  margin-top: 12px;
  font-size: clamp(36px, 4.5vw, 56px);
}

.detail__price {
  margin-top: 14px;
  font-family: var(--font-display);
  font-size: 28px;
}

.detail__desc {
  margin-top: 22px;
  font-size: 16px;
  color: var(--c-ink-soft);
}

.detail__specs {
  margin-top: 30px;
  border-top: 1px solid var(--c-line);
  display: grid;
  gap: 14px;
  padding-top: 22px;
}

.detail__specs div {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 12px;
  font-size: 14px;
}

.detail__specs dt {
  text-transform: capitalize;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-size: 11px;
  color: var(--c-ink-soft);
  padding-top: 3px;
}

.detail__stock-text {
  margin-top: 22px;
  font-size: 13px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
}

.detail__stock-text.low {
  color: #a04b3f;
}

.detail__buy {
  margin-top: 22px;
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}

.qty {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--c-line);
}

.qty button {
  width: 44px;
  height: 52px;
  font-size: 17px;
  transition: background 0.25s;
}

.qty button:hover {
  background: var(--c-panel-soft);
}

.qty span {
  min-width: 40px;
  text-align: center;
  border-inline: 1px solid var(--c-line);
  line-height: 52px;
}

.detail__add {
  flex: 1;
  min-width: 220px;
  justify-content: center;
}

.detail__add.is-added {
  background: #3c3a37;
}

.detail__perks {
  margin-top: 28px;
  display: grid;
  gap: 8px;
  font-size: 13px;
  color: var(--c-ink-soft);
}

.detail__perks li::before {
  content: '— ';
}

.related {
  padding-bottom: clamp(72px, 10vw, 120px);
}

.related__title {
  font-size: clamp(26px, 3vw, 36px);
  margin-bottom: clamp(28px, 4vw, 44px);
}

.related__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: clamp(28px, 4vw, 48px);
}

@media (max-width: 860px) {
  .detail {
    grid-template-columns: 1fr;
  }

  .detail__info {
    position: static;
  }
}
</style>
