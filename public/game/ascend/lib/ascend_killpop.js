/* ASCEND v5.42 - kill reward number pops out of the destroyed enemy (independent file)
   Checklist fun 19: "kill reward number pops out".
   Before: a kill only added a small text line in the HUD feed ("+100 kill ...");
   nothing appeared at the place where the enemy was destroyed.
   Now (local player only): when my kill count goes up, a big gold "+score" number springs out
   of the destroyed enemy (scale 0.5 -> 1.4 -> 1.0 in 0.25 s, then floats up and fades).
   In hunt mode the credit gain (◆) appears as a second, smaller cyan number under it.
   Bosses / elites get a bigger number.
   Detection: polled every animation frame (killUnit / giveScore live inside the module):
   G.local.k going up + the nearest enemy that died / vanished in the last 0.8 s.
   Off switch: window.__killpopOff = 1. Swallowed errors: window.__killpopErr.
   Counter: window.__killpopN.\n   Note: the game trims G.texts to the newest 4 every step; my numbers run on their own clock and are put back. */
(function () {
  'use strict';
  if (window.__killpopHk) return; window.__killpopHk = 1;
  var ERR = window.__killpopErr = window.__killpopErr || [];
  var N = window.__killpopN = window.__killpopN || { kills: 0, cred: 0, last: '' };
  var note = function (tag, e) { try { if (ERR.length < 30) ERR.push(tag + ': ' + String(e && e.stack || e).slice(0, 220)); } catch (_) {} };
  var lastG = null, lastK = 0, lastS = 0, lastC = null, seen = new Map(), gone = [], mine = [];
  var getG = function () { try { return window.__ascend && window.__ascend.G; } catch (e) { return null; } };
  var cred = function () { try { var r = window.__rpgF && window.__rpgF.R && window.__rpgF.R(); return r && typeof r.cred === 'number' ? r.cred : null; } catch (e) { return null; } };
  var fmt = function (n) { n = Math.round(n); return n >= 10000 ? (n / 1000).toFixed(1) + 'k' : String(n); };

  var push = function (G, e, txt, col, sz, dh, life) {
    if (!G.texts || G.texts.length > 90) return;
    var t = { h: e.h + dh, x: e.x, y: e.y, txt: txt, c: col, l: life, L: life, sz: sz * .5, kp: sz, t0: performance.now() };
    G.texts.push(t); mine.push(t);
  };

  var tick = function () {
    try {
      var G = getG();
      if (!G || !G.local || !G.units) { lastG = null; return; }
      var loc = G.local;
      if (G !== lastG) { lastG = G; lastK = loc.k || 0; lastS = loc.score || 0; lastC = cred(); seen = new Map(); gone = []; mine = []; }
      var now = performance.now(), team = loc.team;
      // enemies that died or vanished since the last frame -> "gone" list (kept 0.8 s; kill credit can lag a frame or two)
      seen.forEach(function (p, u) { if (u.dead || G.units.indexOf(u) < 0) { p.t = now; gone.push(p); seen.delete(u); } });
      for (var q = 0; q < G.units.length; q++) {
        var v = G.units[q];
        if (!v || v.dead || v.team === team) continue;
        var e0 = seen.get(v); if (!e0) { e0 = { u: v }; seen.set(v, e0); }
        e0.x = v.x; e0.y = v.y; e0.h = (v.z || 0) + (v.r || 20) * 1.6 + 24; e0.big = !!(v.boss || v.elite || v.named || (v.r || 0) > 60);
      }
      while (gone.length && now - gone[0].t > 800) gone.shift();
      var k = loc.k || 0, s = loc.score || 0, c = cred();
      if (k > lastK && !window.__killpopOff) {
        // the enemy that died / vanished in the last 0.8 s (not used yet), nearest to my unit
        var me = loc.unit, best = null, bd = 1e18, bi = -1;
        for (var i = 0; i < gone.length; i++) {
          var p = gone[i];
          var d = me ? (p.x - me.x) * (p.x - me.x) + (p.y - me.y) * (p.y - me.y) : 0;
          if (d < bd) { bd = d; best = p; bi = i; }
        }
        if (best) gone.splice(bi, 1);
        if (best) {
          var gain = s - lastS, big = best.big;
          if (gain > 0) push(G, best, '+' + fmt(gain), big ? '#ffb300' : '#ffd166', big ? 36 : 27, 22, 1.5);
          N.kills++; N.last = (best.u.cls || '?') + ' +' + gain;
          if (c != null && lastC != null && c > lastC) { push(G, best, '\u25C6+' + fmt(c - lastC), '#7df9ff', big ? 24 : 19, 0, 1.5); N.cred++; }
        }
      }
      lastK = k; lastS = s; lastC = c;
      // spring scale for my numbers: 0.5 -> 1.4 (0.12 s) -> 1.0 (0.25 s)
      for (var j = mine.length - 1; j >= 0; j--) {
        var t = mine[j];
        // own clock: the game keeps only the newest 4 world texts (v3.29 trim), so a kill number pushed out by
        // damage numbers is put back until its own life time ends
        t.l = t.L - (now - t.t0) / 1000;
        if (t.l <= 0) { mine.splice(j, 1); continue; }
        if (G.texts.indexOf(t) < 0) { G.texts.push(t); N.back = (N.back || 0) + 1; }
        var a = t.L - t.l, f = a < .12 ? .5 + .9 * (a / .12) : a < .25 ? 1.4 - .4 * ((a - .12) / .13) : 1;
        t.sz = Math.round(t.kp * f);
      }
    } catch (e) { note('tick', e); }
  };
  var loop = function () { tick(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();
