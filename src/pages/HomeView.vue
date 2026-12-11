<script setup>
import SocialSidebar from '../components/SocialSidebar.vue'
import SectionHeading from '../components/SectionHeading.vue'
import ProductCard from '../components/ProductCard.vue'
import { products, encargos } from '../data/content.js'

const featured = products.filter((p) => p.featured)
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="hero__panel">
        <h1 class="hero__title">
          <span>Moda en</span>
          <span>Crochet</span>
        </h1>
      </div>

      <div class="hero__media ph ph--sage" role="img" aria-label="Prenda de crochet tejida a mano">
        <img src="/img/prenda-2.jpg" alt="" class="hero__img" />
        <span class="ph__label">Hecho a mano · Punto a punto</span>
      </div>

      <span class="hero__line" aria-hidden="true"></span>

      <RouterLink to="/productos" class="hero__cta">
        <span>Ver Productos</span>
        <span class="hero__cta-divider" aria-hidden="true"></span>
        <span class="hero__cta-arrow" aria-hidden="true">→</span>
      </RouterLink>
    </section>

    <SocialSidebar />

    <section class="intro container">
      <SectionHeading
        eyebrow="The Minimal Deco"
        title="Piezas tejidas con calma, para vestir y habitar"
        text="Cada prenda y cada bolso nacen de un punto a mano, en series cortas y con materiales nobles. Sin prisa, sin fábricas: solo ganchillo, hilo y tiempo."
        class="intro__heading"
      />
      <div class="intro__stats" v-reveal="{ delay: 150 }">
        <div class="stat">
          <span class="stat__num">100%</span>
          <span class="stat__label">Hecho a mano</span>
        </div>
        <div class="stat">
          <span class="stat__num">12</span>
          <span class="stat__label">Años tejiendo</span>
        </div>
        <div class="stat">
          <span class="stat__num">900+</span>
          <span class="stat__label">Piezas entregadas</span>
        </div>
      </div>
    </section>

    <section class="work container">
      <div class="work__head">
        <SectionHeading eyebrow="Destacados" title="Lo que más se lleva" />
        <RouterLink to="/productos" class="work__all" v-reveal>Ver todos →</RouterLink>
      </div>
      <div class="work__grid">
        <ProductCard
          v-for="(p, i) in featured"
          :key="p.id"
          :product="p"
          v-reveal="{ delay: i * 100 }"
        />
      </div>
    </section>

    <section class="services">
      <div class="container">
        <SectionHeading
          eyebrow="Encargos"
          title="También tejemos para ti"
          text="¿No encuentras tu color o tu talla? Creamos la pieza que imaginas, desde una muestra física hasta la entrega."
        />
        <ul class="services__list">
          <li
            v-for="(e, i) in encargos.slice(0, 3)"
            :key="e.n"
            v-reveal="{ delay: i * 100 }"
            class="services__item"
          >
            <span class="services__n">{{ e.n }}</span>
            <h3 class="services__title">{{ e.title }}</h3>
            <p class="services__text">{{ e.text }}</p>
          </li>
        </ul>
        <RouterLink to="/encargos" class="services__more" v-reveal>
          Cómo funciona un encargo →
        </RouterLink>
      </div>
    </section>

    <section class="cta">
      <div class="container cta__inner" v-reveal>
        <h2 class="cta__title">¿Buscas algo especial?</h2>
        <p class="cta__text">Cuéntanos la pieza que tienes en mente y te respondemos en 24 h.</p>
        <RouterLink to="/contacto" class="btn">
          Hablemos
          <span class="btn__arrow">→</span>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ——— Hero ——— */
.hero {
  position: relative;
  display: grid;
  grid-template-columns: 37% 63%;
  min-height: 100vh;
}

.hero__panel {
  position: relative;
  z-index: 2;
  background: var(--c-panel);
  display: flex;
  align-items: center;
  padding: var(--header-h) clamp(28px, 4vw, 64px) 80px clamp(64px, 8vw, 120px);
}

.hero__title {
  font-size: clamp(48px, 7vw, 104px);
  color: var(--c-ink);
}

.hero__title span {
  display: block;
}

.hero__media {
  position: relative;
  min-height: 100vh;
}

.hero__img {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero__media .ph__label {
  z-index: 2;
  color: rgba(255, 255, 255, 0.98);
  font-size: 12px;
  font-weight: 500;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.75), 0 2px 18px rgba(0, 0, 0, 0.55);
}

.hero__line {
  position: absolute;
  left: clamp(64px, 8vw, 120px);
  right: 0;
  bottom: 21%;
  height: 1px;
  background: rgba(255, 255, 255, 0.85);
  z-index: 2;
}

.hero__cta {
  position: absolute;
  right: 0;
  bottom: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 22px;
  background: var(--c-dark);
  color: #fff;
  padding: 34px clamp(28px, 4vw, 52px);
  font-size: 15px;
  letter-spacing: 0.08em;
  transition: background 0.35s var(--ease);
}

.hero__cta:hover {
  background: #3c3a37;
}

.hero__cta-divider {
  width: 1px;
  height: 26px;
  background: rgba(255, 255, 255, 0.5);
}

.hero__cta-arrow {
  transition: transform 0.35s var(--ease);
}

.hero__cta:hover .hero__cta-arrow {
  transform: translateX(6px);
}

/* ——— Intro ——— */
.intro {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: clamp(40px, 6vw, 96px);
  align-items: end;
  padding-block: clamp(80px, 12vw, 140px);
}

.intro__stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  border-top: 1px solid var(--c-line);
  padding-top: 32px;
}

.stat__num {
  display: block;
  font-family: var(--font-display);
  font-size: clamp(34px, 4vw, 48px);
}

.stat__label {
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
}

/* ——— Destacados ——— */
.work {
  padding-block: 0 clamp(80px, 12vw, 140px);
}

.work__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;
  flex-wrap: wrap;
}

.work__all {
  font-size: 13px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  border-bottom: 1px solid var(--c-ink);
  padding-bottom: 6px;
}

.work__grid {
  margin-top: clamp(40px, 6vw, 64px);
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: clamp(28px, 4vw, 48px);
}

/* ——— Encargos ——— */
.services {
  background: var(--c-panel-soft);
  padding-block: clamp(72px, 10vw, 120px);
}

.services__list {
  margin-top: clamp(40px, 6vw, 64px);
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: clamp(28px, 4vw, 48px);
}

.services__item {
  border-top: 1px solid var(--c-line);
  padding-top: 24px;
}

.services__n {
  font-size: 12px;
  letter-spacing: 0.24em;
  color: var(--c-ink-soft);
}

.services__title {
  margin-top: 14px;
  font-size: clamp(22px, 2.4vw, 28px);
}

.services__text {
  margin-top: 12px;
  font-size: 15px;
  color: var(--c-ink-soft);
}

.services__more {
  display: inline-block;
  margin-top: clamp(36px, 5vw, 56px);
  font-size: 13px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  border-bottom: 1px solid var(--c-ink);
  padding-bottom: 6px;
}

/* ——— CTA ——— */
.cta {
  background: var(--c-panel);
  padding-block: clamp(72px, 10vw, 120px);
}

.cta__inner {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.cta__title {
  font-size: clamp(32px, 5vw, 56px);
}

.cta__text {
  color: var(--c-ink-soft);
  font-size: 17px;
  max-width: 480px;
}

/* ——— Responsive ——— */
@media (max-width: 900px) {
  .hero {
    position: relative;
    grid-template-columns: 1fr;
    min-height: auto;
  }

  .hero__panel {
    position: absolute;
    inset: 0;
    z-index: 2;
    min-height: 0;
    background: transparent;
    align-items: flex-start;
    padding: calc(var(--header-h) + 28px) clamp(28px, 8vw, 64px) 96px;
    pointer-events: none;
  }

  .hero__title {
    color: #fff;
    text-shadow: 0 2px 6px rgba(0, 0, 0, 0.55), 0 4px 28px rgba(0, 0, 0, 0.4);
  }

  .hero__media {
    min-height: 78vh;
  }

  .hero__media.ph::after {
    z-index: 1;
    background: linear-gradient(
      180deg,
      rgba(28, 27, 24, 0.55) 0%,
      rgba(28, 27, 24, 0.18) 36%,
      transparent 58%
    );
  }

  .hero__line {
    display: none;
  }

  .hero__cta {
    position: static;
    justify-content: center;
  }

  .intro {
    grid-template-columns: 1fr;
  }
}
</style>
