const C="ssi-v1",F=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
// Hanya file aplikasi yang disimpan; data spreadsheet selalu diambil langsung dari server.
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||r.url.endsWith(".apk")||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(s=>{if(s.ok){const k=s.clone();caches.open(C).then(c=>c.put(r,k))}return s}).catch(()=>caches.match(r,{ignoreSearch:true})))});
