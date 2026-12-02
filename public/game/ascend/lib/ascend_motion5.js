/* ASCEND v4.96 - combat body language for frames (user: "전투 모션이 어색하거나, 기술의 특수효과와 스킬발동 모션 및
   피격모션을 더욱 사실적으로").
   Found in the code: a frame only reacted to a hit that took 5 % of its HP in one go, and then it played the BLOCK clip (a hit
   looked like a guard); Q/E/R/T had no cast motion of their own (a "skill" clip played at random while shooting).
   This layer runs after every other motion layer, on the frame's own bones, additively (the clips keep playing underneath):
   (1) hits: the torso and head are pushed along the blow and spring back; bigger hits bend it further, drop the hips and throw
       the arms out; hits from behind pitch the body forward. Every hit counts (small ones are small), they add up and settle.
   (2) casts: every Q/E/R/T has wind-up -> release -> recovery: the body twists away and draws the weapon arm back, then snaps
       through toward the aim with a forward lean and a planted stance, and settles. Ultimates crouch first and rise into the release.
   (3) cast effects at the release: a dust ring that runs out along the ground from the feet and a spray of sparks in the
       skill's colour from the hand side; ultimates add a short shock ring. Cheap: pooled particles of the game (part()).
   Nothing is allocated per frame (a few shared vectors/quaternions). */
(function () {
  'use strict';
  var T = null, V1, V2, V3, UP, Q1, ok = false;
  var init = function () { if (ok) return true; T = window.THREE; if (!T) return false; V1 = new T.Vector3(); V2 = new T.Vector3(); V3 = new T.Vector3(); UP = new T.Vector3(0, 1, 0); Q1 = new T.Quaternion(); ok = true; return true; };
  var CAST = { 1: { w: .13, r: .09, rec: .34, tw: .38, lean: .16, arm: .9, col: '#9ff6ff' }, 2: { w: .16, r: .1, rec: .4, tw: .5, lean: .22, arm: 1.05, col: '#ffd166' },
    3: { w: .3, r: .12, rec: .55, tw: .62, lean: .3, arm: 1.2, crouch: 1, col: '#ff7ad9', big: 1 }, 4: { w: .36, r: .14, rec: .62, tw: .7, lean: .34, arm: 1.25, crouch: 1, col: '#c8a8ff', big: 1 }, 5: { w: .2, r: .1, rec: .45, tw: .45, lean: .2, arm: 1, col: '#7dffb0' } };
  var ease = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); };
  // world rotation of a bone around a world axis (same convention as the game's rotW)
  var TOUCH = [], TQ = []; var rot = function (b, axis, ang) { if (!b || !b.parent || !ang) return; if (TOUCH.indexOf(b) < 0) { TOUCH.push(b); TQ.push(b.quaternion.clone()); } b.parent.getWorldQuaternion(Q1); var inv = Q1.clone().invert(); var qa = new T.Quaternion().setFromAxisAngle(axis, ang); b.getWorldQuaternion(Q1); var nw = qa.multiply(Q1); b.quaternion.copy(inv.multiply(nw)); b.updateMatrixWorld(true); };
  var arm = function (B, side, dirV, ang) { var a = B[side + 'Arm'], f = B[side + 'ForeArm']; if (!a || !f || !ang) return; a.getWorldPosition(V2); f.getWorldPosition(V3); V3.sub(V2).normalize(); var n = V3.clone().cross(dirV); if (n.lengthSq() < 1e-6) return; n.normalize(); rot(a, n, ang); };
  var bonesOf = function (m) { if (m._mb5 !== undefined) return m._mb5; var B = {}; try { m.obj.traverse(function (o) { if (o.isBone && !B[o.name]) B[o.name] = o; }); } catch (e) { } m._mb5 = (B.Hips && B.Head && (B.Spine || B.Spine01)) ? B : null; return m._mb5; };
  // v4.99: the weapons are not children of the hands: gripTick puts them at the hand's world position every frame, before this
  // layer bends the arms at draw time. Without this the sword stayed where the hand had been (user: 칼과 손이 떨어져 있다).
  // The change of each hand (after * before^-1) is applied to that hand's weapons, and undone after the draw like the bones.
  var WMOV = []; var HB = { R: null, L: null };
  var handSet = function (e, side) { var g = e.grip || {}, fx = e.mfx || {}, o = (e.eq && e.eq.o) || {}; return side === 'R' ? [g.wrapR, g.hilt, g.sgun, fx.saber, o.gun] : [g.wrapL, g.blade2, g.palm, e._palmG, o.gun2]; };
  var handMat = function (b) { b.updateMatrixWorld(true); return b.matrixWorld.clone(); };
  // every weapon model sits loose in the scene and different files place different weapons (sword, mace, gun, palm glow),
  // so the hand's weapons are found by distance: free objects within half a body height of the hand, not another unit's body
  var stamp = 0;
  var nearHands = function (e, B) {
    var sc = e.root.parent; if (!sc) return null; var H = (e.wg && e.wg.H) || 90, lim = H * .5, R = window.R3, roots = new Set();
    if (R && R.units) R.units.forEach(function (x) { if (x && x.root) roots.add(x.root); });
    var hr = new T.Vector3(), hl = new T.Vector3(), p = new T.Vector3(); if (B.RightHand) B.RightHand.getWorldPosition(hr); if (B.LeftHand) B.LeftHand.getWorldPosition(hl);
    var out = { R: handSet(e, 'R').slice(), L: handSet(e, 'L').slice() };
    for (var i = 0; i < sc.children.length; i++) { var c = sc.children[i]; if (!c.visible || roots.has(c) || c.isLight || c.isPoints || c.isInstancedMesh) continue; c.getWorldPosition(p); var dr = B.RightHand ? p.distanceTo(hr) : 1e9, dl = B.LeftHand ? p.distanceTo(hl) : 1e9; if (Math.min(dr, dl) > lim) continue; if (c === (R && R.envG) || c === (R && R.mg)) continue; if (!c.__sz5) { try { var bx = new T.Box3().setFromObject(c), sz = new T.Vector3(); bx.getSize(sz); c.__sz5 = Math.max(sz.x, sz.y, sz.z) || 1; } catch (er) { c.__sz5 = 1e9; } } if (c.__sz5 > H * 1.5) continue; (dr <= dl ? out.R : out.L).push(c); }
    return out;
  };
  var followHands = function (e, B, before) {
    var M = new T.Matrix4(), P = new T.Vector3(), Qx = new T.Quaternion(), S = new T.Vector3(), Qd = new T.Quaternion();
    ['R', 'L'].forEach(function (s) { var hb = B[s === 'R' ? 'RightHand' : 'LeftHand'], b0 = before[s]; if (!hb || !b0) return; hb.updateMatrixWorld(true);
      M.copy(hb.matrixWorld).multiply(new T.Matrix4().copy(b0).invert()); M.decompose(P, Qd, S); if (P.lengthSq() < 1e-4 && Math.abs(Qd.w) > .99999) return;
      (before.near && before.near[s] || handSet(e, s)).forEach(function (w) { if (!w || !w.isObject3D || !w.visible || !w.parent || w.parent !== e.root.parent || w.__wm5 === stamp) return; w.__wm5 = stamp; WMOV.push([w, w.position.clone(), w.quaternion.clone()]); w.position.applyMatrix4(M); w.quaternion.premultiply(Qd); w.updateMatrixWorld(true); }); });
  };
  var post = function (e, m, u, dt) {
    if (!u || u.dead || !m || !m.obj || !init()) return;
    var hr = u._hr5, cs = u._cs5; if (!hr && !cs) return;
    var B = bonesOf(m); if (!B) return;
    try { e.root.updateMatrixWorld(true); } catch (er) { } var before = { R: B.RightHand ? handMat(B.RightHand) : null, L: B.LeftHand ? handMat(B.LeftHand) : null };
    stamp++; try { before.near = nearHands(e, B); } catch (er) { }
    var yaw = (e && e.byaw != null) ? e.byaw : (u.a || 0), fwd = V1.set(Math.cos(yaw), 0, Math.sin(yaw)), right = new T.Vector3(-fwd.z, 0, fwd.x);
    var sp = B.Spine || B.Spine01, sp2 = B.Spine01 || B.Spine02, hd = B.Head;
    // ---- (1) hit reaction ----
    if (hr) {
      hr.t += dt; var D = .3 + .42 * hr.k; var x = hr.t / D;
      if (x >= 1.35) u._hr5 = null;
      else {
        // fast push (first 18 %), then a damped spring back with a small overshoot
        var c = x < .12 ? ease(x / .12) : Math.exp(-(x - .12) * 3.1) * Math.cos((x - .12) * 3.6);
        var A = (.12 + .4 * hr.k) * c, d = new T.Vector3(Math.cos(hr.ang), 0, Math.sin(hr.ang));
        var ax = UP.clone().cross(d); if (ax.lengthSq() > 1e-6) { ax.normalize(); rot(sp2, ax, A * .45); rot(sp, ax, A * .45); rot(hd, ax, A * .55); rot(B.Hips, ax, -A * .18); }
        // a sideways blow also turns the shoulders a little
        var side = d.dot(right); if (sp) rot(sp, UP, -side * A * .5);
        if (hr.k > .45 && c > 0) { var trail = d.clone().add(new T.Vector3(0, -.35, 0)).normalize(); arm(B, 'Left', trail, .55 * A); arm(B, 'Right', trail, .55 * A); if (e && e.root) dropY(e, 7 * hr.k * c); }
      }
    }
    // ---- (2) cast motion ----
    if (cs) {
      var P = CAST[cs.n] || CAST[1]; cs.t += dt; var t = cs.t, W = P.w, R = P.r, Rc = P.rec, tot = W + R + Rc;
      if (t >= tot) u._cs5 = null;
      else {
        var tw, ln, am, cr;
        if (t < W) { var a1 = ease(t / W); tw = -P.tw * a1; ln = -P.lean * .5 * a1; am = -P.arm * .6 * a1; cr = P.crouch ? a1 : 0; }
        else if (t < W + R) { var a2 = ease((t - W) / R); tw = -P.tw + (P.tw * 1.55) * a2; ln = -P.lean * .5 + P.lean * 1.5 * a2; am = -P.arm * .6 + P.arm * 1.6 * a2; cr = P.crouch ? 1 - 1.4 * a2 : 0; if (!cs.fx) { cs.fx = 1; release(u, P, yaw); } }
        else { var a3 = ease((t - W - R) / Rc); tw = P.tw * .55 * (1 - a3); ln = P.lean * (1 - a3); am = P.arm * (1 - a3); cr = P.crouch ? -.4 * (1 - a3) : 0; }
        // twist the shoulders around the spine, lean along the aim (forward = head toward fwd)
        var lax = UP.clone().cross(fwd).normalize();
        if (sp) { rot(sp, UP, tw * .55); rot(sp, lax, ln * .6); } if (sp2) { rot(sp2, UP, tw * .35); rot(sp2, lax, ln * .4); } if (hd) rot(hd, UP, -tw * .45);
        // the weapon (right) arm draws back and up, then drives forward; the other arm balances
        var back = fwd.clone().negate().add(new T.Vector3(0, .6, 0)).normalize(), front = fwd.clone().add(new T.Vector3(0, .15, 0)).normalize();
        if (am < 0) { arm(B, 'Right', back, -am * .55); arm(B, 'Left', front, -am * .25); } else { arm(B, 'Right', front, am * .5); arm(B, 'Left', back, am * .2); }
        if (e && e.root && cr) dropY(e, 10 * cr);
      }
    }
    try { e.root.updateMatrixWorld(true); followHands(e, B, before); } catch (er) { (window.__mot5Err = window.__mot5Err || []).length < 5 && window.__mot5Err.push('follow: ' + String(er).slice(0, 120)); }
  };
  var ROOTS = []; var dropY = function (e, y) { ROOTS.push([e.root, e.root.position.y]); e.root.position.y -= y; };
  var release = function (u, P, yaw) {
    try {
      if (typeof part !== 'function') return; var n = P.big ? 26 : 16, sp = P.big ? 300 : 210;
      for (var i = 0; i < n; i++) { var a = i / n * 6.283 + Math.random() * .2; part(u.x + Math.cos(a) * 26, u.y + Math.sin(a) * 26, Math.cos(a) * sp * (.75 + Math.random() * .5), Math.sin(a) * sp * (.75 + Math.random() * .5), .42 + Math.random() * .18, 'rgba(214,198,170,.55)', P.big ? 9 : 7, 3); }
      var hx = u.x + Math.cos(yaw) * 30 - Math.sin(yaw) * 14, hy = u.y + Math.sin(yaw) * 30 + Math.cos(yaw) * 14;
      for (var j = 0; j < (P.big ? 16 : 10); j++) { var b = yaw + (Math.random() - .5) * 1.1, s2 = 260 + Math.random() * 260; part(hx, hy, Math.cos(b) * s2, Math.sin(b) * s2, .22 + Math.random() * .16, j % 3 ? P.col : '#ffffff', 2.6, 52 + Math.random() * 14); }
      if (P.big) { for (var k = 0; k < 30; k++) { var c = k / 30 * 6.283; part(u.x, u.y, Math.cos(c) * 520, Math.sin(c) * 520, .3, P.col, 4, 10); } }
      // light: the release lights the frame and the ground around it for a moment in the skill's colour; ultimates also kick up
      // rock chips from under the feet (the explosion engine's pooled debris)
      var X = window.__xfx && window.__xfx.fx;
      try { if (window.R3 && R3.flash) R3.flash(hx, 62, hy, P.col, P.big ? 60 : 26, P.big ? .34 : .2); } catch (e) { } /* the renderer's pooled flash lights (high graphics only) */
      if (X && X.debris && P.big && T) { for (var q = 0; q < 7; q++) { var ra = Math.random() * 6.283, rs = 120 + Math.random() * 160, sz = 5 + Math.random() * 6; X.debris.spawn({ pos: new T.Vector3(u.x + Math.cos(ra) * 30, 4, u.y + Math.sin(ra) * 30), life: .9 + Math.random() * .4, ground: 0, g: 520, vel: new T.Vector3(Math.cos(ra) * rs, 230 + Math.random() * 200, Math.sin(ra) * rs), spin: new T.Vector3(Math.random() * 10, Math.random() * 10, Math.random() * 10), scl: new T.Vector3(sz, sz * .6, sz * .8), color: q % 2 ? 0x7a6e60 : 0x5a524a }, q); } }
    } catch (e) { }
  };
  var ACT = []; var act = function (u) { if (ACT.indexOf(u) < 0) ACT.push(u); };
  var unitOf = function (s) { return s ? (s.unit || (s.x != null ? s : null)) : null; };
  var hook = function () {
    if (window.__mot5) return true;
    if (typeof hurt !== 'function' || typeof ability !== 'function') return false;
    window.__mot5 = 1;
    // applied right before the frame is drawn and undone right after: it always lands on top of every other motion layer
    // (some of them write the bones after the clips) and never accumulates
    var last = 0; var hookDraw = function () { var R = window.R3; if (!R || !R.draw || R.__mot5d) return; R.__mot5d = 1; var od = R.draw;
      R.draw = function () { var now = performance.now(), dt = last ? Math.min(.1, (now - last) / 1000) : .016; last = now; TOUCH.length = 0; TQ.length = 0; ROOTS.length = 0; WMOV.length = 0;
        try { for (var i = ACT.length - 1; i >= 0; i--) { var u = ACT[i]; if (!u || u.dead || (!u._hr5 && !u._cs5)) { ACT.splice(i, 1); continue; } var e = R.units && R.units.get(u.id), m = e && e.mdl; if (e && m && m.obj && e.root && e.root.visible !== false) post(e, m, u, dt); else { if (u._hr5) u._hr5.t += dt; if (u._cs5) u._cs5.t += dt; } } } catch (er) { (window.__mot5Err = window.__mot5Err || []).length < 5 && window.__mot5Err.push(String(er).slice(0, 140)); }
        try { return od.apply(this, arguments); } finally { for (var j = 0; j < TOUCH.length; j++) TOUCH[j].quaternion.copy(TQ[j]); for (var k = 0; k < ROOTS.length; k++) ROOTS[k][0].position.y = ROOTS[k][1]; for (var w = 0; w < WMOV.length; w++) { WMOV[w][0].position.copy(WMOV[w][1]); WMOV[w][0].quaternion.copy(WMOV[w][2]); } } };
    }; hookDraw(); setInterval(hookDraw, 2000);
    var _h = hurt; hurt = function (u, amt, src, ang, dt) {
      var hp0 = u ? u.hp : 0; var r = _h.apply(this, arguments);
      try {
        if (u && !u.dead && (u.cls === 'arkframe' || u.eMech || u.cls === 'mech') && u.hp < hp0) {
          var lost = hp0 - u.hp, k = Math.min(1, .12 + lost / Math.max(1, u.mhp) * 9);
          var a = ang; if (a == null) { var su = unitOf(src); a = su ? Math.atan2(u.y - su.y, u.x - su.x) : (u.a || 0) + Math.PI; }
          var h = u._hr5; if (h && h.t < .12) { h.k = Math.min(1, h.k + k * .5); h.ang = a; } else u._hr5 = { t: 0, k: k, ang: a }; act(u);
        }
      } catch (e) { }
      return r;
    };
    var _ab = ability; ability = function (u, n, inp) {
      var r = _ab.apply(this, arguments);
      try { if (u && !u.dead && (u.cls === 'arkframe' || u.cls === 'mech') && !(u._cs5 && u._cs5.t < .2)) { u._cs5 = { t: 0, n: n || 1 }; act(u); } } catch (e) { }
      return r;
    };
    return true;
  };
  // installed after every other layer, so this one is the outermost (runs last on the bones)
  var tries = 0, iv = setInterval(function () { tries++; try { if (hook() || tries > 60) clearInterval(iv); } catch (e) { } }, 1500);
  window.__mot5Test = function (u, kind, n) { if (!u) return; if (kind === 'hit') u._hr5 = { t: 0, k: n || .8, ang: (u.a || 0) + Math.PI }; else u._cs5 = { t: 0, n: n || 1 }; act(u); };
})();
