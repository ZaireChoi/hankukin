/* ascend_mzfx.js - v5.56 그림 11: 총구 섬광을 눈에 보이게
   문제(측정·사진): 총을 쏠 때마다 섬광(빛 공)이 생기지만, 지름 11~20(로봇 키 약 90)에 0.07초라 사진에서도 거의 안 보였다.
   또 총을 손에 쥐게 바꾼(v5.16) 뒤에도 섬광은 예전 총 자리(몸 근처)에서 터졌다(화면 좌표로 측정).
   고침: 기존 섬광이 내 기체 총구 근처에 생기는 순간, 같은 색의 네 갈래 별 모양 빛을 2.6배 크기로 겹쳐 0.09초 보여 준다.
   빛(광원)을 늘리지 않고 그림 한 장만 쓰므로 그리기 준비가 새로 생기지 않는다. 미리 6장을 만들어 돌려 쓴다.
   게임 시간(느린 화면·멈춤)을 따른다. 끄기: window.__mzfxOff = 1. 오류: window.__mzfxErr. 횟수: window.__mzfxN */
(function () {
  if (window.__mzfxHk) return; window.__mzfxHk = 1;
  var ERR = function (e) { (window.__mzfxErr = window.__mzfxErr || []).length < 6 && window.__mzfxErr.push(String(e).slice(0, 160)); };
  window.__mzfxN = 0;
  var TEX = null, POOL = [], live = [], hooked = null;
  function tex() {
    if (TEX) return TEX; var T = window.THREE, N = 128, c = document.createElement('canvas'); c.width = c.height = N; var g = c.getContext('2d');
    var C = N / 2;
    var core = g.createRadialGradient(C, C, 0, C, C, C * .45); core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(.4, 'rgba(255,255,255,.75)'); core.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = core; g.fillRect(0, 0, N, N);
    g.globalCompositeOperation = 'lighter';
    [[0, 1], [Math.PI / 2, 1], [Math.PI / 4, .55], [-Math.PI / 4, .55]].forEach(function (r) {   // 네 갈래 빛줄기(가로·세로 길게, 대각선 짧게)
      g.save(); g.translate(C, C); g.rotate(r[0]);
      var gr = g.createLinearGradient(-C, 0, C, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,' + (.9 * r[1]) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(-C * r[1], 0); g.lineTo(0, -4); g.lineTo(C * r[1], 0); g.lineTo(0, 4); g.closePath(); g.fill(); g.restore();
    });
    TEX = new T.CanvasTexture(c); return TEX;
  }
  function get() {
    var T = window.THREE, s = POOL.find(function (x) { return !x.visible; });
    if (!s) { if (POOL.length >= 6) s = POOL[0]; else { s = new T.Sprite(new T.SpriteMaterial({ map: tex(), transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: true, toneMapped: false })); s.userData.keep = 1; s.userData.groundOK = 1; s.onBeforeRender = function () { }; /* 묶음 그리기(ascend_lean)에서 빼기 */ s.visible = false; POOL.push(s); } }
    return s;
  }
  var _bb = null, _c = null, _g = null;
  /* 손에 쥔 총(v5.16 ascend_hold.js)의 실제 끝 위치: 손바닥에서 총 몸통 가운데 쪽 방향으로, 총 상자의 가장 먼 꼭짓점까지 */
  function heldTip(e) {
    var T = window.THREE, h = e.__hold, gun = h && (h.gun || h.sgun); if (!gun || !gun.visible || !gun.userData || !gun.userData.body) return null;
    _bb = _bb || new T.Box3(); _c = _c || new T.Vector3(); _g = _g || new T.Vector3();
    gun.updateMatrixWorld(true); _bb.setFromObject(gun.userData.body); if (_bb.isEmpty()) return null;
    _bb.getCenter(_c); gun.getWorldPosition(_g);
    var dir = _c.clone().sub(_g); var dl = dir.length(); if (dl < 1e-3) return null; dir.multiplyScalar(1 / dl);
    var mx = 0, mn = _bb.min, xx = _bb.max, q = new T.Vector3();   // 상자 꼭짓점 8개 중 총 방향으로 가장 먼 점까지 = 총구
    for (var i = 0; i < 8; i++) { q.set(i & 1 ? xx.x : mn.x, i & 2 ? xx.y : mn.y, i & 4 ? xx.z : mn.z); var d = q.sub(_g).dot(dir); if (d > mx) mx = d; }
    return _g.clone().addScaledVector(dir, mx * .97);
  }
  function spawn(src) {
    var e = null, u = null; try { u = G.local.unit; e = R3.units.get(u.id); } catch (er) { }
    if (!e || !u || !u.w) return;
    if (!(u.fireT > (u.w.rate || .5) * .7)) { window.__mzfxMiss = 'notfiring'; return; }   // 방금 쏜 순간의 섬광만(내 기체)
    var tip = heldTip(e);
    if (tip) src.position.copy(tip);   // 측정: 원래 섬광은 총을 손에 쥐기 전 옛 총 자리(몸 근처)에서 터졌다 -> 실제 총 끝으로 옮긴다
    else if (!e.muzzle || src.position.distanceTo(e.muzzle) > 30) { window.__mzfxMiss = 'far'; return; }
    var s = get(); if (s.parent !== R3.scene) R3.scene.add(s);
    s.position.copy(src.position); s.material.color.copy(src.material.color).multiplyScalar(1.15); s.material.rotation = Math.random() * Math.PI;
    s.userData.s0 = Math.max(14, src.scale.x) * 2.6; s.userData.t = 0; s.userData.L = .09; s.scale.setScalar(s.userData.s0); s.material.opacity = 1; s.visible = true;
    if (live.indexOf(s) < 0) live.push(s); window.__mzfxN++; window.__mzfxLast = performance.now(); window.__mzfxTip = !!tip;
  }  function hook() {
    if (typeof R3 === 'undefined' || !R3 || !R3.scene || hooked === R3.scene) return;
    var sc = R3.scene, a0 = sc.add; hooked = sc;
    sc.add = function () {
      var r = a0.apply(this, arguments);
      if (!window.__mzfxOff && R3.glowTex) for (var i = 0; i < arguments.length; i++) { var o = arguments[i]; try { if (o && o.isSprite && o.material && o.material.map === R3.glowTex && o.material.opacity > .9 && o.scale.x >= 6 && o.scale.x <= 30 && !o.userData.mzfx) spawn(o); } catch (er) { ERR(er); } }
      return r;
    };
  }
  var last = performance.now();
  (function loop() {
    try {
      hook();
      var now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
      var k = 1; try { if (typeof G !== 'undefined' && G) { if (G.paused) k = 0; else if (G.slowK != null) k = G.slowK; } } catch (er) { }
      for (var i = live.length - 1; i >= 0; i--) {
        var s = live[i], d = s.userData; d.t += dt * k; var f = 1 - d.t / d.L;
        if (f <= 0) { s.visible = false; live.splice(i, 1); continue; }
        s.material.opacity = Math.min(1, f * 1.4); s.scale.setScalar(d.s0 * (.85 + (1 - f) * .45));
      }
    } catch (er) { ERR(er); }
    requestAnimationFrame(loop);
  })();
})();
