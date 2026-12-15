<template>
  <footer class="footer">
    <div class="container footer__grid">
      <div>
        <p class="footer__brand">The Minimal Deco</p>
        <p class="footer__tag">Crochet hecho a mano</p>
      </div>

      <nav class="footer__nav" aria-label="Pie de página">
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/productos">Productos</RouterLink>
        <RouterLink to="/encargos">Encargos</RouterLink>
        <RouterLink to="/sobre-mi">Sobre mí</RouterLink>
        <RouterLink to="/contacto">Contacto</RouterLink>
      </nav>

      <div class="footer__contact">
        <a href="mailto:hola@theminimaldeco.com">hola@theminimaldeco.com</a>
        <a href="tel:+59892412537">+598 92 412 537</a>
        <span>Salto, Uruguay</span>
      </div>
    </div>

    <div class="container footer__bottom">
      <span>© {{ new Date().getFullYear() }} The Minimal Deco</span>
      <span>Diseño con calma y detalle</span>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  border-top: 1px solid var(--c-line);
  padding-block: clamp(48px, 8vw, 80px) 32px;
  background: var(--c-panel-soft);
}

.footer__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 40px;
}

.footer__brand {
  font-family: var(--font-display);
  font-size: 26px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.footer__tag {
  margin-top: 8px;
  font-size: 13px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
}

.footer__nav,
.footer__contact {
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: 14px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.footer__nav a:hover,
.footer__contact a:hover {
  color: var(--c-accent);
}

.footer__contact span {
  color: var(--c-ink-soft);
}

.footer__bottom {
  margin-top: clamp(40px, 6vw, 72px);
  padding-top: 24px;
  border-top: 1px solid var(--c-line);
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
}
</style>
