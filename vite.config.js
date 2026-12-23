import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { APP_FAVICON, APP_NAME } from './src/constants/brand_constants.js'

// O index.html não importa módulos: a marca entra nele por aqui
const brandHtml = {
  name: 'brand-html',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html
      .replaceAll('%APP_NAME%', APP_NAME)
      .replaceAll('%APP_FAVICON%', APP_FAVICON)
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), brandHtml],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  }
})
