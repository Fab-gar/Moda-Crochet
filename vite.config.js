import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // En GitHub Pages el sitio vive en /Moda-Crochet/, en local queda en /
  base: process.env.VITE_TARGET === 'pages' ? '/Moda-Crochet/' : '/',
  plugins: [vue()],
})
