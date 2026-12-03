/* ASCEND v3.64 — battle start waits for my frame
   The match used to start ticking while my frame's model was still loading (3–5 s of an empty spot).
   Now the battle is held (clock stopped) behind a short loading card until my frame's model is in the scene and the
   shaders are compiled; then it starts with the frame already standing there. Never holds longer than 10 s. */
(function () {
  'use strict';
  var S = { g: null, held: false, done: false, t0: 0, warm: false };
  var card = null;
  var show = function (txt, k) {
    if (!card) { card = document.createElement('div'); card.id = 'rdyCard';
      card.style.cssText = 'position:fixed;inset:0;z-index:95;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(ellipse at center,rgba(10,16,30,.92),rgba(2,4,10,.98));color:#eaf3fc;font:700 15px "Noto Sans KR",sans-serif;letter-spacing:.06em;transition:opacity .35s';
      card.innerHTML = '<div style="font:800 13px Rajdhani,sans-serif;letter-spacing:.4em;color:#8fb4ff">SORTIE</div><div id="rdyTxt"></div><div style="width:260px;height:4px;border-radius:2px;background:rgba(255,255,255,.12);overflow:hidden"><i id="rdyBar" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#3ad7ff,#ffc24a);transition:width .2s"></i></div>';
      document.body.appendChild(card); }
    card.style.opacity = '1'; card.style.display = 'flex'; document.getElementById('rdyTxt').textContent = txt; document.getElementById('rdyBar').style.width = Math.round(k * 100) + '%';
  };
  var hideCard = function () { if (!card) return; card.style.opacity = '0'; setTimeout(function () { if (card && card.style.opacity === '0') card.style.display = 'none'; }, 380); };
  var L = function (ko, en) { try { return (typeof LANG !== 'undefined' && LANG === 'en') ? en : ko; } catch (e) { return ko; } };
  var finish = function () { S.done = true; S.st0 = 0; S.run = 0; if (S.held && G) G.paused = false; S.held = false; hideCard(); };
  // 프레임 간격 감시: 50ms 아래가 연속 몇 번인지
  var FR = { last: 0, calm: 0 }; var frTick = function (t) { if (FR.last) { var d = t - FR.last; FR.calm = d < 50 ? FR.calm + 1 : 0; } FR.last = t; requestAnimationFrame(frTick); }; requestAnimationFrame(frTick);
  // 전투가 시작되는 바로 그 순간(첫 그리기 전) 카드를 덮는다
  var early = function () { try { if (typeof newMatch !== 'function' || newMatch.__rdy) return false; var nm = newMatch; newMatch = function () { try { show(L('전장 진입', 'Entering the field'), .1); FR.calm = 0; } catch (e) { } return nm.apply(this, arguments); }; newMatch.__rdy = 1; return true; } catch (e) { return false; } };
  if (!early()) { var en = 0, ei = setInterval(function () { if (early() || ++en > 100) clearInterval(ei); }, 200); }
  setInterval(function () {
    try {
      if (typeof G === 'undefined' || !G || G.over || G.client) { if (S.held) finish(); else hideCard(); if (typeof G === 'undefined' || !G) S.g = null; return; }
      if (G !== S.g) { S.g = G; S.done = false; S.held = false; S.warm = false; S.st0 = 0; S.run = 0; S.t0 = performance.now(); }
      if (S.done) return;
      var u = G.local && G.local.unit; if (!u) { if (performance.now() - S.t0 > 10000) finish(); return; }
      var R = window.R3, e = R && R.units && R.units.get(u.id);
      var el0 = (performance.now() - S.t0) / 1000; var A0 = window.__AX, want = e && e.mdlWant, wc = want && A0 && A0.mc ? A0.mc(want) : null; if (want && !wc) { try { A0 && A0.mdlGet && A0.mdlGet(want); } catch (er) {} }
      var ready = !!(e && e.root && e.root.parent && ((e.mdl && e.mdl.obj) || (wc && wc.st === 'fail') || (!want && el0 > 1.5) || (typeof gfxMode === 'function' && gfxMode() === '2d')));   /* v4.13: wait until MY frame's model is really attached (only a failed file or 2D mode skip it), up to 12 s */
      if (!S.held && !ready) { S.held = true; G.paused = true; }
      var el = (performance.now() - S.t0) / 1000;
      /* v5.15 (전투 초반 끊김): 폭발 효과 묶음을 미리 전투 장면에 넣은 뒤 그리기 준비를 한다. 첫 폭발 때 준비하느라 멈추지 않게. (장식 기다리기는 효과가 확인되지 않아 넣지 않음) */
      if (ready && !S.warm) { S.warm = true; if (S.held) show(L('셰이더 준비 중…', 'Preparing shaders…'), .85);
        try { var X = window.__xfx && window.__xfx.fx; if (X) { var ms = []; for (var kb in X.b) if (X.b[kb] && X.b[kb].mesh) ms.push(X.b[kb].mesh); (X.debris && X.debris.groups || []).forEach(function (g) { if (g && g.mesh) ms.push(g.mesh); }); ms.forEach(function (m) { if (m.parent !== R.scene) R.scene.add(m); }); X.scene = R.scene; } } catch (er) {}
        /* v5.21 (전투 중 효과가 처음 나올 때 0.2~0.5초 멈춤): 그리기 준비(compile)는 보이는 물체만 하므로, 숨어 있는 효과 묶음도 잠깐 켜서 같이 준비한 뒤 되돌린다 */
        var hid = []; if (!window.__warmAllOff) try { R.scene.traverse(function (o) { if (!o.visible) { hid.push(o); o.visible = true; } }); } catch (er) {}
        try { R.r.compile(R.scene, R.cam); } catch (er) {}
        for (var hi = 0; hi < hid.length; hi++) hid[hi].visible = false; window.__rdyWarmN = hid.length;
        S.st0 = performance.now(); return; }
      /* v5.18 (전투 시작 0.1~0.5초에 0.15~1.2초 멈춤이 눈에 보였다): 모델이 이미 있어도 출격 카드를 덮은 채(시간 멈춤) 화면을 미리 그려 두고,
         프레임이 연속 5번 50ms 아래로 가라앉으면(최소 0.35초, 최대 2.5초) 카드를 걷는다 */
      if (ready && S.st0 && !(el > 12)) { var sd = (performance.now() - S.st0) / 1000; if (!S.held) { S.held = true; G.paused = true; } show(L('전장 진입', 'Entering the field'), Math.min(1, .9 + sd * .04));
        if (!S.run && ((sd > .35 && FR.calm >= 5) || sd > 2.5)) { S.run = performance.now(); FR.calm = 0; if (G) G.paused = false; }   // 2단계: 카드는 덮은 채 시간을 흘려 적·탄의 첫 등장 끊김도 카드 뒤에서 지나가게 한다
        if (S.run) { var rd = (performance.now() - S.run) / 1000; if (G) G.paused = false; if ((G && G.t > .8 && FR.calm >= 5) || rd > 1.6) { window.__rdySettle = { ms: Math.round(sd * 1000), calm: FR.calm, gt: G ? +G.t.toFixed(2) : null }; S.held = false; finish(); } }
        return; }
      if (ready || el > 12) { finish(); return; }
      if (S.held) show(L('기체 불러오는 중…', 'Loading your frame…'), Math.min(.8, el / 8));
    } catch (er) { try { finish(); } catch (e2) {} }
  }, 100);
  /* v4.13: whenever the chosen frame changes (hangar, sortie pick, promotion) its model is fetched right away, so the next sortie starts with it */
  setInterval(function () { try { var A = window.__A, AX = window.__AX; if (!A || !AX || !AX.mc || !AX.mdlGet) return; var r = A.R && A.R(); if (!r || !r.mech) return; var M = A.MECHS && A.MECHS[r.mech]; var f = (M && M.mdl) || r.mech; if (f !== S.pre || !AX.mc(f)) { S.pre = f; if (!AX.mc(f)) AX.mdlGet(f); } } catch (e) {} }, 1500);
  window.__ready = S;
})();
