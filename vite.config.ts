import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// No GitHub Pages o site fica em https://<usuario>.github.io/<repositorio>/.
// O workflow define BASE_PATH automaticamente; localmente usa "/".
const base = process.env.BASE_PATH ?? '/'

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // Apenas as bibliotecas 3D vão para chunks próprios, carregados sob demanda.
        manualChunks(id) {
          if (id.includes('preload-helper') || id.includes('commonjsHelpers')) return 'react'
          if (/\/node_modules\/(react|react-dom|scheduler|zustand|use-sync-external-store)\//.test(id)) return 'react'
          if (id.includes('/node_modules/three/')) return 'three'
          if (id.includes('/node_modules/@react-three/') || id.includes('/node_modules/three-stdlib/') || id.includes('/node_modules/camera-controls/')) return 'r3f'
        },
      },
    },
  },
})
