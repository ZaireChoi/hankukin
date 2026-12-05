/* ASCEND v4.40 — motion-captured sword work for frames (user 11-30: "모든 전투에서 근접무기 공격이 부자연스럽다 … 다른 게임과 영화 애니메이션을 참조해")
   Last Stand already swings with real martial-arts capture (anim_combat: combo cuts, finisher, overhead slam, spin slash).
   The same capture now drives frame melee here: every new swing of a frame picks the next cut of a combo
   (cut → cut → cut → cut → finisher, heavy weapons slam / spin), so a string of attacks reads as one flowing combo instead of the
   same canned swing. Rigs whose bone axes differ from the capture skeleton are retargeted through world rotations (as in Last Stand),
   so bodies do not twist. Only frames (arkframe / titan mech) use it; one shared download (~400 KB) after the first battle starts. */
(function () {
  'use strict';
  var T = function () { return window.THREE; };
  var BASE = '/game/laststand/models/';
  var SRC = {"Hips":[null,-0.00784,-0.00337,-0.00337,0.99996],"Spine02":["Hips",0,0,0,1],"Spine01":["Spine02",0,0,0,1],"Spine":["Spine01",0.00003,-0.00446,-0.00453,0.99998],"neck":["Spine",0,0,0,1],"Head":["neck",0.09387,-0.03146,-0.03345,0.99452],"head_end":["Head",0,0,0,1],"headfront":["Head",0,-0.76422,-0.64244,0.05698],"LeftShoulder":["Spine",-0.54501,-0.44147,-0.44,0.56078],"LeftArm":["LeftShoulder",-0.49555,0.40252,-0.29155,0.71233],"LeftForeArm":["LeftArm",0.2297,0.14077,-0.04945,0.96176],"LeftHand":["LeftForeArm",-0.07814,-0.20054,-0.13276,0.9675],"RightShoulder":["Spine",-0.54703,0.43896,0.45478,0.54886],"RightArm":["RightShoulder",-0.4649,-0.41862,0.30857,0.71653],"RightForeArm":["RightArm",0.19168,-0.0862,0.0825,0.97418],"RightHand":["RightForeArm",-0.08634,0.20147,0.12917,0.96709],"LeftUpLeg":["Hips",0.98258,0.12588,0.12118,0.06326],"LeftLeg":["LeftUpLeg",0.15927,-0.02346,0.05753,0.98528],"LeftFoot":["LeftLeg",-0.34934,0.05696,-0.13279,0.92579],"LeftToeBase":["LeftFoot",0.17625,0.82993,-0.40725,0.33807],"RightUpLeg":["Hips",0.9838,-0.11446,-0.12296,0.06255],"RightLeg":["RightUpLeg",0.22479,0.02351,-0.0712,0.97152],"RightFoot":["RightLeg",-0.49333,-0.07196,0.18453,0.84699],"RightToeBase":["RightFoot",0.13832,-0.87295,0.33033,0.33122]};
  var SRC_LS = SRC;
  var MV = null, loading = false, MX = null, MXR = null;
  /* v5.31 (사용자: Mixamo 전문 동작으로 품질을 올려라): 대검·도끼·검과 방패 동작에서 '칼이 맞는 순간'을 기준으로
     0.32초 앞~0.35초 뒤를 잘라 쓴다(게임의 준비 동작 0.3초 뒤 타격과 맞춤). 다리는 여전히 서 있는 자세에 고정된다. */
  var MXW = { gp1: ['gs_power', 0], gc1: ['gs_combo', 0], gc2: ['gs_combo', 1], gc3: ['gs_combo', 2], ax1: ['axe_down', 0], gsp: ['gs_spin', 1], sc1: ['ss_slashcombo', 0], sc2: ['ss_slashcombo', 1], sc3: ['ss_slashcombo', 2], sc4: ['ss_slashcombo', 3], sd1: ['ss_downslash', 0],
    /* v5.32 상체에만 입히는 동작(구간 지정, 초): 방패 막기 자세·막고 버티기·재장전·큰 피격·착지 */
    blk: ['ss_blockidle', 'r', 0, 1.3], bimp: ['ss_blocked', 'r', 0, .76], rld: ['rifle_reload', 'r', .4, 2.0], hitb: ['hit_big', 'r', 0, 1.0], land: ['land_hard', 'r', .1, 1.2] };
  var loadMx = function () {
    var THREE = T(); fetch('/game/ascend/models/anim_mx.json?v=531').then(function (r) { return r.json(); }).then(function (J) {
      var out = {}; for (var nm in MXW) { var w = MXW[nm], C = J.clips[w[0]]; if (!C) continue; var f0, f1; if (w[1] === 'r') { f0 = Math.max(0, Math.round(w[2] * 30)); f1 = Math.min(C.n - 1, Math.round(w[3] * 30)); } else { if (!C.hits || C.hits[w[1]] == null) continue; var hit = C.hits[w[1]]; f0 = Math.max(0, Math.round((hit - .32) * 30)); f1 = Math.min(C.n - 1, Math.round((hit + .35) * 30)); } var nF = f1 - f0 + 1, times = new Float32Array(nF); for (var f = 0; f < nF; f++) times[f] = f / 30;
        var tracks = []; for (var b in C.tr) { var src = C.tr[b], v = new Float32Array(nF * 4); for (var g = 0; g < nF; g++) for (var k = 0; k < 4; k++) v[g * 4 + k] = src[(f0 + g) * 4 + k]; tracks.push(new THREE.QuaternionKeyframeTrack(b + '.quaternion', times, v)); }
        out['mx_' + nm] = new THREE.AnimationClip('mx_' + nm, (nF - 1) / 30, tracks); if (!MXR) MXR = C.rest; }
      MX = out; }).catch(function (e) { window.__mocapErr = 'mx ' + String(e).slice(0, 120); MX = {}; });
  };
  var load = function () {
    if (MV || loading || !T()) return; loading = true; var THREE = T(); try { loadMx(); } catch (e) { }
    Promise.all([fetch(BASE + 'anim_combat.json').then(function (r) { return r.json(); }), fetch(BASE + 'anim_combat.bin').then(function (r) { return r.arrayBuffer(); })]).then(function (res) {
      var J = res[0], A = new Int16Array(res[1]), fps = J.fps, raw = {};
      J.clips.forEach(function (c) { var w0 = Math.round(c.win[0] * fps), w1 = Math.round(c.win[1] * fps), n = Math.max(2, w1 - w0 + 1), times = new Float32Array(n); for (var f = 0; f < n; f++) times[f] = f / fps;
        var tracks = c.tracks.map(function (t) { var o = t.o / 2, v = new Float32Array(n * 4); for (var f2 = 0; f2 < n; f2++) for (var k = 0; k < 4; k++) v[f2 * 4 + k] = A[o + (w0 + f2) * 4 + k] / 32767; return new THREE.QuaternionKeyframeTrack(t.b + '.quaternion', times, v); });
        raw[c.name] = new THREE.AnimationClip('mv_' + c.name, (n - 1) / fps, tracks); });
      var sub = function (n, a, b) { return THREE.AnimationUtils.subclip(raw[n], n + a, a, b, 30); };
      MV = { cut1: sub('combo3', 8, 26), cut2: sub('combo3', 28, 48), cut3: sub('combo3', 52, 72), cut4: sub('combo2', 6, 26), cut5: sub('combo2', 26, 42),
        fin: sub('judgment', 10, 36), slam: sub('slam', 30, 62), hamr: sub('hammer', 18, 54), spin: sub('spin2', 8, 52), reap: sub('reap', 22, 44), hit: sub('hit', 0, 26) };
    }).catch(function (e) { window.__mocapErr = String(e).slice(0, 160); loading = false; });
  };
  // rest pose of a rig from its skin bind matrices (the live bones are already animated)
  var restQ = function (obj) {
    var THREE = T(), out = {}, sk = null; obj.traverse(function (o) { if (!sk && o.isSkinnedMesh && o.skeleton) sk = o.skeleton; }); if (!sk) return null;
    var bw = {}; sk.bones.forEach(function (b, i) { bw[b.name] = new THREE.Matrix4().copy(sk.boneInverses[i]).invert(); });
    sk.bones.forEach(function (b) { var m = bw[b.name], p = b.parent && b.parent.isBone && bw[b.parent.name]; var loc = p ? new THREE.Matrix4().copy(p).invert().multiply(m) : m.clone(); var q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3(); loc.decompose(v, q, s); out[b.name] = q; });
    return out;
  };
  var retarget = function (clip, bones, rq, SRC0) {
    var SRC = SRC0 || SRC_LS;   /* v5.31: Mixamo 동작은 자기 뼈대(Y Bot) 서 있는 자세를 넘긴다 */
    var THREE = T(), Q = THREE.Quaternion, order = [], seen = {};
    var add = function (n) { if (seen[n] || !SRC[n] || !bones[n]) return; var p = SRC[n][0]; if (p) add(p); seen[n] = 1; order.push(n); };
    Object.keys(SRC).forEach(add);
    var tpar = function (n) { return bones[n].parent && bones[n].parent.isBone ? bones[n].parent.name : null; };
    var sr = {}, sw0 = {}, inv0 = {}, tw0 = {};
    order.forEach(function (n) { var s = SRC[n], p = s[0]; sr[n] = new Q(s[1], s[2], s[3], s[4]); sw0[n] = (p && sw0[p] ? sw0[p].clone() : new Q()).multiply(sr[n]); inv0[n] = sw0[n].clone().invert();
      var tp = tpar(n); tw0[n] = (tp && tw0[tp] ? tw0[tp].clone() : new Q()).multiply(rq[n] || bones[n].quaternion); });
    var tr = {}; clip.tracks.forEach(function (t) { tr[t.name.split('.')[0]] = { t: t, ip: t.createInterpolant() }; });
    var times = clip.tracks[0].times, nF = times.length, outV = {};
    for (var n in tr) if (bones[n] && seen[n] && !/^(neck|Head|head_end|headfront)$/.test(n)) outV[n] = new Float32Array(nF * 4);
    var sw = {}, tw = {}, ql = new Q();
    for (var f = 0; f < nF; f++) order.forEach(function (n) { var p = SRC[n][0]; if (tr[n]) { var r = tr[n].ip.evaluate(times[f]); ql.set(r[0], r[1], r[2], r[3]).normalize(); } else ql.copy(sr[n]);
      sw[n] = (p && sw[p] ? sw[p].clone() : new Q()).multiply(ql); tw[n] = sw[n].clone().multiply(inv0[n]).multiply(tw0[n]);
      if (outV[n]) { var tp = tpar(n); (tp && tw[tp] ? tw[tp].clone().invert() : new Q()).multiply(tw[n]).toArray(outV[n], f * 4); } });
    var tracks = []; for (var k in outV) tracks.push(new THREE.QuaternionKeyframeTrack(k + '.quaternion', times, outV[k]));
    return new THREE.AnimationClip(clip.name + '_rt', clip.duration, tracks);
  };
  var prep = function (m) {
    if (m.__mv !== undefined) return m.__mv; if (!MX) return null; m.__mv = null;
    try { var bones = {}; m.obj.traverse(function (o) { if (o.isBone) bones[o.name] = o; }); if (!bones.Hips || !bones.RightArm || !bones.RightHand) return null;
      var rq = restQ(m.obj) || {}; var off = ['Hips', 'Spine', 'LeftUpLeg', 'RightUpLeg', 'LeftShoulder', 'RightShoulder'].some(function (n) { var s = SRC[n], q = rq[n]; if (!s || !q) return false; return Math.abs(q.x * s[1] + q.y * s[2] + q.z * s[3] + q.w * s[4]) < .9; });
      var acts = {}; for (var k in MV) { var cl = off ? retarget(MV[k], bones, rq) : MV[k]; var a = m.mx.mixer.clipAction(cl); a.setLoop(T().LoopOnce, 1); a.clampWhenFinished = true; acts[k] = a; }
      if (MX && MXR) for (var k2 in MX) { try { var c2 = retarget(MX[k2], bones, rq, MXR), a2 = m.mx.mixer.clipAction(c2); a2.setLoop(T().LoopOnce, 1); a2.clampWhenFinished = true; acts[k2] = a2; } catch (e2) { } }
      m.__mv = { acts: acts, n: 0, off: off }; } catch (e) { window.__mocapErr = 'prep ' + String(e).slice(0, 160); }
    return m.__mv;
  };
  // v5.32: 다른 파일(ascend_hold.js)이 상체에만 입힐 동작을 가져갈 수 있게(기체 뼈대에 맞춰 옮긴 것)
  window.__mocapClip = function (mm, k) { try { if (!MV) load(); var v = prep(mm); return v && v.acts[k] ? v.acts[k].getClip() : null; } catch (e) { return null; } };
  /* v5.14 (사용자: "두 다리가 이상하게 넓게 펴지고 아크로바틱하다, 로봇 같지 않다"): 사람 무술 동작 캡처(mv_ 동작)가 재생되는 동안
     골반과 두 다리는 그 기체의 서 있는 자세(idle 첫 장면)로 되돌린다. 칼을 휘두르는 윗몸만 캡처를 따르고, 다리는 땅에 박힌 로봇 자세를 지킨다. */
  var LOW = /^(Hips|LeftUpLeg|LeftLeg|LeftFoot|LeftToeBase|LeftToe_End|RightUpLeg|RightLeg|RightFoot|RightToeBase|RightToe_End)$/;
  var stanceOf = function (m) {
    if (m.__stance !== undefined) return m.__stance; m.__stance = null;
    var idle = m.mx.acts && m.mx.acts.idle, ic = idle && idle.getClip && idle.getClip(); if (!ic) return null;
    var bones = {}; m.obj.traverse(function (o) { if (o.isBone && LOW.test(o.name)) bones[o.name] = o; });
    var out = []; ic.tracks.forEach(function (t) { var p = t.name.split('.'), b = p[0]; if (p[1] !== 'quaternion' || !bones[b]) return; var v = t.createInterpolant().evaluate(0); out.push([bones[b], new (T().Quaternion)(v[0], v[1], v[2], v[3]).normalize()]); });
    m.__stance = out.length ? out : null; return m.__stance;
  };
  /* v5.16 (사용자: "다리가 사람처럼 보이려 하는데 사람도 저렇게 안 움직인다, 다리 움직임은 최소로 절제하자. 다른 게임·애니 모션 참고"):
     아머드 코어 6·건담 게임처럼 기체는 다리로 뛰지 않고 추진기로 미끄러진다. 그래서 모든 동작(서기·이동·베기)에서 골반과 두 다리를
     그 기체의 서 있는 자세에 거의 붙여 두고(92%), 움직일 때는 속도만큼 두 다리를 살짝 뒤로 기울이고 무릎을 조금 굽힌 활공 자세만 준다. */
  var THI = /^(LeftUpLeg|RightUpLeg)$/, KNE = /^(LeftLeg|RightLeg)$/;
  var plant = function (e, m, dt) {
    if (window.__plantOff) return;
    var st = stanceOf(m); if (!st) return; var T3 = T(); dt = dt || .016;
    for (var i = 0; i < st.length; i++) st[i][0].quaternion.slerp(st[i][1], .92);
    /* v5.17 (사용자: 세이버가 뭉개져 고장난 로봇 같다): 기본 전투 자세가 무릎을 깊게 굽히고 상체를 앞으로 숙여 격납고 모습(곧게 선 기체)과 달랐다.
       정지·천천히 움직일 때는 허리·다리·목을 모델 원래의 곧은 자세 쪽으로 UPR 만큼 되돌린다(팔은 그대로: 무기 든 자세 유지). */
    if (UPR > 0) { var rq = m.__rq || (m.__rq = restQ(m.obj) || {}), uk = UPR * (1 - Math.min(1, (e.__brc || 0) * 1.4)) * (1 - Math.min(1, (e.__lgs || 0) * 1.5));
      if (uk > .02) { if (!m.__upB) { m.__upB = []; m.obj.traverse(function (o) { if (o.isBone && rq[o.name] && /^(Hips|Spine\d*|neck|Neck|Head|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg|LeftFoot|RightFoot)$/.test(o.name)) m.__upB.push(o); }); }
        for (var ui = 0; ui < m.__upB.length; ui++) { var ub = m.__upB[ui]; ub.quaternion.slerp(rq[ub.name], uk); } } }
    /* 서 있는 자세가 A자로 넓으면 허벅지·정강이의 옆 벌어짐을 60% 줄여 발이 어깨너비쯤에 오게 한다 */
    if (typeof rotW === 'function' && e.root) { var qn = new T3.Quaternion(); e.root.getWorldQuaternion(qn); var rt = new T3.Vector3(1, 0, 0).applyQuaternion(qn).normalize(), fw = new T3.Vector3(0, 0, 1).applyQuaternion(qn).normalize(), A = new T3.Vector3(), B = new T3.Vector3();
      e.root.updateMatrixWorld(true);
      for (var n = 0; n < st.length; n++) { var bn = st[n][0]; if (!THI.test(bn.name) && !KNE.test(bn.name)) continue; var ch = null; for (var c = 0; c < bn.children.length; c++) if (bn.children[c].isBone) { ch = bn.children[c]; break; } if (!ch) continue;
        bn.getWorldPosition(A); ch.getWorldPosition(B); var d = B.sub(A); if (d.lengthSq() < 1e-8) continue; d.normalize(); var lat = Math.atan2(d.dot(rt), -d.y); if (Math.abs(lat) > .02) rotW(bn, new T3.Quaternion().setFromAxisAngle(fw, -lat * NARROW)); } }
    var p = e.root && e.root.position, sp = 0;
    if (p) { if (e.__lgp) sp = Math.hypot(p.x - e.__lgp.x, p.z - e.__lgp.z) / Math.max(1e-3, dt); e.__lgp = { x: p.x, z: p.z }; }
    /* v5.16 (사용자: 먼 거리는 떠서 가고, 가까운 전투에서는 휘두르는 무게 때문에 두 발이 땅을 밟고 지탱해야 한다)
       - 순항: 빠르게 0.6초 넘게 이동할 때만 다리가 뒤로 흘러 추진기로 미끄러진다(짧게 움직이면 그대로 선다)
       - 디디기: 근접 공격·기술 중에는 무릎을 조금 굽혀 무게를 받친다(발바닥은 ascend_hold.js가 바닥에 붙인다) */
    var u0 = e.__u0 || null, melee = !!(u0 && (u0.melT > 0 || u0.slashT > 0 || u0.lunge || u0.melSw || u0.melSw2 || u0.castT > 0));
    e.__lgC = (sp > 90 && !melee) ? Math.min(1.5, (e.__lgC || 0) + dt) : Math.max(0, (e.__lgC || 0) - dt * 4);
    var tgt = e.__lgC > .6 ? Math.min(1, sp / 140) : 0; e.__lgs = (e.__lgs || 0) + (tgt - (e.__lgs || 0)) * Math.min(1, dt * 5); var g = e.__lgs;
    e.__brc = (e.__brc || 0) + ((melee ? 1 : 0) - (e.__brc || 0)) * Math.min(1, dt * (melee ? 14 : 5)); var bk = e.__brc;
    if ((g > .03 || bk > .03) && typeof rotW === 'function' && e.root) {
      var qr = new T3.Quaternion(); e.root.getWorldQuaternion(qr); var right = new T3.Vector3(1, 0, 0).applyQuaternion(qr).normalize();
      e.root.updateMatrixWorld(true);
      for (var j = 0; j < st.length; j++) { var b = st[j][0]; if (THI.test(b.name)) rotW(b, new T3.Quaternion().setFromAxisAngle(right, LEG_TILT * g - BRACE_T * bk)); }
      for (var k = 0; k < st.length; k++) { var b2 = st[k][0]; if (KNE.test(b2.name)) rotW(b2, new T3.Quaternion().setFromAxisAngle(right, KNEE_BEND * g + BRACE_K * bk)); }
    }
  };
  var LEG_TILT = .25, KNEE_BEND = .35, NARROW = .6, BRACE_T = .22, BRACE_K = .38, UPR = .7;
  window.__upr = function (v) { UPR = v; };
  window.__legTune = function (t, kb, nr) { LEG_TILT = t; KNEE_BEND = kb; if (nr != null) NARROW = nr; };
  var SEQ = { light: ['mx_sc1', 'cut2', 'mx_sc2', 'mx_sd1', 'fin'], heavy: ['mx_gp1', 'mx_gc1', 'mx_ax1', 'mx_gc2', 'mx_gc3'] };   // v5.31: 없는 동작은 아래에서 예전 것으로 대신
  var SEQ_OLD = { light: ['cut1', 'cut2', 'cut3', 'cut4', 'fin'], heavy: ['cut3', 'reap', 'slam', 'cut4', 'spin'] };
  var heavyOf = function (u) { try { var S = window.__KX && window.__KX.styleOf ? window.__KX.styleOf(u) : null; return !!(S && (S.slow || S.len > 1.05 || S.wid > 1.1)) || u.eMech === 'knight'; } catch (e) { return false; } };
  var hook = function () {
    if (typeof mdlAnimate !== 'function' || mdlAnimate.__mc) return;
    var ma = mdlAnimate; mdlAnimate = function (e, m, u, dt, now) {
      try {
        if (u && m && m.mx && m.mx.mixer && (u.cls === 'arkframe' || u.cls === 'mech') && !u.fly) {
          if (!MV) load();
          else { var s0 = e.__sl0 || 0, s1 = u.slashT || 0; e.__sl0 = s1;
            if (s1 > s0 + .05) { var mv = prep(m); if (mv) { var hv = heavyOf(u), seq = hv ? SEQ.heavy : SEQ.light, ix = mv.n++ % seq.length, k = seq[ix], a = mv.acts[k]; if (!a || window.__mxOff) { k = (hv ? SEQ_OLD.heavy : SEQ_OLD.light)[ix]; a = mv.acts[k]; }
                if (m.mx.acts.__slash0 === undefined) m.mx.acts.__slash0 = m.mx.acts.slash || null;
                m.mx.acts.slash = a; if (m.mx.cur === a) { a.reset(); a.play(); }
                /* the game plays a slash clip only while slashT > 0 at normal speed: keep the swing on screen long enough to finish the cut */
                u.slashT = Math.max(s1, Math.min(.62, a.getClip().duration * .85)); e.__sl0 = u.slashT; } } }
        }
      } catch (er) { window.__mocapErr = 'anim ' + String(er).slice(0, 160); }
      var ret = ma.apply(this, arguments);
      try { if (u && m && m.mx && (u.cls === 'arkframe' || u.cls === 'mech')) { e.__u0 = u; plant(e, m, dt); } } catch (er) { window.__mocapErr = 'plant ' + String(er).slice(0, 160); }
      return ret;
    }; mdlAnimate.__mc = 1; window.mdlAnimate = mdlAnimate;
  };
  setInterval(function () { try { hook(); } catch (e) { } }, 600);
})();
