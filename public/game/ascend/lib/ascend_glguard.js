/* ASCEND v4.39 — black-frame guard (user: "왜 자꾸 화면이 불이 꺼진 것처럼 검게 표시되지?")
   Seen in a live faction battle: the HUD kept drawing but the 3D battlefield was pure black while the graphics context was fine;
   drawing the same scene without the glow (post-processing) chain showed it normally. So the glow chain can get stuck producing black.
   Every ~2 s this guard reads 5 pixels of the finished frame. If all are black, the next frame is drawn straight (no glow) and read
   again; if that one shows the battlefield, the glow chain is the culprit → it is switched off for the rest of the match (the picture
   stays, only the soft glow is lost). Cost: 5 one-pixel reads every 2 s. */
(function () {
  'use strict';
  var PTS = [[.5, .5], [.3, .35], [.7, .35], [.3, .7], [.7, .7]], px = new Uint8Array(4), n = 0, suspect = 0, fixes = 0, matchG = null;
  /* v4.98: every pixel read makes the graphics chip finish all queued work before the game may continue (a visible hitch on phones).
     It was 5 reads every 2 s for the whole match. Now: 2 reads per look, and after 3 clean looks in a match the guard only looks every 10 s. */
  var clean = 0, gap = 120;
  var dark = function (gl) { var w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, s = 0;
    for (var i = 0; i < 2; i++) { gl.readPixels(Math.floor(w * PTS[i][0]), Math.floor(h * PTS[i][1]), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); s += px[0] + px[1] + px[2]; if (s >= 6) break; }
    return s < 6; };
  /* the real culprit: one invalid pixel (NaN / infinite brightness from an effect; phone GPUs make these) enters the glow chain,
     the blur spreads it over the whole screen and the final picture turns black. Clean every pixel before it enters the glow. */
  var nanFix = function (b) { if (!b || b.__nanFix || !b.materialHighPassFilter) return; var m = b.materialHighPassFilter, k = 'vec4 texel = texture2D( tDiffuse, vUv );';
    if (m.fragmentShader.indexOf(k) < 0) return; m.fragmentShader = m.fragmentShader.replace(k, k + ' if ( any( isnan( texel ) ) || any( isinf( texel ) ) ) texel = vec4( 0.0 ); texel = clamp( texel, 0.0, 64.0 );'); m.needsUpdate = true; b.__nanFix = 1; };
  var hook = function () {
    var R0 = window.R3; try { if (R0) nanFix(R0.bloom); if (window.__perf && window.__perf.lite) nanFix(window.__perf.lite.bloom); } catch (e) { }
    var R = window.R3; if (!R || !R.ready || typeof R.draw !== 'function' || R.draw.__gg) return;
    var dr = R.draw; R.draw = function () {
      var useC = this.composer && !this.composerOff;
      try { if (typeof G !== 'undefined' && G !== matchG) { matchG = G; clean = 0; gap = 120; if (this.__ggOff && G) { this.composerOff = false; this.__ggOff = 0; } } } catch (e) { }
      if (suspect === 1 && useC) {           // second look: draw without the glow chain and compare
        suspect = 0; this.skyG && this.skyG.position.copy(this.cam.position); this.r.setRenderTarget(null); this.r.render(this.scene, this.cam);
        try { var gl = this.r.getContext(); if (!dark(gl)) { fixes++; this.composerOff = true; this.__ggOff = 1; window.__blackFix = { n: fixes, t: Date.now(), why: 'glow chain drew black; switched to direct drawing for this match' }; } } catch (e) { }
        return;
      }
      var r = dr.apply(this, arguments);
      if (!useC || ++n < gap) return r; n = 0;
      try { if (document.hidden || !(typeof G !== 'undefined' && G && !G.over)) return r; var gl2 = this.r.getContext(); if (gl2.isContextLost()) return r; if (dark(gl2)) { suspect = 1; clean = 0; gap = 120; } else if (++clean >= 3) gap = 600; } catch (e) { }
      return r;
    };
    R.draw.__gg = 1;
  };
  setInterval(function () { try { hook(); } catch (e) { } }, 700);
})();
