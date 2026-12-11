<script setup>
const networks = [
  {
    name: 'Facebook',
    href: '#',
    path: 'M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.5v3h2.8V21h3.2z',
  },
  {
    name: 'Instagram',
    href: '#',
    path: 'M12 8.2A3.8 3.8 0 1 0 12 15.8 3.8 3.8 0 0 0 12 8.2zm0 6.2a2.4 2.4 0 1 1 0-4.8 2.4 2.4 0 0 1 0 4.8zM17.4 8a.9.9 0 1 1-1.8 0 .9.9 0 0 1 1.8 0zM12 5.6c1.9 0 2.1 0 2.9.1.7 0 1.1.2 1.4.3.3.1.6.3.8.6.3.2.5.5.6.8.1.3.3.7.3 1.4.1.8.1 1 .1 2.9s0 2.1-.1 2.9c0 .7-.2 1.1-.3 1.4-.1.3-.3.6-.6.8-.2.3-.5.5-.8.6-.3.1-.7.3-1.4.3-.8.1-1 .1-2.9.1s-2.1 0-2.9-.1c-.7 0-1.1-.2-1.4-.3-.3-.1-.6-.3-.8-.6-.3-.2-.5-.5-.6-.8-.1-.3-.3-.7-.3-1.4-.1-.8-.1-1-.1-2.9s0-2.1.1-2.9c0-.7.2-1.1.3-1.4.1-.3.3-.6.6-.8.2-.3.5-.5.8-.6.3-.1.7-.3 1.4-.3.8-.1 1-.1 2.9-.1zM12 4c-2 0-2.2 0-3 .1-.8 0-1.4.2-1.9.4-.5.2-1 .5-1.4.9-.4.4-.7.9-.9 1.4-.2.5-.3 1.1-.4 1.9C4.3 9.5 4.3 9.7 4.3 12s0 2.2.1 3c0 .8.2 1.4.4 1.9.2.5.5 1 .9 1.4.4.4.9.7 1.4.9.5.2 1.1.3 1.9.4.8.1 1 .1 3 .1s2.2 0 3-.1c.8 0 1.4-.2 1.9-.4.5-.2 1-.5 1.4-.9.4-.4.7-.9.9-1.4.2-.5.3-1.1.4-1.9.1-.8.1-1 .1-3s0-2.2-.1-3c0-.8-.2-1.4-.4-1.9-.2-.5-.5-1-.9-1.4-.4-.4-.9-.7-1.4-.9-.5-.2-1.1-.3-1.9-.4-.8-.1-1-.1-3-.1z',
  },
  {
    name: 'Twitter',
    href: '#',
    path: 'M17.2 5.6h2l-4.4 5 5.2 6.9h-4.1l-3.2-4.2-3.7 4.2H4.9l4.7-5.4L4.7 5.6h4.2l2.9 3.8 3.4-3.8zm-.7 10.8h1.1L8.6 6.7H7.4l9.1 9.7z',
  },
  {
    name: 'YouTube',
    href: '#',
    path: 'M20.6 8.2c-.2-.9-.9-1.6-1.8-1.7C17.2 6.2 12 6.2 12 6.2s-5.2 0-6.8.3c-.9.1-1.6.8-1.8 1.7C3.1 9.8 3.1 12 3.1 12s0 2.2.3 3.8c.2.9.9 1.6 1.8 1.7 1.6.3 6.8.3 6.8.3s5.2 0 6.8-.3c.9-.1 1.6-.8 1.8-1.7.3-1.6.3-3.8.3-3.8s0-2.2-.3-3.8zM10.4 14.9V9.1l4.8 2.9-4.8 2.9z',
  },
]
</script>

<template>
  <ul class="social" aria-label="Redes sociales">
    <li v-for="n in networks" :key="n.name">
      <a :href="n.href" :aria-label="n.name" :title="n.name">
        <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
          <path :d="n.path" />
        </svg>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.social {
  position: fixed;
  left: clamp(14px, 2.4vw, 34px);
  bottom: clamp(40px, 10vh, 110px);
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 26px;
}

.social a {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  color: var(--c-ink);
  border: 1px solid transparent;
  border-radius: 50%;
  transition: color 0.3s, border-color 0.3s, transform 0.3s var(--ease);
}

.social a:hover {
  color: var(--c-accent);
  border-color: var(--c-line);
  transform: translateY(-3px);
}

@media (max-width: 700px) {
  .social {
    display: none;
  }
}
</style>
