<script setup>
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import CartDrawer from './components/CartDrawer.vue'
import MenuOverlay from './components/MenuOverlay.vue'
import { useMenu } from './composables/useMenu.js'

const { menu, close } = useMenu()
</script>

<template>
  <AppHeader />
  <main class="main">
    <RouterView />
  </main>
  <AppFooter />
  <MenuOverlay :open="menu.open" @close="close" />
  <CartDrawer />
</template>

<style scoped>
.main {
  min-height: 60vh;
}
</style>
