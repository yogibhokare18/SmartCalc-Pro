
/* =========================================
   SMARTCALC PRO - SERVICE WORKER
   Developer: Yoginand Bhokare
   Brand: CODEWITHYOGI_2005
   Version: 1.0.0
========================================= */

"use strict";


/* 01. CACHE CONFIGURATION */

const CACHE_VERSION = "1.0.1";

const CACHE_PREFIX = "smartcalc-pro-";

const STATIC_CACHE =
    CACHE_PREFIX + "static-v" + CACHE_VERSION;

const RUNTIME_CACHE =
    CACHE_PREFIX + "runtime-v" + CACHE_VERSION;

const CURRENT_CACHES = [
    STATIC_CACHE,
    RUNTIME_CACHE
];

const MAX_RUNTIME_ENTRIES = 60;

const NETWORK_TIMEOUT = 5000;


/* 02. APPLICATION SHELL */

const APP_SHELL = [

    "./index.html",

    "./manifest.json",

    "./css/style.css",

    "./css/themes.css",

    "./css/responsive.css",

    "./js/storage.js",

    "./js/history.js",

    "./js/calculator.js",

    "./js/scientific.js",

    "./js/programmer.js",

    "./js/unit-converter.js",

    "./js/currency.js",

    "./js/graph.js",

    "./js/theme.js",

    "./js/keyboard.js",

    "./js/voice.js",

    "./js/main.js",

    "./assets/icons/icon.svg",

    "./assets/icons/icon-192.png",

    "./assets/icons/icon-512.png",

    "./assets/icons/maskable-icon-512.png"

];


/* 03. OPTIONAL EXTERNAL RESOURCES */

const EXTERNAL_RESOURCES = [

    "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css",

    "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/webfonts/fa-solid-900.woff2",

    "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/webfonts/fa-regular-400.woff2",

    "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/webfonts/fa-brands-400.woff2"

];


/* 04. APPLICATION URL */

const APP_URL = new URL(
    "./index.html",
    self.registration.scope
).href;


/* 05. INSTALL SERVICE WORKER */

self.addEventListener("install", event => {

    console.log(
        "[SmartCalc SW] Installing..."
    );

    event.waitUntil(

        (async () => {

            const cache = await caches.open(
                STATIC_CACHE
            );

            // All required local files must exist.

            const requests = APP_SHELL.map(path =>

                new Request(

                    new URL(
                        path,
                        self.registration.scope
                    ).href,

                    { cache: "reload" }

                )

            );

            await cache.addAll(requests);

            console.log(
                "[SmartCalc SW] App shell cached."
            );

            // Optional resources must not prevent installation.

            const results = await Promise.allSettled(

                EXTERNAL_RESOURCES.map(url =>

                    cache.add(

                        new Request(url, {
                            mode: "cors",
                            credentials: "omit"
                        })

                    )

                )

            );

            results.forEach((result, index) => {

                if (result.status === "rejected") {

                    console.warn(

                        "[SmartCalc SW] Optional resource unavailable:",

                        EXTERNAL_RESOURCES[index]

                    );

                }

            });

            console.log(
                "[SmartCalc SW] Installation completed."
            );

        })()

    );

});


/* 06. ACTIVATE SERVICE WORKER */

self.addEventListener("activate", event => {

    console.log(
        "[SmartCalc SW] Activating..."
    );

    event.waitUntil(

        (async () => {

            const cacheNames = await caches.keys();

            await Promise.all(

                cacheNames.map(cacheName => {

                    const isSmartCalcCache =
                        cacheName.startsWith(CACHE_PREFIX);

                    const isOldCache =
                        !CURRENT_CACHES.includes(cacheName);

                    if (isSmartCalcCache && isOldCache) {

                        console.log(

                            "[SmartCalc SW] Removing old cache:",

                            cacheName

                        );

                        return caches.delete(cacheName);

                    }

                })

            );

            await self.clients.claim();

            console.log(
                "[SmartCalc SW] Activated successfully."
            );

        })()

    );

});


/* 07. FETCH EVENT */

self.addEventListener("fetch", event => {

    const request = event.request;

    // Do not intercept POST, PUT or DELETE requests.

    if (request.method !== "GET") {
        return;
    }

    const url = new URL(request.url);

    if (!["http:", "https:"].includes(url.protocol)) {
        return;
    }

    // Currency API is managed by currency.js.
    // It already has its own exchange-rate cache.

    if (url.hostname === "open.er-api.com") {
        return;
    }

    const isSameOrigin =
        url.origin === self.location.origin;

    const isInsideApp =
        request.url.startsWith(self.registration.scope);

    // HTML pages: Network First.

    if (
        request.mode === "navigate" &&
        isSameOrigin &&
        isInsideApp
    ) {

        event.respondWith(
            networkFirst(request)
        );

        return;

    }

    // Local application files: Cache First.

    if (isSameOrigin && isInsideApp) {

        const allowedDestinations = [

            "style",

            "script",

            "image",

            "font",

            "manifest"

        ];

        if (

            allowedDestinations.includes(
                request.destination
            ) ||

            /\.(css|js|png|svg|jpg|jpeg|webp|ico|woff2|json)$/i
                .test(url.pathname)

        ) {

            event.respondWith(
                cacheFirst(request)
            );

        }

        return;

    }

    // Approved external static resources only.

    if (

        url.hostname === "cdnjs.cloudflare.com" &&

        url.pathname.startsWith(
            "/ajax/libs/font-awesome/6.7.2/"
        )

    ) {

        event.respondWith(
            cacheFirst(request)
        );

    }

});


/* 08. FETCH WITH TIMEOUT */

async function fetchWithTimeout(
    request,
    timeout = NETWORK_TIMEOUT
) {

    const controller = new AbortController();

    const timer = setTimeout(() => {

        controller.abort();

    }, timeout);

    try {

        return await fetch(request, {

            signal: controller.signal

        });

    } finally {

        clearTimeout(timer);

    }

}


/* 09. CACHE FIRST STRATEGY */

async function cacheFirst(request) {

    const staticCache = await caches.open(
        STATIC_CACHE
    );

    const runtimeCache = await caches.open(
        RUNTIME_CACHE
    );

    const cachedResponse =

        await staticCache.match(request) ||

        await runtimeCache.match(request);

    if (cachedResponse) {

        return cachedResponse;

    }

    try {

        const networkResponse = await fetch(request);

        if (isCacheable(networkResponse)) {

            await saveToRuntimeCache(

                request,

                networkResponse.clone()

            );

        }

        return networkResponse;

    } catch (error) {

        console.warn(

            "[SmartCalc SW] Resource unavailable:",

            request.url

        );

        return new Response(

            "Resource unavailable offline.",

            {
                status: 503,

                headers: {
                    "Content-Type": "text/plain"
                }
            }

        );

    }

}


/* 10. NETWORK FIRST STRATEGY */

async function networkFirst(request) {

    try {

        const response = await fetchWithTimeout(
            request
        );

        if (response.ok) {

            // Store the latest successful application page.

            const url = new URL(request.url);

            const scope = new URL(
                self.registration.scope
            );

            const isAppPage =

                url.pathname === scope.pathname ||

                url.pathname === new URL(APP_URL).pathname;

            if (isAppPage && isCacheable(response)) {

                await saveToRuntimeCache(

                    APP_URL,

                    response.clone()

                );

            }

            return response;

        }

        // Preserve legitimate server errors such as 404.

        if (response.status < 500) {

            return response;

        }

        throw new Error("Server unavailable.");

    } catch (error) {

        console.log(
            "[SmartCalc SW] Using offline fallback."
        );

        const runtimeCache = await caches.open(
            RUNTIME_CACHE
        );

        const staticCache = await caches.open(
            STATIC_CACHE
        );

        const cachedPage =

            await runtimeCache.match(request) ||

            await staticCache.match(request) ||

            await runtimeCache.match(APP_URL) ||

            await staticCache.match(APP_URL);

        if (cachedPage) {

            return cachedPage;

        }

        return createOfflineResponse();

    }

}


/* 11. VALIDATE CACHEABLE RESPONSE */

function isCacheable(response) {

    if (!response || !response.ok) {

        return false;

    }

    const cacheControl =
        response.headers.get("Cache-Control") || "";

    if (/\b(no-store|private)\b/i.test(cacheControl)) {

        return false;

    }

    return [

        "basic",

        "cors",

        "default"

    ].includes(response.type);

}


/* 12. SAVE RUNTIME CACHE */

async function saveToRuntimeCache(
    request,
    response
) {

    try {

        const cache = await caches.open(
            RUNTIME_CACHE
        );

        await cache.put(
            request,
            response
        );

        await limitCacheSize(

            RUNTIME_CACHE,

            MAX_RUNTIME_ENTRIES

        );

    } catch (error) {

        // A cache failure must not break the application.

        console.warn(

            "[SmartCalc SW] Cache write failed:",

            error.message

        );

    }

}


/* 13. LIMIT CACHE SIZE */

async function limitCacheSize(
    cacheName,
    maxEntries
) {

    const cache = await caches.open(
        cacheName
    );

    const keys = await cache.keys();

    const excess = keys.length - maxEntries;

    if (excess > 0) {

        await Promise.all(

            keys.slice(0, excess).map(key =>

                cache.delete(key)

            )

        );

    }

}


/* 14. OFFLINE FALLBACK PAGE */

function createOfflineResponse() {

    const html = `

        <!DOCTYPE html>

        <html lang="en">

        <head>

            <meta charset="UTF-8">

            <meta name="viewport"
                  content="width=device-width, initial-scale=1.0">

            <title>SmartCalc Pro - Offline</title>

            <style>

                * {
                    box-sizing: border-box;
                }

                body {

                    margin: 0;

                    min-height: 100vh;

                    display: grid;

                    place-items: center;

                    padding: 20px;

                    background: #0b1120;

                    color: #f8fafc;

                    font-family: Arial, sans-serif;

                }

                .offline-card {

                    width: min(450px, 100%);

                    padding: 35px;

                    background: #1e293b;

                    border: 1px solid #334155;

                    border-radius: 20px;

                    text-align: center;

                }

                h1 {

                    color: #a78bfa;

                }

                p {

                    color: #94a3b8;

                    line-height: 1.7;

                }

                button {

                    padding: 14px 30px;

                    background: #7c3aed;

                    color: white;

                    border: none;

                    border-radius: 10px;

                    font-size: 16px;

                    cursor: pointer;

                }

                small {

                    display: block;

                    margin-top: 25px;

                    color: #94a3b8;

                }

            </style>

        </head>

        <body>

            <main class="offline-card">

                <h1>SmartCalc Pro</h1>

                <h2>You are offline</h2>

                <p>

                    The application files are not available
                    in your offline cache.

                    Connect to the internet and try again.

                </p>

                <button onclick="location.reload()">

                    Try Again

                </button>

                <small>

                    Developed by Yoginand Bhokare

                    <br>

                    CODEWITHYOGI_2005

                </small>

            </main>

        </body>

        </html>

    `;

    return new Response(html, {

        status: 503,

        headers: {

            "Content-Type": "text/html; charset=UTF-8",

            "Cache-Control": "no-store"

        }

    });

}


/* 15. SERVICE WORKER MESSAGE HANDLER */

self.addEventListener("message", event => {

    const data = event.data;

    if (!data || typeof data !== "object") {

        return;

    }

    switch (data.type) {

        case "SKIP_WAITING":

            event.waitUntil(
                self.skipWaiting()
            );

            break;

        case "GET_VERSION":

            event.source?.postMessage({

                type: "SW_VERSION",

                version: CACHE_VERSION

            });

            break;

        default:

            console.log(

                "[SmartCalc SW] Unknown message:",

                data.type

            );

    }

});


/* END OF SERVICE-WORKER.JS */
