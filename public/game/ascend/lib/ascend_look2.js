/* ascend_look2.js - v5.33 그림 단계 1: 로봇 테두리 빛(림 라이트)
   참고: 붕괴: 스타레일·Mech Arena - 캐릭터 가장자리 빛 테두리로 배경에서 또렷하게 떠 보이고, 팀 색으로 적·아군이 바로 구분된다.
   게임은 색칠(적·아군 표시, 도색)할 때마다 원본에서 재질을 새로 복제해 바꿔 끼우므로, 재질에 미리 붙이면 지워진다.
   그래서 로봇 몸체가 그려지기 직전(onBeforeRender)마다 지금 끼워진 재질을 보고, 아직 테두리 빛이 없으면 그 재질에 입힌다.
   내 기체 = 금색, 아군 = 하늘색, 적 = 붉은색. 세기: window.__rimTune = { k, pow }. 끄기: window.__rimOff = 1.
   오류는 window.__lookErr. 한 번만 설치(window.__look2Hk). */
(function () {
  if (window.__look2Hk) return; window.__look2Hk = 1;
  var COL = { me: 0xffd27a, ally: 0x6fd8ff, foe: 0xff5050 };
  var K = window.__rimTune = window.__rimTune || { pow: 3.8, k: .6 };
  var done = new WeakSet(), list = [];
  function patch(mat, team) {
    var T = window.THREE; if (!mat || done.has(mat) || !mat.isMeshStandardMaterial) return; done.add(mat);
    var col = new T.Color(COL[team] || COL.foe), prev = mat.onBeforeCompile;
    mat.onBeforeCompile = function (sh, r) {
      try { if (prev && prev !== T.Material.prototype.onBeforeCompile) prev.call(this, sh, r); } catch (e) { }
      sh.uniforms.rimCol = { value: col }; sh.uniforms.rimK = { value: window.__rimOff ? 0 : K.k }; sh.uniforms.rimPow = { value: K.pow };
      if (sh.fragmentShader.indexOf('rimCol') < 0) sh.fragmentShader = 'uniform vec3 rimCol; uniform float rimK; uniform float rimPow;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  { float rimF = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0); totalEmissiveRadiance += rimCol * pow(rimF, rimPow) * rimK; }');
      list.push(sh); if (list.length > 600) list.shift();
    };
    var pk = mat.customProgramCacheKey; mat.customProgramCacheKey = function () { return (pk ? pk.call(this) : '') + '|rim1'; };
    mat.needsUpdate = true;
  }
  function teamOf(u) {
    try { if (G && G.local && u === G.local.unit) return 'me'; if (G && G.local && G.local.unit && u.team === G.local.unit.team) return 'ally'; } catch (e) { }
    return 'foe';
  }
  function hook(e, u) {
    if (!e || !e.mdl || !e.mdl.obj) return;
    e.mdl.obj.traverse(function (o) {
      if (!o.isSkinnedMesh || o.__rimHk) return; o.__rimHk = 1;
      var ob = o.onBeforeRender;
      o.onBeforeRender = function (r, s, c, g, mat) { try { if (!window.__rimOff && mat && !done.has(mat)) patch(mat, teamOf(u)); } catch (er) { } if (ob) return ob.apply(this, arguments); };
    });
  }
  setInterval(function () {
    try {
      if (typeof G === 'undefined' || !G || !G.units || typeof R3 === 'undefined' || !R3 || !R3.units) return;
      for (var i = 0; i < G.units.length; i++) { var u = G.units[i]; if (!u || u.cls !== 'arkframe' || u.dead) continue; var e = R3.units.get(u.id); if (e) hook(e, u); }
      for (var j = 0; j < list.length; j++) { var sh = list[j]; sh.uniforms.rimK.value = window.__rimOff ? 0 : K.k; sh.uniforms.rimPow.value = K.pow; }
    } catch (er) { (window.__lookErr = window.__lookErr || []).length < 5 && window.__lookErr.push(String(er).slice(0, 160)); }
  }, 500);
})();
