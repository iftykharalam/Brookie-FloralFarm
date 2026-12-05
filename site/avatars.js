/* Illustrated profile pictures for BloomTracker workers. Drawn in the browser from the worker's ID, so every
   person gets the same face every time, new employees get one automatically, and nothing is downloaded. */
(function () {
  'use strict';
  var FEM = /(begum|akter|akhter|khatun|sultana|fatema|fatima|parul|josna|salma|rina|nasima|shirin|ruma|rupa|tania|lipi|nusrat|ayesha|sumaiya|nur|raisa|nubah|rukhsath|mim|jannat|sadia|farzana|nasrin|shapla|moni|bibi|banu)/i;
  var SKIN = ['#8a5a3c', '#9c6544', '#a86e4a', '#b57b55', '#c28a62', '#7d4f33'];
  var HAIR = ['#1b1210', '#221714', '#2b1d17', '#140e0c'];
  var GREY = ['#8d8681', '#a39b96', '#6e6662'];
  var BG = ['#ffd6e4', '#ffe3c4', '#d9f0e3', '#dfe6ff', '#f3dcff', '#fff0c2', '#d5eef7'];
  var CLOTH = ['#2f6f5e', '#3c5a99', '#8a3b5c', '#c0623a', '#5b4b8a', '#2c7a8c', '#7a6a2c', '#b03a62', '#476b2f'];
  var SCARF = ['#d6336c', '#e07a2f', '#2f8a6e', '#7b3a98', '#c0392b', '#3567b8', '#b8860b'];
  function seed(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, f = function (c) { return Math.max(0, Math.min(255, Math.round(c * k))); }; return '#' + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1); }
  var cache = {};
  function avatar(e) {
    var key = (e && (e.id || e.name)) || 'x', name = (e && e.name) || '';
    if (cache[key]) return cache[key];
    var R = seed(key + name), pick = function (a) { return a[Math.floor(R() * a.length)]; };
    var fem = e && e.g ? e.g === 'f' : FEM.test(name);
    var skin = pick(SKIN), sk2 = shade(skin, .86), hair = pick(HAIR), bg = pick(BG), cloth = pick(CLOTH), cl2 = shade(cloth, .82);
    var older = /supervisor|lead|manager/i.test((e && e.role) || '') ? R() < .6 : R() < .18;
    if (older && !fem) hair = pick(GREY);
    var uid = 'a' + String(key).replace(/[^a-z0-9]/gi, '') + Math.floor(R() * 1e6);
    var p = [];
    p.push('<rect width="100" height="100" fill="' + bg + '"/>');
    p.push('<circle cx="82" cy="18" r="16" fill="#fff" opacity=".35"/>');
    var hijab = fem && R() < .45, scarf = pick(SCARF);
    // hair behind the head
    if (fem && !hijab) p.push('<path d="M28 48C26 26 38 18 50 18s24 8 22 30c2 14 2 24 6 34H22c4-10 4-20 6-34z" fill="' + hair + '"/>');
    // body and clothes
    p.push('<path d="M8 104C8 80 26 72 50 72s42 8 42 32z" fill="' + cloth + '"/>');
    if (!fem) p.push('<path d="M40 73l10 13 10-13" fill="none" stroke="' + shade(cloth, 1.35) + '" stroke-width="3" stroke-linejoin="round"/>');
    // neck
    p.push('<path d="M43 60h14v14c0 4-14 4-14 0z" fill="' + sk2 + '"/>');
    if (hijab) {
      p.push('<path d="M24 50C22 26 36 16 50 16s28 10 26 34c0 10-2 18-4 24 10 4 18 12 20 30H8c2-18 10-26 20-30-2-6-4-14-4-24z" fill="' + scarf + '"/>');
      p.push('<path d="M24 50C22 26 36 16 50 16s28 10 26 34" fill="none" stroke="' + shade(scarf, .8) + '" stroke-width="2" opacity=".5"/>');
    } else if (fem) {
      p.push('<path d="M14 104c8-22 28-30 52-26l-6 26z" fill="' + scarf + '" opacity=".92"/>'); // orna over the shoulder
    }
    // ears
    if (!hijab) p.push('<ellipse cx="33.5" cy="47" rx="3.6" ry="5" fill="' + sk2 + '"/><ellipse cx="66.5" cy="47" rx="3.6" ry="5" fill="' + sk2 + '"/>');
    // face
    p.push('<ellipse cx="50" cy="45" rx="16.5" ry="19" fill="' + skin + '"/>');
    if (hijab) p.push('<path d="M33.5 38c3-12 30-12 33 0" fill="none" stroke="' + scarf + '" stroke-width="5" stroke-linecap="round"/>');
    // hair on top
    if (!hijab) {
      if (fem) p.push('<path d="M33 44c-1-15 8-22 17-22s18 7 17 22c-4-8-10-12-17-12-5 0-8 2-10 4-2-2-5-1-7 8z" fill="' + hair + '"/>');
      else {
        var st = Math.floor(R() * 3);
        if (st === 0) p.push('<path d="M33 42c-1-14 7-20 17-20s18 6 17 20c-2-6-6-9-10-9-6 3-14 3-20 0-2 2-4 5-4 9z" fill="' + hair + '"/>');
        else if (st === 1) p.push('<path d="M33 43c-2-15 8-21 18-21 9 0 17 6 16 19-3-5-9-9-17-8-7 0-12 3-17 10z" fill="' + hair + '"/>');
        else p.push('<path d="M34 40c0-10 7-16 16-16s16 6 16 16c-3-3-6-4-8-4H42c-2 0-5 1-8 4z" fill="' + hair + '"/>');
      }
    }
    // brows, eyes, nose, smile, cheeks
    var ey = 46, br = shade(hair, 1);
    p.push('<path d="M40 ' + (ey - 5) + 'q4-2.4 7 0M53 ' + (ey - 5) + 'q3-2.4 7 0" fill="none" stroke="' + (older && !fem ? '#5d5652' : '#1d1410') + '" stroke-width="1.8" stroke-linecap="round"/>');
    p.push('<ellipse cx="43.5" cy="' + ey + '" rx="2.1" ry="2.5" fill="#1d1410"/><ellipse cx="56.5" cy="' + ey + '" rx="2.1" ry="2.5" fill="#1d1410"/><circle cx="44.2" cy="' + (ey - .8) + '" r=".7" fill="#fff"/><circle cx="57.2" cy="' + (ey - .8) + '" r=".7" fill="#fff"/>');
    p.push('<path d="M50 48.5c-1 3-2.2 4.6-.6 5.2" fill="none" stroke="' + shade(skin, .72) + '" stroke-width="1.4" stroke-linecap="round"/>');
    var big = R() < .55;
    p.push(big ? '<path d="M43.5 56.5q6.5 5.5 13 0q-6.5 2.2-13 0z" fill="#fff" stroke="' + shade(skin, .55) + '" stroke-width="1.2" stroke-linejoin="round"/>' : '<path d="M44 56.5q6 4 12 0" fill="none" stroke="' + shade(skin, .55) + '" stroke-width="1.6" stroke-linecap="round"/>');
    p.push('<circle cx="39" cy="53" r="3.4" fill="#ff7a8f" opacity=".16"/><circle cx="61" cy="53" r="3.4" fill="#ff7a8f" opacity=".16"/>');
    if (!fem) {
      var fh = R();
      if (fh < .38) p.push('<path d="M34.5 48c0 14 7 21 15.5 21S65.5 62 65.5 48c-2 6-5 9-8 9-3-2-12-2-15 0-3 0-6-3-8-9z" fill="' + hair + '" opacity=".92"/><path d="M44 56.5q6 3.5 12 0" fill="none" stroke="' + shade(skin, .9) + '" stroke-width="1.4" stroke-linecap="round"/>');
      else if (fh < .62) p.push('<path d="M43 53.2q7-2.8 14 0q-7 1.8-14 0z" fill="' + hair + '"/>');
    }
    if (R() < (older ? .5 : .12)) p.push('<g fill="none" stroke="#2a1e18" stroke-width="1.5"><circle cx="43.5" cy="' + ey + '" r="5"/><circle cx="56.5" cy="' + ey + '" r="5"/><path d="M48.5 ' + ey + 'h3M38.5 ' + (ey - 1) + 'l-4-1M61.5 ' + (ey - 1) + 'l4-1"/></g>');
    var svg = '<svg class="avt" viewBox="0 0 100 100" role="img" aria-label="' + name.replace(/"/g, '') + '"><defs><clipPath id="' + uid + '"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#' + uid + ')">' + p.join('') + '</g></svg>';
    return (cache[key] = svg);
  }
  window.BTavatar = avatar;
})();
