import './site.js'
import { config } from './config.js'

const messages = {
  en: {
    notConnected: 'This form is not connected yet, so nothing was sent.',
    emailApp: 'Your email app should open with the message ready to send.',
    sending: 'Sending…',
    sent: 'Thank you. Your message has been sent.',
    failed: 'Your message was not sent. Please try again.',
    failedEmail: 'Your message was not sent. Please try again or write to',
  },
  et: {
    notConnected: 'Vorm ei ole veel ühendatud, seega sõnumit ei saadetud.',
    emailApp: 'Teie e-postirakendus peaks avanema valmis sõnumiga.',
    sending: 'Saadan…',
    sent: 'Aitäh! Teie sõnum on saadetud.',
    failed: 'Sõnumit ei õnnestunud saata. Palun proovige uuesti.',
    failedEmail: 'Sõnumit ei õnnestunud saata. Palun proovige uuesti või kirjutage aadressil',
  },
}
const text = messages[document.documentElement.lang]

// Scrolling sails the boat from one harbour to the other while the sun drifts left
const hero = document.querySelector('.hero')
let framePending = false

function updateSail() {
  framePending = false
  const progress = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * 0.58)))
  hero.style.setProperty('--sail', progress.toFixed(3))
}

window.addEventListener(
  'scroll',
  () => {
    if (framePending) return
    framePending = true
    requestAnimationFrame(updateSail)
  },
  { passive: true },
)
updateSail()

const form = document.querySelector('#contact-form')
const status = document.querySelector('#form-status')
const submit = form.querySelector('[type="submit"]')

// Show only the fields that belong to the chosen role. Disabled fieldsets
// are skipped by validation and left out of FormData.
function setRole(role) {
  form.querySelector(`[name="role"][value="${role}"]`).checked = true
  for (const group of form.querySelectorAll('[data-role]')) {
    const active = group.dataset.role === role
    group.hidden = !active
    group.disabled = !active
  }
}

form.addEventListener('change', (event) => {
  if (event.target.name === 'role') setRole(event.target.value)
})

for (const link of document.querySelectorAll('[data-set-role]')) {
  link.addEventListener('click', () => setRole(link.dataset.setRole))
}

// Browsers may restore an earlier choice when the page reloads
setRole(new FormData(form).get('role') ?? 'producer')

function readForm() {
  const data = new FormData(form)
  const values = Object.fromEntries(data)
  if (data.has('categories')) values.categories = data.getAll('categories').join(', ')
  return values
}

function showStatus(message, isError = false) {
  status.textContent = message
  status.classList.toggle('is-error', isError)
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  const values = readForm()

  if (!config.formEndpoint) {
    if (!config.email) {
      showStatus(text.notConnected, true)
      return
    }
    const subject = encodeURIComponent(`Sadamaru enquiry: ${values.company}`)
    const body = encodeURIComponent(
      Object.entries(values)
        .filter(([, value]) => value)
        .map(([key, value]) => `${key}: ${value}`)
        .join('\n'),
    )
    window.location.href = `mailto:${config.email}?subject=${subject}&body=${body}`
    showStatus(text.emailApp)
    return
  }

  submit.disabled = true
  showStatus(text.sending)
  try {
    const response = await fetch(config.formEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(values),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    form.reset()
    setRole(values.role)
    showStatus(text.sent)
  } catch {
    showStatus(config.email ? `${text.failedEmail} ${config.email}` : text.failed, true)
  } finally {
    submit.disabled = false
  }
})
