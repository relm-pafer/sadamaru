import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Puts src/harbour.svg into the page itself, so its parts can be animated
// and both languages share one drawing.
const harbour = {
  name: 'inline-harbour',
  transformIndexHtml: (html) =>
    html.replace('<!-- harbour -->', () =>
      readFileSync(new URL('./src/harbour.svg', import.meta.url), 'utf8'),
    ),
}

export default defineConfig({
  plugins: [harbour],
  build: {
    rollupOptions: {
      input: {
        en: 'index.html',
        enPrivacy: 'privacy.html',
        et: 'et/index.html',
        etPrivacy: 'et/privacy.html',
      },
    },
  },
})
