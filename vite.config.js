import { defineConfig } from 'vite'
import dns from 'dns'
import { resolve } from 'path'

dns.setDefaultResultOrder('verbatim')

export default defineConfig({
  // omit
  base: "/3Dportfolio/",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        asiProgress: resolve(__dirname, 'asi-progress.html'),
      },
    },
  },
})
