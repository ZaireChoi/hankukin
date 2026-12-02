/* ASCEND v4.98 — release hardening (2026-12-02). Loaded last. Nothing here changes the rules of the game.
   1) Shader checks off: three.js asked the graphics chip for a compile log after every new material and waited for the answer
      (a stall of tens of ms per material on phones, ~140 materials in a 60-unit battle).
   2) Battle size by device: phones start at a size their chip can hold (30 / 40 / 50 units) and the size follows the frame rate
      measured in the last battles (down under 30 fps, up above 52 fps). PCs are untouched. "?fullsize=1" switches it off.
   3) Error reports: errors used to stay inside the browser (ascend_errlog, 20 lines) and most were swallowed by try/catch.
      Now also collected: errors parked in window.__xxxErr by the add-on files, console.error, files that failed to load,
      lost graphics context, failed saves. They are sent in small batches to /api/ascend-log (received by functions/api/ascend-log.js at the repository root)
      and can be read on the device: tap the version label 5 times.
   4) Saves: a failed save (storage full / blocked) is no longer silent: old logs are cleared, the save is retried and the player
      is told if it still fails. The browser is asked to keep the storage (so it is not evicted when the phone runs low). */
(function () {
  'use strict';
  if (window.__ship) return; window.__ship = { v: 498 };
  var SHIP = window.__ship;
  var ko = function () { try { return typeof LANG === 'undefined' || LANG === 'ko'; } catch (e) { return true; } };
  var say = function (k, e, ms) { try { if (typeof toast === 'function') toast(ko() ? k : e, ms || 3200); } catch (er) { } };
  var isPhone = function () { try { return !!window.__phone; } catch (e) { return false; } };
  var inBattle = function () { try { return typeof G !== 'undefined' && !!G && !G.over && !G.paused; } catch (e) { return false; } };
  var qs = ''; try { qs = location.search || ''; } catch (e) { }

  // ------------------------------------------------------------------ 0) text helper for the add-on files
  /* The two-language helper L(ko,en) lives inside the expedition code block, so the add-on files could not reach it: every
     L(...) call there threw "L is not defined" inside a try/catch and its message was simply never shown (low-energy notice of the
     weapon arts, the "enemy reinforcements" announcement, English texts of arena / flight / bounty). */
  try { if (typeof window.L !== 'function') window.L = function (k, e) { try { return LANG === 'en' ? e : k; } catch (x) { return k; } }; } catch (e) { }

  // ------------------------------------------------------------------ 1) renderer
  var rdrDone = false;
  var rdr = function () {
    if (rdrDone) return; var R = window.R3; if (!R || !R.r) return;
    try { if (R.r.debug) R.r.debug.checkShaderErrors = false; rdrDone = true; } catch (e) { rdrDone = true; }
  };

  // ------------------------------------------------------------------ 2) battle size by device
  var CAPKEY = 'asc_perfcap1';
  var baseCap = function () {
    var mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
    return (mem <= 3 || cores <= 4) ? 30 : (mem <= 6 ? 40 : 50);
  };
  var readCap = function () { try { var o = JSON.parse(localStorage.getItem(CAPKEY) || 'null'); if (o && o.cap >= 20 && o.cap <= 60) return o; } catch (e) { } return null; };
  var capNow = function () { if (!isPhone() || /[?&]fullsize=1/.test(qs)) return 0; try { if (typeof P !== 'undefined' && P && P.noSizeCap) return 0; } catch (e) { } var o = readCap(); return o ? o.cap : baseCap(); };
  SHIP.cap = capNow;
  var wrapNM = function () {
    if (SHIP.nm) return; var f = null; try { f = newMatch; } catch (e) { return; } if (typeof f !== 'function') return; SHIP.nm = 1;
    var w = function (size, mode) {
      try { var c = capNow(); if (c && mode !== 'client' && size > c) { SHIP.capped = { from: size, to: c }; size = c; } else SHIP.capped = null; } catch (e) { }
      return f.call(this, size, mode);
    };
    try { newMatch = w; } catch (e) { try { window.newMatch = w; } catch (e2) { } }
  };
  // frame rate of the running battle, one sample a second
  var fN = 0, fT = performance.now(), smp = [], lastG = null;
  var raf = function (t) { fN++; requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  var perfTick = function () {
    var now = performance.now(), fps = fN * 1000 / Math.max(1, now - fT); fN = 0; fT = now;
    var g = null; try { g = (typeof G !== 'undefined') ? G : null; } catch (e) { }
    if (g && inBattle() && !document.hidden && !window.__lsOn) { if (g !== lastG) { lastG = g; smp = []; } if ((g.t || 0) > 8) smp.push(fps); return; }
    if (lastG && (!g || g.over)) {           // battle finished: judge it
      var s = smp.slice().sort(function (a, b) { return a - b; }), n = s.length; lastG = null; smp = [];
      if (n < 20) return; var med = s[n >> 1], low = s[Math.floor(n * .1)];
      SHIP.last = { med: Math.round(med), low: Math.round(low), n: n };
      report('perf', 'med ' + Math.round(med) + ' low ' + Math.round(low) + ' n ' + n + (SHIP.capped ? ' cap ' + SHIP.capped.to : ''));
      if (!isPhone()) return; var o = readCap() || { cap: baseCap(), up: 0 }, c = o.cap;
      if (med < 30) { c = Math.max(20, c - 10); o.up = 0; } else if (med > 52 && SHIP.capped) { o.up = (o.up || 0) + 1; if (o.up >= 2) { c = Math.min(60, c + 10); o.up = 0; } } else o.up = 0;
      o.cap = c; try { localStorage.setItem(CAPKEY, JSON.stringify(o)); } catch (e) { }
    }
  };

  // ------------------------------------------------------------------ 3) error reports
  var LOG = [], seen = {}, sent = 0, QUEUE = [], softVal = {}, cnt = 0;
  var ver = function () { try { var m = (document.querySelector('.ver') || {}).textContent || ''; return (m.match(/v[\d.]+/) || [''])[0]; } catch (e) { return ''; } };
  var scr = function () { try { if (window.__lsOn) return 'expedition'; if (typeof G !== 'undefined' && G) return G.rpg ? 'rpg-battle' : 'battle'; } catch (e) { } return 'menu'; };
  function report(kind, msg) {
    try {
      msg = String(msg == null ? '' : msg).slice(0, 400); var key = kind + '|' + msg.slice(0, 120);
      if (seen[key]) { seen[key]++; return; } seen[key] = 1; if (++cnt > 60) return;      // one line per distinct problem, 60 a session
      var e = { t: Date.now(), k: kind, m: msg, s: scr() }; LOG.push(e); if (LOG.length > 80) LOG.shift(); if (kind !== 'perf' || !sent) QUEUE.push(e);
      try { var a = JSON.parse(localStorage.getItem('ascend_shiplog') || '[]'); a.push(e); while (a.length > 40) a.shift(); localStorage.setItem('ascend_shiplog', JSON.stringify(a)); } catch (x) { }
    } catch (x) { }
  }
  SHIP.report = report; SHIP.log = LOG;
  addEventListener('error', function (e) {
    try {
      var t = e.target;
      if (t && t !== window && t.tagName) { var u = t.src || t.href || ''; if (u && !/[?&]r=\d+$/.test(u)) report('file', t.tagName + ' ' + String(u).replace(location.origin, '').slice(0, 200)); return; }
      report('error', (e.message || '') + ' @' + String(e.filename || '').replace(location.origin, '').replace(/\?.*/, '') + ':' + (e.lineno || '') + ':' + (e.colno || ''));
    } catch (x) { }
  }, true);
  addEventListener('unhandledrejection', function (e) { try { var r = e.reason; report('promise', r && (r.stack || r.message || r)); } catch (x) { } });
  try { var ce = console.error; console.error = function () { try { var a = arguments[0]; report('console', a && (a.stack || a.message || a)); } catch (x) { } return ce.apply(console, arguments); }; } catch (e) { }
  var softScan = function () {            // errors the add-on files parked in window.__somethingErr instead of throwing
    try { for (var k in window) { if (k.charCodeAt(0) !== 95 || !/^__\w*[eE]rr$/.test(k) || k === '__errs') continue; var v = window[k]; if (typeof v !== 'string' || !v || softVal[k] === v) continue; softVal[k] = v; report('soft:' + k, v); } } catch (e) { }
    try { if (window.__saveFail && window.__saveFail !== SHIP.sf) { SHIP.sf = window.__saveFail; saveTrouble(); } } catch (e) { }
  };
  var glHook = function () { try { var c = document.getElementById('gl'); if (!c || c.__shipGl) return; c.__shipGl = 1; c.addEventListener('webglcontextlost', function () { if (!window.__glQuiet) report('gl', 'context lost in ' + scr()); }); c.addEventListener('webglcontextrestored', function () { if (!window.__glQuiet) report('gl', 'context restored'); }); } catch (e) { } };
  var device = function () { var R = window.R3, o = { v: ver(), ua: navigator.userAgent.slice(0, 140), w: innerWidth, h: innerHeight, dpr: +(devicePixelRatio || 1).toFixed(2), mem: navigator.deviceMemory || 0, cores: navigator.hardwareConcurrency || 0, phone: isPhone() ? 1 : 0, cap: capNow(), lang: (function () { try { return LANG; } catch (e) { return ''; } })() };
    try { if (R && R.r) { var gl = R.r.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); if (x) o.gpu = String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)).slice(0, 90); } } catch (e) { } if (SHIP.last) o.fps = SHIP.last; return o; };
  var flush = function (final) {
    try {
      if (!QUEUE.length || sent >= 8) return; if (!/(^|\.)hankuk-in\.com$/.test(location.hostname)) { QUEUE.length = 0; return; }
      var body = JSON.stringify({ game: 'ascend', d: device(), e: QUEUE.splice(0, 30) }); sent++;
      if (navigator.sendBeacon) navigator.sendBeacon('/api/ascend-log', new Blob([body], { type: 'text/plain' }));
      else if (!final) fetch('/api/ascend-log', { method: 'POST', body: body, keepalive: true }).catch(function () { });
    } catch (e) { }
  };
  addEventListener('pagehide', function () { flush(true); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(true); });
  // on-device view: tap the version label 5 times
  var taps = [], panel = null;
  var showPanel = function () {
    try {
      if (panel) { panel.remove(); panel = null; }
      var old = []; try { old = JSON.parse(localStorage.getItem('ascend_shiplog') || '[]'); } catch (e) { }
      var old2 = []; try { old2 = JSON.parse(localStorage.getItem('ascend_errlog') || '[]'); } catch (e) { }
      var lines = ['ASCEND ' + ver() + ' diagnostics', JSON.stringify(device()), ''];
      var fmt = function (e) { var d = new Date(e.t); return ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ' [' + e.k + '] ' + (e.s || e.scr || '') + ' ' + e.m; };
      try { if (window.__sched) { lines.push('timers ' + JSON.stringify(window.__sched.stat())); window.__sched.top(6).forEach(function (j) { lines.push('  ' + j.total + 'ms total, max ' + j.max + 'ms, every ' + j.ms + 'ms x' + j.runs + ' : ' + j.fn); }); lines.push(''); } } catch (e) { }
      old.slice(-40).forEach(function (e) { lines.push(fmt(e)); }); if (old2.length) { lines.push('', '-- older log --'); old2.forEach(function (e) { lines.push(fmt(e)); }); }
      var text = lines.join('\n');
      panel = document.createElement('div'); panel.id = 'shipDiag';
      panel.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(4,6,12,.96);color:#dfe8f6;font:12px/1.45 ui-monospace,Menlo,Consolas,monospace;display:flex;flex-direction:column;padding:max(10px,env(safe-area-inset-top)) 12px 12px';
      var bar = document.createElement('div'); bar.style.cssText = 'display:flex;gap:8px;margin-bottom:8px;flex:0 0 auto';
      var mk = function (label, fn) { var b = document.createElement('button'); b.textContent = label; b.style.cssText = 'padding:9px 16px;border-radius:8px;border:1px solid #3a4a6a;background:#101a30;color:#e8f0ff;font:800 14px "Noto Sans KR",sans-serif'; b.onclick = fn; bar.appendChild(b); return b; };
      var pre = document.createElement('pre'); pre.style.cssText = 'flex:1;overflow:auto;margin:0;white-space:pre-wrap;word-break:break-all;user-select:text;-webkit-user-select:text'; pre.textContent = text;
      mk(ko() ? '복사' : 'Copy', function () { try { navigator.clipboard.writeText(text).then(function () { say('복사했습니다', 'Copied', 1500); }, function () { }); } catch (e) { } try { var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { } });
      mk(ko() ? '기록 지우기' : 'Clear', function () { try { localStorage.removeItem('ascend_shiplog'); localStorage.removeItem('ascend_errlog'); } catch (e) { } showPanel(); });
      mk(ko() ? '닫기' : 'Close', function () { if (panel) { panel.remove(); panel = null; } });
      panel.appendChild(bar); panel.appendChild(pre); document.body.appendChild(panel);
    } catch (e) { }
  };
  SHIP.diag = showPanel;
  document.addEventListener('pointerdown', function (e) { try { var t = e.target; if (!t || !t.closest || !t.closest('.ver')) return; var n = performance.now(); taps.push(n); taps = taps.filter(function (x) { return n - x < 3000; }); if (taps.length >= 5) { taps = []; showPanel(); } } catch (x) { } }, true);
  if (/[?&]diag=1/.test(qs)) setTimeout(showPanel, 6000);

  // ------------------------------------------------------------------ 4) saves
  var warned = 0;
  var saveTrouble = function () {
    try {
      report('save', String(window.__saveErr || 'save failed'));
      ['ascend_errlog', 'ascend_bugs', 'ascUnlQ'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { } });
      var before = window.__saveFail; try { if (typeof saveP === 'function') saveP(); } catch (e) { }
      if (window.__saveFail !== before) { SHIP.sf = window.__saveFail; if (performance.now() - warned > 60000 || !warned) { warned = performance.now(); say('저장 공간이 부족해 기록을 저장하지 못했습니다. 기기 저장 공간을 확보해 주세요.', 'Could not save: device storage is full. Please free some space.', 6000); } }
    } catch (e) { }
  };
  var persistAsked = false;
  var askPersist = function () { if (persistAsked) return; persistAsked = true; try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(function (p) { if (!p) navigator.storage.persist().catch(function () { }); }).catch(function () { }); } catch (e) { } };
  addEventListener('pointerdown', askPersist, { once: true, capture: true });

  // ------------------------------------------------------------------ ticks (one timer for everything in this file)
  var n = 0;
  setInterval(function () {
    n++; try { perfTick(); } catch (e) { }
    if (!rdrDone) rdr(); if (!SHIP.nm) wrapNM();
    if (n % 5 === 0) { softScan(); glHook(); }
    if (n % 30 === 0) flush(false);
    try { if (SHIP.capped && !SHIP.capTold && inBattle()) { SHIP.capTold = 1; say('이 기기 성능에 맞춰 전투 규모를 ' + SHIP.capped.to + '기로 조정했습니다', 'Battle size set to ' + SHIP.capped.to + ' units for this device', 3500); } } catch (e) { }
  }, 1000);
})();
