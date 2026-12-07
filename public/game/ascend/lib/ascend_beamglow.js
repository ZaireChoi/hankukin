/* ascend_beamglow.js - v5.66 그림 10: 빔·레이저·총알 줄기 - 가운데는 밝고 가장자리는 색
   전에는 총알 줄기(R3.tr8, 상자 하나)를 한 가지 색 x2.4 로 칠해 거의 하얀 막대로만 보였다(사진: 하얀 판).
   이제 R3.syncBullets 가 끝난 뒤 같은 자리에 2.1배 굵은 색 테두리(처음 2.7배·0.75는 로봇 위까지 뿌옇게 덮어 줄임) 줄기(빛 더하기, 색만 진하게)를 하나 더 그리고,
   가운데 줄기는 흰빛 쪽으로 45% 섞어 '흰 심 + 색 테두리'가 되게 한다. 테두리는 가운데보다 4% 길다.
   끄기: window.__beamglowOff = 1 (테두리 숨김, 가운데 색 원래대로). 조절: window.__beamglowTune {w, a, core}. 오류: window.__beamglowErr */
(function () {
  if (window.__beamglowHk) return; window.__beamglowHk = 1;
  var K = window.__beamglowTune = window.__beamglowTune || { w: 2.1, a: .45, core: .45 };
  var ERR = function (e) { (window.__beamglowErr = window.__beamglowErr || []).length < 6 && window.__beamglowErr.push(String(e).slice(0, 160)); };
  var sh = null, Ms = null, M = null, C = null, W = null, scn = null;
  var make = function (R) {
    var T = window.THREE; if (!T || !R.tr8 || !R.scene) return false;
    if (sh && scn === R.scene && sh.parent) return true;
    if (!sh) {
      var mat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
      sh = new T.InstancedMesh(R.tr8.geometry, mat, R.tr8.instanceMatrix.count || 1600);
      sh.frustumCulled = false; sh.name = 'beamglow'; sh.userData.keep = 1; sh.renderOrder = (R.tr8.renderOrder || 0) - 1; sh.count = 0;
      sh.setColorAt(0, new T.Color(1, 1, 1));
      Ms = new T.Matrix4(); M = new T.Matrix4(); C = new T.Color(); W = new T.Color(1, 1, 1);
    }
    if (sh.parent) sh.parent.remove(sh);
    R.scene.add(sh); scn = R.scene; return true;
  };
  var lastRun = 0;
  var after = function (R) {
    try {
      var tn = performance.now(); if (tn - lastRun < 2) return; lastRun = tn; // 두 번 감싸져도 한 화면에 한 번만
      if (window.__beamglowOff) { if (sh) sh.count = 0; return; }
      if (!make(R)) return;
      var tr = R.tr8, n = Math.min(tr.count || 0, sh.instanceMatrix.count); sh.count = n; if (!n) return;
      Ms.makeScale(1.04, K.w, K.w);
      var hasC = !!tr.instanceColor;
      for (var i = 0; i < n; i++) {
        tr.getMatrixAt(i, M); M.multiply(Ms); sh.setMatrixAt(i, M);
        if (hasC) {
          tr.getColorAt(i, C);
          var mx = Math.max(C.r, C.g, C.b, 1e-4);
          // 테두리: 같은 색을 진하게(가장 밝은 채널 기준으로 맞춤) x a
          W.setRGB(C.r / mx * K.a, C.g / mx * K.a, C.b / mx * K.a);
          // 흰 총알(색 차이 거의 없음)은 테두리를 옅은 하늘색으로
          if (Math.max(C.r, C.g, C.b) - Math.min(C.r, C.g, C.b) < .08 * mx) W.setRGB(.35 * K.a, .6 * K.a, K.a);
          sh.setColorAt(i, W);
          // 가운데: 흰빛 쪽으로 섞기(밝기는 유지)
          C.r = C.r + (mx - C.r) * K.core; C.g = C.g + (mx - C.g) * K.core; C.b = C.b + (mx - C.b) * K.core; tr.setColorAt(i, C);
        }
      }
      sh.instanceMatrix.needsUpdate = true; if (sh.instanceColor) sh.instanceColor.needsUpdate = true; if (tr.instanceColor) tr.instanceColor.needsUpdate = true;
    } catch (er) { ERR(er); }
  };
  var tries = 0;
  var hook = function () {
    try {
      var R = window.R3;
      if (!R || typeof R.syncBullets !== 'function' || !R.tr8) { if (++tries < 90) setTimeout(hook, 1000); return; }
      if (R.syncBullets.__bglow) return;
      var sb = R.syncBullets;
      var w = function () { var r = sb.apply(this, arguments); after(this && this.tr8 ? this : R); return r; };
      for (var k in sb) { try { w[k] = sb[k]; } catch (e) { } }
      w.__bglow = 1; R.syncBullets = w;
    } catch (er) { ERR(er); }
  };
  hook();
  // 다른 파일이 나중에 syncBullets 를 다시 감싸도 다시 걸기
  setInterval(function () { try { var R = window.R3; if (R && typeof R.syncBullets === 'function' && !R.syncBullets.__bglow) hook(); } catch (e) { } }, 3000);
})();
