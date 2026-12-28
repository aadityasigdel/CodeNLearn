const CACHE_NAME = "cnl-offline-v3";
const BASE_PATH = new URL(self.registration?.scope || self.location.href).pathname;
const SHELL_URLS = [BASE_PATH, `${BASE_PATH}favicon.svg`, `${BASE_PATH}manifest.webmanifest`];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS)).catch(() => {}),
    );
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
        ),
    );
    self.clients.claim();
});

self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;

    const isStudyMaterial = url.pathname.includes("/interview-resources/");
    const isNavigation = event.request.mode === "navigate";
    event.respondWith((async () => {
        const cached = await caches.match(event.request);
        if (isStudyMaterial && cached) return cached;
        try {
            const response = await fetch(event.request);
            if (response.ok && (isStudyMaterial || isNavigation || url.pathname.includes("/assets/"))) {
                const copy = response.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            return response;
        } catch {
            if (cached) return cached;
            if (isNavigation) return caches.match(BASE_PATH);
            return new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } });
        }
    })());
});
