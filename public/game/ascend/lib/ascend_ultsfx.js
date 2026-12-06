/* ASCEND v5.41 - big skill sounds (independent file, synthesized with WebAudio, no sound files)
   Checklist fun 7: "big skill ready / cast sound".
   Before: the ultimate and the absolute skill only played a short 3-note beep (SFX.ult), the mech
   (arkframe) ultimate and the android link skill played no sound of their own, and a full gauge
   was announced only with a text pop.
   Now (local player only):
   - READY: when a gauge (ultimate R / absolute / android link) becomes full -> a rising shimmer chime.
   - CAST : charge-up riser (about 0.3 s) followed by a release (deep boom + bright chord).
            ult = gold, heavy;  abs = deep violet, longer;  and(android) = cyan, airy.
   Detection: the gauges are polled every 50 ms (the skill code lives in wrapped/module functions);
   SFX.ult() is replaced so the old beep does not double up and the cast sound starts at once.
   Off switch: window.__ultsfxOff = 1 (old beep comes back). Swallowed errors: window.__ultsfxErr.
   Counters: window.__ultsfxN. Test hook: window.__ultsfxPlay(kind, 'ready'|'cast'). */
(function () {
  'use strict';
  if (window.__ultsfxHk) return; window.__ultsfxHk = 1;
  var ERR = window.__ultsfxErr = window.__ultsfxErr || [];
  var N = window.__ultsfxN = window.__ultsfxN || { ready: 0, cast: 0, last: '' };
  var note = function (tag, e) { try { if (ERR.length < 30) ERR.push(tag + ': ' + String(e && e.stack || e).slice(0, 220)); } catch (_) {} };
  var off = function () { return !!window.__ultsfxOff; };
  var sfxOn = function () { try { return typeof P === 'undefined' || !!P.sfx; } catch (e) { return true; } };
  var ctx = function () { try { if (typeof SFX === 'undefined') return null; if (!SFX.ctx) SFX.init(); return SFX.ctx; } catch (e) { return null; } };

  // one voice with a volume envelope: [time, gain] points (time in seconds from start)
  var voice = function (c, type, f0, f1, env, dl, filt) {
    var t = c.currentTime + (dl || 0), o = c.createOscillator(), g = c.createGain(), end = env[env.length - 1][0];
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + end);
    g.gain.setValueAtTime(.0001, t); for (var i = 0; i < env.length; i++) g.gain.exponentialRampToValueAtTime(Math.max(.0001, env[i][1]), t + Math.max(.005, env[i][0]));
    var last = o.connect(g);
    if (filt) { var fl = c.createBiquadFilter(); fl.type = filt.type; fl.frequency.setValueAtTime(filt.f0, t); if (filt.f1) fl.frequency.exponentialRampToValueAtTime(filt.f1, t + end); fl.Q.value = filt.q || 1; last = last.connect(fl); }
    last.connect(c.destination); o.start(t); o.stop(t + end + .05);
  };
  var nb = null;
  var hiss = function (c, env, f0, f1, type, dl, q) {
    var t = c.currentTime + (dl || 0), end = env[env.length - 1][0];
    if (!nb || nb.sampleRate !== c.sampleRate) { nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); var a = nb.getChannelData(0); for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(); s.buffer = nb; var fl = c.createBiquadFilter(); fl.type = type || 'bandpass'; fl.Q.value = q || 1.2;
    fl.frequency.setValueAtTime(f0, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + end);
    var g = c.createGain(); g.gain.setValueAtTime(.0001, t); for (var j = 0; j < env.length; j++) g.gain.exponentialRampToValueAtTime(Math.max(.0001, env[j][1]), t + Math.max(.005, env[j][0]));
    s.connect(fl).connect(g).connect(c.destination); s.start(t); s.stop(t + end + .05);
  };

  var LOOK = {
    ult: { base: 110, chord: [523.25, 659.25, 783.99, 1046.5], wave: 'triangle', rise: [140, 1100], boom: 70, len: 1.0 },
    abs: { base: 82, chord: [440, 523.25, 659.25, 880], wave: 'sawtooth', rise: [90, 700], boom: 52, len: 1.4 },
    and: { base: 165, chord: [587.33, 880, 1174.66, 1760], wave: 'sine', rise: [260, 2200], boom: 95, len: .9 }
  };

  var ready = function (c, k) {
    var L = LOOK[k] || LOOK.ult;
    // short upward sweep, then the chord tones sparkle in one after another
    voice(c, 'sine', L.chord[0] / 2, L.chord[0], [[.03, .05], [.22, .0001]]);
    for (var i = 0; i < L.chord.length; i++) voice(c, i % 2 ? 'sine' : 'triangle', L.chord[i], L.chord[i] * 1.003, [[.012, .05 - i * .006], [.45, .0001]], .12 + i * .065);
    hiss(c, [[.05, .05], [.5, .0001]], 7000, 11000, 'highpass', .12);
    if (k === 'abs') voice(c, 'sine', L.base, L.base, [[.08, .05], [.7, .0001]], .1);
  };

  var cast = function (c, k) {
    var L = LOOK[k] || LOOK.ult, up = .3;
    // 1) charge-up: rising saw + rising filtered noise, getting louder (the "wind-up")
    voice(c, 'sawtooth', L.rise[0], L.rise[1], [[up * .85, .045], [up, .0001]], 0, { type: 'lowpass', f0: 500, f1: 4500, q: 3 });
    voice(c, 'sine', L.rise[0] * 2, L.rise[1] * 2, [[up * .9, .03], [up, .0001]]);
    hiss(c, [[up * .9, .12], [up + .02, .0001]], 400, 5000, 'bandpass', 0, 2.5);
    // 2) release: deep boom + burst of noise + bright chord that rings out
    voice(c, 'sine', L.boom * 1.6, L.boom * .5, [[.015, .2], [L.len * .7, .0001]], up);
    hiss(c, [[.01, .3], [L.len * .5, .0001]], 1800, 120, 'lowpass', up, .8);
    for (var i = 0; i < L.chord.length; i++) voice(c, L.wave, L.chord[i], L.chord[i] * (k === 'abs' ? .985 : 1.002), [[.02, (k === 'abs' ? .022 : .04) - i * .004], [L.len, .0001]], up + .01 + i * .012, k === 'abs' ? { type: 'lowpass', f0: 2400, f1: 600, q: 1 } : null);
    if (k === 'and') hiss(c, [[.04, .06], [.7, .0001]], 9000, 4000, 'highpass', up + .05);
    if (k === 'abs') voice(c, 'sine', L.base, L.base * .9, [[.05, .09], [L.len, .0001]], up);
  };

  var play = function (k, what) {
    try { if (!sfxOn()) return false; var c = ctx(); if (!c) return false; (what === 'ready' ? ready : cast)(c, k); N[what === 'ready' ? 'ready' : 'cast']++; N.last = k + ':' + what; return true; }
    catch (e) { note('play', e); return false; }
  };
  window.__ultsfxPlay = play;

  // ---- replace the old beep (SFX.ult is called by the infantry ultimate and the absolute skill) ----
  var lastCast = { ult: -1e9, abs: -1e9, and: -1e9 };
  var castNow = function (k) { var now = performance.now(); if (now - lastCast[k] < 600) return; lastCast[k] = now; play(k, 'cast'); };
  var hookT = setInterval(function () {
    try {
      if (typeof SFX === 'undefined' || !SFX.ult) return; clearInterval(hookT);
      var old = SFX.ult;
      SFX.ult = function () {
        if (off()) return old.apply(this, arguments);
        try { var G0 = window.__ascend && window.__ascend.G; var s = G0 && G0.local; var k = (s && s.ab != null && s.ab < 5 && s.absK && prev.ab >= 100) ? 'abs' : 'ult'; castNow(k); } catch (e) { note('ult', e); old.apply(this, arguments); }
      };
    } catch (e) { note('hook', e); clearInterval(hookT); }
  }, 200);

  // ---- gauge polling: ready when it fills, cast when a full gauge is spent ----
  var prev = { g: null, u: null, ult: 0, ab: 0, and: 0 };
  setInterval(function () {
    try {
      if (off()) return;
      var G0 = window.__ascend && window.__ascend.G; var s = G0 && G0.local, u = s && s.unit;
      if (!G0 || G0.over || !s || !u || u.dead) { prev.g = null; return; }
      var ag = 0; try { ag = window.__andGauge ? +window.__andGauge() || 0 : 0; } catch (e) {}
      var cur = { ult: +s.ult || 0, ab: s.absK ? (+s.ab || 0) : 0, and: u.cls === 'arkframe' ? ag : 0 };
      if (prev.g === G0 && prev.u === u) {
        var ks = ['ult', 'ab', 'and'];
        for (var i = 0; i < ks.length; i++) {
          var k = ks[i], kk = k === 'ab' ? 'abs' : k;
          if (prev[k] < 100 && cur[k] >= 100) play(kk, 'ready');
          else if (prev[k] >= 100 && cur[k] < 60) castNow(kk);
        }
      }
      prev.g = G0; prev.u = u; prev.ult = cur.ult; prev.ab = cur.ab; prev.and = cur.and;
    } catch (e) { note('poll', e); }
  }, 50);
})();
