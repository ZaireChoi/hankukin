/* ascend_mspark.js - v5.65 그림 12: 금속에 맞을 때 불꽃
   전에는 총알이 로봇에 맞아도 공통 타격 효과(fx 1)와 피해 숫자만 나왔다. 게임의 작은 효과 조각은 둥근 점이라 불꽃처럼 안 보인다.
   이제 방향이 있는 타격(hurt 의 ang 값이 있을 때)이 로봇에 맞으면, 맞은 면에서 쏜 쪽으로 짧은 빛줄기 불꽃 5~8개가 튀고
   아래로 떨어지며 0.15~0.35초에 사라진다(흰색 -> 노랑 -> 주황). 날아가는 방향으로 길게 늘인 얇은 막대(InstancedMesh, 빛 더하기)로 그린다.
   (처음엔 1픽셀 선으로 그렸는데 너무 가늘어 사진에서 거의 안 보여 막대로 바꿈)
   보병·생물(cls 이름에 inf/pilot/zeta/bug/beast/swarm)은 빼고, 같은 유닛은 0.07초에 한 번만, 불꽃은 최대 160줄.
   끄기: window.__msparkOff = 1. 오류: window.__msparkErr. 횟수: window.__msparkN */
(function () {
  if (window.__msparkHk) return; window.__msparkHk = 1;
  var ERR = function (e) { (window.__msparkErr = window.__msparkErr || []).length < 6 && window.__msparkErr.push(String(e).slice(0, 160)); };
  var SOFT = /inf|pilot|zeta|bug|beast|swarm|human|soldier/i;
  var MAX = 160, S = [], mesh = null, lastT = 0, scn = null, D = null, V = null, C = null;
  var build = function () {
    var T = window.THREE; if (!T || typeof R3 === 'undefined' || !R3 || !R3.scene) return false;
    if (mesh && scn === R3.scene && mesh.parent) return true;
    if (!mesh) {
      var g = new T.BoxGeometry(1, 1, 1); g.translate(0, 0, -.5); // 앞끝(머리)이 원점, 꼬리는 뒤로
      var m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
      mesh = new T.InstancedMesh(g, m, MAX); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.name = 'mspark'; mesh.userData.keep = 1; mesh.castShadow = false; mesh.receiveShadow = false;
      mesh.count = 0; D = new T.Object3D(); V = new T.Vector3(); C = new T.Color();
      mesh.setColorAt(0, C.setRGB(1, 1, 1));
    }
    if (mesh.parent) mesh.parent.remove(mesh);
    R3.scene.add(mesh); scn = R3.scene; return true;
  };
  var tick = function () {
    try {
      if (!mesh) return;
      var now = performance.now() / 1000, dt = Math.min(.05, lastT ? now - lastT : .016); lastT = now;
      if (typeof G !== 'undefined' && G && G.paused) dt = 0;
      var n = 0;
      for (var i = S.length - 1; i >= 0; i--) {
        var s = S[i]; s.l -= dt; s.vh -= 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.h += s.vh * dt; s.vx *= .96; s.vy *= .96;
        if (s.l <= 0 || s.h < 0) S.splice(i, 1);
      }
      for (var j = 0; j < S.length && n < MAX; j++) {
        var q = S[j], k = q.l / q.ml, sp = Math.hypot(q.vx, q.vh, q.vy) || 1, L = Math.max(4, sp * (.03 + .025 * k)), wd = 1.1 + 1.1 * k;
        D.position.set(q.x, q.h, q.y); V.set(q.x + q.vx, q.h + q.vh, q.y + q.vy); D.lookAt(V); // +Z 가 날아가는 쪽, 막대는 -Z(지나온 쪽)로 늘어짐
        D.scale.set(wd, wd, L); D.updateMatrix(); mesh.setMatrixAt(n, D.matrix);
        var b = .9 + 1.8 * k; // 처음엔 흰-노랑(1보다 커서 빛 번짐에 잡힘), 사라질수록 주황
        mesh.setColorAt(n, C.setRGB(b, b * (.36 + .42 * k), b * (.05 + .28 * k * k)));
        n++;
      }
      mesh.count = n; mesh.visible = n > 0;
      mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    } catch (er) { ERR(er); }
  };
  var add = function (u, ang) {
    if (!build()) return;
    var rr = (u.r || 20) * .75, ix = u.x - Math.cos(ang) * rr, iy = u.y - Math.sin(ang) * rr;
    var hh = 40; try { if (typeof unitH === 'function') hh = unitH(u); } catch (e) { }
    var hy = hh * (.45 + Math.random() * .35) + (u.z || 0);
    var back = ang + Math.PI, c = 5 + (Math.random() * 4 | 0);
    for (var i = 0; i < c && S.length < MAX; i++) {
      var a = back + (Math.random() - .5) * 2.0, sp = 260 + Math.random() * 380, l = .15 + Math.random() * .2;
      S.push({ x: ix, y: iy, h: hy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vh: 60 + Math.random() * 260, l: l, ml: l });
    }
    window.__msparkN = (window.__msparkN || 0) + 1;
  };
  window.__msparkAt = function (u, ang) { try { add(u, ang); } catch (er) { ERR(er); } }; // 시험용: 한 유닛 앞면에 불꽃 띄우기
  var tries = 0;
  var hook = function () {
    try {
      if (typeof hurt !== 'function' || typeof render !== 'function') { if (++tries < 60) setTimeout(hook, 1000); return; }
      var h0 = hurt;
      var w = function (u, amt, src, ang) {
        var was = u && !u.dead && !(u.spawnProt > 0) && !(u.evade > 0) && !(u.phase > 0);
        var r = h0.apply(this, arguments);
        try {
          if (window.__msparkOff || !was || ang == null || !(amt > 0) || !src || src.kind === 'env' || typeof G === 'undefined' || !G) return r;
          if (u.cls && SOFT.test(u.cls)) return r;
          var t = G.t || 0; if (u._mspT && t - u._mspT < .07 && t >= u._mspT) return r; u._mspT = t;
          add(u, ang);
        } catch (er) { ERR(er); }
        return r;
      };
      w.__msp = 1; hurt = w; window.hurt = w;
      var r0 = render; render = function () { tick(); return r0.apply(this, arguments); }; window.render = render;
    } catch (er) { ERR(er); }
  };
  hook();
})();
