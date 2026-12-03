import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// SPA estática para Firebase Hosting. El Worker que ejecuta los servicios se empaqueta aparte (src/runtime).
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
  worker: { format: 'es' },
})
