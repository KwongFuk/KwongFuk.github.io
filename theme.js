/* Homepage themes.
   Auto mode follows the date and clock in US Eastern time (America/New_York):
     seasons  spring Mar–May · summer Jun–Aug · autumn Sep–Nov · winter Dec–Feb
     holidays Lunar New Year (eve → +14 days) · Halloween (Oct 24–31) · Thanksgiving (Mon–Sun of its week) · Christmas (Dec 20 – Jan 1)
     time     morning 05–11 · noon 11–17 · evening 17–05 (dark)
   Visitors can override theme, time of day and eye-care in the Theme menu (remembered in this browser).
   Preview with ?theme=<name>&time=<morning|noon|evening>&eye=on&weather=<snow|rain|clear>. */
(function () {
  var root = document.documentElement, q = new URLSearchParams(location.search);
  var THEMES = ['auto', 'default', 'spring', 'summer', 'autumn', 'winter', 'lny', 'halloween', 'thanksgiving', 'christmas'];
  var LABEL = { auto: 'Auto', default: 'Classic', spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter',
    lny: 'Lunar New Year', halloween: 'Halloween', thanksgiving: 'Thanksgiving', christmas: 'Christmas',
    morning: 'Morning', noon: 'Noon', evening: 'Evening', on: 'On', off: 'Off' };
  var GREET = { lny: '🧧 Happy Lunar New Year', halloween: '🎃 Happy Halloween', thanksgiving: '🦃 Happy Thanksgiving',
    christmas: "🎄 Season's Greetings & Happy New Year" };
  var LNY = { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11', 2033: '01-31', 2034: '02-19', 2035: '02-08' };

  // ---- clock in US Eastern time ----
  function eastern() {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { y: p.year, m: p.month, d: p.day, h: p.hour % 24 };
  }
  function dayNum(y, m, d) { return Date.UTC(y, m - 1, d) / 864e5; }
  function autoTheme(t) {
    var n = dayNum(t.y, t.m, t.d);
    var l = LNY[t.y]; if (l) { var s = dayNum(t.y, +l.slice(0, 2), +l.slice(3)); if (n >= s - 1 && n <= s + 14) return 'lny'; }
    if ((t.m === 12 && t.d >= 20) || (t.m === 1 && t.d === 1)) return 'christmas';
    if (t.m === 10 && t.d >= 24) return 'halloween';
    if (t.m === 11) {                                   // 4th Thursday of November, Mon..Sun around it
      var first = new Date(Date.UTC(t.y, 10, 1)).getUTCDay(), th = 1 + ((4 - first + 7) % 7) + 21;
      if (t.d >= th - 3 && t.d <= th + 3) return 'thanksgiving';
    }
    return t.m <= 2 || t.m === 12 ? 'winter' : t.m <= 5 ? 'spring' : t.m <= 8 ? 'summer' : 'autumn';
  }
  function autoTime(t) { return t.h >= 5 && t.h < 11 ? 'morning' : t.h >= 11 && t.h < 17 ? 'noon' : 'evening'; }

  // ---- preferences ----
  var pref = { theme: 'auto', time: 'auto', eye: 'off' };
  try { var sv = JSON.parse(localStorage.getItem('gg-theme') || '{}'); for (var k in pref) if (sv[k]) pref[k] = sv[k]; } catch (e) {}
  ['theme', 'time', 'eye'].forEach(function (k) { if (q.get(k)) pref[k] = q.get(k); });
  function save() { try { localStorage.setItem('gg-theme', JSON.stringify(pref)); } catch (e) {} }

  var cur = {};
  function apply() {
    var t = eastern();
    cur.auto = autoTheme(t); cur.autoTime = autoTime(t);
    cur.theme = pref.theme === 'auto' || THEMES.indexOf(pref.theme) < 0 ? cur.auto : pref.theme;
    cur.time = pref.time === 'auto' || !LABEL[pref.time] ? cur.autoTime : pref.time;
    cur.eye = pref.eye === 'on';
    root.dataset.themeName = cur.theme;
    root.dataset.time = cur.time;
    if (cur.eye) root.dataset.eye = 'on'; else delete root.dataset.eye;
    if (GREET[cur.theme] && !cur.eye) root.dataset.greet = cur.theme; else delete root.dataset.greet;
    var g = document.querySelector('.greet'); if (g) g.textContent = GREET[cur.theme] || '';
    syncPanel(t); fx.set(cur.eye ? 'none' : particleFor(cur.theme, cur.time));
  }
  function particleFor(th, tm) {
    if (th === 'winter' || th === 'christmas') return 'snow';
    if (th === 'spring') return 'petals';
    if (th === 'autumn' || th === 'thanksgiving') return 'leaves';
    if (th === 'lny') return 'gold';
    if (th === 'summer' || th === 'halloween') return tm === 'evening' ? 'fireflies' : 'none';
    return 'none';
  }

  // ---- picker ----
  function syncPanel(t) {
    document.querySelectorAll('.chips').forEach(function (box) {
      box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', pref[box.dataset.key] === b.dataset.v ? 'true' : 'false'); });
    });
    var now = document.getElementById('tnow');
    if (now) now.textContent = 'Auto right now: ' + LABEL[cur.auto] + ' · ' + LABEL[cur.autoTime] + ' (US Eastern, ' + String(t.h).padStart(2, '0') + ':00)';
  }
  function buildPanel() {
    var opts = { theme: THEMES, time: ['auto', 'morning', 'noon', 'evening'], eye: ['off', 'on'] };
    document.querySelectorAll('.chips').forEach(function (box) {
      opts[box.dataset.key].forEach(function (v) {
        var b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.textContent = LABEL[v];
        b.addEventListener('click', function () { pref[box.dataset.key] = v; save(); apply(); });
        box.appendChild(b);
      });
    });
    var btn = document.getElementById('tbtn'), panel = document.getElementById('tpanel');
    if (!btn || !panel) return;
    var open = function (o) { panel.hidden = !o; btn.setAttribute('aria-expanded', o ? 'true' : 'false'); };
    btn.addEventListener('click', function (e) { e.stopPropagation(); open(panel.hidden); });
    panel.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function () { open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
  }

  // ---- particles: snow / petals / leaves / gold / fireflies ----
  var fx = (function () {
    var c, ctx, W, H, dpr, parts = [], kind = 'none', raf = 0, density = 1;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var PAL = { snow: null, petals: ['#f7b6cf', '#f9cadb', '#f29bbd'], leaves: ['#d9692b', '#c2461f', '#e09a2d', '#a8541c'],
      gold: ['#e6b422', '#d4252f', '#f2c94c'], fireflies: ['#ffe98a'] };
    function ensure() {
      if (c) return true; if (!document.body) return false;
      c = document.createElement('canvas'); c.id = 'fx'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
      ctx = c.getContext('2d'); size(); addEventListener('resize', function () { size(); seed(); });
      document.addEventListener('visibilitychange', function () { document.hidden ? stop() : run(); });
      return true;
    }
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr; }
    function base() { return { snow: 110, petals: 34, leaves: 26, gold: 40, fireflies: 22 }[kind] || 0; }
    function seed() {
      parts = []; var n = Math.round(base() * Math.min(1, innerWidth / 1300 + .35) * density), pal = PAL[kind];
      for (var i = 0; i < n; i++) parts.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.6 + .7) * dpr,
        s: (Math.random() * .5 + .25) * dpr, w: Math.random() * 6.28, a: Math.random() * 6.28, col: pal ? pal[i % pal.length] : null });
    }
    function snowCol() { return root.dataset.time === 'evening' ? 'rgba(220,228,255,.55)' : 'rgba(120,140,200,.35)'; }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (kind === 'fireflies') {
          p.w += .02; p.x += Math.cos(p.w) * .4 * dpr; p.y += Math.sin(p.w * .7) * .3 * dpr;
          if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
          ctx.globalAlpha = .35 + .35 * Math.sin(p.w * 2); ctx.fillStyle = p.col;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.3, 0, 6.283); ctx.fill(); continue;
        }
        p.y += kind === 'snow' ? p.s : p.s * 1.2; p.w += .012; p.a += .02; p.x += Math.sin(p.w) * (kind === 'snow' ? .3 : .7) * dpr;
        if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; }
        if (kind === 'snow') { ctx.globalAlpha = 1; ctx.fillStyle = snowCol(); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); continue; }
        ctx.globalAlpha = kind === 'gold' ? .55 : .5; ctx.fillStyle = p.col;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
        ctx.beginPath();
        if (kind === 'gold') ctx.rect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2);
        else ctx.ellipse(0, 0, p.r * (kind === 'leaves' ? 3.2 : 2.6), p.r * (kind === 'leaves' ? 1.5 : 1.6), 0, 0, 6.283);
        ctx.fill(); ctx.restore();
      }
      ctx.globalAlpha = 1; raf = requestAnimationFrame(draw);
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; if (ctx) ctx.clearRect(0, 0, W, H); }
    function run() { if (!raf && kind !== 'none' && !document.hidden) draw(); }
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

  // ---- current weather in Clemson, SC (Open-Meteo, no key): only changes particle density ----
  function weather() {
    var f = q.get('weather'), use = function (w) { root.dataset.weather = w; fx.density(w === 'snow' ? 1.8 : w === 'rain' ? .4 : 1); };
    if (f) return use(f);
    if (!window.fetch) return;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=34.68&longitude=-82.84&current=weather_code')
      .then(function (r) { return r.json(); })
      .then(function (j) { var c = j && j.current ? j.current.weather_code : 0;
        use((c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95 ? 'rain' : 'clear'); })
      .catch(function () {});
  }

  apply();                                               // set attributes before first paint
  document.addEventListener('DOMContentLoaded', function () { buildPanel(); apply(); weather(); });
  setInterval(apply, 5 * 60 * 1000);                     // morning → noon → evening while the page stays open
})();
