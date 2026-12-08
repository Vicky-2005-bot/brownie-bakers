import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Fallback so SEO tags never ship with a raw %VITE_SITE_URL% placeholder.
// Set the real domain in .env (or your host's env vars) before launch.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  process.env.VITE_SITE_URL ||= env.VITE_SITE_URL || 'https://browniebakers.example'
  return {
  plugins: [react()],
  server: {
    // changeOrigin: false keeps the browser's Host header, so the server's same-origin
    // CSRF check sees localhost:5173 on both sides instead of blocking every POST in dev.
    proxy: {
      '/api': { target: 'http://localhost:3000', changeOrigin: false },
      '/uploads': { target: 'http://localhost:3000', changeOrigin: false },
    },
  },
  build: {
    target: 'es2019',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/framer-motion') || id.includes('node_modules/motion')) return 'motion'
          if (id.includes('node_modules/react')) return 'react'
        },
      },
    },
  },
}
})
