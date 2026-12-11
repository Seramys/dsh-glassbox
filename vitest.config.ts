import { defineConfig } from 'vitest/config'

// Standalone plugin package: its suites live in this package's own tests/.
export default defineConfig({
  test: {
    include: ['tests/**/*.{test,spec}.{ts,tsx}'],
    environment: 'jsdom',
  },
})
