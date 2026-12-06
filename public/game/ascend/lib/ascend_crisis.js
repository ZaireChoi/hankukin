/* ASCEND v5.49 - crisis music layer (checklist fun #12)
When the player's machine falls under 30% health, or our own core falls under 35%, the battle music changes:
the recorded battle track is pulled down, and a synthesized tension layer comes in on the music bus
(fast low bass pulse, a double heartbeat, a dissonant tremolo pad). It fades out when the danger passes
(health back over 45%), when the machine is destroyed, or when the match ends.
No sound files: everything is WebAudio. Follows the Sound / Music switches and the music volume slider.
Switch off: window.__crisisOff = true. Swallowed errors: window.__crisisErr. Test hook: window.__crisis. */
(function () {
  'use strict';
  var ERR = window.__crisisErr = window.__crisisErr || [];
  var note = function (e) { try { ERR.push(String(e && e.stack || e).slice(0, 160)); if (ERR.length > 20) ERR.shift(); } catch (x) {} };
  var pref = function (k, d) { try { var v = P[k]; return v == null ? d : v; } catch (e) { return d; } };
  var getG = function () { try { return (typeof G !== 'undefined') ? G : null; } catch (e) { return null; } };
  var getC = function () { try { return (typeof SFX !== 'undefined' && SFX.ctx) || null; } catch (e) { return null; } };
  var BPM = 150, STEP = 60 / BPM / 2;              // eighth notes, 0.2 s
  var BASS = [73.42, 73.42, 73.42, 87.31, 73.42, 73.42, 77.78, 73.42]; // D2 D2 D2 F2 D2 D2 Eb2 D2
  var DUCK = .55;                                   // battle track level while the layer plays
  var S = { on: false, c: null, out: null, an: null, pad: null, next: 0, step: 0, why: '', since: 0, forced: null, notes: 0, ducked: false };

  var build = function (c) {
    if (S.c === c && S.out) return;
    S.c = c;
    var out = c.createGain(); out.gain.value = 0; out.__music = 1;
    var an = c.createAnalyser(); an.fftSize = 512; an.__bus = 1;
    out.connect(an);
    out.connect(c.destination);                     // routed onto the music bus by ascend_bgm.js
    S.out = out; S.an = an; S.pad = null;
  };
  var padOn = function (c) {
    if (S.pad) return;
    var t = c.currentTime, g = c.createGain(); g.gain.value = .0;
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = .7;
    var trem = c.createGain(); trem.gain.value = .5;
    var lfo = c.createOscillator(); lfo.frequency.value = 7.5; var lg = c.createGain(); lg.gain.value = .5;
    lfo.connect(lg); lg.connect(trem.gain);
    var oscs = [220, 233.08, 110.5].map(function (f, i) { var o = c.createOscillator(); o.type = i === 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f; o.detune.value = (i - 1) * 6; o.connect(lp); o.start(t); return o; });
    lp.connect(trem); trem.connect(g); g.connect(S.out); lfo.start(t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + 1.5);
    S.pad = { g: g, oscs: oscs.concat([lfo]) };
  };
  var padOff = function (c) {
    if (!S.pad) return; var p = S.pad, t = c.currentTime; S.pad = null;
    try { p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value, t); p.g.gain.linearRampToValueAtTime(0, t + 1.2); p.oscs.forEach(function (o) { o.stop(t + 1.3); }); } catch (e) { note(e); }
  };
  var bass = function (c, t, f, acc) {
    var o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 6;
    lp.frequency.setValueAtTime(acc ? 900 : 520, t); lp.frequency.exponentialRampToValueAtTime(140, t + .16);
    var g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(acc ? .2 : .14, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + .18);
    o.connect(lp); lp.connect(g); g.connect(S.out); o.start(t); o.stop(t + .2); S.notes++;
  };
  var thump = function (c, t, lvl) {
    var o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(78, t); o.frequency.exponentialRampToValueAtTime(38, t + .12);
    var g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + .22);
    o.connect(g); g.connect(S.out); o.start(t); o.stop(t + .25); S.notes++;
  };
  var hat = function (c, t) {
    var n = Math.floor(c.sampleRate * .05), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = c.createBufferSource(); s.buffer = b; var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6500;
    var g = c.createGain(); g.gain.value = .05; s.connect(hp); hp.connect(g); g.connect(S.out); s.start(t);
  };
  var schedule = function (c) {
    var ahead = c.currentTime + .35;
    if (S.next < c.currentTime) S.next = c.currentTime + .05;
    while (S.next < ahead) {
      var i = S.step % 8, t = S.next;
      bass(c, t, BASS[i], i === 0 || i === 3);
      if (i === 0) { thump(c, t, .55); thump(c, t + .17, .38); }   // heartbeat on every bar
      if (i % 2 === 1) hat(c, t);
      S.step++; S.next += STEP;
    }
  };
  var duck = function (c, on) {
    try {
      var bus = typeof window.__musicBus === 'function' ? window.__musicBus(c) : null; if (!bus) return;
      var v = pref('musVol', .8), t = c.currentTime;
      // the layer rides on the same bus, so the layer itself is lifted by 1/DUCK to keep its own level
      bus.gain.setTargetAtTime(on ? v * DUCK : v, t, .4);
      if (S.out) S.out.gain.setTargetAtTime(on ? 1 / DUCK : 0, t, on ? .35 : .5);
      S.ducked = on;
    } catch (e) { note(e); }
  };
  var danger = function (g) {
    if (!g || g.over || !g.local) return '';
    var u = g.local.unit;
    if (u && !u.dead && u.mhp > 0) { var f = u.hp / u.mhp; if (f < (S.on && S.why === 'hp' ? .45 : .3)) return 'hp'; }
    try {
      var lt = g.local.team != null ? g.local.team : (u ? u.team : 0);
      var core = (g.structs || []).find(function (s) { return s.kind === 'core' && s.team === lt; });
      if (core && !core.dead && core.mhp > 0 && core.hp / core.mhp < .35) return 'core';
    } catch (e) { note(e); }
    return '';
  };
  var tick = function () {
    var c = getC(); if (!c || c.state !== 'running') return;
    var g = getG(), on = pref('sfx', true) && pref('mus', true) !== false && !window.__crisisOff;
    var menu = document.getElementById('menu'); var menuVis = menu && getComputedStyle(menu).display !== 'none';
    var why = S.forced != null ? S.forced : (on && !menuVis ? danger(g) : '');
    if (why && !S.on) { build(c); S.on = true; S.why = why; S.since = c.currentTime; S.step = 0; S.next = c.currentTime + .05; padOn(c); duck(c, true); }
    else if (!why && S.on) { S.on = false; S.why = ''; padOff(c); duck(c, false); }
    else if (why) S.why = why;
    if (S.on) schedule(c);
  };
  var rms = function () {
    if (!S.an) return 0; var a = new Float32Array(S.an.fftSize); S.an.getFloatTimeDomainData(a);
    var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * a[i]; return Math.sqrt(s / a.length);
  };
  setInterval(function () { try { tick(); } catch (e) { note(e); } }, 100);
  window.__crisis = {
    stat: function () { var bus = null; try { bus = S.c && window.__musicBus(S.c).gain.value; } catch (e) {} return { on: S.on, why: S.why, notes: S.notes, rms: +rms().toFixed(4), out: S.out ? +S.out.gain.value.toFixed(3) : 0, bus: bus == null ? null : +bus.toFixed(3), err: ERR.length }; },
    force: function (v) { S.forced = v === undefined ? null : v; }
  };
})();
