/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig( {
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [ react() ],
  server: {
    // Same origin in development as behind the load balancer, so the auth cookie just works.
    proxy: { '/api': 'http://localhost:3000' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: [ './src/test-support/setup.ts' ],
    restoreMocks: true,
    unstubGlobals: true,
  },
} )
