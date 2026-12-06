/* ASCEND v5.48 - last-kill / match-end camera (independent file)
   Checklist fun 10 "slow motion at the moment of the last kill" (and part of fun 9 "win / lose camera").
   Before: when the final enemy (or the story boss) fell, endMatch() froze the field at once and the
   result card came 2.2 s later; the camera stayed on the player and nothing marked the finishing blow.
   Now, when a match ends (G.over turns true, local play only):
   - WIN with an enemy killed in the last 1.5 s: the camera swings to that spot and slowly orbits in
     (about 2.2 s, until the result card), particles and explosions run in slow motion (G.slowT/G.slowK),
     a white flash and a deep impact sound mark the blow.
   - LOSE: the camera rises slowly above the player's last position, also in slow motion.
   Off switch: window.__finisherOff = 1. Swallowed errors: window.__finisherErr.
   v5.50: a win without a final kill (core destroyed, points, time up) now also gets the slow orbit,
   around the destroyed enemy core, or around the player's machine when no core fell.
   Counter / last event: window.__finisherN. Test hook: window.__finisherPlay(x, y, win). */
(function () {
  'use strict';
  if (window.__finisherHk) return; window.__finisherHk = 1;
  var ERR = window.__finisherErr = window.__finisherErr || [];
  var N = window.__finisherN = window.__finisherN || { n: 0, last: null };
  var note = function (tag, e) { try { if (ERR.length < 30) ERR.push(tag + ': ' + String(e && e.stack || e).slice(0, 220)); } catch (_) {} };
  var off = function () { return !!window.__finisherOff; };
  var g = function () { try { return typeof G !== 'undefined' ? G : null; } catch (e) { return null; } };
  var now = function () { return performance.now() / 1000; };
  var DUR = 2.3;
  var ST = { on: false, t0: 0, x: 0, y: 0, h: 0, r: 40, win: true, a0: 0 };
  var lastKill = null, alive = new Set(), wasOver = false, curG = null;

  var net = function () { try { return typeof NET !== 'undefined' && NET && (NET.mode === 'host' || NET.mode === 'client'); } catch (e) { return false; } };

  var flash = function (win) {
    try {
      var d = document.createElement('div');
      d.style.cssText = 'position:fixed;inset:0;z-index:59;pointer-events:none;background:' + (win ? 'radial-gradient(circle at 50% 50%,rgba(255,255,255,.85),rgba(255,240,210,.35) 45%,rgba(255,255,255,0) 75%)' : 'radial-gradient(circle at 50% 50%,rgba(0,0,0,0) 40%,rgba(30,0,4,.55) 100%)') + ';opacity:1;transition:opacity ' + (win ? '.7s' : '1.6s') + ' ease-out';
      document.body.appendChild(d); void d.offsetWidth;
      if (win) d.style.opacity = '0'; else setTimeout(function () { d.style.opacity = '0'; }, 1200);
      setTimeout(function () { d.remove(); }, 3000);
    } catch (e) { note('flash', e); }
  };
  var boom = function (win) {
    try {
      if (typeof P !== 'undefined' && P && P.sfx === false) return;
      if (typeof SFX === 'undefined') return; if (!SFX.ctx) SFX.init(); var c = SFX.ctx; if (!c) return;
      var t = c.currentTime, out = c.createGain(); out.gain.value = .6; out.connect(c.destination);
      var tone = function (type, f0, f1, at, len, vol) {
        var o = c.createOscillator(), gg = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + at + len);
        gg.gain.setValueAtTime(.0001, t + at); gg.gain.exponentialRampToValueAtTime(vol, t + at + .02); gg.gain.exponentialRampToValueAtTime(.0001, t + at + len);
        o.connect(gg).connect(out); o.start(t + at); o.stop(t + at + len + .05);
      };
      if (win) { tone('sine', 140, 28, 0, 1.6, .55); tone('triangle', 70, 24, 0, 1.9, .35); tone('sine', 880, 660, .05, 1.2, .05); }
      else { tone('sine', 90, 30, 0, 2.2, .45); tone('sawtooth', 110, 55, .1, 1.6, .04); }
      var len = 1.4, b = c.createBuffer(1, Math.floor(c.sampleRate * len), c.sampleRate), a = b.getChannelData(0); for (var i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 2);
      var s = c.createBufferSource(), fl = c.createBiquadFilter(), g2 = c.createGain(); s.buffer = b; fl.type = 'lowpass'; fl.frequency.value = win ? 420 : 220; g2.gain.value = .5;
      s.connect(fl).connect(g2).connect(out); s.start(t);
    } catch (e) { note('boom', e); }
  };

  var start = function (x, y, h, r, win) {
    var GG = g(); if (!GG) return false;
    ST.on = true; ST.t0 = now(); ST.x = x; ST.y = y; ST.h = h || 0; ST.r = r || 40; ST.win = !!win;
    try { var R = window.R3; ST.a0 = (R && R.camP) ? Math.atan2(R.camP.z - y, R.camP.x - x) : 0; } catch (e) { ST.a0 = 0; }
    N.n++; N.last = { x: Math.round(x), y: Math.round(y), win: ST.win, t: Date.now() };
    try { if (!net() && !GG.client) { GG.slowT = Math.max(GG.slowT || 0, win ? 1.8 : 1.5); GG.slowK = win ? .22 : .35; } } catch (e) { note('slow', e); }
    flash(win); boom(win);
    return true;
  };
  window.__finisherPlay = function (x, y, win) { return start(x, y, 0, 60, win !== false); };

  var ease = function (v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  var hookCam = function () {
    try {
      var R = window.R3; if (!R || typeof R.updCam !== 'function' || R.updCam.__fin) return;
      var o = R.updCam, f = function () {
        var r = o.apply(this, arguments);
        try {
          if (!ST.on || off()) return r;
          var k = now() - ST.t0; if (k > DUR + 1.5) { ST.on = false; return r; }
          var w = ease(k / .35) * .95, V = this.camP.constructor, pos, look;
          if (ST.win) {
            var D = Math.max(260, Math.min(700, ST.r * 6)) * (1.25 - .35 * ease(k / DUR)), a = ST.a0 + .45 * ease(k / DUR);
            pos = new V(ST.x + Math.cos(a) * D, ST.h + D * .45, ST.y + Math.sin(a) * D); look = new V(ST.x, ST.h + ST.r * .5, ST.y);
          } else {
            var up = 260 + 520 * ease(k / DUR);
            pos = new V(ST.x + Math.cos(ST.a0) * 200, ST.h + up, ST.y + Math.sin(ST.a0) * 200); look = new V(ST.x, ST.h, ST.y);
          }
          this.camP.lerp(pos, w); this.camT.lerp(look, w);
          this.cam.position.copy(this.camP); this.cam.lookAt(this.camT);
        } catch (e) { note('cam', e); }
        return r;
      };
      f.__fin = 1; R.updCam = f;
    } catch (e) { note('hook', e); }
  };

  var tick = function () {
    try {
      hookCam();
      var GG = g(); if (GG !== curG) { curG = GG; alive = new Set(); lastKill = null; wasOver = !!(GG && GG.over); ST.on = false; }
      if (!GG || !GG.local || !GG.units) return;
      var team = GG.local.team, t = now();
      if (!GG.over) {
        var cur = new Set();
        for (var i = 0; i < GG.units.length; i++) {
          var u = GG.units[i]; if (!u || u.team === team) continue;
          if (!u.dead) { cur.add(u); continue; }
          if (alive.has(u)) { var h = 0; try { h = typeof unitH === 'function' ? unitH(u) : 0; } catch (e) {} lastKill = { x: u.x, y: u.y, h: h, r: u.r || 30, t: t, boss: !!u.boss }; }
        }
        alive = cur;
      }
      if (GG.over && !wasOver) {
        wasOver = true;
        if (off() || GG.client || net()) return;
        var win = GG.win === team;
        // the kill that ended it is usually caught on this same poll (the unit died and G.over turned true together)
        for (var j = 0; j < GG.units.length; j++) { var v = GG.units[j]; if (v && v.dead && alive.has(v)) { var hh = 0; try { hh = typeof unitH === 'function' ? unitH(v) : 0; } catch (e) {} lastKill = { x: v.x, y: v.y, h: hh, r: v.r || 30, t: t, boss: !!v.boss }; } }
        if (win && lastKill && t - lastKill.t < 1.5) start(lastKill.x, lastKill.y, lastKill.h, lastKill.r, true);
        else if (win) {
          // v5.50: a win that was not a kill (enemy core destroyed, points, time): orbit the enemy core, or the player
          var ec = null; try { ec = (GG.structs || []).filter(function (s) { return s && s.kind === 'core' && s.team !== team; }).sort(function (a, b) { return (a.dead ? 0 : 1) - (b.dead ? 0 : 1); })[0] || null; } catch (e) { note('core', e); }
          var mw = GG.local.unit;
          if (ec && (ec.dead || ec.hp <= 0)) start(ec.x, ec.y, 0, Math.max(60, ec.r || 80), true);
          else if (mw && !mw.dead) { var mh = 0; try { mh = typeof unitH === 'function' ? unitH(mw) : 0; } catch (e) {} start(mw.x, mw.y, mh, mw.r || 40, true); }
          else if (ec) start(ec.x, ec.y, 0, Math.max(60, ec.r || 80), true);
          if (N.last) N.last.how = (ec && (ec.dead || ec.hp <= 0)) ? 'core' : 'other';
        }
        else if (!win) { var me = GG.local.unit, p = (me && !me.dead) ? me : (GG.deathPos || me); if (p) start(p.x, p.y, 0, 40, false); }
      }
      if (!GG.over) wasOver = false;
    } catch (e) { note('tick', e); }
  };
  setInterval(tick, 50);
})();
