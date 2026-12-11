<script setup>
const links = [
  { to: '/', label: 'Home' },
  { to: '/productos', label: 'Productos' },
  { to: '/encargos', label: 'Encargos' },
  { to: '/sobre-mi', label: 'Sobre mí' },
  { to: '/contacto', label: 'Contacto' },
]

defineProps({ open: Boolean })
defineEmits(['close'])
</script>

<template>
  <Transition name="fade">
    <div v-if="open" class="overlay" @click.self="$emit('close')">
      <nav class="overlay__nav" aria-label="Menú">
        <RouterLink
          v-for="(link, i) in links"
          :key="link.to"
          :to="link.to"
          class="overlay__link"
          :style="{ animationDelay: `${140 + i * 80}ms` }"
          @click="$emit('close')"
        >
          <span class="overlay__index">0{{ i + 1 }}</span>
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="overlay__meta">
        <a href="mailto:hola@theminimaldeco.com">hola@theminimaldeco.com</a>
        <span>+598 99 123 456</span>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 40;
  background: var(--c-panel-soft);
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: var(--header-h) clamp(24px, 8vw, 120px) 48px;
}

.overlay__nav {
  display: flex;
  flex-direction: column;
  gap: clamp(8px, 2vh, 20px);
}

.overlay__link {
  font-family: var(--font-display);
  font-size: clamp(34px, 6vw, 64px);
  line-height: 1.15;
  display: flex;
  align-items: baseline;
  gap: 22px;
  opacity: 0;
  animation: linkIn 0.7s var(--ease) forwards;
  transition: color 0.3s;
}

@keyframes linkIn {
  from {
    opacity: 0;
    transform: translateY(26px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.overlay__link:hover {
  color: var(--c-accent);
}

.overlay__index {
  font-family: var(--font-ui);
  font-size: 12px;
  letter-spacing: 0.25em;
  color: var(--c-ink-soft);
}

.overlay__meta {
  margin-top: clamp(32px, 6vh, 64px);
  display: flex;
  flex-wrap: wrap;
  gap: 28px;
  font-size: 13px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  opacity: 0;
  animation: linkIn 0.7s var(--ease) 0.5s forwards;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s var(--ease);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
