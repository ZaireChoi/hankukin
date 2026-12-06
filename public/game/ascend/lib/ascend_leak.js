/* ascend_leak.js - v5.51 속도 14: 전투를 거듭해도 장면 물체가 쌓이지 않게
   문제(측정): 전투에서 나와도 장면 물체가 414 -> 440 -> 514 -> 558개로 계속 늘었다.
   원인: 기체 발밑 분사 불꽃(기체마다 바닥 빛 원 2 + 불꽃 4)이 '지우지 말 것(keep)' 표시를 달고 장면에 직접 붙어,
   기체가 사라질 때만 치워지고 전투가 끝날 때는 남았다. 날아가던 번개 효과 묶음도 남았다.
   고침: 전투에서 나갈 때와 새 전투를 시작하기 직전(기체가 모두 사라진 때)에 그 둘만 골라 장면에서 빼고 재질을 정리한다.
   끄기: window.__leakOff = 1. 오류: window.__leakErr. 치운 수: window.__leakN */
(function () {
  if (window.__leakHk) return;
  var ERR = function (e) { (window.__leakErr = window.__leakErr || []).length < 6 && window.__leakErr.push(String(e).slice(0, 160)); };
  window.__leakN = 0;
  function isJet(o) {
    if (!o || !o.userData || !o.userData.keep) return false;
    var m = o.material; if (!m || Array.isArray(m) || !m.map || !m.map.image) return false;
    var im = m.map.image;
    if (o.isSprite && o.center && o.center.y === 1 && im.width === 64 && im.height === 256) return true;          // 불꽃 줄기
    if (o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry' && o.geometry.parameters && o.geometry.parameters.radius === 1 && im.width === 128 && im.height === 128) return true;   // 바닥 빛 원
    return false;
  }
  function sweep() {
    if (window.__leakOff) return 0;
    try {
      if (typeof G !== 'undefined' && G && !G.over) return 0;   // 전투 중에는 손대지 않는다
      if (typeof R3 === 'undefined' || !R3 || !R3.scene) return 0;
      var rm = [];
      R3.scene.children.forEach(function (o) { if (isJet(o) || (o.userData && o.userData.__bolt)) rm.push(o); });
      rm.forEach(function (o) {
        R3.scene.remove(o);
        o.traverse(function (q) { var m = q.material; if (m && !Array.isArray(m)) { try { m.dispose(); } catch (e) { } } if (q.userData && q.userData.__bolt && q.geometry) { try { q.geometry.dispose(); } catch (e) { } } });
      });
      try { if (window.__BOLTS) window.__BOLTS.length = 0; } catch (e) { }
      window.__leakN += rm.length; return rm.length;
    } catch (e) { ERR(e); return 0; }
  }
  function install() {
    if (typeof newMatch !== 'function' || typeof leaveMatch !== 'function') return false;
    window.__leakHk = 1;
    var lm = leaveMatch; leaveMatch = function () { var r = lm.apply(this, arguments); sweep(); return r; };
    var nm = newMatch; newMatch = function () { sweep(); return nm.apply(this, arguments); };
    window.__leak = { sweep: sweep };
    return true;
  }
  if (!install()) { var n = 0, iv = setInterval(function () { try { if (install() || ++n > 120) clearInterval(iv); } catch (e) { ERR(e); clearInterval(iv); } }, 250); }
})();
