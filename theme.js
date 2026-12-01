/* Picks the homepage theme from the visitor's local date (season + holiday), the current weather in Clemson, SC,
   and the black & white toggle. Preview any theme with ?theme=winter | christmas | default | mono, and ?weather=snow|rain|clear. */
(function () {
  var root = document.documentElement;
  var q = new URLSearchParams(location.search);

  // ---- season & holiday from the date ----
  var now = new Date(), m = now.getMonth() + 1, d = now.getDate();
  var season = (m === 12 || m <= 2) ? 'winter' : 'default';          // spring / summer / autumn themes come later
  var holiday = ((m === 12 && d >= 20) || (m === 1 && d === 1)) ? 'christmas' : 'none';

  var forced = q.get('theme');
  if (forced === 'winter') { season = 'winter'; holiday = 'none'; }
  if (forced === 'christmas') { season = 'winter'; holiday = 'christmas'; }
  if (forced === 'default') { season = 'default'; holiday = 'none'; }
  root.dataset.season = season;
  root.dataset.holiday = holiday;

  // ---- black & white toggle (remembered per visitor) ----
  var mono = false;
  try { mono = localStorage.getItem('gg-mono') === 'on'; } catch (e) {}
  if (forced === 'mono') mono = true;
  var setMono = function (on) {
    mono = on;
    if (on) root.dataset.mono = 'on'; else delete root.dataset.mono;
    var b = document.getElementById('modebtn');
    if (b) { b.textContent = on ? 'Color' : 'B&W'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    try { localStorage.setItem('gg-mono', on ? 'on' : 'off'); } catch (e) {}
    if (window.__snow) window.__snow(!on && season === 'winter');
  };
  if (mono) root.dataset.mono = 'on';

  document.addEventListener('DOMContentLoaded', function () {
    var b = document.getElementById('modebtn');
    if (b) b.addEventListener('click', function () { setMono(!mono); });
    setMono(mono);
    if (season === 'winter') startSnow();
    weather();
  });

  // ---- light snowfall in winter; heavier when it is actually snowing in Clemson ----
  var density = 0.5;
  function startSnow() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('canvas'); c.id = 'snow'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), W, H, dpr, flakes = [], running = false, raf;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr;
    }
    function make(n) {
      flakes = [];
      for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.8 + .6) * dpr, s: (Math.random() * .5 + .25) * dpr, w: Math.random() * Math.PI * 2 });
    }
    function color() {
      var dark = matchMedia('(prefers-color-scheme: dark)').matches;
      return dark ? 'rgba(220,228,255,.55)' : 'rgba(120,140,200,.35)';
    }
    function tick() {
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = color();
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i]; f.y += f.s; f.w += .01; f.x += Math.sin(f.w) * .3 * dpr;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    }
    function count() { return Math.round(Math.min(160, innerWidth / 14) * density); }
    window.__snow = function (on) {
      if (on && !running) { running = true; c.style.display = ''; tick(); }
      if (!on && running) { running = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); c.style.display = 'none'; }
    };
    window.__snowDensity = function (k) { density = k; make(count()); };
    size(); make(count());
    addEventListener('resize', function () { size(); make(count()); });
    document.addEventListener('visibilitychange', function () { window.__snow(!document.hidden && !mono); });
    window.__snow(!mono);
  }

  // ---- current weather in Clemson, SC (Open-Meteo, no key); only changes snow density and a data attribute ----
  function apply(w) {
    root.dataset.weather = w;
    if (window.__snowDensity) window.__snowDensity(w === 'snow' ? 1.6 : w === 'rain' ? .25 : .5);
  }
  function weather() {
    var f = q.get('weather');
    if (f) { apply(f); return; }
    if (!window.fetch) return;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=34.68&longitude=-82.84&current=weather_code')
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var c = j && j.current ? j.current.weather_code : 0;
        apply((c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95 ? 'rain' : 'clear');
      })
      .catch(function () {});
  }
})();
