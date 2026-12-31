import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Project site URL: https://tongrapeeza.github.io/baanswap/
// Local dev stays at http://localhost:5173/
// Override with BASE_PATH=/ for a root/custom domain deployment.
export default defineConfig(({ command, isPreview }) => ({
  base:
    command === 'build' || isPreview
      ? process.env.BASE_PATH || '/baanswap/'
      : '/',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
  build: {
    chunkSizeWarningLimit: 700,
  },
}))
