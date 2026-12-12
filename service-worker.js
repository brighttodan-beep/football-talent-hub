const CACHE_NAME = "tcs-talent-hub-v1";
const APP_SHELL = [
    "./",
    "./index.html",
    "./register.html",
    "./admin.html",
    "./offline.html",
    "./theme.css",
    "./app.js",
    "./pwa-register.js",
    "./favicon.svg",
    "./app-icon.svg",
    "./manifest.webmanifest"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => Promise.all(
                cacheNames
                    .filter((cacheName) => cacheName.startsWith("tcs-talent-hub-") && cacheName !== CACHE_NAME)
                    .map((cacheName) => caches.delete(cacheName))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (event) => {
    const request = event.request;
    const requestUrl = new URL(request.url);

    if (request.method !== "GET" || requestUrl.origin !== self.location.origin) {
        return;
    }

    event.respondWith(
        fetch(request)
            .then((response) => {
                if (response.ok) {
                    const responseCopy = response.clone();
                    event.waitUntil(
                        caches.open(CACHE_NAME)
                            .then((cache) => cache.put(request, responseCopy))
                    );
                }
                return response;
            })
            .catch(async () => {
                const cachedResponse = await caches.match(request, { ignoreSearch: true });
                if (cachedResponse) return cachedResponse;
                if (request.mode === "navigate") {
                    return caches.match("./offline.html");
                }
                return Response.error();
            })
    );
});
