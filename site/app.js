/* Brookie · Floral Farm Management System: front-end prototype (no backend). Data = sample data kept in localStorage. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('en-IN');
const tk = n => (n < 0 ? '-' : '') + '৳' + fmt(Math.abs(n));
const iso = d => { const z = d.getTimezoneOffset(); return new Date(d - z * 60000).toISOString().slice(0, 10); };
const TODAY = iso(new Date());
const addD = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const dshort = s => new Date(s + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const sum = (a, f) => a.reduce((t, x) => t + (f ? f(x) : x), 0);
const KEY = 'brookie.v1';

/* ---------- i18n ---------- */
const BN = {
  'Dashboard': 'ড্যাশবোর্ড', 'Workforce': 'কর্মী ও শ্রমিক', 'Production': 'উৎপাদন', 'Inventory': 'মজুত', 'Buyers': 'ক্রেতা', 'Orders & Sales': 'অর্ডার ও বিক্রয়',
  'Payments & Dues': 'পেমেন্ট ও বাকি', 'Delivery': 'ডেলিভারি', 'Expenses': 'খরচ', 'Reports': 'রিপোর্ট', 'Decent Work (SDG 8.3)': 'শোভন কাজ (এসডিজি 8.3)', 'Activity log': 'কার্যকলাপ লগ',
  'Harvested today': 'আজ কাটা হয়েছে', 'Stock available': 'মজুত আছে', 'Sold today': 'আজ বিক্রি', 'Damaged / wasted today': 'আজ নষ্ট', 'Staff present': 'উপস্থিত কর্মী', 'Day labour today': 'আজকের দিনমজুর',
  'Orders today': 'আজকের অর্ডার', 'Pending orders': 'অপেক্ষায় থাকা অর্ডার', 'Delivered today': 'আজ ডেলিভারি', 'Sales today': 'আজকের বিক্রয়', 'Expenses today': 'আজকের খরচ', 'Estimated result today': 'আজকের আনুমানিক ফলাফল',
  'Payments received today': 'আজ পাওয়া টাকা', 'Outstanding dues': 'মোট বাকি', 'Alerts': 'সতর্কতা', 'Today': 'আজ', 'Add': 'যোগ করুন', 'Save': 'সংরক্ষণ', 'Cancel': 'বাতিল',
  'Check in': 'চেক ইন', 'Check out': 'চেক আউট', 'Name': 'নাম', 'Status': 'অবস্থা', 'Amount': 'টাকা', 'Date': 'তারিখ', 'Flower': 'ফুল', 'Quantity': 'পরিমাণ', 'Buyer': 'ক্রেতা', 'Paid': 'পরিশোধিত', 'Due': 'বাকি',
  'View as': 'ভূমিকা', 'Search': 'খুঁজুন', 'Reset demo data': 'ডেমো ডেটা রিসেট', 'Print': 'প্রিন্ট', 'Export CSV': 'CSV এক্সপোর্ট'
};
let lang = localStorage.getItem('brookie.lang') || 'en';
BrookieI18n.add(Object.fromEntries(Object.entries(BN).filter(([k]) => !(k in BrookieI18n.dict)))); // bn.js wins; this only fills gaps
const t = k => BrookieI18n.t(k);

/* ---------- seed data ---------- */
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function seed() {
  const R = rng(2605), ri = (a, b) => Math.floor(a + R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)];
  const flowers = [
    { id: 'rose', name: 'Rose', bn: 'গোলাপ', unit: 'stem', price: 11, base: 520 },
    { id: 'glad', name: 'Gladiolus', bn: 'গ্ল্যাডিওলাস', unit: 'stem', price: 8, base: 380 },
    { id: 'tube', name: 'Tuberose', bn: 'রজনীগন্ধা', unit: 'stem', price: 6, base: 640 },
    { id: 'gerb', name: 'Gerbera', bn: 'জারবেরা', unit: 'stem', price: 9, base: 260 },
    { id: 'mari', name: 'Marigold', bn: 'গাঁদা', unit: 'bunch', price: 35, base: 140 },
    { id: 'chry', name: 'Chrysanthemum', bn: 'চন্দ্রমল্লিকা', unit: 'stem', price: 7, base: 300 }
  ];
  const farms = ['Savar Farm A', 'Jashore Farm B', 'Gazipur Farm C'];
  const emps = [
    ['Rahim Uddin', 'Farm supervisor', 'Permanent', 16500], ['Salma Begum', 'Harvest team lead', 'Permanent', 12500], ['Karim Mia', 'Irrigation', 'Permanent', 11000],
    ['Nasima Akter', 'Grading and packing', 'Permanent', 11500], ['Jamal Hossain', 'Driver', 'Permanent', 13000], ['Rina Khatun', 'Harvest', 'Permanent', 10500],
    ['Abul Kalam', 'Field worker', 'Permanent', 10000], ['Shirin Sultana', 'Sales staff', 'Permanent', 14000],
    ['Mahbub Alam', 'Field worker', 'Permanent', 10000],
    ['Rafiqul Islam', 'Field worker', 'Permanent', 10137],
    ['Monir Hossain', 'Irrigation', 'Permanent', 10274],
    ['Kamal Uddin', 'Field worker', 'Permanent', 10411],
    ['Sumi Akter', 'Harvest', 'Permanent', 10548],
    ['Lipi Begum', 'Harvest', 'Permanent', 10685],
    ['Jahangir Alam', 'Loading', 'Permanent', 10822],
    ['Razia Sultana', 'Grading and packing', 'Permanent', 10959],
    ['Shahin Mia', 'Driver', 'Permanent', 11096],
    ['Nurul Amin', 'Field worker', 'Permanent', 11233],
    ['Taslima Khatun', 'Harvest', 'Permanent', 11370],
    ['Faruk Hossain', 'Bed preparation', 'Permanent', 11507],
    ['Moyna Begum', 'Grading and packing', 'Permanent', 11644],
    ['Sohel Rana', 'Loading', 'Permanent', 11781],
    ['Jesmin Akter', 'Harvest', 'Permanent', 11918],
    ['Babul Mia', 'Irrigation', 'Permanent', 12055],
    ['Hena Parvin', 'Harvest', 'Permanent', 12192],
    ['Alamgir Hossain', 'Field worker', 'Permanent', 12329],
    ['Rokeya Begum', 'Grading and packing', 'Permanent', 12466],
    ['Iqbal Hossain', 'Driver', 'Permanent', 10003],
    ['Sadia Islam', 'Sales staff', 'Permanent', 10140],
    ['Mizanur Rahman', 'Field worker', 'Permanent', 10277],
    ['Anjuman Ara', 'Harvest', 'Permanent', 10414],
    ['Shafiqul Islam', 'Irrigation', 'Permanent', 10551],
    ['Parvin Akter', 'Grading and packing', 'Permanent', 10688],
    ['Nazmul Huda', 'Loading', 'Permanent', 10825],
    ['Dulal Mia', 'Field worker', 'Permanent', 10962],
    ['Happy Khatun', 'Harvest', 'Permanent', 11099],
    ['Tofazzal Hossain', 'Field worker', 'Permanent', 11236],
    ['Rehana Begum', 'Harvest', 'Permanent', 11373],
    ['Nubah Islam', 'Grading and packing', 'Permanent', 11510],
    ['Rhukshath Akram Addy', 'Driver', 'Permanent', 11647],
    ['Alizeh Nur Raisa', 'Driver', 'Permanent', 11784],
    ['Nashta Hakim', 'Grading and packing', 'Permanent', 11921],
    ['Dobby Tamanna', 'Grading and packing', 'Permanent', 12058],
    ['Brishtie Hoque', 'Loading', 'Permanent', 12195]
  ].map((e, i) => ({ id: 'E' + (101 + i), name: e[0], role: e[1], type: e[2], salary: e[3], phone: '01' + ri(3, 9) + ri(10000000, 99999999) }));
  const att = {};
  for (let d = 30; d >= 0; d--) {
    const day = addD(TODAY, -d), dow = new Date(day + 'T00:00:00').getDay();
    if (dow === 5 && d) continue; // Friday off
    att[day] = {};
    emps.forEach(e => {
      if (d && R() < .06) return;
      const inM = 6 * 60 + 50 + ri(0, 40), outM = 15 * 60 + ri(0, 90), f = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
      if (d === 0) { if (R() < .87) att[day][e.id] = { in: f(inM), out: null }; return; }
      att[day][e.id] = { in: f(inM), out: f(outM) };
    });
  }
  const tasks = ['Harvesting', 'Bunching and packing', 'Weeding', 'Loading', 'Bed preparation'];
  const lnames = ['Hasan Ali', 'Mizan', 'Parul Begum', 'Sabuj Mia', 'Fatema', 'Rubel', 'Anwar', 'Josna Khatun'];
  const labour = [];
  for (let d = 12; d >= 0; d--) { const n = ri(1, 3); for (let k = 0; k < n; k++) labour.push({ id: 'L' + labour.length, name: pick(lnames), date: addD(TODAY, -d), task: pick(tasks), days: pick([1, 1, 1, .5, 2]), rate: pick([500, 550, 600]), paid: d > 1 ? R() < .95 : R() < .3 }); }
  const prod = [];
  for (let d = 60; d >= 0; d--) {
    const day = addD(TODAY, -d), season = 1 + .25 * Math.sin(d / 5);
    flowers.forEach(f => farms.forEach((fm, k) => {
      if (d === 0 && R() < .3) return;
      if (R() < (f.id === 'mari' || f.id === 'chry' ? .45 : .12)) return;
      const q = Math.round(f.base * season / 3 * (.7 + R() * .6)), dm = Math.round(q * (.02 + R() * .05));
      prod.push({ id: 'P' + prod.length, date: day, farm: fm, flower: f.id, qty: q, grade: R() < .55 ? 'A' : R() < .8 ? 'B' : 'C', damaged: dm, plan: Math.round(f.base / 3 * 1.05) });
    }));
  }
  const buyers = [
    ['Shahbag Flower Market', 'Dhaka', 'Mr Alam'], ['Gulshan Event Decor', 'Dhaka', 'Ms Tania'], ['Bahaddarhat Traders', 'Chattogram', 'Mr Faruk'], ['New Market Florists', 'Dhaka', 'Mr Sohel'],
    ['Zindabazar Wedding Planners', 'Sylhet', 'Ms Rupa'], ['Khulna Bloom House', 'Khulna', 'Mr Habib'], ['Rajshahi Garden Mart', 'Rajshahi', 'Mr Tuhin'], ['Cumilla Flower Hub', 'Cumilla', 'Ms Lipi']
  ].map((b, i) => ({ id: 'B' + (i + 1), name: b[0], city: b[1], contact: b[2], phone: '01' + ri(3, 9) + ri(10000000, 99999999), prefers: pick(flowers).id }));
  const orders = [], pays = [], avail = {};
  flowers.forEach(f => avail[f.id] = 0);
  prod.forEach(p => avail[p.flower] += p.qty - p.damaged);
  const methods = ['Cash', 'bKash', 'Nagad', 'Bank'], vehicles = ['Pickup van', 'Covered van', 'Truck', 'Bus parcel'];
  for (let d = 58; d >= 0; d--) {
    const n = d === 0 ? 3 : ri(0, 2) + (d % 3 === 0 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const f = pick(flowers), b = pick(buyers), qty = ri(2, 8) * Math.round(f.base / 8 / 10) * 60 || 300;
      if (avail[f.id] < qty * 1.3) continue;
      avail[f.id] -= qty;
      const price = Math.round(f.price * (.92 + R() * .2) * 2) / 2, disc = R() < .15 ? Math.round(qty * price * .03) : 0;
      let status = d > 4 ? 'Delivered' : d > 1 ? pick(['Delivered', 'Dispatched', 'Delivered']) : pick(['Pending', 'Dispatched', 'Pending']);
      if (R() < .04 && d > 2) status = 'Cancelled';
      const o = { id: 'ORD-' + String(1001 + orders.length), buyer: b.id, date: addD(TODAY, -d), flower: f.id, qty, price, disc, status, reqDate: addD(TODAY, -d + 1), vehicle: pick(vehicles), dest: b.city, tcost: ri(8, 40) * 100, loadcost: ri(2, 6) * 100 };
      orders.push(o);
      if (status === 'Delivered') {
        const tot = qty * price - disc, r = R();
        o.due = addD(o.date, 8);
        if (r < .65 || d > 30) pays.push({ id: 'PAY-' + (pays.length + 1), order: o.id, amount: tot, date: addD(o.date, ri(1, 5)), method: pick(methods), by: 'Shirin Sultana' });
        else if (r < .88) pays.push({ id: 'PAY-' + (pays.length + 1), order: o.id, amount: Math.round(tot * pick([.3, .5, .6]) / 10) * 10, date: addD(o.date, ri(1, 4)), method: pick(methods), by: 'Shirin Sultana' });
      } else if (status === 'Dispatched' || status === 'Pending') { o.due = addD(o.date, 8); if (R() < .3) pays.push({ id: 'PAY-' + (pays.length + 1), order: o.id, amount: Math.round(qty * price * .3 / 10) * 10, date: o.date, method: 'bKash', by: 'Shirin Sultana' }); }
    }
  }
  const adj = [];
  flowers.forEach(f => { const left = avail[f.id] - Math.round(f.base * 1.2); if (left > 0) adj.push({ flower: f.id, type: 'Wastage', qty: left, why: 'Unsold stock past freshness', date: addD(TODAY, -1) }); });
  const cats = ['Seeds / bulbs', 'Fertilizer', 'Pesticide', 'Utilities', 'Labour', 'Packaging', 'Transport', 'Equipment'], expenses = [];
  for (let d = 30; d >= 0; d--) { const n = ri(0, 2) + (d === 0 ? 1 : 0); for (let k = 0; k < n; k++) { const c = pick(cats); expenses.push({ id: 'X' + expenses.length, date: addD(TODAY, -d), cat: c, desc: c === 'Utilities' ? pick(['Electricity bill', 'Irrigation pump diesel']) : c === 'Packaging' ? pick(['Cartons', 'Tissue wrap', 'Rubber bands']) : c === 'Transport' ? 'Van fuel' : c === 'Labour' ? 'Extra day labour' : c + ' purchase', amount: c === 'Equipment' ? ri(20, 80) * 100 : ri(3, 25) * 100, farm: pick(farms) }); } }
  const supplies = [
    { id: 'S1', name: 'Cartons (large)', qty: 140, min: 200, unit: 'pcs' }, { id: 'S2', name: 'Tissue wrap', qty: 14, min: 10, unit: 'rolls' },
    { id: 'S3', name: 'NPK fertilizer', qty: 60, min: 40, unit: 'kg' }, { id: 'S4', name: 'Pesticide spray', qty: 6, min: 10, unit: 'litres' }, { id: 'S5', name: 'Rubber bands', qty: 900, min: 500, unit: 'pcs' }
  ];
  const plan = [
    { id: 'C1', flower: 'rose', farm: 'Savar Farm A', sow: addD(TODAY, -40), harvest: addD(TODAY, 20), note: 'Winter crop, drip irrigation' }, { id: 'C2', flower: 'glad', farm: 'Jashore Farm B', sow: addD(TODAY, -25), harvest: addD(TODAY, 35), note: 'Staggered planting' },
    { id: 'C3', flower: 'mari', farm: 'Gazipur Farm C', sow: addD(TODAY, 4), harvest: addD(TODAY, 62), note: 'For wedding season' }
  ];
  return { flowers, farms, emps, att, labour, prod, buyers, orders, pays, expenses, supplies, plan, adj, open: {}, log: [{ t: Date.now() - 3600e3, u: 'Demo', a: 'Sample data loaded' }] };
}
let S = (() => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.flowers && s.v === 6) return s; } catch (e) { } const s = seed(); s.v = 6; return s; })();
let role = localStorage.getItem('brookie.role') || 'admin';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
const USER = { admin: 'Society Admin', manager: 'Farm Manager', staff: 'Staff', farmer: 'Farmer', kiosk: 'Attendance signage' };
const ME = { manager: 'E101', staff: 'E108', farmer: 'E107' };
const meId = () => { const v = localStorage.getItem('brookie.me.' + role); return S.emps.some(e => e.id === v) ? v : (S.emps.find(e => e.id === ME[role]) || S.emps[0]).id; };
const logA = a => { S.log.unshift({ t: Date.now(), u: USER[role], a }); S.log = S.log.slice(0, 200); save(); };

/* ---------- derived ---------- */
const F = id => S.flowers.find(f => f.id === id) || { name: id, unit: 'stem', price: 0 };
const B = id => S.buyers.find(b => b.id === id) || { name: id, city: '' };
const fname = id => lang === 'bn' && F(id).bn ? F(id).bn : F(id).name;
/* flower photos (flowers/*.jpg, Wikimedia Commons, credits in flowers/CREDITS.txt); a missing photo just disappears */
const FIMG = { rose: 'rose', glad: 'gladiolus', tube: 'tuberose', gerb: 'gerbera', mari: 'marigold', chry: 'chrysanthemum' };
const fpic = id => FIMG[id] ? `<img class="fpic" src="flowers/${FIMG[id]}.jpg" alt="" loading="lazy" onerror="this.remove()">` : '';
const oTotal = o => o.qty * o.price - (o.disc || 0);
const oPaid = o => sum(S.pays.filter(p => p.order === o.id), p => p.amount);
const oDue = o => o.status === 'Cancelled' ? 0 : Math.max(0, oTotal(o) - oPaid(o));
const live = o => o.status !== 'Cancelled';
function stock() {
  const m = {};
  S.flowers.forEach(f => m[f.id] = { f, harv: 0, waste: 0, sold: 0, res: 0, avail: 0, g: { A: 0, B: 0, C: 0 } });
  S.prod.forEach(p => { const x = m[p.flower]; if (!x) return; x.harv += p.qty; x.waste += p.damaged; x.g[p.grade] += p.qty - p.damaged; });
  (S.adj || []).forEach(a => { const x = m[a.flower]; if (x) { if (a.type === 'Wastage') x.waste += a.qty; else x.harv += a.qty; } });
  S.orders.forEach(o => { const x = m[o.flower]; if (!x) return; if (o.status === 'Delivered') x.sold += o.qty; else if (o.status === 'Pending' || o.status === 'Dispatched') x.res += o.qty; });
  Object.values(m).forEach(x => x.avail = x.harv - x.waste - x.sold - x.res);
  return m;
}
const isLate = tm => tm > '07:15';
const can = k => ({ admin: 1, manager: 1, staff: 0, farmer: 0 }[role] ? true : false) || (k === 'x' && false);
const money = () => role === 'admin' || role === 'manager';
const PAGES = [
  ['dashboard', 'Dashboard', 'dashboard', ['admin', 'manager']],
  ['ai', 'Ask AI', 'ai', ['admin', 'manager', 'staff', 'farmer']],
  ['workforce', 'Workforce', 'workforce', ['admin', 'manager', 'staff']],
  ['production', 'Harvest', 'production', ['admin', 'manager', 'staff', 'farmer']],
  ['inventory', 'Inventory', 'inventory', ['admin', 'manager', 'farmer']],
  ['myid', 'My ID card', 'qr', ['manager', 'staff', 'farmer']],
  ['kiosk', 'Attendance signage', 'kiosk', ['kiosk']],
  ['buyers', 'Buyers', 'buyers', ['admin', 'manager']],
  ['orders', 'Orders & Sales', 'orders', ['admin', 'manager']],
  ['payments', 'Payments & Dues', 'payments', ['admin', 'manager']],
  ['delivery', 'Delivery', 'delivery', ['admin', 'manager']],
  ['expenses', 'Expenses', 'expenses', ['admin', 'manager']],
  ['reports', 'Reports', 'reports', ['admin', 'manager']],
  ['decent', 'Decent Work (SDG 8.3)', 'decent', ['admin', 'manager']],
  ['log', 'Activity log', 'log', ['admin', 'manager']]
];
const ic = n => solIcon(n);
let page = (location.hash.slice(1) || '').split('?')[0], tabs = {};
const allowed = () => PAGES.filter(p => p[3].includes(role));
if (!allowed().some(p => p[0] === page)) page = allowed()[0][0];

/* ---------- charts ---------- */
function lines(labels, series, h = 190) {
  const w = 640, pad = { l: 56, r: 8, t: 10, b: 22 }, max = Math.max(1, ...series.flatMap(s => s.d)) * 1.1, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const x = i => pad.l + iw * i / Math.max(1, labels.length - 1), y = v => pad.t + ih - ih * v / max;
  let g = ''; for (let k = 0; k <= 4; k++) { const v = max * k / 4; g += `<line class="gl" x1="${pad.l}" x2="${w - pad.r}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${pad.l - 6}" y="${y(v) + 3}" text-anchor="end">${fmt(v)}</text>`; }
  const xl = labels.map((l, i) => i % Math.ceil(labels.length / 7) === 0 ? `<text class="ax" x="${x(i)}" y="${h - 6}" text-anchor="middle">${esc(l)}</text>` : '').join('');
  const ls = series.map(s => { const p = s.d.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(''); return `<path class="ar" d="${p} L${x(s.d.length - 1)} ${y(0)} L${x(0)} ${y(0)}Z" fill="${s.c}" opacity=".08"/><path class="ln" pathLength="1" d="${p}" fill="none" stroke="${s.c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`; }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img">${g}${ls}${xl}</svg><div class="legend">${series.map(s => `<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join('')}</div>`;
}
function hbars(rows, fmtv = fmt, cls = '') {
  const max = Math.max(1, ...rows.map(r => r[1]));
  return rows.length ? `<div class="bars">${rows.map(r => `<div class="b ${cls}"><span>${esc(r[0])}</span><span class="t"><i style="width:${Math.max(2, r[1] / max * 100)}%"></i></span><b>${fmtv(r[1])}</b></div>`).join('')}</div>` : '<div class="empty">No data yet</div>';
}
const ART = `<svg class="art" viewBox="0 0 150 110" aria-hidden="true"><g stroke="var(--leaf)" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"><path d="M75 110C75 80 70 62 58 44"/><path d="M75 110C76 76 90 58 110 40"/><path d="M75 110C74 84 74 62 76 30"/></g><g transform="translate(58 38)" fill="var(--rose)"><ellipse cy="-13" rx="8" ry="13"/><ellipse cy="-13" rx="8" ry="13" transform="rotate(72)"/><ellipse cy="-13" rx="8" ry="13" transform="rotate(144)"/><ellipse cy="-13" rx="8" ry="13" transform="rotate(216)"/><ellipse cy="-13" rx="8" ry="13" transform="rotate(288)"/><circle r="5" fill="#d19a2e"/></g><g transform="translate(112 34)" fill="var(--rose)" opacity=".6"><ellipse cy="-10" rx="6" ry="10"/><ellipse cy="-10" rx="6" ry="10" transform="rotate(72)"/><ellipse cy="-10" rx="6" ry="10" transform="rotate(144)"/><ellipse cy="-10" rx="6" ry="10" transform="rotate(216)"/><ellipse cy="-10" rx="6" ry="10" transform="rotate(288)"/><circle r="4" fill="#d19a2e"/></g><g transform="translate(76 22)" fill="var(--gold)"><ellipse cy="-11" rx="7" ry="11"/><ellipse cy="-11" rx="7" ry="11" transform="rotate(72)"/><ellipse cy="-11" rx="7" ry="11" transform="rotate(144)"/><ellipse cy="-11" rx="7" ry="11" transform="rotate(216)"/><ellipse cy="-11" rx="7" ry="11" transform="rotate(288)"/><circle r="4" fill="#fff" opacity=".8"/></g></svg>`;
const av = (e, c = '') => `<span class="av ${c}">${window.BTavatar ? BTavatar(e) : ''}</span>`;
const bd = (txt, c = '') => `<span class="bd ${c}">${esc(txt)}</span>`;
const ST = { Pending: 'y', Dispatched: 'b', Delivered: '', Cancelled: 'k' };

/* ---------- modal / toast ---------- */
const closeS = sc => { if (!sc || sc.__gone) return; sc.__gone = true; sc.classList.add('out'); setTimeout(() => sc.remove(), 160); };
let toastT;
function toast(m, snap) {
  $$('.toast').forEach(x => x.remove());
  const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status');
  e.className = 'toast' + (snap ? ' has-u' : ''); e.innerHTML = `<span>${esc(t(m))}</span>` + (snap ? `<button class="tu" type="button">${t('Undo')}</button>` : '');
  document.body.append(e);
  if (snap) $('.tu', e).onclick = () => { S = JSON.parse(snap); save(); e.remove(); render(); toast('Undone'); };
  clearTimeout(toastT); toastT = setTimeout(() => { e.classList.add('out'); setTimeout(() => e.remove(), 260); }, snap ? 5500 : 2300);
}
function ask(title, msg, ok, danger) {
  return new Promise(res => {
    const sc = document.createElement('div'); sc.className = 'scrim';
    sc.innerHTML = `<div class="modal sm" role="alertdialog" aria-modal="true"><h2>${esc(title)}</h2><p class="note" style="margin:0 0 16px;font-size:14.5px">${esc(msg)}</p><div class="acts"><button class="btn btn-g" data-n type="button">${t('Keep')}</button><button class="btn ${danger ? 'btn-danger' : 'btn-p'}" data-y type="button">${esc(ok)}</button></div></div>`;
    document.body.append(sc); if (lang === 'bn') BrookieI18n.apply(sc);
    const done = v => { closeS(sc); res(v); }; sc.__esc = () => done(false);
    sc.addEventListener('click', e => { if (e.target === sc || e.target.closest('[data-n]')) done(false); else if (e.target.closest('[data-y]')) done(true); });
    $('[data-y]', sc).focus();
  });
}
function form(title, fields, ok, label) {
  const pre = form.pre || null; form.pre = null;
  const sc = document.createElement('div'); sc.className = 'scrim';
  const fh = fields.map(f => {
    const v = (pre && pre[f.n] != null && pre[f.n] !== '' ? pre[f.n] : f.v) ?? '', id = 'f_' + f.n;
    let inp;
    if (f.t === 'select') inp = `<select id="${id}" name="${f.n}">${f.o.map(o => { const [ov, ol] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(ov)}" ${String(ov) === String(v) ? 'selected' : ''}>${esc(ol)}</option>`; }).join('')}</select>`;
    else if (f.t === 'textarea') inp = `<textarea id="${id}" name="${f.n}" rows="2">${esc(v)}</textarea>`;
    else inp = `<input id="${id}" name="${f.n}" type="${f.t || 'text'}" value="${esc(v)}" autocomplete="off" ${f.t === 'number' ? `min="${f.min ?? 0}" step="${f.step ?? 'any'}" inputmode="decimal"` : ''}>`;
    return `<label class="field"><span class="lb">${esc(f.l)}${f.req ? '<i class="req">*</i>' : ''}</span>${inp}<span class="em" aria-live="polite"></span></label>`;
  });
  sc.innerHTML = `<form class="modal" novalidate role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2><div class="fg">${fh.join('')}</div><div class="acts"><button type="button" class="btn btn-g" data-x>${t('Cancel')}</button><button class="btn btn-p">${esc(label || t('Save'))}</button></div></form>`;
  document.body.append(sc); if (lang === 'bn') BrookieI18n.apply(sc);
  const first = $('input,select', sc); first && first.focus();
  sc.addEventListener('click', e => { if (e.target === sc || e.target.dataset.x !== undefined) closeS(sc); });
  $('form', sc).addEventListener('submit', e => {
    e.preventDefault(); let bad = null;
    fields.forEach(f => {
      const el = $('#f_' + f.n, sc), raw = el.value.trim(), lab = el.closest('.field'); let msg = '';
      if (f.req && !raw) msg = 'Please fill this in';
      else if (f.t === 'number' && raw !== '' && (isNaN(Number(raw)) || Number(raw) < (f.min ?? 0))) msg = 'Enter a valid number';
      else if (f.t === 'number' && f.req && !(Number(raw) > 0)) msg = 'Enter a number above 0';
      lab.classList.toggle('err', !!msg); $('.em', lab).textContent = msg ? t(msg) : '';
      if (msg && !bad) bad = el;
    });
    if (bad) { bad.focus(); const m = $('.modal', sc); m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); return; }
    const v = {}; fields.forEach(f => { const el = $('#f_' + f.n, sc); v[f.n] = f.t === 'number' ? Number(el.value) : el.value.trim(); });
    if (ok(v) !== false) closeS(sc);
  });
  $('form', sc).addEventListener('input', e => { const l = e.target.closest('.field'); if (l) { l.classList.remove('err'); $('.em', l).textContent = ''; } });
}
const flowerOpts = () => S.flowers.map(f => [f.id, f.name + ' (' + f.unit + ')']);
const buyerOpts = () => S.buyers.map(b => [b.id, b.name + ' · ' + b.city]);

/* ---------- pages ---------- */
const V = {};
V.ai = () => '';  // AI page content is mounted by ai.js (BTAI.decorate)
V.myid = () => {
  const id = meId(), e = S.emps.find(x => x.id === id), a = (S.att[TODAY] || {})[id];
  const st = a ? (a.out ? `Checked out at ${a.out}` : `Checked in at ${a.in}` + (isLate(a.in) ? ' · Late' : '')) : 'Not checked in yet';
  const days = Object.keys(S.att).sort().slice(-7).reverse();
  const rows = days.map(d => { const x = S.att[d][id]; return `<tr><td>${dshort(d)}</td><td>${x ? x.in : '<span style="color:var(--mut)">' + t('Absent') + '</span>'}</td><td>${x && x.out ? x.out : '-'}</td><td>${x ? (isLate(x.in) ? bd(t('Late'), 'y') : bd(t('On time'), 'g')) : ''}</td></tr>`; }).join('');
  return `<div class="myid">
   <div class="panel myid-c"><div class="idc idc-lg"><div><div class="idc-b">BloomTracker</div>${av(e, 'idc-ph')}<h3>${esc(e.name)}</h3><div class="role">${esc(e.role)}</div><span class="idn">${esc(e.id)}</span></div><div class="idc-q" data-qr="BT:${esc(e.id)}"></div><div class="idc-f">${t('Scan the QR code to mark attendance')}</div></div>
    <p class="myid-h">${t('Show this code to the attendance tablet or the supervisor\'s phone. Turn your screen brightness up.')}</p>
    <div class="row" style="gap:8px;justify-content:center"><button class="btn btn-p btn-sm" data-act="idcard" data-id="${esc(e.id)}" type="button">${t('Print my card')}</button></div></div>
   <div class="panel"><div class="ph"><h2>${t('Today')}</h2></div><p class="myid-st"><b>${t(st)}</b></p>
    <div class="field"><label for="meSel">${t('Demo: show the card for')}</label><select id="meSel">${S.emps.map(x => `<option value="${x.id}" ${x.id === id ? 'selected' : ''}>${esc(x.name)} · ${esc(x.role)}</option>`).join('')}</select></div>
    <div class="ph" style="margin-top:18px"><h2>${t('My last 7 days')}</h2></div><div class="tw"><table><tr><th>${t('Date')}</th><th>${t('Check in')}</th><th>${t('Check out')}</th><th></th></tr>${rows}</table></div></div></div>`;
};
V.kiosk = () => `<div class="panel"><p>${t('Attendance signage is running.')}</p></div>`;
V.dashboard = () => {
  const stk = stock(), prodT = S.prod.filter(p => p.date === TODAY), ordT = S.orders.filter(o => o.date === TODAY && live(o));
  const harv = {}; prodT.forEach(p => harv[p.flower] = (harv[p.flower] || 0) + p.qty);
  const waste = sum(prodT, p => p.damaged), stems = id => F(id).unit === 'stem';
  const hS = sum(Object.entries(harv).filter(([k]) => stems(k)), ([, v]) => v), avS = sum(Object.values(stk).filter(x => x.f.unit === 'stem'), x => x.avail);
  const sales = sum(ordT, oTotal), exp = sum(S.expenses.filter(e => e.date === TODAY), e => e.amount) + sum(S.labour.filter(l => l.date === TODAY), l => l.days * l.rate);
  const recv = sum(S.pays.filter(p => p.date === TODAY), p => p.amount), dues = sum(S.orders, oDue);
  const present = Object.keys(S.att[TODAY] || {}).length, temp = S.labour.filter(l => l.date === TODAY);
  const pend = S.orders.filter(o => o.status === 'Pending' || o.status === 'Dispatched').length, deliv = S.orders.filter(o => o.status === 'Delivered' && o.date === TODAY).length;
  const al = [];
  S.supplies.filter(s => s.qty < s.min).forEach(s => al.push(['y', 'Low supply', `${s.name}: ${s.qty} ${s.unit} left (minimum ${s.min}).`]));
  S.orders.filter(o => oDue(o) > 0 && o.due && o.due < TODAY).sort((a, b) => oDue(b) - oDue(a)).slice(0, 3).forEach(o => al.push(['r', 'Overdue payment', `${B(o.buyer).name} owes ${tk(oDue(o))} for ${o.id} (due ${dshort(o.due)}).`]));
  S.orders.filter(o => o.status === 'Pending' && o.reqDate <= TODAY).slice(0, 3).forEach(o => al.push(['y', 'Pending delivery', `${o.id} to ${B(o.buyer).name}: ${fmt(o.qty)} ${F(o.flower).name} still to dispatch.`]));
  const days = Array.from({ length: 14 }, (_, i) => addD(TODAY, i - 13));
  const hd = days.map(d => sum(S.prod.filter(p => p.date === d && stems(p.flower)), p => p.qty)), sd = days.map(d => sum(S.orders.filter(o => o.date === d && live(o) && stems(o.flower)), o => o.qty));
  const nDisp = S.orders.filter(o => o.status === 'Pending').length, res = sales - exp, hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const dtxt = new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return `
  <div class="hello"><div><h2>${greet}, ${USER[role]}</h2><p>${dtxt}</p><div class="chips"><span class="chip">${nDisp} ${nDisp === 1 ? 'order' : 'orders'} to dispatch</span><span class="chip">${al.length} open alerts</span><span class="chip">${present} / ${S.emps.length} staff present</span></div></div>${ART}</div>
  <div class="quick"><button class="btn btn-p btn-sm" data-act="addprod">+ Record harvest</button><button class="btn btn-p btn-sm" data-act="addorder">+ New order</button><button class="btn btn-g btn-sm" data-act="addexp">+ Add expense</button><a class="btn btn-g btn-sm" href="#workforce">Check in staff</a><a class="btn btn-g btn-sm" href="#payments">Record payment</a></div>
  <div class="cards">
    <div class="stat"><small>${t('Harvested today')}</small><b>${fmt(hS)}</b><em>stems · ${Object.entries(harv).map(([k, v]) => fname(k) + ' ' + fmt(v)).join(', ') || 'nothing recorded yet'}</em></div>
    <div class="stat"><small>${t('Stock available')}</small><b>${fmt(avS)}</b><em>stems in stock · ${fmt(sum(Object.values(stk), x => x.res))} reserved</em></div>
    <div class="stat"><small>${t('Sold today')}</small><b>${fmt(sum(ordT.filter(o => stems(o.flower)), o => o.qty))}</b><em>stems ordered today</em></div>
    <div class="stat ${waste ? 'rose' : ''}"><small>${t('Damaged / wasted today')}</small><b>${fmt(waste)}</b><em>${hS ? (waste / sum(prodT, p => p.qty) * 100).toFixed(1) : 0}% of today's harvest</em></div>
    <div class="stat"><small>${t('Staff present')}</small><b>${present} / ${S.emps.length}</b><em>${Object.values(S.att[TODAY] || {}).filter(a => isLate(a.in)).length} late today</em></div>
    <div class="stat"><small>${t('Day labour today')}</small><b>${temp.length}</b><em>${fmt(sum(temp, l => l.days))} work days booked</em></div>
    <div class="stat"><small>${t('Orders today')}</small><b>${ordT.length}</b><em>${pend} pending or on the way · ${deliv} delivered today</em></div>
    <div class="stat ${dues > 0 ? 'warn' : ''}"><small>${t('Outstanding dues')}</small><b>${tk(dues)}</b><em>${S.orders.filter(o => oDue(o) > 0).length} orders unpaid</em></div>
    <div class="stat"><small>${t('Sales today')}</small><b>${tk(sales)}</b><em>${ordT.length} ${ordT.length === 1 ? 'order' : 'orders'}</em></div>
    <div class="stat"><small>${t('Expenses today')}</small><b>${tk(exp)}</b><em>including day-labour wages</em></div>
    <div class="stat ${res < 0 ? 'warn' : ''}"><small>${t('Estimated result today')}</small><b>${tk(res)}</b><em>estimate: sales minus recorded expenses</em></div>
    <div class="stat"><small>${t('Payments received today')}</small><b>${tk(recv)}</b><em>cash, bank, bKash, Nagad</em></div>
  </div>
  <div class="two">
    <div class="panel"><div class="ph"><h2>Harvest and orders, last 14 days (stems)</h2></div>${lines(days.map(dshort), [{ n: 'Harvested', c: 'var(--leaf)', d: hd }, { n: 'Ordered', c: 'var(--rose)', d: sd }])}</div>
    <div class="panel"><div class="ph"><h2>${t('Alerts')}</h2><span class="sp"></span>${bd(al.length + ' open', al.length ? 'y' : '')}</div><div class="alerts">${al.map(a => `<div class="al ${a[0]}"><div><b>${a[1]}.</b> ${esc(a[2])}</div></div>`).join('') || '<div class="al g">All clear.</div>'}</div></div>
  </div>
  <p class="note">The result is an estimate: recorded sales minus recorded expenses. It is not audited profit. All data here is sample data stored in this browser.</p>`;
};

V.workforce = () => {
  const tab = tabs.workforce || 'att', day = S.att[TODAY] || {}, m = money();
  const tb = `<div class="tabs">${[['att', 'Attendance'], ['lab', 'Day labour'], ['emp', 'Employees'], ['wage', 'Wages']].filter(x => m || x[0] === 'att' || x[0] === 'lab').map(x => `<button data-tab="workforce:${x[0]}" class="${tab === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div><input id="wq" class="pq" placeholder="${t('Search')}..." value="${esc(tabs.wq || '')}">`;
  if (tab === 'att') {
    const rows = S.emps.map(e => { const a = day[e.id]; return `<tr><td><div class="who">${av(e)}<div><b>${esc(e.name)}</b><br><small style="color:var(--mut)">${esc(e.role)}</small></div></div></td><td>${a ? a.in + (isLate(a.in) ? ' ' + bd('Late', 'y') : '') : '<span style="color:var(--mut)">Not in</span>'}</td><td>${a && a.out ? a.out : '<span style="color:var(--mut)">-</span>'}</td><td class="n">${!a ? `<button class="btn btn-p btn-sm" data-act="in" data-id="${e.id}">${t('Check in')}</button> <button class="btn btn-g btn-sm" data-act="absent" data-id="${e.id}">Absent</button>` : !a.out ? `<button class="btn btn-g btn-sm" data-act="out" data-id="${e.id}">${t('Check out')}</button>` : bd('Done')}</td></tr>`; }).join('');
    const days = Object.keys(S.att).sort().slice(-30), exp = days.length * S.emps.length, full = sum(days, d => Object.values(S.att[d]).filter(a => a.in && a.out).length);
    return tb + `<div class="panel"><div class="ph"><h2>Attendance · today ${dshort(TODAY)}</h2><span class="sp"></span><button class="btn btn-p btn-sm" data-act="scan" type="button">${t('Scan ID cards')}</button> ${bd(Object.keys(day).length + ' of ' + S.emps.length + ' present')}</div><div class="tw"><table><tr><th>${t('Name')}</th><th>In</th><th>Out</th><th></th></tr>${rows}</table></div><p class="note">Shift starts at 07:00. After 07:15 counts as late. Complete attendance (in and out) in the last 30 days: ${(full / exp * 100).toFixed(0)}%. Staff see only this page, so pay and personal details stay private.</p></div>`;
  }
  if (tab === 'lab') {
    const rows = S.labour.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 40).map(l => `<tr><td>${dshort(l.date)}</td><td><b>${esc(l.name)}</b></td><td>${esc(l.task)}</td><td class="n">${l.days}</td>${m ? `<td class="n">${tk(l.rate)}</td><td class="n">${tk(l.days * l.rate)}</td><td>${l.paid ? bd('Paid') : `<button class="btn btn-sm btn-r" data-act="paylab" data-id="${l.id}">Pay now</button>`}</td>` : ''}</tr>`).join('');
    return tb + `<div class="panel"><div class="ph"><h2>Temporary and day labour</h2><span class="sp"></span><button class="btn btn-p btn-sm" data-act="addlab">+ Add day labourer</button></div><div class="tw"><table><tr><th>${t('Date')}</th><th>Worker</th><th>Task</th><th class="n">Days</th>${m ? '<th class="n">Daily wage</th><th class="n">Total</th><th>Status</th>' : ''}</tr>${rows}</table></div></div>`;
  }
  if (tab === 'emp') {
    return tb + `<div class="panel"><div class="ph"><h2>Employees</h2><span class="sp"></span><button class="btn btn-g btn-sm" data-act="idcards" type="button">${t('ID cards')}</button> <button class="btn btn-p btn-sm" data-act="addemp">+ Add employee</button></div><div class="tw"><table><tr><th>ID</th><th>${t('Name')}</th><th>Role</th><th>Type</th><th class="n">Monthly salary</th><th>Phone</th></tr>${S.emps.map(e => `<tr><td>${e.id}</td><td><div class="who">${av(e)}<b>${esc(e.name)}</b></div></td><td>${esc(e.role)}</td><td>${bd(e.type, 'k')}</td><td class="n">${tk(e.salary)}</td><td>${esc(e.phone)}</td></tr>`).join('')}</table></div></div>`;
  }
  const mo = TODAY.slice(0, 7), pay = sum(S.emps, e => e.salary), lab = sum(S.labour.filter(l => l.date.startsWith(mo)), l => l.days * l.rate), unp = sum(S.labour.filter(l => !l.paid), l => l.days * l.rate);
  return tb + `<div class="cards c3"><div class="stat"><small>Monthly salaries</small><b>${tk(pay)}</b><em>${S.emps.length} employees</em></div><div class="stat"><small>Day-labour wages this month</small><b>${tk(lab)}</b><em>${S.labour.filter(l => l.date.startsWith(mo)).length} entries</em></div><div class="stat ${unp ? 'warn' : ''}"><small>Wages not yet paid</small><b>${tk(unp)}</b><em>${S.labour.filter(l => !l.paid).length} day-labour entries</em></div></div><div class="panel"><div class="ph"><h2>Wage records</h2></div><p class="note" style="margin:0 0 10px">Every wage is written down with a date, task and status, so a worker can always see what they are owed.</p>${hbars(Object.entries(S.labour.filter(l => l.date.startsWith(mo)).reduce((a, l) => (a[l.name] = (a[l.name] || 0) + l.days * l.rate, a), {})).sort((a, b) => b[1] - a[1]), tk)}</div>`;
};

V.production = () => {
  const rows = S.prod.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 40).map(p => `<tr><td>${dshort(p.date)}</td><td><div class="who">${fpic(p.flower)}<b>${esc(fname(p.flower))}</b></div></td><td>${esc(p.farm)}</td><td class="n">${fmt(p.qty)} ${F(p.flower).unit}</td><td>${bd('Grade ' + p.grade, p.grade === 'A' ? '' : p.grade === 'B' ? 'y' : 'k')}</td><td class="n">${fmt(p.damaged)}</td></tr>`).join('');
  const pt = S.prod.filter(p => p.date === TODAY), plan = sum(pt, p => p.plan), act = sum(pt, p => p.qty);
  const days = Array.from({ length: 14 }, (_, i) => addD(TODAY, i - 13)), st = id => F(id).unit === 'stem';
  return `<div class="two"><div class="panel"><div class="ph"><h2>Harvest log</h2><span class="sp"></span><input id="hq" placeholder="${t('Search')}..." value="${esc(tabs.hq || '')}" style="width:150px;border:1px solid var(--line);border-radius:12px;padding:8px 12px;font:inherit;background:var(--card);color:var(--ink)"><button class="btn btn-p btn-sm" data-act="addprod">+ Record harvest</button></div><div class="tw"><table><tr><th>${t('Date')}</th><th>${t('Flower')}</th><th>Farm</th><th class="n">Harvested</th><th>Quality</th><th class="n">Damaged</th></tr>${rows}</table></div></div>
  <div><div class="panel"><div class="ph"><h2>Today, planned vs actual</h2></div><div class="ind"><div class="ring" style="--p:${Math.min(100, plan ? act / plan * 100 : 0).toFixed(0)}"><i>${plan ? Math.round(act / plan * 100) : 0}%</i></div><div><b>${fmt(act)} of ${fmt(plan)}</b><span>harvested so far, against the daily plan</span></div></div></div>
  <div class="panel"><div class="ph"><h2>Harvest by flower, last 14 days</h2></div>${hbars(S.flowers.map(f => [f.name + ' (' + f.unit + ')', sum(S.prod.filter(p => p.flower === f.id && p.date >= days[0]), p => p.qty)]).sort((a, b) => b[1] - a[1]))}</div></div></div>`;
};

V.inventory = () => {
  const stk = stock(), rows = Object.values(stk).map(x => { const tot = x.g.A + x.g.B + x.g.C || 1; return `<tr><td><div class="who">${fpic(x.f.id)}<div><b>${esc(fname(x.f.id))}</b><br><small style="color:var(--mut)">per ${x.f.unit}</small></div></div></td><td class="n">${fmt(x.harv)}</td><td class="n">${fmt(x.sold)}</td><td class="n">${fmt(x.res)}</td><td class="n">${fmt(x.waste)}<br><small style="color:var(--mut)">${(x.waste / Math.max(1, x.harv) * 100).toFixed(1)}%</small></td><td class="n"><b style="color:${x.avail < 0 ? 'var(--red)' : 'var(--green)'}">${fmt(x.avail)}</b></td><td style="min-width:120px"><div style="display:flex;height:10px;border-radius:99px;overflow:hidden;background:var(--track)"><i style="width:${x.g.A / tot * 100}%;background:var(--leaf)"></i><i style="width:${x.g.B / tot * 100}%;background:var(--gold)"></i><i style="width:${x.g.C / tot * 100}%;background:#8e9a93"></i></div></td></tr>`; }).join('');
  const sup = S.supplies.map(s => `<tr><td><b>${esc(s.name)}</b></td><td class="n">${s.qty} ${s.unit}</td><td class="n">${s.min}</td><td>${s.qty < s.min ? bd('Low', 'r') : bd('OK')}</td><td class="n"><button class="btn btn-g btn-sm" data-act="sup" data-id="${s.id}">Update</button></td></tr>`).join('');
  return `<div class="panel"><div class="ph"><h2>Flower stock</h2><span class="sp"></span><button class="btn btn-g btn-sm" data-act="adj">Stock adjustment</button></div><div class="tw"><table><tr><th>${t('Flower')}</th><th class="n">Harvested</th><th class="n">Sold</th><th class="n">Reserved</th><th class="n">Wasted</th><th class="n">Available</th><th>Grade mix</th></tr>${rows}</table></div><div class="legend"><span><i style="background:var(--leaf)"></i>Grade A</span><span><i style="background:var(--gold)"></i>Grade B</span><span><i style="background:#8e9a93"></i>Grade C</span></div><p class="note">Available = harvested − wasted − sold − reserved for open orders. Units are kept separate per flower; nothing mixes stems with bunches.</p></div>
  <div class="panel"><div class="ph"><h2>Farm supplies</h2></div><div class="tw"><table><tr><th>Item</th><th class="n">In stock</th><th class="n">Minimum</th><th>Status</th><th></th></tr>${sup}</table></div></div>`;
};

V.buyers = () => {
  const q = (tabs.bq || '').toLowerCase(), list = S.buyers.filter(b => (b.name + b.city).toLowerCase().includes(q));
  const rows = list.map(b => { const os = S.orders.filter(o => o.buyer === b.id && live(o)); return `<tr><td><b>${esc(b.name)}</b><br><small style="color:var(--mut)">${esc(b.contact)} · ${esc(b.phone)}</small></td><td>${esc(b.city)}</td><td class="n">${os.length}</td><td class="n">${tk(sum(os, oTotal))}</td><td class="n">${sum(os, oDue) ? `<b style="color:var(--red)">${tk(sum(os, oDue))}</b>` : tk(0)}</td><td>${esc(fname(b.prefers))}</td></tr>`; }).join('');
  return `<div class="panel"><div class="ph"><h2>Buyers and customers</h2><span class="sp"></span><input id="bq" placeholder="${t('Search')}..." value="${esc(tabs.bq || '')}" style="width:170px;border:1px solid var(--line);border-radius:12px;padding:8px 12px;font:inherit"><button class="btn btn-p btn-sm" data-act="addbuyer">+ Add buyer</button></div><div class="tw"><table><tr><th>${t('Buyer')}</th><th>City / market</th><th class="n">Orders</th><th class="n">Total bought</th><th class="n">${t('Due')}</th><th>Prefers</th></tr>${rows || '<tr><td colspan=6 class="empty">No buyers match</td></tr>'}</table></div></div>`;
};

V.orders = () => {
  const f = tabs.of || 'All', list = S.orders.filter(o => f === 'All' || o.status === f).slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 50);
  const rows = list.map(o => `<tr><td><b>${o.id}</b><br><small style="color:var(--mut)">${dshort(o.date)}</small></td><td>${esc(B(o.buyer).name)}<br><small style="color:var(--mut)">${esc(B(o.buyer).city)}</small></td><td>${esc(fname(o.flower))}<br><small style="color:var(--mut)">${fmt(o.qty)} ${F(o.flower).unit} × ${tk(o.price)}</small></td><td class="n">${tk(oTotal(o))}${o.disc ? `<br><small style="color:var(--mut)">−${tk(o.disc)} disc.</small>` : ''}</td><td>${bd(o.status, ST[o.status])}</td><td class="n">${o.status === 'Pending' ? `<button class="btn btn-p btn-sm" data-act="dispatch" data-id="${o.id}">Dispatch</button> <button class="btn btn-d btn-sm" data-act="cancel" data-id="${o.id}">Cancel</button>` : o.status === 'Dispatched' ? `<button class="btn btn-p btn-sm" data-act="deliver" data-id="${o.id}">Mark delivered</button>` : ''}</td></tr>`).join('');
  return `<div class="panel"><div class="ph"><h2>Orders and sales</h2><span class="sp"></span><button class="btn btn-p btn-sm" data-act="addorder">+ New order</button></div><div class="tabs">${['All', 'Pending', 'Dispatched', 'Delivered', 'Cancelled'].map(s => `<button data-tab="of:${s}" class="${f === s ? 'on' : ''}">${s}</button>`).join('')}</div><div class="tw"><table><tr><th>Order</th><th>${t('Buyer')}</th><th>${t('Flower')}</th><th class="n">Total</th><th>${t('Status')}</th><th></th></tr>${rows || '<tr><td colspan=6 class="empty">No orders</td></tr>'}</table></div></div>`;
};

V.payments = () => {
  const open = S.orders.filter(o => oDue(o) > 0).sort((a, b) => (a.due || '').localeCompare(b.due || '')), recent = S.pays.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14);
  const od = open.filter(o => o.due && o.due < TODAY);
  return `<div class="cards c3"><div class="stat warn"><small>${t('Outstanding dues')}</small><b>${tk(sum(open, oDue))}</b><em>${open.length} orders</em></div><div class="stat warn"><small>Overdue</small><b>${tk(sum(od, oDue))}</b><em>${od.length} orders past their due date</em></div><div class="stat"><small>Collected this month</small><b>${tk(sum(S.pays.filter(p => p.date.startsWith(TODAY.slice(0, 7))), p => p.amount))}</b><em>${S.pays.filter(p => p.date.startsWith(TODAY.slice(0, 7))).length} payments</em></div></div>
  <div class="panel"><div class="ph"><h2>Unpaid orders</h2></div><div class="tw"><table><tr><th>Order</th><th>${t('Buyer')}</th><th class="n">Total</th><th class="n">${t('Paid')}</th><th class="n">${t('Due')}</th><th>Due date</th><th></th></tr>${open.map(o => `<tr><td><b>${o.id}</b></td><td>${esc(B(o.buyer).name)}</td><td class="n">${tk(oTotal(o))}</td><td class="n">${tk(oPaid(o))}</td><td class="n"><b style="color:var(--red)">${tk(oDue(o))}</b></td><td>${o.due ? (o.due < TODAY ? bd(dshort(o.due) + ' · overdue', 'r') : dshort(o.due)) : '-'}</td><td class="n"><button class="btn btn-p btn-sm" data-act="pay" data-id="${o.id}">Record payment</button></td></tr>`).join('') || '<tr><td colspan=7 class="empty">Nothing unpaid</td></tr>'}</table></div></div>
  <div class="panel"><div class="ph"><h2>Recent payments</h2></div><div class="tw"><table><tr><th>${t('Date')}</th><th>Order</th><th>${t('Buyer')}</th><th>Method</th><th class="n">${t('Amount')}</th><th>Received by</th></tr>${recent.map(p => { const o = S.orders.find(x => x.id === p.order); return `<tr><td>${dshort(p.date)}</td><td>${p.order}</td><td>${o ? esc(B(o.buyer).name) : ''}</td><td>${bd(p.method, 'b')}</td><td class="n">${tk(p.amount)}</td><td>${esc(p.by)}</td></tr>`; }).join('')}</table></div></div>`;
};

V.delivery = () => {
  const list = S.orders.filter(live).slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
  return `<div class="cards c3"><div class="stat"><small>To dispatch</small><b>${S.orders.filter(o => o.status === 'Pending').length}</b><em>pending orders</em></div><div class="stat"><small>On the way</small><b>${S.orders.filter(o => o.status === 'Dispatched').length}</b><em>dispatched</em></div><div class="stat"><small>Transport cost this month</small><b>${tk(sum(S.orders.filter(o => o.date.startsWith(TODAY.slice(0, 7)) && o.status !== 'Pending' && live(o)), o => o.tcost + o.loadcost))}</b><em>including loading and unloading</em></div></div>
  <div class="panel"><div class="ph"><h2>Deliveries</h2></div><div class="tw"><table><tr><th>Order</th><th>Destination</th><th>Vehicle</th><th>Expected</th><th class="n">Transport</th><th>${t('Status')}</th><th></th></tr>${list.map(o => `<tr><td><b>${o.id}</b><br><small style="color:var(--mut)">${esc(B(o.buyer).name)}</small></td><td>${esc(o.dest)}</td><td>${esc(o.vehicle)}</td><td>${dshort(o.reqDate)}</td><td class="n">${tk(o.tcost + o.loadcost)}</td><td>${bd(o.status, ST[o.status])}</td><td class="n">${o.status === 'Pending' ? `<button class="btn btn-p btn-sm" data-act="dispatch" data-id="${o.id}">Dispatch</button>` : o.status === 'Dispatched' ? `<button class="btn btn-p btn-sm" data-act="deliver" data-id="${o.id}">Confirm delivery</button>` : ''}</td></tr>`).join('')}</table></div></div>`;
};

V.expenses = () => {
  const mo = TODAY.slice(0, 7), mx = S.expenses.filter(e => e.date.startsWith(mo)), by = {}; mx.forEach(e => by[e.cat] = (by[e.cat] || 0) + e.amount);
  const lab = sum(S.labour.filter(l => l.date.startsWith(mo)), l => l.days * l.rate); by['Day-labour wages'] = (by['Day-labour wages'] || 0) + lab;
  return `<div class="two"><div class="panel"><div class="ph"><h2>Expenses</h2><span class="sp"></span><button class="btn btn-p btn-sm" data-act="addexp">+ Add expense</button></div><div class="tw"><table><tr><th>${t('Date')}</th><th>Category</th><th>Description</th><th>Farm</th><th class="n">${t('Amount')}</th></tr>${S.expenses.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 30).map(e => `<tr><td>${dshort(e.date)}</td><td>${bd(e.cat, 'k')}</td><td>${esc(e.desc)}</td><td>${esc(e.farm)}</td><td class="n">${tk(e.amount)}</td></tr>`).join('')}</table></div></div>
  <div class="panel"><div class="ph"><h2>This month by category</h2></div>${hbars(Object.entries(by).sort((a, b) => b[1] - a[1]), tk, 'y')}<p class="note">Total ${tk(sum(Object.values(by)))}</p></div></div>`;
};

function range() { const n = tabs.rng || 30; return [addD(TODAY, -n + 1), n]; }
V.reports = () => {
  const [from, n] = range(), O = S.orders.filter(o => live(o) && o.date >= from), E = S.expenses.filter(e => e.date >= from), L = S.labour.filter(l => l.date >= from);
  const rev = sum(O, oTotal), exp = sum(E, e => e.amount) + sum(L, l => l.days * l.rate) + sum(S.orders.filter(o => live(o) && o.date >= from && o.status !== 'Pending'), o => o.tcost + o.loadcost), pd = S.prod.filter(p => p.date >= from);
  const by = (arr, k, f) => Object.entries(arr.reduce((a, x) => (a[k(x)] = (a[k(x)] || 0) + f(x), a), {})).sort((a, b) => b[1] - a[1]);
  const days = Array.from({ length: Math.min(n, 30) }, (_, i) => addD(TODAY, i - Math.min(n, 30) + 1));
  return `<div class="row no-print"><div class="seg" id="rng">${[7, 30].map(x => `<button data-rng="${x}" class="${n === x ? 'on' : ''}">Last ${x} days</button>`).join('')}</div><span class="sp"></span><button class="btn btn-g btn-sm" data-act="print">${t('Print')}</button><button class="btn btn-p btn-sm" data-act="csv">${t('Export CSV')}</button></div>
  <div class="cards"><div class="stat"><small>Recorded sales</small><b>${tk(rev)}</b><em>${O.length} orders</em></div><div class="stat"><small>Recorded expenses</small><b>${tk(exp)}</b><em>incl. wages and transport</em></div><div class="stat ${rev - exp < 0 ? 'warn' : ''}"><small>Estimated operating result</small><b>${tk(rev - exp)}</b><em>estimate, not audited profit</em></div><div class="stat"><small>Wastage rate</small><b>${(sum(pd, p => p.damaged) / Math.max(1, sum(pd, p => p.qty)) * 100).toFixed(1)}%</b><em>damaged of harvested</em></div></div>
  <div class="panel"><div class="ph"><h2>Sales per day</h2></div>${lines(days.map(dshort), [{ n: 'Sales (৳)', c: 'var(--rose)', d: days.map(d => sum(O.filter(o => o.date === d), oTotal)) }, { n: 'Expenses (৳)', c: 'var(--gold)', d: days.map(d => sum(E.filter(e => e.date === d), e => e.amount) + sum(L.filter(l => l.date === d), l => l.days * l.rate)) }])}</div>
  <div class="eq"><div class="panel"><div class="ph"><h2>Sales by flower</h2></div>${hbars(by(O, o => F(o.flower).name, oTotal), tk)}</div><div class="panel"><div class="ph"><h2>Sales by city</h2></div>${hbars(by(O, o => B(o.buyer).city, oTotal), tk, 'r')}</div></div>
  <div class="eq"><div class="panel"><div class="ph"><h2>Top buyers</h2></div>${hbars(by(O, o => B(o.buyer).name, oTotal).slice(0, 6), tk)}</div><div class="panel"><div class="ph"><h2>Outstanding by buyer</h2></div>${hbars(by(S.orders, o => B(o.buyer).name, oDue).filter(x => x[1] > 0).slice(0, 6), tk, 'y')}</div></div>`;
};

function credit() {
  const days = Object.keys(S.att).length, mo = S.orders.filter(live).map(o => o.date).sort()[0];
  return [
    ['Sales records for 30 days or more', !!mo && mo <= addD(TODAY, -29), `${S.orders.filter(live).length} orders on record`],
    ['Expenses recorded by category', S.expenses.length > 10, `${S.expenses.length} expense entries`],
    ['Buyer dues tracked', S.orders.some(o => oDue(o) > 0) || S.pays.length > 0, `${S.pays.length} payments logged`],
    ['Worker attendance and wages recorded', days >= 20 && S.labour.length > 5, `${days} attendance days, ${S.labour.length} day-labour entries`],
    ['Stock and waste recorded', S.prod.length > 20, `${S.prod.length} harvest entries`]
  ];
}
V.decent = () => {
  const d30 = Object.keys(S.att).sort().slice(-30), full = sum(d30, d => Object.values(S.att[d]).filter(a => a.in && a.out).length), exp = d30.length * S.emps.length;
  const lab = S.labour.filter(l => l.date >= addD(TODAY, -29)), paid = lab.filter(l => l.paid).length, workers = new Set(lab.map(l => l.name));
  const cur = sum(S.orders.filter(o => live(o) && o.date >= addD(TODAY, -29)), oTotal), prev = sum(S.orders.filter(o => live(o) && o.date >= addD(TODAY, -59) && o.date < addD(TODAY, -29)), oTotal);
  const ck = credit(), score = ck.filter(c => c[1]).length;
  const ring = (p, a, b) => `<div class="ind"><div class="ring" style="--p:${p}"><i>${p}%</i></div><div><b>${a}</b><span>${b}</span></div></div>`;
  return `<div class="panel" style="background:var(--green);color:#fff;border:0"><span class="sdgtag">SDG 8.3</span><h2 style="color:#fff;font-size:20px;margin:10px 0 6px">Productive activity, decent jobs and growing small businesses</h2><p style="margin:0;color:#cfe3d8;font-size:14.5px">Target 8.3 supports productive activities, decent job creation and the formalization and growth of small enterprises, including through access to financial services. These indicators show how a farm's own records support that, using the sample data in this demo.</p></div>
  <div class="eq"><div class="panel"><div class="ph"><h2>Decent work records</h2></div>
   ${ring(Math.round(full / Math.max(1, exp) * 100), 'Attendance completeness', `${full} of ${exp} expected check-in and check-out pairs, last 30 days`)}
   ${ring(Math.round(paid / Math.max(1, lab.length) * 100), 'Day-labour wages paid', `${paid} of ${lab.length} entries paid · ${tk(sum(lab.filter(l => !l.paid), l => l.days * l.rate))} still owed`)}
   <div class="ind"><div class="ring" style="--p:100"><i>${S.emps.length + workers.size}</i></div><div><b>Workers with a written record</b><span>${S.emps.length} employees and ${workers.size} day labourers in the last 30 days, each with role, wage and dates</span></div></div>
   <p class="note">Recording workers does not by itself prove decent work. Farms must still follow lawful employment practices and pay on time.</p></div>
  <div class="panel"><div class="ph"><h2>Enterprise growth</h2></div>
   <div class="ind"><div class="ring" style="--p:${Math.min(100, Math.max(0, Math.round(prev ? cur / prev * 50 : 50)))}"><i>${prev ? (cur >= prev ? '+' : '') + Math.round((cur / prev - 1) * 100) + '%' : 'n/a'}</i></div><div><b>Sales, last 30 days vs the 30 before</b><span>${tk(cur)} now, ${tk(prev)} before</span></div></div>
   <div class="ind"><div class="ring" style="--p:${Math.round(score / ck.length * 100)}"><i>${score}/${ck.length}</i></div><div><b>Credit-ready records</b><span>A bank or lender can read a clear record pack from this farm</span></div></div>
   <div class="ck-list">${ck.map(c => `<div class="ck"><span class="m ${c[1] ? 'y' : 'n'}">${c[1] ? '✓' : '·'}</span><div><b>${c[0]}</b><br><small style="color:var(--mut)">${c[2]}</small></div></div>`).join('')}</div>
   <div class="row" style="margin:12px 0 0"><button class="btn btn-p btn-sm" data-act="pack">View business record pack</button></div></div></div>`;
};
V.log = () => `<div class="panel"><div class="ph"><h2>Activity log</h2></div><p class="note" style="margin:0 0 8px">Who changed what, and when. This keeps stock, payments and attendance traceable.</p><div class="tw"><table><tr><th>When</th><th>Who</th><th>Action</th></tr>${S.log.slice(0, 80).map(l => `<tr><td style="white-space:nowrap">${new Date(l.t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${esc(l.u)}</td><td>${esc(l.a)}</td></tr>`).join('')}</table></div></div>`;

/* ---------- actions ---------- */
const nowT = () => new Date().toTimeString().slice(0, 5);
const ACT = {
  in(id) { (S.att[TODAY] = S.att[TODAY] || {})[id] = { in: nowT(), out: null }; logA(`Checked in ${S.emps.find(e => e.id === id).name}`); },
  out(id) { S.att[TODAY][id].out = nowT(); logA(`Checked out ${S.emps.find(e => e.id === id).name}`); },
  absent(id) { toast('Marked absent'); logA(`Marked ${S.emps.find(e => e.id === id).name} absent`); },
  paylab(id) { const l = S.labour.find(x => x.id === id); l.paid = true; logA(`Paid ${l.name} ${tk(l.days * l.rate)}`); },
  addlab() { form('Add day labourer', [{ n: 'name', l: 'Name', req: 1 }, { n: 'task', l: 'Task', t: 'select', o: ['Harvesting', 'Bunching and packing', 'Weeding', 'Loading', 'Bed preparation'] }, { n: 'days', l: 'Days', t: 'number', v: 1, step: .5 }, { n: 'rate', l: 'Daily wage (৳)', t: 'number', v: 550 }, { n: 'date', l: 'Date', t: 'date', v: TODAY }], v => { S.labour.push({ id: 'L' + Date.now(), name: v.name, date: v.date, task: v.task, days: v.days, rate: v.rate, paid: false }); logA(`Added day labourer ${v.name}`); render(); }); },
  addemp() { form('Add employee', [{ n: 'name', l: 'Name', req: 1 }, { n: 'role', l: 'Role', req: 1 }, { n: 'salary', l: 'Monthly salary (৳)', t: 'number', v: 10000 }, { n: 'phone', l: 'Phone' }], v => { S.emps.push({ id: 'E' + (101 + S.emps.length), name: v.name, role: v.role, type: 'Permanent', salary: v.salary, phone: v.phone }); logA(`Added employee ${v.name}`); render(); }); },
  addprod() { form('Record harvest', [{ n: 'flower', l: 'Flower', t: 'select', o: flowerOpts() }, { n: 'farm', l: 'Farm', t: 'select', o: S.farms }, { n: 'qty', l: 'Harvested quantity', t: 'number', req: 1 }, { n: 'damaged', l: 'Damaged', t: 'number', v: 0 }, { n: 'grade', l: 'Quality grade', t: 'select', o: ['A', 'B', 'C'] }, { n: 'date', l: 'Date', t: 'date', v: TODAY }], v => { if (v.damaged > v.qty) { toast('Damaged cannot be more than harvested'); return false; } S.prod.push({ id: 'P' + Date.now(), date: v.date, farm: v.farm, flower: v.flower, qty: v.qty, grade: v.grade, damaged: v.damaged, plan: Math.round(F(v.flower).base / 3) }); logA(`Recorded harvest: ${fmt(v.qty)} ${F(v.flower).name}`); render(); }); },
  adj() { form('Stock adjustment', [{ n: 'flower', l: 'Flower', t: 'select', o: flowerOpts() }, { n: 'type', l: 'Type', t: 'select', o: ['Wastage', 'Correction (add)'] }, { n: 'qty', l: 'Quantity', t: 'number', req: 1 }, { n: 'why', l: 'Reason', req: 1 }], v => { (S.adj = S.adj || []).push({ flower: v.flower, type: v.type === 'Wastage' ? 'Wastage' : 'Add', qty: v.qty, why: v.why, date: TODAY }); logA(`Stock ${v.type}: ${fmt(v.qty)} ${F(v.flower).name} (${v.why})`); render(); }); },
  sup(id) { const s = S.supplies.find(x => x.id === id); form('Update ' + s.name, [{ n: 'qty', l: `In stock (${s.unit})`, t: 'number', v: s.qty }], v => { s.qty = v.qty; logA(`Supply ${s.name} set to ${v.qty}`); render(); }); },
  addbuyer() { form('Add buyer', [{ n: 'name', l: 'Business / name', req: 1 }, { n: 'city', l: 'City or market', req: 1 }, { n: 'contact', l: 'Contact person' }, { n: 'phone', l: 'Phone' }, { n: 'prefers', l: 'Prefers', t: 'select', o: S.flowers.map(f => [f.id, f.name]) }], v => { S.buyers.push({ id: 'B' + (S.buyers.length + 1), name: v.name, city: v.city, contact: v.contact, phone: v.phone, prefers: v.prefers }); logA(`Added buyer ${v.name}`); render(); }); },
  addorder() {
    form('New order', [{ n: 'buyer', l: 'Buyer', t: 'select', o: buyerOpts() }, { n: 'flower', l: 'Flower', t: 'select', o: flowerOpts() }, { n: 'qty', l: 'Quantity', t: 'number', req: 1 }, { n: 'price', l: 'Agreed price per unit (৳)', t: 'number', v: 10 }, { n: 'disc', l: 'Discount (৳)', t: 'number', v: 0 }, { n: 'reqDate', l: 'Requested delivery', t: 'date', v: addD(TODAY, 1) }, { n: 'vehicle', l: 'Transport', t: 'select', o: ['Pickup van', 'Covered van', 'Truck', 'Bus parcel'] }], v => {
      const x = stock()[v.flower]; if (v.qty > x.avail) { toast(`Only ${fmt(x.avail)} ${F(v.flower).unit}s available`); return false; }
      const o = { id: 'ORD-' + (1001 + S.orders.length), buyer: v.buyer, date: TODAY, flower: v.flower, qty: v.qty, price: v.price, disc: v.disc, status: 'Pending', reqDate: v.reqDate, vehicle: v.vehicle, dest: B(v.buyer).city, tcost: 1500, loadcost: 300, due: addD(TODAY, 8) }; S.orders.push(o); logA(`New order ${o.id}: ${fmt(v.qty)} ${F(v.flower).name} for ${B(v.buyer).name}`); render(); toast('Order created, stock reserved');
    });
  },
  dispatch(id) { const o = S.orders.find(x => x.id === id); o.status = 'Dispatched'; logA(`Dispatched ${id}`); },
  deliver(id) { const o = S.orders.find(x => x.id === id); o.status = 'Delivered'; logA(`Delivered ${id}`); },
  cancel(id) { const o = S.orders.find(x => x.id === id), snap = JSON.stringify(S); ask('Cancel ' + id + '?', 'Reserved stock goes back to available.', 'Yes, cancel it', true).then(ok => { if (!ok) return; o.status = 'Cancelled'; logA(`Cancelled ${id}`); render(); toast('Order cancelled', snap); }); return 0; },
  pay(id) { const o = S.orders.find(x => x.id === id); form('Payment for ' + id + ' · due ' + tk(oDue(o)), [{ n: 'amount', l: 'Amount (৳)', t: 'number', v: oDue(o) }, { n: 'method', l: 'Method', t: 'select', o: ['Cash', 'Bank', 'bKash', 'Nagad'] }, { n: 'date', l: 'Date', t: 'date', v: TODAY }], v => { if (v.amount <= 0 || v.amount > oDue(o)) { toast('Amount must be between 1 and ' + fmt(oDue(o))); return false; } S.pays.push({ id: 'PAY-' + (S.pays.length + 1), order: id, amount: v.amount, date: v.date, method: v.method, by: USER[role] }); logA(`Payment ${tk(v.amount)} (${v.method}) for ${id}`); render(); toast('Payment recorded'); }); },
  addexp() { form('Add expense', [{ n: 'cat', l: 'Category', t: 'select', o: ['Seeds / bulbs', 'Fertilizer', 'Pesticide', 'Utilities', 'Labour', 'Packaging', 'Transport', 'Equipment', 'Other'] }, { n: 'desc', l: 'Description', req: 1 }, { n: 'amount', l: 'Amount (৳)', t: 'number', req: 1 }, { n: 'farm', l: 'Farm', t: 'select', o: S.farms }, { n: 'date', l: 'Date', t: 'date', v: TODAY }], v => { S.expenses.push({ id: 'X' + Date.now(), date: v.date, cat: v.cat, desc: v.desc, amount: v.amount, farm: v.farm }); logA(`Expense ${tk(v.amount)}: ${v.desc}`); render(); }); },
  print() { window.print(); },
  csv() {
    const rows = [['order', 'date', 'buyer', 'city', 'flower', 'qty', 'unit_price', 'discount', 'total', 'paid', 'due', 'status']].concat(S.orders.map(o => [o.id, o.date, B(o.buyer).name, B(o.buyer).city, F(o.flower).name, o.qty, o.price, o.disc || 0, oTotal(o), oPaid(o), oDue(o), o.status]));
    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n'), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'brookie-orders.csv'; a.click(); toast('Orders exported'); return 0;
  },
  pack() {
    const O = S.orders.filter(o => live(o) && o.date >= addD(TODAY, -29)), rev = sum(O, oTotal), exp = sum(S.expenses.filter(e => e.date >= addD(TODAY, -29)), e => e.amount) + sum(S.labour.filter(l => l.date >= addD(TODAY, -29)), l => l.days * l.rate);
    const sc = document.createElement('div'); sc.className = 'scrim';
    sc.innerHTML = `<div class="modal"><h2>Business record pack</h2><p class="note" style="margin:0 0 10px">A one-page summary a farm could share with a bank or lender. Sample data. Figures come from the farm's own records and are not audited.</p><table><tr><td>Farm business</td><td class="n"><b>Brookie Demo Flower Farm</b></td></tr><tr><td>Period</td><td class="n">${dshort(addD(TODAY, -29))} to ${dshort(TODAY)}</td></tr><tr><td>Recorded sales</td><td class="n">${tk(rev)}</td></tr><tr><td>Recorded expenses</td><td class="n">${tk(exp)}</td></tr><tr><td>Estimated operating result</td><td class="n"><b>${tk(rev - exp)}</b></td></tr><tr><td>Outstanding buyer dues</td><td class="n">${tk(sum(S.orders, oDue))}</td></tr><tr><td>People employed on record</td><td class="n">${S.emps.length} + day labour</td></tr><tr><td>Wage and payment history</td><td class="n">${S.labour.length} entries</td></tr><tr><td>Record completeness</td><td class="n">${credit().filter(c => c[1]).length} of 5 checks</td></tr></table><div class="acts"><button class="btn btn-g" data-x>Close</button><button class="btn btn-p" onclick="window.print()">Print</button></div></div>`;
    document.body.append(sc); if (lang === 'bn') BrookieI18n.apply(sc); sc.addEventListener('click', e => { if (e.target === sc || e.target.dataset.x !== undefined) closeS(sc); }); return 0;
  }
};

/* ---------- shell ---------- */
function renderShell() {
  $('#side').innerHTML = `<a class="brand" href="index.html"><svg width="30" height="30" viewBox="0 0 40 40"><g fill="#f1b6c8"><ellipse cx="20" cy="10" rx="4.600" ry="7.500"/><ellipse cx="20" cy="10" rx="4.600" ry="7.500" transform="rotate(72 20 20)"/><ellipse cx="20" cy="10" rx="4.600" ry="7.500" transform="rotate(144 20 20)"/><ellipse cx="20" cy="10" rx="4.600" ry="7.500" transform="rotate(216 20 20)"/><ellipse cx="20" cy="10" rx="4.600" ry="7.500" transform="rotate(288 20 20)"/></g><circle cx="20" cy="21" r="4.500" fill="#d19a2e"/></svg>BloomTracker</a><div class="ctl"><small>View as</small><select id="role" aria-label="View as">${Object.keys(USER).map(r => `<option value="${r}" ${r === role ? 'selected' : ''}>${USER[r]}</option>`).join('')}</select></div>` +
    allowed().map((p, i) => `${p[0] === 'decent' ? '<div class="sep">Impact</div>' : ''}<a class="nv ${p[0] === page ? 'on' : ''}" href="#${p[0]}" data-p="${p[0]}">${ic(p[2])}${t(p[1])}</a>`).join('') +
    `<div class="foot"><div id="tc2" style="margin:0 -12px 6px"></div>Sample data in this browser.<br><a href="#" data-act="reset" style="color:#cfe3d8">${t('Reset demo data')}</a></div>`;
  BrookieTheme.mount($('#tc2'), { button: false });
  const SH = { myid: 'My ID', dashboard: 'Home', workforce: 'Workforce', orders: 'Orders', payments: 'Dues', production: 'Harvest', inventory: 'Stock' };
  const tab = (id, icon, label) => `<a href="#${id}" data-p="${id}" class="${id === page ? 'on' : ''}${id === 'ai' ? ' ai-tab' : ''}">${ic(icon)}<span>${t(label)}</span></a>`;
  const home = allowed().filter(p => SH[p[0]]);
  $('#bnav').innerHTML = home.slice(0, 2).map(p => tab(p[0], p[2], SH[p[0]])).join('')
    + (role === 'kiosk' ? '' : tab('ai', 'ai', 'Ask AI'))
    + home.slice(2, 3).map(p => tab(p[0], p[2], SH[p[0]])).join('')
    + `<button type="button" data-more>${ic('more')}<span>${t('More')}</span></button>`;
  $('#roleB').innerHTML = `<span>${t(USER[role])}</span><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  $('#roleB').setAttribute('aria-label', t('View as') + ': ' + t(USER[role]));
  $$('#lang button').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
  document.documentElement.lang = lang;
}
const SEARCHABLE = ['myid', 'inventory', 'orders', 'payments', 'delivery', 'expenses', 'log'];
function filterRows(q) {
  const qq = (q || '').toLowerCase().trim();
  $('#page').querySelectorAll('tr').forEach(tr => { if (tr.querySelector('th')) return; tr.hidden = !!qq && !tr.textContent.toLowerCase().includes(qq); });
}
function render(anim) {
  if (!allowed().some(p => p[0] === page)) page = allowed()[0][0];
  const p = PAGES.find(x => x[0] === page);
  $('#title').textContent = t(p[1]); document.title = t(p[1]) + ' · BloomTracker';
  const pe = $('#page'); pe.classList.toggle('enter', !!anim); pe.innerHTML = V[page]();
  if (SEARCHABLE.includes(page)) pe.insertAdjacentHTML('afterbegin', `<input class="pq" data-pq="${page}" placeholder="${t('Search')}..." value="${esc(tabs['q_' + page] || '')}">`);
  filterRows(page === 'workforce' ? tabs.wq : page === 'production' ? tabs.hq : SEARCHABLE.includes(page) ? tabs['q_' + page] : '');
  renderShell(); if (lang === 'bn') BrookieI18n.apply(document.body); save();
  document.body.classList.toggle('kiosk-on', role === 'kiosk');
  if (window.BTfillQR) BTfillQR(pe);
  if (window.BTAI) BTAI.decorate(page, pe);
  if (role === 'kiosk' && window.BTkiosk) BTkiosk();
  if (anim) BrookieFX.countAll(pe);
}
const UNDO = { in: 'Checked in', out: 'Checked out', paylab: 'Wage marked as paid', dispatch: 'Marked as dispatched', deliver: 'Delivery confirmed' };
function doAct(name, id) {
  const f = ACT[name]; if (!f) return;
  const snap = UNDO[name] ? JSON.stringify(S) : null, r = f(id);
  if (r !== 0 && !$('.scrim')) render();
  if (snap && r !== 0 && !$('.scrim')) toast(UNDO[name], snap);
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'), tb = e.target.closest('[data-tab]'), pg = e.target.closest('[data-p]'), rg = e.target.closest('[data-rng]'), mo = e.target.closest('[data-more]'), pl = e.target.closest('[data-pal]');
  if (mo) { document.body.classList.toggle('nav-open'); return; }
  if (pl) { openPalette(); return; }
  if (a) {
    e.preventDefault();
    if (a.dataset.act === 'reset') { document.body.classList.remove('nav-open'); ask('Reset all demo data?', 'This puts the sample data back to how it started. Your changes are lost.', 'Reset', true).then(ok => { if (ok) { localStorage.removeItem(KEY); S = seed(); S.v = 3; save(); render(true); toast('Demo data reset'); } }); return; }
    doAct(a.dataset.act, a.dataset.id); return;
  }
  if (tb) { const [k, v] = tb.dataset.tab.split(':'); tabs[k] = v; render(true); return; }
  if (rg) { tabs.rng = +rg.dataset.rng; render(true); return; }
  if (pg) { page = pg.dataset.p; document.body.classList.remove('nav-open'); }
  else if (document.body.classList.contains('nav-open') && !e.target.closest('#side')) document.body.classList.remove('nav-open');
});
/* ---------- command palette (Ctrl/Cmd+K, or "/") ---------- */
function openPalette() {
  if ($('.pal')) return; document.body.classList.remove('nav-open');
  const A = (n, l) => ({ en: l, l: t(l), hint: 'Action', run: () => doAct(n) });
  const acts = role === 'staff' ? [A('addlab', 'Add day labourer'), A('addprod', 'Record harvest')] : role === 'farmer' ? [A('addprod', 'Record harvest')] : [A('addprod', 'Record harvest'), A('addorder', 'New order'), A('addexp', 'Add expense'), A('addlab', 'Add day labourer'), A('addbuyer', 'Add buyer'), A('csv', 'Export CSV')];
  const items = allowed().map(p => ({ en: p[1], l: t(p[1]), hint: 'Go to', ic: p[2], run: () => { location.hash = p[0]; } })).concat(acts, [
    { en: 'Switch theme', l: t('Switch theme'), hint: 'Action', run: () => BrookieTheme.toggle() },
    { en: 'Switch language', l: t('Switch language'), hint: 'Action', run: () => { lang = lang === 'bn' ? 'en' : 'bn'; BrookieI18n.set(lang); render(true); } }]);
  const sc = document.createElement('div'); sc.className = 'scrim pal-s';
  sc.innerHTML = `<div class="pal" role="dialog" aria-modal="true" aria-label="${esc(t('Search pages and actions'))}"><div class="pin">${ic('search')}<input type="text" placeholder="${esc(t('Search pages and actions'))}" aria-label="${esc(t('Search pages and actions'))}" autocomplete="off"><kbd>Esc</kbd></div><div class="pl" role="listbox"></div></div>`;
  document.body.append(sc); const inp = $('input', sc), list = $('.pl', sc); let sel = 0, shown = [];
  const draw = () => {
    const q = inp.value.trim().toLowerCase(); shown = items.filter(x => !q || x.en.toLowerCase().includes(q) || x.l.toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = shown.map((x, i) => `<div class="pi ${i === sel ? 'on' : ''}" role="option" data-i="${i}">${x.ic ? ic(x.ic) : ic('plus')}<span>${esc(x.l)}</span><small>${t(x.hint)}</small></div>`).join('') || `<div class="empty">${t('No results')}</div>`;
    const on = $('.pi.on', list); on && on.scrollIntoView({ block: 'nearest' });
  };
  const run = i => { const x = shown[i]; if (!x) return; sc.remove(); x.run(); };
  inp.addEventListener('input', () => { sel = 0; draw(); });
  inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); draw(); } else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); } else if (e.key === 'Enter') { e.preventDefault(); run(sel); } });
  sc.addEventListener('click', e => { const p = e.target.closest('.pi'); if (p) run(+p.dataset.i); else if (e.target === sc) closeS(sc); });
  draw(); inp.focus();
}
window.addEventListener('hashchange', () => { page = location.hash.slice(1) || page; render(true); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); const on = $('.side a.nv.on'); on && on.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
document.addEventListener('input', e => { if (e.target.dataset.pq) { tabs['q_' + e.target.dataset.pq] = e.target.value; filterRows(e.target.value); return; } if (e.target.id === 'wq' || e.target.id === 'hq') { tabs[e.target.id] = e.target.value; filterRows(e.target.value); return; } if (e.target.id === 'bq') { tabs.bq = e.target.value; const pos = e.target.selectionStart; render(); const el = $('#bq'); el.focus(); el.setSelectionRange(pos, pos); } });
document.addEventListener('change', e => { if (e.target.id === 'meSel') { localStorage.setItem('brookie.me.' + role, e.target.value); render(); return; } if (e.target.id === 'role') { role = e.target.value; localStorage.setItem('brookie.role', role); render(true); } });
BrookieTheme.mount($('#tc'), { dots: false });
$('#lang').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { lang = b.dataset.l; BrookieI18n.set(lang); render(true); } });
const ROLE_INFO = { admin: ['dashboard', 'Everything, for the whole society'], manager: ['workforce', 'Daily work, sales and money'], staff: ['team', 'Attendance, day labour and harvest'], farmer: ['production', 'Harvest, stock and my ID card'], kiosk: ['kiosk', 'Wall tablet for ID card attendance'] };
function setRole(r) { role = r; localStorage.setItem('brookie.role', role); render(true); }
function openRoles() {
  document.body.classList.remove('nav-open');
  const sc = document.createElement('div'); sc.className = 'scrim role-s';
  sc.innerHTML = `<div class="modal role-m" role="dialog" aria-modal="true" aria-label="${esc(t('View as'))}"><i class="grab"></i><h2>${t('View as')}</h2><div class="role-l">${Object.keys(USER).map(r => `<button type="button" data-role="${r}" class="${r === role ? 'on' : ''}" aria-pressed="${r === role}"><span class="ri">${ic(ROLE_INFO[r][0])}</span><span class="rt"><b>${t(USER[r])}</b><small>${t(ROLE_INFO[r][1])}</small></span>${r === role ? ic('check') : ''}</button>`).join('')}</div></div>`;
  document.body.append(sc); if (lang === 'bn') BrookieI18n.apply(sc);
  sc.addEventListener('click', e => { const b = e.target.closest('[data-role]'); if (b) { closeS(sc); if (b.dataset.role !== role) setRole(b.dataset.role); } else if (e.target === sc) closeS(sc); });
  const on = $('.role-l .on', sc); on && on.focus();
}
$('#roleB').addEventListener('click', openRoles);
$('#menuB').addEventListener('click', () => document.body.classList.toggle('nav-open'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const top = $$('.scrim').pop(); if (top) { top.__esc ? top.__esc() : closeS(top); } else document.body.classList.remove('nav-open'); return; }
  const typing = /^(INPUT|SELECT|TEXTAREA)$/.test((e.target.tagName || '')), mod = e.ctrlKey || e.metaKey;
  if ((mod && e.key.toLowerCase() === 'k') || (!typing && !mod && e.key === '/')) { e.preventDefault(); openPalette(); }
});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
/* Attendance by QR. Workers do not need a phone: a supervisor scans the QR code on each ID card.
   After every scan the worker's details appear, and the camera keeps scanning for the next card. */
(function () {
  var PREFIX = 'BT:', loaded = {};
  var load = function (src) { return loaded[src] || (loaded[src] = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error(src)); }; document.head.append(s); })); };
  var initials = function (n) { return String(n).split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); };
  var FLIP = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.4-2h5l1.4 2h1.6A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><path d="M15.2 11.3a3.3 3.3 0 0 0-5.9-1.1M8.8 13.7a3.3 3.3 0 0 0 5.9 1.1"/><path d="M15.4 9.2v2.2h-2.2M8.6 15.8v-2.2h2.2"/></g></svg>';
  var X = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var STAR = '<svg viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true"><g fill="#fff">' + [0, 60, 120, 180, 240, 300].map(function (a) { return '<ellipse cy="-6" rx="3" ry="6" transform="rotate(' + a + ')"/>'; }).join('') + '</g></svg>';

  /* ---------- ID cards ---------- */
  function qrSvg(text) {
    return load('qrgen.js?v=1').then(function () {
      var m = BTQR.matrix(text, 'M'), s = m.size, q = 2, p = '';
      for (var r = 0; r < s; r++) for (var c = 0; c < s; c++) if (m.get(r, c)) p += 'M' + (c + q) + ' ' + (r + q) + 'h1v1h-1z';
      return '<svg viewBox="0 0 ' + (s + q * 2) + ' ' + (s + q * 2) + '" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="#fff"/><path d="' + p + '" fill="#111"/></svg>';
    });
  }
  function card(e, qr) {
    return '<div class="idc"><div><div class="idc-b">' + STAR + 'BloomTracker</div><span class="av idc-ph">' + window.BTavatar(e) + '</span><h3>' + esc(e.name) + '</h3><div class="role">' + esc(e.role) + '</div><span class="idn">' + esc(e.id) + '</span></div><div class="idc-q">' + qr + '</div><div class="idc-f">' + esc(t('Scan the QR code to mark attendance')) + '</div></div>';
  }
  function openCards(id) {
    var list = id ? S.emps.filter(function (e) { return e.id === id; }) : S.emps;
    var ov = document.createElement('div'); ov.className = 'idov';
    ov.innerHTML = '<div class="idov-top"><h2>' + t('ID cards') + '</h2><span class="sp"></span><button class="btn btn-p btn-sm" data-pr type="button">' + t('Print') + '</button><button class="scan-x" data-x type="button" aria-label="' + t('Close') + '">' + X + '</button></div><div class="idgrid"></div>';
    document.body.append(ov);
    Promise.all(list.map(function (e) { return qrSvg(PREFIX + e.id); })).then(function (qs) {
      $('.idgrid', ov).innerHTML = list.map(function (e, i) { return card(e, qs[i]); }).join('');
      if (lang === 'bn') BrookieI18n.apply(ov);
    });
    if (lang === 'bn') BrookieI18n.apply(ov);
    var close = function () { document.body.classList.remove('printing'); ov.remove(); document.removeEventListener('keydown', esc_); };
    var esc_ = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc_);
    ov.addEventListener('click', function (e) { if (e.target.closest('[data-x]')) close(); if (e.target.closest('[data-pr]')) { document.body.classList.add('printing'); window.print(); setTimeout(function () { document.body.classList.remove('printing'); }, 400); } });
    return 0;
  }

  /* ---------- marking attendance ---------- */
  var LOCK = 60 * 60e3; /* after check-in, the card cannot check out for one hour */
  function inAt(a) { if (a.at) return a.at; var p = a.in.split(':'), d = new Date(); d.setHours(+p[0], +p[1], 0, 0); return +d; }
  function mark(e, mode) {
    var day = (S.att[TODAY] = S.att[TODAY] || {}), a = day[e.id], now = nowT();
    var wantOut = mode === 'out' || (mode === 'auto' && a && !a.out);
    if (wantOut) {
      if (!a) return { kind: 'warn', what: 'Not checked in yet' };
      if (a.out) return { kind: 'warn', what: 'Already checked out', time: a.out, a: a };
      var open = inAt(a) + LOCK;
      if (Date.now() < open) return { kind: 'warn', what: 'Too early to check out', time: a.in, a: a, lock: open };
      a.out = now; logA('Checked out ' + e.name + ' (ID card)'); return { kind: 'ok', what: 'Checked out', time: now, changed: 1, a: a, out: 1 };
    }
    if (a) return { kind: 'warn', what: a.out ? 'Already checked out' : 'Already checked in', time: a.out || a.in, a: a, lock: a.out ? 0 : inAt(a) + LOCK };
    a = day[e.id] = { in: now, out: null, at: Date.now() }; logA('Checked in ' + e.name + ' (ID card)');
    return { kind: 'ok', what: 'Checked in', time: now, changed: 1, a: a, lock: a.at + LOCK };
  }
  var mins = function (hm) { var p = String(hm).split(':'); return +p[0] * 60 + +p[1]; };
  var dur = function (m) { m = Math.max(0, Math.round(m)); return lang === 'bn' ? Math.floor(m / 60) + ' ঘণ্টা ' + (m % 60) + ' মিনিট' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' m'; };
  var left = function (ms) { var x = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60), sec = x % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(sec).padStart(2, '0'); };
  function monthStats(e) {
    var m0 = TODAY.slice(0, 7), ds = Object.keys(S.att).filter(function (d) { return d.slice(0, 7) === m0 && S.att[d][e.id]; });
    return { present: ds.length, late: ds.filter(function (d) { return isLate(S.att[d][e.id].in); }).length };
  }
  function lockChip(at) { return '<span class="sc-lock" data-lock="' + at + '">' + t('Check-out opens in') + ' <b>' + left(at - Date.now()) + '</b></span>'; }
  /* the big result card: photo, name, role, status, times and this month */
  function resultCard(kind, e, r, K) {
    if (!e) return '<div class="rc-p rc-x">!</div><div class="rc-m"><b class="rc-n">' + esc(t(r.what)) + '</b><p class="rc-s">' + esc(t('Please ask the supervisor.')) + '</p></div>';
    var a = r.a, h = new Date().getHours(), g = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening', ms = monthStats(e), c = [];
    if (a) {
      c.push('<span>' + t('In') + ' <b>' + esc(a.in) + '</b></span>');
      var lm = mins(a.in) - mins('07:00');
      c.push(isLate(a.in) ? '<span class="late">' + t('Late by') + ' <b>' + (lm >= 60 ? dur(lm) : lm + (lang === 'bn' ? ' মিনিট' : ' min')) + '</b></span>' : '<span class="good">' + t('On time') + '</span>');
      if (a.out) { c.push('<span>' + t('Out') + ' <b>' + esc(a.out) + '</b></span>'); c.push('<span>' + t('Worked') + ' <b>' + dur(mins(a.out) - mins(a.in)) + '</b></span>'); }
    }
    if (r.lock && r.lock > Date.now()) c.push(lockChip(r.lock));
    c.push('<span>' + t('This month') + ' <b>' + ms.present + ' ' + t('days') + '</b>' + (ms.late ? ' · ' + ms.late + ' ' + t('late') : '') + '</span>');
    var hi = r.out ? 'Goodbye' : r.what === 'Checked in' ? g : '';
    return '<div class="rc-p">' + window.BTavatar(e) + '<i class="rc-k">' + (kind === 'ok' ? '<svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M12 7v6M12 16.5v.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>') + '</i></div>' +
      '<div class="rc-m">' + (hi ? '<small class="rc-h">' + esc(t(hi)) + '</small>' : '') + '<b class="rc-n">' + esc(e.name) + '</b><small class="rc-r">' + esc(t(e.role)) + ' · ' + esc(e.id) + '</small>' +
      '<p class="rc-s">' + esc(t(r.what)) + (r.time ? ' · ' + esc(r.time) : '') + '</p><div class="rc-c">' + c.join('') + '</div></div>';
  }

  /* ---------- scanner ---------- */
  function openScanner(opt) {
    if ($('.scan')) return 0;
    var K = !!(opt && opt.kiosk);
    var sc = document.createElement('div'); sc.className = 'scan' + (K ? ' kiosk' : '');
    sc.innerHTML = '<div class="scan-top">' + (K ? '<div class="k-brand">' + STAR + '<b>BloomTracker</b><span>' + t('Attendance') + '</span></div><span class="sp"></span><div class="k-clock"><b></b><small></small></div><span class="sp"></span><button class="k-exit" data-hold type="button"><i></i>' + t('Hold to exit') + '</button>' : '<button class="scan-x" data-x type="button" aria-label="' + t('Close') + '">' + X + '</button><h2>' + t('Scan attendance') + '</h2><span class="sp"></span>') + '<div class="seg"' + (K ? ' hidden' : '') + '><button data-m="auto" class="on" type="button">' + t('Auto') + '</button><button data-m="in" type="button">' + t('Check in') + '</button><button data-m="out" type="button">' + t('Check out') + '</button></div><button class="scan-x scan-flip" data-flip type="button" hidden aria-label="' + t('Switch camera') + '" title="' + t('Switch camera') + '">' + FLIP + '</button></div>' +
      '<div class="scan-body"><div class="scan-l"><div class="sview"><video playsinline muted></video><div class="sframe"><i></i><i></i><i></i><i></i><u></u></div><div class="serr" hidden></div></div>' + (K ? '' : '<div class="rcard" hidden></div>') +
      '<p class="shint">' + t(K ? 'Hold your ID card up to the camera.' : 'Point the camera at a worker ID card. Scanning keeps going, so scan the next card right away.') + '</p>' +
      '<button class="slink" data-sim type="button">' + t('No camera? Try a sample scan') + '</button>' +
      '<div class="sfall" hidden><div class="sman"><input type="text" placeholder="' + esc(t('Type an ID, for example E101')) + '" autocomplete="off" autocapitalize="characters"><button class="btn btn-p btn-sm" data-go type="button">' + t('Mark') + '</button></div><p class="shint" style="margin:0">' + t('Or tap a worker to simulate a scan') + '</p><div class="chips">' +
      S.emps.map(function (e) { return '<button class="schip" data-id="' + e.id + '" type="button"><span class="sav av">' + window.BTavatar(e) + '</span>' + esc(e.name) + '</button>'; }).join('') + '</div></div></div>' +
      '<div class="scan-r">' + (K ? '<div class="rcard" hidden></div>' : '') + '<div class="scount"><b></b><span>' + t('present today') + '</span></div><div class="sfeed"><p class="sempty">' + t('Scanned cards will show here.') + '</p></div></div></div>';
    document.body.append(sc); document.documentElement.classList.add('noscroll');
    if (lang === 'bn') BrookieI18n.apply(sc);
    var $v = $('video', sc), view = $('.sview', sc), res = $('.rcard', sc), err = $('.serr', sc), feed = $('.sfeed', sc), fall = $('.sfall', sc);
    var facing = localStorage.getItem('bt-cam') === 'user' ? 'user' : 'environment', flipB = $('[data-flip]', sc);
    var mode = 'auto', stream = null, run = false, det = null, last = { c: '', at: 0 }, changed = 0, busy = false, tick = 0, hideT = 0, flashT = 0, audio = null;
    try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { }
    var counter = function () { $('.scount b', sc).textContent = Object.keys(S.att[TODAY] || {}).length + ' / ' + S.emps.length; }; counter();
    /* soft chimes: rising for check-in, falling for check-out, two gentle notes for "wait", a low tone for unknown cards */
    var beep = function (k, out) {
      try {
        if (!audio) return; if (audio.state === 'suspended') audio.resume();
        var t0 = audio.currentTime + .01, bus = audio.createGain(), comp = audio.createDynamicsCompressor(); bus.gain.value = .9; bus.connect(comp); comp.connect(audio.destination);
        var note = function (f, at, len, vol, type) {
          [[1, type || 'sine', vol], [2, 'sine', vol * .18], [3, 'sine', vol * .06]].forEach(function (h) {
            var o = audio.createOscillator(), g = audio.createGain(); o.type = h[1]; o.frequency.value = f * h[0];
            g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(h[2], t0 + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + len);
            o.connect(g); g.connect(bus); o.start(t0 + at); o.stop(t0 + at + len + .05);
          });
        };
        if (k === 'ok' && !out) { note(784, 0, .45, .16); note(988, .09, .45, .14); note(1319, .18, .7, .13); }
        else if (k === 'ok') { note(1319, 0, .4, .13); note(988, .1, .4, .14); note(784, .2, .7, .15); }
        else if (k === 'warn') { note(660, 0, .25, .12, 'triangle'); note(660, .2, .35, .12, 'triangle'); }
        else { note(196, 0, .5, .2, 'triangle'); note(185, .14, .55, .16, 'triangle'); }
      } catch (e) { }
      if (navigator.vibrate) navigator.vibrate(k === 'ok' ? 35 : k === 'warn' ? [40, 60, 40] : [90, 50, 90]);
    };
    function show(kind, e, r) {
      clearTimeout(hideT); clearTimeout(flashT);
      res.className = 'rcard ' + kind; res.hidden = false; res.innerHTML = resultCard(kind, e, r, K);
      res.classList.remove('pop'); void res.offsetWidth; res.classList.add('pop');
      view.className = 'sview ' + kind; flashT = setTimeout(function () { view.className = 'sview'; }, 700);
      hideT = setTimeout(function () { if (K) res.hidden = true; else res.classList.add('dim'); }, K ? 9000 : 8000);
      var emp = $('.sempty', feed); if (emp) emp.remove();
      if (e && r.out) $$('.sfi[data-emp="' + e.id + '"] .sc-lock', feed).forEach(function (x) { x.remove(); });
      var row = document.createElement('div'); row.className = 'sfi ' + kind; if (e) row.dataset.emp = e.id;
      row.innerHTML = '<span class="sav av">' + (e ? window.BTavatar(e) : '!') + '</span><div><b>' + esc(e ? e.name : t(r.what)) + '</b><small>' + (e ? esc(t(r.what)) + (r.a && r.what === 'Checked in' ? ' · ' + esc(t(isLate(r.a.in) ? 'Late' : 'On time')) : '') : '') + '</small>' + (r.lock && r.lock > Date.now() && r.what === 'Checked in' ? lockChip(r.lock) : '') + '</div><time>' + esc(r.time && r.what !== 'Too early to check out' ? r.time : nowT()) + '</time>';
      feed.prepend(row); while (feed.children.length > 40) feed.lastChild.remove();
      if (lang === 'bn') { BrookieI18n.apply(res); BrookieI18n.apply(row); }
      beep(kind, r.out); counter();
    }
    function handle(code, force) {
      var now = Date.now(); if (!force && code === last.c && now - last.at < 2800) { last.at = now; return; } last = { c: code, at: now };
      var id = String(code).trim(), ok = id.indexOf(PREFIX) === 0; id = ok ? id.slice(PREFIX.length) : id;
      var e = S.emps.find(function (x) { return x.id.toLowerCase() === id.toLowerCase(); });
      if (!e) { show('bad', null, { what: ok ? 'Unknown ID' : 'Not a BloomTracker ID card' }); return; }
      var r = mark(e, mode); if (r.changed) changed = 1;
      show(r.kind, e, r);
    }
    function showErr(msg) { err.hidden = false; err.innerHTML = '<b>' + esc(t(msg)) + '</b>'; fall.hidden = false; $('.slink', sc).hidden = true; }
    function readFrame() {
      if (det) return det.detect($v).then(function (r) { return r[0] && r[0].rawValue; });
      var w = $v.videoWidth; if (!w || !window.jsQR) return Promise.resolve(null);
      var cv = readFrame.cv || (readFrame.cv = document.createElement('canvas')), k = Math.min(1, 640 / w); cv.width = Math.round(w * k); cv.height = Math.round($v.videoHeight * k);
      var cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage($v, 0, 0, cv.width, cv.height); var d = cx.getImageData(0, 0, cv.width, cv.height), q = jsQR(d.data, d.width, d.height, { inversionAttempts: 'dontInvert' });
      return Promise.resolve(q && q.data);
    }
    function loop() { if (!run) return; requestAnimationFrame(function (ts) { if (!run) return; if (ts - tick > 110 && !busy && $v.readyState >= 2) { tick = ts; busy = true; readFrame().then(function (c) { if (c) handle(c); }).catch(function () { }).then(function () { busy = false; }); } loop(); }); }
    function start() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { showErr(window.isSecureContext ? 'No camera found on this device.' : 'The camera needs a secure (https) page.'); return; }
      cam().then(function () {
        var ready = Promise.resolve();
        if ('BarcodeDetector' in window) ready = BarcodeDetector.getSupportedFormats().then(function (f) { if (f.indexOf('qr_code') > -1) det = new BarcodeDetector({ formats: ['qr_code'] }); }).catch(function () { });
        return ready.then(function () { return det || load('jsqr.js?v=1'); });
      }).then(function () { if (stream) { run = true; loop(); } }).catch(function (e) { showErr(e && e.name === 'NotAllowedError' ? 'Camera permission is blocked. Allow the camera in your browser settings, or use a sample scan.' : 'No camera found on this device.'); });
    }
    function cam() {
      if (stream) stream.getTracks().forEach(function (x) { x.stop(); }); stream = null;
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).then(function (s) {
        stream = s; $v.srcObject = s; $v.play().catch(function () { });
        var st = s.getVideoTracks()[0], fm = st && st.getSettings ? st.getSettings().facingMode : '';
        $v.classList.toggle('mirror', (fm || facing) === 'user');
        navigator.mediaDevices.enumerateDevices().then(function (d) { flipB.hidden = d.filter(function (x) { return x.kind === 'videoinput'; }).length < 2; }).catch(function () { });
      });
    }
    function flip() {
      if (flipB.disabled) return; flipB.disabled = true;
      facing = facing === 'user' ? 'environment' : 'user'; try { localStorage.setItem('bt-cam', facing); } catch (e) { }
      flipB.classList.remove('spin'); void flipB.offsetWidth; flipB.classList.add('spin');
      cam().catch(function () { facing = facing === 'user' ? 'environment' : 'user'; return cam(); }).catch(function () { }).then(function () { flipB.disabled = false; });
    }
    var cd = setInterval(function () { $$('[data-lock]', sc).forEach(function (el) { var ms = +el.dataset.lock - Date.now(); if (ms <= 0) { el.className = 'sc-lock open'; el.innerHTML = t('Can check out now'); el.removeAttribute('data-lock'); } else $('b', el).textContent = left(ms); }); }, 1000);
    var clk = 0;
    if (K) { var tickC = function () { var d = new Date(); $('.k-clock b', sc).textContent = d.toLocaleTimeString(lang === 'bn' ? 'bn-BD' : 'en-GB', { hour: '2-digit', minute: '2-digit' }); $('.k-clock small', sc).textContent = d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }; tickC(); clk = setInterval(tickC, 10000);
      var hb = $('[data-hold]', sc), ht = 0, hs = function (e) { e.preventDefault(); hb.classList.add('on'); ht = setTimeout(function () { role = 'manager'; localStorage.setItem('brookie.role', role); changed = 1; close(); }, 1500); }, he = function () { hb.classList.remove('on'); clearTimeout(ht); };
      hb.addEventListener('pointerdown', hs); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { hb.addEventListener(n, he); }); }
    function close() { clearInterval(clk); clearInterval(cd); run = false; clearTimeout(hideT); clearTimeout(flashT); if (stream) stream.getTracks().forEach(function (x) { x.stop(); }); try { audio && audio.close(); } catch (e) { } sc.remove(); document.documentElement.classList.remove('noscroll'); document.removeEventListener('keydown', onKey); if (changed) render(); }
    function onKey(e) { if (e.key === 'Escape' && !K) close(); }
    document.addEventListener('keydown', onKey);
    sc.addEventListener('click', function (e) {
      var b;
      if (e.target.closest('[data-x]')) close();
      else if (e.target.closest('[data-flip]')) flip();
      else if ((b = e.target.closest('[data-m]'))) { mode = b.dataset.m; $$('.seg button', sc).forEach(function (x) { x.classList.toggle('on', x === b); }); }
      else if (e.target.closest('[data-sim]')) { fall.hidden = !fall.hidden; }
      else if ((b = e.target.closest('.schip'))) handle(PREFIX + b.dataset.id, true);
      else if (e.target.closest('[data-go]')) { var i = $('input', sc); if (i.value.trim()) { handle(PREFIX + i.value.trim(), true); i.value = ''; } }
    });
    $('input', sc).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('[data-go]', sc).click(); } });
    start();
    return 0;
  }
  ACT.scan = function () { return openScanner(); };
  window.BTkiosk = function () { if (!$('.scan')) openScanner({ kiosk: 1 }); };
  window.BTfillQR = function (root) { $$('[data-qr]', root).forEach(function (el) { qrSvg(el.dataset.qr).then(function (svg) { el.innerHTML = svg; }); }); }; ACT.idcards = function () { return openCards(); }; ACT.idcard = function (id) { return openCards(id); };
})();

/* ---------- small API for the AI module (ai.js) ---------- */
const okDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && d <= TODAY ? d : TODAY;
window.BT = {
  get S() { return S; }, get role() { return role; }, get lang() { return lang; }, get page() { return page; },
  TODAY, USER, addD, F, B, stock, oDue, oTotal, oPaid, live, money, tk, fmt, esc, t, toast, render, save, logA, isLate, ic, dshort,
  go(p) { if (allowed().some(x => x[0] === p)) location.hash = p; },
  can(p) { return allowed().some(x => x[0] === p); },
  prefill(name, pre, id) { form.pre = pre; doAct(name, id); },
  /* add one record straight from an AI-read paper register. Returns '' or a reason it was skipped. */
  add(type, x) {
    const n = v => Number(v) || 0, snap = JSON.stringify(S);
    if (type === 'harvest') {
      const f = S.flowers.find(f => f.id === x.flower || f.name.toLowerCase() === String(x.flower || '').toLowerCase() || f.bn === x.flower); if (!f) return 'unknown flower';
      if (!(n(x.qty) > 0)) return 'no quantity'; if (n(x.damaged) > n(x.qty)) return 'damaged more than harvested';
      S.prod.push({ id: 'P' + Date.now() + Math.random().toString(36).slice(2, 5), date: okDate(x.date), farm: S.farms.includes(x.farm) ? x.farm : S.farms[0], flower: f.id, qty: n(x.qty), grade: ['A', 'B', 'C'].includes(x.grade) ? x.grade : 'A', damaged: n(x.damaged), plan: Math.round(f.base / 3) });
      logA(`Recorded harvest from paper: ${fmt(x.qty)} ${f.name}`);
    } else if (type === 'expense') {
      if (!(n(x.amount) > 0)) return 'no amount';
      const cats = ['Seeds / bulbs', 'Fertilizer', 'Pesticide', 'Utilities', 'Labour', 'Packaging', 'Transport', 'Equipment', 'Other'];
      S.expenses.push({ id: 'X' + Date.now() + Math.random().toString(36).slice(2, 5), date: okDate(x.date), cat: cats.includes(x.cat) ? x.cat : 'Other', desc: String(x.desc || x.cat || 'Expense').slice(0, 80), amount: n(x.amount), farm: S.farms[0] });
      logA(`Expense from paper ${tk(n(x.amount))}: ${x.desc || x.cat}`);
    } else if (type === 'labour') {
      if (!String(x.name || '').trim()) return 'no name';
      S.labour.push({ id: 'L' + Date.now() + Math.random().toString(36).slice(2, 5), name: String(x.name).slice(0, 40), date: okDate(x.date), task: x.task || 'Harvesting', days: n(x.days) > 0 ? n(x.days) : 1, rate: n(x.rate) > 0 ? n(x.rate) : 550, paid: false });
      logA(`Added day labourer from paper: ${x.name}`);
    } else if (type === 'attendance') {
      const e = S.emps.find(e => e.id === x.emp || e.name.toLowerCase() === String(x.emp || x.name || '').toLowerCase()); if (!e) return 'unknown worker';
      const tm = v => /^\d{1,2}:\d{2}$/.test(v || '') ? v.padStart(5, '0') : null; if (!tm(x.in)) return 'no check-in time';
      const d = okDate(x.date); (S.att[d] = S.att[d] || {})[e.id] = { in: tm(x.in), out: tm(x.out) };
      logA(`Attendance from paper: ${e.name} ${x.in}${x.out ? '-' + x.out : ''}`);
    } else return 'unknown type';
    save(); return '';
  },
  undoTo(snap, msg) { toast(msg, snap); }
};

render(true);
})();
