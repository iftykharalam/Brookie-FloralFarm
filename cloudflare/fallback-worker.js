// BloomTracker failover (Cloudflare Worker on brooker.craftik.bd/*).
// Server online: requests go to the server as usual.
// Server offline (tunnel down, 5xx or no answer in 8 s): the same address serves the
// GitHub Pages copy, so the link, the demo data in the browser and the URL all stay the same.
const BACKUP = 'https://iftykharalam.github.io/Brookie-FloralFarm';

export default {
  async fetch(req) {
    const url = new URL(req.url);
    const ai = url.pathname.startsWith('/ai-api/');
    try {
      // AI answers can take longer, so only pages and files get the short timeout
      const r = await fetch(req, ai ? undefined : { signal: AbortSignal.timeout(8000) });
      if (r.status < 500 || ai) return r;
    } catch (e) {
      if (ai) return new Response(JSON.stringify({ error: 'The AI server is offline right now. The rest of the app still works.' }), { status: 503, headers: { 'content-type': 'application/json' } });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Offline', { status: 503 });
    const b = await fetch(BACKUP + url.pathname + url.search, { cf: { cacheEverything: true, cacheTtl: 300 } });
    const h = new Headers(b.headers);
    h.set('cache-control', 'no-store'); // never keep the backup once the server is back
    h.set('x-served-from', 'backup');
    return new Response(b.body, { status: b.status, headers: h });
  },
};
