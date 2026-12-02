import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
      registerType: 'autoUpdate',
      manifest: {
        id: '/',
        name: 'NursifyGH',
        short_name: 'NursifyGH',
        description: 'Study companion for Ghanaian nursing students',
        start_url: '/dashboard',
        scope: '/',
        theme_color: '#047857',
        background_color: '#ffffff',
        display: 'standalone',
        prefer_related_applications: false,
        related_applications: [
          {
            platform: 'webapp',
            url: 'https://nursifygh-frontend.vercel.app/manifest.webmanifest'
          },
          {
            platform: 'webapp',
            url: 'https://nursifygh.vercel.app/manifest.webmanifest'
          }
        ],
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  build: {
    cssMinify: false,
    minify: false,
  }
})
