/* ascend_pts.js - v5.35 그림 단계 3: 불꽃·파편 점 입자가 밝은 땅에서 하얀 방울로 보이던 문제
   원인(측정): 전투 중 점 입자 약 2000개가 '빛 더하기(가산)'로만 그려지고 색도 1.7배라, 밝은 사막 위에서는 색이 날아가 흰 방울만 남았다.
   고침: 입자가 뒤 배경을 조금 가리고(가림 GK) 제 색을 더하게 바꾼다. 가운데는 밝고 가장자리로 갈수록 제 색이 진해진다.
   어두운 전장에서는 가리는 효과가 거의 없어 빛나는 느낌은 그대로다. 입자 수·크기는 그대로라 속도 영향 없음.
   끄기: window.__ptsOff = 1 (즉시 원래대로). 세기: window.__ptsTune = { gk, hot }. 오류: window.__ptsErr. */
(function () {
  if (window.__ptsHk) return; window.__ptsHk = 1;
  var K = window.__ptsTune = window.__ptsTune || { gk: .55, hot: 1.25 };
  var FS = 'varying vec3 vC;varying float vA;uniform float uGK;uniform float uHot;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);if(r>.5)discard;float a=smoothstep(.5,0.,r)*vA;' +
    'float core=smoothstep(.22,0.,r);vec3 c=mix(vC*uHot,vec3(1.)*uHot,core*.45);gl_FragColor=vec4(c*a,a*uGK);}';
  var orig = null, on = false;
  setInterval(function () {
    try {
      if (typeof R3 === 'undefined' || !R3 || !R3.pMat || !window.THREE) return; var T = window.THREE, m = R3.pMat;
      if (!orig || orig.m !== m) { orig = { m: m, fs: m.fragmentShader, bl: m.blending }; on = false; }
      var want = !window.__ptsOff;
      if (want && !on) {
        m.uniforms.uGK = { value: K.gk }; m.uniforms.uHot = { value: K.hot };
        m.fragmentShader = FS; m.blending = T.CustomBlending; m.blendEquation = T.AddEquation; m.blendSrc = T.OneFactor; m.blendDst = T.OneMinusSrcAlphaFactor;
        m.needsUpdate = true; on = true;
      } else if (!want && on) { m.fragmentShader = orig.fs; m.blending = orig.bl; m.needsUpdate = true; on = false; }
      if (on) { m.uniforms.uGK.value = K.gk; m.uniforms.uHot.value = K.hot; }
    } catch (er) { (window.__ptsErr = window.__ptsErr || []).length < 5 && window.__ptsErr.push(String(er).slice(0, 160)); }
  }, 500);
})();
