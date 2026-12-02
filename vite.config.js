import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Íconos generados con scripts/generar-iconos.mjs
      includeAssets: ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'logo-mark.svg'],
      manifest: {
        id: '/',
        name: 'Choco Plaza: los negocios de Quibdó',
        short_name: 'Choco Plaza',
        description: 'Pide a domicilio en los negocios de Quibdó, reserva hotel y contacta profesionales del Chocó.',
        lang: 'es-CO',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#082f2f',
        theme_color: '#082f2f',
        categories: ['shopping', 'food', 'lifestyle'],
        icons: [
          { src: '/pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Buscar', url: '/buscar', icons: [{ src: '/pwa-192.png', sizes: '192x192' }] },
          { name: 'Mis pedidos', url: '/pedidos', icons: [{ src: '/pwa-192.png', sizes: '192x192' }] },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/(sitemap\.xml|robots\.txt)$/],
        // Las fotos locales pesan ~1 MB hasta comprimirlas
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.hostname === 'images.unsplash.com' || url.pathname.startsWith('/storage/v1/object/public/'),
            handler: 'CacheFirst',
            options: { cacheName: 'imagenes', expiration: { maxEntries: 200, maxAgeSeconds: 7 * 24 * 3600 } },
          },
        ],
      },
    }),
  ],
});
