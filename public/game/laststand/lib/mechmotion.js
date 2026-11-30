/* ASCEND 라스트 스탠드 — 기계 무게감 동작 층 mechmotion.js v1.0 (2026-11-30)
   참고: AI 단편영화 〈기체 MACHINE〉·〈마인 MINE〉(ROUNDY FILM)의 기체 움직임
     · 무거운 두 발 기체가 땅을 디딜 때마다 허리가 푹 꺼졌다 올라오고, 디딘 발 쪽으로 몸통이 실린다
     · 출발할 때는 상체가 앞으로 쏠리고, 멈출 때는 앞으로 쏠렸다가 뒤로 한 번 출렁인 뒤 선다(유압 완충)
     · 사격 반동이 팔뿐 아니라 몸통 전체를 뒤로 밀고, 오래 쏘면 무릎을 굽혀 버틴다
     · 맞으면 맞은 만큼 휘청이고, 큰 타격에는 무릎이 꺾였다 일어선다
     · 점프·비행 뒤 착지는 깊게 주저앉았다 일어서며 먼지와 증기가 터진다
     · 서 있을 때는 머리 센서가 '탁, 탁' 끊어지듯 주변을 살피고, 유압이 단계적으로 숨 쉬듯 오르내린다
     · 몸이 많이 상하면 한쪽으로 기울고, 머리 센서가 가끔 튄다
     · (마인) 방패 기체는 맞으면 방패 쪽으로 숙여 버티고, 아주 큰 타격엔 주저앉았다 반쯤 일어나 멈칫한 뒤 마저 선다
     · (마인) 점프하면 공중에서 다리를 접고, 착지하면 낮게 버텼다가 두 번에 나눠 일어선다
   원칙(사용자): 사람처럼 부드럽게 말고 기계답게. 그래서 모든 움직임은 '빠르게 튀고 한 번 넘쳤다 멈추는' 스프링으로 만든다.
   연결: game.js가 매 프레임 placeArms 뒤에 window.LS.onPose(fn)로 등록한 fn({ P, bones, dt, state, moving, firing, hurt, shield, fx, G })를 부른다.
         shield(선택) = 방패 든 기체인지(CURM.off === 'shield').
         fx(선택) = { burst, flare, ring, tone, noise, gate }. 없으면 몸 동작만 한다.
   기존 동작(roboBody 걸음 쿵쿵·먼지·추진기, 사격 자세, 근접 자세)은 그대로 두고 그 위에 '덧입힌다'. 매 프레임 지난번 덧입힌 만큼 먼저 되돌리므로 쌓이지 않는다.
   디버그: MechMotion.off() / .enable() / .stat / .K(세기 조절) */
(function () {
  'use strict';
  if (window.MechMotion) return;
  var M = { on: true, ver: 1, stat: { frames: 0, steps: 0, hits: 0, lands: 0, shots: 0, dash: 0, err: 0 }, err: null };
  // 세기 조절(1 = 기본)
  var K = M.K = { step: 1, lurch: 1, recoil: 1, hit: 1, land: 1, idle: 1, head: 1, fx: 1 };
  var Q = null, V = null, _q = null, _qa = null, _qb = null, _v1 = null, _v2 = null, _v3 = null, UP = null;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var wrapA = function (a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  var fin = function (x) { return typeof x === 'number' && isFinite(x); };

  // ── 스프링: 기계 완충기. 빠르게 따라가고 한 번 넘쳤다가 선다
  var mk = function (k, z) { return { x: 0, v: 0, t: 0, k: k, c: 2 * z * Math.sqrt(k) }; };
  var SP = {
    pitch: mk(170, .42),   // 상체 앞뒤(+ 앞으로 숙임)
    roll: mk(150, .40),    // 상체 좌우(+ 오른쪽으로 기울임: 기준축 R)
    twist: mk(120, .55),   // 상체 비틀기(돌 때 상체가 먼저)
    crouch: mk(210, .38),  // 무릎 굽힘 각도(허리 내려앉음)
    hyaw: mk(420, .30),    // 머리 센서 좌우(탁 끊어지는 서보)
    hpitch: mk(380, .32)   // 머리 센서 위아래
  };
  var stepSp = function (o, dt) {
    var n = dt > .02 ? Math.ceil(dt / .02) : 1, h = dt / n;
    for (var i = 0; i < n; i++) { o.v += (-o.k * (o.x - o.t) - o.c * o.v) * h; o.x += o.v * h; }
    if (!fin(o.x) || !fin(o.v) || Math.abs(o.x) > 3) { o.x = 0; o.v = 0; }
  };
  var kick = function (o, dv) { o.v += dv; };

  // ── 상태
  var S = { px: NaN, pz: NaN, yaw: NaN, hp: NaN, rc: 0, fly: false, alt: 0, dash: 0, spd: 0, fwd: 0, acc: 0, yawR: 0,
    feet: { L: { y: NaN, d: 0, lo: NaN, hi: NaN, t: 0 }, R: { y: NaN, d: 0, lo: NaN, hi: NaN, t: 0 } }, nStep: 0,
    idleT: 0, scanT: 1.2, breatheT: 1.5, breathe: 0, shiftT: 4, shift: 0, glitchT: 3, fireT: 0, lastBones: null, seq: [], seqT: 0 };
  // 단계식 일어서기(〈마인〉: 쓰러졌던 기체가 반쯤 일어나 멈칫한 뒤 마저 선다). [무릎각, 시간] 차례로
  var holdSeq = function (list) { S.seq = list.slice(); S.seqT = S.seq.length ? S.seq[0][1] : 0; };
  var saved = [];  // [{ b, kind:'q'|'p', before, after }]

  // 지난 프레임에 덧입힌 것 되돌리기(다른 코드가 그 사이 다시 쓰지 않았을 때만)
  var undo = function () {
    for (var i = 0; i < saved.length; i++) {
      var s = saved[i], cur = s.kind === 'q' ? s.b.quaternion : s.b.position;
      if (cur.equals(s.after)) cur.copy(s.before);
    }
    saved.length = 0;
  };
  var mark = function (b, kind) { for (var i = 0; i < saved.length; i++) if (saved[i].b === b && saved[i].kind === kind) return; var c = kind === 'q' ? b.quaternion : b.position; saved.push({ b: b, kind: kind, before: c.clone(), after: c.clone() }); };
  var seal = function () { for (var i = 0; i < saved.length; i++) { var s = saved[i]; s.after.copy(s.kind === 'q' ? s.b.quaternion : s.b.position); } };

  // 뼈를 '세상 기준 축'으로 돌린다(뼈대마다 자기 축 방향이 달라도 똑같이 보이게)
  var rotWorld = function (b, axis, ang) {
    if (!b || !b.parent || !fin(ang) || Math.abs(ang) < 1e-5) return;
    mark(b, 'q');
    b.parent.getWorldQuaternion(_qa); b.getWorldQuaternion(_qb);
    _q.setFromAxisAngle(axis, ang);
    b.quaternion.copy(_qa.invert().multiply(_q.multiply(_qb)));
    b.updateMatrixWorld(true);
  };
  // 꼭대기가 수평 방향 d 쪽으로 기울도록
  var tilt = function (b, d, ang) { if (!b) return; _v3.crossVectors(UP, d); if (_v3.lengthSq() < 1e-8) return; _v3.normalize(); rotWorld(b, _v3, ang); };
  var bone = function (B) { for (var i = 1; i < arguments.length; i++) if (B[arguments[i]]) return B[arguments[i]]; return null; };

  // 무릎 굽혀 앉기: 허벅지 앞으로 a, 정강이 뒤로, 발은 평평하게, 허리는 줄어든 만큼 내린다(발은 땅에 그대로)
  var crouch = function (B, f, a, aL, aR, noDrop) {
    var hips = B.Hips; if (!hips || !hips.parent) return;
    var legs = [['Left', aL], ['Right', aR]], drop = 0, n = 0;
    for (var i = 0; i < 2; i++) {
      var s = legs[i][0], ak = clamp(legs[i][1], 0, .75); if (ak < .003) continue;
      var up = B[s + 'UpLeg'], lg = B[s + 'Leg'], ft = B[s + 'Foot']; if (!up || !lg || !ft) continue;
      up.getWorldPosition(_v1); lg.getWorldPosition(_v2); var l1 = _v1.distanceTo(_v2); ft.getWorldPosition(_v1); var l2 = _v2.distanceTo(_v1);
      _v1.copy(f).negate(); tilt(up, _v1, ak); tilt(lg, f, 2 * ak); _v1.copy(f).negate(); tilt(ft, _v1, ak);
      drop += (l1 + l2) * (1 - Math.cos(ak)); n++;
    }
    if (!n || noDrop) return; drop /= n;
    mark(hips, 'p');
    hips.getWorldPosition(_v1); _v1.y -= drop; hips.parent.worldToLocal(_v1); hips.position.copy(_v1); hips.updateMatrixWorld(true);
  };

  var fxOf = function (c) { return (c && c.fx) || null; };
  var puff = function (fx, x, y, z, n, col, sp, life, size, up) { try { if (fx && fx.burst) fx.burst(x, y, z, Math.max(1, Math.round(n * K.fx)), col, sp, life, size, up); } catch (e) {} };
  var snd = function (fx, key, ms, f) { try { if (fx && fx.tone && (!fx.gate || fx.gate(key, ms))) f(fx); } catch (e) {} };

  // ── 매 프레임
  var pose = function (c) {
    if (!M.on || !c || !c.P || !c.bones) return;
    if ((c.P.lAimK || 0) > .3) { try { undo(); } catch (e) { } return; }   // 손바닥 레이저 자세 중에는 덧입히지 않는다(팔·몸 방향을 흐트러뜨리지 않게)
    var P = c.P, B = c.bones, G = c.G || null, st = c.state || (G && G.state) || 'play';
    var dt = clamp(fin(c.dt) ? c.dt : 1 / 60, 0, .05); if (dt <= 0) return;
    var hips = B.Hips, spine = bone(B, 'Spine'), sp1 = bone(B, 'Spine01', 'Spine1'), sp2 = bone(B, 'Spine02', 'Spine2'), head = bone(B, 'Head', 'neck', 'Neck');
    if (!spine || !hips) return;
    if (!Q) { Q = hips.quaternion.constructor; V = hips.position.constructor; _q = new Q(); _qa = new Q(); _qb = new Q(); _v1 = new V(); _v2 = new V(); _v3 = new V(); UP = new V(0, 1, 0); }
    if (S.lastBones !== B.Hips) { S.seq = []; S.lastBones = B.Hips; saved.length = 0; S.px = NaN; S.hp = NaN; for (var kk in SP) { SP[kk].x = SP[kk].v = SP[kk].t = 0; } }
    try {
      undo();
      M.stat.frames++;
      var play = st === 'play', lobby = st === 'title';
      if (st === 'thumb' || P.fly || (P.tf && P.tf > 0) || !(play || lobby)) { S.fly = !!P.fly; S.px = NaN; return; }
      var fx = fxOf(c), yaw = fin(P.yaw) ? P.yaw : 0, f = new V(Math.sin(yaw), 0, Math.cos(yaw)), R = new V(Math.cos(yaw), 0, -Math.sin(yaw));
      var gx = P.group && P.group.position ? P.group.position.x : (P.x || 0), gz = P.group && P.group.position ? P.group.position.z : (P.z || 0), gy = P.group && P.group.position ? P.group.position.y : 0;

      // 속도·가속·회전 속도
      var vx = 0, vz = 0;
      if (fin(S.px)) { vx = (P.x - S.px) / dt; vz = (P.z - S.pz) / dt; if (Math.hypot(vx, vz) > 900) vx = vz = 0; }
      S.px = P.x; S.pz = P.z;
      var spd = Math.hypot(vx, vz), fwd = vx * f.x + vz * f.z;
      var acc = (fwd - S.fwd) / dt; S.fwd += (fwd - S.fwd) * Math.min(1, dt * 10); S.acc += (acc - S.acc) * Math.min(1, dt * 8);
      var yr = fin(S.yaw) ? wrapA(yaw - S.yaw) / dt : 0; S.yaw = yaw; S.yawR += (clamp(yr, -12, 12) - S.yawR) * Math.min(1, dt * 10);
      S.spd += (spd - S.spd) * Math.min(1, dt * 8);
      var moving = c.moving != null ? !!c.moving : S.spd > 10, dashing = (P.dashT || 0) > 0;
      var aimK = P.aimK || 0, firing = c.firing != null ? !!c.firing : aimK > .5, melee = !!P.sw;
      S.fireT = firing && !moving ? S.fireT + dt : Math.max(0, S.fireT - dt * 3);
      var hpF = P.maxHp ? clamp(P.hp / P.maxHp, 0, 1) : 1, low = hpF < .35;

      // ── 사건 감지
      // (1) 착지: 비행·점프 끝
      var air = (P.alt || 0) > 3;
      if (play && ((S.fly && !P.fly) || (S.alt > 6 && !air))) {
        var hard = S.fly ? 1 : clamp(S.alt / 30, .4, 1);
        kick(SP.crouch, 7.5 * hard * K.land); kick(SP.pitch, 2.6 * hard * K.land); M.stat.lands++;
        holdSeq([[.42 * hard * K.land, .28], [.2 * hard * K.land, .16]]);   // 〈마인〉: 착지 후 낮게 버텼다가 두 번에 나눠 일어선다
        if (fx) { try { if (fx.ring) fx.ring(gx, gz, 4, 30 * hard, .4, 0xb8a07a); } catch (e) {}
          puff(fx, gx, 1, gz, 16 * hard, 0xb8a07a, 70, .7, 10, .3);
          if (spine) { spine.getWorldPosition(_v1); for (var sd = -1; sd <= 1; sd += 2) puff(fx, _v1.x - f.x * 2.5 + R.x * sd * 2.5, _v1.y, _v1.z - f.z * 2.5 + R.z * sd * 2.5, 5, 0xe6e6e0, 40, .8, 6, 1.4); }
          snd(fx, 'mmLand', 300, function (x) { x.tone(70, 32, .28, 'sine', .1); if (x.noise) x.noise(.35, .05, 900, .05); }); }
        if (G) G.shake = Math.max(G.shake || 0, 3.5 * hard);
      }
      S.fly = !!P.fly; S.alt = P.alt || 0;
      // (2) 대시 시작: 등 추진 증기, 상체가 앞으로 꽂힌다
      if (dashing && !(S.dash > 0)) { kick(SP.pitch, 3.2 * K.lurch); M.stat.dash++;
        if (fx && spine) { spine.getWorldPosition(_v1); puff(fx, _v1.x - f.x * 3, _v1.y - 1, _v1.z - f.z * 3, 6, 0xdfe8ee, 60, .45, 6, .3); } }
      S.dash = P.dashT || 0;
      // (3) 피격: 맞은 만큼 휘청, 큰 타격은 무릎이 꺾인다
      if (play && fin(S.hp) && fin(P.hp) && P.hp < S.hp - .5) {
        var sev = clamp((S.hp - P.hp) / Math.max(1, P.maxHp || 100) * 8, .15, 1.2) * K.hit, side = Math.random() < .5 ? -1 : 1;
        kick(SP.pitch, -3.6 * sev); kick(SP.roll, 3.2 * sev * side); kick(SP.twist, 2.2 * sev * -side); kick(SP.hyaw, 5 * sev * side); kick(SP.hpitch, -3 * sev);
        var shield = !!c.shield;
        if (shield) { SP.pitch.v += 3.6 * sev * 2; kick(SP.crouch, 2.4 * sev); }   // 〈마인〉 방패 기체: 맞으면 방패 쪽으로 몸을 숙여 버틴다(뒤로 밀리지 않음)
        else if (sev > .9) { kick(SP.pitch, -5 * sev); holdSeq([[.55, .45], [.3, .25]]); M.stat.down = (M.stat.down || 0) + 1;   // 아주 큰 타격: 무릎이 꺾여 주저앉았다 단계식으로 일어난다
          if (fx && spine) { spine.getWorldPosition(_v1); puff(fx, _v1.x, _v1.y, _v1.z, 8, 0xffb060, 90, .35, 3, 1); puff(fx, _v1.x - f.x * 2.4, _v1.y, _v1.z - f.z * 2.4, 4, 0xe8ecef, 30, .9, 6, 1.3); } }
        else if (sev > .55) kick(SP.crouch, 4.2 * sev);
        M.stat.hits++;
      }
      S.hp = P.hp;
      // (4) 사격 반동: 반동 값이 튀면 몸통 전체가 뒤로 밀린다
      var rc = P.recoil || 0;
      if (play && rc > S.rc + .08) { var rk = clamp(rc - S.rc, 0, 1.5) * K.recoil; kick(SP.pitch, -1.5 * rk); kick(SP.roll, rnd(-.5, .5) * rk); kick(SP.hpitch, -1.4 * rk); kick(SP.crouch, .35 * rk); M.stat.shots++; }
      S.rc = rc;
      // (5) 발 디딤: 발이 내려오다 멈추는 순간 = 디딤. 허리가 꺼지고 디딘 쪽으로 몸이 실린다
      if (moving && !dashing && play) {
        var sides = ['Left', 'Right'];
        for (var si = 0; si < 2; si++) {
          var ft = B[sides[si] + 'Foot']; if (!ft) continue; var F = S.feet[si ? 'R' : 'L'];
          ft.getWorldPosition(_v1); var y = _v1.y - gy;
          if (!fin(F.lo)) { F.lo = F.hi = y; }
          F.lo = Math.min(y, F.lo + dt * 3); F.hi = Math.max(y, F.hi - dt * 3);
          var d = fin(F.y) ? (y - F.y) / dt : 0, rng = Math.max(.5, F.hi - F.lo);
          if (F.d < -rng * 2 && d > -rng * .6 && y < F.lo + rng * .4 && F.t <= 0) {
            F.t = .2; S.nStep++; M.stat.steps++;
            var heavy = clamp(S.spd / 60, .5, 1.25) * K.step;
            kick(SP.crouch, 1.6 * heavy); kick(SP.pitch, .55 * heavy);
            // 디딘 발 쪽으로 몸이 실린다
            hips.getWorldPosition(_v2); var lat = (_v1.x - _v2.x) * R.x + (_v1.z - _v2.z) * R.z; kick(SP.roll, (lat >= 0 ? 1 : -1) * 1.1 * heavy);
            kick(SP.hpitch, .9 * heavy);
            // 네 걸음마다 무릎 유압에서 증기
            if (fx && S.nStep % 4 === 0) { var kn = B[sides[si] + 'Leg']; if (kn) { kn.getWorldPosition(_v2); puff(fx, _v2.x - f.x * 1.5, _v2.y, _v2.z - f.z * 1.5, 2, 0xe8ecef, 22, .5, 4, 1.1); }
              snd(fx, 'mmHiss', 500, function (x) { if (x.noise) x.noise(.12, .025, 4200); }); }
          }
          F.d = d; F.y = y; F.t -= dt;
        }
      } else { S.feet.L.y = S.feet.R.y = NaN; }

      // ── 목표 자세
      // 앞뒤: 가속하면 앞으로 쏠리고, 급정지하면 앞으로 쏠렸다가 뒤로 출렁(완충기 넘침)
      var lurch = clamp(S.acc / 900, -.22, .22) * K.lurch;
      SP.pitch.t = (dashing ? .2 : 0) + (moving ? .05 + clamp(S.spd / 1600, 0, .06) : 0) + lurch * (lurch < 0 ? -.45 : .8) + (S.fireT > .25 ? .035 : 0) + (low ? .05 : 0);
      if (!moving && Math.abs(S.acc) > 400 && S.acc < 0) kick(SP.pitch, .08 * K.lurch);   // 멈추는 순간 앞으로 한 번 더
      // 좌우: 돌 때 바깥으로 쏠림 + 대기 중 체중 옮기기 + 크게 상하면 한쪽으로 기움
      if (!moving && !firing) { S.shiftT -= dt; if (S.shiftT <= 0) { S.shiftT = rnd(4, 8); S.shift = S.shift > 0 ? -.022 : .022; } } else S.shift = 0;
      SP.roll.t = clamp(-S.yawR * S.spd / 2600, -.12, .12) + S.shift * K.idle + (low ? .07 : 0);
      // 비틀기: 돌 때 상체가 먼저 돈다
      SP.twist.t = clamp(S.yawR * .045, -.28, .28);
      // 무릎: 오래 쏘면 버티기, 크게 상하면 주저앉을 듯
      S.breatheT -= dt; if (S.breatheT <= 0) { S.breatheT = rnd(1.4, 2.4); S.breathe = S.breathe > 0 ? 0 : .045;
        if (fx && S.breathe === 0 && !moving && Math.random() < .5 && spine) { spine.getWorldPosition(_v1); puff(fx, _v1.x - f.x * 2.4, _v1.y + 1, _v1.z - f.z * 2.4, 2, 0xe8ecef, 14, .7, 4, 1.4); } }
      SP.crouch.t = (S.fireT > .25 ? .12 : 0) + (!moving && !firing ? S.breathe * K.idle : 0) + (low ? .08 : 0) + (moving ? .04 : 0);
      if (S.seq.length) { SP.crouch.t = Math.max(SP.crouch.t, S.seq[0][0]); S.seqT -= dt; if (S.seqT <= 0) { S.seq.shift(); if (S.seq.length) S.seqT = S.seq[0][1];
          else if (fx && spine) { spine.getWorldPosition(_v1); puff(fx, _v1.x - f.x * 2.4, _v1.y, _v1.z - f.z * 2.4, 3, 0xe8ecef, 26, .7, 5, 1.4); snd(fx, 'mmHiss', 400, function (x) { if (x.noise) x.noise(.18, .03, 3800); }); } } }
      // 점프 중(비행 아님): 다리를 접어 올린다(〈마인〉 공중 도약)
      var tuck = air ? clamp(((P.alt || 0) - 3) / 12, 0, 1) * .38 : 0;
      // 머리 센서: 서 있을 때 탁, 탁 끊어 살핀다. 쏠 때는 사격 자세(headAim)가 머리를 맡는다
      var headFree = aimK < .3 && !melee;
      if (headFree && !moving) { S.scanT -= dt; if (S.scanT <= 0) { S.scanT = rnd(1.1, 2.8); SP.hyaw.t = Math.random() < .3 ? 0 : rnd(-.55, .55) * K.head; SP.hpitch.t = rnd(-.08, .12); } }
      else if (headFree) { SP.hyaw.t = clamp(S.yawR * .06, -.3, .3); SP.hpitch.t = .04; S.scanT = .6; }
      else { SP.hyaw.t = 0; SP.hpitch.t = 0; }
      if (low) { S.glitchT -= dt; if (S.glitchT <= 0) { S.glitchT = rnd(1.5, 4); kick(SP.hyaw, rnd(-6, 6)); kick(SP.hpitch, rnd(-3, 3)); } }

      for (var k2 in SP) stepSp(SP[k2], dt);
      if (!play) { SP.pitch.x *= .6; SP.roll.x *= .6; SP.twist.x *= .3; }   // 대기실은 잔잔하게

      // ── 적용(지금까지의 자세 위에 덧입힘)
      // 사용자 지적(2026-11-30): 허리가 많이 휘면 사람처럼 보인다 → 상체 기울기·비틀기는 작게(기계는 몸통이 단단하다)
      var pit = clamp(SP.pitch.x, -.12, .12), rol = clamp(SP.roll.x, -.08, .08), tw = clamp(SP.twist.x, -.1, .1), cr = clamp(SP.crouch.x, -.05, .45);
      // 무릎(먼저: 허리 높이가 바뀌므로)
      if (tuck > .01) crouch(B, f, tuck, tuck * 1.1, tuck * .9, true);
      else if (cr > .003 && !melee) { var lim = low ? .06 : 0; crouch(B, f, cr, cr + lim, Math.max(0, cr - lim)); }
      // 상체 앞뒤·좌우(허리 아래는 그대로라 발이 뜨지 않는다)
      _v2.copy(R).multiplyScalar(rol >= 0 ? 1 : -1);
      tilt(spine, f, pit * .6); tilt(spine, _v2, Math.abs(rol) * .6);
      if (sp1) { tilt(sp1, f, pit * .4); tilt(sp1, _v2, Math.abs(rol) * .4); }
      // 비틀기
      if (Math.abs(tw) > .002) { rotWorld(spine, UP, tw * .5); rotWorld(sp2 || sp1 || spine, UP, tw * .5); }
      // 머리 센서(몸이 움직인 만큼 머리는 덜 흔들리게 되돌린다 = 단단한 센서 짐벌)
      if (head) {
        var hy = clamp(SP.hyaw.x, -.8, .8), hp = clamp(SP.hpitch.x, -.3, .3) - pit * .5;
        if (Math.abs(hy) > .002) rotWorld(head, UP, hy);
        if (Math.abs(hp) > .002) tilt(head, f, hp);
      }
      // 빈손 팔: 몸이 출렁일 때 팔이 반 박자 늦게 따라온다(무게 있는 팔)
      if (aimK < .1 && !melee && !(P.lAimK > .1)) {
        var la = B.LeftArm, ra = B.RightArm, sw = clamp(-SP.pitch.v * .025, -.12, .12);
        if (la) tilt(la, f, sw); if (ra) tilt(ra, f, sw);
      }
      seal();
    } catch (e) { M.err = String(e && e.message || e).slice(0, 200); M.stat.err++; if (M.stat.err > 30) M.on = false; try { undo(); } catch (e2) {} }
  };

  M.pose = pose;
  M.off = function () { M.on = false; try { undo(); } catch (e) {} };
  M.enable = function () { M.on = true; };
  M.reset = function () { for (var k in SP) { SP[k].x = SP[k].v = SP[k].t = 0; } S.px = NaN; S.hp = NaN; saved.length = 0; };
  window.MechMotion = M;
  // 라스트 스탠드에 붙기(game.js가 늦게 떠도 기다린다)
  var tries = 0, hook = function () {
    var LS = window.LS;
    if (LS && typeof LS.onPose === 'function') { if (!M.hooked) { M.hooked = true; LS.onPose(pose); } return; }
    if (++tries < 240) setTimeout(hook, 250);
  };
  hook();
})();
