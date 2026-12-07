/* 조선좀비 실기기 안정성(2026-11-30): 오류 수집 + 화질 단계 + 저장 실패 대비
   - 오류·약속 거부·긴 멈춤(0.5초 넘게 화면이 멈춤)·캔버스 실패·저장 공간 부족을 /api/kzlog/report 로 보낸다(한 번 켤 때 최대 8건).
   - 개인정보(계정·이메일)는 보내지 않는다. 기기·브라우저·버전·장·마지막 행동만.
   - 화질 단계(높음/보통/낮음): localStorage kz_q 가 있으면 그것, 없으면 기기 추정(메모리·코어·화면) → window.KZQ.
     battle.js fit() 가 KZQ.kcap 으로 캔버스 해상도 상한을 정하고, 낮음이면 원활 모드로 시작한다. */
/* REC1-head 기록 공용(12-02): 기기 번호·시험 표시·기기 모델·세션·설치 후 며칠째·버전 + 핵심 스크립트 불러오기 실패 보호
   - 시험 표시: 자동 브라우저(navigator.webdriver)·?test=1(이 기기에 기억, ?test=0 이면 지움) → 기록에 test:1, 관리자 보기에서 빠짐
   - 핵심 js(data.js 등)가 못 오면(OnePlus 앱 첫 실행: battle.js 97줄·index 159줄 연쇄 오류) 기록하고 한 번 자동 새로고침, 그래도 안 되면 '다시 시도' 화면 */
(function () {
  var W = window, LS = null; try { LS = W.localStorage; } catch (e) {}
  var g = function (k) { try { return LS ? LS.getItem(k) : null; } catch (e) { return null; } }, p = function (k, v) { try { if (LS) LS.setItem(k, v); } catch (e) {} };
  var did = g('kz_did'); if (!did) { did = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); p('kz_did', did); }
  var qs = location.search || '';
  if (/[?&]test=1(&|$)/.test(qs)) p('kz_test', '1'); if (/[?&]test=0(&|$)/.test(qs)) { try { LS.removeItem('kz_test'); } catch (e) {} }
  var test = !!(navigator.webdriver || g('kz_test') === '1' || /HeadlessChrome|Lighthouse|Google-InspectionTool/.test(navigator.userAgent || ''));
  var d0 = +g('kz_d0'); if (!d0) { d0 = Date.now(); try { var rl = JSON.parse(g('kz_runlog') || '[]'); if (rl[0] && rl[0].at && rl[0].at < d0) d0 = rl[0].at; } catch (e) {} p('kz_d0', String(d0)); }
  var me = document.currentScript, mv = me && /v=(\w+)/.exec(me.src || '');
  var R = W.KZREC = { did: did, test: test, dn: Math.max(0, Math.floor((Date.now() - d0) / 864e5)), t0: Date.now(), sid: Math.random().toString(36).slice(2, 10), model: '', seen: [], v: function () { return mv ? mv[1] : ''; } };
  try { var ud = navigator.userAgentData; if (ud && ud.getHighEntropyValues) ud.getHighEntropyValues(['model']).then(function (h) { R.model = String((h && h.model) || '').slice(0, 40); }, function () {}); } catch (e) {}
  var bad = R.badJs = [];
  addEventListener('error', function (e) {
    var t = e && e.target; if (!t || t === W || t.tagName !== 'SCRIPT') return; var s = String(t.src || ''); if (!/\/game\/kzombi\//.test(s)) return;
    var f = s.replace(/^.*\//, '').slice(0, 60); bad.push(f);
    try { if (W.kzlog) W.kzlog({ k: 'err', m: 'script load fail: ' + f + (navigator.onLine === false ? ' (offline)' : ''), src: 'boot' }); } catch (e2) {}
  }, true);
  R.ok = function () { var D = W.JZD; return !!(D && D.COMP && D.CHAPTERS && D.CHAPTERS.forEach && W.JZB); };
  var ss = null, tries = 0; try { ss = W.sessionStorage; tries = +(ss.getItem('kz_boot_try') || 0); } catch (e) {}
  var box = null;
  function go() { try { if (ss) ss.setItem('kz_boot_try', String(tries + 1)); } catch (e) {} var u = location.href.replace(/#.*$/, '').replace(/([?&])kzr=\d+&?/, '$1').replace(/[?&]$/, ''); location.replace(u + (u.indexOf('?') < 0 ? '?' : '&') + 'kzr=' + (Date.now() % 1e6)); }
  function screen(kind) {
    if (box) box.remove();
    var en = !/^ko/i.test(String(W.JZL || navigator.language || 'ko')), off = navigator.onLine === false, auto = kind === 'fail' && tries < 1;
    box = document.createElement('div'); box.id = 'kzBootFail'; box.setAttribute('translate', 'no');
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#0d1210;color:#fff;display:flex;align-items:center;justify-content:center;font-family:sans-serif;text-align:center;padding:20px;box-sizing:border-box';
    var h = kind === 'slow' ? (en ? 'Still loading…' : '아직 불러오는 중이에요…') : auto ? (en ? 'Loading again…' : '다시 불러오는 중…') : (en ? 'Could not load the game' : '게임을 불러오지 못했어요');
    var m = off ? (en ? 'Please check your internet connection.' : '인터넷 연결을 확인해 주세요.') : kind === 'slow' ? (en ? 'The connection is slow. Please wait a little, or try again.' : '연결이 느려요. 조금 기다리거나 다시 시도해 주세요.') : (en ? 'The connection is slow or was cut. Your save is safe.' : '연결이 느리거나 끊겼어요. 저장된 기록은 그대로예요.');
    box.innerHTML = '<div style="max-width:340px"><div style="font:900 22px sans-serif;margin-bottom:10px">' + h + '</div><div style="font-size:15px;opacity:.85;line-height:1.5;margin-bottom:16px">' + m + '</div>' +
      (auto ? '' : '<button id="kzBootRe" style="min-width:200px;height:52px;border:0;border-radius:14px;background:#f3c552;color:#2a1600;font:900 19px sans-serif">' + (en ? 'Try again' : '다시 시도') + '</button>') + '</div>';
    var put = function () { (document.body || document.documentElement).appendChild(box); var b = document.getElementById('kzBootRe'); if (b) b.onclick = go; };
    if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
    if (auto) setTimeout(go, 1200);
  }
  R.fail = function (why) {
    if (R.failed) return; R.failed = 1;
    try { if (W.kzStep) W.kzStep('boot_fail', tries, why + ' ' + bad.join(',')); } catch (e) {}
    try { if (W.kzlog) W.kzlog({ k: 'err', m: 'boot fail: ' + why + ' bad=' + bad.join(',') + ' try=' + tries + (navigator.onLine === false ? ' offline' : ''), src: 'boot' }); } catch (e) {}
    screen('fail');
  };
  var slowT = setTimeout(function () { if (document.readyState === 'loading' && !R.failed) { screen('slow'); try { if (W.kzStep) W.kzStep('boot_slow', 0); } catch (e) {} } }, 25000);
  document.addEventListener('DOMContentLoaded', function () { clearTimeout(slowT); setTimeout(function () {   /* meta.js boot() 도 DOMContentLoaded 에 돌아서 그 뒤에 본다 */
    if (!R.ok() || !W.JZMeta) { R.fail(!R.ok() ? 'data' : 'meta'); return; }
    if (box && !R.failed) { box.remove(); box = null; }
    try { if (ss) ss.removeItem('kz_boot_try'); } catch (e) {}
  }, 0); });
})();
(function () {
  var W = window, sent = 0, MAX = 8, seen = {};
  var V = (function () { try { var s = (document.querySelector('script[src*="battle.js"]') || document.querySelector('script[src*="kzlog.js"]') /* REC1-v 첫 화면·오류 기록에도 버전 */); var m = s && /v=(\w+)/.exec(s.src); return m ? m[1] : ''; } catch (e) { return ''; } })();
  var app = /android-app:\/\//.test(document.referrer) || (W.matchMedia && W.matchMedia('(display-mode: standalone)').matches) ? 'twa' : (/KAKAOTALK/i.test(navigator.userAgent) ? 'kakao' : 'web');
  W.KZLOG_LAST = '';
  function ctx() {
    var G = W.JZB && W.JZB.G;
    return { v: V || (W.KZREC ? W.KZREC.v() : ''), did: W.KZREC ? W.KZREC.did : '', test: W.KZREC && W.KZREC.test ? 1 : 0, model: W.KZREC ? W.KZREC.model : '', /* REC1-ctx */ app: app, lang: W.JZL || (W.IS_EN ? 'en' : 'ko'), /* I18N2k */ ua: String(navigator.userAgent).slice(0, 160), w: innerWidth, h: innerHeight, dpr: W.devicePixelRatio || 1,
      q: (W.KZQ && W.KZQ.lv) || '', ch: G && G.cfg ? String((G.cfg.act || '') + ':' + (G.cfg.chapter || '')) : '', ph: G ? String(G.phase || '') : 'meta', last: W.KZLOG_LAST };
  }
  function send(o) {
    if (sent >= MAX) return; var key = (o.k || '') + '|' + (o.m || '') + '|' + (o.ln || ''); if (seen[key]) return; seen[key] = 1; sent++;
    var b = ctx(); for (var k in o) b[k] = o[k];
    try {
      var body = JSON.stringify(b).slice(0, 5800);
      if (!/hankuk-in\.com$/.test(location.hostname)) { console.warn('[kzlog]', b); return; }
      if (navigator.sendBeacon) navigator.sendBeacon('/api/kzlog/report', new Blob([body], { type: 'application/json' }));
      else fetch('/api/kzlog/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: body, keepalive: true });
    } catch (e) {}
  }
  W.kzlog = send;
  addEventListener('error', function (e) {
    if (e && e.target && e.target !== W && e.target.tagName) return; /* 그림·소리 불러오기 실패는 제외(게임이 따로 처리) */
    send({ k: 'err', m: String(e.message || ''), src: String(e.filename || '').replace(/^.*\//, ''), ln: e.lineno || 0, col: e.colno || 0, st: e.error && e.error.stack ? String(e.error.stack) : '' });
  }, true);
  addEventListener('unhandledrejection', function (e) { var r = e.reason; send({ k: 'rej', m: String(r && r.message || r || ''), st: r && r.stack ? String(r.stack) : '' }); });
  /* 긴 멈춤: 화면이 보이는 동안 프레임 사이가 0.5초 넘으면 센다. 처음 1번 + 판마다 모아서 */
  var lt = 0, longN = 0, longMax = 0;
  function tick(t) { if (!document.hidden && lt && t - lt > 500 && t - lt < 20000) { longN++; longMax = Math.max(longMax, t - lt); if (longN === 1 || longN === 10) send({ k: 'long', m: 'frame gap', n: longN, fps: Math.round(longMax) }); } lt = document.hidden ? 0 : t; requestAnimationFrame(tick); }
  requestAnimationFrame(tick);
  document.addEventListener('visibilitychange', function () { lt = 0; });
  /* 저장 공간 부족 대비: setItem 실패를 잡아 오래된 임시 키를 지우고 한 번 더 시도 */
  try {
    var LS = W.localStorage, orig = LS.setItem.bind(LS);
    LS.setItem = function (k, v) {
      try { return orig(k, v); } catch (e) {
        try { for (var i = LS.length - 1; i >= 0; i--) { var kk = LS.key(i); if (kk && /^(kz_tmp|kz_cache|kz_dbg|jz_bak_)/.test(kk)) LS.removeItem(kk); } return orig(k, v); }
        catch (e2) { send({ k: 'quota', m: String(e2 && e2.name || 'quota'), last: String(k).slice(0, 40) }); throw e2; }
      }
    };
  } catch (e) {}
  /* 화질 단계 */
  var saved = null; try { saved = localStorage.getItem('kz_q'); } catch (e) {}
  var mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
  var auto = (mem <= 2 || cores <= 4) ? 'low' : (mem <= 4 || cores <= 6) ? 'mid' : 'high';
  var lv = saved === 'high' || saved === 'mid' || saved === 'low' ? saved : auto;
  var KC = { high: 2.5, mid: 1.3, low: 1.05 };   /* LAG2-kc 보통·낮음 해상도 상한이 휴대폰에서 실제로 걸리게 */
  W.KZQ = { lv: lv, auto: !saved, kcap: KC[lv],
    set: function (v) { if (!KC[v]) return; this.lv = v; this.kcap = KC[v]; this.auto = false; try { localStorage.setItem('kz_q', v); } catch (e) {} try { dispatchEvent(new Event('resize')); } catch (e) {} },
    down: function () { if (!this.auto) return; var nx = this.lv === 'high' ? 'mid' : 'low'; if (nx === this.lv) return; this.lv = nx; this.kcap = KC[nx]; try { dispatchEvent(new Event('resize')); } catch (e) {} send({ k: 'boot', m: 'quality auto down → ' + nx }); } };
  /* 뒤로 가기(안드로이드·TWA 앱): 바로 꺼지지 않게 — 창 닫기 → 전투면 일시정지 → 로비면 '한 번 더 누르면 종료' */
  try {
    var SMAPP = function () { try { return !!(W.KZBACK && W.KZBACK.app && W.KZBACK.app()); } catch (e) { return false; } }; /*SM1-kzlog 앱이면 meta.js SM1-back 이 처리 */
    var BK = function () { if (SMAPP()) return; try { history.pushState({ kz: 1 }, ''); } catch (e) {} };
    var note = function (s) { var d = document.createElement('div'); d.textContent = s; d.style.cssText = 'position:fixed;left:50%;bottom:12%;transform:translateX(-50%);background:rgba(10,10,20,.85);color:#fff;padding:10px 18px;border-radius:20px;font:600 15px sans-serif;z-index:99999;pointer-events:none'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1800); };
    addEventListener('load', BK);
    addEventListener('popstate', function () {
      W.KZLOG_LAST = 'back'; if (SMAPP()) return; /*SM1-kzlog2*/
      var m = document.getElementById('mdl');
      if (m) { var x = m.querySelector('[data-act="close"]'); if (x) x.click(); else m.remove(); BK(); return; }
      var st = document.getElementById('stage'), J = W.JZB;
      if (st && st.style.display !== 'none' && J && J.G && J.pause) {
        var end = document.getElementById('ovEnd'), lvl = document.getElementById('ovLevel'), ps = document.getElementById('ovPause');
        if (!(end && end.classList.contains('on')) && !(lvl && lvl.classList.contains('on'))) J.pause(!(ps && ps.classList.contains('on')));
        BK(); return;
      }
      var now = Date.now();
      if (now - (W.__kzBack || 0) < 2000) { history.back(); return; }
      W.__kzBack = now; BK(); note(W.IS_EN ? 'Press back again to exit' : '한 번 더 누르면 종료돼요');
    });
  } catch (e) {}
  /* 캔버스 실패 확인 */
  try { var c = document.createElement('canvas'); if (!c.getContext('2d')) send({ k: 'canvas', m: 'no 2d context' }); } catch (e) { send({ k: 'canvas', m: String(e && e.message) }); }
})();
/* KZRUN1 플레이 기록·퍼널·의견 (검증 갈래 12-03): 판 끝·단계·의견을 /api/kzlog/run 으로. 개인정보 없음(무작위 기기 번호 did 만). */
(function () {
  var W = window; if (W.__kzrun) return; W.__kzrun = 1;
  var LIVE = /hankuk-in\.com$/.test(location.hostname);
  var did = ''; try { did = localStorage.getItem('kz_did') || ''; if (!did) { did = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); localStorage.setItem('kz_did', did); } } catch (e) { did = 'x'; }
  var VV = function () { try { var s = (document.querySelector('script[src*="battle.js"]') || document.querySelector('script[src*="kzlog.js"]') /* REC1-v 첫 화면·오류 기록에도 버전 */); var m = s && /v=(\w+)/.exec(s.src); return m ? m[1] : ''; } catch (e) { return ''; } };
  var app = /android-app:\/\//.test(document.referrer) || (W.matchMedia && W.matchMedia('(display-mode: standalone)').matches) ? 'twa' : (/KAKAOTALK/i.test(navigator.userAgent) ? 'kakao' : 'web');
  function dev() { var m = /\(([^)]*)\)/.exec(navigator.userAgent || ''); return (m ? m[1] : '').replace(/;\s*wv/, '').slice(0, 60); }
  function plays() { try { var s = JSON.parse(localStorage.getItem('jz_save') || '{}'); return s.plays | 0; } catch (e) { return 0; } }
  var q = []; W.KZRUN_Q = q;   /* 로컬 시험에서 보낸 것 확인용 */
  function post(o) {
    o.did = did; o.v = VV(); var RR = W.KZREC || {}; if (RR.test) o.test = 1; o.sid = RR.sid || ''; o.dn = RR.dn || 0; if (RR.model) o.model = RR.model; if (o.ms == null && RR.t0) o.ms = Date.now() - RR.t0; /* REC1-post */ o.app = app; o.lang = W.JZL || (W.IS_EN ? 'en' : 'ko'); /* I18N2k2 */ o.q = (W.KZQ && W.KZQ.lv) || ''; o.dev = dev(); o.w = innerWidth; o.h = innerHeight;
    q.push(o); if (q.length > 50) q.shift();
    if (!LIVE) return;
    try { var body = JSON.stringify(o); if (body.length > 7800) { delete o.perf; body = JSON.stringify(o); } if (body.length > 7800) { o.cards = (o.cards || []).slice(0, 8); body = JSON.stringify(o); } /* REC1-cut 잘라서 깨진 JSON 을 보내던 것 */
      if (navigator.sendBeacon) navigator.sendBeacon('/api/kzlog/run', new Blob([body], { type: 'application/json' }));
      else fetch('/api/kzlog/run', { method: 'POST', headers: { 'content-type': 'application/json' }, body: body, keepalive: true });
    } catch (e) {}
  }
  var stepSeen = {};
  function step(s, ch, x) { var k = s + ':' + (ch || 0); if (stepSeen[k]) return; stepSeen[k] = 1; post({ k: 'step', s: s, ch: ch || 0, plays: plays(), x: x == null ? '' : String(x).slice(0, 60) }); }   /* REC1-step 덧붙임 값 x */
  W.kzStep = step;
  W.kzPost = post; /* FB1-post 로비 '게임 어땠나요?' 창이 같은 길로 보냄 */
  setTimeout(function () { step('boot', 0); }, 400);   /* REC1-boot 기기 모델 값이 온 뒤 */
  /* 판 시작 감지 + 판 동안 평균 fps */
  var lastG = null, fr = 0, ft = 0, lt = 0;
  function tick(t) {
    var G = W.JZB && W.JZB.G;
    if (G && G !== lastG) { lastG = G; fr = 0; ft = 0; if (W.__kzPerf) { W.__kzPerf.miss = 0; W.__kzPerf.skip = 0; W.__kzPerf.calls = 0; }   /* LAG5-reset */ var c = G.cfg || {}; if (!c.mode || c.mode === 'adventure') step('start', (c.act >= 3 ? 1000 * c.act : 0) + (c.chapter | 0)); else step('start_' + c.mode, 0); }
    /* LAG10-kzfps 0.5초 넘는 장면도 셈(5초까지): 예전엔 다 빠져 fps 0 */ if (G && !document.hidden && lt && t - lt < 5000 && G.phase !== 'day' && G.phase !== 'level' && G.phase !== 'guard') { fr++; ft += t - lt; if (fr > 20) { W.__kzLastFps = Math.round(1000 * fr / ft); var P = W.__kzPerf; if (P) W.__kzLastPerf = { cm: Math.round(P.miss * 1000 / ft), cs: Math.round(P.skip * 1000 / ft) }; } }   /* LAG5-fps */
    lt = document.hidden ? 0 : t; requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  /* 판 끝: battle.js logFinish 가 kz_runlog 에 쓸 때 마지막 판을 보낸다 */
  try {
    var LS = W.localStorage, prev = LS.setItem.bind(LS);
    LS.setItem = function (k, v) {
      var r = prev(k, v);
      if (k === 'kz_runlog') { try {
        var a = JSON.parse(v), L = a[a.length - 1], G = W.JZB && W.JZB.G, nt = (L.nights || []), last = nt[nt.length - 1] || {}, c = (G && G.cfg) || {};
        post({ k: 'run', ch: L.ch, act: c.act | 0, mode: L.mode || 'adventure', nm: L.nm, win: L.win, why: L.why, time: L.time, wave: L.wave, waves: L.waves,
          lv: (G && G.player && G.player.lv) || last.lv || 0, sh: G && G.shrine ? Math.round(100 * Math.max(0, G.shrine.hp) / G.shrine.max) : last.sh, hp: G && G.player ? Math.round(100 * Math.max(0, G.player.hp) / G.player.max) : last.hp,
          heroes: L.heroes, cards: (L.skills || []).map(function (x) { return x[0]; }).concat((L.cards || []).map(function (x) { return 'b:' + x[0]; })), /* KZRUN2: 레벨업 기술(skills)+낮 공짜 건설(cards) */ fps: ft > 0 && fr > 20 ? Math.round(1000 * fr / ft) : (W.__kzLastFps || 0), perf: Object.assign({}, W.__kzLastPerf || {}, W.__kzPerfRun ? W.__kzPerfRun() : {}),   /* LAG6-send */   /* LAG5-send */ plays: plays(), stars: L.stars != null ? L.stars : starsOf(L, c, G), retry: tryOf(L, c, prev), rid: RID(G), qd: G && G.__kzQ ? 1 : 0, md: c.mdk || '', sc: (G && G.mdScore) || 0, kills: (G && G.kills) || 0, u: c.mdk ? (c.mdU || '') : '' /*MD1-run 새 모드 점수·계정(서버 검증용)*/ }); if (G) G.__kzDone = 1; afterRun(L, c);   /* REC1-run 별·재도전 실제 값, 판 번호(중복 방지) */
      } catch (e) {} }
      return r;
    };
  } catch (e) {}
  /* REC1-more 판 도중 나감·세션 길이·퍼널 단계(타이틀·첫 터치·로비·첫 밤·첫 승리·튜토리얼·상점·결제) */
  function RID(G) { if (!G) return ''; if (!G.__kzRid) G.__kzRid = (did + '_' + Date.now().toString(36)).toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 30); return G.__kzRid; }
  function starsOf(L, c, G) {
    var w = !!L.win, wv = L.wave | 0, ws = (L.waves | 0) || 1, md = L.mode || 'adventure';
    if (md !== 'adventure') return 0;
    if ((c.act | 0) >= 4 && G) { var ok2 = w && G.shrine && G.shrine.hp / (G.shrine.max || 1) >= 0.7, lim = G.bossLim > 0 ? G.bossLim : 16, ok3 = w && !G.daeRez && (G.pMin == null ? 0 : G.pMin) >= 0.85 && (G.bossKT == null || G.bossKT <= lim); return (w ? 1 : 0) + (ok2 ? 1 : 0) + (ok3 ? 1 : 0); }
    return w ? (wv >= ws ? 3 : 2) : wv >= ws * 0.66 ? 2 : wv >= ws * 0.33 ? 1 : 0;
  }
  function tryOf(L, c, set) { var key = (L.mode || 'adventure') + ':' + (c.act | 0) + ':' + (L.nm ? 1 : 0) + ':' + (L.ch | 0), m = {}; try { m = JSON.parse(localStorage.getItem('kz_try') || '{}'); } catch (e) {} var n = m[key] | 0; m[key] = L.win ? 0 : n + 1; try { set('kz_try', JSON.stringify(m)); } catch (e) {} return n; }
  function code(G) { var c = (G && G.cfg) || {}; return (c.act >= 3 ? 1000 * c.act : 0) + ((G && G.ch) || c.chapter | 0); }
  function afterRun(L, c) { try { if (L.win && !localStorage.getItem('kz_win1')) { localStorage.setItem('kz_win1', '1'); step('win1', (c.act >= 3 ? 1000 * c.act : 0) + (L.ch | 0), L.time); } } catch (e) {} tut(7); }
  function quitSend(why) {
    var G = W.JZB && W.JZB.G; if (!G || !G.log || G.ended || G.__kzDone || G.__kzQ || !G.player) return; G.__kzQ = 1; var c = G.cfg || {};
    post({ k: 'run', quit: 1, why: why, ch: G.ch || c.chapter || 0, act: c.act | 0, mode: G.mode || c.mode || 'adventure', nm: G.nm ? 1 : 0, win: 0, time: Math.round((performance.now() - (G.startT || performance.now())) / 1000),
      wave: Math.min((G.night | 0) + 1, (G.nights || []).length || 99), waves: (G.nights || []).length, night: G.phase === 'night' ? 1 : 0, lv: G.player.lv || 0, sh: G.shrine ? Math.round(100 * Math.max(0, G.shrine.hp) / (G.shrine.max || 1)) : 0, hp: Math.round(100 * Math.max(0, G.player.hp) / (G.player.max || 1)),
      heroes: (G.comps || []).map(function (x) { return x.id; }).slice(0, 2), plays: plays(), fps: W.__kzLastFps || 0, rid: RID(G) + 'q' });
  }
  var ends = 0, endT = 0; function endSend() { var R = W.KZREC; if (!R || ends >= 3 || Date.now() - endT < 3000) return; ends++; endT = Date.now(); post({ k: 'step', s: 'end', ch: ends, plays: plays(), x: Math.round((Date.now() - R.t0) / 1000) + 's ' + R.seen.join('>').slice(0, 50) }); }
  addEventListener('pagehide', function () { quitSend('quit_close'); endSend(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { quitSend('quit_hide'); endSend(); } });
  /* 튜토리얼(첫 판들) 단계별 시간: 1 타이틀 2 첫 터치 3 첫 전투 시작 4 첫 밤 5 첫 레벨업 6 첫 밤 넘김 7 첫 판 끝 8 로비로 */
  var TUT = (function () { try { return localStorage.getItem('kz_tut') !== 'done' && plays() <= 2; } catch (e) { return false; } })(), tutN = 0;
  function tut(n) { if (!TUT || n <= tutN) return; tutN = n; var R = W.KZREC; step('tut', n, R ? Date.now() - R.t0 : 0); if (n >= 8) { TUT = false; try { localStorage.setItem('kz_tut', 'done'); } catch (e) {} } }
  function on(id) { var e = document.getElementById(id), mt = document.getElementById('meta'); return !!(e && e.classList.contains('on') && !(mt && mt.classList.contains('off'))); }
  function seen(n) { var R = W.KZREC; if (R && R.seen[R.seen.length - 1] !== n && R.seen.length < 12) R.seen.push(n); }
  var tT = 0, sawEnd = 0;
  setInterval(function () {
    var R = W.KZREC, ms = R ? Date.now() - R.t0 : 0, G = W.JZB && W.JZB.G;
    if (on('s-title')) { if (!tT) tT = Date.now(); step('title', 0, ms); seen('title'); tut(1); }
    if (on('s-lobby')) { step('lobby', 0, ms); seen('lobby'); if (sawEnd) tut(8); }
    if (G && G.log && !G.ended) { seen('battle'); tut(3); if (G.phase === 'night') { step('night1', code(G), Math.round((performance.now() - (G.startT || 0)) / 1000)); tut(4); } if (G.phase === 'level') tut(5); if ((G.night | 0) >= 1) tut(6); }
    if (G && G.ended) sawEnd = 1;
    var sv = document.querySelector('[data-act="payBuy"],[data-act="passBuy"],[data-act="buy"][data-v^="jade"]'); if (sv && sv.offsetParent) step('shop_view', 0, sv.getAttribute('data-v') || sv.getAttribute('data-act'));
  }, 700);
  document.addEventListener('pointerdown', function () { if (!tT) return; step('tap', 0, Date.now() - tT); tut(2); }, true);
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest && e.target.closest('[data-act]'); if (!el) return; var a = el.getAttribute('data-act'), v = el.getAttribute('data-v') || '';
    if (a === 'payBuy' || a === 'passBuy' || (a === 'buy' && /^jade(300|1k)$/.test(v))) step('pay_view', 0, a === 'passBuy' ? 'pass' : v);
    if (a === 'payGo') step('pay_click', 0, v);
  }, true);
  try { if (/[?&]paid=/.test(location.search)) step('pay_ok', 0, 'web'); if (/pay\/fail\.html/.test(document.referrer)) step('pay_fail', 0, 'web'); } catch (e) {}
  try { var LS2 = W.localStorage, prev2 = LS2.setItem.bind(LS2); LS2.setItem = function (k, v) { var r = prev2(k, v); if (k === 'kz_pay_rcpt') { try { step('pay_ok', 1, 'rcpt'); } catch (e) {} } return r; }; } catch (e) {}
  /* LIVE1-fbfn 문의 유형 글자(12개 언어)와 주문번호 모으기(이 기기 결제 영수증·대기 목록에서 주문/상품·시각만, 결제 토큰은 안 보냄) */
  function fbTyL(k) { var L = W.JZL || (W.IS_EN ? 'en' : 'ko'), I = { ko: 0, en: 1, zh: 2, 'zh-TW': 3, ja: 4, vi: 5, fr: 6, es: 7, pt: 8, id: 9, th: 10, ar: 11 }[L]; if (I == null) I = 1; return ({ bug: ['버그', 'Bug', '错误', '錯誤', 'バグ', 'Lỗi', 'Bug', 'Error', 'Erro', 'Bug', 'บั๊ก', 'خلل'], pay: ['결제', 'Payment', '支付', '付款', '決済', 'Thanh toán', 'Paiement', 'Pago', 'Pagamento', 'Pembayaran', 'ชำระเงิน', 'الدفع'], etc: ['기타', 'Other', '其他', '其他', 'その他', 'Khác', 'Autre', 'Otro', 'Outro', 'Lainnya', 'อื่นๆ', 'أخرى'] })[k][I]; }
  function fbOrd() { var o = []; try { JSON.parse(localStorage.getItem('kz_pay_rcpt') || '[]').slice(-5).forEach(function (r) { var s = typeof r === 'string' ? r : JSON.stringify(r || {}); var m = /(GPA\.[0-9-]{10,})/.exec(s) || /"(?:orderId|oid|order)"\s*:\s*"([^"]{4,60})"/.exec(s) || /\|(kz[A-Za-z0-9_-]{6,40})\|/.exec(s); o.push(m ? m[1] : s.replace(/"sig"\s*:\s*"[^"]*"/, '').slice(0, 60)); }); } catch (e) {} try { JSON.parse(localStorage.getItem('kz_play_pend') || '[]').slice(-3).forEach(function (p) { o.push('pend:' + (p.sku || '') + '@' + new Date(p.t || 0).toISOString().slice(0, 16)); }); } catch (e) {} return o.join(' ; ').slice(0, 240) || 'none'; }
  /* 의견 보내기 창 */
  W.KZFB = function () {
    var E = W.IS_EN, old = document.getElementById('kzFb'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'kzFb';
    d.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center';
    d.innerHTML = '<div style="width:86%;max-width:420px;background:#1d2236;border:3px solid #9ef0c0;border-radius:18px;padding:16px;color:#fff;font-family:sans-serif">' +
      '<div style="font:900 20px sans-serif;margin-bottom:6px">' + (E ? 'Send feedback' : '의견 보내기') + '</div>' +
      '<div style="font-size:13px;opacity:.8;margin-bottom:8px">' + (E ? 'What was fun, hard or broken? (stage, version and device are attached; no personal info)' : '재미있던 점, 어려운 점, 이상한 점을 적어 주세요. (장·버전·기기 종류만 함께 보내요. 개인정보는 보내지 않아요)') + '</div>' +
      /* LIVE1-fbty 문의 유형(버그/결제/기타), 결제면 주문번호 자동 첨부 */ '<div id="kzFbTy" style="display:flex;gap:6px;margin-bottom:8px">' + ['bug', 'pay', 'etc'].map(function (k, i) { return '<button data-ty="' + k + '" style="flex:1;height:38px;border-radius:10px;border:2px solid #9ef0c0;background:' + (i === 2 ? '#9ef0c0;color:#123' : 'transparent;color:#fff') + ';font:800 15px sans-serif">' + fbTyL(k) + '</button>'; }).join('') + '</div>' +
      '<textarea id="kzFbT" maxlength="400" style="width:100%;height:110px;box-sizing:border-box;border-radius:10px;padding:8px;font-size:16px"></textarea>' +
      '<div style="display:flex;gap:10px;margin-top:10px"><button id="kzFbX" style="flex:1;height:46px;border-radius:12px;border:0;font:700 17px sans-serif">' + (E ? 'Cancel' : '닫기') + '</button>' +
      '<button id="kzFbS" style="flex:1;height:46px;border-radius:12px;border:0;background:#5fd39a;font:900 17px sans-serif">' + (E ? 'Send' : '보내기') + '</button></div></div>';
    document.body.appendChild(d);
    var fbTy = 'etc'; d.querySelectorAll('#kzFbTy button').forEach(function (b) { b.onclick = function () { fbTy = b.getAttribute('data-ty'); d.querySelectorAll('#kzFbTy button').forEach(function (x) { var on = x === b; x.style.background = on ? '#9ef0c0' : 'transparent'; x.style.color = on ? '#123' : '#fff'; }); }; }); /* LIVE1-fbsel */
    d.querySelector('#kzFbX').onclick = function () { d.remove(); };
    d.querySelector('#kzFbS').onclick = function () {
      var m = (d.querySelector('#kzFbT').value || '').trim(); if (!m) return;
      var G = W.JZB && W.JZB.G, ss = null; try { ss = JSON.parse(localStorage.getItem('jz_save') || '{}'); } catch (e) {}
      post({ k: 'fb', ty: fbTy, ord: fbTy === 'pay' ? fbOrd() : '', /* LIVE1-fbpost */ m: m, ch: G && G.cfg ? String((G.cfg.act || '') + ':' + (G.cfg.chapter || '')) : 'lobby:' + ((ss && ss.chap) || ''), ph: G ? String(G.phase || '') : 'meta' });
      d.innerHTML = '<div style="background:#1d2236;border:3px solid #9ef0c0;border-radius:18px;padding:22px;color:#fff;font:700 18px sans-serif">' + (E ? 'Thank you!' : '고마워요! 잘 받았어요') + '</div>';
      setTimeout(function () { d.remove(); }, 1300);
    };
  };
})();

/* FB1 게임 어땠나요? (의견 모으기, 12-01): 판 3번 끝낸 뒤 로비에서 한 번. '나중에'면 7판 뒤 한 번 더, 그 뒤엔 안 띄움.
   보내면 설정 창 '의견 보내기'와 같은 곳(/api/kzlog/run, k:'fb')에 '★별 + 한 줄'로 저장(기기·버전·언어·장은 kzPost 가 붙임). 옥 +10 한 번.
   상태는 저장 데이터 S.fbAsk = { n: 띄운 횟수, at: '나중에' 누른 때 판 수, done }. 전투 중·다른 창이 떠 있을 땐 안 뜸(로비가 5초 넘게 조용할 때만). */
(function () {
  var W = window; if (W.__kzfb1) return; W.__kzfb1 = 1;
  var T = {"ko":["게임 어땠나요?","별을 눌러 주세요. 한 줄 의견도 좋아요(선택).","불편한 점, 렉, 번역 등 (선택)","보내기","나중에","보내면 옥 +10 (한 번)","고마워요! 옥 +10","Play 스토어에 리뷰 남기기"],"en":["How's the game so far?","Tap a star. A one-line comment helps too (optional).","Anything annoying, lag, translation… (optional)","Send","Later","Send to get Jade +10 (once)","Thank you! Jade +10","Leave a review on Play Store"],"zh":["游戏玩得怎么样？","请点星星评分，也欢迎写一句意见（可选）。","不方便的地方、卡顿、翻译等（可选）","发送","以后再说","发送可得 玉 +10（仅一次）","谢谢！玉 +10","在 Play 商店留下评价"],"zh-TW":["遊戲玩得怎麼樣？","請點星星評分，也歡迎寫一句意見（選填）。","不方便的地方、卡頓、翻譯等（選填）","送出","以後再說","送出可得 玉 +10（僅一次）","謝謝！玉 +10","在 Play 商店留下評論"],"ja":["ゲームはいかがですか？","星をタップしてください。ひとことコメントも歓迎です（任意）。","不便な点、カクつき、翻訳など（任意）","送信","あとで","送信で 玉 +10（1回のみ）","ありがとうございます！玉 +10","Play ストアでレビューを書く"],"vi":["Bạn thấy game thế nào?","Hãy chạm vào sao. Thêm một dòng góp ý cũng được (không bắt buộc).","Điều bất tiện, giật lag, bản dịch… (không bắt buộc)","Gửi","Để sau","Gửi để nhận Ngọc +10 (một lần)","Cảm ơn bạn! Ngọc +10","Đánh giá trên Play Store"],"fr":["Que pensez-vous du jeu ?","Touchez une étoile. Un petit commentaire aide aussi (facultatif).","Gêne, lag, traduction… (facultatif)","Envoyer","Plus tard","Envoyez pour gagner Jade +10 (une fois)","Merci ! Jade +10","Laisser un avis sur le Play Store"],"es":["¿Qué te parece el juego?","Toca una estrella. Un comentario breve también ayuda (opcional).","Molestias, lag, traducción… (opcional)","Enviar","Más tarde","Envía y recibe Jade +10 (una vez)","¡Gracias! Jade +10","Dejar una reseña en Play Store"],"pt":["O que está achando do jogo?","Toque em uma estrela. Um comentário curto também ajuda (opcional).","Incômodos, lag, tradução… (opcional)","Enviar","Mais tarde","Envie e ganhe Jade +10 (uma vez)","Obrigado! Jade +10","Avaliar na Play Store"],"id":["Bagaimana gamenya?","Ketuk bintang. Komentar singkat juga membantu (opsional).","Hal yang mengganggu, lag, terjemahan… (opsional)","Kirim","Nanti","Kirim untuk dapat Giok +10 (sekali)","Terima kasih! Giok +10","Beri ulasan di Play Store"],"th":["เกมเป็นอย่างไรบ้าง?","แตะดาวเพื่อให้คะแนน เขียนความเห็นสั้น ๆ ก็ได้ (ไม่บังคับ)","สิ่งที่ไม่สะดวก อาการกระตุก คำแปล… (ไม่บังคับ)","ส่ง","ไว้ทีหลัง","ส่งแล้วรับหยก +10 (ครั้งเดียว)","ขอบคุณ! หยก +10","เขียนรีวิวใน Play Store"],"ar":["ما رأيك في اللعبة؟","اضغط على نجمة. ويسعدنا تعليق قصير أيضًا (اختياري).","ما يزعجك، التقطيع، الترجمة… (اختياري)","إرسال","لاحقًا","أرسل واحصل على اليشم +10 (مرة واحدة)","شكرًا لك! اليشم +10","اترك تقييمًا على متجر Play"]};
  var calm = 0, open = false;
  function S() { try { return W.JZMeta && W.JZMeta.save ? W.JZMeta.save() : null; } catch (e) { return null; } }
  function keep(s) { if (W.__kzSyncHold) return; try { localStorage.setItem('jz_save', JSON.stringify(s)); } catch (e) {} }   /* FIN2-hold 두 기기 대기 중엔 쓰지 않음 */
  /* MD2-quiet 자동으로 뜨는 창 공통 판정: 로비가 보이고, 로비 화면 다섯 곳을 찍어 맨 위가 모두 로비 자신일 때만 조용함.
     어떤 창·오버레이(모드 창·운명의 부적·보부상·인연·확률표·공지·손가락 안내 등)든 덮고 있으면 false → 기다림. 창 목록을 적지 않음 */
  W.kzQuiet = function () { try {
    if (document.hidden) return false; var meta = document.getElementById('meta'), lob = document.getElementById('s-lobby');
    if (!meta || meta.classList.contains('off') || !lob || !lob.classList.contains('on')) return false;
    var r = lob.getBoundingClientRect(); if (r.width < 50 || r.height < 50) return false;
    var P = [[0.5, 0.35], [0.5, 0.55], [0.22, 0.5], [0.78, 0.5], [0.5, 0.72]];
    for (var i = 0; i < P.length; i++) { var e = document.elementFromPoint(r.left + r.width * P[i][0], r.top + r.height * P[i][1]); if (!e || !lob.contains(e)) return false; if (e.closest && e.closest('.modal,[role=dialog],[aria-modal]')) return false; }
    return true; } catch (e) { return false; } };
  function lobbyQuiet() {
    var meta = document.getElementById('meta'), lob = document.getElementById('s-lobby'), sb = document.querySelector('#s-lobby .startbtn');
    if (!meta || meta.classList.contains('off') || !lob || !lob.classList.contains('on') || !sb || !sb.offsetParent) return false;
    if (document.getElementById('mdl') || document.getElementById('kzFb') || document.getElementById('kzAsk') || document.querySelector('.modal')) return false;
    if (W.kzQuiet && !W.kzQuiet()) return false; /*MD2-fb 화면에 뜬 어떤 창이든*/
    var G = W.JZB && W.JZB.G; if (G && meta.classList.contains('off')) return false;
    return !document.hidden;
  }
  function day() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function due(s) {
    var a = s.fbAsk || {}, p = s.plays | 0; if (a.done) return false;
    /* META2-due 하루 1번(a.day), 최근 3판 중 2판 이상 졌으면 안 띄움(QW1 앱 평점 요청과 같은 규칙, s.rvH = 최근 3판 승1/패0) */ if (a.day === day()) return false; if ((s.rvH || []).filter(function (x) { return !x; }).length >= 2) return false;
    if (!(a.n | 0)) return p >= 3;
    return (a.n | 0) === 1 && p >= (a.at | 0) + 7;
  }
  function show(s) {
    open = true; var L = W.JZL || (W.IS_EN ? 'en' : 'ko'), t = T[L] || T.en, star = 0, a = s.fbAsk = s.fbAsk || {}; a.n = (a.n | 0) + 1; if (a.n >= 2) a.done = 1; a.day = day(); /* META2-day */ keep(s);
    var d = document.createElement('div'); d.id = 'kzAsk'; d.setAttribute('translate', 'no'); d.className = 'notranslate';
    d.style.cssText = 'position:fixed;inset:0;z-index:99991;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center';
    var box = '<div ' + (L === 'ar' ? 'dir="rtl" ' : '') + 'style="width:84%;max-width:380px;background:#1d2236;border:3px solid #f3c552;border-radius:18px;padding:16px 16px 14px;color:#fff;font-family:sans-serif;text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.5)">' +
      '<div style="font:900 21px sans-serif;margin-bottom:4px">' + t[0] + '</div>' +
      '<div style="font-size:13px;opacity:.82;margin-bottom:8px">' + t[1] + '</div>' +
      '<div id="kzAskSt" dir="ltr" style="display:flex;justify-content:center;gap:4px;margin:4px 0 8px">' + [1, 2, 3, 4, 5].map(function (i) { return '<button data-s="' + i + '" style="border:0;background:none;font-size:38px;line-height:1;padding:2px 3px;color:#5a6080;cursor:pointer">★</button>'; }).join('') + '</div>' +
      '<input id="kzAskT" maxlength="200" placeholder="' + t[2].replace(/"/g, '&quot;') + '" style="width:100%;height:40px;box-sizing:border-box;border-radius:10px;border:0;padding:0 10px;font-size:15px">' +
      '<div style="font-size:12px;color:#ffd96a;margin-top:6px">' + t[5] + '</div>' +
      '<div style="display:flex;gap:10px;margin-top:10px"><button id="kzAskX" style="flex:1;height:44px;border-radius:12px;border:0;background:#cfd3e0;font:700 16px sans-serif">' + t[4] + '</button>' +
      '<button id="kzAskS" disabled style="flex:1;height:44px;border-radius:12px;border:0;background:#5fd39a;font:900 16px sans-serif;opacity:.45">' + t[3] + '</button></div></div>';
    d.innerHTML = box; document.body.appendChild(d);
    var sb = d.querySelector('#kzAskS');
    d.querySelectorAll('#kzAskSt button').forEach(function (b) { b.onclick = function () { star = +b.getAttribute('data-s'); d.querySelectorAll('#kzAskSt button').forEach(function (x) { x.style.color = +x.getAttribute('data-s') <= star ? '#ffcf3a' : '#5a6080'; }); sb.disabled = false; sb.style.opacity = '1'; }; });
    function close() { d.remove(); open = false; calm = 0; }
    d.querySelector('#kzAskX').onclick = function () { var s2 = S() || s, a2 = s2.fbAsk = s2.fbAsk || {}; a2.at = s2.plays | 0; keep(s2); try { W.kzStep && W.kzStep('ask_later', a2.n | 0); } catch (e) {} close(); };
    sb.onclick = function () {
      if (!star) return; var m = (d.querySelector('#kzAskT').value || '').trim().slice(0, 200), s2 = S() || s, a2 = s2.fbAsk = s2.fbAsk || {};
      a2.done = 1; a2.star = star; var rw = !s2.fbRw; if (rw) { s2.fbRw = 1; s2.jade = (s2.jade || 0) + 10; } keep(s2);
      try { W.kzPost && W.kzPost({ k: 'fb', m: '★' + star + (m ? ' ' + m : ''), ch: 'lobby:' + (s2.chap || ''), ph: 'rate' }); } catch (e) {}
      try { W.JZMeta && W.JZMeta.show && W.JZMeta.show(); } catch (e) {}
      var rv = star >= 4 && W.KZ_PLAY_LIVE ? '<a id="kzAskR" href="https://play.google.com/store/apps/details?id=com.hankukin.kzombi" target="_blank" rel="noopener" style="display:block;margin-top:12px;padding:10px;border-radius:12px;background:#9be37a;color:#13240b;font:800 15px sans-serif;text-decoration:none">' + t[7] + '</a>' : '';   /* 정식 출시 뒤 window.KZ_PLAY_LIVE = true 로 켬 */
      d.innerHTML = '<div ' + (L === 'ar' ? 'dir="rtl" ' : '') + 'style="width:80%;max-width:340px;background:#1d2236;border:3px solid #9ef0c0;border-radius:18px;padding:20px;color:#fff;font:700 18px sans-serif;text-align:center">' + (rw ? t[6] : t[6].replace(/[^!！?？]*\+10.*$/, '').trim() || t[6]) + rv + '</div>';
      setTimeout(function () { d.onclick = function (e) { if (e.target && e.target.id === 'kzAskR') return; close(); }; }, 0);   /* 보내기 누른 클릭이 바로 닫지 않게 */
      setTimeout(function () { if (d.parentNode && !rv) close(); }, 1800);
    };
  }
  /* META2-after 예전: 조용한 로비 5초면 저절로 뜸(로비 첫 진입·앱 복귀 때마다 먼저 떠서 거슬림) → 이제 저절로는 안 뜸.
     meta 가 '이긴 판 결과 화면에서 확인을 누른 직후'에만 KZASK.after() 를 부름(그 판에 앱 리뷰 요청(QW1)이 나갔으면 안 부름). 로비가 6초 안에 조용해지지 않으면 이번엔 건너뜀 */
  function after() { var s = S(); if (open || !s || !due(s)) return false; var k = 0; (function w() { if (open) return; if (lobbyQuiet()) { var s2 = S(); if (s2 && due(s2)) show(s2); return; } if (++k < 20) setTimeout(w, 300); })(); return true; }
  W.KZASK = { show: function () { var s = S(); if (s) show(s); }, due: function () { var s = S(); return !!(s && due(s)); }, after: after };   /* META2-api after = 이긴 판 확인 직후 */   /* 시험용 */
})();

/* EXT1 */ (function () {
  var W = window, N = navigator, ua = N.userAgent || '';
  W.KZ_TWA_URL = W.KZ_TWA_URL || '';   /* 정식 출시 뒤 Play 주소를 넣으면 'Play 앱으로' 안내가 켜짐 */
  var kind = /KAKAOTALK/i.test(ua) ? 'kakao' : /Instagram/i.test(ua) ? 'insta' : /FBAN|FBAV|FB_IAB/i.test(ua) ? 'fb' : /NAVER\(inapp|NAVER/i.test(ua) && /inapp/i.test(ua) ? 'naver' : /\bLine\//i.test(ua) ? 'line' : '';
  var android = /Android/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua);
  function href() { return location.href.replace(/#.*$/, ''); }
  function chromeIntent() { var u = href().replace(/^https?:\/\//, ''); return 'intent://' + u + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(href()) + ';end'; }
  function extUrl() { if (kind === 'kakao') return 'kakaotalk://web/openExternal?url=' + encodeURIComponent(href()); if (android) return chromeIntent(); return ''; }
  W.KZ_EXT = { kind: kind, url: extUrl, intent: chromeIntent };
  if (!kind && !(W.KZ_TWA_URL && android && !/wv\)/.test(ua))) return;
  var EN = function () { return !!W.IS_EN; };
  var K = 'kz_ext_hide', today = function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  function hidden() { try { var v = localStorage.getItem(K); return v === 'never' || v === today(); } catch (e) { return false; } }
  function setHide(v) { try { localStorage.setItem(K, v); } catch (e) {} }
  var el = null, lobbyShownAt = 0;
  function build() {
    el = document.createElement('div'); el.id = 'kzExt';
    el.style.cssText = 'position:fixed;left:50%;top:max(6px,env(safe-area-inset-top));transform:translateX(-50%);z-index:99990;width:min(94vw,460px);box-sizing:border-box;padding:7px 8px 7px 12px;border-radius:12px;background:rgba(18,14,30,.92);border:1.5px solid #f3c552;color:#fff;font:700 13px/1.3 sans-serif;display:none;align-items:center;gap:6px;box-shadow:0 4px 14px rgba(0,0,0,.45)';
    el.addEventListener('click', function (e) { e.stopPropagation(); });   /* REC1-ext2 잡기 단계(true)에서 막아 띠 안 버튼(크롬으로 열기·닫기)이 아예 안 눌리던 것 → 올라가는 단계에서만 막음 */
    el.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    el.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
    render(); document.body.appendChild(el);
  }
  function btn(t, bg, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'flex:0 0 auto;border:0;border-radius:9px;padding:6px 9px;font:800 12px sans-serif;color:#2a1600;background:' + bg + ';cursor:pointer'; b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(); }); return b; }
  function render() {
    el.innerHTML = '';
    var msg = document.createElement('span'); msg.style.cssText = 'flex:1 1 auto;min-width:0';
    var u = extUrl();
    if (kind) msg.textContent = EN() ? (u ? 'Runs slow in this in-app browser' : 'Slow here · open in Safari via ⋯ menu') : (u ? (kind === 'kakao' ? '카카오톡 안에서는 느릴 수 있어요' : '앱 안 브라우저는 느릴 수 있어요') : '여기선 느려요 · ⋯ 메뉴에서 Safari로 열기');
    else msg.textContent = EN() ? 'Smoother in the Play app' : 'Play 스토어 앱으로 하면 더 빨라요';
    el.appendChild(msg);
    if (kind && u) el.appendChild(btn(EN() ? 'Open in Chrome' : (ios ? '브라우저로 열기' : '크롬으로 열기'), '#ffd34d', go));
    if (!kind && W.KZ_TWA_URL) el.appendChild(btn(EN() ? 'Get app' : '앱 받기', '#9be37a', function () { location.href = W.KZ_TWA_URL; }));
    el.appendChild(btn(EN() ? 'Today' : '오늘 닫기', '#cfd3e0', function () { setHide(today()); el.style.display = 'none'; }));
    el.appendChild(btn('✕', '#cfd3e0', function () { setHide('never'); el.style.display = 'none'; }));
  }
  function go() {
    var u = extUrl(); if (!u) return;
    try { if (W.kzStep) W.kzStep('ext_open_' + (kind || 'x'), 0); } catch (e) {}   /* REC1-ext 없는 함수(W.KZLOG.step)를 부르던 것 */
    location.href = u;
    if (kind === 'kakao' && android) setTimeout(function () { if (!document.hidden) location.href = chromeIntent(); }, 1500);
  }
  function scr(id) { var e = document.getElementById(id); return !!(e && e.classList.contains('on')); }
  function tick() {
    if (!document.body) return;
    if (!el) build();
    if (hidden()) { el.style.display = 'none'; return; }
    var t = scr('s-title'), l = scr('s-lobby');
    if (l && !lobbyShownAt) lobbyShownAt = Date.now();
    var showIt = t || (l && Date.now() - lobbyShownAt < 9000);
    if (showIt && el.__en !== EN()) { el.__en = EN(); render(); }
    el.style.display = showIt ? 'flex' : 'none';
  }
  setInterval(tick, 700);
})();
