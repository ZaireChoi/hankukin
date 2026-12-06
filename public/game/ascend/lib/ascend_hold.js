/* ascend_hold.js - v5.16
   사용자 지적(12-03): "무기들이 전부 손과 떨어져 있다, 쌍칼 로봇은 오른손 칼이 거꾸로 들려 있다, 하반신이 땅에 묻혀 보인다,
   먼 거리는 떠서 가고 가까운 전투에서는 두 발로 땅을 밟아 무게를 지탱해야 한다. 무기 쥐는 디테일은 예전에 엔진으로 만든 게 있다."
   1) 무기 쥐기: 라스트 스탠드에서 쓰는 방식(손가락 뼈로 손바닥 방향을 재고, 무기마다 쥐는 점과 축을 표로 정해, 무기를 손 뼈의 자식으로 단다)을
      본편에 그대로 옮긴다. 뼈에 붙어 있으므로 동작·자세가 어떻게 바뀌어도 손에서 떨어지지 않는다. 예전의 떠 있는 무기는 숨긴다.
   2) 발과 땅: 발바닥이 바닥보다 아래로 내려가지 않게 몸 전체를 올리고, 가까운 전투·정지 중에는 발바닥을 바닥에 붙이며,
      먼 거리를 빠르게 이동할 때만 바닥에서 조금 떠서 간다.
   오류는 window.__holdErr 에 남긴다. 한 번만 감싼다(window.__holdHk). */
(function () {
  var ERR = function (m) { (window.__holdErr = window.__holdErr || []).length < 8 && window.__holdErr.push(String(m).slice(0, 200)); };
  // 라스트 스탠드 game.js ARMS 표(검증된 값) - 무기 모델 축: basis = 모델 X·Y·Z 축이 손 기준틀(X=손등, Y=손가락, Z=검지 쪽)에서 향하는 방향,
  // grip = 손에 쥐는 점(모델 길이 1 기준), tip = 칼끝·총구 쪽 축(모델 좌표), muzzle = 총구 점
  var ARMS = {
    pistol:  { file: 'wm_pistol', grip: [.24, -.16, 0], basis: [[0, -1, 0], [0, 0, 1], [-1, 0, 0]], muzzle: [-.5, .1, 0], tip: [-1, 0, 0] },
    rifle:   { file: 'w_laserrifle', grip: [.1, -.15, 0], basis: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], muzzle: [.5, .05, 0], tip: [1, 0, 0] },
    katana:  { file: 'wm_katana', grip: [0, -.3, 0], basis: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], tip: [0, 1, 0] },
    saber:   { file: 'w_saber', grip: [0, .36, 0], basis: [[0, 1, 0], [0, 0, -1], [-1, 0, 0]], tip: [0, -1, 0] },
    rail:    { file: 'w_railsniper', grip: [.14, -.12, 0], basis: [[0, -1, 0], [0, 0, 1], [-1, 0, 0]], muzzle: [-.5, .03, 0], tip: [-1, 0, 0] },
    cannon:  { file: 'w_plasmacannon', grip: [.27, -.15, 0], basis: [[0, -1, 0], [0, 0, 1], [-1, 0, 0]], muzzle: [-.5, 0, 0], tip: [-1, 0, 0] },
    gatling: { file: 'wm_gatling', grip: [.07, -.2, 0], basis: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], muzzle: [.5, 0, 0], tip: [1, 0, 0] },
    hammer:  { file: 'wm_hammer', pre: [0, 0, -.61], grip: [-.32, 0, 0], basis: [[0, 0, 1], [1, 0, 0], [0, 1, 0]], tip: [1, 0, 0] },
    staff:   { file: 'wm_mace', grip: [0, 0, -.12], basis: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], tip: [0, 0, 1] },
    great:   { file: 'wm_great', grip: [.38, 0, 0], basis: [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], tip: [-1, 0, 0] }
  };
  var BY_FILE = {}; for (var k in ARMS) BY_FILE[ARMS[k].file] = k;
  var GUNS = { pistol: 1, rifle: 1, rail: 1, cannon: 1, gatling: 1 };
  var NORM = {};   // 무기 원본(가운데 정렬, 가장 긴 변 = 1)
  function norm(key) {
    if (NORM[key]) return NORM[key];
    var T = window.THREE, A = ARMS[key], c = (typeof MC !== 'undefined') && MC[A.file];
    if (!c || c.st !== 'ok') { try { mdlGet(A.file); } catch (e) { } return null; }
    var s = c.g.scene.clone(true);
    if (A.pre) { var w0 = new T.Group(); s.rotation.set(A.pre[0], A.pre[1], A.pre[2]); w0.add(s); s = w0; }
    s.updateMatrixWorld(true);
    var bb = new T.Box3().setFromObject(s), sz = bb.getSize(new T.Vector3()), ct = bb.getCenter(new T.Vector3()), L = Math.max(sz.x, sz.y, sz.z) || 1;
    var inner = new T.Group(); s.position.sub(ct); inner.add(s); inner.scale.setScalar(1 / L);
    s.traverse(function (o) { if (o.isMesh) { o.frustumCulled = false; o.castShadow = false; o.userData.keep = 1; } });
    var box = new T.Group(); box.add(inner); return (NORM[key] = box);
  }
  var V = function (a) { return new window.THREE.Vector3(a[0], a[1], a[2]); };
  // 손 기준틀(라스트 스탠드 handFrame 그대로): 중지 방향 F, 새끼→검지 방향 A, B = F×A (오른손은 손등, 왼손은 손바닥 쪽)
  function handFrame(hand, B0) {
    var T = window.THREE; if (hand.userData.__hf) return hand.userData.__hf;
    var side = /Left/.test(hand.name) ? 'Left' : 'Right', nm = function (o) { return o.name.replace(/^mixamorig:?/, ''); };
    var ch = function (n) { for (var i = 0; i < hand.children.length; i++) if (nm(hand.children[i]) === side + 'Hand' + n) return hand.children[i]; return null; };
    var mid = ch('Middle1'), idx = ch('Index1'), pin = ch('Pinky1') || ch('Ring1'), F, A, len;
    if (mid && idx && pin) { F = mid.position.clone(); len = F.length(); F.normalize(); A = idx.position.clone().sub(pin.position); }
    else {
      var fa = hand.parent; if (!fa || !B0 || !B0.LeftUpLeg || !B0.RightUpLeg) return null;
      var hs = new T.Vector3(); hand.getWorldScale(hs);
      var hw = hand.getWorldPosition(new T.Vector3()), fw = fa.getWorldPosition(new T.Vector3()), Fw = hw.clone().sub(fw); len = Fw.length() * .62 / (hs.x || 1); Fw.normalize();
      var left = B0.LeftUpLeg.getWorldPosition(new T.Vector3()).sub(B0.RightUpLeg.getWorldPosition(new T.Vector3())); left.y = 0; left.normalize();
      var fwd = new T.Vector3().crossVectors(left, new T.Vector3(0, 1, 0)).normalize();
      var qi = hand.getWorldQuaternion(new T.Quaternion()).invert(); F = Fw.applyQuaternion(qi); A = fwd.applyQuaternion(qi);
    }
    if (!len || len < 1e-6) return null; F.normalize();
    A.addScaledVector(F, -A.dot(F)); if (A.lengthSq() < 1e-10) return null; A.normalize();
    var Bv = new T.Vector3().crossVectors(F, A).normalize();
    return (hand.userData.__hf = { q: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(Bv, F, A)), len: len, F: F, A: A, B: Bv });
  }
  // 손에 쥔 무기 하나: wrap(손 뼈 자식, 뼈 배율 상쇄) > rot(손바닥 점, 무기 축) > body(쥐는 점이 원점)
  function makeHeld(key, len, hand, B0) {
    var T = window.THREE, A = ARMS[key], src = norm(key); if (!src) return null;
    var fr = handFrame(hand, B0); if (!fr) return null;
    var wrap = new T.Group(), rot = new T.Group(), body = src.clone(true);
    body.scale.setScalar(len); body.position.set(-A.grip[0] * len, -A.grip[1] * len, -A.grip[2] * len);
    rot.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(A.basis[0]), V(A.basis[1]), V(A.basis[2])));
    rot.add(body); wrap.add(rot); wrap.quaternion.copy(fr.q);
    wrap.userData = { key: key, rot: rot, body: body, fr: fr, left: /Left/.test(hand.name), len: len };
    hand.add(wrap); return wrap;
  }
  // 손 뼈의 세계 배율을 상쇄하고(무기 안쪽은 세계 단위) 손바닥 점을 맞춘다. 왼손은 손등 축으로 거울 대칭.
  function fit(w, hand) {
    var T = window.THREE, hs = new T.Vector3(); hand.getWorldScale(hs); var s = 1 / (Math.abs(hs.x) || 1);
    w.scale.set(w.userData.left ? -s : s, s, s);
    var L = w.userData.fr.len * Math.abs(hs.x || 1);   // 중지 길이(세계 단위)
    w.userData.rot.position.set(-.22 * L, .6 * L, 0);
  }
  function wposOf(o, v3, out) { return o.localToWorld(out.copy(v3)); }
  function pointArm(arm, hand, dirW, k) {
    var T = window.THREE; if (!arm || !hand || k < .02 || typeof rotW !== 'function') return;
    var a = arm.getWorldPosition(new T.Vector3()), h = hand.getWorldPosition(new T.Vector3()), cur = h.sub(a).normalize();
    rotW(arm, new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(cur, dirW.clone().normalize()), k));
  }
  // 표에 없는 근접 무기(글레이브·도끼·랜스·지팡이 등): 모양을 재서 긴 축과 가는 쪽(손잡이) 끝을 찾아 쥐는 점·축을 정한다
  var AUTO_GRIP = { wm_glaive: .3, w_axe: .22, wm_lance: .3, wm_staff: .35, wm_hilt: .5 };
  var NO_AUTO = /^(w_rocket|w_acid|w_emp|w_micromissile|w_shield|wm_tshield|wm_mpod|wm_howitzer|wm_wing|wm_fist|wm_sgun)$/;
  function autoSpec(file) {
    var T = window.THREE, c = (typeof MC !== 'undefined') && MC[file];
    if (!c || c.st !== 'ok') { try { mdlGet(file); } catch (e) { } return null; }
    var s = c.g.scene.clone(true); s.updateMatrixWorld(true);
    var bb = new T.Box3().setFromObject(s), sz = bb.getSize(new T.Vector3()), ct = bb.getCenter(new T.Vector3()), L = Math.max(sz.x, sz.y, sz.z) || 1;
    var ex = [sz.x, sz.y, sz.z], li = ex.indexOf(Math.max.apply(null, ex)), ti = ex.indexOf(Math.min.apply(null, ex)); if (ti === li) ti = (li + 1) % 3; var mi = 3 - li - ti;
    // 긴 축을 10칸으로 나눠 칸마다 폭(가운데 축 방향 크기)을 잔다
    var lo = new Array(10).fill(1e9), hi = new Array(10).fill(-1e9), v = new T.Vector3();
    s.traverse(function (o) { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; var P = o.geometry.attributes.position, st = Math.max(1, (P.count / 3000) | 0); for (var i = 0; i < P.count; i += st) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).sub(ct).divideScalar(L); var a = v.getComponent(li), k = Math.max(0, Math.min(9, Math.floor((a + .5) * 10))), w = v.getComponent(mi); if (w < lo[k]) lo[k] = w; if (w > hi[k]) hi[k] = w; } });
    var wd = function (k) { return hi[k] > lo[k] ? hi[k] - lo[k] : 0; };
    var endA = Math.max(wd(0), wd(1)), endB = Math.max(wd(8), wd(9));
    var sgn = endA <= endB ? 1 : -1;            // 손잡이(좁은 끝)에서 날 쪽으로
    var gf = AUTO_GRIP[file] != null ? AUTO_GRIP[file] : .12, ga = sgn * (-.5 + gf);
    var d = new T.Vector3(), t = new T.Vector3(); d.setComponent(li, sgn); t.setComponent(ti, 1);
    var m = new T.Vector3().crossVectors(d, t);
    var grip = [0, 0, 0]; grip[li] = ga;
    // basis: 모델 X·Y·Z 축이 손 기준틀(X=손등 B, Y=손가락 F, Z=검지 쪽 A)에서 향하는 방향 = (t·e, m·e, d·e)
    var basis = [0, 1, 2].map(function (i) { var e = new T.Vector3(); e.setComponent(i, 1); return [t.dot(e), m.dot(e), d.dot(e)]; });
    var tip = [0, 0, 0]; tip[li] = sgn;
    return { file: file, grip: grip, basis: basis, tip: tip, auto: 1 };
  }
  var keyOfFile = function (f) {
    if (!f) return null; if (BY_FILE[f]) return BY_FILE[f];
    if (NO_AUTO.test(f)) return null;
    var k = 'auto_' + f; if (!ARMS[k]) { var sp = autoSpec(f); if (!sp) return null; ARMS[k] = sp; BY_FILE[f] = k; }
    return k;
  };

  // ── 내 기체(gripTick 무기들을 손 뼈 무기로 바꾼다) ──
  function holdLocal(e, m, u, B, dt) {
    var T = window.THREE, O = e.eq && e.eq.o, gp = e.grip; if (!O || !gp) return;
    var L0 = e.eq.pl.L0 || (typeof loadoutOf2 === 'function' ? loadoutOf2(u) : {}) || {};
    var H = (e.wg && e.wg.H) || 90;
    var hd = e.__hold || (e.__hold = { ref: null });
    if (hd.ref !== e.eq) { // 장비가 바뀌면 다시 만든다
      ['gun', 'mel', 'sw', 'off'].forEach(function (n) { var o = hd[n]; if (o && o.parent) o.parent.remove(o); hd[n] = null; });
      hd.ref = e.eq; hd.try = 0;
    }
    var want = [
      ['gun', O.gun, e.eq.pl.gun, B.RightHand],
      ['mel', O.melH, e.eq.pl.mel, B.RightHand],
      ['sw', gp.swBl, gp.swBl && (gp.swBl.userData.__file || null), B.RightHand],
      ['off', gp.blade2, L0.off === 'blade' ? (L0.main === 'beamsaber' ? 'w_saber' : L0.main) : null, B.LeftHand]
    ];
    if (gp.swBl && !gp.swBl.userData.__file) { var hv = (gp.swBl.userData.len || 0) > H * .72; gp.swBl.userData.__file = hv ? 'wm_mace' : 'w_saber'; want[2][2] = gp.swBl.userData.__file; }
    var shown = null;
    for (var i = 0; i < want.length; i++) {
      var n = want[i][0], old = want[i][1], file = want[i][2], hand = want[i][3], key = keyOfFile(file);
      if (!old || !key || !hand) continue;
      var vis = !!old.visible;
      if (!hd[n] && (hd.try = (hd.try || 0) + 1) < 4000) hd[n] = makeHeld(key, old.userData.len || H * .6, hand, B);
      var w = hd[n]; if (!w) continue;          // 아직 모델을 못 받았으면 예전 무기를 그대로 둔다
      if (w.parent !== hand) hand.add(w);
      fit(w, hand); w.visible = vis; old.visible = false;
      if (vis && !shown && n !== 'off') shown = w;
    }
    /* v5.20 (사용자: 무기 들기·쥐기·쓰는 동작을 다른 게임과 비교해 품질을 올려라): 건담 브레이커·아머드 코어처럼 대기·이동 중에는
       무기를 '낮은 경계 자세'로 든다 - 총구는 앞쪽 약간 아래, 한손 칼은 칼끝이 앞쪽 아래·몸 바깥쪽, 두손 칼·장병기는 몸 앞을 가로질러 왼쪽 아래.
       쏠 때·휘두를 때는 원래 동작(조준·무술 동작)에 맡기고, 들어갈 때·나올 때는 부드럽게 섞는다. 손목만 돌린다(어깨·팔꿈치 그대로). */
    var nowC = performance.now() / 1000, shootC = !(u.oh > 0) && ((nowC - (e.shotAt || 0) < .8) || u._wantFire || u.palmT > 0), melC = u.melT > 0 || u.slashT > 0 || !!u.lunge || !!u.melSw || !!u.melSw2;
    e.__carK = (e.__carK || 0) + (((!shootC && !melC && !window.__carryOff) ? 1 : 0) - (e.__carK || 0)) * Math.min(1, (dt || .016) * (melC || shootC ? 14 : 5));
    if (shown && e.__carK > .02 && typeof rotW === 'function' && !e.__rldOn) {
      e.root.updateMatrixWorld(true);
      var CA = ARMS[shown.userData.key], cb = shown.userData.body, gW = cb.localToWorld(V(CA.grip)), tW = cb.localToWorld(V([CA.grip[0] + CA.tip[0] * .2, CA.grip[1] + CA.tip[1] * .2, CA.grip[2] + CA.tip[2] * .2]));
      var cur = tW.sub(gW).normalize(), ya = e.byaw || 0, fwC = new T.Vector3(Math.cos(ya), 0, Math.sin(ya)), dn = new T.Vector3(0, -1, 0);
      var hipP = B.Hips ? B.Hips.getWorldPosition(new T.Vector3()) : e.root.position.clone(), out = B.RightHand.getWorldPosition(new T.Vector3()).sub(hipP); out.y = 0; out.addScaledVector(fwC, -out.dot(fwC)); if (out.lengthSq() < 1e-6) out.set(-fwC.z, 0, fwC.x); out.normalize();
      var isGun = !!GUNS[shown.userData.key] || shown.userData.key === 'rail';
      var hot = u.oh > 0;   // v5.28 과열(Mech Arena의 재장전 빈틈): 총을 더 깊이 내려 든다
      var des = isGun ? (hot ? fwC.clone().multiplyScalar(.45).addScaledVector(dn, .9) : fwC.clone().multiplyScalar(.9).addScaledVector(dn, .42))
        : ((L0.off === 'grip' || L0.kind === 'gun2') ? fwC.clone().multiplyScalar(.55).addScaledVector(dn, .72).addScaledVector(out, -.42)
          : fwC.clone().multiplyScalar(.78).addScaledVector(dn, .62).addScaledVector(out, .22));
      des.normalize();
      var qC = new T.Quaternion().setFromUnitVectors(cur, des); rotW(B.RightHand, new T.Quaternion().slerp(qC, Math.min(1, e.__carK)));
    }
    // 두 손 무기: 왼손이 자루·총몸을 잡는다
    var twoHand = L0.off === 'grip' || L0.kind === 'gun2';
    if (shown && twoHand && B.LeftArm && B.LeftHand) {
      e.root.updateMatrixWorld(true);
      var A = ARMS[shown.userData.key], body = shown.userData.body, g0 = new T.Vector3(), tp = new T.Vector3();
      var gripW = body.localToWorld(V(A.grip)), tipW = body.localToWorld(V([A.grip[0] + A.tip[0] * .1, A.grip[1] + A.tip[1] * .1, A.grip[2] + A.tip[2] * .1]));
      var ax = tipW.sub(gripW).normalize(), len = shown.userData.len;
      var tgt = gripW.clone().addScaledVector(ax, GUNS[shown.userData.key] ? len * .25 : -len * .16);
      pointArm(B.LeftArm, B.LeftHand, tgt.sub(B.LeftArm.getWorldPosition(g0)), .85);
    }
    /* v5.23 방패(건담 브레이커 참고): 모델이 몸 옆에 문짝처럼 따로 서 있던 것을 왼쪽 아래팔 바깥쪽에 고정한다(긴 쪽 = 팔 방향, 위끝은 팔꿈치 쪽).
       맞거나 막을 때(0.5초)는 왼팔을 몸 앞으로 들어 방패로 버틴다. */
    if (O.shield && B.LeftArm && B.LeftForeArm && B.LeftHand && !window.__shieldOff) {
      var hpN = u.hp != null ? u.hp : 0; if (e.__hpP != null && hpN < e.__hpP - .5) { if ((e.__shK || 0) > .5) e.__shHitT = .76; e.__shB = .5; } e.__hpP = hpN; if (e._block > 0) e.__shB = Math.max(e.__shB || 0, .3);
      e.__shB = Math.max(0, (e.__shB || 0) - (dt || .016)); var bk2 = (e.__shK = (e.__shK || 0) + (((e.__shB > 0 && !melC) ? 1 : 0) - (e.__shK || 0)) * Math.min(1, (dt || .016) * (e.__shB > 0 ? 16 : 5)));
      var ya3 = e.byaw || 0, fw3 = new T.Vector3(Math.cos(ya3), 0, Math.sin(ya3)), up3 = new T.Vector3(0, 1, 0);
      e.root.updateMatrixWorld(true);
      var hip3 = B.Hips ? B.Hips.getWorldPosition(new T.Vector3()) : e.root.position.clone(), sh3 = B.LeftArm.getWorldPosition(new T.Vector3()), side3 = sh3.clone().sub(hip3); side3.y = 0; side3.addScaledVector(fw3, -side3.dot(fw3)); if (side3.lengthSq() < 1e-6) side3.set(fw3.z, 0, -fw3.x); side3.normalize();
      // v5.32: Mixamo '방패 막기' 자세(왼팔·허리만)를 우선 쓴다. 막는 중에 맞으면 '막고 버티기'. 없으면 예전 계산
      var usedMx = false; if (bk2 > .02 && !window.__ovOff && window.__mxBlock) { /* 시험 결과 Mixamo 막기는 방패가 머리 위에서 가로로 들려 기본은 끔(세로 가드 계산 유지) */ if (e.__shHitT > 0) { e.__shHitT -= (dt || .016); usedMx = ovApply(e, m, 'mx_bimp', .76 - Math.max(0, e.__shHitT), bk2, LEFTB); } else usedMx = ovApply(e, m, 'mx_blk', ((performance.now() / 1000) % 1.2), bk2, LEFTB); if (usedMx) e.root.updateMatrixWorld(true); }
      if (bk2 > .02 && !usedMx) { pointArm(B.LeftArm, B.LeftForeArm, fw3.clone().multiplyScalar(.7).addScaledVector(side3, .25).addScaledVector(up3, -.55), bk2); e.root.updateMatrixWorld(true); pointArm(B.LeftForeArm, B.LeftHand, fw3.clone().multiplyScalar(.3).addScaledVector(side3, -.2).addScaledVector(up3, .9), bk2); e.root.updateMatrixWorld(true); }
      var E3 = B.LeftForeArm.getWorldPosition(new T.Vector3()), W3 = B.LeftHand.getWorldPosition(new T.Vector3()), ax3 = W3.clone().sub(E3), fl3 = ax3.length() || 1; ax3.normalize();
      var mid3 = E3.clone().addScaledVector(ax3, fl3 * .5), out3 = mid3.clone().sub(hip3); out3.addScaledVector(ax3, -out3.dot(ax3)); if (out3.lengthSq() < 1e-6) out3.copy(side3); out3.normalize();
      if (bk2 > .5) { out3.lerp(fw3, Math.min(1, (bk2 - .5) * 2) * .7).addScaledVector(ax3, -out3.dot(ax3)).normalize(); }   // 버틸 때는 방패 앞면이 앞을 본다
      var Y3 = ax3.clone().negate(), Z3 = out3.clone(), X3 = new T.Vector3().crossVectors(Y3, Z3).normalize(); Z3 = new T.Vector3().crossVectors(X3, Y3).normalize();
      var sh = O.shield, bb3 = sh.userData.__bb || (sh.userData.__bb = (function () { var q0 = sh.quaternion.clone(); sh.quaternion.identity(); sh.updateMatrixWorld(true); var b = new T.Box3().setFromObject(sh); sh.quaternion.copy(q0); var s = b.getSize(new T.Vector3()); return { len: s.y, thick: Math.min(s.x, s.z) }; })());
      sh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X3, Y3, Z3));
      sh.position.copy(mid3).addScaledVector(Z3, bb3.thick * .5 + H * .045).addScaledVector(ax3, bb3.len * .12);
      sh.visible = true;
    }
    /* v5.26 사격 반동·탄피(Mech Arena 참고): 쏘 때마다 무기가 총신 방향으로 뒤로 밀렸다 돌아오고 총구가 살짝 들린다.
       실탄 무기(개틀링·권총)는 탄피가 옆으로 튀어 바닥에서 한 번 튕기고 사라진다. */
    if (hd.gun && hd.gun.visible && !window.__recoilOff) {
      var gk = hd.gun.userData.key, GA = ARMS[gk], rotG = hd.gun.userData.rot;
      if (e.shotAt && e.shotAt !== e.__shot0) { e.__shot0 = e.shotAt; e.__rc = Math.min(1.4, (e.__rc || 0) + (gk === 'gatling' ? .45 : gk === 'rail' || gk === 'cannon' ? 1.3 : .9)); if (gk === 'gatling' || gk === 'pistol') try { casing(e, hd.gun, GA, u); } catch (er) { } }
      var rc = e.__rc || 0;
      if (rotG && GA && GA.tip) {
        // 위치는 fit()이 매 프레임 다시 정하고, 회전은 원래 값에서 매번 다시 시작해 쌓이지 않게 한다
        if (!rotG.userData.q0) rotG.userData.q0 = rotG.quaternion.clone(); rotG.quaternion.copy(rotG.userData.q0);
        if (rc > .002) { var tipL = V(GA.tip).applyQuaternion(rotG.quaternion).normalize(), Lw = hd.gun.userData.len; rotG.position.addScaledVector(tipL, -Lw * .12 * Math.min(1, rc)); rotG.rotateZ(.06 * Math.min(1, rc) * (GA.tip[0] < 0 ? -1 : 1)); }
      }
      e.__rc = Math.max(0, rc - (dt || .016) * 7);
    }
    // v5.28 과열 중: 총과 어깨에서 증기가 뿜어져 위로 흩어진다
    if (u.oh > 0 && !window.__steamOff) { e.__stT = (e.__stT || 0) - (dt || .016); if (e.__stT <= 0) { e.__stT = .07; try { e.root.updateMatrixWorld(true); var sp0 = []; if (hd.gun && hd.gun.visible) { var GA2 = ARMS[hd.gun.userData.key]; sp0.push(hd.gun.userData.body.localToWorld(V(GA2.grip))); } if (B.LeftShoulder) sp0.push(B.LeftShoulder.getWorldPosition(new T.Vector3())); if (B.RightShoulder) sp0.push(B.RightShoulder.getWorldPosition(new T.Vector3())); var pk = sp0[(Math.random() * sp0.length) | 0]; if (pk) steam(pk, H, u); } catch (er) { } } }
    // 총구 위치(탄이 나가는 점)
    if (hd.gun && hd.gun.visible && ARMS[hd.gun.userData.key].muzzle) { e.root.updateMatrixWorld(true); e.muzzle = hd.gun.userData.body.localToWorld(V(ARMS[hd.gun.userData.key].muzzle)); }
    // 빔 세이버 손잡이: 손바닥 점에서 검지 쪽(A)으로 손잡이와 빔이 나간다
    if (L0.main === 'beamsaber' && B.RightHand) {
      var fr = handFrame(B.RightHand, B); if (fr) {
        e.root.updateMatrixWorld(true);
        // 빔 세이버도 대기·이동 중에는 빔이 앞쪽 아래를 향하는 낮은 경계 자세
        if (e.__carK > .02 && typeof rotW === 'function' && !(e._gunK > .3)) {
          var hq0 = B.RightHand.getWorldQuaternion(new T.Quaternion()), A0 = fr.A.clone().applyQuaternion(hq0).normalize(), ya2 = e.byaw || 0, fw2 = new T.Vector3(Math.cos(ya2), 0, Math.sin(ya2));
          var hp2 = B.Hips ? B.Hips.getWorldPosition(new T.Vector3()) : e.root.position.clone(), o2 = B.RightHand.getWorldPosition(new T.Vector3()).sub(hp2); o2.y = 0; o2.addScaledVector(fw2, -o2.dot(fw2)); if (o2.lengthSq() < 1e-6) o2.set(-fw2.z, 0, fw2.x); o2.normalize();
          var d2 = fw2.clone().multiplyScalar(.78).addScaledVector(new T.Vector3(0, -1, 0), .62).addScaledVector(o2, .22).normalize();
          rotW(B.RightHand, new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(A0, d2), Math.min(1, e.__carK))); e.root.updateMatrixWorld(true);
        }
        var hq = B.RightHand.getWorldQuaternion(new T.Quaternion()), hs = new T.Vector3(); B.RightHand.getWorldScale(hs);
        var Lm = fr.len * Math.abs(hs.x || 1), Aw = fr.A.clone().applyQuaternion(hq).normalize(), Fw = fr.F.clone().applyQuaternion(hq).normalize(), Bw = fr.B.clone().applyQuaternion(hq).normalize();
        var P = B.RightHand.getWorldPosition(new T.Vector3()).addScaledVector(Bw, -.22 * Lm).addScaledVector(Fw, .6 * Lm);
        var setAlong = function (obj, p, dir, upv, shift) { var X = dir.clone().normalize(), Y = upv.clone().sub(X.clone().multiplyScalar(upv.dot(X))); if (Y.lengthSq() < 1e-6) Y.set(0, 1, 0); Y.normalize(); var Z = new T.Vector3().crossVectors(X, Y); obj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z)); obj.position.copy(p).addScaledVector(X, shift || 0); };
        var h = gp.hilt; if (h && h.visible) { var hl = h.userData.len || H * .2; setAlong(h, P, Aw, Fw, 0); h.scale.setScalar(h.userData.s0 * Math.max(.05, h.scale.x / (h.userData.s0 || 1))); }
        var fx = e.mfx; if (fx && fx.saber && fx.saber.visible) { var hl2 = h ? (h.userData.len || H * .2) * .5 : H * .05; fx.saber.quaternion.copy(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), Aw)); fx.saber.position.copy(P).addScaledVector(Aw, hl2); }
        var sg = gp.sgun; if (sg && sg.visible) { var gl = sg.userData.len || H * .26; setAlong(sg, P, Fw, Bw.clone().negate(), gl * .2); if (e._gunK > .7) e.muzzle = P.clone().addScaledVector(Fw, gl * .7); }
      }
    }
  }
  // ── 탄피(놀달 원통, 40개 돌려 쓰기) ──
  var CAS = { pool: [], i: 0, mat: null, geo: null };
  function casing(e, w, A, u) {
    var T = window.THREE, sc = R3 && R3.scene; if (!sc) return;
    if (!CAS.geo) { CAS.geo = new T.CylinderGeometry(1, 1, 3.2, 8); CAS.mat = new T.MeshStandardMaterial({ color: 0xd9a441, metalness: .9, roughness: .3, emissive: 0x3a2400 }); }
    var H = (e.wg && e.wg.H) || 90, L = w.userData.len || H * .6, s = H * .03;   // 탄피는 눈에 띄게 게임식으로 크게(키의 약 3%)
    var c = CAS.pool[CAS.i]; if (!c) { c = new T.Mesh(CAS.geo, CAS.mat); c.userData.keep = 1; c.castShadow = false; CAS.pool[CAS.i] = c; } CAS.i = (CAS.i + 1) % 40;
    if (c.parent !== sc) sc.add(c);
    e.root.updateMatrixWorld(true);
    var body = w.userData.body, g = body.localToWorld(V(A.grip)), tp = body.localToWorld(V([A.grip[0] + A.tip[0] * .2, A.grip[1] + A.tip[1] * .2, A.grip[2] + A.tip[2] * .2])), ax = tp.clone().sub(g).normalize();
    var side = new T.Vector3().crossVectors(ax, new T.Vector3(0, 1, 0)); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize();
    c.position.copy(g).addScaledVector(ax, L * .12).addScaledVector(new T.Vector3(0, 1, 0), L * .05);
    c.scale.setScalar(s); c.visible = true; c.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    var sp = 260 + Math.random() * 120;
    c.userData.v = side.multiplyScalar(sp).add(new T.Vector3(0, 220 + Math.random() * 120, 0)).addScaledVector(ax, -60 * Math.random());
    c.userData.w = new T.Vector3(Math.random() * 30 - 15, Math.random() * 30 - 15, Math.random() * 30 - 15); c.userData.t = 0; c.userData.gy = (typeof unitH === 'function') ? unitH(u) : 0; c.userData.b = 0; c.userData.s0 = s;
    if (!CAS.ticking) { CAS.ticking = 1; var last = performance.now(); var tick = function () { var now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; var any = false;
      for (var i = 0; i < CAS.pool.length; i++) { var k = CAS.pool[i]; if (!k || !k.visible) continue; any = true; var d = k.userData; d.t += dt; d.v.y -= 1100 * dt; k.position.addScaledVector(d.v, dt); k.rotation.x += d.w.x * dt; k.rotation.y += d.w.y * dt; k.rotation.z += d.w.z * dt;
        if (k.position.y < d.gy + d.s0 * 1.2) { k.position.y = d.gy + d.s0 * 1.2; if (d.b < 2 && d.v.y < -60) { d.v.y *= -.32; d.v.x *= .5; d.v.z *= .5; d.w.multiplyScalar(.5); d.b++; } else { d.v.set(0, 0, 0); d.w.multiplyScalar(.9); } }
        if (d.t > 1.1) { var f = Math.max(0, 1 - (d.t - 1.1) / .4); k.scale.setScalar(d.s0 * f); if (f <= 0) k.visible = false; } }
      if (any) requestAnimationFrame(tick); else CAS.ticking = 0; }; requestAnimationFrame(tick); }
  }
  // ── 착지 흙먼지: 발밑에서 바깥으로 퍼지는 먼지 10덩이 + 내 기체면 화면 흔들림 ──
  function landFx(e, u, gy, H, k) {
    var T = window.THREE, p = new T.Vector3(e.root.position.x, gy + H * .03, e.root.position.z);
    /* v5.35: 사막 언덕처럼 땅이 솔아 있으면 먼지 아래가 땅에 묻혀 일자로 잘렸다: 발밑 실제 땅 높이를 한 번 잰다 */
    try { var rc = landFx.rc || (landFx.rc = new T.Raycaster()); rc.set(new T.Vector3(p.x, gy + 600, p.z), new T.Vector3(0, -1, 0)); rc.far = 1200; var hs = rc.intersectObjects(R3.scene.children, true); for (var hi = 0; hi < hs.length; hi++) { var ho = hs[hi].object; if (!ho.visible || !ho.isMesh || ho.isSkinnedMesh || ho.isInstancedMesh || (ho.material && (ho.material.transparent || Array.isArray(ho.material)))) continue; var up = ho, mine = false; while (up) { if (up === e.root) { mine = true; break; } up = up.parent; } if (mine) continue; gy = Math.max(gy, hs[hi].point.y); break; } } catch (er) { }
    for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2 + Math.random() * .3, sp = (180 + Math.random() * 120) * (.6 + k * .6); steam(p.clone().add(new T.Vector3(Math.cos(a) * H * .15, 0, Math.sin(a) * H * .15)), H * (.7 + k * .5), u, { v: new T.Vector3(Math.cos(a) * sp, 25 + Math.random() * 40, Math.sin(a) * sp), col: 0xcdb89a, life: .75, ground: gy }); }
    try { if (G && G.local && u === G.local.unit) G.shake = Math.max(G.shake || 0, 5 + k * 9); } catch (er) { }
  }
  // ── 증기(부드러운 흰 연기, 30개 돌려 쓰기) ──
  var STM = { pool: [], i: 0, tex: null };   // 착지 먼지도 같이 쓰므로 30 → 60개
  function steam(p, H, u, o) {
    var T = window.THREE, sc = R3 && R3.scene; if (!sc) return;
    if (!STM.tex) { var cv = document.createElement('canvas'); cv.width = cv.height = 64; var g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(.5, 'rgba(230,236,245,.35)'); gr.addColorStop(1, 'rgba(220,230,240,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); STM.tex = new T.CanvasTexture(cv); }
    var s = STM.pool[STM.i]; if (!s) { s = new T.Sprite(new T.SpriteMaterial({ map: STM.tex, transparent: true, depthWrite: false, opacity: .8 })); s.userData.keep = 1; s.onBeforeRender = function () { }; /* v5.35: 묶음 그리기(ascend_lean)가 먼지를 세운 판으로 바꿔 그려 아래가 일자로 잘렸다 -> 묶음에서 빼서 진짜 스프라이트로 그린다 */ STM.pool[STM.i] = s; } STM.i = (STM.i + 1) % 60;
    if (s.parent !== sc) sc.add(s);
    s.position.copy(p); s.visible = true; s.userData = { keep: 1, t: 0, v: (o && o.v) || new T.Vector3((Math.random() - .5) * 60, 90 + Math.random() * 60, (Math.random() - .5) * 60), s0: H * .13, life: (o && o.life) || .9, gy: (o && o.ground != null) ? o.ground : null };   /* v5.35: 땅 먼지는 바닥 높이(gy)를 기억해 아래가 땅에 파묻혀 일자로 잘리지 않게 한다 */
    s.scale.setScalar(H * .13); s.material.opacity = .9; s.material.color.setHex((o && o.col) || 0xffffff);
    if (!STM.ticking) { STM.ticking = 1; var last = performance.now(); var tick = function () { var now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; var any = false;
      for (var i = 0; i < STM.pool.length; i++) { var k = STM.pool[i]; if (!k || !k.visible) continue; any = true; var d = k.userData; d.t += dt; k.position.addScaledVector(d.v, dt); d.v.multiplyScalar(1 - dt * 1.5); var f = d.t / (d.life || .9); k.scale.setScalar(d.s0 * (1 + f * 2.2)); if (d.gy != null) k.position.y = Math.max(k.position.y, d.gy + k.scale.y * .46); k.material.opacity = .9 * Math.max(0, 1 - f * f); if (f >= 1) k.visible = false; }
      if (any) requestAnimationFrame(tick); else STM.ticking = 0; }; requestAnimationFrame(tick); }
  }
  // ── 다른 기체: 손목에서 손가락 쪽으로 꽂혀 있던 빔 칼을 손바닥에 쥐고 검지 쪽으로 뻗게 한다 ──
  function holdOther(e, m, u, B) {
    var T = window.THREE, fx = e.mfx; if (!fx) return;
    [['blade', B.RightHand], ['blade2', B.LeftHand]].forEach(function (p) {
      var bl = fx[p[0]], hand = p[1]; if (!bl || !hand || bl.parent !== hand) return;
      var fr = handFrame(hand, B); if (!fr) return;
      if (!bl.userData.__h0) { bl.geometry.computeBoundingBox(); var bb = bl.geometry.boundingBox; bl.userData.__h0 = (bb.max.y - bb.min.y) || 1; }
      var Lb = bl.userData.__h0 * bl.scale.y;
      // 손 좌표(배율 상쇄 없음): 손바닥 점 + 검지 쪽으로 칼 길이의 절반
      bl.quaternion.copy(fr.q).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2));
      bl.position.copy(fr.B).multiplyScalar(-.22 * fr.len).addScaledVector(fr.F, .6 * fr.len).addScaledVector(fr.A, Lb * .5);
    });
  }
  // ── 부스트 자세(v5.22, 아머드 코어6 참고): 달리는 방향으로 몸 전체를 통째로 기울이고, 멈추면 반대로 받치며 출렁, 방향을 틀면 안쪽으로 기운다 ──
  // 예전 기울기는 최대 3.4도였고 다른 코드가 매 프레임 0으로 되돌려 사실상 없었다(달려도 차렷 자세로 미끄러지는 조각상). 스프링으로 움직여 한 번 출렁이고 선다.
  var LEAN = { sp: .16, acc: .1, bank: .12, k: 70, c: 10 };
  window.__leanTune = LEAN;
  function lean(e, m, u, dt) {
    var T = window.THREE; if (!m.wrap || !m.wrap.parent || !e.root || window.__leanOff) return;
    var W = m.wrap, L = e.__ln || (e.__ln = { px: NaN, pz: NaN, vx: 0, vz: 0, lx: 0, lz: 0, wx: 0, wz: 0, yaw: NaN, tr: 0, res: null, q: null });
    // 지난 프레임에 더한 회전이 그대로 남아 있으면 먼저 되돌린다(다른 코드가 새로 정했으면 이미 없다)
    if (L.res && L.q && W.quaternion.equals(L.res)) W.quaternion.premultiply(L.q.clone().invert());
    L.res = null;
    if (!(dt > 0)) return;
    // 한 프레임에 여러 번 불려도 계산은 한 번만(두 번째부터는 같은 기울기를 다시 입힌다)
    // 게임 시간이 흘른 때만 계산(일시정지·같은 시각에 여러 번 그릴 때는 같은 기울기를 다시 입힌다)
    var gt = (typeof G !== 'undefined' && G && G.t != null) ? G.t : null;
    if (gt != null && L.gt === gt) { if (L.qk) { W.quaternion.premultiply(L.qk); L.q = L.qk; L.res = W.quaternion.clone(); } return; }
    if (gt != null && L.gt != null && gt > L.gt && gt - L.gt < .25) dt = gt - L.gt;
    L.gt = gt; L.qk = null;
    var p = { x: u.x, z: u.y };
    if (isFinite(L.px)) { var nvx = (p.x - L.px) / dt, nvz = (p.z - L.pz) / dt; if (Math.hypot(nvx, nvz) > 2500) { nvx = L.vx; nvz = L.vz; } var ax = (nvx - L.vx) / dt, az = (nvz - L.vz) / dt; L.ax = (L.ax || 0) + (ax - (L.ax || 0)) * Math.min(1, dt * 8); L.az = (L.az || 0) + (az - (L.az || 0)) * Math.min(1, dt * 8); L.vx = nvx; L.vz = nvz; }
    L.px = p.x; L.pz = p.z;
    var sp = Math.hypot(L.vx, L.vz); e.__spd = sp; var melee = u.melT > 0 || u.slashT > 0 || !!u.lunge || !!u.melSw || !!u.melSw2, amt = (u.dead ? 0 : 1) * (melee ? .3 : 1) * (u.fly ? 1.4 : 1);
    // 목표 기울기(수평 벡터, 기울어질 방향×각도): 속도 방향 + 가속 방향(멈출 때는 뒤로)
    var tx = 0, tz = 0; if (sp > 8) { var k = LEAN.sp * Math.min(1, sp / 220); tx += L.vx / sp * k; tz += L.vz / sp * k; }
    var am = Math.hypot(L.ax || 0, L.az || 0); if (am > 30) { var ka = LEAN.acc * Math.min(1, am / 900); tx += L.ax / am * ka; tz += L.az / am * ka; }
    // 회전(방향 틀기): 안쪽으로 기울기
    var yaw = e.byaw || 0; if (isFinite(L.yaw)) { var dy = Math.atan2(Math.sin(yaw - L.yaw), Math.cos(yaw - L.yaw)) / dt; L.tr += (Math.max(-8, Math.min(8, dy)) - L.tr) * Math.min(1, dt * 6); } L.yaw = yaw;
    if (sp > 40) { var bk = Math.max(-LEAN.bank, Math.min(LEAN.bank, L.tr * .035 * Math.min(1, sp / 200))); var rx = -L.vz / sp, rz = L.vx / sp; tx += rx * bk; tz += rz * bk; }
    var tm = Math.hypot(tx, tz), lim = .26; if (tm > lim) { tx *= lim / tm; tz *= lim / tm; }
    tx *= amt; tz *= amt;
    // v5.29 피격 충격: 체력이 깎이면 받은 피해만큼 몸 전체가 뒤로 밀렸다 출렁이며 돌아온다(팔은 그대로). 체력 5% ≈ 2도, 30% 이상 ≈ 14도
    var hpN2 = u.hp != null ? u.hp : 0; if (L.hp != null && hpN2 < L.hp - .5 && !window.__hitRockOff) { var dF = (L.hp - hpN2) / Math.max(1, u.mhp || 1), peak = Math.min(.25, dF * .8 + .02), fy = e.byaw || 0, hx = -Math.cos(fy), hz = -Math.sin(fy); if (u.hitA != null) { hx = Math.cos(u.hitA); hz = Math.sin(u.hitA); } L.wx += hx * peak * 8.4; L.wz += hz * peak * 8.4; e.__hitRock = +(peak * 57.3).toFixed(1); } L.hp = hpN2;
    // 스프링(살짝 넘치고 돌아옴)
    L.wx += ((tx - L.lx) * LEAN.k - L.wx * LEAN.c) * dt; L.wz += ((tz - L.lz) * LEAN.k - L.wz * LEAN.c) * dt; L.lx += L.wx * dt; L.lz += L.wz * dt;
    var lm = Math.hypot(L.lx, L.lz); if (lm < .002) { window.__leanStat = window.__leanStat || {}; window.__leanStat[u.id] = { sp: Math.round(sp), deg: 0 }; return; } if (lm > .32) { L.lx *= .32 / lm; L.lz *= .32 / lm; lm = .32; }
    // 기울기: 위쪽 축을 (lx, lz) 쪽으로 lm 만큼 돌린다 → 회전축 = 위 × 방향
    var axW = new T.Vector3(L.lz, 0, -L.lx).normalize(); var pq = W.parent.getWorldQuaternion(new T.Quaternion()).invert(); var axL = axW.applyQuaternion(pq).normalize();
    var q = new T.Quaternion().setFromAxisAngle(axL, lm); W.quaternion.premultiply(q); L.q = q; L.qk = q; L.res = W.quaternion.clone();
    window.__leanStat = window.__leanStat || {}; window.__leanStat[u.id] = { sp: Math.round(sp), deg: +(lm * 57.3).toFixed(1) };
  }
  // ── v5.32 Mixamo 동작을 상체에만 입히기(다리는 그대로): 큰 피격·착지·과열 재장전·방패 막기 ──
  var UPB = /^(Spine02|Spine01|Spine|neck|Head|LeftShoulder|LeftArm|LeftForeArm|LeftHand|RightShoulder|RightArm|RightForeArm|RightHand)$/;
  var LEFTB = /^(Spine02|Spine01|Spine|LeftShoulder|LeftArm|LeftForeArm|LeftHand)$/;
  var TORSO = /^(Spine02|Spine01|Spine|neck|Head)$/;   // 피격·착지는 허리·목만(팔까지 따라가면 칼이 앞으로 찌르듯 뻗는다)
  function ovGet(e, m, name) {
    e.__ovc = e.__ovc || {}; var c = e.__ovc[name]; if (c !== undefined) return c;
    if (!window.__mocapClip) return null; var clip = window.__mocapClip(m, name); if (!clip) return null;   // 아직 준비 안 됨: 다음에 다시
    var bones = m.__bn || (m.__bn = (function () { var o = {}; m.obj.traverse(function (b) { if (b.isBone) o[b.name] = b; }); return o; })());
    var tr = []; clip.tracks.forEach(function (t) { var p = t.name.split('.'); if (p[1] !== 'quaternion' || !bones[p[0]] || !UPB.test(p[0])) return; tr.push({ b: bones[p[0]], n: p[0], ip: t.createInterpolant() }); });
    return (e.__ovc[name] = { dur: clip.duration, tr: tr });
  }
  var _oq = null;
  function ovApply(e, m, name, t, w, filt) {
    var c = ovGet(e, m, name); if (!c || w < .01) return !!c; if (!_oq) _oq = new window.THREE.Quaternion();
    var tt = Math.max(0, Math.min(c.dur - 1e-4, t));
    for (var i = 0; i < c.tr.length; i++) { var it = c.tr[i]; if (filt && !filt.test(it.n)) continue; var v = it.ip.evaluate(tt); _oq.set(v[0], v[1], v[2], v[3]).normalize(); it.b.quaternion.slerp(_oq, w); }
    return true;
  }
  function ovPass(e, m, u, dt) {
    if (window.__ovOff || !window.__mocapClip || u.dead) return;
    var mh = Math.max(1, u.mhp || 1), hp = u.hp != null ? u.hp : 0;
    if (e.__ovHp != null && hp < e.__ovHp - mh * .15) e.__ovOne = { n: 'mx_hitb', t: 0, w: .7 };
    e.__ovHp = hp;
    if ((e.__landN || 0) !== (e.__ovLandN || 0)) { e.__ovLandN = e.__landN || 0; e.__ovOne = { n: 'mx_land', t: 0, w: .55 }; }
    var o = e.__ovOne; if (o) { var c = ovGet(e, m, o.n); if (c) { o.t += dt; var env = Math.min(1, o.t / .1) * Math.min(1, (c.dur - o.t) / .25); if (o.t >= c.dur) e.__ovOne = null; else ovApply(e, m, o.n, o.t, o.w * Math.max(0, env), TORSO); } else if ((o.wait = (o.wait || 0) + dt) > 1) e.__ovOne = null; }
    // 과열(내 기체·총): 재장전 동작. 과열 1.6초에 맞춰 진행
    e.__rldOn = false;
    if (window.__mxReload && u.oh > 0 && e.__hold && e.__hold.gun && e.__hold.gun.visible) { /* 시험 결과 총을 내린 채 식히는 예전 모습이 더 잘 보여 기본은 끔 */ var cr = ovGet(e, m, 'mx_rld'); if (cr) { var p = Math.max(0, Math.min(1, 1 - u.oh / 1.6)), env2 = Math.min(1, p / .08) * Math.min(1, (1 - p) / .12); ovApply(e, m, 'mx_rld', p * cr.dur, .85 * env2, UPB); e.__rldOn = env2 > .3; } }
  }
  // ── 무게 있는 회전(v5.25): 예전엔 초당 약 570도로 바로 최고 속도→바로 정지(뒤돌기 0.3초, 흍 도는 느낌).
  //    돌기 시작은 서서히 빨라지고 목표 근처에서 서서히 멈춘다. 최고 속도: 가벼운 기체 6.5, 무거운 기체 4.5, 쏘거나 휘두를 때 9 (라디안/초) ──
  var TURN = { light: 3.7, heavy: 2.8, act: 5, acc: 18, k: 7 };   // 예전 회전은 초당 3.2(약 183도)로 일정: 속도는 비슷하게, 출발·정지에 관성만 더한다
  window.__turnTune = TURN;
  function turn(e, m, u, dt) {
    if (window.__turnOff || !e.root || e.byaw == null || u.dead || u.fly) { e.__yw = null; return; }
    var gt = (typeof G !== 'undefined' && G && G.t != null) ? G.t : null; if (gt != null && e.__ywT === gt) { if (e.__yw != null) { e.byaw = e.__yw; e.root.rotation.y = -e.__yw; } return; }
    if (gt != null && e.__ywT != null && gt > e.__ywT && gt - e.__ywT < .25) dt = gt - e.__ywT; e.__ywT = gt;
    var ANG = function (a, b) { var d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
    var aim = u.aa != null ? u.aa : (u.a || 0), nowS = performance.now() / 1000;
    var acting = (nowS - (e.shotAt || 0) < .7) || u.slashT > 0 || u.barT > 0 || u.palmT > 0 || u.melT > 0;
    var sp = e.__spd != null ? e.__spd : 0, mvA = (e.__ln && (Math.abs(e.__ln.vx) + Math.abs(e.__ln.vz) > 1)) ? Math.atan2(e.__ln.vz, e.__ln.vx) : aim;
    if (e.__yw == null) { e.__yw = e.byaw; e.__yv = 0; }
    var tgt = acting ? aim : (sp > 25 ? mvA : e.byaw);
    var heavy = false; try { var S = (typeof styleOf === 'function') ? styleOf(u) : null; heavy = !!(S && S.heavy); var L0 = e.eq && e.eq.pl && e.eq.pl.L0; if (L0 && (L0.kind === 'gun2' || L0.kind === 'pole2' || L0.kind === 'sword2')) heavy = true; } catch (er) { }
    var wmax = acting ? TURN.act : (heavy ? TURN.heavy : TURN.light);
    var d = ANG(e.__yw, tgt), want = Math.max(-wmax, Math.min(wmax, d * TURN.k));
    var dv = want - (e.__yv || 0), lim = TURN.acc * dt; e.__yv = (e.__yv || 0) + Math.max(-lim, Math.min(lim, dv));
    e.__yw += e.__yv * dt; if (Math.abs(ANG(e.__yw, tgt)) < .004 && Math.abs(e.__yv) < .05) { e.__yw = tgt; e.__yv = 0; }
    e.byaw = e.__yw; e.root.rotation.y = -e.__yw;
    window.__turnStat = { act: acting, heavy: heavy, w: +(e.__yv || 0).toFixed(2), d: +d.toFixed(2), dt: +dt.toFixed(3) };
  }
  // ── 발과 땅 ──
  var tv = null;
  function feet(e, m, u, B, dt) {
    var T = window.THREE; if (!tv) tv = new T.Vector3();
    if (!m.wrap || !m.wrap.parent || !e.root || e.root.parent !== (R3 && R3.scene)) return;
    var y0 = m.wrap.position.y; if (e.__fAp && Math.abs(y0 - (e.__fY || 0)) < 1e-6) { y0 -= e.__fAp; }   // 다른 코드가 이번 프레임 높이를 새로 정했으면 내 보정은 이미 사라진 것
    m.wrap.position.y = y0; e.__fAp = 0;
    // v5.30 착지 충격: 60 넘게 내려오다(초당 120 이상) 멈추면 착지 → 발밑 흙먼지, 내 기체면 화면 흔들림, 몸이 앞으로 한 번 눌렸다 일어난다
    if (dt > 0 && !u.dead) { var ry = e.root.position.y, vy = (e.__ry == null) ? 0 : (ry - e.__ry) / dt; e.__ry = ry;
      if (vy < -120) { e.__fall = (e.__fall || 0) + (-vy * dt); e.__fallT = .25; }
      else { e.__fallT = (e.__fallT || 0) - dt; var lfH = u.lift > 0 ? Math.sin(Math.PI * Math.max(0, Math.min(1, 1 - u.lift / 1.6))) * 170 : 0, gb = ((typeof unitH === 'function') ? unitH(u) : ry) - lfH, nearG = (ry - gb) < 15 && !(u.lift > .05) && !u.fly;
        if ((e.__fall || 0) > 60 && vy > -30 && nearG && !window.__landOff) { var hH = Math.min(1, e.__fall / 260 + .3), gyL = (typeof unitH === 'function') ? Math.min(ry, unitH(u)) : ry; try { landFx(e, u, gyL, (e.wg && e.wg.H) || 90, hH); } catch (er) { } if (e.__ln) { var fyl = e.byaw || 0; e.__ln.wx += Math.cos(fyl) * .12 * hH * 8.4; e.__ln.wz += Math.sin(fyl) * .12 * hH * 8.4; } e.__landN = (e.__landN || 0) + 1; e.__fall = 0; } if (e.__fallT < 0) e.__fall = 0; } }
    if (u.fly || u.dead || u.layer !== 0 || (u.kJump > 0) || u.boardT > 0 || u.exitT > 0 || u.kupD || u.lift > 0) return;
    var fb = [B.LeftFoot, B.RightFoot, B.LeftToeBase, B.RightToeBase].filter(Boolean); if (!fb.length) return;
    e.root.updateMatrixWorld(true);
    var fy = 1e9; for (var i = 0; i < fb.length; i++) { fb[i].getWorldPosition(tv); if (tv.y < fy) fy = tv.y; }
    // 발 뼈와 발바닥 사이 거리: 기체마다 한 번 실제 정점으로 잰다
    if (e.__sole == null) {
      var sk = null; m.obj.traverse(function (o) { if (!sk && o.isSkinnedMesh) sk = o; });
      if (!sk) return; var pos = sk.geometry.attributes.position, v = new T.Vector3(), mn = 1e9, st = Math.max(1, (pos.count / 600) | 0);
      for (var j = 0; j < pos.count; j += st) { v.fromBufferAttribute(pos, j); (sk.applyBoneTransform || sk.boneTransform).call(sk, j, v); v.applyMatrix4(sk.matrixWorld); if (v.y < mn) mn = v.y; }
      e.__sole = Math.min(0, mn - fy); if (!(e.__sole > -40)) e.__sole = 0;
      /* v5.18 (휘두를 때 발끝·정강이가 꺾이면 발뼈 기준 짐작이 틀려 최대 15만큼 잠겼다): 정강이·발·발가락 뼈에 붙은 실제 표면 점 약 160개를 골라 두고 매 프레임 직접 잰다 */
      try { var si = sk.geometry.attributes.skinIndex, sw = sk.geometry.attributes.skinWeight, bs = sk.skeleton.bones, low = {}, cand = [];
        for (var b = 0; b < bs.length; b++) if (/(Left|Right)(Leg|Foot|ToeBase|Toe_End|Toe)$/.test(bs[b].name.replace(/^mixamorig:?/, ''))) low[b] = 1;
        for (var q = 0; q < pos.count; q++) { var bi = 0, bw = -1; for (var c = 0; c < 4; c++) { var w = sw.getComponent(q, c); if (w > bw) { bw = w; bi = si.getComponent(q, c); } } if (low[bi]) cand.push(q); }
        var stp = Math.max(1, Math.floor(cand.length / 160)), pick = []; for (var r = 0; r < cand.length; r += stp) pick.push(cand[r]);
        e.__lowV = pick.length >= 8 ? { sk: sk, idx: pick } : null; } catch (er) { e.__lowV = null; }
    }
    // 바닥 = 게임이 아는 실제 바닥 높이(발판·지형 포함). 기체 기준점은 ±4만큼 출렁이고 비행·도약 때는 높이 뜨므로 쓰지 않는다
    var ground = (typeof unitH === 'function') ? unitH(u) : e.root.position.y;
    if (!(ground > -1e4) || e.root.position.y > ground + 12) { e.__fS = 0; return; }   // 공중(비행 전환·도약·잠깐 뜨기): 고치지 않는다
    var sole = fy + e.__sole, H = (e.wg && e.wg.H) || 90;
    if (e.__lowV) { var LV = e.__lowV, ps2 = LV.sk.geometry.attributes.position, vv = tv.clone(), mn2 = 1e9; for (var li = 0; li < LV.idx.length; li++) { vv.fromBufferAttribute(ps2, LV.idx[li]); (LV.sk.applyBoneTransform || LV.sk.boneTransform).call(LV.sk, LV.idx[li], vv); vv.applyMatrix4(LV.sk.matrixWorld); if (vv.y < mn2) mn2 = vv.y; } if (mn2 < 1e8) sole = mn2; }
    // 무릎: 휘두르기·돌진 중 무릎이 발보다 낮아지면 무릎 보호대가 바닥을 뚫지 않게 무릎 아래쪽(키의 6%)도 바닥 위에 둔다
    [B.LeftLeg, B.RightLeg].forEach(function (kb) { if (!kb) return; kb.getWorldPosition(tv); var kn = tv.y - H * .06; if (kn < sole) sole = kn; });
    // 상태: 빠르게 오래 움직이면 '순항'(조금 떠서 간다), 근접 전투·기술·정지면 '디딤'(두 발로 바닥을 밟는다)
    var sp = e.__spd != null ? e.__spd : Math.hypot(u.vx || 0, u.vy || 0), melee = u.melT > 0 || u.slashT > 0 || !!u.lunge || !!u.melSw || !!u.melSw2 || u.castT > 0;   // u.vx 는 멈춰 있어도 값이 남아 실제 이동 속도(부스트 자세에서 잰 값)를 쓴다
    e.__cruT = (sp > 90 && !melee) ? Math.min(2, (e.__cruT || 0) + dt) : Math.max(0, (e.__cruT || 0) - dt * 3);
    var cruise = e.__cruT > .6;
    var tgt = cruise ? ground + H * .05 : ground + .3;
    var d = tgt - sole;
    if (cruise && d < 0) d = 0;                 // 순항 중에는 위로만 고친다(원래 떠 있는 높이는 둔다)
    e.__fS = (e.__fS == null ? d : e.__fS + (d - e.__fS) * Math.min(1, dt * 12));
    var dd = e.__fS; if (sole + dd < ground) dd = ground - sole;   // 어떤 경우에도 바닥 아래로는 안 간다
    var ps = new T.Vector3(); m.wrap.parent.getWorldScale(ps); var add = dd / (Math.abs(ps.y) || 1);
    if (Math.abs(add) > 1e-4) { m.wrap.position.y += add; e.__fAp = add; } e.__fY = m.wrap.position.y;
    window.__holdFeet = window.__holdFeet || {}; window.__holdFeet[u.id] = { g: Math.round(ground), sole: Math.round(sole), dd: +dd.toFixed(1), cruise: cruise };
  }
  function install() {
    if (window.__holdHk) return true;
    if (typeof mdlAnimate !== 'function' || typeof motBones !== 'function' || !window.THREE) return false;
    window.__holdHk = 1;
    var ma = mdlAnimate;
    mdlAnimate = function (e, m, u, dt, now) {
      ma(e, m, u, dt, now);
      if (!u || !m || !m.obj || u.cls !== 'arkframe') return;
      var B; try { B = motBones(m); } catch (er) { return; } if (!B) return;
      try { ovPass(e, m, u, dt || 1 / 60); } catch (er) { ERR('ov ' + (er && er.stack || er)); }
      try { turn(e, m, u, dt || 1 / 60); if (e.root) e.root.updateMatrixWorld(true); } catch (er) { ERR('turn ' + (er && er.stack || er)); }
      try { if (G && G.local && u === G.local.unit) holdLocal(e, m, u, B, dt); else holdOther(e, m, u, B); } catch (er) { ERR('hold ' + (er && er.stack || er)); }
      try { lean(e, m, u, dt || 1 / 60); } catch (er) { ERR('lean ' + (er && er.stack || er)); }
      try { if (!window.__holdFeetOff) feet(e, m, u, B, dt || 1 / 60); } catch (er) { ERR('feet ' + (er && er.stack || er)); }
    };
    window.mdlAnimate = mdlAnimate;
    window.__hold = { ARMS: ARMS, handFrame: handFrame, norm: norm, landFx: landFx };
    /* v5.21: 기계 무게감 동작 층(ascend_mechmotion.js)은 모든 기체를 그린 뒤 발을 디딜 때마다 허리를 내린다. 그 뒤에 발바닥이 바닥 아래로 가지 않게
       syncUnits 맨 바깥에서 한 번 더 막는다(부드럽게 하기는 빼고 '바닥 아래 금지'만). 그 층이 먼저 감싼 뒤(또는 20초 뒤) 한 번만 감싼다. */
    var t0p = performance.now(), postT = setInterval(function () {
      try {
        if (window.__holdPostHk) { clearInterval(postT); return; }
        if (typeof R3 === 'undefined' || !R3 || typeof R3.syncUnits !== 'function') return;
        if (!window.__hkMechMotion && performance.now() - t0p < 20000) return;
        window.__holdPostHk = 1; clearInterval(postT);
        var su = R3.syncUnits;
        R3.syncUnits = function () {
          var r = su.apply(this, arguments);
          try { if (!window.__holdFeetOff && G && G.units) for (var i = 0; i < G.units.length; i++) { var u = G.units[i]; if (!u || u.cls !== 'arkframe' || u.dead) continue; var e = R3.units.get(u.id); if (!e || !e.mdl || !e.mdl.obj || !e.root || e.root.parent !== R3.scene) continue; var B = motBones(e.mdl); if (B) feet(e, e.mdl, u, B, 0); } } catch (er) { ERR('post ' + (er && er.message || er)); }
          return r;
        };
      } catch (er) { ERR('posthk ' + er); }
    }, 500);
    return true;
  }
  if (!install()) { var n = 0, iv = setInterval(function () { if (install() || ++n > 120) clearInterval(iv); }, 250); }
})();
