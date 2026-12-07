/* ascend_xray.js - v5.58 그림 13: 바위·기둥 뒤에 내 기체가 가려지면 가린 물체를 반투명하게
   문제(사진): 사막의 높은 바위 기둥, 궤도 기지의 육각 기둥 뒤로 가면 내 기체가 통째로 가려져 어디 있는지 안 보였다.
   고침: 0.12초마다 카메라에서 내 기체(가슴·발목)로 보이지 않는 선 2개를 쏜다. 선에 걸린 '높은 물체'(높이 40 이상)만
   재질을 반투명(0.28)으로 바꿔 서서히 흐리게 하고, 0.35초 동안 안 걸리면 원래 재질로 되돌린다.
   땅·로봇·묶어 그리는 물체(InstancedMesh)·이미 반투명한 것은 건드리지 않는다. 광원·그림자 수는 그대로라 그리기 준비가 새로 안 생긴다.
   끄기: window.__xrayOff = 1 (즉시 원래대로). 조절: window.__xrayTune { op }. 오류: window.__xrayErr. 측정: window.__xrayStat */
(function () {
  if (window.__xrayHk) return; window.__xrayHk = 1;
  var K = window.__xrayTune = window.__xrayTune || { op: .28 };
  var ERR = function (e) { (window.__xrayErr = window.__xrayErr || []).length < 6 && window.__xrayErr.push(String(e).slice(0, 160)); };
  var ST = window.__xrayStat = { faded: 0, ms: 0, calls: 0 };
  var F = new Map();   // mesh -> { orig, fade, k, last }
  var rc = null, _a = null, _b = null, _d = null, unitRoots = new Set(), CAND = [], candT = 0, candScene = null;
  /* 측정: 장면 전체에 선을 쏘면 로봇 몸(삼각형 수천 개)까지 검사해 한 번에 57~117ms 걸렸다 -> 높은 물체 목록을 10초마다 한 번 만들고 그 목록에만 쏜다 */
  function buildCand() {
    CAND = []; R3.scene.traverse(function (o) { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.name === 'lean_batch' || !o.geometry) return; var m = o.material; if (!m || (Array.isArray(m) ? m.some(function (x) { return x.transparent && !(x.userData && x.userData.xray); }) : (m.transparent && !(m.userData && m.userData.xray)))) return; if (inUnit(o) || !tall(o)) return; var g = o.geometry, tri = (g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0)) / 3; if (tri > 4000) return; var bb = g.boundingBox, sc = o.getWorldScale(new THREE.Vector3()); if (Math.max((bb.max.x - bb.min.x) * Math.abs(sc.x), (bb.max.z - bb.min.z) * Math.abs(sc.z)) > 1200) return; CAND.push(o); });   // 삼각형 많은 큰 지형(언덕·절벽)은 빼기
    candT = performance.now(); candScene = R3.scene; ST.cand = CAND.length;
  }
  function tall(o) {
    var g = o.geometry; if (!g) return false; if (!g.boundingBox) g.computeBoundingBox();
    var bb = g.boundingBox, s = o.getWorldScale(new THREE.Vector3());
    return (bb.max.y - bb.min.y) * Math.abs(s.y) >= 40;
  }
  function inUnit(o) { var q = o; while (q) { if (unitRoots.has(q)) return true; if (q.userData && (q.userData.keep || q.userData.mzfx || q.userData.ghost2)) return true; q = q.parent; } return false; }
  function fadeMat(m) {
    var f = m.clone(); f.transparent = true; f.depthWrite = false; f.opacity = m.opacity; f.userData = Object.assign({}, m.userData, { xray: 1 });
    if (m.onBeforeCompile) f.onBeforeCompile = m.onBeforeCompile; if (m.customProgramCacheKey) f.customProgramCacheKey = m.customProgramCacheKey;
    return f;
  }
  function restore(o, r) { try { o.material = r.orig; var fs = Array.isArray(r.fade) ? r.fade : [r.fade]; fs.forEach(function (x) { x.dispose(); }); } catch (e) { ERR(e); } F.delete(o); }
  function tick() {
    var t0 = performance.now();
    try {
      if (typeof G === 'undefined' || !G || !G.local || !G.local.unit || typeof R3 === 'undefined' || !R3 || !R3.scene || !R3.cam || !window.THREE) return;
      if (window.__xrayOff) { F.forEach(function (r, o) { restore(o, r); }); return; }
      var T = window.THREE, u = G.local.unit, e = R3.units.get(u.id); if (!e || !e.root || u.dead) return;
      rc = rc || new T.Raycaster(); _a = _a || new T.Vector3(); _b = _b || new T.Vector3(); _d = _d || new T.Vector3();
      unitRoots.clear(); R3.units.forEach(function (x) { if (x && x.root) unitRoots.add(x.root); });
      if (candScene !== R3.scene || performance.now() - candT > 10000) buildCand();
      var H = (e.wg && e.wg.H) || 80, now = performance.now();
      R3.cam.getWorldPosition(_a);
      [.55, .12].forEach(function (hk) {
        _b.copy(e.root.position); _b.y += H * hk; _d.copy(_b).sub(_a); var dist = _d.length(); _d.multiplyScalar(1 / dist);
        rc.set(_a, _d); rc.far = dist - 12; rc.camera = R3.cam;   // 스프라이트에 닿을 때 카메라가 필요
        var hs = rc.intersectObjects(CAND, false);
        for (var i = 0; i < hs.length; i++) {
          var o = hs[i].object;
          if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || o.name === 'lean_batch') continue;
          var r = F.get(o); if (r) { r.last = now; continue; }
          var m = o.material; if (!m || (Array.isArray(m) ? m.some(function (x) { return x.transparent; }) : m.transparent)) continue;
          r = { orig: m, fade: Array.isArray(m) ? m.map(fadeMat) : fadeMat(m), k: 1, last: now }; o.material = r.fade; F.set(o, r);
        }
      });
      F.forEach(function (r, o) {
        var on = now - r.last < 350; r.k += ((on ? K.op : 1) - r.k) * .35;
        var fs = Array.isArray(r.fade) ? r.fade : [r.fade]; fs.forEach(function (x) { x.opacity = r.k; });
        if (!on && r.k > .97) restore(o, r);
      });
      ST.faded = F.size; ST.calls++;
    } catch (er) { ERR(er); }
    var dt0 = performance.now() - t0; ST.ms = +((ST.ms * .9) + dt0 * .1).toFixed(3); ST.max = Math.max(ST.max || 0, +dt0.toFixed(1));
  }
  setInterval(tick, 120);
})();
