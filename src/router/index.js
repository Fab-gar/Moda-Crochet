import { createRouter, createWebHistory } from 'vue-router'
import { loadCatalog } from '../data/content.js'
import { authReady, useAuth } from '../composables/useAuth.js'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('../pages/HomeView.vue'), meta: { title: 'Crochet a mano' } },
    { path: '/productos', name: 'productos', component: () => import('../pages/ProductsView.vue'), meta: { title: 'Productos' } },
    { path: '/productos/:slug', name: 'producto', component: () => import('../pages/ProductDetailView.vue'), meta: { title: 'Producto' } },
    { path: '/encargos', name: 'encargos', component: () => import('../pages/EncargosView.vue'), meta: { title: 'Encargos' } },
    { path: '/sobre-mi', name: 'sobre-mi', component: () => import('../pages/AboutView.vue'), meta: { title: 'Sobre mí' } },
    { path: '/contacto', name: 'contacto', component: () => import('../pages/ContactView.vue'), meta: { title: 'Contacto' } },
    { path: '/ingresar', name: 'ingresar', component: () => import('../pages/AdminLoginView.vue'), meta: { title: 'Ingresar' } },
    { path: '/admin', name: 'admin', component: () => import('../pages/AdminView.vue'), meta: { title: 'Ingresar producto' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.path === from.path) return false
    return { top: 0, behavior: 'smooth' }
  },
})

let catalogReady = false

router.beforeEach(async (to) => {
  if (!catalogReady) {
    catalogReady = true
    await loadCatalog()
  }
  await authReady
  const { authed } = useAuth()
  if (to.path === '/admin' && !authed.value) return '/ingresar'
  if (to.path === '/ingresar' && authed.value) return '/admin'
  return true
})

router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} — The Minimal Deco`
    : 'The Minimal Deco — Crochet a mano'
})

export default router
