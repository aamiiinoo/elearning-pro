import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // react() : JSX + rechargement à chaud ; tailwindcss() : Tailwind v4 via son plugin Vite
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173, // le port autorisé par la configuration CORS du backend
  },
})
