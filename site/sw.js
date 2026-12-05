// Offline shell: the app keeps working with weak internet after the first visit.
const C='brookie-v40';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['app.html','app.js?v=22','avatars.js?v=1','ai.js?v=16','ai.css?v=7','app.css?v=19','base.css?v=11','minimal.css?v=6','favicon.svg','fonts/jakarta.woff2','fonts/hind-400.woff2','fonts/hind-600.woff2','fonts/bengali.woff2'])).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.url.includes('/ai-api/'))return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
