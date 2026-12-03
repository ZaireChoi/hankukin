/* ASCEND v4.25 — 기계 무게감 동작 층 (진영전 · 온라인 대전 · 필드 사냥 · 분대 던전 등 ASCEND 엔진 전투)
   참고: AI 단편영화 〈기체 MACHINE〉·〈마인 MINE〉(ROUNDY FILM)의 기체 움직임. 라스트 스탠드 lib/mechmotion.js 와 같은 동작을 ASCEND 엔진에 맞춘 판.
     · 발을 디딜 때마다 허리가 푹 꺼졌다 올라오고, 디딘 발 쪽으로 몸이 실린다
     · 출발하면 상체가 앞으로 쏠리고, 멈추면 앞으로 숙였다가 뒤로 한 번 출렁인 뒤 선다(유압 완충)
     · 사격 반동이 몸통 전체를 밀고, 오래 쏘면 무릎을 굽혀 버틴다
     · 맞으면 맞은 만큼 휘청이고, 아주 큰 타격엔 주저앉았다 반쯤 일어나 멈칫한 뒤 마저 선다(증기)
     · 비행 뒤 착지는 낮게 버텼다가 두 번에 나눠 일어선다
     · 서 있을 때 머리 센서가 탁, 탁 끊어 살피고, 유압이 단계적으로 숨 쉬듯 오르내린다
     · 크게 상하면 한쪽으로 기울고 머리 센서가 가끔 튄다
   지킨 것(사용자 2026-11-24 "팔이 이유 없이 휘둘린다, 기괴하다"): 팔은 건드리지 않는다. 상체 비틀기도 하지 않는다. 몸통은 단단하게 한 덩어리로, 허리 관절 하나에서만 작게 꺾는다(앞뒤 최대 약 7°, 좌우 약 4.5°, 무릎 최대 .45).
   대상: 인간형 기동전사(arkframe, 떠서 다니는 날개형은 몸통·머리 반응만) — 내 기체, 아군, 적 기체, 온라인 상대. 화면 가까운 순서로 최대 10기만(렉 방지).
   비행 중, 탑승·하차 연출 중, 변신 중에는 아무것도 하지 않는다. 근접 기술 동작 중에는 약하게만 덧입힌다.
   매 프레임 지난번에 덧입힌 만큼 먼저 되돌리고 다시 덧입히므로 쌓이지 않는다.
   연결: R3.syncUnits 뒤에 붙는다(ascend_posture.js 와 같은 자리, 그 뒤에 실행). Wraps once: window.__hkMechMotion.
   디버그: __mm.stat / __mm.off() / __mm.enable() / __mm.K(세기, 1 = 기본) */
(function () {
  'use strict';
  if (window.__mm) return;
  var M = { on: true, stat: { frames: 0, units: 0, steps: 0, hits: 0, lands: 0, shots: 0, downs: 0, err: 0 }, err: null, MAXN: 10 };
  var K = M.K = { step: 1, lurch: 1, recoil: 1, hit: 1, land: 1, idle: 1, head: 1 };
  var T = null, _q, _qa, _qb, _v1, _v2, _v3, UP;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var fin = function (x) { return typeof x === 'number' && isFinite(x); };
  var wrapA = function (a) { return Math.atan2(Math.sin(a), Math.cos(a)); };
  var gG = function () { try { return typeof G !== 'undefined' ? G : null; } catch (e) { return null; } };

  // ── 기계 완충 스프링(빠르게 따라가고 한 번 넘쳤다 선다)
  var mk = function (k, z) { return { x: 0, v: 0, t: 0, k: k, c: 2 * z * Math.sqrt(k) }; };
  var newSt = function () {
    return { SP: { pitch: mk(170, .42), roll: mk(150, .40), crouch: mk(210, .38), hyaw: mk(420, .30), hpitch: mk(380, .32) },
      px: NaN, py: NaN, yaw: NaN, hp: NaN, shotAt: 0, fly: false, fwd: 0, acc: 0, yawR: 0, spd: 0, fireT: 0,
      feet: { L: { y: NaN, d: 0, lo: NaN, hi: NaN, t: 0 }, R: { y: NaN, d: 0, lo: NaN, hi: NaN, t: 0 } }, nStep: 0,
      scanT: rnd(.5, 2), breatheT: rnd(1, 2), breathe: 0, shiftT: rnd(3, 6), shift: 0, glitchT: 3, seq: [], seqT: 0, saved: [] };
  };
  var stepSp = function (o, dt) {
    var n = dt > .02 ? Math.ceil(dt / .02) : 1, h = dt / n;
    for (var i = 0; i < n; i++) { o.v += (-o.k * (o.x - o.t) - o.c * o.v) * h; o.x += o.v * h; }
    if (!fin(o.x) || !fin(o.v) || Math.abs(o.x) > 3) { o.x = 0; o.v = 0; }
  };
  var kick = function (o, dv) { o.v += dv; };
  var holdSeq = function (S, list) { S.seq = list.slice(); S.seqT = S.seq.length ? S.seq[0][1] : 0; };

  // ── 덧입힌 것 되돌리기(그 사이 다른 코드가 다시 쓰지 않았을 때만)
  var undo = function (S) {
    var sv = S.saved; for (var i = 0; i < sv.length; i++) { var s = sv[i], cur = s.kind === 'q' ? s.b.quaternion : s.b.position; if (cur.equals(s.after)) cur.copy(s.before); }
    sv.length = 0;
  };
  var CUR = null;   // 지금 다루는 기체의 상태
  var mark = function (b, kind) { var sv = CUR.saved; for (var i = 0; i < sv.length; i++) if (sv[i].b === b && sv[i].kind === kind) return; var c = kind === 'q' ? b.quaternion : b.position; sv.push({ b: b, kind: kind, before: c.clone(), after: c.clone() }); };
  var seal = function (S) { var sv = S.saved; for (var i = 0; i < sv.length; i++) { var s = sv[i]; s.after.copy(s.kind === 'q' ? s.b.quaternion : s.b.position); } };
  // 뼈를 세상 기준 축으로 돌린다(모델마다 뼈 축이 달라도 똑같이 보이게)
  var rotWorld = function (b, axis, ang) {
    if (!b || !b.parent || !fin(ang) || Math.abs(ang) < 1e-5) return; mark(b, 'q');
    b.parent.getWorldQuaternion(_qa); b.getWorldQuaternion(_qb); _q.setFromAxisAngle(axis, ang);
    b.quaternion.copy(_qa.invert().multiply(_q.multiply(_qb)));
  };
  var tilt = function (b, d, ang) { if (!b) return; _v3.crossVectors(UP, d); if (_v3.lengthSq() < 1e-8) return; _v3.normalize(); rotWorld(b, _v3, ang); };
  // 무릎 굽혀 앉기: 허벅지 앞으로, 정강이 뒤로, 발은 평평하게, 허리는 줄어든 만큼 내린다(발은 땅에 그대로)
  var crouch = function (B, f, aL, aR, noDrop) {
    var hips = B.Hips; if (!hips || !hips.parent) return; var legs = [['Left', aL], ['Right', aR]], drop = 0, n = 0, nf = _v2.copy(f).negate().clone();
    for (var i = 0; i < 2; i++) {
      var s = legs[i][0], ak = clamp(legs[i][1], 0, .7); if (ak < .003) continue;
      var up = B[s + 'UpLeg'], lg = B[s + 'Leg'], ft = B[s + 'Foot']; if (!up || !lg || !ft) continue;
      up.getWorldPosition(_v1); lg.getWorldPosition(_v2); var l1 = _v1.distanceTo(_v2); ft.getWorldPosition(_v1); var l2 = _v2.distanceTo(_v1);
      tilt(up, nf, ak); tilt(lg, f, 2 * ak); tilt(ft, nf, ak); drop += (l1 + l2) * (1 - Math.cos(ak)); n++;
    }
    if (!n || noDrop) return; drop /= n; mark(hips, 'p');
    hips.getWorldPosition(_v1); _v1.y -= drop; hips.parent.worldToLocal(_v1); hips.position.copy(_v1);
  };
  // 뼈 이름 찾기(앞에 붙은 접두어가 있어도)
  var bonesOf = function (m) {
    if (m._mmB !== undefined) return m._mmB; var all = {}, root = m.obj || m.wrap; if (!root) return (m._mmB = null);
    try { root.traverse(function (o) { if (o.isBone) all[o.name] = o; }); } catch (e) {}
    var names = Object.keys(all), get = function (n) { if (all[n]) return all[n]; var lo = n.toLowerCase(); for (var i = 0; i < names.length; i++) if (names[i].toLowerCase().endsWith(lo)) return all[names[i]]; return null; };
    var B = {}; ['Hips', 'Spine', 'Spine01', 'Spine1', 'Spine02', 'Spine2', 'neck', 'Neck', 'Head', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'].forEach(function (n) { var b = get(n); if (b) B[n] = b; });
    if (!B.Hips || !B.Spine || !B.LeftUpLeg || !B.RightUpLeg || !B.LeftFoot || !B.RightFoot) B = null;
    return (m._mmB = B);
  };
  // 효과(내 기체만): 2D 입자와 소리
  var steam = function (x, y, h, n) { try { for (var i = 0; i < n; i++) { var q = Math.random() * 6.28; part(x + Math.cos(q) * 6, y + Math.sin(q) * 6, Math.cos(q) * 25, Math.sin(q) * 25, rnd(.5, .9), '#e8ecef', rnd(5, 8), h); } } catch (e) {} };
  var hiss = function (d, v) { try { SFX2.noise(d, v, 4200); } catch (e) {} };
  var thud = function () { try { SFX2.tone(68, .28, 'sine', .08, 32); } catch (e) {} };

  // ── 기체 하나
  var one = function (e, m, u, dt, isMe) {
    var B = bonesOf(m); if (!B) return; var S = e._mm || (e._mm = newSt()); CUR = S; undo(S);
    var A = (m.mx && m.mx.acts) || {};
    var hov = !!(A.hover && m.mx.cur === A.hover) || !!(A.glide && m.mx.cur === A.glide);   // 떠서 다니는 기체(날개형): 발 디딤·무릎은 빼고 몸통·머리 반응만
    if (u.dead || u.fly || u.boardT > 0 || u.exitT > 0 || (u.tf && u.tf.mode)) { if (u.fly) S.fly = true; S.px = NaN; return; }
    M.stat.units++;
    var hips = B.Hips, spine = B.Spine, sp1 = B.Spine01 || B.Spine1, head = B.Head || B.neck || B.Neck, SP = S.SP;
    var yaw = fin(e.byaw) ? e.byaw : (fin(u.a) ? u.a : 0), f = new T.Vector3(Math.cos(yaw), 0, Math.sin(yaw)), R = new T.Vector3(-Math.sin(yaw), 0, Math.cos(yaw));
    // 속도(위치 변화로 직접 계산: 온라인 상대도 똑같이)
    var vx = 0, vy = 0; if (fin(S.px)) { vx = (u.x - S.px) / dt; vy = (u.y - S.py) / dt; if (Math.hypot(vx, vy) > 2500) vx = vy = 0; } S.px = u.x; S.py = u.y;
    var spd = Math.hypot(vx, vy), fwd = vx * f.x + vy * f.z, acc = (fwd - S.fwd) / dt;
    S.fwd += (fwd - S.fwd) * Math.min(1, dt * 10); S.acc += (acc - S.acc) * Math.min(1, dt * 8);
    var yr = fin(S.yaw) ? wrapA(yaw - S.yaw) / dt : 0; S.yaw = yaw; S.yawR += (clamp(yr, -12, 12) - S.yawR) * Math.min(1, dt * 10);
    S.spd += (spd - S.spd) * Math.min(1, dt * 8);
    var moving = S.spd > 30, nowS = performance.now() / 1000, firing = nowS - (e.shotAt || 0) < .45 || u.palmT > 0;
    var melee = u.slashT > 0 || !!u.chg || u.skillT > 0 || u.reactT > .6, mk2 = melee ? .35 : 1;
    S.fireT = firing && !moving ? S.fireT + dt : Math.max(0, S.fireT - dt * 3);
    var low = u.mhp ? u.hp / u.mhp < .35 : false, g = gG();

    // 착지(비행 끝)
    if (S.fly && !u.fly) { kick(SP.crouch, 7 * K.land); kick(SP.pitch, 2.2 * K.land); holdSeq(S, [[.4 * K.land, .28], [.2 * K.land, .16]]); M.stat.lands++; }
    S.fly = false;
    // 피격
    if (fin(S.hp) && fin(u.hp) && u.mhp && u.hp < S.hp - .5) {
      var sev = clamp((S.hp - u.hp) / u.mhp * 8, .15, 1.2) * K.hit, side = Math.random() < .5 ? -1 : 1;
      kick(SP.pitch, -3.2 * sev); kick(SP.roll, 2.8 * sev * side); kick(SP.hyaw, 4.5 * sev * side); kick(SP.hpitch, -2.6 * sev);
      if (sev > .9 && !melee) { kick(SP.pitch, -4 * sev); holdSeq(S, [[.5, .42], [.27, .24]]); M.stat.downs++; if (isMe) { steam(u.x - f.x * 20, u.y - f.z * 20, 60, 5); hiss(.3, .04); } }
      else if (sev > .55) kick(SP.crouch, 3.8 * sev);
      M.stat.hits++;
    }
    S.hp = u.hp;
    // 사격 반동(새 발사마다)
    if ((e.shotAt || 0) > S.shotAt + .03) { var rk = K.recoil * (isMe ? 1 : .7); kick(SP.pitch, -1.3 * rk); kick(SP.roll, rnd(-.4, .4) * rk); kick(SP.hpitch, -1.1 * rk); kick(SP.crouch, .3 * rk); M.stat.shots++; }
    S.shotAt = e.shotAt || 0;
    // 발 디딤
    if (moving && !u.chg && !hov) {
      var sides = ['Left', 'Right'], gy = e.root ? e.root.position.y : 0;
      for (var si = 0; si < 2; si++) {
        var ft = B[sides[si] + 'Foot'], F = S.feet[si ? 'R' : 'L']; ft.getWorldPosition(_v1); var y = _v1.y - gy;
        if (!fin(F.lo)) F.lo = F.hi = y; F.lo = Math.min(y, F.lo + dt * 6); F.hi = Math.max(y, F.hi - dt * 6);
        var d = fin(F.y) ? (y - F.y) / dt : 0, rng = Math.max(.5, F.hi - F.lo);
        if (F.d < -rng * 2 && d > -rng * .6 && y < F.lo + rng * .4 && F.t <= 0) {
          F.t = .2; S.nStep++; M.stat.steps++; var hv = clamp(S.spd / 180, .5, 1.25) * K.step;
          kick(SP.crouch, 1.5 * hv); kick(SP.pitch, .5 * hv); hips.getWorldPosition(_v2);
          var lat = (_v1.x - _v2.x) * R.x + (_v1.z - _v2.z) * R.z; kick(SP.roll, (lat >= 0 ? 1 : -1) * 1 * hv); kick(SP.hpitch, .8 * hv);
          if (isMe && S.nStep % 4 === 0) { steam(u.x - f.x * 10, u.y - f.z * 10, 25, 2); hiss(.1, .018); }
        }
        F.d = d; F.y = y; F.t -= dt;
      }
    } else { S.feet.L.y = S.feet.R.y = NaN; }

    // 목표 자세
    var lurch = clamp(S.acc / 2400, -.16, .16) * K.lurch;
    SP.pitch.t = (u.chg ? .12 : 0) + (moving ? .04 + clamp(S.spd / 5000, 0, .04) : 0) + lurch * (lurch < 0 ? -.45 : .8) + (S.fireT > .25 ? .03 : 0) + (low ? .05 : 0);
    if (!firing && !moving) { S.shiftT -= dt; if (S.shiftT <= 0) { S.shiftT = rnd(4, 8); S.shift = S.shift > 0 ? -.02 : .02; } } else S.shift = 0;
    SP.roll.t = clamp(-S.yawR * S.spd / 8000, -.1, .1) + S.shift * K.idle + (low ? .06 : 0);
    S.breatheT -= dt; if (S.breatheT <= 0) { S.breatheT = rnd(1.4, 2.4); S.breathe = S.breathe > 0 ? 0 : .04; if (isMe && S.breathe === 0 && !moving && Math.random() < .4) steam(u.x - f.x * 12, u.y - f.z * 12, 70, 2); }
    SP.crouch.t = (S.fireT > .25 ? .1 : 0) + (!moving && !firing ? S.breathe * K.idle : 0) + (low ? .07 : 0) + (moving ? .035 : 0);
    if (S.seq.length) { SP.crouch.t = Math.max(SP.crouch.t, S.seq[0][0]); S.seqT -= dt; if (S.seqT <= 0) { S.seq.shift(); if (S.seq.length) S.seqT = S.seq[0][1]; else if (isMe) { steam(u.x - f.x * 12, u.y - f.z * 12, 60, 3); hiss(.16, .025); } } }
    var aiming = firing || !!u.tgt || u.fireT > 0;
    if (u.palmT > 0) { seal(S); return; }   // 손바닥 레이저 자세 중에는 덧입히지 않는다
    if (!aiming && !moving && !melee) { S.scanT -= dt; if (S.scanT <= 0) { S.scanT = rnd(1.1, 2.8); SP.hyaw.t = Math.random() < .3 ? 0 : rnd(-.5, .5) * K.head; SP.hpitch.t = rnd(-.07, .1); } }
    else if (!aiming && !melee) { SP.hyaw.t = clamp(S.yawR * .05, -.25, .25); SP.hpitch.t = .03; S.scanT = .6; }
    else { SP.hyaw.t = 0; SP.hpitch.t = 0; }
    if (low) { S.glitchT -= dt; if (S.glitchT <= 0) { S.glitchT = rnd(1.5, 4); kick(SP.hyaw, rnd(-5, 5)); kick(SP.hpitch, rnd(-2.5, 2.5)); } }
    for (var k in SP) stepSp(SP[k], dt);

    // 적용
    var pit = clamp(SP.pitch.x, -.12, .12) * mk2, rol = clamp(SP.roll.x, -.08, .08) * mk2, cr = clamp(SP.crouch.x, -.04, .45);
    if (melee) cr *= S.seq.length ? 1 : .35;
    if (hov) cr = 0;
    if (cr > .003) { var lim = low ? .05 : 0; crouch(B, f, cr + lim, Math.max(0, cr - lim)); }
    _v2.copy(R).multiplyScalar(rol >= 0 ? 1 : -1); var aR = _v2.clone();
    /* 몸통은 한 덩어리로: 허리 관절 하나에서만 꺾는다(척추를 나눠 휘면 사람처럼 보인다) */
    tilt(spine, f, pit); tilt(spine, aR, Math.abs(rol));
    if (head && !melee) { var hy = clamp(SP.hyaw.x, -.7, .7), hp = clamp(SP.hpitch.x, -.25, .25) - pit * .5; if (Math.abs(hy) > .002) rotWorld(head, UP, hy); if (Math.abs(hp) > .002) tilt(head, f, hp); }
    seal(S);
  };

  // ── 매 프레임: 화면 가까운 기체부터 최대 MAXN기
  var list = [], prev = [], T0 = performance.now();
  var run = function (dt) {
    var g = gG(); if (!M.on || !g || !g.units || typeof R3 === 'undefined' || !R3.units) return;
    if (R3.fno != null) { if (R3.fno === lastFno) return; lastFno = R3.fno; }   // 한 프레임에 한 번만
    T = T || window.THREE; if (!T) return; if (!_q) { _q = new T.Quaternion(); _qa = new T.Quaternion(); _qb = new T.Quaternion(); _v1 = new T.Vector3(); _v2 = new T.Vector3(); _v3 = new T.Vector3(); UP = new T.Vector3(0, 1, 0); }
    dt = clamp(fin(dt) ? dt : 1 / 60, .001, .05); M.stat.frames++;
    var me = g.local && g.local.unit, cx = R3.camT ? R3.camT.x : (me ? me.x : 0), cz = R3.camT ? R3.camT.z : (me ? me.y : 0);
    list.length = 0;
    for (var i = 0; i < g.units.length; i++) { var u = g.units[i]; if (!u || u.cls !== 'arkframe') continue; var e = R3.units.get(u.id); if (!e || !e.mdl) continue; list.push({ u: u, e: e, d: (u === me ? -1 : (u.x - cx) * (u.x - cx) + (u.y - cz) * (u.y - cz)) }); }
    list.sort(function (a, b) { return a.d - b.d; });
    var used = [];
    for (var j = 0; j < list.length && j < M.MAXN; j++) {
      var it = list[j]; try { one(it.e, it.e.mdl, it.u, dt, it.u === me); used.push(it.e); } catch (er) { M.err = String(er && er.message || er).slice(0, 200); M.stat.err++; if (M.stat.err > 40) M.on = false; try { if (it.e._mm) undo(it.e._mm); } catch (e2) {} }
    }
    // 이번에 빠진 기체는 덧입힌 것만 걷어 둔다
    for (var p = 0; p < prev.length; p++) if (used.indexOf(prev[p]) < 0 && prev[p]._mm) { try { undo(prev[p]._mm); } catch (e3) {} prev[p]._mm.px = NaN; }
    prev = used;
  };
  M.run = run;
  M.off = function () { M.on = false; for (var p = 0; p < prev.length; p++) if (prev[p]._mm) try { undo(prev[p]._mm); } catch (e) {} };
  M.enable = function () { M.on = true; };
  window.__mm = M;
  var hooked = false, lastFno = -1;
  var hook = function () {
    if (hooked || typeof R3 === 'undefined' || !R3 || typeof R3.syncUnits !== 'function') return;
    if (!window.__hkPosture2 && (performance.now() - T0) < 15000) return;   // 자세 층(ascend_posture.js)이 먼저 감싸기를 기다린다
    hooked = true; window.__hkMechMotion = 1;   /* v5.21: 이 줄이 위 주석 안에 들어가 있어 0.7초마다 syncUnits를 한 겹씩 더 감쌌다(10분이면 약 850겹). 한 번만 감싼다 */
    var su = R3.syncUnits;
    R3.syncUnits = function (dt) { var r = su.apply(this, arguments); try { run(typeof dt === 'number' ? dt : 1 / 60); } catch (er) { M.err = String(er).slice(0, 200); } return r; };
  };
  /* ascend_posture.js가 먼저 감싼 뒤에 감싸야 그 뒤에 실행된다 */
  setTimeout(function () { var t = setInterval(function () { try { hook(); if (hooked) clearInterval(t); } catch (e) {} }, 700); }, 1500);
})();
