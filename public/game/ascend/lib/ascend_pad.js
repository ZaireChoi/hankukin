/* ascend_pad.js - v5.34 그림 단계 2: 기지 착륙장 바닥
   문제(사진 확인): 양 팀 기지의 육각 바닥판(지름 약 860)이 무늬 없는 검은 판이라 사막·얼음 전장 화면 위쪽을 크게 가렸다.
   고침: 같은 판에 금속 갑판 그림(패널 이음매, 리벳, 바깥 띠의 노랑·검정 경고 줄무늬, 팀 색으로 빛나는 안쪽 고리와 착륙 표시)을 입힌다.
   그림은 한 번만 그려 두 판이 같이 쓰고(팀 색은 빛 색만 다름), 그림자·광원 계산은 그대로라 속도 영향은 거의 없다.
   끄기: window.__padOff = 1 (다음 전투부터). 오류: window.__padErr. 한 번만 설치(window.__padHk). */
(function () {
  if (window.__padHk) return; window.__padHk = 1;
  var tex = null;
  function draw() {
    var T = window.THREE, N = 1024, c = document.createElement('canvas'); c.width = c.height = N;
    var x = c.getContext('2d'), e = document.createElement('canvas'); e.width = e.height = 512; var y = e.getContext('2d');
    var C = N / 2, hex = function (g, r, s) { g.beginPath(); for (var i = 0; i <= 6; i++) { var a = i / 6 * Math.PI * 2 + Math.PI / 6; var px = s / 2 + Math.cos(a) * r, py = s / 2 + Math.sin(a) * r; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); };
    // 바탕: 짙은 회청색 금속, 가운데가 조금 밝게
    var gr = x.createRadialGradient(C, C, 40, C, C, C); gr.addColorStop(0, '#59616e'); gr.addColorStop(.7, '#474e5a'); gr.addColorStop(1, '#3a404a'); x.fillStyle = gr; x.fillRect(0, 0, N, N);
    // 판마다 밝기를 조금씩 다르게(동심 육각 × 방사 12칸)
    var rings = [0, 130, 230, 320, 392, 440];   // 육각 판의 변 가운데가 반지름 443이라 그 안에만 그린다
    for (var k = 0; k < rings.length - 1; k++) for (var s = 0; s < 12; s++) {
      var a0 = s / 12 * Math.PI * 2, a1 = (s + 1) / 12 * Math.PI * 2, r0 = rings[k], r1 = rings[k + 1], v = ((k * 7 + s * 13) % 5) / 5;
      x.beginPath(); x.moveTo(C + Math.cos(a0) * r0, C + Math.sin(a0) * r0); x.arc(C, C, r1, a0, a1); x.lineTo(C + Math.cos(a1) * r0, C + Math.sin(a1) * r0); x.arc(C, C, r0, a1, a0, true); x.closePath();
      x.fillStyle = 'rgba(' + (v > .5 ? '255,255,255,' : '0,0,0,') + (.025 + v * .035) + ')'; x.fill();
    }
    // 잔 흠집·얼룩
    for (var i = 0; i < 2600; i++) { var px = Math.random() * N, py = Math.random() * N; x.fillStyle = 'rgba(' + (Math.random() < .5 ? '0,0,0,' : '255,255,255,') + (Math.random() * .05) + ')'; x.fillRect(px, py, 1 + Math.random() * 3, 1); }
    // 이음매: 동심 원 + 방사선
    x.lineWidth = 3; x.strokeStyle = 'rgba(10,12,16,.75)';
    for (k = 1; k < rings.length - 1; k++) { x.beginPath(); x.arc(C, C, rings[k], 0, Math.PI * 2); x.stroke(); }
    for (s = 0; s < 12; s++) { var a = s / 12 * Math.PI * 2; x.beginPath(); x.moveTo(C + Math.cos(a) * 130, C + Math.sin(a) * 130); x.lineTo(C + Math.cos(a) * 392, C + Math.sin(a) * 392); x.stroke(); }
    x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,255,255,.10)';
    for (k = 1; k < rings.length - 1; k++) { x.beginPath(); x.arc(C, C, rings[k] + 2.5, 0, Math.PI * 2); x.stroke(); }
    // 리벳
    x.fillStyle = 'rgba(200,210,225,.35)';
    for (k = 1; k < rings.length - 1; k++) for (s = 0; s < 48; s++) { a = s / 48 * Math.PI * 2; x.beginPath(); x.arc(C + Math.cos(a) * (rings[k] + 9), C + Math.sin(a) * (rings[k] + 9), 2.6, 0, Math.PI * 2); x.fill(); }
    // 바깥 띠: 노랑·검정 경고 줄무늬
    x.save(); x.beginPath(); x.arc(C, C, 436, 0, Math.PI * 2); x.arc(C, C, 404, 0, Math.PI * 2, true); x.clip();
    x.fillStyle = '#1b1d22'; x.fillRect(0, 0, N, N); x.fillStyle = '#c9a227';
    for (s = 0; s < 96; s++) { a = s / 96 * Math.PI * 2; if (s % 2) continue; x.beginPath(); x.moveTo(C + Math.cos(a) * 400, C + Math.sin(a) * 400); x.lineTo(C + Math.cos(a + .03) * 440, C + Math.sin(a + .03) * 440); x.lineTo(C + Math.cos(a + .065) * 440, C + Math.sin(a + .065) * 440); x.lineTo(C + Math.cos(a + .035) * 400, C + Math.sin(a + .035) * 400); x.closePath(); x.fill(); }
    x.restore();
    // 가운데 착륙 표시(바탕에 옅은 흰 칠)
    x.strokeStyle = 'rgba(230,236,245,.55)'; x.lineWidth = 10; hex(x, 120, N); x.stroke();
    x.lineWidth = 5; x.beginPath(); x.arc(C, C, 226, 0, Math.PI * 2); x.stroke();
    // 빛 그림(팀 색으로 빛날 부분): 안쪽 육각 고리, 방향 표시 점선
    y.fillStyle = '#000'; y.fillRect(0, 0, 512, 512); y.strokeStyle = '#fff'; y.lineWidth = 3; hex(y, 66, 512); y.stroke();
    y.lineWidth = 2.5; y.beginPath(); y.arc(256, 256, 170, 0, Math.PI * 2); y.stroke();
    for (s = 0; s < 24; s++) { a = s / 24 * Math.PI * 2; y.beginPath(); y.moveTo(256 + Math.cos(a) * 180, 256 + Math.sin(a) * 180); y.lineTo(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); y.stroke(); }
    var t1 = new T.CanvasTexture(c), t2 = new T.CanvasTexture(e);
    [t1, t2].forEach(function (t) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; });
    return { map: t1, em: t2 };
  }
  function skin(o) {
    var T = window.THREE; if (!tex) tex = draw();
    var col = new T.Color(0x7fd8ff); try { var em0 = null; o.parent && o.parent.children.forEach(function (q) { if (q.geometry && q.geometry.type === 'TorusGeometry' && q.geometry.parameters.radius === 432 && Math.abs(q.position.x - o.position.x) < 1 && Math.abs(q.position.z - o.position.z) < 1) em0 = q.material.color; }); if (em0) col.copy(em0); } catch (e) { }
    var top = new T.MeshStandardMaterial({ map: tex.map, emissiveMap: tex.em, emissive: col, emissiveIntensity: .9, metalness: .55, roughness: .55 });
    var side = new T.MeshStandardMaterial({ color: 0x3a404a, metalness: .6, roughness: .5 });
    o.material = [side, top, side]; o.userData.padSkin = 1;   // 원기둥: 옆면, 윗면, 아랫면
  }
  setInterval(function () {
    try {
      if (window.__padOff || typeof R3 === 'undefined' || !R3 || !R3.scene || !window.THREE) return;
      R3.scene.traverse(function (o) { if (o.isMesh && !o.userData.padSkin && o.geometry && o.geometry.type === 'CylinderGeometry' && o.geometry.parameters.radiusTop === 430 && o.geometry.parameters.radialSegments === 6) skin(o); });
    } catch (er) { (window.__padErr = window.__padErr || []).length < 5 && window.__padErr.push(String(er).slice(0, 160)); }
  }, 700);
})();
