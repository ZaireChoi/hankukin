/* 조선좀비 실기기 안정성(2026-11-30): 오류 수집 + 화질 단계 + 저장 실패 대비
   - 오류·약속 거부·긴 멈춤(0.5초 넘게 화면이 멈춤)·캔버스 실패·저장 공간 부족을 /api/kzlog/report 로 보낸다(한 번 켤 때 최대 8건).
   - 개인정보(계정·이메일)는 보내지 않는다. 기기·브라우저·버전·장·마지막 행동만.
   - 화질 단계(높음/보통/낮음): localStorage kz_q 가 있으면 그것, 없으면 기기 추정(메모리·코어·화면) → window.KZQ.
     battle.js fit() 가 KZQ.kcap 으로 캔버스 해상도 상한을 정하고, 낮음이면 원활 모드로 시작한다. */
(function () {
  var W = window, sent = 0, MAX = 8, seen = {};
  var V = (function () { try { var s = document.querySelector('script[src*="battle.js"]'); var m = s && /v=(\w+)/.exec(s.src); return m ? m[1] : ''; } catch (e) { return ''; } })();
  var app = /android-app:\/\//.test(document.referrer) || (W.matchMedia && W.matchMedia('(display-mode: standalone)').matches) ? 'twa' : (/KAKAOTALK/i.test(navigator.userAgent) ? 'kakao' : 'web');
  W.KZLOG_LAST = '';
  function ctx() {
    var G = W.JZB && W.JZB.G;
    return { v: V, app: app, lang: W.JZL || (W.IS_EN ? 'en' : 'ko'), /* I18N2k */ ua: String(navigator.userAgent).slice(0, 160), w: innerWidth, h: innerHeight, dpr: W.devicePixelRatio || 1,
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
  var VV = function () { try { var s = document.querySelector('script[src*="battle.js"]'); var m = s && /v=(\w+)/.exec(s.src); return m ? m[1] : ''; } catch (e) { return ''; } };
  var app = /android-app:\/\//.test(document.referrer) || (W.matchMedia && W.matchMedia('(display-mode: standalone)').matches) ? 'twa' : (/KAKAOTALK/i.test(navigator.userAgent) ? 'kakao' : 'web');
  function dev() { var m = /\(([^)]*)\)/.exec(navigator.userAgent || ''); return (m ? m[1] : '').replace(/;\s*wv/, '').slice(0, 60); }
  function plays() { try { var s = JSON.parse(localStorage.getItem('jz_save') || '{}'); return s.plays | 0; } catch (e) { return 0; } }
  var q = []; W.KZRUN_Q = q;   /* 로컬 시험에서 보낸 것 확인용 */
  function post(o) {
    o.did = did; o.v = VV(); o.app = app; o.lang = W.JZL || (W.IS_EN ? 'en' : 'ko'); /* I18N2k2 */ o.q = (W.KZQ && W.KZQ.lv) || ''; o.dev = dev(); o.w = innerWidth; o.h = innerHeight;
    q.push(o); if (q.length > 50) q.shift();
    if (!LIVE) return;
    try { var body = JSON.stringify(o).slice(0, 3900);
      if (navigator.sendBeacon) navigator.sendBeacon('/api/kzlog/run', new Blob([body], { type: 'application/json' }));
      else fetch('/api/kzlog/run', { method: 'POST', headers: { 'content-type': 'application/json' }, body: body, keepalive: true });
    } catch (e) {}
  }
  var stepSeen = {};
  function step(s, ch) { var k = s + ':' + (ch || 0); if (stepSeen[k]) return; stepSeen[k] = 1; post({ k: 'step', s: s, ch: ch || 0, plays: plays() }); }
  W.kzStep = step;
  W.kzPost = post; /* FB1-post 로비 '게임 어땠나요?' 창이 같은 길로 보냄 */
  step('boot', 0);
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
          heroes: L.heroes, cards: (L.skills || []).map(function (x) { return x[0]; }).concat((L.cards || []).map(function (x) { return 'b:' + x[0]; })), /* KZRUN2: 레벨업 기술(skills)+낮 공짜 건설(cards) */ fps: ft > 0 && fr > 20 ? Math.round(1000 * fr / ft) : (W.__kzLastFps || 0), perf: Object.assign({}, W.__kzLastPerf || {}, W.__kzPerfRun ? W.__kzPerfRun() : {}),   /* LAG6-send */   /* LAG5-send */ plays: plays(), stars: L.stars || 0 });
      } catch (e) {} }
      return r;
    };
  } catch (e) {}
  /* 의견 보내기 창 */
  W.KZFB = function () {
    var E = W.IS_EN, old = document.getElementById('kzFb'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'kzFb';
    d.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center';
    d.innerHTML = '<div style="width:86%;max-width:420px;background:#1d2236;border:3px solid #9ef0c0;border-radius:18px;padding:16px;color:#fff;font-family:sans-serif">' +
      '<div style="font:900 20px sans-serif;margin-bottom:6px">' + (E ? 'Send feedback' : '의견 보내기') + '</div>' +
      '<div style="font-size:13px;opacity:.8;margin-bottom:8px">' + (E ? 'What was fun, hard or broken? (stage, version and device are attached; no personal info)' : '재미있던 점, 어려운 점, 이상한 점을 적어 주세요. (장·버전·기기 종류만 함께 보내요. 개인정보는 보내지 않아요)') + '</div>' +
      '<textarea id="kzFbT" maxlength="400" style="width:100%;height:110px;box-sizing:border-box;border-radius:10px;padding:8px;font-size:16px"></textarea>' +
      '<div style="display:flex;gap:10px;margin-top:10px"><button id="kzFbX" style="flex:1;height:46px;border-radius:12px;border:0;font:700 17px sans-serif">' + (E ? 'Cancel' : '닫기') + '</button>' +
      '<button id="kzFbS" style="flex:1;height:46px;border-radius:12px;border:0;background:#5fd39a;font:900 17px sans-serif">' + (E ? 'Send' : '보내기') + '</button></div></div>';
    document.body.appendChild(d);
    d.querySelector('#kzFbX').onclick = function () { d.remove(); };
    d.querySelector('#kzFbS').onclick = function () {
      var m = (d.querySelector('#kzFbT').value || '').trim(); if (!m) return;
      var G = W.JZB && W.JZB.G, ss = null; try { ss = JSON.parse(localStorage.getItem('jz_save') || '{}'); } catch (e) {}
      post({ k: 'fb', m: m, ch: G && G.cfg ? String((G.cfg.act || '') + ':' + (G.cfg.chapter || '')) : 'lobby:' + ((ss && ss.chap) || ''), ph: G ? String(G.phase || '') : 'meta' });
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
  function keep(s) { try { localStorage.setItem('jz_save', JSON.stringify(s)); } catch (e) {} }
  function lobbyQuiet() {
    var meta = document.getElementById('meta'), lob = document.getElementById('s-lobby'), sb = document.querySelector('#s-lobby .startbtn');
    if (!meta || meta.classList.contains('off') || !lob || !lob.classList.contains('on') || !sb || !sb.offsetParent) return false;
    if (document.getElementById('mdl') || document.getElementById('kzFb') || document.getElementById('kzAsk') || document.querySelector('.modal')) return false;
    var G = W.JZB && W.JZB.G; if (G && meta.classList.contains('off')) return false;
    return !document.hidden;
  }
  function due(s) {
    var a = s.fbAsk || {}, p = s.plays | 0; if (a.done) return false;
    if (!(a.n | 0)) return p >= 3;
    return (a.n | 0) === 1 && p >= (a.at | 0) + 7;
  }
  function show(s) {
    open = true; var L = W.JZL || (W.IS_EN ? 'en' : 'ko'), t = T[L] || T.en, star = 0, a = s.fbAsk = s.fbAsk || {}; a.n = (a.n | 0) + 1; if (a.n >= 2) a.done = 1; keep(s);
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
  setInterval(function () {
    if (open) return; var s = S(); if (!s || !due(s)) { calm = 0; return; }
    if (!lobbyQuiet()) { calm = 0; return; }
    calm += 1; if (calm >= 5) { calm = 0; show(s); }
  }, 1000);
  W.KZASK = { show: function () { var s = S(); if (s) show(s); }, due: function () { var s = S(); return !!(s && due(s)); } };   /* 시험용 */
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
    el.addEventListener('click', function (e) { e.stopPropagation(); }, true);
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
    try { if (W.KZLOG && W.KZLOG.step) W.KZLOG.step('ext_open', kind); } catch (e) {}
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
