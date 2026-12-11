<script setup>
import SectionHeading from '../components/SectionHeading.vue'
import { encargos, encargoProcess } from '../data/content.js'
</script>

<template>
  <div class="page">
    <header class="page__hero">
      <div class="container">
        <p class="eyebrow" v-reveal>Encargos</p>
        <h1 class="page__title" v-reveal="{ delay: 80 }">Tejemos lo que imaginas</h1>
        <p class="page__lead" v-reveal="{ delay: 160 }">
          Prendas, bolsos y piezas de hogar hechas a medida según tus medidas, tu color y tu ritmo.
          Sin prisas y con muestra física antes de empezar.
        </p>
      </div>
    </header>

    <section class="list container">
      <article
        v-for="(e, i) in encargos"
        :key="e.n"
        v-reveal="{ delay: i * 60 }"
        class="list__item"
      >
        <span class="list__n">{{ e.n }}</span>
        <div class="list__body">
          <h2 class="list__title">{{ e.title }}</h2>
          <p class="list__text">{{ e.text }}</p>
        </div>
        <RouterLink to="/contacto" class="list__link" :aria-label="`Encargar ${e.title}`">
          →
        </RouterLink>
      </article>
    </section>

    <section class="process">
      <div class="container">
        <SectionHeading eyebrow="Proceso" title="Cómo funciona un encargo" />
        <ol class="process__grid">
          <li
            v-for="(step, i) in encargoProcess"
            :key="step.step"
            v-reveal="{ delay: i * 90 }"
          >
            <span class="process__n">0{{ i + 1 }}</span>
            <h3 class="process__title">{{ step.step }}</h3>
            <p class="process__text">{{ step.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section class="cta container" v-reveal>
      <h2 class="cta__title">¿Empezamos tu pieza?</h2>
      <RouterLink to="/contacto" class="btn"> Cuéntanos tu idea <span class="btn__arrow">→</span></RouterLink>
    </section>
  </div>
</template>

<style scoped>
.page__hero {
  padding: calc(var(--header-h) + clamp(48px, 8vw, 96px)) 0 clamp(48px, 7vw, 88px);
  background: var(--c-panel-soft);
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

.list {
  padding-block: clamp(48px, 8vw, 96px);
}

.list__item {
  display: grid;
  grid-template-columns: 64px 1fr auto;
  gap: clamp(16px, 4vw, 48px);
  align-items: center;
  padding-block: clamp(28px, 4vw, 44px);
  border-bottom: 1px solid var(--c-line);
}

.list__item:first-child {
  border-top: 1px solid var(--c-line);
}

.list__n {
  font-size: 13px;
  letter-spacing: 0.24em;
  color: var(--c-ink-soft);
}

.list__title {
  font-size: clamp(26px, 3.4vw, 40px);
}

.list__text {
  margin-top: 10px;
  max-width: 620px;
  color: var(--c-ink-soft);
}

.list__link {
  font-size: 24px;
  transition: transform 0.35s var(--ease);
}

.list__item:hover .list__link {
  transform: translateX(8px);
}

.process {
  background: var(--c-panel-soft);
  padding-block: clamp(72px, 10vw, 120px);
}

.process__grid {
  margin-top: clamp(40px, 6vw, 64px);
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: clamp(28px, 4vw, 48px);
  list-style: none;
}

.process__grid li {
  border-top: 1px solid var(--c-line);
  padding-top: 22px;
}

.process__n {
  font-size: 12px;
  letter-spacing: 0.24em;
  color: var(--c-ink-soft);
}

.process__title {
  margin-top: 12px;
  font-size: 24px;
}

.process__text {
  margin-top: 10px;
  font-size: 15px;
  color: var(--c-ink-soft);
}

.cta {
  padding-block: clamp(72px, 10vw, 120px);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
}

.cta__title {
  font-size: clamp(30px, 4vw, 48px);
}

@media (max-width: 700px) {
  .list__item {
    grid-template-columns: 40px 1fr;
  }

  .list__link {
    display: none;
  }
}
</style>
