/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/',
  // Choreography warnings use function names to say which move went wrong
  esbuild: { keepNames: true },
  build: {
    rollupOptions: { input: ['index.html', 'explorer.html', 'dance-explorer.html', 'move-builder.html', 'dance-builder.html'] },
  },
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.ts'],
  },
})
