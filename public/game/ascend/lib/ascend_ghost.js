/* ascend_ghost.js - v5.57 그림 17: 대시 잔상을 흰 철망 대신 팀 색 반투명으로
   문제(사진): 돌진·대시 때 내 기체 잔상이 최대 7개, 하늘색 테두리 빛(빛 더하기)으로 그려져 철망처럼 번쩍이며 화면을 크게 덮었다.
   고침: 잔상은 4개까지만 쓰고, 재질을 '내 기체 금색' 반투명 실루엣으로 바꾼다(가장자리는 조금 진하고 안쪽은 옅게, 빛 더하기 대신 보통 겹치기).
   게임이 잔상마다 정하는 투명도(사라지는 속도)는 그대로 따른다. 끄기: window.__ghostOff = 1 (다음 출격부터). 조절: window.__ghostTune { a, edge, n }. 오류: window.__ghostErr */
(function () {
  if (window.__ghostHk) return; window.__ghostHk = 1;
  var K = window.__ghostTune = window.__ghostTune || { a: .55, edge: .5, n: 4 };
  var ERR = function (e) { (window.__ghostErr = window.__ghostErr || []).length < 6 && window.__ghostErr.push(String(e).slice(0, 160)); };
  var COL = 0xffd27a;   // 내 기체 테두리 빛(v5.33)과 같은 금색
  function mat() {
    var T = window.THREE, m = new T.MeshNormalMaterial({ transparent: true, opacity: 0, depthWrite: false });
    m.blending = T.NormalBlending; m.userData.ghost2 = 1; var col = new T.Color(COL);
    m.onBeforeCompile = function (sh) {
      sh.uniforms.uGC = { value: col }; sh.uniforms.uGA = { value: K.a }; sh.uniforms.uGE = { value: K.edge };
      sh.fragmentShader = 'uniform vec3 uGC; uniform float uGA; uniform float uGE;\n' + sh.fragmentShader.replace(/gl_FragColor\s*=\s*vec4\(\s*packNormalToRGB\(\s*normal\s*\)\s*,\s*[^)]*\)\s*;/,
        'float rimK=pow(1.0-abs(normal.z),2.2);float k=(0.16+uGE*rimK)*opacity*uGA;gl_FragColor=vec4(uGC*(0.75+0.45*rimK),k);');
      m.userData.sh = sh;
    };
    m.customProgramCacheKey = function () { return 'ghost2'; };
    return m;
  }
  setInterval(function () {
    try {
      if (window.__ghostOff || typeof G === 'undefined' || !G || !G.local || !G.local.unit || typeof R3 === 'undefined' || !R3 || !R3.units) return;
      var e = R3.units.get(G.local.unit.id); var fx = e && e.mfx; if (!fx || !fx.ghosts || !fx.ghosts.length || fx.__ghost2) return;
      fx.__ghost2 = 1;
      while (fx.ghosts.length > K.n) { var x = fx.ghosts.pop(); try { x.w.visible = false; if (x.w.parent) x.w.parent.remove(x.w); } catch (er) { } }
      fx.ghosts.forEach(function (g) { g.obj.traverse(function (o) { if (o.isSkinnedMesh || o.isMesh) o.material = mat(); }); });
    } catch (er) { ERR(er); }
  }, 500);
})();
