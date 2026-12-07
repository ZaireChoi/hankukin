/* ascend_bloomlite.js - v5.60 속도 12: 빛 번짐(블룸) 처리 비용 조절
   측정: 빛 번짐 처리가 화면 해상도를 낮춰도(예: 1152x648) 원래 크기(1440x810)로 계산되고 있었고, 궤도 기지에서 한 화면에 약 2~3ms를 썼다.
   고침: 빛 번짐 처리만 화면의 절반 크기로 계산한다(빛 번짐은 원래 흐릿하게 퍼지는 효과라 모습 차이가 작다). 화면 크기가 바뀔 때도 계속 절반.
   끄기: window.__bloomliteOff = 1 (다음 새로고침부터). 조절: window.__bloomliteTune { k }. 오류: window.__bloomliteErr */
(function () {
  if (window.__bloomliteHk) return; window.__bloomliteHk = 1;
  var K = window.__bloomliteTune = window.__bloomliteTune || { k: .5 };
  var ERR = function (e) { (window.__bloomliteErr = window.__bloomliteErr || []).length < 6 && window.__bloomliteErr.push(String(e).slice(0, 160)); };
  var done = new WeakSet();
  setInterval(function () {
    try {
      if (window.__bloomliteOff || typeof R3 === 'undefined' || !R3 || !R3.composer || !R3.composer.passes || !R3.r) return;
      R3.composer.passes.forEach(function (p) {
        if (done.has(p) || !p || p.constructor.name !== 'UnrealBloomPass' || typeof p.setSize !== 'function') return;
        done.add(p); var s0 = p.setSize;
        p.setSize = function (w, h) { return s0.call(this, Math.max(64, Math.round(w * K.k)), Math.max(64, Math.round(h * K.k))); };
        var sz = R3.r.getDrawingBufferSize(new window.THREE.Vector2()); p.setSize(sz.x, sz.y);
        window.__bloomliteN = (window.__bloomliteN || 0) + 1;
      });
    } catch (er) { ERR(er); }
  }, 1000);
})();
