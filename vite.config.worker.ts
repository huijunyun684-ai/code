import build from '@hono/vite-build/cloudflare-pages'
import adapter from '@hono/vite-dev-server/cloudflare'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    build({
      entry: 'src/index.tsx',
      outputDir: 'dist',
      external: ['react', 'react-dom'] // Worker doesn't need these if SSR is not used
    })
  ],
  build: {
    emptyOutDir: false // Keep client assets
  }
})
