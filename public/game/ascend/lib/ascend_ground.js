/* ascend_ground.js - v5.34 그림 단계 2: 땅 가까이 보기 품질
   문제(사진·수치 확인): 지형 그림(1024칸)이 전장 전체(5200×3200)에 한 번 펼쳐져 그림 한 칸이 땅 약 5칸이라, 가까이서 보면 모래가 뿌옇게 뭉개졌다.
   고침: 지형 그림 위에 프로그램으로 그린 잔결 두 겹(약 70칸·약 260칸 주기)을 겹쳐 밝기와 굴곡(빛 받는 방향)을 촘촘하게 준다.
   내려받는 파일 없음(그림은 처음 한 번 캔버스로 만듦). 그리기 비용은 땅 한 장에 그림 읽기 두 번 추가.
   끄기: window.__groundOff = 1 (다음 전투부터). 세기: window.__groundTune = { a, n }. 오류: window.__groundErr. */
(function () {
  if (window.__groundHk) return; window.__groundHk = 1;
  var K = window.__groundTune = window.__groundTune || { a: .45, n: 1.0, b: .9 };
  var TX = null, done = new WeakSet(), shs = [];
  function noiseTex() {
    var T = window.THREE, S = 256, L = [8, 16, 32, 64], amp = [.5, .28, .15, .07];
    // 이어 붙여도 이음매가 없는(주기적인) 값 잡음
    var h = new Float32Array(S * S);
    for (var o = 0; o < L.length; o++) {
      var n = L[o], g = new Float32Array(n * n); for (var i = 0; i < g.length; i++) g[i] = Math.random();
      for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
        var fx = x / S * n, fy = y / S * n, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
        tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
        var a = g[(y0 % n) * n + x0 % n], b = g[(y0 % n) * n + (x0 + 1) % n], c = g[((y0 + 1) % n) * n + x0 % n], d = g[((y0 + 1) % n) * n + (x0 + 1) % n];
        h[y * S + x] += amp[o] * ((a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty);
      }
    }
    // 작은 돌 알갱이
    for (i = 0; i < 900; i++) { var px = Math.random() * S | 0, py = Math.random() * S | 0, r = 1 + Math.random() * 1.6, v = .18 + Math.random() * .2; for (var yy = -2; yy <= 2; yy++) for (var xx = -2; xx <= 2; xx++) { var q = Math.hypot(xx, yy); if (q > r) continue; var X = (px + xx + S) % S, Y = (py + yy + S) % S; h[Y * S + X] += v * (1 - q / r); } }
    var mn = 9, mx = -9; for (i = 0; i < h.length; i++) { mn = Math.min(mn, h[i]); mx = Math.max(mx, h[i]); }
    var cv = document.createElement('canvas'); cv.width = cv.height = S; var c2 = cv.getContext('2d'), im = c2.createImageData(S, S), D = im.data;
    for (y = 0; y < S; y++) for (x = 0; x < S; x++) {
      var k = y * S + x, hv = (h[k] - mn) / (mx - mn);
      var dx = (h[y * S + (x + 1) % S] - h[y * S + (x - 1 + S) % S]) / (mx - mn), dy = (h[((y + 1) % S) * S + x] - h[((y - 1 + S) % S) * S + x]) / (mx - mn);
      D[k * 4] = Math.max(0, Math.min(255, 128 + dx * 900)); D[k * 4 + 1] = Math.max(0, Math.min(255, 128 + dy * 900)); D[k * 4 + 2] = hv * 255; D[k * 4 + 3] = 255;   // R,G = 기울기, B = 높이(밝기)
    }
    c2.putImageData(im, 0, 0); var t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace;
    try { t.anisotropy = R3.r.capabilities.getMaxAnisotropy(); } catch (e) { }
    return t;
  }
  function patch(m) {
    if (done.has(m)) return; done.add(m); if (!TX) TX = noiseTex();
    var prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
    m.onBeforeCompile = function (sh, r) {
      try { if (prev) prev.call(this, sh, r); } catch (e) { (window.__groundErr = window.__groundErr || []).push('prev ' + String(e).slice(0, 100)); }
      sh.uniforms.uGN = { value: TX }; sh.uniforms.uGA = { value: K.a }; sh.uniforms.uGNk = { value: K.n }; sh.uniforms.uGB = { value: K.b };
      var vs = sh.vertexShader; if (vs.indexOf('vWP9') < 0) sh.vertexShader = vs.replace('#include <common>', '#include <common>\nvarying vec3 vWP9;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP9=(modelMatrix*vec4(transformed,1.)).xyz;');
      if (sh.vertexShader.indexOf('vWP9=') < 0) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWP9=(modelMatrix*vec4(transformed,1.)).xyz;');
      var fs = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP9;uniform sampler2D uGN;uniform float uGA;uniform float uGNk;uniform float uGB;');
      fs = fs.replace('#include <map_fragment>', '#include <map_fragment>\n{vec4 g1=texture2D(uGN,vWP9.xz/70.);vec4 g2=texture2D(uGN,vWP9.zx/260.+.41);float hb=g1.b*.6+g2.b*.4;diffuseColor.rgb*=(1.-uGA*.5+uGA*hb)*uGB;}');
      fs = fs.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec4 g1=texture2D(uGN,vWP9.xz/70.);vec4 g2=texture2D(uGN,vWP9.zx/260.+.41);vec2 sl=(g1.rg-.5)*.6+(g2.gr-.5)*.4;normal=normalize(normal+(viewMatrix*vec4(-sl.x,0.,-sl.y,0.)).xyz*uGNk);}');
      sh.fragmentShader = fs; shs.push(sh); if (shs.length > 40) shs.shift();
    };
    m.customProgramCacheKey = function () { return (pk ? pk.call(this) : '') + '|gnd1'; };
    m.needsUpdate = true;
  }
  setInterval(function () {
    try {
      if (window.__groundOff || typeof R3 === 'undefined' || !R3 || !R3.envG || !window.THREE) return;
      var ch = R3.envG.children;
      for (var i = 0; i < ch.length; i++) { var o = ch[i], g = o.geometry, m = o.material; if (!o.isMesh || !g || g.type !== 'PlaneGeometry' || Array.isArray(m) || !m || !m.isMeshStandardMaterial) continue; if (!(m.userData && m.userData.t348)) continue; patch(m); }   // 지형 그림을 입힌 땅만
      for (var j = 0; j < shs.length; j++) { shs[j].uniforms.uGA.value = K.a; shs[j].uniforms.uGNk.value = K.n; shs[j].uniforms.uGB.value = K.b; }
    } catch (er) { (window.__groundErr = window.__groundErr || []).length < 5 && window.__groundErr.push(String(er).slice(0, 160)); }
  }, 600);
})();
