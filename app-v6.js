(function () {
  'use strict';
  var SHOP_URL = 'https://sumistudiodigital.etsy.com';
  var STORE_KEY = 'sumi-mood-year-2027';
  var P = new URLSearchParams(location.search);
  var PV = window.PREVIEW || {};
  var DEMO = P.get('demo') === '1' || !!PV.demo;
  if (DEMO) STORE_KEY += '-demo';

  var MOODS = window.MOODS, MONTHS = window.MONTHS;
  var C = function (cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z'; };
  var D = {
    star: 'M22 3L27 16L41 16L30 25L34 39L22 31L10 39L14 25L3 16L17 16Z',
    heart: 'M22 39C8 29 3 21 3 14A9 9 0 0 1 22 10A9 9 0 0 1 41 14C41 21 36 29 22 39Z',
    flower: C(22, 10, 8) + C(33, 19, 8) + C(29, 32, 8) + C(15, 32, 8) + C(11, 19, 8) + C(22, 22, 7),
    diamond: 'M22 3L40 22L22 41L4 22Z',
    circle: C(22, 22, 18),
    leaf: 'M6 38C6 16 20 5 39 5C39 26 28 38 6 38Z',
    drop: 'M22 3C30 16 37 23 37 29A15 15 0 0 1 7 29C7 23 14 16 22 3Z',
    hex: 'M22 3L39 12.5L39 31.5L22 41L5 31.5L5 12.5Z',
    burst: 'M22 2L27 14L40 9L32 21L42 30L29 30L28 42L22 32L16 42L15 30L2 30L12 21L4 9L17 14Z'
  };
  function shape(i, k) {
    var st = '';
    if (k) { var h = 0; for (var j = 0; j < k.length; j++) h = (h * 31 + k.charCodeAt(j)) % 997; st = ' style="transform:rotate(' + ((h % 25) - 12) + 'deg)"'; }
    return '<img src="mood-' + i + '.png" alt=""' + st + ' draggable="false">';
  }
  var MIMG = ['dec26', 'jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  var PROMO = {
    7: { id: '4442312261', title: 'For calmer days ahead', name: 'Emotional Reset Worksheet', text: 'Quick, guided steps to feel steady and clear.' },
    8: { id: '4622651564', title: 'Get to know your feelings', name: 'Primary & Secondary Emotions Workbook', text: 'Discover the softer feelings underneath, and what they need.' },
    6: { id: '4455886599', title: 'A little extra connection', name: 'A Little Company', text: 'Tap how you feel, read a kind letter, and choose one small step.' }
  };

  var MLIST = [[2026, 11]];
  for (var mm = 0; mm < 12; mm++) MLIST.push([2027, mm]);
  var MNAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MSHORT = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  var START = '2026-12-24', END = '2027-12-31';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(y, m, d) { return y + '-' + pad(m + 1) + '-' + pad(d); }
  function todayKey() {
    var t = P.get('today') || PV.today;
    if (t && /^\d{4}-\d\d-\d\d$/.test(t)) return t;
    var n = new Date(); return key(n.getFullYear(), n.getMonth(), n.getDate());
  }
  var TODAY = todayKey();

  // days: the main color of each day. second: an optional second feeling for the same day.
  var data = { days: {}, second: {} };
  function load() {
    try { var s = localStorage.getItem(STORE_KEY); if (s) { var o = JSON.parse(s); if (o && o.days) data = o; } } catch (e) {}
    if (!data.second) data.second = {};
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { toast('Saving works best outside private browsing.'); }
  }
  load();
  function seedDays() {
    var seed = 7; var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var w = [3, 2, 2, 1, 3, 2, 1.3, 1.3, 0.8], tw = w.reduce(function (a, b) { return a + b; });
    var one = function () { var r = rnd() * tw, i = 0; while (r > w[i]) { r -= w[i]; i++; } return i; };
    MLIST.forEach(function (ym) {
      var n = new Date(ym[0], ym[1] + 1, 0).getDate();
      for (var d = 1; d <= n; d++) {
        var k = key(ym[0], ym[1], d); if (k < START || k > TODAY) continue;
        if (rnd() < 0.08) continue;
        data.days[k] = one();
        if (rnd() < 0.22) { var s = one(); if (s !== data.days[k]) data.second[k] = s; }
      }
    });
  }
  if (DEMO && !Object.keys(data.days).length) { seedDays(); save(); }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}

  var cur = 0;
  (function () {
    if (TODAY < START) cur = 0; else if (TODAY > END) cur = 12;
    else { var y = +TODAY.slice(0, 4), m = +TODAY.slice(5, 7) - 1; cur = y === 2026 ? 0 : m + 1; }
  })();

  var $ = function (id) { return document.getElementById(id); };
  var ICON = {
    l: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    r: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    up: '<svg viewBox="0 0 24 24"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>',
    img: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9.5" cy="9.5" r="1.6"/><path d="M20 15l-4.5-4.5L6 20"/></svg>'
  };

  function canLog(k) { return k >= START && k <= END && k <= TODAY; }
  function counts(filter, both) {
    var c = [0, 0, 0, 0, 0, 0, 0, 0, 0], t = 0;
    Object.keys(data.days).forEach(function (k) { if (filter(k)) { c[data.days[k]]++; t++; if (both && data.second[k] !== undefined) c[data.second[k]]++; } });
    return { c: c, t: t };
  }
  function sumHTML(r) {
    if (!r.t) return '<p class="empty">Tap a day to add its color.</p>';
    var idx = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(function (i) { return r.c[i]; });
    var mx = Math.max.apply(null, r.c), sz = mx <= 10 ? 26 : mx <= 20 ? 20 : mx <= 40 ? 15 : 11;
    return idx.map(function (i) {
      var s = ''; for (var n = 0; n < r.c[i]; n++) s += shape(i);
      return '<div class="srow" aria-label="' + MOODS[i].name + ': ' + r.c[i] + '"><span class="nm">' + MOODS[i].name + '</span><span class="sh" style="--sz:' + sz + 'px">' + s + '</span></div>';
    }).join('');
  }
  function promoHTML(r, mk) {
    var best = -1;
    [7, 8, 6].forEach(function (i) { if (r.c[i] >= 3 && (best < 0 || r.c[i] > r.c[best])) best = i; });
    if (best < 0 || (data.hide && data.hide[mk])) return '';
    var p = PROMO[best];
    return '<div class="card mat promo"><button class="icbtn x" id="hidePromo" aria-label="Hide"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<div class="pi">' + shape(4) + '</div><div><h4>' + p.title + '</h4><p><b>' + p.name + '</b><br>' + p.text + '</p>' +
      '<a href="https://www.etsy.com/listing/' + p.id + '" target="_blank" rel="noopener">See it in our shop \u2192</a></div></div>';
  }

  function renderMonth() {
    var y = MLIST[cur][0], m = MLIST[cur][1], c = MONTHS[y + '-' + m];
    var n = new Date(y, m + 1, 0).getDate(), first = new Date(y, m, 1).getDay();
    var h = '';
    h += '<div class="mhead"><figure class="paint" style="margin:6px 0 0"><img src="m-' + MIMG[cur] + '.webp" alt=""></figure>' +
      '<div class="mnav"><button class="icbtn" id="prev" aria-label="Previous month"' + (cur === 0 ? ' style="visibility:hidden"' : '') + '>' + ICON.l + '</button>' +
      '<h1 class="mname">' + MNAMES[m] + '</h1>' +
      '<button class="icbtn" id="next" aria-label="Next month"' + (cur === 12 ? ' style="visibility:hidden"' : '') + '>' + ICON.r + '</button></div>' +
      '<p class="myear">' + y + '</p></div>';
    h += '<p class="line">' + c.line + '</p>';
    if (TODAY < START) h += '<div class="card soon"><h2>See you on December 24</h2><p>Your mood year begins on December 24, 2026. Until then, explore the months, read the practices, and add your calendar to your home screen.</p></div>';
    var open = false;
    for (var q = 1; q <= n; q++) { var qk = key(y, m, q); if (canLog(qk) && qk !== TODAY && data.days[qk] === undefined) open = true; }
    if (open) h += '<p class="hint">Tap any past day to add its color.</p>';
    h += '<div class="card"><div class="wk">' + ['s', 'm', 't', 'w', 't', 'f', 's'].map(function (d) { return '<div>' + d + '</div>'; }).join('') + '</div><div class="days">';
    for (var b = 0; b < first; b++) h += '<div class="day out"></div>';
    for (var d = 1; d <= n; d++) {
      var k = key(y, m, d), v = data.days[k], v2 = v === undefined ? undefined : data.second[k], cls = 'day';
      if (k < START) cls += ' off';
      else if (k > TODAY) cls += ' future';
      else if (v === undefined) cls += ' open';
      if (v !== undefined) cls += ' has';
      if (k === TODAY) cls += ' today';
      h += '<button class="' + cls + '" data-k="' + k + '"' + (canLog(k) ? '' : ' disabled') + ' aria-label="' + MNAMES[m] + ' ' + d + (v !== undefined ? ', ' + MOODS[v].name : '') + (v2 !== undefined ? ' and ' + MOODS[v2].name : '') + '"><span class="n">' + d + '</span>' + (v !== undefined ? shape(v, k) : '') + (v2 !== undefined ? '<span class="s2">' + shape(v2) + '</span>' : '') + '</button>';
    }
    h += '</div>';
    h += '</div>';
    h += '<span class="rule"></span>';
    h += '<div class="card mat"><h2 class="ptitle">' + c.title + '</h2>' +
      (c.breath ? '<div class="breath"><div class="bcirc"></div><span class="why">Breathe in as it grows, out as it shrinks.</span></div>' : '') +
      '<p class="ptext">' + c.practice + '</p><p class="why"><b>why it works</b><br>' + c.why + '</p><span class="tag">' + c.approach + '</span></div>';
    var mk = y + '-' + pad(m + 1), mr = counts(function (k) { return k.slice(0, 7) === mk; }, true);
    h += '<div class="card"><p class="ctitle">This month in color</p>' + sumHTML(mr) + '</div>' + promoHTML(mr, mk);
    $('vMonth').innerHTML = h;
    $('prev').onclick = function () { if (cur > 0) { cur--; renderMonth(); scrollTo(0, 0); } };
    $('next').onclick = function () { if (cur < 12) { cur++; renderMonth(); scrollTo(0, 0); } };
    bindDays($('vMonth'));
    if ($('hidePromo')) $('hidePromo').onclick = function () { data.hide = data.hide || {}; data.hide[mk] = 1; save(); renderMonth(); };
  }

  function renderYear() {
    var h = '<h1 class="ytitle">My year in color</h1><div class="ygrid"><div></div>';
    MLIST.forEach(function (ym, i) { h += '<button class="h" data-m="' + i + '" aria-label="Open ' + MNAMES[ym[1]] + ' ' + ym[0] + '">' + MSHORT[ym[1]].toLowerCase() + '</button>'; });
    for (var d = 1; d <= 31; d++) {
      h += '<div class="r">' + d + '</div>';
      MLIST.forEach(function (ym, i) {
        var n = new Date(ym[0], ym[1] + 1, 0).getDate(), k = key(ym[0], ym[1], d), v = data.days[k];
        if (d > n || k < START) { h += '<div class="yc out"></div>'; return; }
        h += '<div class="yc' + (v !== undefined ? ' has' : '') + (k === TODAY ? ' today' : '') + '" data-m="' + i + '">' + (v !== undefined ? shape(v, k) : '') + '</div>';
      });
    }
    h += '</div><p class="ynote">Starts December 24, 2026. Tap a month to open it.</p>';
    var all = counts(function () { return true; });
    h += '<div class="card ysum"><p class="ctitle">' + all.t + (all.t === 1 ? ' day' : ' days') + ' in color</p>' + sumHTML(all) + '</div>';
    h += '<button class="btn" id="saveImg">' + ICON.img + 'save my year as a picture</button>';
    $('vYear').innerHTML = h;
    $('vYear').querySelectorAll('[data-m]').forEach(function (el) { el.onclick = function () { cur = +el.dataset.m; show('Month'); }; });
    $('saveImg').onclick = saveImage;
  }

  function renderAbout() {
    var h = '';
    h += '<div class="card"><h3>Keep it on your phone</h3><ol>' +
      '<li>Open this page once while you’re online.</li>' +
      '<li>iPhone or iPad: in Safari, tap Share, then <b>Add to Home Screen</b>. Android: in Chrome, tap ⋮, then <b>Add to Home screen</b>.</li>' +
      '<li>Open it from the new icon. It works without the internet from now on.</li></ol></div>';
    h += '<div class="card"><h3>Your colors stay with you</h3><p>Your colors live only on this device. Private, ad-free, and account-free.</p>' +
      '<p>To keep your colors safe, save a backup now and then (once a month is plenty). A backup also moves your year to a new phone.</p>' +
      '<button class="btn" id="exp">' + ICON.dl + 'save a backup</button><button class="btn ghost" id="impBtn">' + ICON.up + 'restore from a backup</button>' +
      '<input type="file" id="imp" accept=".json,application/json" class="hidden"><div id="impAsk" class="hidden" style="margin-top:12px"><p id="impMsg" style="margin:0 0 4px"></p><button class="btn" id="impYes">yes, restore</button><button class="btn ghost" id="impNo">cancel</button></div></div>';
    h += '<div class="card"><h3>A gentle note</h3><p>This calendar is a self-care companion. For extra support, a licensed mental health professional can help. In the U.S., you can call or text 988 any time.</p></div>';
    h += '<div class="card"><h3>The ideas behind each month</h3><p>Each month’s practice comes from a well-studied approach: Cognitive Behavioral Therapy (CBT), Emotionally Focused Therapy (EFT), Acceptance and Commitment Therapy (ACT), Dialectical Behavior Therapy (DBT), self-compassion, mindfulness, and positive psychology.</p><div class="refs">' +
      window.REFS.map(function (r) { return '<p>' + r + '</p>'; }).join('') + '</div></div>';
    h += '<div class="card shop"><img src="logo.svg" alt="Sumi Studio" style="width:150px;opacity:.85;margin:0 auto 8px;display:block"><p>Made with care by <b>Sumi Studio</b>.<br>Research-based tools, reviewed by a mental health professional.</p><p><a href="' + SHOP_URL + '" target="_blank" rel="noopener">Visit our shop</a></p></div>';
    $('vAbout').innerHTML = h;
    $('exp').onclick = exportData;
    $('impBtn').onclick = function () { $('imp').click(); };
    $('imp').onchange = importData;
  }

  function bindDays(root) {
    root.querySelectorAll('[data-k]').forEach(function (el) {
      el.onclick = function () { if (canLog(el.dataset.k)) openPicker(el.dataset.k); };
    });
  }

  var pickKey = null, pickSecond = false;
  function openPicker(k, second) {
    hideAlso();
    pickKey = k; pickSecond = !!second;
    var dt = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8));
    var v = data.days[k], v2 = data.second[k];
    $('pdate').textContent = dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    $('pask').textContent = second ? 'Which other feeling was here too?' : 'Think back over your whole day: morning, afternoon, evening. Which color fits most of it?';
    $('pick').innerHTML = MOODS.map(function (mo, i) {
      var main = second && v === i;
      return '<button data-i="' + i + '" class="' + ((second ? v2 : v) === i ? 'sel' : '') + '"' + (main ? ' disabled' : '') + '>' + shape(i) + '<span>' + mo.name + '</span></button>';
    }).join('');
    $('pick').querySelectorAll('button').forEach(function (b) { b.onclick = function () { choose(+b.dataset.i); }; });
    $('clearBtn').classList.toggle('hidden', v === undefined || second);
    $('secondBtn').classList.toggle('hidden', v === undefined || (second && v2 === undefined));
    $('secondBtn').textContent = second ? 'Keep one color' : v2 === undefined ? 'Add a second color' : 'Change the second color';
    $('ov').classList.add('show');
  }
  function closePicker() { $('ov').classList.remove('show'); pickKey = null; }
  function choose(i) {
    var k = pickKey, second = pickSecond;
    if (k === null) return;
    if (second) data.second[k] = i;
    else { data.days[k] = i; if (data.second[k] === i) delete data.second[k]; }
    save();
    $('pick').querySelectorAll('button').forEach(function (b) { b.classList.toggle('sel', +b.dataset.i === i); });
    setTimeout(function () {
      closePicker(); rerender();
      var el = document.querySelector('#vMonth [data-k="' + k + '"] ' + (second ? '.s2' : 'img')); if (el) el.classList.add('pop');
      if (!second && data.second[k] === undefined) showAlso(k);
    }, 180);
  }
  $('secondBtn').onclick = function () {
    if (!pickSecond) { openPicker(pickKey, true); return; }
    delete data.second[pickKey]; save(); closePicker(); rerender();
  };
  $('clearBtn').onclick = function () { delete data.days[pickKey]; delete data.second[pickKey]; save(); closePicker(); rerender(); };

  // After the main color: a small, optional question that leaves by itself.
  var alsoKey = null, at;
  function showAlso(k) { alsoKey = k; $('also').classList.add('show'); clearTimeout(at); at = setTimeout(hideAlso, 12000); }
  function hideAlso() { clearTimeout(at); $('also').classList.remove('show'); }
  $('alsoYes').onclick = function () { openPicker(alsoKey, true); };
  $('alsoNo').onclick = hideAlso;
  $('ov').onclick = function (e) { if (e.target === $('ov')) closePicker(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePicker(); });

  var view = 'Month';
  function rerender() { if (view === 'Month') renderMonth(); else if (view === 'Year') renderYear(); }
  function show(v) {
    hideAlso();
    view = v;
    ['Month', 'Year', 'About'].forEach(function (x) { $('v' + x).classList.toggle('hidden', x !== v); $('t' + x).classList.toggle('on', x === v); });
    if (v === 'Month') renderMonth(); else if (v === 'Year') renderYear(); else renderAbout();
    scrollTo(0, 0);
  }
  $('tMonth').onclick = function () { show('Month'); };
  $('tYear').onclick = function () { show('Year'); };
  $('tAbout').onclick = function () { show('About'); };
  function goToday(quiet) {
    var el = document.querySelector('#vMonth .day.today'); if (!el) return;
    var r = el.getBoundingClientRect(), calm = quiet || matchMedia('(prefers-reduced-motion:reduce)').matches;
    scrollTo({ top: Math.max(0, r.top + scrollY - innerHeight * 0.55), behavior: calm ? 'auto' : 'smooth' });
    el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
  }
  $('todayBtn').onclick = function () {
    var m = monthOf(TODAY);
    if (view !== 'Month' || cur !== m) { cur = m; show('Month'); }
    goToday();
  };

  var tt;
  function toast(s) { var t = $('toast'); t.textContent = s; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('show'); }, 2600); }

  function deliver(blob, name) {
    var file;
    try { file = new File([blob], name, { type: blob.type }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) {
      navigator.share({ files: [file] }).catch(function () {});
      return;
    }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function exportData() {
    var out = { app: 'sumi-mood-year-2027', version: 1, saved: new Date().toISOString(), days: data.days, second: data.second };
    deliver(new Blob([JSON.stringify(out)], { type: 'application/json' }), 'my-mood-year-backup-' + TODAY + '.json');
    toast('Backup saved');
  }
  function importData(e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var o = JSON.parse(r.result), days = {}, second = {}, n = 0;
        if (!o || o.app !== 'sumi-mood-year-2027' || typeof o.days !== 'object') throw 0;
        Object.keys(o.days).forEach(function (k) { var v = o.days[k]; if (/^\d{4}-\d\d-\d\d$/.test(k) && k >= START && k <= END && v >= 0 && v <= 8 && v % 1 === 0) { days[k] = v; n++; var s = o.second && o.second[k]; if (s >= 0 && s <= 8 && s % 1 === 0 && s !== v) second[k] = s; } });
        $('impMsg').textContent = 'Restore ' + n + ' days from this backup? This replaces the colors on this device.';
        $('impAsk').classList.remove('hidden');
        $('impNo').onclick = function () { $('impAsk').classList.add('hidden'); };
        $('impYes').onclick = function () { data.days = days; data.second = second; save(); toast(n + ' days restored'); show('Year'); };
      } catch (x) { toast('That file isn’t a My Mood Year backup.'); }
    };
    r.readAsText(f); e.target.value = '';
  }

  var IMGS = [];
  function loadImgs() {
    var one = function (src, slot) { return new Promise(function (res) { var im = new Image(); im.onload = im.onerror = function () { res(); }; im.src = src; IMGS[slot] = im; }); };
    return Promise.all(MOODS.map(function (m, i) { return one('mood-' + i + '.png?v=2', i); }).concat([one('paper.jpg', 'paper')]));
  }
  function saveImage() {
    Promise.all(['600 72px Hand2', 'italic 500 30px Corm', '500 24px Corm'].map(function (f) { return document.fonts.load(f).catch(function () {}); }).concat([loadImgs()])).then(drawImage);
  }
  function drawImage() {
    var ink = '#4A4541', soft = '#8C8279', line = '#DDD3C6';
    var W = 1080, cell = 50, gap = 4, step = cell + gap, gx = (W - (40 + 13 * step)) / 2 + 40, gy = 340, H = gy + 31 * step + 340;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d');
    x.fillStyle = '#F3EDE3'; x.fillRect(0, 0, W, H);
    if (IMGS.paper && IMGS.paper.width) { x.fillStyle = x.createPattern(IMGS.paper, 'repeat'); x.fillRect(0, 0, W, H); }
    x.fillStyle = ink; x.textAlign = 'center'; x.font = '600 96px Hand2'; x.fillText('My year in color', W / 2, 190);
    x.fillStyle = soft; x.font = '500 26px Corm'; spaced(x, '2027', W / 2, 250, 10);
    x.font = 'italic 500 24px Corm';
    MLIST.forEach(function (ym, i) { x.fillText(i === 0 ? 'd' : MSHORT[ym[1]].toLowerCase(), gx + i * step + cell / 2, gy - 16); });
    x.textAlign = 'right';
    for (var d = 1; d <= 31; d++) {
      x.fillStyle = soft; x.font = '500 18px Corm'; x.fillText(String(d), gx - 10, gy + (d - 1) * step + cell / 2 + 6);
      MLIST.forEach(function (ym, i) {
        var n = new Date(ym[0], ym[1] + 1, 0).getDate(), k = key(ym[0], ym[1], d);
        if (d > n || k < START) return;
        var px = gx + i * step, py = gy + (d - 1) * step, v = data.days[k];
        if (v === undefined) { x.fillStyle = line; x.beginPath(); x.arc(px + cell / 2, py + cell / 2, cell * 0.16, 0, 7); x.fill(); return; }
        var im = IMGS[v]; if (im && im.width) x.drawImage(im, px - 4, py - 4, cell + 8, cell + 8);
      });
    }
    var ly = gy + 31 * step + 70, lx0 = 150, cw = (W - 260) / 3;
    x.textAlign = 'left'; x.font = 'italic 500 30px Corm';
    MOODS.forEach(function (mo, i) {
      var lx = lx0 + (i % 3) * cw, yy = ly + Math.floor(i / 3) * 62;
      var im = IMGS[i]; if (im && im.width) x.drawImage(im, lx, yy - 6, 46, 46);
      x.fillStyle = ink; x.fillText(mo.name, lx + 58, yy + 26);
    });
    x.textAlign = 'center'; x.fillStyle = soft; x.font = '500 20px Corm'; spaced(x, 'sumi studio', W / 2, H - 56, 7);
    cv.toBlob(function (b) { deliver(b, 'my-year-in-color-2027.png'); }, 'image/png');
  }
  function spaced(x, s, cx, y, sp) {
    var w = 0, i; for (i = 0; i < s.length; i++) w += x.measureText(s[i]).width + sp; w -= sp;
    var al = x.textAlign; x.textAlign = 'left'; var px = cx - w / 2;
    for (i = 0; i < s.length; i++) { x.fillText(s[i], px, y); px += x.measureText(s[i]).width + sp; }
    x.textAlign = al;
  }

  // Keep "today" fresh: when the calendar stays open past midnight, open the new day by itself.
  function monthOf(k) { return k < START ? 0 : k > END ? 12 : k.slice(0, 4) === '2026' ? 0 : +k.slice(5, 7); }
  function refreshDay() {
    var t = todayKey();
    if (t === TODAY) return;
    var follow = cur === monthOf(TODAY);
    TODAY = t;
    if (follow) cur = monthOf(TODAY);
    rerender();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshDay(); });
  window.addEventListener('pageshow', refreshDay);
  window.addEventListener('focus', refreshDay);
  setInterval(refreshDay, 30000);

  show('Month');
  // Open on today while today still needs its color.
  if (canLog(TODAY) && data.days[TODAY] === undefined) {
    var openAtToday = function () { if (view === 'Month' && scrollY < 5) goToday(true); };
    openAtToday(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(openAtToday);
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !DEMO) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
