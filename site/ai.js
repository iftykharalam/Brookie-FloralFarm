/* BloomTracker AI (Gemini, through the server's ai-api proxy: the key never reaches the browser).
   Saves quota: nothing runs on its own, answers are cached, and only a compact, role-filtered summary of the farm data is sent. */
(function () {
  'use strict';
  if (!window.BT) return;
  var A = window.BT, API = /\.github\.io$/.test(location.hostname) ? 'https://brooker.craftik.bd/ai-api/' : 'ai-api/', // backup copy on GitHub Pages uses the main AI server
    USE = null, busy = false;
  /* a random id per browser, so each visitor's usage is counted on its own (cleared with site data) */
  var VID = (function () { var k = 'bt.ai.visitor', v = null; try { v = localStorage.getItem(k); if (!v) { v = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)); localStorage.setItem(k, v); } } catch (e) { v = 'anon'; } return v; })();
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var t = function (k) { return A.t(k); }, esc = A.esc;
  var LS = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };

  /* ---------- server ---------- */
  /* Bangla answers: names in Bangla, case endings joined, common misspellings fixed. Record fields (actions, rows) stay as given. */
  var FIXES = [[/নূন্যতম/g, 'ন্যূনতম'], [/ছিলো/g, 'ছিল'], [/হলো না/g, 'হয়নি'], [/মেয়াদ উত্তীর্ণ/g, 'মেয়াদোত্তীর্ণ'], [/বকেয়া/g, 'বাকি'], [/কোেকে/g, 'কোথা থেকে'], [/[ऀ-ॿ਀-෿]/g, '']];
  function gen(x) { return /[ঀ-৿]$/.test(x) ? x + (/[া-ৌঅ-ঔ]$/.test(x) ? 'র' : 'ের') : x + '-এর'; }
  function tidyText(x) {
    if (A.lang !== 'bn' || typeof x !== 'string') return x;
    var names = [];
    (A.S.buyers || []).forEach(function (b) { names.push(b.name); }); (A.S.emps || []).forEach(function (e) { names.push(e.name); });
    names.sort(function (a, b) { return b.length - a.length; }).forEach(function (n) { var bn = t(n); if (bn && bn !== n) x = x.split(n).join(bn); });
    x = x.replace(/([ঀ-৿]+)(?:\s+|-)এর(?=[\s,।?!:;)]|$)/g, function (_, w) { return gen(w); });
    FIXES.forEach(function (f) { x = x.replace(f[0], f[1]); });
    return x;
  }
  function bnTidy(o, k) {
    if (A.lang !== 'bn' || k === 'actions' || k === 'rows') return o;
    if (typeof o === 'string') return tidyText(o);
    if (Array.isArray(o)) return o.map(function (v) { return bnTidy(v, k); });
    if (o && typeof o === 'object') { var r = {}; for (var key in o) r[key] = bnTidy(o[key], key); return r; }
    return o;
  }
  function post(path, body) {
    body.lang = A.lang; body.role = A.role;
    return fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-visitor': VID }, body: JSON.stringify(body) })
      .catch(function () { throw new Error(navigator.onLine ? 'AI is not available right now.' : 'You are offline. AI needs the internet.'); })
      .then(function (r) {
        return r.json().catch(function () { return { error: 'AI is not available right now.' }; }).then(function (j) {
          if (j.usage) { USE = j.usage; paintLeft(); }
          if (!r.ok || j.error) throw new Error(j.error || 'AI is not available right now.');
          return bnTidy(JSON.parse(JSON.stringify(j.data).replace(/[০-৯]/g, function (c) { return c.charCodeAt(0) - 2534; })));
        });
      });
  }
  function status() { fetch(API + 'status', { headers: { 'x-visitor': VID } }).then(function (r) { return r.json(); }).then(function (j) { if (j.usage) { USE = j.usage; paintLeft(); } }).catch(function () { }); }
  function paintLeft() { $$('[data-ai-left]').forEach(function (el) { el.textContent = !USE ? '' : A.lang === 'bn' ? 'আপনার AI ব্যবহার: আজ ' + USE.today + ' বার · মোট ' + USE.total + ' বার' : t('Your AI use') + ': ' + USE.today + ' ' + t('today') + ' · ' + USE.total + ' ' + t('total'); }); }

  /* ---------- compact farm summary for the model (only what this role may see) ---------- */
  function ctx() {
    var S = A.S, D = A.TODAY, st = A.stock(), money = A.money(), role = A.role, sum = function (a, f) { return a.reduce(function (s, x) { return s + f(x); }, 0); };
    var days = function (n) { var a = []; for (var i = n - 1; i >= 0; i--) a.push(A.addD(D, -i)); return a; }, d14 = days(14), from30 = A.addD(D, -29), from60 = A.addD(D, -59);
    var r1 = function (x) { return Math.round(x * 10) / 10; };
    var c = { today: D, weekday: new Date(D + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'long' }), userRole: A.USER[role], lateAfter: '07:15',
      flowers: S.flowers.map(function (f) { return { id: f.id, name: f.name, bn: f.bn, unit: f.unit, listPrice: f.price }; }), farms: S.farms };
    c.stock = {}; Object.keys(st).forEach(function (k) { var x = st[k]; c.stock[k] = { available: x.avail, harvested: x.harv, wasted: x.waste, sold: x.sold, reservedForOrders: x.res, goodByGrade: x.g }; });
    c.harvestLast14Days = { days: d14.map(A.dshort) }; S.flowers.forEach(function (f) { c.harvestLast14Days[f.id] = d14.map(function (d) { return sum(S.prod.filter(function (p) { return p.date === d && p.flower === f.id; }), function (p) { return p.qty; }); }); });
    c.todayPlanVsActual = S.flowers.map(function (f) { var p = S.prod.filter(function (x) { return x.date === D && x.flower === f.id; }); return { flower: f.id, actual: sum(p, function (x) { return x.qty; }), plan: Math.round(f.base * 1.05) }; });
    c.wasteLast30Days = S.flowers.map(function (f) { var p = S.prod.filter(function (x) { return x.date >= from30 && x.flower === f.id; }), h = sum(p, function (x) { return x.qty; }), w = sum(p, function (x) { return x.damaged; }) + sum((S.adj || []).filter(function (a) { return a.flower === f.id && a.type === 'Wastage' && a.date >= from30; }), function (a) { return a.qty; }); return { flower: f.id, harvested: h, wasted: w, wastePct: h ? r1(w / h * 100) : 0 }; });
    c.supplies = S.supplies.map(function (s) { return { name: s.name, qty: s.qty, min: s.min, unit: s.unit, low: s.qty < s.min }; });
    c.cropPlan = (S.plan || []).map(function (p) { return { flower: p.flower, farm: p.farm, sow: p.sow, harvest: p.harvest, note: p.note }; });
    if (role !== 'farmer') {
      var day = S.att[D] || {};
      c.workersToday = S.emps.map(function (e) { var a = day[e.id]; return { id: e.id, name: e.name, role: e.role, in: a ? a.in : null, out: a ? a.out : null, late: a ? A.isLate(a.in) : false }; });
      var ad = Object.keys(S.att).filter(function (d) { return d >= from30; }), full = sum(ad, function (d) { return Object.values(S.att[d]).filter(function (a) { return a.in && a.out; }).length; });
      c.attendance30 = { workdays: ad.length, completePairs: full, expected: ad.length * S.emps.length, lateArrivals: sum(ad, function (d) { return Object.values(S.att[d]).filter(function (a) { return A.isLate(a.in); }).length; }) };
      c.dayLabourLast14 = S.labour.filter(function (l) { return l.date >= d14[0]; }).map(function (l) { return { name: l.name, date: l.date, task: l.task, days: l.days, rate: l.rate, paid: l.paid }; });
    }
    if (money) {
      var O = S.orders.filter(A.live);
      c.buyers = S.buyers.map(function (b) { return { id: b.id, name: b.name, city: b.city, phone: b.phone }; });
      c.openOrders = S.orders.filter(function (o) { return o.status === 'Pending' || o.status === 'Dispatched'; }).map(function (o) { return { id: o.id, buyer: o.buyer, flower: o.flower, qty: o.qty, price: o.price, status: o.status, deliverBy: o.reqDate }; });
      c.dues = S.orders.filter(function (o) { return A.oDue(o) > 0; }).sort(function (a, b) { return A.oDue(b) - A.oDue(a); }).slice(0, 15).map(function (o) { return { order: o.id, buyer: o.buyer, buyerName: A.B(o.buyer).name, due: A.oDue(o), dueDate: o.due, overdueDays: o.due && o.due < D ? Math.round((new Date(D) - new Date(o.due)) / 864e5) : 0 }; });
      c.salesLast14Days = d14.map(function (d) { return sum(O.filter(function (o) { return o.date === d; }), A.oTotal); });
      c.salesByFlower30 = S.flowers.map(function (f) { var o = O.filter(function (x) { return x.flower === f.id && x.date >= from30; }), q = sum(o, function (x) { return x.qty; }); return { flower: f.id, qty: q, revenue: sum(o, A.oTotal), avgPrice: q ? r1(sum(o, function (x) { return x.qty * x.price; }) / q) : null }; });
      c.priceByWeek = {}; S.flowers.forEach(function (f) { c.priceByWeek[f.id] = [7, 6, 5, 4, 3, 2, 1, 0].map(function (w) { var a = A.addD(D, -7 * w - 6), b = A.addD(D, -7 * w), o = O.filter(function (x) { return x.flower === f.id && x.date >= a && x.date <= b; }), q = sum(o, function (x) { return x.qty; }); return q ? r1(sum(o, function (x) { return x.qty * x.price; }) / q) : null; }); });
      c.salesByCity30 = {}; O.filter(function (o) { return o.date >= from30; }).forEach(function (o) { var k = A.B(o.buyer).city; c.salesByCity30[k] = (c.salesByCity30[k] || 0) + A.oTotal(o); });
      var m0 = D.slice(0, 7) + '-01', ex = S.expenses.filter(function (e) { return e.date >= m0; }), byCat = {};
      ex.forEach(function (e) { byCat[e.cat] = (byCat[e.cat] || 0) + e.amount; });
      var lab = S.labour.filter(function (l) { return l.date >= m0; }), tr = O.filter(function (o) { return o.date >= m0 && o.status !== 'Pending'; });
      var rev = sum(O.filter(function (o) { return o.date >= m0; }), A.oTotal), cost = sum(ex, function (e) { return e.amount; }) + sum(lab, function (l) { return l.days * l.rate; }) + sum(tr, function (o) { return o.tcost + o.loadcost; });
      c.thisMonth = { sales: rev, expensesByCategory: byCat, dayLabour: sum(lab, function (l) { return l.days * l.rate; }), transport: sum(tr, function (o) { return o.tcost + o.loadcost; }), operatingResultEstimate: rev - cost };
      c.sales30vsPrev30 = { last30: sum(O.filter(function (o) { return o.date >= from30; }), A.oTotal), previous30: sum(O.filter(function (o) { return o.date >= from60 && o.date < from30; }), A.oTotal) };
      c.unpaidDayLabour = sum(S.labour.filter(function (l) { return !l.paid; }), function (l) { return l.days * l.rate; });
      c.recordsKept = { firstOrder: (O.map(function (o) { return o.date; }).sort()[0]) || null, orders: O.length, payments: S.pays.length, expenses: S.expenses.length, harvestEntries: S.prod.length, attendanceDays: Object.keys(S.att).length, employees: S.emps.length };
    }
    return c;
  }

  /* ---------- text formatting ---------- */
  function rich(s) {
    var lines = esc(String(s || '')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split(/\n+/), out = '', inl = false;
    lines.forEach(function (l) { var hd = l.match(/^\s*#{1,3}\s+(.*)/); if (hd) { if (inl) { out += '</ul>'; inl = false; } out += '<h4>' + hd[1] + '</h4>'; return; } var m = l.match(/^\s*[-•*]\s+(.*)/); if (m) { if (!inl) { out += '<ul>'; inl = true; } out += '<li>' + m[1] + '</li>'; } else { if (inl) { out += '</ul>'; inl = false; } if (l.trim()) out += '<p>' + l + '</p>'; } });
    return out + (inl ? '</ul>' : '');
  }
  var AIIC = function () { return A.ic('ai'); };

  /* ---------- actions the assistant suggests (always confirmed by the user) ---------- */
  var ACTS = {
    harvest: { page: 'production', act: 'addprod', f: function (a) { return { flower: a.flower, farm: a.farm, qty: a.qty, damaged: a.damaged, grade: a.grade }; } },
    expense: { page: 'expenses', act: 'addexp', f: function (a) { return { cat: a.cat, desc: a.desc, amount: a.amount, farm: a.farm }; } },
    labour: { page: 'workforce', act: 'addlab', f: function (a) { return { name: a.name, task: a.task, days: a.days, rate: a.rate }; } },
    order: { page: 'orders', act: 'addorder', f: function (a) { return { buyer: a.buyer, flower: a.flower, qty: a.qty, price: a.price }; } },
    payment: { page: 'payments', act: 'pay', f: function (a) { return { amount: a.amount, method: a.method }; } }
  };
  function actDetail(a) {
    var S = A.S, f = a.flower && A.F(a.flower).name, bits = [];
    if (a.type === 'harvest') bits = [f, a.qty && A.fmt(a.qty), a.grade && 'Grade ' + a.grade, a.farm];
    else if (a.type === 'expense') bits = [a.cat, a.desc, a.amount && A.tk(a.amount)];
    else if (a.type === 'labour') bits = [a.name, a.task, a.days && a.days + ' day', a.rate && A.tk(a.rate)];
    else if (a.type === 'order') bits = [a.buyer && A.B(a.buyer).name, f, a.qty && A.fmt(a.qty), a.price && A.tk(a.price)];
    else if (a.type === 'payment') bits = [a.order, a.amount && A.tk(a.amount), a.method];
    else if (a.type === 'checkin' || a.type === 'checkout') { var e = S.emps.find(function (x) { return x.id === a.emp || x.name === a.emp; }); bits = [e ? e.name : a.emp]; }
    return bits.filter(Boolean).map(esc).join(' · ');
  }
  function actAllowed(a) {
    if (a.type === 'go') return A.can(a.page);
    if (a.type === 'checkin' || a.type === 'checkout') return A.can('workforce');
    var d = ACTS[a.type]; return !!(d && A.can(d.page));
  }
  function runAct(a) {
    var S = A.S;
    if (a.type === 'go') { A.go(a.page); if (innerWidth < 820) closePanel(); return; }
    if (a.type === 'checkin' || a.type === 'checkout') {
      var e = S.emps.find(function (x) { return x.id === a.emp || x.name.toLowerCase() === String(a.emp || '').toLowerCase(); }); if (!e) { A.toast('Worker not found'); return; }
      var at = (S.att[A.TODAY] || {})[e.id];
      if (a.type === 'checkin' && at) { A.toast('Already checked in'); return; }
      if (a.type === 'checkout' && (!at || at.out)) { A.toast(at ? 'Already checked out' : 'Not checked in yet'); return; }
      var snap = JSON.stringify(S);
      if (a.type === 'checkin') { (S.att[A.TODAY] = S.att[A.TODAY] || {})[e.id] = { in: new Date().toTimeString().slice(0, 5), out: null }; A.logA('Checked in ' + e.name + ' (AI assistant)'); }
      else { at.out = new Date().toTimeString().slice(0, 5); A.logA('Checked out ' + e.name + ' (AI assistant)'); }
      A.save(); A.render(); A.undoTo(snap, a.type === 'checkin' ? 'Checked in' : 'Checked out'); return;
    }
    var d = ACTS[a.type]; if (!d) return;
    if (a.type === 'payment') { var o = S.orders.find(function (x) { return x.id === a.order; }); if (!o) { A.toast('Order not found'); return; } }
    A.prefill(d.act, d.f(a), a.order);
  }

  /* ---------- the assistant panel ---------- */
  var P = null, H = (function () { try { return JSON.parse(sessionStorage.getItem('bt.ai.chat')) || []; } catch (e) { return []; } })();
  var saveH = function () { try { sessionStorage.setItem('bt.ai.chat', JSON.stringify(H.slice(-30))); } catch (e) { } };
  /* "Suggested for you": built on the device from the records, so they cost no AI uses */
  function chips() {
    var c = ctx(), q = [], r = A.role;
    var w = (c.wasteLast30Days || []).slice().sort(function (a, b) { return b.wastePct - a.wastePct; })[0];
    var bn = A.lang === 'bn';
    if (w && w.wastePct > 8) q.push({ ic: 'leaf', q: bn ? 'এই মাসে ' + t(A.F(w.flower).name) + ' ফুলে ' + w.wastePct + '% নষ্ট কেন, কীভাবে কমাব?' : 'Why is ' + A.F(w.flower).name.toLowerCase() + ' waste ' + w.wastePct + '% this month, and how can we cut it?' });
    var late = (c.workersToday || []).filter(function (x) { return x.late; });
    if (late.length) q.push({ ic: 'team', q: 'Who came late today, and is it a pattern?' });
    var du = (c.dues || []).filter(function (d) { return d.overdueDays > 0; })[0];
    if (du) q.push({ ic: 'cash', q: bn ? (function (x) { return /[\u0980-\u09FF]$/.test(x) ? x + (/[\u09BE-\u09CC\u0985-\u0994]$/.test(x) ? 'র' : 'ের') : x + '-এর'; })(t(du.buyerName)) + ' কাছে বাকি ' + A.tk(du.due) + ' কীভাবে আদায় করব?' : 'How should I follow up with ' + du.buyerName + ' about ' + A.tk(du.due) + '?' });
    var low = (c.supplies || []).filter(function (x) { return x.low; });
    if (low.length) q.push({ ic: 'inventory', q: 'Which supplies are low and how much should I order?' });
    if (r === 'farmer') q.push({ ic: 'production', q: 'Record 300 roses, grade A, at Savar Farm A' });
    if (r === 'staff') q.push({ ic: 'workforce', q: 'Add Hasan Ali for harvesting today at ৳550' });
    if (A.money()) q.push({ ic: 'trend', q: 'Which flower is most profitable this month?' }, { ic: 'decent', q: 'Is this farm ready to ask a bank for a loan?' });
    q.push({ ic: 'dashboard', q: 'What should I do first today?' });
    return q.slice(0, 5);
  }
  /* "AI snapshot": 4 stat cards picked by the AI, made once a day per role and saved on the device */
  var SNAP = function () { return 'bt.ai.cards.' + A.TODAY + '.' + A.lang + '.' + A.role; }, snapBusy = false;
  var forget = function (k) { try { localStorage.setItem(k, 'null'); } catch (e) { } };
  function snapHtml() {
    var d = LS.get(SNAP());
    if (!d && LS.get(SNAP() + '.err')) return '<div class="aip-err-row"><p class="aip-err">' + esc(t('AI is busy right now. Try again.')) + '</p><button type="button" class="aip-mini" data-snap-redo>' + esc(t('Retry')) + '</button></div>';
    if (!d) return '<div class="snap-g">' + [0, 1, 2, 3].map(function () { return '<div class="snap sk"><i></i><i></i><i></i></div>'; }).join('') + '</div>';
    return '<div class="snap-g">' + (d.cards || []).slice(0, 4).map(function (c) { return '<button type="button" class="snap ' + esc(c.tone || '') + '" data-q="' + esc(c.ask || c.title) + '"><small>' + esc(c.title) + '</small><b>' + esc(c.value) + '</b><span>' + esc(c.detail) + '</span><em>' + A.ic('chat') + esc(t('Ask')) + '</em></button>'; }).join('') + '</div>';
  }
  function loadSnap(force) {
    if (snapBusy || (!force && LS.get(SNAP()))) return; snapBusy = true;
    post('cards', { ctx: ctx() }).then(function (d) { LS.set(SNAP(), d); }, function (e) { LS.set(SNAP() + '.err', e.message); })
      .then(function () { snapBusy = false; if (P && !H.length) draw(); $$('.snap-wrap').forEach(function (el) { el.innerHTML = snapHtml(); if (A.lang === 'bn') BrookieI18n.apply(el); }); });
  }
  function openPanel() {
    /* on touch phones, focusing the box while the panel is still sliding in makes iOS pan/zoom the page: wait for the user to tap */
    /* AI is a tab: the panel lives inside the page, never as an overlay */
    if (location.hash !== '#ai') { location.hash = 'ai'; return; }
    var host = $('#page'), touch = window.matchMedia && matchMedia('(pointer:coarse)').matches;
    if (P) { host.append(P); P.classList.add('on'); if (!touch) $('textarea', P).focus(); return; }
    P = document.createElement('section'); P.className = 'aip aip-page on'; P.setAttribute('aria-label', t('Ask BloomTracker'));
    var mic = window.SpeechRecognition || window.webkitSpeechRecognition;
    P.innerHTML = '<div class="aip-h"><span class="aip-ic">' + AIIC() + '</span><div><b>' + t('Ask BloomTracker') + '</b><small><i class="live"></i>Gemini · <span data-ai-left></span></small></div><span class="sp"></span><button class="tbtn" data-ai-new type="button" title="' + esc(t('New chat')) + '" aria-label="' + esc(t('New chat')) + '">' + A.ic('plus') + '</button><button class="tbtn" data-ai-x type="button" aria-label="' + esc(t('Close')) + '"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>' +
      '<div class="aip-b" aria-live="polite"></div>' +
      '<form class="aip-f"><button class="tbtn" type="button" data-ai-cam title="' + esc(t('Read a paper register')) + '" aria-label="' + esc(t('Read a paper register')) + '">' + A.ic('camera') + '</button>' +
      (mic ? '<button class="tbtn" type="button" data-ai-mic title="' + esc(t('Speak')) + '" aria-label="' + esc(t('Speak')) + '">' + A.ic('mic') + '</button>' : '') +
      '<textarea rows="1" placeholder="' + esc(t('Ask anything')) + '"></textarea><button class="aip-send" type="submit" aria-label="' + esc(t('Send')) + '">' + A.ic('send') + '</button>' +
      '<input type="file" accept="image/*" capture="environment" hidden></form>' +
      '<p class="aip-n">' + t('AI can make mistakes. Check before you save.') + ' <span data-ai-left></span></p>';
    host.append(P);
    draw(); paintLeft(); status();
    var ta = $('textarea', P);
    ta.addEventListener('input', function () { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 140) + 'px'; });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
    $('form', P).addEventListener('submit', function (e) { e.preventDefault(); send(); });
    P.addEventListener('click', function (e) {
      var b;
      if (e.target.closest('[data-ai-x]')) closePanel();
      else if (e.target.closest('[data-ai-new]')) { H = []; saveH(); draw(); }
      else if (e.target.closest('[data-snap-redo]')) { forget(SNAP() + '.err'); forget(SNAP()); draw(); loadSnap(true); }
      else if ((b = e.target.closest('[data-copy]'))) { var mm = H[+b.dataset.copy]; if (mm && navigator.clipboard) navigator.clipboard.writeText(mm.t).then(function () { A.toast('Copied'); }); }
      else if ((b = e.target.closest('[data-q]'))) { ta.value = b.dataset.q; send(); }
      else if ((b = e.target.closest('[data-run]'))) { var m = H[+b.dataset.m], a = m && m.actions && m.actions[+b.dataset.run]; if (a) runAct(a); }
      else if (e.target.closest('[data-ai-cam]')) $('input[type=file]', P).click();
      else if (e.target.closest('[data-ai-mic]')) listen(e.target.closest('[data-ai-mic]'));
      else if ((b = e.target.closest('[data-add]'))) addRows(+b.dataset.add);
      else if ((b = e.target.closest('[data-edit]'))) editRow(+b.dataset.m, +b.dataset.edit);
    });
    $('input[type=file]', P).addEventListener('change', function (e) { var f = e.target.files[0]; e.target.value = ''; if (f) paper(f); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && P && P.classList.contains('on') && !$('.scrim')) closePanel(); });
    if (A.lang === 'bn') BrookieI18n.apply(P);
    if (!touch) ta.focus();
  }
  function closePanel() { if (P) P.classList.remove('on'); }
  function draw() {
    var b = $('.aip-b', P);
    if (!H.length) {
      var h = new Date().getHours(), g = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening', err = LS.get(SNAP() + '.err');
      b.innerHTML = '<div class="aip-e"><small class="aip-hi">' + t(g) + ', ' + esc(t(A.USER[A.role])) + '</small><h3>' + t('How can I help with the farm today?') + '</h3>' +
        '<div class="aip-q">' + chips().slice(0, 3).map(function (c) { return '<button type="button" data-q="' + esc(c.q) + '"><span>' + esc(t(c.q)) + '</span></button>'; }).join('') + '</div></div>';
    } else b.innerHTML = '<div class="aip-top"><button type="button" data-ai-new>' + t('New chat') + '</button></div>' + H.map(msgHtml).join('');
    if (A.lang === 'bn') BrookieI18n.apply(b);
    b.scrollTop = H.length ? b.scrollHeight : 0;
  }
  function msgHtml(m, i) {
    if (m.r === 'user') return '<div class="msg u">' + (m.img ? '<img src="' + m.img + '" alt="">' : '') + (m.t ? '<p>' + esc(m.t) + '</p>' : '') + '</div>';
    var tag = '<span class="msg-ai">' + AIIC() + '</span>';
    if (m.r === 'wait') return '<div class="mrow">' + tag + '<div class="msg a wait"><span class="dots"><i></i><i></i><i></i></span><small>' + esc(t(m.t || 'Thinking')) + '</small></div></div>';
    if (m.r === 'err') return '<div class="mrow">' + tag + '<div class="msg a err"><p>' + esc(t(m.t)) + '</p></div></div>';
    var h = '<div class="mrow">' + tag + '<div class="msg a">' + rich(m.t);
    (m.actions || []).forEach(function (a, k) {
      if (!actAllowed(a)) return;
      h += '<div class="aact"><div><b>' + esc(a.label || a.type) + '</b><small>' + actDetail(a) + '</small></div><button class="btn btn-p btn-sm" type="button" data-m="' + i + '" data-run="' + k + '">' + t(a.type === 'go' ? 'Open' : a.type === 'checkin' ? 'Check in' : a.type === 'checkout' ? 'Check out' : 'Review and save') + '</button></div>';
    });
    if (m.rows) {
      h += '<div class="prow">' + m.rows.map(function (x, k) {
        var d = x.type === 'harvest' ? [x.flower && A.F(x.flower).name, x.qty, x.grade && 'Grade ' + x.grade, x.farm] : x.type === 'expense' ? [x.cat, x.desc, x.amount && A.tk(x.amount)] : x.type === 'labour' ? [x.name, x.task, x.days && x.days + ' day', x.rate && A.tk(x.rate)] : [x.emp || x.name, x.in, x.out];
        return '<label class="pr ' + (x.done ? 'done' : '') + '"><input type="checkbox" data-pk="' + k + '" ' + (x.done ? 'disabled' : 'checked') + '><span class="pt">' + esc(t(x.type)) + '</span><span class="pd">' + d.filter(function (v) { return v != null && v !== ''; }).map(esc).join(' · ') + (x.date ? ' · ' + esc(x.date) : '') + (x.note ? '<em>' + esc(x.note) + '</em>' : '') + (x.skip ? '<em class="bad">' + esc(t('Skipped')) + ': ' + esc(t(x.skip)) + '</em>' : '') + '</span>' + (x.type !== 'attendance' && !x.done ? '<button type="button" class="pe" data-m="' + i + '" data-edit="' + k + '">' + t('Edit') + '</button>' : '') + '</label>';
      }).join('') + '</div>' + (m.rows.some(function (x) { return !x.done; }) ? '<button class="btn btn-p btn-sm" type="button" data-add="' + i + '">' + t('Add selected records') + '</button>' : '');
    }
    h += '<div class="msg-t"><button type="button" data-copy="' + i + '">' + t('Copy') + '</button></div></div></div>';
    if (i === H.length - 1 && (m.follow || []).length) h += '<div class="fups">' + m.follow.slice(0, 3).map(function (f) { return '<button type="button" data-q="' + esc(f) + '">' + esc(f) + '</button>'; }).join('') + '</div>';
    return h;
  }
  function push(m) { H.push(m); saveH(); draw(); return H.length - 1; }
  function send() {
    var ta = $('textarea', P), q = ta.value.trim(); if (!q || busy) return;
    ta.value = ''; ta.style.height = 'auto'; busy = true;
    var hist = H.filter(function (m) { return m.r === 'user' || m.r === 'ai'; }).slice(-4).map(function (m) { return { r: m.r, t: m.t }; });
    push({ r: 'user', t: q }); var w = push({ r: 'wait' });
    post('ask', { q: q, ctx: ctx(), history: hist }).then(function (d) { H[w] = { r: 'ai', t: d.answer, actions: d.actions || [], follow: d.followups || [] }; }, function (e) { H[w] = { r: 'err', t: e.message }; })
      .then(function () { busy = false; saveH(); draw(); });
  }
  function listen(btn) {
    var R = window.SpeechRecognition || window.webkitSpeechRecognition, r = new R(), ta = $('textarea', P);
    r.lang = A.lang === 'bn' ? 'bn-BD' : 'en-US'; r.interimResults = true; btn.classList.add('rec');
    r.onresult = function (e) { ta.value = [].slice.call(e.results).map(function (x) { return x[0].transcript; }).join(' '); };
    r.onerror = function () { btn.classList.remove('rec'); A.toast('Could not hear. Check the microphone permission.'); };
    r.onend = function () { btn.classList.remove('rec'); if (ta.value.trim()) send(); };
    try { r.start(); } catch (e) { btn.classList.remove('rec'); }
  }

  /* ---------- paper register to records ---------- */
  function shrink(file) {
    return new Promise(function (res, rej) {
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () { var k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', .78)); };
      img.onerror = function () { rej(new Error('That photo could not be opened.')); }; img.src = u;
    });
  }
  function paper(file) {
    if (busy) return; busy = true;
    shrink(file).then(function (url) {
      var thumb = (function () { var i = new Image(); return url; })();
      push({ r: 'user', t: t('Read this paper register'), img: thumb.length < 400000 ? thumb : '' });
      var w = push({ r: 'wait', t: 'Reading the photo' }), S = A.S;
      var lists = { today: A.TODAY, flowers: S.flowers.map(function (f) { return { id: f.id, name: f.name, bn: f.bn }; }), farms: S.farms, employees: S.emps.map(function (e) { return { id: e.id, name: e.name }; }) };
      return post('paper', { image: url.split(',')[1], mime: 'image/jpeg', ctx: lists }).then(function (d) {
        var rows = (d.rows || []).filter(function (x) { return x.type !== 'attendance' || A.can('workforce'); }).filter(function (x) { return x.type === 'harvest' || A.money() || x.type === 'labour' || x.type === 'attendance'; });
        H[w] = { r: 'ai', t: (d.summary || '') + (rows.length ? '\n' + t('I found these records. Untick anything wrong, or tap Edit, then add them.') : '\n' + t('I could not find any records I can add from this photo.')), rows: rows };
      }, function (e) { H[w] = { r: 'err', t: e.message }; });
    }).catch(function (e) { push({ r: 'err', t: e.message }); }).then(function () { busy = false; saveH(); draw(); });
  }
  function addRows(i) {
    var m = H[i]; if (!m || !m.rows) return;
    var snap = JSON.stringify(A.S), n = 0;
    $$('.msg', P)[i] && $$('input[data-pk]', $$('.msg', P)[i]).forEach(function (cb) {
      var x = m.rows[+cb.dataset.pk]; if (!cb.checked || x.done) return;
      var why = A.add(x.type, x); if (why) x.skip = why; else { x.done = true; x.skip = ''; n++; }
    });
    saveH(); A.render(); draw();
    if (n) A.undoTo(snap, n + (A.lang === 'bn' ? '' : ' ') + t(n === 1 ? 'record added' : 'records added')); else A.toast('Nothing was added');
  }
  function editRow(i, k) {
    var x = H[i].rows[k], d = ACTS[x.type]; if (!d) return;
    A.prefill(d.act, d.f(x)); x.done = true; saveH(); draw();
  }

  /* ---------- AI cards on pages ---------- */
  function card(id, title, sub, btn) {
    return '<div class="panel ai-card" id="' + id + '"><div class="ph"><span class="aip-ic">' + AIIC() + '</span><div><h2>' + t(title) + '</h2><small class="ai-sub">' + t(sub) + '</small></div><span class="sp"></span><small data-ai-left class="ai-left"></small>' + (btn || '') + '</div><div class="ai-out"></div></div>';
  }
  function load(el, path, body, key, paintFn, force) {
    var out = $('.ai-out', el), c = key && LS.get(key);
    if (c && !force) { paintFn(out, c); return; }
    out.innerHTML = '<div class="msg a wait"><span class="dots"><i></i><i></i><i></i></span><small>' + t('Thinking') + '</small></div>';
    post(path, body).then(function (d) { if (key) LS.set(key, d); paintFn(out, d); if (A.lang === 'bn') BrookieI18n.apply(out); }, function (e) { out.innerHTML = '<p class="ai-err">' + esc(t(e.message)) + '</p>'; });
  }
  var dayKey = function (k) { return 'bt.ai.' + k + '.' + A.TODAY + '.' + A.lang + '.' + A.role; };
  function paintBrief(out, d) {
    out.innerHTML = '<p class="ai-head">' + esc(d.headline || '') + '</p><ul class="ai-pts">' + (d.points || []).map(function (p) { return '<li class="' + esc(p.tone || '') + '">' + esc(p.text) + '</li>'; }).join('') + '</ul>' +
      ((d.next || []).length ? '<div class="ai-next"><b>' + t('Next steps') + '</b><ol>' + d.next.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ol></div>' : '') + '<button class="ai-re" data-ai-redo type="button">' + t('Refresh') + '</button>';
  }
  var KIND = { price: 'Prices', waste: 'Waste', plan: 'Planning', buyers: 'Buyers', costs: 'Costs', workers: 'Workers' };
  function paintIns(out, d) {
    out.innerHTML = '<div class="ai-ins">' + (d.insights || []).map(function (x) { return '<div class="ins"><span class="bd ' + ({ waste: 'r', price: 'b', plan: 'p', buyers: 'y', costs: 'k', workers: '' }[x.kind] || 'k') + '">' + esc(t(KIND[x.kind] || x.kind)) + '</span><b>' + esc(x.title) + '</b><p>' + esc(x.detail) + '</p>' + (x.tip ? '<p class="tip">' + esc(x.tip) + '</p>' : '') + '</div>'; }).join('') + '</div><button class="ai-re" data-ai-redo type="button">' + t('Refresh') + '</button>';
  }
  function modalHtml(title, body, extra, hasCopy) {
    return '<div class="modal ai-modal" role="dialog" aria-modal="true"><h2>' + esc(title) + '</h2><div class="ai-text">' + body + '</div><div class="acts">' + (extra || '') + (hasCopy ? '<button class="btn btn-g" data-copy type="button">' + t('Copy') + '</button>' : '') + '<button class="btn btn-p" data-x type="button">' + t('Done') + '</button></div></div>';
  }
  function bindModal(sc) {
    sc.addEventListener('click', function (e) {
      if (e.target === sc || e.target.closest('[data-x]')) sc.remove();
      else if (e.target.closest('[data-copy]')) { var tx = sc.__text; (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject()).then(function () { A.toast('Copied'); }, function () { A.toast('Select the text to copy it'); }); }
      else if (e.target.closest('[data-print]')) { var w = window.open('', '_blank'); if (w) { w.document.write('<title>' + esc(sc.__title) + '</title><body style="font:15px/1.6 system-ui;max-width:720px;margin:40px auto;padding:0 20px"><h1 style="font-size:22px">' + esc(sc.__title) + '</h1>' + rich(sc.__text) + '</body>'); w.document.close(); w.print(); } }
    });
  }
  /* fills a modal with the finished text (used directly, or after a loader) */
  function showText(sc, title, text, extra) {
    sc.__title = title; sc.__text = text;
    sc.innerHTML = modalHtml(title, rich(text), extra, true);
    if (A.lang === 'bn') BrookieI18n.apply(sc);
  }
  function textModal(title, text, extra) {
    var sc = document.createElement('div'); sc.className = 'scrim'; bindModal(sc); showText(sc, title, text, extra); document.body.append(sc); return sc;
  }
  /* opens at once with a progress loader; call showText() on the returned element when the answer arrives */
  function busyModal(title) {
    var sc = document.createElement('div'); sc.className = 'scrim'; bindModal(sc); sc.__title = title; sc.__text = '';
    sc.innerHTML = modalHtml(title, '<div class="ai-load" role="status" aria-live="polite"><div class="ai-bar"><i></i></div><div class="ai-steps"><span>' + t('Reading your records') + '</span><span>' + t('Checking harvest, stock and dues') + '</span><span>' + t('Writing the summary') + '</span></div><div class="ai-sk"><i></i><i></i><i></i></div></div>', '', false);
    if (A.lang === 'bn') BrookieI18n.apply(sc);
    document.body.append(sc); return sc;
  }
  function decorate(page, pe) {
    if (A.role === 'kiosk') return;
    if (page === 'ai') { openPanel(); return; }
    if (page === 'dashboard') {
      pe.insertAdjacentHTML('afterbegin', card('aiBrief', 'Morning briefing', 'What matters most today, from your records', '<button class="btn btn-p btn-sm" data-ai-go type="button">' + t('Get briefing') + '</button>'));
      $('#aiBrief .ph').insertAdjacentHTML('afterend', '<div class="dash-snap"><div class="aip-sec"><span>' + A.ic('ai') + t('AI snapshot') + '</span>' + '</div><div class="snap-wrap">' + snapHtml() + '</div></div>');
      if (!LS.get(SNAP()) && !LS.get(SNAP() + '.err')) loadSnap();
      $('#aiBrief').addEventListener('click', function (e) { var q = e.target.closest('.snap[data-q]'); if (q) { openPanel(); var ta = $('textarea', P); ta.value = q.dataset.q; send(); } if (e.target.closest('[data-snap-redo]')) { forget(SNAP() + '.err'); $('#aiBrief .snap-wrap').innerHTML = snapHtml(); loadSnap(true); } if (e.target.closest('[data-snap-go]')) { e.target.closest('[data-snap-go]').hidden = true; $('#aiBrief .snap-wrap').innerHTML = snapHtml(); loadSnap(true); } });
      var el = $('#aiBrief'), k = dayKey('brief'), go = function (force) { $('[data-ai-go]', el).hidden = true; load(el, 'brief', { ctx: ctx() }, k, paintBrief, force); };
      if (LS.get(k)) go(false);
      el.addEventListener('click', function (e) { if (e.target.closest('[data-ai-go]')) go(false); if (e.target.closest('[data-ai-redo]')) go(true); });
    }
    if (page === 'reports') {
      pe.insertAdjacentHTML('afterbegin', card('aiIns', 'AI insights', 'Prices, waste, planning and costs from your records', '<button class="btn btn-p btn-sm" data-ai-go type="button">' + t('Find insights') + '</button>'));
      var el2 = $('#aiIns'), k2 = dayKey('ins'), go2 = function (force) { $('[data-ai-go]', el2).hidden = true; load(el2, 'insights', { ctx: ctx() }, k2, paintIns, force); };
      if (LS.get(k2)) go2(false);
      el2.addEventListener('click', function (e) { if (e.target.closest('[data-ai-go]')) go2(false); if (e.target.closest('[data-ai-redo]')) go2(true); });
    }
    if (page === 'payments') {
      var S = A.S, owe = {};
      S.orders.filter(function (o) { return A.oDue(o) > 0; }).forEach(function (o) { (owe[o.buyer] = owe[o.buyer] || []).push(o); });
      var ids = Object.keys(owe).sort(function (a, b) { return owe[b].reduce(function (s, o) { return s + A.oDue(o); }, 0) - owe[a].reduce(function (s, o) { return s + A.oDue(o); }, 0); });
      if (!ids.length) return;
      pe.insertAdjacentHTML('afterbegin', card('aiRem', 'Payment reminder', 'A polite WhatsApp or SMS message for a buyer who owes money',
        '<select id="aiBuyer" aria-label="' + esc(t('Buyer')) + '">' + ids.map(function (b) { return '<option value="' + b + '">' + esc(t(A.B(b).name)) + ' · ' + A.tk(owe[b].reduce(function (s, o) { return s + A.oDue(o); }, 0)) + '</option>'; }).join('') + '</select><button class="btn btn-p btn-sm" data-ai-go type="button">' + t('Write reminder') + '</button>'));
      var el3 = $('#aiRem');
      el3.addEventListener('click', function (e) {
        var b = e.target.closest('[data-ai-go]'); if (!b) return;
        var bid = $('#aiBuyer', el3).value, by = A.B(bid), os = owe[bid];
        b.disabled = true;
        post('write', { kind: 'reminder', ctx: { farm: 'BloomTracker farm', buyer: by.name, contact: by.contact, orders: os.map(function (o) { return { order: o.id, flower: A.F(o.flower).name, qty: o.qty, due: A.oDue(o), dueDate: o.due }; }), totalDue: os.reduce(function (s, o) { return s + A.oDue(o); }, 0), today: A.TODAY } })
          .then(function (d) { var ph = String(by.phone || '').replace(/\D/g, ''); textModal(d.title || t('Payment reminder'), d.text, ph ? '<a class="btn btn-g" target="_blank" rel="noopener" href="https://wa.me/88' + ph + '?text=' + encodeURIComponent(d.text) + '">WhatsApp</a>' : ''); }, function (e) { A.toast(e.message); })
          .then(function () { b.disabled = false; });
      });
    }
    if (page === 'decent') {
      pe.insertAdjacentHTML('afterbegin', card('aiLend', 'Lender summary', 'A plain summary of your records for a bank or microfinance officer (SDG 8.3: access to finance)', '<button class="btn btn-p btn-sm" data-ai-go type="button">' + t('Write summary') + '</button>'));
      var el4 = $('#aiLend');
      el4.addEventListener('click', function (e) {
        var b = e.target.closest('[data-ai-go]'); if (!b) return; b.disabled = true;
        var sc = busyModal(t('Lender summary'));
        post('write', { kind: 'lender', ctx: ctx() }).then(function (d) { showText(sc, d.title || t('Lender summary'), d.text, '<button class="btn btn-g" data-print type="button">' + t('Print') + '</button>'); }, function (e) { sc.remove(); A.toast(e.message); }).then(function () { b.disabled = false; });
      });
    }
    paintLeft();
  }

  /* ---------- mount ---------- */
  var top = $('.top [data-pal]');
  if (top) { var b = document.createElement('button'); b.className = 'tbtn ai-b'; b.type = 'button'; b.title = t('Ask BloomTracker'); b.setAttribute('aria-label', t('Ask BloomTracker')); b.innerHTML = A.ic('ai') + '<span>' + t('Ask AI') + '</span>'; b.addEventListener('click', function () { openPanel(); }); top.parentNode.insertBefore(b, top); }
  window.BTAI = { decorate: decorate, open: openPanel };
  A.render();
})();
