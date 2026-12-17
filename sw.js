'use strict';

// PWA shell cho bản demo tĩnh 98 trang.
// Nguyên tắc an toàn:
// - Chỉ xử lý GET cùng origin; request cross-origin để trình duyệt xử lý bình thường.
// - Chỉ cache response hoàn chỉnh, thành công (HTTP 200, type basic/default).
// - Trang offline chỉ là fallback cho điều hướng document khi mất mạng,
//   không bao giờ trả HTML thay cho JS/CSS/ảnh/font/API.
const CACHE = 'biosphere-dbscl-v2';
const OFFLINE_URL = './pages/offline.html';
const CORE = [
  './',
  './index.html',
  './pages/explore.html',
  OFFLINE_URL,
  './manifest.webmanifest',
  './css/stitch-bridge.css',
  './css/extra-pages.css',
  './js/data.js',
  './js/roles.js',
  './js/manifest.js',
  './js/rbac-shell.js',
  './assets/logo-mark.png',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function isCacheable(response) {
  return Boolean(response)
    && response.status === 200
    && response.ok
    && (response.type === 'basic' || response.type === 'default');
}

function isNavigation(request) {
  return request.mode === 'navigate' || request.destination === 'document';
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (_) {
    return;
  }

  // Không intercept CDN/font/API hoặc bất kỳ origin nào khác.
  if (url.origin !== self.location.origin) return;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (isCacheable(response)) {
        const copy = response.clone();
        event.waitUntil(
          caches.open(CACHE)
            .then((cache) => cache.put(request, copy))
            .catch(() => undefined)
        );
      }
      return response;
    } catch (_) {
      const cached = await caches.match(request, { ignoreSearch: isNavigation(request) });
      if (cached) return cached;

      if (isNavigation(request)) {
        const offline = await caches.match(OFFLINE_URL);
        if (offline) return offline;
      }

      return new Response('Ngoại tuyến: tài nguyên chưa có trong bộ nhớ đệm.', {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
