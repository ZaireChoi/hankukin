/* ASCEND v5.47 - boss entrance (independent file)
   Checklist fun 8: "boss entrance (name + camera)".
   Before: when a story / quest / field boss appeared mid-battle, the announce() call was turned into a
   small text pop (index.html v-patch at the bottom: in battle after 5 s every announce becomes a pop),
   so a boss arrived with one line of text and nothing else.
   v5.36 (lib/ascend_lore.js) already shows a name card (#loreBoss, left side), a sting sound and Sera's
   radio hint, but the camera never moved, so the boss itself was usually off screen.
   Now, the first time an enemy unit with u.boss appears (once per unit, at most one intro every 12 s):
   - the 3D camera swings over to the boss (blended on top of R3.updCam, eased in and out) and returns
   - letterbox bars slide in with a red WARNING strip near the bottom (about 2.6 s, pointer-events none);
     the name stays on the lore card so it is not shown twice
   - a short slow-motion (uses the game's own G.slowT / G.slowK; skipped in network play)
   - a deep boom + rumble under the lore sting (WebAudio, no files)
   Off switch: window.__bossintroOff = 1. Swallowed errors: window.__bossintroErr.
   Counter: window.__bossintroN. Test hook: window.__bossintroPlay(unit) (unit optional = nearest boss). */
(function () {
  'use strict';
  if (window.__bossintroHk) return; window.__bossintroHk = 1;
  var ERR = window.__bossintroErr = window.__bossintroErr || [];
  var N = window.__bossintroN = window.__bossintroN || { n: 0, last: '' };
  var note = function (tag, e) { try { if (ERR.length < 30) ERR.push(tag + ': ' + String(e && e.stack || e).slice(0, 220)); } catch (_) {} };
  var off = function () { return !!window.__bossintroOff; };
  var g = function () { try { return typeof G !== 'undefined' ? G : null; } catch (e) { return null; } };
  var LL = function (k, en) { try { return typeof L === 'function' ? L(k, en) : k; } catch (e) { return k; } };
  var TX = function (o) { try { return typeof tx === 'function' ? tx(o) : (o && (o.ko || o)) || ''; } catch (e) { return ''; } };
  var DUR = 2.6;               // seconds of the whole intro
  var ST = { u: null, t0: 0, lastAt: -99 };
  var now = function () { return performance.now() / 1000; };

  // ---------- name / sub line ----------
  var info = function (u) {
    var n = '', s = '';
    try { var M = (typeof MONS !== 'undefined') ? MONS : null; var m = M && (M[u.mon] || M[u.cls]); if (m) { n = TX(m.n); if (m.w && TX(m.w) && TX(m.w) !== '???' && TX(m.w) !== '없음') s = LL('약점: ', 'Weak point: ') + TX(m.w); else if (m.hab) s = TX(m.hab); } } catch (e) { note('mon', e); }
    try { if (!n && typeof CL !== 'undefined' && CL[u.cls]) n = TX(CL[u.cls].n); } catch (e) { note('cl', e); }
    n = String(n || LL('보스', 'BOSS')).replace(/^[\u2605\u2726\s]+/, '');
    return { n: n, s: s };
  };

  // ---------- overlay ----------
  var css = function () {
    if (document.getElementById('bossIntroCss')) return;
    var st = document.createElement('style'); st.id = 'bossIntroCss';
    st.textContent =
      '#bossIntro{position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden}' +
      '#bossIntro .bar{position:absolute;left:0;right:0;height:11vh;background:#000;transition:transform .35s cubic-bezier(.2,.8,.2,1)}' +
      '#bossIntro .bar.t{top:0;transform:translateY(-100%)}#bossIntro .bar.b{bottom:0;transform:translateY(100%)}' +
      '#bossIntro.on .bar{transform:none}' +
      '#bossIntro .band{position:absolute;left:0;right:0;bottom:calc(11vh + 4px);transform:scaleY(0);transition:transform .3s cubic-bezier(.2,.8,.2,1) .12s;' +
      'background:linear-gradient(90deg,rgba(40,0,6,0) 0%,rgba(60,4,10,.78) 18%,rgba(60,4,10,.78) 82%,rgba(40,0,6,0) 100%);padding:clamp(6px,1.6vh,14px) 0;text-align:center}' +
      '#bossIntro.on .band{transform:scaleY(1)}' +
      '#bossIntro .stripe{height:clamp(5px,1.1vh,9px);background:repeating-linear-gradient(-45deg,#ff3b4a 0 12px,rgba(0,0,0,0) 12px 24px);opacity:.85;animation:biSlide .6s linear infinite}' +
      '@keyframes biSlide{from{background-position:0 0}to{background-position:34px 0}}' +
      '#bossIntro .w{font:700 clamp(11px,2.2vh,16px) Rajdhani,sans-serif;letter-spacing:.5em;color:#ff6b74;margin:clamp(3px,.9vh,8px) 0;animation:biBlink .5s steps(2) infinite}' +
      '@keyframes biBlink{50%{opacity:.35}}' +
      '#bossIntro .n{font:900 clamp(26px,7.4vh,60px)/1.08 "Noto Sans KR",Rajdhani,sans-serif;color:#fff;letter-spacing:.06em;text-shadow:0 0 18px rgba(255,60,80,.75),0 2px 0 #000;' +
      'transform:scale(1.35);opacity:0;transition:transform .45s cubic-bezier(.2,.9,.25,1) .22s,opacity .3s .22s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:92vw;margin:0 auto}' +
      '#bossIntro.on .n{transform:none;opacity:1}' +
      '#bossIntro .s{font:600 clamp(11px,2.4vh,17px) "Noto Sans KR",sans-serif;color:#ffd0d4;margin:clamp(2px,.6vh,6px) 0 clamp(3px,.9vh,8px);opacity:0;transition:opacity .4s .5s}' +
      '#bossIntro.on .s{opacity:.95}' +
      '#bossIntro.out{opacity:0;transition:opacity .4s}';
    document.head.appendChild(st);
  };
  var show = function (u) {
    css();
    var old = document.getElementById('bossIntro'); if (old) old.remove();
    var I = info(u), ov = document.createElement('div'); ov.id = 'bossIntro';
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    ov.innerHTML = '<div class="bar t"></div><div class="bar b"></div><div class="band"><div class="stripe"></div><div class="w">WARNING · ' + esc(LL('보스 출현', 'BOSS APPROACHING')) + '</div><div class="stripe"></div></div>';
    document.body.appendChild(ov); void ov.offsetWidth; ov.classList.add('on');
    setTimeout(function () { ov.classList.add('out'); }, (DUR - .4) * 1000);
    setTimeout(function () { if (ov.isConnected) ov.remove(); }, DUR * 1000 + 100);
    N.last = I.n;
  };

  // ---------- sound ----------
  var sound = function () {
    try {
      if (typeof P !== 'undefined' && P && P.sfx === false) return;
      if (typeof SFX === 'undefined') return; if (!SFX.ctx) SFX.init(); var c = SFX.ctx; if (!c) return;
      var t = c.currentTime, out = c.createGain(); out.gain.value = .55; out.connect(c.destination);
      var tone = function (type, f0, f1, at, len, vol, lp) {
        var o = c.createOscillator(), gg = c.createGain(), fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp || 1400;
        o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + at + len);
        gg.gain.setValueAtTime(.0001, t + at); gg.gain.exponentialRampToValueAtTime(vol, t + at + .04); gg.gain.setValueAtTime(vol, t + at + len * .7); gg.gain.exponentialRampToValueAtTime(.0001, t + at + len);
        o.connect(fl).connect(gg).connect(out); o.start(t + at); o.stop(t + at + len + .05);
      };
      // two low siren notes
      // deep boom when the name lands
      tone('sine', 120, 34, .22, 1.1, .5, 400); tone('triangle', 62, 30, .22, 1.3, .32, 300);
      // rumble
      var len = 1.6, b = c.createBuffer(1, Math.floor(c.sampleRate * len), c.sampleRate), a = b.getChannelData(0); for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      var s = c.createBufferSource(); s.buffer = b; var fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 160; var gg = c.createGain();
      gg.gain.setValueAtTime(.0001, t + .2); gg.gain.exponentialRampToValueAtTime(.45, t + .35); gg.gain.exponentialRampToValueAtTime(.0001, t + .2 + len);
      s.connect(fl).connect(gg).connect(out); s.start(t + .2); s.stop(t + .2 + len);
    } catch (e) { note('sound', e); }
  };

  // ---------- camera: blend toward the boss on top of the normal camera ----------
  var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  var weight = function () {
    if (!ST.u) return 0; var k = now() - ST.t0; if (k > DUR) { ST.u = null; return 0; }
    return Math.min(ease(k / .45), ease((DUR - k) / .55)) * .9;
  };
  var hookCam = function () {
    try {
      var R = window.R3; if (!R || typeof R.updCam !== 'function' || R.updCam.__bi) return;
      var o = R.updCam, f = function (dt, nw, inf) {
        var r = o.apply(this, arguments);
        try {
          var w = off() ? 0 : weight(), b = ST.u, GG = g();
          if (w > 0 && b && GG && !b.dead && this.cam && this.cam.position && this.camT) {
            var th = 0; try { th = typeof unitH === 'function' ? unitH(b) : 0; } catch (e) {}
            var me = GG.local && GG.local.unit, dx = 0, dz = 1;
            if (me) { var ax = me.x - b.x, az = me.y - b.y, d = Math.hypot(ax, az) || 1; dx = ax / d; dz = az / d; }
            var D = Math.max(320, Math.min(900, (b.r || 40) * 7));
            var V = this.camP.constructor, pos = new V(b.x + dx * D, th + D * .5, b.y + dz * D), look = new V(b.x, th + (b.r || 40) * .6, b.y);
            // move the camera's own target (not just the picture): unit culling, LOD and effects follow camT,
            // and once the intro ends the normal camera lerp carries it back to the player smoothly
            this.camP.lerp(pos, w); this.camT.lerp(look, w);
            this.cam.position.copy(this.camP); this.cam.lookAt(this.camT);
          }
        } catch (e) { note('cam', e); }
        return r;
      };
      f.__bi = 1; R.updCam = f;
    } catch (e) { note('hook', e); }
  };

  // ---------- start ----------
  var play = function (u) {
    var GG = g(); if (!GG || !u) return false;
    ST.u = u; ST.t0 = now(); ST.lastAt = ST.t0; N.n++;
    show(u); sound();
    try { var net = (typeof NET !== 'undefined' && NET && (NET.mode === 'host' || NET.mode === 'client')); if (!net && !GG.client) { GG.slowT = Math.max(GG.slowT || 0, 1.1); GG.slowK = .35; } } catch (e) { note('slow', e); }
    try { if (typeof cam !== 'undefined' && cam) cam.shake = Math.max(cam.shake || 0, 7); } catch (e) {}
    return true;
  };
  window.__bossintroPlay = function (u) {
    var GG = g(); if (!GG) return false;
    if (!u) { for (var i = 0; i < GG.units.length; i++) { var x = GG.units[i]; if (x.boss && !x.dead) { u = x; break; } } }
    return play(u);
  };
  var tick = function () {
    try {
      hookCam();
      var GG = g(); if (off() || !GG || GG.over || !GG.local || !GG.units) return;
      var me = GG.local, team = me.team != null ? me.team : (me.unit && me.unit.team);
      for (var i = 0; i < GG.units.length; i++) {
        var u = GG.units[i]; if (!u || !u.boss || u._bossIn || u.dead) continue; u._bossIn = 1;
        if (u.team === team) continue;
        if ((GG.t || 0) < 1.5 || now() - ST.lastAt < 12) continue;      // a boss already there at the start / two bosses at once: one intro
        var rc = document.getElementById('rdyCard');                     // still on the launch card
        if (rc && rc.style.display !== 'none' && rc.getClientRects().length && +(getComputedStyle(rc).opacity) > .5) continue;
        play(u); break;
      }
    } catch (e) { note('tick', e); }
  };
  setInterval(tick, 120);
})();
