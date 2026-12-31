import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import contenido from './plugins/contenido.js'

export default defineConfig({
  // Rutas relativas: el mismo build sirve en Vercel, Netlify, GitHub Pages o una subcarpeta.
  base: './',
  plugins: [
    contenido(),
    react(),
    VitePWA({
      registerType: 'prompt',
      includeManifestIcons: false,
      injectRegister: false,
      includeAssets: ['icono.svg', 'apple-touch-icon.png'],
      manifest: {
        id: './',
        name: 'Ruta Ciber',
        short_name: 'Ruta Ciber',
        description: 'Repaso de redes, SOC, SIEM y entrevista técnica, con simuladores. Funciona sin conexión.',
        lang: 'es',
        dir: 'ltr',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#111113',
        theme_color: '#111113',
        categories: ['education', 'productivity'],
        icons: [
          { src: 'icono-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icono-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icono.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
        screenshots: [
          { src: 'captura-inicio.png', sizes: '780x1688', type: 'image/png', form_factor: 'narrow', label: 'Inicio con preguntas rápidas' },
          { src: 'captura-repaso.png', sizes: '780x1688', type: 'image/png', form_factor: 'narrow', label: 'Tarjetas y pruebas para repasar' },
          { src: 'captura-pc.png', sizes: '1366x800', type: 'image/png', form_factor: 'wide', label: 'Inicio en la computadora' },
        ],
        shortcuts: [
          { name: 'Repasar tarjetas', url: './#/repaso/hoy' },
          { name: 'Simuladores', url: './#/practica' },
          { name: 'Entrevista simulada', url: './#/practica/entrevista' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,svg,png}'],
        globIgnores: ['captura-*.png'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
      },
    }),
  ],
})
