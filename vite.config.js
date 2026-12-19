import { defineConfig } from 'vite'

export default defineConfig({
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
