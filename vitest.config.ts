import { defineConfig } from 'vitest/config'

// Pruebas del runtime y de los retos (sin emulador).
export default defineConfig({ test: { include: ['tests/**/*.test.ts'], exclude: ['tests/rules/**'], environment: 'node' } })
