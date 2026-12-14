<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'

const router = useRouter()
const { login } = useAuth()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  if (loading.value || !email.value.trim() || !password.value) return
  error.value = ''
  loading.value = true
  try {
    await login(email.value, password.value)
    router.replace('/admin')
  } catch (e) {
    error.value = e.message || 'No se pudo entrar. Probá de nuevo.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login">
    <section class="login__box container">
      <p class="eyebrow">Administración</p>
      <h1 class="login__title">Ingresar</h1>
      <p class="login__hint">Zona reservada para cargar productos al sitio.</p>

      <form class="login__form" @submit.prevent="submit">
        <div class="field">
          <label for="admin-email">Email</label>
          <input
            id="admin-email"
            v-model="email"
            type="email"
            autocomplete="username"
            placeholder="tu@email.com"
          />
        </div>
        <div class="field">
          <label for="admin-pass">Contraseña</label>
          <input
            id="admin-pass"
            v-model="password"
            type="password"
            autocomplete="current-password"
            placeholder="••••••••"
          />
        </div>
        <p v-if="error" class="login__error" role="alert">{{ error }}</p>
        <button
          class="btn login__btn"
          type="submit"
          :disabled="loading || !email.trim() || !password"
        >
          {{ loading ? 'Entrando…' : 'Entrar' }}
          <span v-if="!loading" class="btn__arrow">→</span>
        </button>
      </form>
    </section>
  </div>
</template>

<style scoped>
.login {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: calc(var(--header-h) + 32px) 0 72px;
}

.login__box {
  max-width: 440px;
  width: 100%;
}

.login__title {
  margin-top: 14px;
  font-size: clamp(38px, 5vw, 54px);
}

.login__hint {
  margin-top: 14px;
  font-size: 15px;
  color: var(--c-ink-soft);
}

.login__form {
  margin-top: 34px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.field label {
  display: block;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  margin-bottom: 2px;
}

.field input {
  width: 100%;
  font: inherit;
  font-size: 16px;
  color: var(--c-ink);
  background: transparent;
  border: 0;
  border-bottom: 1px solid var(--c-line);
  padding: 9px 2px;
  border-radius: 0;
}

.field input:focus {
  outline: none;
  border-color: var(--c-ink);
}

.login__error {
  color: #a04b3f;
  font-size: 14px;
}

.login__btn {
  align-self: flex-start;
  min-width: 170px;
  justify-content: center;
}

.login__btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
