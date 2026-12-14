<script setup>
import { ref, watch } from 'vue'
import { useCart } from '../composables/useCart.js'
import { resolveImg } from '../composables/usePhotos.js'

const props = defineProps({
  product: { type: Object, required: true },
})

const { addItem } = useCart()
const added = ref(false)
const src = ref('')

watch(
  () => props.product.image,
  (url) => {
    src.value = ''
    resolveImg(url)
      .then((u) => {
        src.value = u
      })
      .catch(() => {
        src.value = ''
      })
  },
  { immediate: true },
)

const fmt = new Intl.NumberFormat('es-UY', { style: 'currency', currency: 'UYU', maximumFractionDigits: 0 })

function add() {
  if (added.value) return
  addItem(props.product)
  added.value = true
  setTimeout(() => {
    added.value = false
  }, 1400)
}
</script>

<template>
  <article class="card">
    <RouterLink :to="`/productos/${product.slug}`" class="card__media ph" :class="product.tone">
      <img
        v-if="src"
        :src="src"
        :alt="product.name"
        class="card__img"
        loading="lazy"
      />
      <span class="ph__label">{{ product.category }}</span>
      <span v-if="product.stock <= 3" class="card__stock">Últimas unidades</span>
    </RouterLink>

    <div class="card__body">
      <div class="card__info">
        <RouterLink :to="`/productos/${product.slug}`" class="card__title">
          {{ product.name }}
        </RouterLink>
        <span class="card__price">{{ fmt.format(product.price) }}</span>
      </div>
      <button class="card__add" :class="{ 'is-added': added }" @click="add">
        {{ added ? '✓ Añadido' : 'Añadir al carrito' }}
      </button>
    </div>
  </article>
</template>

<style scoped>
.card__media {
  display: block;
  aspect-ratio: 4 / 5;
  position: relative;
}

.card__img {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s var(--ease);
}

.card:hover .card__img {
  transform: scale(1.04);
}

.card__media .ph__label,
.card__media .card__stock {
  z-index: 2;
}

.card__stock {
  position: absolute;
  top: 14px;
  right: 14px;
  background: var(--c-dark);
  color: #fff;
  font-size: 10px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  padding: 6px 10px;
}

.card__body {
  padding-top: 16px;
}

.card__info {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 14px;
}

.card__title {
  font-family: var(--font-display);
  font-size: clamp(19px, 2vw, 24px);
  transition: color 0.3s;
}

.card__title:hover {
  color: var(--c-accent);
}

.card__price {
  font-size: 15px;
  letter-spacing: 0.06em;
  white-space: nowrap;
}

.card__add {
  margin-top: 12px;
  width: 100%;
  padding: 13px 18px;
  border: 1px solid var(--c-line);
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  transition: all 0.35s var(--ease);
}

.card__add:hover {
  background: var(--c-dark);
  border-color: var(--c-dark);
  color: #fff;
}

.card__add.is-added {
  background: var(--c-dark);
  border-color: var(--c-dark);
  color: #fff;
}
</style>
