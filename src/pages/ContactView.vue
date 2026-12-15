<script setup>
import { reactive, ref } from 'vue'
import { sendMessage } from '../lib/backend.js'
import { shop } from '../data/shop.js'

const form = reactive({
  name: '',
  email: '',
  type: 'Prenda a medida',
  message: '',
})

const sent = ref(false)
const error = ref('')
const sending = ref(false)
const website = ref('') // honeypot anti-spam: las personas no lo ven

// Aviso por email (FormSubmit). Si falla no importa: el mensaje ya quedó en Firestore.
function notifyByEmail() {
  fetch(`https://formsubmit.co/ajax/${shop.avisoEmail}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: `Nuevo mensaje de ${form.name.trim()} — ${form.type}`,
      _template: 'table',
      name: form.name.trim(),
      email: form.email.trim(),
      motivo: form.type,
      message: form.message.trim(),
    }),
  }).catch(() => {})
}

async function submit() {
  if (sending.value) return
  error.value = ''
  if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
    error.value = 'Por favor, completa nombre, email y mensaje.'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    error.value = 'El email no parece válido.'
    return
  }
  if (website.value) {
    sent.value = true // bot: simulamos éxito sin enviar nada
    return
  }
  const last = Number(localStorage.getItem('tmd-last-msg') || 0)
  if (Date.now() - last < 30000) {
    error.value = 'Esperá unos segundos antes de enviar otro mensaje.'
    return
  }
  sending.value = true
  try {
    await sendMessage({
      name: form.name.trim(),
      email: form.email.trim(),
      type: form.type,
      message: form.message.trim(),
    })
    notifyByEmail()
    localStorage.setItem('tmd-last-msg', String(Date.now()))
    sent.value = true
  } catch {
    error.value = 'No se pudo enviar. Probá de nuevo o escribinos por WhatsApp.'
  } finally {
    sending.value = false
  }
}

function reset() {
  sent.value = false
  form.name = ''
  form.email = ''
  form.type = 'Prenda a medida'
  form.message = ''
}
</script>

<template>
  <div class="page">
    <header class="page__hero">
      <div class="container">
        <p class="eyebrow" v-reveal>Contacto</p>
        <h1 class="page__title" v-reveal="{ delay: 80 }">Cuéntanos tu idea</h1>
        <p class="page__lead" v-reveal="{ delay: 160 }">
          Respondemos en menos de 24 horas laborables. También puedes escribirnos o llamarnos
          directamente.
        </p>
      </div>
    </header>

    <section class="contact container">
      <div class="contact__info" v-reveal>
        <div class="info">
          <span class="info__label">Email</span>
          <a href="mailto:hola@theminimaldeco.com">hola@theminimaldeco.com</a>
        </div>
        <div class="info">
          <span class="info__label">Teléfono</span>
          <a href="tel:+59892412537">+598 92 412 537</a>
        </div>
        <div class="info">
          <span class="info__label">Estudio</span>
          <p>Calle Rivera 1234<br />50000 Salto, Uruguay</p>
        </div>
        <div class="info">
          <span class="info__label">Horario</span>
          <p>Lun – Vie · 9:00 – 18:00</p>
        </div>
      </div>

      <div class="contact__form" v-reveal="{ delay: 120 }">
        <form v-if="!sent" novalidate @submit.prevent="submit">
          <input
            v-model="website"
            type="text"
            name="website"
            tabindex="-1"
            autocomplete="off"
            aria-hidden="true"
            style="position: absolute; left: -9999px; opacity: 0"
          />

          <div class="field">
            <label for="name">Nombre</label>
            <input id="name" v-model="form.name" type="text" placeholder="Tu nombre" />
          </div>

          <div class="field">
            <label for="email">Email</label>
            <input id="email" v-model="form.email" type="email" placeholder="tucorreo@ejemplo.com" />
          </div>

          <div class="field">
            <label for="type">Me interesa</label>
            <select id="type" v-model="form.type">
              <option>Prenda a medida</option>
              <option>Bolso personalizado</option>
              <option>Regalo especial</option>
              <option>Colaboración / marca</option>
              <option>Pregunta sobre un producto</option>
            </select>
          </div>

          <div class="field">
            <label for="message">Mensaje</label>
            <textarea
              id="message"
              v-model="form.message"
              rows="5"
              placeholder="Háblanos de la pieza, la talla y cuándo la necesitas…"
            ></textarea>
          </div>

          <p v-if="error" class="form__error" role="alert">{{ error }}</p>

          <button type="submit" class="btn" :disabled="sending">
            {{ sending ? 'Enviando…' : 'Enviar mensaje' }} <span class="btn__arrow">→</span>
          </button>
        </form>

        <div v-else class="success" role="status">
          <h2>¡Gracias, {{ form.name }}!</h2>
          <p>Hemos recibido tu mensaje y te respondemos en menos de 24 h.</p>
          <button class="success__reset" @click="reset">Enviar otro mensaje</button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page__hero {
  padding: calc(var(--header-h) + clamp(48px, 8vw, 96px)) 0 clamp(40px, 6vw, 72px);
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

.contact {
  display: grid;
  grid-template-columns: 0.8fr 1.2fr;
  gap: clamp(40px, 7vw, 96px);
  padding-block: clamp(56px, 9vw, 110px);
}

.contact__info {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.info__label {
  display: block;
  font-size: 11px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  margin-bottom: 8px;
}

.info a,
.info p {
  font-size: 17px;
  line-height: 1.5;
}

.info a:hover {
  color: var(--c-accent);
}

.field {
  margin-bottom: 26px;
}

.field label {
  display: block;
  font-size: 11px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--c-ink-soft);
  margin-bottom: 8px;
}

.field input,
.field select,
.field textarea {
  width: 100%;
  font: inherit;
  font-size: 16px;
  color: var(--c-ink);
  background: transparent;
  border: 0;
  border-bottom: 1px solid var(--c-line);
  padding: 10px 2px;
  border-radius: 0;
  transition: border-color 0.3s;
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  outline: none;
  border-color: var(--c-ink);
}

.field textarea {
  resize: vertical;
}

.form__error {
  color: #a04b3f;
  font-size: 14px;
  margin-bottom: 18px;
}

.success {
  border: 1px solid var(--c-line);
  padding: clamp(32px, 5vw, 56px);
  background: var(--c-panel-soft);
}

.success h2 {
  font-size: clamp(26px, 3vw, 36px);
}

.success p {
  margin-top: 12px;
  color: var(--c-ink-soft);
}

.success__reset {
  margin-top: 24px;
  font-size: 13px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  border-bottom: 1px solid var(--c-ink);
  padding-bottom: 5px;
}

@media (max-width: 860px) {
  .contact {
    grid-template-columns: 1fr;
  }
}
</style>
