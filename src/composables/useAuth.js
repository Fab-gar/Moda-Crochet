import { ref, computed } from 'vue'
import { onAuthChange, login as backendLogin, logout as backendLogout } from '../lib/backend.js'

const user = ref(null)

let settle
const authReady = new Promise((resolve) => {
  settle = resolve
})

onAuthChange((u) => {
  user.value = u ? { email: u.email || '' } : null
  settle()
})

function humanError(code) {
  const map = {
    'auth/invalid-credential': 'Email o contraseña incorrectos.',
    'auth/wrong-password': 'Email o contraseña incorrectos.',
    'auth/user-not-found': 'Email o contraseña incorrectos.',
    'auth/invalid-email': 'Email inválido.',
    'auth/too-many-requests': 'Demasiados intentos. Probá en unos minutos.',
    'auth/network-request-failed': 'Sin conexión. Probá de nuevo.',
  }
  return map[code] || 'No se pudo entrar. Probá de nuevo.'
}

export function useAuth() {
  const authed = computed(() => !!user.value)

  async function login(email, password) {
    try {
      await backendLogin(String(email || '').trim(), String(password || ''))
    } catch (e) {
      throw new Error(humanError(e?.code))
    }
  }

  function logout() {
    return backendLogout().catch(() => {})
  }

  return { user, authed, login, logout }
}

export { authReady }
