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
  var finish = function () { S.done = true; if (S.held && G) G.paused = false; S.held = false; hideCard(); };
  setInterval(function () {
    try {
      if (typeof G === 'undefined' || !G || G.over || G.client) { if (S.held) finish(); if (!G) S.g = null; return; }
      if (G !== S.g) { S.g = G; S.done = false; S.held = false; S.warm = false; S.t0 = performance.now(); }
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
        try { R.r.compile(R.scene, R.cam); } catch (er) {} return; }
      if (ready || el > 12) { finish(); return; }
      if (S.held) show(L('기체 불러오는 중…', 'Loading your frame…'), Math.min(.8, el / 8));
    } catch (er) { try { finish(); } catch (e2) {} }
  }, 100);
  /* v4.13: whenever the chosen frame changes (hangar, sortie pick, promotion) its model is fetched right away, so the next sortie starts with it */
  setInterval(function () { try { var A = window.__A, AX = window.__AX; if (!A || !AX || !AX.mc || !AX.mdlGet) return; var r = A.R && A.R(); if (!r || !r.mech) return; var M = A.MECHS && A.MECHS[r.mech]; var f = (M && M.mdl) || r.mech; if (f !== S.pre || !AX.mc(f)) { S.pre = f; if (!AX.mc(f)) AX.mdlGet(f); } } catch (e) {} }, 1500);
  window.__ready = S;
})();
