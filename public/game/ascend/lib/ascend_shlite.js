/* ascend_shlite.js - v5.59 속도 10: 장식 바위 그림자 줄이기
   문제(측정): 사막 전장에서 그림자를 드리우는 물체 92개 중 장식 바위 묶음(InstancedMesh) 54개가 삼각형 약 26만 개로,
   그림자를 그릴 때마다 이 바위들을 한 번 더 그렸다(한 화면 그리기 시간 증가).
   고침: 전투가 시작되고 장면이 다 만들어진 뒤, 크기가 작은(지름 SMALL 미만) 장식 바위 묶음만 그림자 드리우기를 끈다.
   큰 바위·건물·로봇·지형의 그림자는 그대로. 그림자 받기(땅에 그림자가 비치는 것)는 그대로라 그리기 준비가 새로 생기지 않는다.
   끄기: window.__shliteOff = 1 (다음 전투부터). 조절: window.__shliteTune { small }. 측정: window.__shliteStat */
(function () {
  if (window.__shliteHk) return; window.__shliteHk = 1;
  var K = window.__shliteTune = window.__shliteTune || { small: 300 };
  var ST = window.__shliteStat = { off: 0, triK: 0, keep: 0 };
  var ERR = function (e) { (window.__shliteErr = window.__shliteErr || []).length < 6 && window.__shliteErr.push(String(e).slice(0, 160)); };
  var done = null;
  function run() {
    var T = window.THREE, sc = R3.scene, m4 = new T.Matrix4(), s = new T.Vector3(), p = new T.Vector3(), q = new T.Quaternion();
    var off = 0, tri = 0, keep = 0;
    sc.traverse(function (o) {
      if (!o.isInstancedMesh || !o.castShadow || !o.visible || !o.geometry) return;
      if (o.userData && (o.userData.keep || o.userData.shKeep || o.userData.shSeen)) return; o.userData.shSeen = 1;
      var g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
      var per = (g.index ? g.index.count : g.attributes.position.count) / 3;
      var mx = 0, n = Math.min(o.count, 64);
      for (var i = 0; i < n; i++) { o.getMatrixAt(i, m4); m4.decompose(p, q, s); mx = Math.max(mx, Math.max(s.x, s.y, s.z)); }
      var dia = g.boundingSphere.radius * 2 * mx * (o.getWorldScale(new T.Vector3()).x || 1);
      if (dia < K.small) { o.castShadow = false; o.userData.shLite = 1; off++; tri += per * o.count; } else keep++;
    });
    ST.off += off; ST.triK += Math.round(tri / 1000); ST.keep += keep;
  }
  setInterval(function () {
    try {
      if (typeof G === 'undefined' || !G || G.over || typeof R3 === 'undefined' || !R3 || !R3.scene || !window.THREE) return;
      if (window.__shliteOff) return;
      if (!G.local || !G.local.unit || (G.t || 0) < .5) return;   // 전투 시작 0.5초 뒤부터
      if (done !== G) { done = G; ST.off = 0; ST.triK = 0; ST.keep = 0; }
      run();   /* 장식 바위는 전투가 시작된 뒤 따로 불러와지므로 2초마다 새로 생긴 것만 본다(이미 본 것은 표시로 건너뜀) */
    } catch (er) { ERR(er); }
  }, 2000);
})();
