/* ascend_contact.js - v5.54 그림 19: 로봇 발밑 접지 그림자
   문제(사진·측정): 로봇의 발밑 그림자 판이 장면에서 떨어져 있어(부모 없음) 아예 그려지지 않았다. 원인은 v3.84 땅 얼룩 지우기(ascend_noground.js)가 동그란 그림자 판을 얼룩으로 보고 떼어 낸 것. 또 모든 유닛이 같은 발밑 그림자 판(가운데 진하기 0.5, 반지름 28)을 써서, 큰 로봇 밑에서는 작고 흐려
   밝은 사막·낮은 그래픽(실제 그림자 꺼짐)에서 로봇이 떠 보였다.
   고침: 로봇(arkframe)만 그림자 판을 바꾼다. 크기는 모델 발 너비에 맞추고, 가운데는 더 진하게(0.72) 가장자리는 부드럽게.
   공중에 뜨면 판은 땅에 남고 높을수록 작고 옅어진다. 높은 그래픽(실제 그림자 있음)에서는 조금 옅게(0.75배) 해서 두 그림자가 겹쳐 너무 검지 않게.
   끄기: window.__contactOff = 1 (원래 판으로 돌아감). 조절: window.__contactTune = { a, r }. 오류: window.__contactErr */
(function () {
  if (window.__contactHk) return; window.__contactHk = 1;
  var K = window.__contactTune = window.__contactTune || { a: .72, r: .5 };
  var ERR = function (e) { (window.__contactErr = window.__contactErr || []).length < 6 && window.__contactErr.push(String(e).slice(0, 160)); };
  var TEX = null;
  function tex() {
    if (TEX) return TEX; var T = window.THREE, N = 128, c = document.createElement('canvas'); c.width = c.height = N; var g = c.getContext('2d');
    var gr = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.35, 'rgba(0,0,0,.85)'); gr.addColorStop(.7, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, N, N); TEX = new T.CanvasTexture(c); return TEX;
  }
  function footR(e) {
    if (e.__ctR) return e.__ctR;
    try {
      var T = window.THREE, o = e.mdl && e.mdl.obj; if (!o) return 0;
      o.updateWorldMatrix(true, true); var b = new T.Box3().setFromObject(o), s = e.root.scale.x || 1;
      var w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / s;   // 루트 기준 너비
      e.__ctR = Math.max(18, Math.min(110, w * K.r));
    } catch (er) { ERR(er); e.__ctR = 30; }
    return e.__ctR;
  }
  function tick() {
    try {
      if (typeof G === 'undefined' || !G || !G.units || typeof R3 === 'undefined' || !R3 || !R3.units || !window.THREE) return;
      var off = !!window.__contactOff, hi = typeof gfxMode === 'function' && gfxMode() === 'high';
      for (var i = 0; i < G.units.length; i++) {
        var u = G.units[i]; if (!u || u.cls !== 'arkframe') continue;
        var e = R3.units.get(u.id); if (!e || !e.blob || !e.root) continue; var b = e.blob;
        if (off) { if (b.userData.ctOrig) { b.material = b.userData.ctOrig; b.userData.ctOrig = null; b.scale.setScalar(b.userData.ctS0 || b.scale.x); } continue; }
        if (!e.mdl || !e.mdl.obj) continue;
        if (!b.userData.ctOrig) { b.userData.ctOrig = b.material; b.userData.ctS0 = b.scale.x; b.material = new THREE.MeshBasicMaterial({ map: tex(), transparent: true, depthWrite: false, opacity: K.a, polygonOffset: true, polygonOffsetFactor: -2 }); b.renderOrder = 1; }
        if (u.dead) { b.visible = false; continue; }
        b.userData.groundOK = 1;   // ascend_noground.js가 동그란 판을 모두 '땅 얼룩'으로 보고 떼어 냈다(작은 그림자 예외가 네모 판에만 적용됨) -> 지우지 말 것 표시
        if (!b.parent) { e.root.add(b); b.userData.ctAttached = 1; }   // 측정: 로봇의 그림자 판이 장면에서 떨어져 있었다(부모 없음) -> 로봇에 다시 붙인다
        b.visible = true;
        var s = e.root.scale.x || 1, gy = 0;
        try { gy = (typeof unitH === 'function' ? unitH(u) : 0) - (u.flyH || 0); } catch (er) { }
        if (b.parent === e.root) {
          var h = Math.max(0, e.root.position.y - gy), k = Math.max(.25, 1 - h / 420);
          b.position.y = (gy + 1.5 - e.root.position.y) / s;
          b.scale.setScalar(footR(e) * (.55 + .45 * k));
          b.material.opacity = K.a * k * (hi ? .75 : 1);
        } else { b.scale.setScalar(footR(e)); b.material.opacity = K.a * (hi ? .75 : 1); }
      }
    } catch (er) { ERR(er); }
  }
  (function loop() { tick(); requestAnimationFrame(loop); })();
})();
