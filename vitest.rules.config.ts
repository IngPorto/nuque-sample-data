import { defineConfig } from 'vitest/config'

// Pruebas de las reglas de Firestore: se corren dentro de `firebase emulators:exec` (npm run test:rules).
export default defineConfig({ test: { include: ['tests/rules/**/*.test.ts'], environment: 'node', testTimeout: 20000, fileParallelism: false } })
