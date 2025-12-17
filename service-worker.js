/* ===================================
   Service Worker - PokéCatch
   Cache avec Workbox
   =================================== */

// Importer Workbox depuis le CDN
importScripts('https://storage.googleapis.com/workbox-cdn/releases/7.3.0/workbox-sw.js');

if (workbox) {
    console.log('✅ Workbox chargé');
    
    // Configuration
    workbox.setConfig({
        debug: false
    });
    
    const { registerRoute } = workbox.routing;
    const { CacheFirst, NetworkFirst, StaleWhileRevalidate } = workbox.strategies;
    const { ExpirationPlugin } = workbox.expiration;
    const { CacheableResponsePlugin } = workbox.cacheableResponse;
    
    /* ===================================
       Précache des fichiers statiques
       =================================== */
    
    workbox.precaching.precacheAndRoute([
        { url: '/', revision: '1.0.0' },
        { url: '/index.html', revision: '1.0.0' },
        { url: '/manifest.webmanifest', revision: '1.0.0' },
        { url: '/offline.html', revision: '1.0.0' },
        
        // Styles
        { url: '/styles/variables.css', revision: '1.0.0' },
        { url: '/styles/main.css', revision: '1.0.0' },
        { url: '/styles/card.css', revision: '1.0.0' },
        { url: '/styles/modal.css', revision: '1.0.0' },
        { url: '/styles/animations.css', revision: '1.0.0' },
        
        // Scripts
        { url: '/scripts/app.js', revision: '1.0.0' },
        { url: '/scripts/api.js', revision: '1.0.0' },
        { url: '/scripts/storage.js', revision: '1.0.0' },
        { url: '/scripts/capture.js', revision: '1.0.0' },
        { url: '/scripts/ui.js', revision: '1.0.0' },
        { url: '/scripts/notifications.js', revision: '1.0.0' },
        { url: '/scripts/theme.js', revision: '1.0.0' }
    ]);
    
    /* ===================================
       Routes avec stratégies de cache
       =================================== */
    
    // HTML: Network First (toujours la dernière version)
    registerRoute(
        ({ request }) => request.destination === 'document',
        new NetworkFirst({
            cacheName: 'html-cache',
            plugins: [
                new CacheableResponsePlugin({
                    statuses: [0, 200]
                }),
                new ExpirationPlugin({
                    maxEntries: 10,
                    maxAgeSeconds: 24 * 60 * 60 // 24 heures
                })
            ]
        })
    );
    
    // CSS et JS: Stale While Revalidate
    registerRoute(
        ({ request }) => 
            request.destination === 'style' || 
            request.destination === 'script',
        new StaleWhileRevalidate({
            cacheName: 'assets-cache',
            plugins: [
                new CacheableResponsePlugin({
                    statuses: [0, 200]
                }),
                new ExpirationPlugin({
                    maxEntries: 30,
                    maxAgeSeconds: 7 * 24 * 60 * 60 // 7 jours
                })
            ]
        })
    );
    
    // Images (Sprites Pokémon): Cache First
    registerRoute(
        ({ request, url }) => 
            request.destination === 'image' ||
            url.hostname === 'raw.githubusercontent.com',
        new CacheFirst({
            cacheName: 'pokemon-sprites',
            plugins: [
                new CacheableResponsePlugin({
                    statuses: [0, 200]
                }),
                new ExpirationPlugin({
                    maxEntries: 200, // Max 200 sprites en cache
                    maxAgeSeconds: 30 * 24 * 60 * 60 // 30 jours
                })
            ]
        })
    );
    
    // API PokéAPI: Network First avec timeout court
    registerRoute(
        ({ url }) => url.hostname === 'pokeapi.co',
        new NetworkFirst({
            cacheName: 'pokeapi-cache',
            networkTimeoutSeconds: 5, // Timeout de 5 secondes
            plugins: [
                new CacheableResponsePlugin({
                    statuses: [0, 200]
                }),
                new ExpirationPlugin({
                    maxEntries: 200,
                    maxAgeSeconds: 24 * 60 * 60 // 24 heures
                })
            ]
        })
    );
    
    // Icônes et assets: Cache First
    registerRoute(
        ({ url }) => url.pathname.startsWith('/icons/') || url.pathname.startsWith('/assets/'),
        new CacheFirst({
            cacheName: 'icons-assets-cache',
            plugins: [
                new CacheableResponsePlugin({
                    statuses: [0, 200]
                }),
                new ExpirationPlugin({
                    maxEntries: 50,
                    maxAgeSeconds: 365 * 24 * 60 * 60 // 1 an
                })
            ]
        })
    );
    
    /* ===================================
       Gestion des erreurs offline
       =================================== */
    
    // Fallback vers offline.html pour la navigation
    workbox.routing.setCatchHandler(async ({ event }) => {
        if (event.request.destination === 'document') {
            return caches.match('/offline.html');
        }
        
        return Response.error();
    });
    
    /* ===================================
       Événements du Service Worker
       =================================== */
    
    // Installation
    self.addEventListener('install', (event) => {
        console.log('🔧 Service Worker en cours d\'installation...');
        // Force le nouveau SW à prendre le contrôle immédiatement
        self.skipWaiting();
    });
    
    // Activation
    self.addEventListener('activate', (event) => {
        console.log('✅ Service Worker activé');
        // Prendre le contrôle de tous les clients
        event.waitUntil(clients.claim());
    });
    
    // Messages du client
    self.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'SKIP_WAITING') {
            self.skipWaiting();
        }
        
        if (event.data && event.data.type === 'CACHE_URLS') {
            // Permet au client de demander la mise en cache d'URLs spécifiques
            const urls = event.data.urls;
            event.waitUntil(
                caches.open('dynamic-cache').then(cache => {
                    return cache.addAll(urls);
                })
            );
        }
    });
    
    /* ===================================
       Notifications Push (si implémenté)
       =================================== */
    
    self.addEventListener('push', (event) => {
        if (!event.data) return;
        
        const data = event.data.json();
        
        const options = {
            body: data.body || 'Nouvelle notification PokéCatch',
            icon: '/icons/icon-192x192.png',
            badge: '/icons/badge-72x72.png',
            vibrate: [200, 100, 200],
            data: data
        };
        
        event.waitUntil(
            self.registration.showNotification(data.title || 'PokéCatch', options)
        );
    });
    
    // Clic sur notification
    self.addEventListener('notificationclick', (event) => {
        event.notification.close();
        
        event.waitUntil(
            clients.openWindow('/')
        );
    });
    
    /* ===================================
       Background Sync (optionnel)
       =================================== */
    
    self.addEventListener('sync', (event) => {
        if (event.tag === 'sync-stats') {
            event.waitUntil(
                // Synchroniser les stats quand la connexion revient
                syncStatsWithServer()
            );
        }
    });
    
    async function syncStatsWithServer() {
        // Logique de synchronisation si backend implémenté
        console.log('🔄 Synchronisation des stats...');
    }
    
} else {
    console.error('❌ Workbox non chargé');
}