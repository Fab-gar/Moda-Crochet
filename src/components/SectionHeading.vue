<script setup>
defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, required: true },
  text: { type: String, default: '' },
})
</script>

<template>
  <div class="heading" v-reveal>
    <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
    <h2 class="heading__title">{{ title }}</h2>
    <p v-if="text" class="heading__text">{{ text }}</p>
  </div>
</template>

<style scoped>
.heading {
  max-width: 640px;
}

.heading__title {
  margin-top: 14px;
  font-size: clamp(32px, 4.5vw, 52px);
}

.heading__text {
  margin-top: 18px;
  font-size: 17px;
  color: var(--c-ink-soft);
}
</style>
