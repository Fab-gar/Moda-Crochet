<script setup>
const values = [
  {
    t: "Menos, pero mejor",
    d: "Series cortas y materiales nobles antes que volumen y tendencias pasajeras.",
  },
  {
    t: "El tiempo se nota",
    d: "Cada punto cuenta: no aceleramos el tejido para respetar el acabado de cada pieza.",
  },
  {
    t: "Trato directo",
    d: "Hablas con quien teje tu prenda, sin intermediarios ni centros de llamadas.",
  },
];
</script>

<template>
  <div class="page">
    <header class="page__hero">
      <div class="container">
        <p class="eyebrow" v-reveal>Sobre mí</p>
        <h1 class="page__title" v-reveal="{ delay: 80 }">Hola, soy Flavia</h1>
      </div>
    </header>

    <section class="about container">
      <div
        class="about__media ph ph--sage"
        v-reveal
        role="img"
        aria-label="Un bicho feo, mascota del estudio"
      >
        <svg class="about__bug" viewBox="0 0 400 500" aria-hidden="true">
          <rect width="400" height="500" fill="#c9d1c4" />
          <ellipse cx="200" cy="470" rx="150" ry="24" fill="#b4bfae" />

          <g stroke="#4a5138" stroke-width="11" stroke-linecap="round" fill="none">
            <path d="M95 300 Q40 330 55 395 Q60 420 45 445" />
            <path d="M100 350 Q50 385 70 435" />
            <path d="M115 400 Q85 445 105 470" />
            <path d="M305 300 Q360 330 345 395 Q340 420 355 445" />
            <path d="M300 350 Q350 385 330 435" />
            <path d="M285 400 Q315 445 295 470" />
          </g>
          <g fill="#4a5138">
            <circle cx="45" cy="447" r="9" />
            <circle cx="70" cy="437" r="8" />
            <circle cx="105" cy="472" r="9" />
            <circle cx="355" cy="447" r="9" />
            <circle cx="330" cy="437" r="8" />
            <circle cx="295" cy="472" r="9" />
          </g>

          <g stroke="#4a5138" stroke-width="8" stroke-linecap="round" fill="none">
            <path d="M165 195 Q145 120 105 95" />
            <path d="M240 190 Q265 140 300 150" />
          </g>
          <circle cx="103" cy="93" r="14" fill="#6f7d4a" stroke="#4a5138" stroke-width="5" />
          <circle cx="302" cy="151" r="12" fill="#6f7d4a" stroke="#4a5138" stroke-width="5" />

          <ellipse cx="200" cy="310" rx="132" ry="118" fill="#8a9a62" />
          <circle cx="98" cy="262" r="44" fill="#8a9a62" />
          <circle cx="302" cy="272" r="40" fill="#8a9a62" />
          <circle cx="130" cy="205" r="30" fill="#8a9a62" />
          <circle cx="275" cy="200" r="26" fill="#8a9a62" />

          <g fill="#6f7d4a">
            <circle cx="115" cy="355" r="16" />
            <circle cx="285" cy="370" r="13" />
            <circle cx="200" cy="415" r="15" />
            <circle cx="320" cy="320" r="10" />
            <circle cx="80" cy="310" r="11" />
          </g>
          <g fill="#a3b178">
            <circle cx="155" cy="400" r="10" />
            <circle cx="255" cy="410" r="9" />
            <circle cx="335" cy="275" r="8" />
            <circle cx="72" cy="255" r="9" />
          </g>

          <g stroke="#4a5138" stroke-width="5" stroke-linecap="round">
            <path d="M120 200 L108 178" />
            <path d="M150 185 L145 160" />
            <path d="M255 182 L262 158" />
            <path d="M285 205 L300 186" />
            <path d="M70 290 L46 282" />
            <path d="M332 300 L356 294" />
          </g>

          <circle cx="158" cy="272" r="46" fill="#f7f5ee" stroke="#3d4230" stroke-width="6" />
          <circle cx="248" cy="256" r="35" fill="#f7f5ee" stroke="#3d4230" stroke-width="6" />
          <circle cx="170" cy="282" r="17" fill="#22201a" />
          <circle cx="240" cy="264" r="13" fill="#22201a" />
          <circle cx="176" cy="276" r="5" fill="#fff" />
          <circle cx="244" cy="259" r="4" fill="#fff" />
          <path d="M120 240 Q158 222 196 238" stroke="#3d4230" stroke-width="9" fill="none" stroke-linecap="round" />
          <path d="M222 218 Q248 206 275 220" stroke="#3d4230" stroke-width="8" fill="none" stroke-linecap="round" />

          <ellipse cx="196" cy="318" rx="9" ry="7" fill="#3d4230" />
          <ellipse cx="226" cy="314" rx="8" ry="6" fill="#3d4230" />

          <path d="M148 352 Q200 402 268 342" stroke="#3d4230" stroke-width="9" fill="none" stroke-linecap="round" />
          <path d="M205 372 L232 366 L224 396 Z" fill="#f7f5ee" stroke="#3d4230" stroke-width="4" stroke-linejoin="round" />

          <path d="M150 330 Q160 340 172 334" stroke="#6f7d4a" stroke-width="6" fill="none" stroke-linecap="round" />
        </svg>
        <span class="ph__label">Flavia Menoni · Fundadora</span>
      </div>

      <div class="about__body" v-reveal="{ delay: 120 }">
        <p class="about__lead">
          Tejedora de crochet afincada en Salto Uruguay. Llevo un dia
          convirtiendo madejas en prendas que la gente no se pone nunca.
        </p>
        <p>
          Aprendí a tejer con mi abuela y luego me formé en diseño de modas; de
          ahí viene mi obsesión por la caída del punto y la paleta de color.
          Fundé The Minimal Deco en 2019 después de trabajar para marcas
          grandes, con la idea de hacer moda más cercana: piezas lentas, series
          cortas y un trato directo.
        </p>
        <p>
          Fuera del estudio, me encontrarás en mercados de artesanía buscando
          hilos nuevos o tomando notas de color en cafés con mucha luz.
        </p>

        <dl class="about__data">
          <div>
            <dt>Formación</dt>
            <dd>Diseño de modas · Salto</dd>
          </div>
          <div>
            <dt>Base</dt>
            <dd>Salto, Uruguay</dd>
          </div>
          <div>
            <dt>Idioma</dt>
            <dd>Apenas Spanish</dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="values">
      <div class="container">
        <h2 class="values__title" v-reveal>Con qué no negocio</h2>
        <div class="values__grid">
          <article
            v-for="(v, i) in values"
            :key="v.t"
            v-reveal="{ delay: i * 100 }"
            class="values__card"
          >
            <span class="values__n">0{{ i + 1 }}</span>
            <h3>{{ v.t }}</h3>
            <p>{{ v.d }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="cta container" v-reveal>
      <h2 class="cta__title">Trabajemos juntos</h2>
      <RouterLink to="/contacto" class="btn">
        Escribirme <span class="btn__arrow">→</span></RouterLink
      >
    </section>
  </div>
</template>

<style scoped>
.page__hero {
  padding: calc(var(--header-h) + clamp(48px, 8vw, 96px)) 0
    clamp(40px, 6vw, 72px);
  background: var(--c-panel-soft);
}

.page__title {
  margin-top: 16px;
  font-size: clamp(40px, 6vw, 72px);
}

.about {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: clamp(36px, 6vw, 88px);
  padding-block: clamp(56px, 9vw, 110px);
  align-items: start;
}

.about__media {
  aspect-ratio: 4 / 5;
  position: sticky;
  top: calc(var(--header-h) + 24px);
}

.about__bug {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
}

.about__media .ph__label {
  z-index: 2;
  color: #26251f;
  font-size: 12px;
  font-weight: 500;
  text-shadow: 0 0 8px rgba(247, 245, 238, 0.9), 0 0 22px rgba(247, 245, 238, 0.7);
}

.about__lead {
  font-family: var(--font-display);
  font-size: clamp(22px, 2.6vw, 30px);
  line-height: 1.35;
  margin-bottom: 24px;
}

.about__body p + p {
  margin-top: 18px;
  color: var(--c-ink-soft);
}

.about__data {
  margin-top: 40px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 24px;
  border-top: 1px solid var(--c-line);
  padding-top: 28px;
}

.about__data dt {
  font-size: 11px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
}

.about__data dd {
  margin-top: 6px;
  font-size: 15px;
}

.values {
  background: var(--c-panel-soft);
  padding-block: clamp(72px, 10vw, 120px);
}

.values__title {
  font-size: clamp(30px, 4vw, 48px);
}

.values__grid {
  margin-top: clamp(36px, 5vw, 56px);
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: clamp(28px, 4vw, 48px);
}

.values__card {
  border-top: 1px solid var(--c-line);
  padding-top: 22px;
}

.values__n {
  font-size: 12px;
  letter-spacing: 0.24em;
  color: var(--c-ink-soft);
}

.values__card h3 {
  margin-top: 12px;
  font-size: 24px;
}

.values__card p {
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

@media (max-width: 860px) {
  .about {
    grid-template-columns: 1fr;
  }

  .about__media {
    position: relative;
    top: 0;
    max-width: 420px;
  }
}
</style>
