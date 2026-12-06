// BloomTracker AI service: a small proxy to the Gemini API.
// The API key stays on the server (file mounted at /run/secrets/gemini_key, or GEMINI_API_KEY).
// No artificial caps: every visitor's usage is counted (units: text call = 1, photo = 4), a shared answer cache, small outputs, and model fallback.
// No dependencies (Node 22 has fetch).
const http = require('http'), fs = require('fs'), crypto = require('crypto');
const E = process.env;
const KEY = (() => { try { return fs.readFileSync(E.GEMINI_KEY_FILE || '/run/secrets/gemini_key', 'utf8').trim(); } catch (e) { return (E.GEMINI_API_KEY || '').trim(); } })();
const TEXT = (E.AI_TEXT_MODELS || 'gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-2.5-flash-lite').split(',');
const SMART = (E.AI_SMART_MODELS || 'gemini-3.5-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite').split(',');
const VISION = (E.AI_VISION_MODELS || 'gemini-3.5-flash,gemini-3.5-flash-lite').split(',');
const ORIGINS = (E.AI_ORIGINS || 'https://brooker.craftik.bd,https://brookie.craftik.bd,https://iftykharalam.github.io,http://localhost:8140,http://127.0.0.1:8140').split(',');
const USAGE = E.AI_USAGE_FILE || '/data/usage.json';
process.on('uncaughtException', e => console.error(e));

/* ---------- usage counter (no caps): units per visitor, text call = 1, photo = 4 ---------- */
const today = () => new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10); // Bangladesh day
let V = {};
try { V = JSON.parse(fs.readFileSync(USAGE, 'utf8')).visitors || {}; } catch (e) { }
const saveU = () => { try { fs.writeFileSync(USAGE, JSON.stringify({ visitors: V })); } catch (e) { } };
const who = req => (req.headers['x-visitor'] || '').toString().slice(0, 64) || req.headers['cf-connecting-ip'] || req.socket.remoteAddress;
function rec(id) { const d = today(); let r = V[id]; if (!r) r = V[id] = { day: d, today: 0, total: 0 }; if (r.day !== d) { r.day = d; r.today = 0; } return r; }
function usage(id) { const r = rec(id); return { today: r.today, total: r.total }; }
function take(id, units) { const r = rec(id); r.today += units; r.total += units; saveU(); }
function refund(id, units) { const r = rec(id); r.today = Math.max(0, r.today - units); r.total = Math.max(0, r.total - units); saveU(); }

/* ---------- answer cache (same question + same data = no new call) ---------- */
const cache = new Map();
const cget = k => { const c = cache.get(k); if (c && c.exp > Date.now()) return c.v; cache.delete(k); };
const cset = (k, v, ttl) => { cache.set(k, { v, exp: Date.now() + ttl }); if (cache.size > 400) cache.delete(cache.keys().next().value); };

/* ---------- Gemini ---------- */
async function gemini(models, sys, parts, schema, maxOut) {
  let last = 'AI is not available right now.';
  for (const m of models) {
    const body = { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts }],
      generationConfig: { temperature: 0.3, maxOutputTokens: maxOut, responseMimeType: 'application/json', responseSchema: schema, thinkingConfig: { thinkingLevel: 'minimal' } } };
    let r, j;
    try {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(45000) });
      j = await r.json();
    } catch (e) { last = 'AI did not answer in time.'; continue; }
    if (!r.ok) { console.error(m, r.status, (j.error || {}).message); last = r.status === 429 ? 'The free AI quota is used up for now. Try again later.' : 'AI is not available right now.'; continue; }
    const txt = (((j.candidates || [])[0] || {}).content || {}).parts?.map(p => p.text || '').join('') || '';
    try { return { ok: JSON.parse(txt), model: m, tokens: (j.usageMetadata || {}).totalTokenCount || 0 }; } catch (e) { last = 'AI gave an unreadable answer. Try again.'; }
  }
  return { err: last };
}
const S = (props, req) => ({ type: 'OBJECT', properties: props, required: req || Object.keys(props) });
const STR = { type: 'STRING' }, NUM = { type: 'NUMBER' }, ARR = it => ({ type: 'ARRAY', items: it });
// every field required but nullable: small models otherwise skip optional fields they were told
const N = (props, keep) => ({ type: 'OBJECT', properties: Object.fromEntries(Object.entries(props).map(([k, v]) => [k, keep.includes(k) ? v : { ...v, nullable: true }])), required: Object.keys(props) });

/* ---------- the tasks ---------- */
const BASE = `You are the assistant inside BloomTracker, a record book for small flower farms in Bangladesh (Team Brookie, BRAC University).
The app supports UN SDG target 8.3: decent work, formal records for small businesses, and access to finance. Only use the farm data given to you. Never invent numbers; if the data does not answer, say so.
Money is Bangladeshi taka, written like ৳1,250. Keep it short, plain and practical for a farm manager. Never give legal, medical or investment guarantees. Say "estimate" for profit figures (sales minus recorded expenses, not audited profit).`;
const LANG = l => l === 'bn' ? 'Write every text field in natural, everyday Bangladeshi Bangla, the way a farm manager in Dhaka writes a short note to a colleague: short, simple sentences, polite আপনি form, common words, and no bookish or Sanskrit-heavy phrases (say দেওয়া, দেখা, জানানো, বলা; never প্রদান করা, অবগত, উল্লেখযোগ্য, সুতরাং). Spelling follows Bangladeshi usage (never West Bengal forms: ব্যাংক not ব্যাঙ্ক, পানি not জল, দেরি, তৈরি, জরুরি, সরকারি, এখনও), plain and natural, the way a farm manager in Bangladesh speaks (Bengali script); never translate word by word from English, and use common words such as মজুত, বাকি, মজুরি, হাজিরা, ফুল তোলা, নষ্ট, খরচ, বিক্রি, ক্রেতা. Never leave English words in Bangla text: write units as ডাঁটা (stem), আঁটি (bunch), পিস (pcs), লিটার, কেজি, রোল; flower names as গোলাপ, গ্ল্যাডিওলাস, রজনীগন্ধা, জারবেরা, গাঁদা, চন্দ্রমল্লিকা; supplies as বড় কার্টন, টিস্যু মোড়ক, এনপিকে সার, কীটনাশক স্প্রে, রাবার ব্যান্ড. Use বাকি (not বকেয়া) for money owed, and হিসাব (not রেকর্ড or এন্ট্রি) for records. Use standard modern Bangla spelling (ছিল not ছিলো, কী for what, কোথা থেকে), attach case endings directly to Bangla words with no space or hyphen (বাজারের, রহিমের, খামারে), and use only Bengali script letters. Write every number, amount, time and date with English digits 0-9, copied exactly from the data (for example ৳1,25,750, 07:29, 8 Oct 2026); never convert or round them. Inside sentences write people and business names in Bangla script (for example রহিম উদ্দিন, শাহবাগ ফুলের বাজার), but in action fields (name, farm, flower, buyer, emp) copy the names exactly in English as given in the data. Keep IDs exactly as given.' : 'Write in simple English. Copy numbers exactly from the data.';
const ACTION = N({ type: { type: 'STRING', enum: ['harvest', 'expense', 'labour', 'order', 'payment', 'checkin', 'checkout', 'go'] }, label: STR,
  flower: STR, farm: STR, qty: NUM, damaged: NUM, grade: STR, cat: STR, desc: STR, amount: NUM, name: STR, task: STR, days: NUM, rate: NUM,
  buyer: STR, price: NUM, order: STR, method: STR, emp: STR, page: STR }, ['type', 'label']);

const TASKS = {
  ask: { units: 1, ttl: 10 * 60e3, max: 900, models: TEXT,
    sys: j => `${BASE}
The user's role is "${j.role}". Answer their question from the data. Use short paragraphs or "- " bullet lines, no markdown tables, no headings.
If the user asks to record something (a harvest, an expense, a day labourer, an order, a payment, a check in or check out) or the answer clearly calls for one, add it to "actions" with the fields filled from the message and the data lists (use flower ids, buyer ids, order ids and employee ids exactly as listed). Never claim it is saved: the user confirms it.
Also give 2 or 3 short "followups": natural next questions the user may ask (under 8 words each, same language).
Use a "go" action with "page" (one of: dashboard, workforce, production, inventory, buyers, orders, payments, delivery, expenses, reports, decent) when opening a page helps. Fill every field you can: harvest = flower, farm, qty, grade (A, B or C), damaged; expense = cat (Seeds / bulbs, Fertilizer, Pesticide, Utilities, Labour, Packaging, Transport, Equipment, Other), desc, amount; labour = name, task (Harvesting, Bunching and packing, Weeding, Loading, Bed preparation), days, rate; order = buyer, flower, qty, price; payment = order, amount, method (Cash, Bank, bKash, Nagad); checkin/checkout = emp (employee id). If the farm is not said, leave it empty. At most 3 actions. Only suggest actions the role may use: ${j.role === 'staff' ? 'harvest, labour, checkin, checkout' : j.role === 'farmer' ? 'harvest' : 'any'}.
${LANG(j.lang)}`,
    user: j => [{ text: `FARM DATA (JSON):\n${JSON.stringify(j.ctx).slice(0, 24000)}\n\nRECENT CHAT:\n${(j.history || []).slice(-4).map(h => h.r + ': ' + String(h.t).slice(0, 400)).join('\n')}\n\nQUESTION: ${String(j.q || '').slice(0, 600)}` }],
    schema: N({ answer: STR, actions: ARR(ACTION), followups: ARR(STR) }, ['answer']) },
  cards: { units: 1, ttl: 6 * 3600e3, max: 600, models: TEXT,
    sys: j => `${BASE}
Make exactly 4 "AI snapshot" stat cards for the user's role (${j.role}) for today: the 4 numbers from the data that matter most right now (for example a waste rate, the biggest overdue due, late arrivals today, harvest vs plan, a low supply, a price change, sales trend). Staff and farmers must not get money cards.
Each card: "title" (2 to 4 words), "value" (short: a number with unit, percent or ৳ amount, max 12 characters), "detail" (one short line of context with a comparison), "tone" (good, watch or act), "ask" (a short follow-up question the user can tap to ask you about it). ${LANG(j.lang)}`,
    user: j => [{ text: `FARM DATA (JSON):\n${JSON.stringify(j.ctx).slice(0, 24000)}` }],
    schema: S({ cards: ARR(S({ title: STR, value: STR, detail: STR, tone: { type: 'STRING', enum: ['good', 'watch', 'act'] }, ask: STR }, ['title', 'value', 'detail', 'tone', 'ask'])) }, ['cards']) },
  brief: { units: 1, ttl: 6 * 3600e3, max: 700, models: TEXT,
    sys: j => `${BASE}\nWrite today's morning briefing for the farm manager: one headline, 3 to 5 short points about what matters most today (attendance, harvest vs plan, stock and waste, orders to dispatch, overdue dues, low supplies), and up to 3 concrete next steps. ${LANG(j.lang)}`,
    user: j => [{ text: `FARM DATA (JSON):\n${JSON.stringify(j.ctx).slice(0, 24000)}` }],
    schema: S({ headline: STR, points: ARR(S({ text: STR, tone: { type: 'STRING', enum: ['good', 'watch', 'act'] } })), next: ARR(STR) }) },
  insights: { units: 2, ttl: 6 * 3600e3, max: 1200, models: SMART,
    sys: j => `${BASE}\nYou analyse the farm's records for the Reports page. Give 4 to 6 insights covering: price trends by flower and market, wastage (which flowers and why it may be high), demand and seasonal planning (what to plant or harvest more or less of), buyer payment risk, and cost control. Each insight: a short title, one or two sentences with the numbers from the data, and one practical suggestion. Mark the kind. Do not predict exact future numbers; describe likely direction and say it depends on more data. ${LANG(j.lang)}`,
    user: j => [{ text: `FARM DATA (JSON):\n${JSON.stringify(j.ctx).slice(0, 24000)}` }],
    schema: S({ insights: ARR(S({ kind: { type: 'STRING', enum: ['price', 'waste', 'plan', 'buyers', 'costs', 'workers'] }, title: STR, detail: STR, tip: STR })) }) },
  write: { units: 1, ttl: 30 * 60e3, max: 1100, models: SMART,
    sys: j => j.kind === 'lender'
      ? `${BASE}\nWrite a one-page business record summary that a bank or microfinance officer could read: who the farm is, what records it keeps and for how long, sales trend, costs, workers and wages paid, buyer payment record, and what the records do not show. Factual, no promises, no requests for a specific loan. Format it for reading on a phone: put every section on its own line starting with "### " and a short heading (for example "### Who we are", "### Sales", "### Workers and wages", "### Buyer payments", "### What the records do not show"). Under each heading write one or two short sentences. Put every bullet on its own line starting with "- ". Leave a blank line between sections. Use the numbers from the data. ${LANG(j.lang)}`
      : `${BASE}\nWrite a polite, short payment reminder from the farm to a buyer, to send by WhatsApp or SMS. Mention the order ids, amount due and due date. Friendly and respectful, no threats. Under 70 words. ${LANG(j.lang)}`,
    user: j => [{ text: `DATA (JSON):\n${JSON.stringify(j.ctx).slice(0, 12000)}` }],
    schema: S({ title: STR, text: STR }) },
  paper: { units: 4, ttl: 60 * 60e3, max: 2500, models: VISION,
    sys: j => `${BASE}\nThe photo shows a handwritten or printed farm register, wage slip, harvest sheet or receipt (Bangla or English). Read it and turn every readable line into records.
Record types: "harvest" (flower id, farm, qty, damaged, grade A/B/C), "expense" (cat from: Seeds / bulbs, Fertilizer, Pesticide, Utilities, Labour, Packaging, Transport, Equipment, Other; desc; amount), "labour" (name, task, days, rate), "attendance" (emp id or name, in, out as HH:MM).
Match flowers, farms and employees to the lists given (use their ids). Put the date as YYYY-MM-DD if written, else empty. If a value is unclear, leave it empty and add a short "note". Never guess amounts. Also give a one-line summary of the photo. ${LANG(j.lang)}`,
    user: j => [{ text: `LISTS (JSON):\n${JSON.stringify(j.ctx).slice(0, 6000)}` }, { inlineData: { mimeType: j.mime === 'image/png' ? 'image/png' : 'image/jpeg', data: j.image } }],
    schema: S({ summary: STR, rows: ARR(N({ type: { type: 'STRING', enum: ['harvest', 'expense', 'labour', 'attendance'] }, date: STR, flower: STR, farm: STR, qty: NUM, damaged: NUM, grade: STR, cat: STR, desc: STR, amount: NUM, name: STR, task: STR, days: NUM, rate: NUM, emp: STR, in: STR, out: STR, note: STR }, ['type'])) }) }
};

/* ---------- server ---------- */
http.createServer((req, res) => {
  const from = req.headers.origin, cors = from && ORIGINS.includes(from) ? { 'access-control-allow-origin': from, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type, x-visitor', 'access-control-max-age': '86400', vary: 'Origin' } : {};
  const send = (c, o) => { res.writeHead(c, { 'content-type': 'application/json', 'cache-control': 'no-store', ...cors }); res.end(JSON.stringify(o)); };
  if (req.method === 'OPTIONS') { res.writeHead(from && cors['access-control-allow-origin'] ? 204 : 403, cors); return res.end(); } // backup copy on GitHub Pages calls this server cross-site
  const ip = who(req);
  const path = req.url.replace(/\?.*$/, '').replace(/^\/+|\/+$/g, '');
  if (req.method === 'GET' && path === 'status') return send(200, { ok: !!KEY, usage: usage(ip) });
  if (req.method !== 'POST' || !TASKS[path]) return send(404, { error: 'Not found' });
  const o = req.headers.origin; if (o && !ORIGINS.includes(o)) return send(403, { error: 'Not allowed' });
  if (!KEY) return send(503, { error: 'AI is not set up on the server.' });
  let body = ''; req.on('data', d => { body += d; if (body.length > 6e6) { send(413, { error: 'The photo is too large.' }); req.destroy(); } });
  req.on('end', async () => {
    let j; try { j = JSON.parse(body); } catch (e) { return send(400, { error: 'Bad request' }); }
    const T = TASKS[path];
    if (path === 'ask' && !String(j.q || '').trim()) return send(400, { error: 'Type a question first.' });
    if (path === 'paper' && !(typeof j.image === 'string' && j.image.length > 100)) return send(400, { error: 'Add a photo first.' });
    j.lang = j.lang === 'bn' ? 'bn' : 'en'; j.role = ['admin', 'manager', 'staff', 'farmer'].includes(j.role) ? j.role : 'staff';
    const ck = crypto.createHash('sha256').update(path + '|' + JSON.stringify([j.q, j.ctx, j.lang, j.role, j.kind, j.image && j.image.length, j.image && j.image.slice(-2000), (j.history || []).slice(-4)])).digest('hex');
    const hit = cget(ck); if (hit) return send(200, { ...hit, cached: true, usage: usage(ip) });
    take(ip, T.units);
    const r = await gemini(j.lang === 'bn' && T.models === TEXT ? SMART : T.models, T.sys(j), T.user(j), T.schema, T.max); // Bangla reads far better on the stronger model
    if (r.err) { refund(ip, T.units); return send(502, { error: r.err, usage: usage(ip) }); }
    const out = { data: r.ok, model: r.model };
    cset(ck, out, T.ttl);
    console.log(new Date().toISOString(), path, r.model, r.tokens + ' tokens', 'visitor today', usage(ip).today);
    send(200, { ...out, usage: usage(ip) });
  });
}).listen(3000, () => console.log('BloomTracker AI on :3000, models', TEXT[0], VISION[0], ));
