/* ASCEND v5.40 - weapon sounds (independent file, synthesized with WebAudio, no sound files)
   Checklist fun 5/6: melee impact sound differs per weapon style, gun shot sound differs per weapon.
   - Melee: the strike lands after a wind-up (v5.27), so the old "clang if the target lost HP" check ran
     before the strike and almost never played. Here the HP of nearby foes is noted when the swing starts
     and compared when the slash effect is drawn (right after the strike) -> a style impact sound plays.
   - Guns: fireWeapon() only passed the projectile kind to SFX.shot, so many guns shared one sound.
     Here each weapon id gets its own short synthesized shot; unknown weapons keep the old sound.
   Only the local player's own unit makes these sounds.
   Off switch: window.__wsfxOff = 1. Swallowed errors: window.__wsfxErr. Counters: window.__wsfxN. */
(function () {
  'use strict';
  var ERR = window.__wsfxErr = window.__wsfxErr || [];
  var N = window.__wsfxN = window.__wsfxN || { mel: 0, melHit: 0, gun: 0, gunOld: 0, last: '' };
  var note = function (tag, e) { try { if (ERR.length < 30) ERR.push(tag + ': ' + String(e && e.stack || e).slice(0, 220)); } catch (_) {} };
  var off = function () { return !!window.__wsfxOff; };
  var A = function () { return window.SFX2 || null; };
  var tn = function (f, d, ty, v, f2, dl) { var s = A(); if (s) s.tone(f, d, ty, v, f2, dl); };
  var nz = function (d, v, f0, f1, ty, dl) { var s = A(); if (s) s.noise(d, v, f0, f1, ty, dl); };
  var jit = function (f) { return f * (0.94 + Math.random() * 0.12); };
  var isMe = function (u) { try { var g = window.__ascend && window.__ascend.G; return !!(u && g && g.local && u === g.local.unit); } catch (e) { return false; } };

  // ---------- melee impact per style ----------
  var MEL = {
    saber: function (fin) { tn(jit(240), .22, 'sawtooth', .05, 70); nz(.12, .2, 5200, 1800, 'highpass'); if (fin) tn(120, .35, 'sine', .07, 50); },
    twin: function (fin) { tn(jit(2600), .07, 'triangle', .045, 1900); nz(.05, .18, 6000, 3000); tn(jit(2900), .06, 'triangle', .035, 2100, .06); if (fin) nz(.1, .2, 4000, 1200, 'bandpass', .1); },
    katana: function (fin) { tn(jit(3300), .38, 'sine', .04, 3000); nz(.06, .22, 7000, 4000, 'highpass'); if (fin) tn(4400, .5, 'sine', .03, 4200, .03); },
    axe: function (fin) { nz(.28, .32, 900, 120, 'lowpass'); tn(jit(150), .22, 'square', .06, 55); tn(700, .12, 'triangle', .03, 420); if (fin) tn(60, .45, 'sine', .14, 30); },
    hammer: function (fin) { tn(jit(75), .42, 'sine', .16, 32); nz(.35, .3, 600, 80, 'lowpass'); tn(980, .25, 'triangle', .045, 640); if (fin) nz(.5, .3, 400, 60, 'lowpass', .04); },
    mace: function (fin) { tn(jit(95), .32, 'sine', .13, 40); tn(jit(1250), .3, 'triangle', .05, 900); nz(.18, .22, 1800, 400); if (fin) tn(70, .4, 'sine', .12, 35, .03); },
    lance: function (fin) { tn(jit(520), .12, 'sawtooth', .045, 1700); nz(.1, .22, 3200, 6000, 'bandpass'); if (fin) tn(1900, .3, 'sine', .04, 900, .05); },
    dagger: function (fin) { tn(jit(3600), .05, 'triangle', .04, 2800); nz(.04, .16, 8000, 5000, 'highpass'); if (fin) tn(3000, .12, 'sine', .035, 2000, .05); },
    staff: function (fin) { tn(jit(420), .3, 'sine', .06, 140); tn(jit(840), .2, 'triangle', .03, 300); nz(.12, .14, 2400, 900); if (fin) tn(1600, .4, 'sine', .03, 400, .04); },
    great: function (fin) { nz(.4, .3, 1400, 160, 'lowpass'); tn(jit(110), .38, 'sawtooth', .05, 45); tn(1500, .3, 'triangle', .035, 1100); if (fin) tn(55, .55, 'sine', .16, 28); }
  };
  var GG = function () { try { return window.__ascend && window.__ascend.G; } catch (e) { return null; } };
  var styleKey = function (u) {
    try { var S = window.styleOf && window.styleOf(u), M = window.MSTYLE; if (S && M) for (var k in M) if (M[k] === S) return k; } catch (e) {}
    return 'saber';
  };
  // The melee code lives in a module (meleeSwing/slashFx cannot be wrapped from here). Each strike sets a new
  // u.melSw object on my unit at the moment the blade lands, so a frame loop watches for that object to change
  // and compares foe HP with the previous frame (taken before the strike) to tell a hit from a miss.
  var prevSw = null, snap = [], snapU = null;
  var watch = function () {
    try {
      var g = GG(), u = g && g.local && g.local.unit;
      if (!off() && u && !u.dead && !g.over) {
        var sw = u.melSw || null;
        if (sw && sw !== prevSw && snapU === u) {
          var hit = false;
          for (var i = 0; i < snap.length; i++) { var e = snap[i][0]; if (e.dead || e.hp < snap[i][1] - 0.5) { hit = true; break; } }
          N.mel++;
          if (hit) { var k = styleKey(u); (MEL[k] || MEL.saber)(!!sw.fin); N.melHit++; N.last = 'mel:' + k + (sw.fin ? '+fin' : ''); }
        }
        prevSw = sw;
        // keep a small HP list only while a swing can happen (wind-up running or melee cooldown active)
        snap = []; snapU = u;
        if ((u.melT || 0) > 0 || (u.slashT || 0) > 0 || u.melWind) {
          for (var j = 0; j < g.units.length; j++) { var f = g.units[j]; if (f.dead || f.team === u.team || f.team === 2) continue; var dx = f.x - u.x, dy = f.y - u.y; if (dx * dx + dy * dy < 560 * 560) snap.push([f, f.hp]); }
        }
      } else { prevSw = u ? (u.melSw || null) : null; snap = []; snapU = null; }
    } catch (e) { note('watch', e); }
    requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
  // ---------- gun shot per weapon ----------
  var GUN = {
    pulse: function () { tn(jit(900), .05, 'square', .022, 380); nz(.03, .08, 5000, 3000, 'highpass'); },
    carbine: function () { tn(jit(700), .06, 'triangle', .04, 300); nz(.05, .12, 2500, 900); },
    burst: function () { tn(jit(1150), .045, 'square', .024, 520); nz(.03, .1, 3500, 1500); },
    shotgun: function () { nz(.3, .3, 1800, 180, 'lowpass'); tn(120, .2, 'sine', .09, 48); nz(.08, .15, 6000, 3000, 'highpass', .02); },
    needle: function () { tn(jit(2500), .035, 'triangle', .02, 1600); },
    gatling: function () { nz(.05, .14, 1300, 700); tn(jit(320), .04, 'square', .018, 150); },
    smg: function () { tn(jit(620), .035, 'square', .018, 300); nz(.03, .1, 3000, 1800); },
    chain: function () { nz(.06, .16, 900, 300, 'lowpass'); tn(jit(190), .05, 'square', .022, 90); },
    railmg: function () { tn(jit(2000), .08, 'sawtooth', .025, 600); nz(.05, .1, 7000, 4000, 'highpass'); },
    arc: function () { tn(jit(3000), .1, 'sawtooth', .022, 800); nz(.1, .14, 7000, 3000, 'highpass'); },
    ion: function () { tn(jit(1400), .1, 'sine', .04, 700); tn(2800, .05, 'square', .012, 1400); },
    sniper: function () { nz(.4, .3, 3000, 150, 'lowpass'); tn(1500, .14, 'sawtooth', .04, 200); tn(90, .3, 'sine', .08, 40); },
    railgun: function () { tn(220, .08, 'sawtooth', .03, 3200); tn(2400, .28, 'sawtooth', .04, 280, .07); nz(.25, .2, 6000, 1200, 'bandpass', .07); },
    rocketL: function () { nz(.45, .2, 1600, 400); tn(300, .3, 'sawtooth', .025, 900); },
    cannon: function () { nz(.55, .36, 900, 60, 'lowpass'); tn(85, .42, 'sine', .14, 34); },
    plasmac: function () { tn(420, .32, 'sine', .08, 90); tn(840, .2, 'sawtooth', .03, 200); nz(.2, .15, 2000, 300); },
    laser: function () { tn(jit(1250), .07, 'sawtooth', .022, 420); },
    slaser: function () { tn(jit(1600), .08, 'sine', .03, 600); },
    ilaser: function () { tn(jit(1850), .05, 'square', .016, 900); },
    bgun: function () { nz(.06, .14, 1500, 500); tn(jit(400), .05, 'square', .02, 200); }
  };
  // the player's frame always carries the beam rifle; its sound follows the equipped ranged item and the frame's style
  GUN.beam = function () { tn(jit(1250), .07, 'sawtooth', .022, 420); nz(.03, .06, 4000, 2000, 'highpass'); };
  GUN.beam_power = function () { tn(jit(380), .22, 'sine', .07, 110); tn(760, .14, 'sawtooth', .025, 220); };
  GUN.beam_range = function () { tn(jit(2600), .18, 'sawtooth', .03, 300); nz(.12, .15, 6000, 1500); };
  GUN.beam_heavy = function () { tn(jit(600), .12, 'sawtooth', .035, 160); nz(.1, .18, 900, 200, 'lowpass'); };
  GUN.beam_light = function () { tn(jit(2000), .05, 'triangle', .025, 1200); };
  GUN.beam_snipe = function () { nz(.25, .2, 3000, 200, 'lowpass'); tn(1500, .1, 'sawtooth', .03, 260); };
  GUN.beam_art = function () { nz(.35, .26, 900, 70, 'lowpass'); tn(95, .3, 'sine', .1, 38); };
  GUN.mgun = GUN.gatling; GUN.bikemg = GUN.smg; GUN.sentryG = GUN.chain; GUN.doorgun = GUN.gatling; GUN.pulsec = GUN.plasmac; GUN.fmain = GUN.cannon;
  var idOf = function (w) {
    try { if (!w) return null; if (w.__wsId) return w.__wsId; for (var k in W) if (W[k] === w || (W[k] && W[k].n === w.n)) { try { w.__wsId = k; } catch (e) {} return k; } } catch (e) {}
    return null;
  };
  var beamKey = function (u) {
    try {
      var rs = u.rngSub;
      if (rs === 'power') return 'beam_power'; if (rs === 'rapid') return 'ilaser'; if (rs === 'range') return 'beam_range'; if (rs === 'buff') return 'ion'; if (rs === 'nerf') return 'arc';
      var mk = ''; try { mk = window.__rpgF.R().mech || ''; } catch (e) {}
      if (mk === 'm_ranger') return 'beam_snipe'; if (mk === 'm_artillery') return 'beam_art';
      var st = styleKey(u);
      if (st === 'axe' || st === 'hammer' || st === 'mace' || st === 'great') return 'beam_heavy';
      if (st === 'twin' || st === 'dagger') return 'beam_light';
      if (st === 'katana' || st === 'lance') return 'slaser'; if (st === 'staff') return 'ion';
    } catch (e) { note('beamKey', e); }
    return 'beam';
  };
  try {
    if (typeof SFX !== 'undefined' && SFX && !SFX.__wsfx) {
      var _shot = SFX.shot;
      SFX.shot = function (k) {
        try {
          var id = window.__wsfxCur; window.__wsfxCur = null;
          if (!off() && id && GUN[id] && P.sfx) { GUN[id](); N.gun++; N.last = 'gun:' + id; return; }
          N.gunOld++;
        } catch (e) { note('shot', e); }
        return _shot.apply(this, arguments);
      };
      SFX.__wsfx = 1;
    }
  } catch (e) { note('wrapShot', e); }
  try {
    if (typeof fireWeapon === 'function' && !fireWeapon.__wsfx) {
      var _fw = fireWeapon;
      fireWeapon = function (u) {
        try { var id = (!off() && isMe(u) && !u.drone) ? idOf(u.w) : null; if (id === 'beamrifle') id = beamKey(u); window.__wsfxCur = id; } catch (e) { note('fw', e); }
        try { return _fw.apply(this, arguments); } finally { window.__wsfxCur = null; }
      };
      fireWeapon.__wsfx = 1;
    }
  } catch (e) { note('wrapFw', e); }

  // test hook: play a sound by name without a match (used by the checks)
  window.__wsfxPlay = function (kind, key, fin) { try { if (kind === 'mel' && MEL[key]) { MEL[key](!!fin); return 1; } if (kind === 'gun' && GUN[key]) { GUN[key](); return 1; } } catch (e) { note('play', e); } return 0; };
  window.__wsfxKeys = { mel: Object.keys(MEL), gun: Object.keys(GUN) };
})();
