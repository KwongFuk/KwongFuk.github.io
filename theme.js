/* Homepage themes — automatic only, no visitor controls.
   Everything follows the date and clock in US Eastern time (America/New_York).
     seasons   spring Mar–May · summer Jun–Aug · autumn Sep–Nov · winter Dec–Feb
     Chinese   春节 Spring Festival (eve → +12) · 元宵 Lantern (+13 → +15) · 端午 Dragon Boat · 七夕 Qixi · 中秋 Mid-Autumn · 重阳 Double Ninth
     US        New Year (Dec 31 – Jan 2) · Valentine's (Feb 13–14) · St. Patrick's (Mar 16–17) · Fourth of July (Jul 2–4)
               · Halloween (Oct 24–31) · Thanksgiving (its Mon–Sun) · Christmas (Dec 20–30)
     time      morning 05–11 · noon 11–17 · evening 17–05 (dark)
   Visitors only get a light/dark button (🌙/☀️); it holds until the next automatic morning/noon/evening change.
   Internal control: edit CONFIG below, or preview privately with ?preview=<theme>[,<morning|noon|evening>][,eye] (not saved). */
(function () {
  var CONFIG = { theme: null, time: null, eye: false };   // e.g. { theme: 'midautumn', time: 'evening', eye: false }

  var root = document.documentElement, q = new URLSearchParams(location.search);

  // Spring Festival: published dates (ICU's Chinese calendar is a day off in 2027 and 2030).
  var LNY = { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11', 2033: '01-31', 2034: '02-19', 2035: '02-08' };
  // Other lunar festivals (lunar 5/5, 7/7, 8/15, 9/9), generated with ICU for Asia/Shanghai; windows below absorb a one-day error.
  var LUNAR = {"2026":{"dragonboat":"06-19","qixi":"08-19","midautumn":"09-25","doubleninth":"10-18"},"2027":{"dragonboat":"06-09","qixi":"08-08","midautumn":"09-15","doubleninth":"10-08"},"2028":{"dragonboat":"05-28","qixi":"08-26","midautumn":"10-03","doubleninth":"10-26"},"2029":{"dragonboat":"06-16","qixi":"08-16","midautumn":"09-22","doubleninth":"10-16"},"2030":{"dragonboat":"06-05","qixi":"08-05","midautumn":"09-12","doubleninth":"10-05"},"2031":{"dragonboat":"06-24","qixi":"08-24","midautumn":"10-01","doubleninth":"10-24"},"2032":{"dragonboat":"06-12","qixi":"08-12","midautumn":"09-19","doubleninth":"10-12"},"2033":{"dragonboat":"06-01","qixi":"08-01","midautumn":"09-08","doubleninth":"10-01"},"2034":{"dragonboat":"06-20","qixi":"08-20","midautumn":"09-27","doubleninth":"10-20"},"2035":{"dragonboat":"06-10","qixi":"08-10","midautumn":"09-16","doubleninth":"10-09"}};
  var WINDOW = { dragonboat: [-2, 1], qixi: [-1, 1], midautumn: [-3, 2], doubleninth: [-1, 1] };

  var GREET = {
    lny: '🧧 Happy Lunar New Year · 新春快乐', lantern: '🏮 Happy Lantern Festival · 元宵节快乐',
    dragonboat: '🐉 Happy Dragon Boat Festival · 端午安康', qixi: '🌌 Happy Qixi Festival · 七夕快乐',
    midautumn: '🥮 Happy Mid-Autumn Festival · 中秋快乐', doubleninth: '🌼 Double Ninth Festival · 重阳安康',
    newyear: '🎆 Happy New Year', valentine: "💝 Happy Valentine's Day", stpatrick: "☘️ Happy St. Patrick's Day",
    july4: '🎆 Happy Fourth of July', halloween: '🎃 Happy Halloween', thanksgiving: '🦃 Happy Thanksgiving',
    christmas: "🎄 Season's Greetings"
  };

  function eastern() {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { y: p.year, m: p.month, d: p.day, h: p.hour % 24 };
  }
  function dn(y, md) { return Date.UTC(y, +md.slice(0, 2) - 1, +md.slice(3)) / 864e5; }
  function autoTheme(t) {
    var n = Date.UTC(t.y, t.m - 1, t.d) / 864e5, md = function (m, d) { return t.m === m && t.d === d; };
    // Chinese festivals first (the Spring Festival window can start in late January of the same year)
    if (LNY[t.y]) { var s = dn(t.y, LNY[t.y]); if (n >= s - 1 && n <= s + 12) return 'lny'; if (n >= s + 13 && n <= s + 15) return 'lantern'; }
    var L = LUNAR[t.y];
    if (L) for (var k in WINDOW) { var c = dn(t.y, L[k]); if (n >= c + WINDOW[k][0] && n <= c + WINDOW[k][1]) return k; }
    // US holidays
    if (md(12, 31) || (t.m === 1 && t.d <= 2)) return 'newyear';
    if (t.m === 12 && t.d >= 20) return 'christmas';
    if (t.m === 2 && (t.d === 13 || t.d === 14)) return 'valentine';
    if (t.m === 3 && (t.d === 16 || t.d === 17)) return 'stpatrick';
    if (t.m === 7 && t.d >= 2 && t.d <= 4) return 'july4';
    if (t.m === 10 && t.d >= 24) return 'halloween';
    if (t.m === 11) { var first = new Date(Date.UTC(t.y, 10, 1)).getUTCDay(), th = 1 + ((4 - first + 7) % 7) + 21; if (t.d >= th - 3 && t.d <= th + 3) return 'thanksgiving'; }
    return t.m <= 2 || t.m === 12 ? 'winter' : t.m <= 5 ? 'spring' : t.m <= 8 ? 'summer' : 'autumn';
  }
  function autoTime(t) { return t.h >= 5 && t.h < 11 ? 'morning' : t.h >= 11 && t.h < 17 ? 'noon' : 'evening'; }

  // ---------- corner art for the hero (inline SVG, decorative only) ----------
  var ART = {
    spring: '<path d="M20 140 C60 110 90 90 140 30" stroke="#8a5a3c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M80 98 C92 84 104 82 118 84" stroke="#8a5a3c" stroke-width="3.5" fill="none"/>' + flower(140, 30, '#f6a7c6') + flower(118, 84, '#f9c3d8') + flower(60, 112, '#f28fb6') + flower(96, 66, '#fbd3e2'),
    summer: '<g stroke="#f2b51b" stroke-width="5" stroke-linecap="round">' + rays(80, 80, 44, 62, 12) + '</g><circle cx="80" cy="80" r="34" fill="#ffcf3f"/><circle cx="80" cy="80" r="34" fill="none" stroke="#f2a81b" stroke-width="3"/>',
    autumn: leaf(80, 78, 1.25, '#d9632b', 20) + leaf(122, 122, .6, '#e09a2d', -30),
    winter: snowflake(80, 80, 56, '#7f9be0'),
    lny: lantern(50, 18, 1) + lantern(118, 30, .85) + '<g transform="translate(80 118) rotate(45)"><rect x="-26" y="-26" width="52" height="52" rx="4" fill="#d01c36"/></g><text x="80" y="131" text-anchor="middle" font-size="34" font-family="serif" fill="#f7d26a" font-weight="700">福</text>',
    lantern: '<circle cx="118" cy="44" r="30" fill="#fbe7a6" opacity=".9"/>' + lantern(40, 10, .9) + lantern(84, 40, .75) + lantern(128, 88, .6),
    dragonboat: '<path d="M14 112 Q80 132 146 108 L136 120 Q80 140 24 122 Z" fill="#b83a2a"/><path d="M146 108 q10 -20 -2 -30 q-6 8 -14 8 q8 10 16 22z" fill="#2f8a4e"/><circle cx="140" cy="88" r="2.5" fill="#fff"/><g stroke="#3a7fb8" stroke-width="3" fill="none" stroke-linecap="round"><path d="M8 140 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0"/><path d="M20 152 q12 -8 24 0 t24 0 t24 0 t24 0 t24 0"/></g><g stroke="#6b4a2b" stroke-width="2.5"><line x1="50" y1="100" x2="38" y2="126"/><line x1="80" y1="102" x2="68" y2="128"/><line x1="110" y1="100" x2="98" y2="126"/></g><path d="M30 58 L48 18 L66 58 Z" fill="#4f9e5c" stroke="#2f7a3e" stroke-width="2" stroke-linejoin="round"/><path d="M48 18 L44 58" stroke="#2f7a3e" stroke-width="1.5"/><path d="M36 44 L61 44" stroke="#c9a25a" stroke-width="4"/>',
    qixi: '<path d="M20 110 Q80 40 140 110" stroke="#c9b6ff" stroke-width="3" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/>' + star(22, 112, 9, '#ffe48a') + star(138, 112, 9, '#ffe48a') + heart(80, 62, .8, '#ff8fbd') + '<g fill="#e9e3ff">' + dots([[40, 30], [120, 24], [96, 140], [30, 64], [148, 56]]) + '</g>',
    midautumn: '<circle cx="84" cy="74" r="56" fill="#f9dc8a"/><circle cx="84" cy="74" r="56" fill="none" stroke="#f0c15a" stroke-width="3"/><g fill="#efc96c" opacity=".7"><circle cx="66" cy="58" r="8"/><circle cx="104" cy="92" r="6"/><circle cx="98" cy="54" r="4"/></g><g fill="#fffaf0"><ellipse cx="72" cy="104" rx="13" ry="10"/><circle cx="82" cy="94" r="7"/><ellipse cx="80" cy="80" rx="2.6" ry="9" transform="rotate(-12 80 80)"/><ellipse cx="86" cy="81" rx="2.6" ry="9" transform="rotate(10 86 81)"/><circle cx="60" cy="104" r="3.5"/></g><circle cx="84" cy="93" r="1.2" fill="#c98a8a"/><circle cx="36" cy="140" r="16" fill="#c9893b"/><circle cx="36" cy="140" r="10" fill="none" stroke="#e6b56a" stroke-width="2"/>',
    doubleninth: '<path d="M0 150 L46 92 L74 122 L104 78 L160 150 Z" fill="#9db6a0"/><path d="M46 92 L56 104 L38 104 Z M104 78 L116 94 L94 94 Z" fill="#fff" opacity=".8"/>' + mum(108, 42, '#f2b819') + mum(52, 46, '#f6cf4a', .7),
    newyear: '<g stroke-linecap="round" stroke-width="3">' + burst(56, 56, 34, '#f2c94c') + burst(118, 92, 26, '#c9a3ff') + '</g><text x="80" y="150" text-anchor="middle" font-size="26" font-family="Fredoka,sans-serif" font-weight="700" fill="#e0b021" class="yr">2027</text>',
    valentine: heart(84, 78, 1.6, '#e04a7a') + heart(36, 40, .6, '#f7a6c2') + heart(132, 132, .5, '#f7a6c2'),
    stpatrick: shamrock(80, 76, 1.3, '#2f9e55') + '<path d="M80 96 q4 30 -10 54" stroke="#2f9e55" stroke-width="6" fill="none" stroke-linecap="round"/>',
    july4: '<g stroke-linecap="round" stroke-width="3">' + burst(54, 60, 34, '#d6303a') + burst(118, 96, 30, '#2f55c4') + '</g>' + star(118, 30, 12, '#d6303a') + star(40, 128, 10, '#2f55c4'),
    halloween: '<circle cx="124" cy="36" r="22" fill="#fbe6a2"/><path d="M42 70 q-8 -6 -20 -2 q6 4 6 10 q-8 2 -12 8 q10 -2 16 2 q4 -8 10 -8 q6 0 10 8 q6 -4 16 -2 q-4 -6 -12 -8 q0 -6 6 -10 q-12 -4 -20 2z" fill="#3b2a4f"/><ellipse cx="88" cy="118" rx="44" ry="34" fill="#ef7d1a"/><ellipse cx="88" cy="118" rx="20" ry="34" fill="none" stroke="#d8650f" stroke-width="3"/><rect x="84" y="78" width="8" height="12" rx="2" fill="#5b7d2e"/><path d="M70 110 l8 -8 l8 8 z M92 110 l8 -8 l8 8 z" fill="#3b2a4f"/><path d="M70 126 q18 12 36 0 l-6 6 l-6 -4 l-6 4 l-6 -4 l-6 4 z" fill="#3b2a4f"/>',
    thanksgiving: leaf(58, 56, .8, '#c2461f', -20) + leaf(116, 50, .65, '#e09a2d', 25) + '<ellipse cx="88" cy="122" rx="46" ry="30" fill="#e8892a"/><ellipse cx="88" cy="122" rx="22" ry="30" fill="none" stroke="#c96f17" stroke-width="3"/><path d="M88 92 q4 -10 12 -12" stroke="#5b7d2e" stroke-width="5" fill="none" stroke-linecap="round"/>',
    christmas: '<path d="M80 18 L128 90 H104 L136 136 H24 L56 90 H32 Z" fill="#2f8a4e"/><rect x="72" y="136" width="16" height="16" fill="#8a5a3c"/>' + star(80, 16, 11, '#f2c94c') + '<g>' + dots([[62, 70, '#d6303a'], [98, 76, '#f2c94c'], [70, 104, '#4a7fe0'], [108, 116, '#d6303a'], [50, 124, '#f2c94c'], [88, 96, '#fff']], 4.5) + '</g>'
  };
  function flower(x, y, c) { var s = ''; for (var i = 0; i < 5; i++) { var a = i * 72 * Math.PI / 180; s += '<circle cx="' + (x + Math.cos(a) * 8).toFixed(1) + '" cy="' + (y + Math.sin(a) * 8).toFixed(1) + '" r="7.5" fill="' + c + '"/>'; } return s + '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#f2c94c"/>'; }
  function rays(x, y, r1, r2, n) { var s = ''; for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; s += '<line x1="' + (x + Math.cos(a) * r1).toFixed(1) + '" y1="' + (y + Math.sin(a) * r1).toFixed(1) + '" x2="' + (x + Math.cos(a) * r2).toFixed(1) + '" y2="' + (y + Math.sin(a) * r2).toFixed(1) + '"/>'; } return s; }
  function leaf(x, y, k, c, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + k + ')"><path d="M0 -44 L10 -22 L30 -30 L24 -8 L44 -2 L24 10 L30 26 L8 18 L4 40 L0 34 L-4 40 L-8 18 L-30 26 L-24 10 L-44 -2 L-24 -8 L-30 -30 L-10 -22 Z" fill="' + c + '"/><path d="M0 -30 V44" stroke="#8a3a12" stroke-width="2.5"/></g>'; }
  function snowflake(x, y, r, c) { var s = '<g stroke="' + c + '" stroke-width="5" stroke-linecap="round" fill="none">'; for (var i = 0; i < 6; i++) { var a = i * 60; s += '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')"><line x1="0" y1="0" x2="0" y2="-' + r + '"/><path d="M-12 -' + (r - 22) + ' L0 -' + (r - 10) + ' L12 -' + (r - 22) + '"/><path d="M-9 -' + (r - 40) + ' L0 -' + (r - 30) + ' L9 -' + (r - 40) + '"/></g>'; } return s + '</g>'; }
  function lantern(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><line x1="0" y1="-20" x2="0" y2="0" stroke="#8a5a3c" stroke-width="2"/><rect x="-10" y="0" width="20" height="6" rx="2" fill="#e0a82e"/><ellipse cx="0" cy="30" rx="26" ry="25" fill="#d61f36"/><path d="M0 5 V55 M-13 8 Q-20 30 -13 52 M13 8 Q20 30 13 52" stroke="#f2b8a0" stroke-width="1.5" fill="none" opacity=".7"/><rect x="-10" y="53" width="20" height="6" rx="2" fill="#e0a82e"/><path d="M-4 59 V78 M0 59 V80 M4 59 V78" stroke="#e0a82e" stroke-width="2"/></g>'; }
  function star(x, y, r, c) { var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p.push((x + Math.cos(a) * rr).toFixed(1) + ',' + (y + Math.sin(a) * rr).toFixed(1)); } return '<polygon points="' + p.join(' ') + '" fill="' + c + '"/>'; }
  function heart(x, y, k, c) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M0 14 C-28 -6 -20 -30 0 -16 C20 -30 28 -6 0 14 Z" fill="' + c + '"/>'; }
  function dots(arr, r) { return arr.map(function (d) { return '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="' + (r || 2) + '"' + (d[2] ? ' fill="' + d[2] + '"' : '') + '/>'; }).join(''); }
  function mum(x, y, c, k) { k = k || 1; var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">'; for (var i = 0; i < 16; i++) s += '<ellipse cx="0" cy="-18" rx="4.5" ry="14" fill="' + c + '" transform="rotate(' + (i * 22.5) + ')"/>'; return s + '<circle r="8" fill="#e08a12"/></g>'; }
  function shamrock(x, y, k, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="' + c + '">' + heart(0, -16, .75, c) + '<g transform="rotate(120)">' + heart(0, -16, .75, c) + '</g><g transform="rotate(240)">' + heart(0, -16, .75, c) + '</g></g>'; }
  function burst(x, y, r, c) { var s = '<g stroke="' + c + '">'; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; s += '<line x1="' + (x + Math.cos(a) * r * .35).toFixed(1) + '" y1="' + (y + Math.sin(a) * r * .35).toFixed(1) + '" x2="' + (x + Math.cos(a) * r).toFixed(1) + '" y2="' + (y + Math.sin(a) * r).toFixed(1) + '"/>'; } return s + '</g>'; }

  // ---------- particles per theme ----------
  var PARTICLES = { spring: 'petals', summer: ['none', 'fireflies'], autumn: 'leaves', winter: 'snow', christmas: 'snow',
    lny: ['gold', 'fireworks'], lantern: 'skylanterns', dragonboat: 'bamboo', qixi: ['hearts', 'stars'], midautumn: ['osmanthus', 'skylanterns'],
    doubleninth: 'mums', newyear: 'fireworks', valentine: 'hearts', stpatrick: 'shamrocks', july4: ['stars', 'fireworks'],
    halloween: ['leaves', 'bats'], thanksgiving: 'leaves', default: 'none' };
  function particleFor(th, tm) { var p = PARTICLES[th] || 'none'; return Array.isArray(p) ? p[tm === 'evening' ? 1 : 0] : p; }

  var cur = {};
  function apply() {
    var t = eastern(), pv = (q.get('preview') || '').split(',');
    var theme = CONFIG.theme || (ART[pv[0]] || pv[0] === 'default' ? pv[0] : null) || autoTheme(t);
    var time = CONFIG.time || (['morning', 'noon', 'evening'].indexOf(pv[1]) >= 0 ? pv[1] : null) || autoTime(t);
    // visitor's light/dark button: lasts until the automatic time of day changes, then auto takes over again
    var ov = readOverride(t) || memo;
    if (ov === 'dark' && time !== 'evening') time = 'evening';
    if (ov === 'light' && time === 'evening') time = 'noon';
    var eye = CONFIG.eye || pv.indexOf('eye') >= 0;
    if (theme === cur.theme && time === cur.time && eye === cur.eye) return;
    cur = { theme: theme, time: time, eye: eye };
    root.dataset.themeName = theme; root.dataset.time = time;
    if (eye) root.dataset.eye = 'on'; else delete root.dataset.eye;
    if (GREET[theme] && !eye) root.dataset.greet = theme; else delete root.dataset.greet;
    decorate(t); fx.set(eye ? 'none' : particleFor(theme, time)); syncBtn();
  }
  function stamp(t) { return t.y + '-' + t.m + '-' + t.d + '-' + autoTime(t); }
  function readOverride(t) {
    try { var o = JSON.parse(localStorage.getItem('gg-scheme') || 'null'); if (o && o.at === stamp(t)) return o.mode; localStorage.removeItem('gg-scheme'); } catch (e) {}
    return null;
  }
  function syncBtn() {
    var b = document.getElementById('dm'); if (!b) return;
    var dark = cur.time === 'evening';
    b.textContent = dark ? '☀️' : '🌙';
    b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    b.title = b.getAttribute('aria-label');
  }
  function toggleScheme() {
    var t = eastern(), mode = cur.time === 'evening' ? 'light' : 'dark';
    var auto = autoTime(t) === 'evening' ? 'dark' : 'light';
    try { if (mode === auto) localStorage.removeItem('gg-scheme'); else localStorage.setItem('gg-scheme', JSON.stringify({ mode: mode, at: stamp(t) })); } catch (e) {}
    if (mode !== auto && !readOverride(t)) memo = mode;          // storage blocked: keep the choice for this page view
    else memo = null;
    cur = {}; apply();
  }
  var memo = null;
  function decorate(t) {
    var hero = document.querySelector('.hero'); if (!hero) return;
    var g = hero.querySelector('.greet'); if (g) g.textContent = GREET[cur.theme] || '';
    var art = hero.querySelector('.art');
    if (!art) { art = document.createElement('div'); art.className = 'art'; art.setAttribute('aria-hidden', 'true'); hero.appendChild(art); }
    var svg = ART[cur.theme];
    art.innerHTML = svg && !cur.eye ? '<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">' + svg + '</svg>' : '';
    var yr = art.querySelector('.yr'); if (yr) yr.textContent = t.m === 12 ? t.y + 1 : t.y;
    hero.classList.toggle('has-art', !!art.innerHTML);
    var sky = hero.querySelector('.sky');
    if (!sky) { sky = document.createElement('div'); sky.className = 'sky'; sky.setAttribute('aria-hidden', 'true'); hero.insertBefore(sky, hero.firstChild);
      for (var i = 0; i < 14; i++) { var s = document.createElement('i'); s.style.left = (Math.random() * 96 + 2) + '%'; s.style.top = (Math.random() * 90 + 2) + '%'; s.style.animationDelay = (Math.random() * 4).toFixed(2) + 's'; sky.appendChild(s); } }
  }

  // ---------- particle engine ----------
  var fx = (function () {
    var c, ctx, W, H, dpr, parts = [], booms = [], kind = 'none', raf = 0, density = 1, last = 0;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var COL = { petals: ['#f7b6cf', '#f9cadb', '#f29bbd'], leaves: ['#d9692b', '#c2461f', '#e09a2d', '#a8541c'], gold: ['#e6b422', '#d4252f', '#f2c94c'],
      fireflies: ['#ffe98a'], hearts: ['#f27aa6', '#f7a6c2', '#e04a7a'], stars: ['#fff3b0', '#e9e3ff'], osmanthus: ['#f5b92e', '#f8cf5a'],
      skylanterns: ['#ffb347', '#ff9a3c'], bamboo: ['#5fae6a', '#3f8f4f', '#86c48d'], mums: ['#f2b819', '#f6cf4a'], shamrocks: ['#2f9e55', '#4cb96e'],
      bats: ['#3b2a4f'], fireworks: ['#f2c94c', '#ff7a8a', '#8fb3ff', '#b995ff', '#7fe0b0'] };
    var COUNT = { snow: 110, petals: 34, leaves: 26, gold: 40, fireflies: 22, hearts: 22, stars: 50, osmanthus: 60, skylanterns: 14, bamboo: 24, mums: 30, shamrocks: 22, bats: 8, fireworks: 0 };
    function ensure() {
      if (c) return true; if (!document.body) return false;
      c = document.createElement('canvas'); c.id = 'fx'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
      ctx = c.getContext('2d'); size(); addEventListener('resize', function () { size(); seed(); });
      document.addEventListener('visibilitychange', function () { document.hidden ? stop() : run(); });
      return true;
    }
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr; }
    function seed() {
      parts = []; booms = []; var n = Math.round((COUNT[kind] || 0) * Math.min(1, innerWidth / 1300 + .35) * density), pal = COL[kind];
      for (var i = 0; i < n; i++) parts.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.6 + .7) * dpr,
        s: (Math.random() * .5 + .25) * dpr, w: Math.random() * 6.28, a: Math.random() * 6.28, col: pal ? pal[i % pal.length] : null });
    }
    var rising = { hearts: 1, skylanterns: 1 };
    function draw(ts) {
      ctx.clearRect(0, 0, W, H);
      var dark = root.dataset.time === 'evening';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i]; p.w += .012; p.a += .02;
        if (kind === 'fireflies' || kind === 'stars') {
          if (kind === 'fireflies') { p.w += .01; p.x += Math.cos(p.w) * .4 * dpr; p.y += Math.sin(p.w * .7) * .3 * dpr; }
          wrap(p); ctx.globalAlpha = .25 + .35 * (1 + Math.sin(p.w * 3)) / 2; ctx.fillStyle = p.col;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (kind === 'stars' ? .9 : 1.3), 0, 6.283); ctx.fill(); continue;
        }
        if (kind === 'bats') { p.x += (.8 + p.s) * dpr; p.y += Math.sin(p.w * 2) * .5 * dpr; if (p.x > W + 30) { p.x = -30; p.y = Math.random() * H * .6; } bat(p, ts); continue; }
        var up = rising[kind]; p.y += (up ? -1 : 1) * p.s * (kind === 'snow' ? 1 : kind === 'skylanterns' ? .6 : 1.2);
        p.x += Math.sin(p.w) * (kind === 'snow' ? .3 : .6) * dpr;
        if (!up && p.y > H + 12) { p.y = -12; p.x = Math.random() * W; }
        if (up && p.y < -20) { p.y = H + 20; p.x = Math.random() * W; }
        if (kind === 'snow') { ctx.globalAlpha = 1; ctx.fillStyle = dark ? 'rgba(220,228,255,.55)' : 'rgba(120,140,200,.35)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); continue; }
        ctx.globalAlpha = kind === 'skylanterns' ? (dark ? .8 : .5) : .5; ctx.fillStyle = p.col;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(kind === 'skylanterns' ? Math.sin(p.w) * .1 : p.a); ctx.beginPath();
        var r = p.r;
        if (kind === 'gold') ctx.rect(-r, -r * .6, r * 2, r * 1.2);
        else if (kind === 'osmanthus') { ctx.arc(0, 0, r * .9, 0, 6.283); }
        else if (kind === 'hearts') { ctx.moveTo(0, r * 1.6); ctx.bezierCurveTo(-r * 3.2, -r * .6, -r * 1.4, -r * 3, 0, -r * 1.2); ctx.bezierCurveTo(r * 1.4, -r * 3, r * 3.2, -r * .6, 0, r * 1.6); }
        else if (kind === 'shamrocks') { for (var j = 0; j < 3; j++) { var aa = j * 2.094; ctx.moveTo(Math.cos(aa) * r * 1.6 + r * 1.2, Math.sin(aa) * r * 1.6); ctx.arc(Math.cos(aa) * r * 1.6, Math.sin(aa) * r * 1.6, r * 1.2, 0, 6.283); } }
        else if (kind === 'skylanterns') { ctx.shadowColor = '#ffb347'; ctx.shadowBlur = dark ? 12 * dpr : 0; ctx.moveTo(-r * 2.2, -r * 3); ctx.lineTo(r * 2.2, -r * 3); ctx.lineTo(r * 1.6, r * 3); ctx.lineTo(-r * 1.6, r * 3); ctx.closePath(); }
        else if (kind === 'bamboo') ctx.ellipse(0, 0, r * 4, r * .9, 0, 0, 6.283);
        else if (kind === 'mums') ctx.ellipse(0, 0, r * 2.2, r * .8, 0, 0, 6.283);
        else ctx.ellipse(0, 0, r * (kind === 'leaves' ? 3.2 : 2.6), r * (kind === 'leaves' ? 1.5 : 1.6), 0, 0, 6.283);
        ctx.fill(); ctx.restore();
      }
      if (kind === 'fireworks') fireworks(ts, dark);
      ctx.globalAlpha = 1; raf = requestAnimationFrame(draw);
    }
    function wrap(p) { if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0; }
    function bat(p, ts) {
      var f = Math.sin(ts / 90 + p.a) * .6, s = (6 + p.r * 2) * dpr / 2;
      ctx.globalAlpha = .55; ctx.fillStyle = root.dataset.time === 'evening' ? '#cdb8ff' : '#3b2a4f';
      ctx.beginPath(); ctx.moveTo(p.x, p.y);
      ctx.quadraticCurveTo(p.x - s, p.y - s * f - s * .3, p.x - s * 2, p.y); ctx.quadraticCurveTo(p.x - s, p.y + s * .2, p.x, p.y + s * .4);
      ctx.quadraticCurveTo(p.x + s, p.y + s * .2, p.x + s * 2, p.y); ctx.quadraticCurveTo(p.x + s, p.y - s * f - s * .3, p.x, p.y); ctx.fill();
    }
    function fireworks(ts, dark) {
      if (ts - last > 1300 / density) {
        last = ts; var x = W * (.1 + Math.random() * .8), y = H * (.1 + Math.random() * .35), col = COL.fireworks[Math.floor(Math.random() * 5)];
        for (var i = 0; i < 36; i++) { var a = i * Math.PI / 18, v = (1.2 + Math.random() * 1.4) * dpr; booms.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col: col }); }
      }
      for (var k = booms.length - 1; k >= 0; k--) {
        var b = booms[k]; b.x += b.vx; b.y += b.vy; b.vy += .02 * dpr; b.vx *= .985; b.vy *= .985; b.life -= .012;
        if (b.life <= 0) { booms.splice(k, 1); continue; }
        ctx.globalAlpha = b.life * (dark ? .8 : .45); ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(b.x, b.y, 1.6 * dpr, 0, 6.283); ctx.fill();
      }
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; if (ctx) ctx.clearRect(0, 0, W, H); }
    function run() { if (!raf && kind !== 'none' && !document.hidden) raf = requestAnimationFrame(draw); }
    return {
      set: function (k) {
        if (reduce) k = 'none';
        if (k === kind && (c || k === 'none')) return;
        kind = k; stop();
        if (k === 'none') { if (c) c.style.display = 'none'; return; }
        if (!ensure()) return; c.style.display = ''; seed(); run();
      },
      density: function (x) { density = x; if (c) seed(); }
    };
  })();

  // ---------- current weather in Clemson, SC (Open-Meteo, no key): only scales particle density ----------
  function weather() {
    if (!window.fetch) return;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=34.68&longitude=-82.84&current=weather_code')
      .then(function (r) { return r.json(); })
      .then(function (j) { var c = j && j.current ? j.current.weather_code : 0;
        var w = (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95 ? 'rain' : 'clear';
        root.dataset.weather = w; fx.density(w === 'snow' ? 1.8 : w === 'rain' ? .5 : 1); })
      .catch(function () {});
  }

  try { localStorage.removeItem('gg-theme'); localStorage.removeItem('gg-mono'); } catch (e) {}   // clear choices saved by the old picker
  apply();
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.getElementById('dm'); if (b) b.addEventListener('click', toggleScheme);
    cur = {}; apply(); weather(); visits();
  });

  // ---------- visit counter (Abacus; one hit per browser session, shown only if the request works) ----------
  function visits() {
    var el = document.getElementById('visits'); if (!el || !window.fetch) return;
    var seen = false; try { seen = sessionStorage.getItem('gg-visit') === '1'; } catch (e) {}
    fetch('https://abacus.jasoncameron.dev/' + (seen ? 'get' : 'hit') + '/kwongfuk.github.io/visits')
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || typeof j.value !== 'number' || j.value < 0) return;
        try { sessionStorage.setItem('gg-visit', '1'); } catch (e) {}
        el.querySelector('b').textContent = j.value.toLocaleString('en-US'); el.hidden = false;
      })
      .catch(function () {});
  }
  setInterval(apply, 5 * 60 * 1000);
  window.__autoTheme = autoTheme;
})();
