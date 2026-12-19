// Shared by every page: fonts and the details from config.js
import '@fontsource/zen-kaku-gothic-new/latin-400.css'
import '@fontsource/zen-kaku-gothic-new/latin-500.css'
import '@fontsource/zen-kaku-gothic-new/latin-700.css'
import { config } from './config.js'

const lang = document.documentElement.lang

for (const el of document.querySelectorAll('[data-fill]')) {
  const key = el.dataset.fill
  const value = config[key]?.[lang] ?? config[key]
  if (!value || typeof value !== 'string') continue

  el.classList.remove('todo')
  if (key === 'email') {
    const link = document.createElement('a')
    link.href = `mailto:${value}`
    link.textContent = value
    el.replaceChildren(link)
  } else {
    el.textContent = value
  }
}
