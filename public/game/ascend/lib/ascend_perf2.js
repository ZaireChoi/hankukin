/* ASCEND v4.85 — frame-time work for the 60-unit battles (user 12-01: performance to 99).
   Measured on v4.84 (60 units, PC): game step 6.3 ms + scene update 9.6 ms + GPU draw 13.9 ms = 32 ms a frame (about 31 fps).
   1) Units outside the camera view are not re-posed every frame: their animation/effects tick 4 times a second with the gathered time
      (three.js already skips drawing them; the skeleton, mixers and effect ticks were the cost).
   2) Particles: a soft cap that scales with the frame rate, so a big explosion chain cannot snowball into slow frames. */
(function () {
  'use strict';
  var fr = null, mat = null, sph = null, lastF = -1;
  var inView = function (u) {
    var R = window.R3; if (!R || !R.cam || !window.THREE) return true;
    if (R.fno !== lastF) { lastF = R.fno; var T = window.THREE; if (!fr) { fr = new T.Frustum(); mat = new T.Matrix4(); sph = new T.Sphere(); }
      R.cam.updateMatrixWorld(); mat.multiplyMatrices(R.cam.projectionMatrix, R.cam.matrixWorldInverse); fr.setFromProjectionMatrix(mat); }
    var h = 0; try { h = unitH(u); } catch (e) { }
    sph.center.set(u.x, h + 40, u.y); sph.radius = (u.r || 20) * 3 + 90; return fr.intersectsSphere(sph);
  };
  var hook = function () {
    var R = window.R3; if (!R || typeof R.animate !== 'function' || R.__pf2) return; R.__pf2 = 1; var an = R.animate;
    R.animate = function (e, u, dt, now) {
      try {
        var me = (typeof G !== 'undefined' && G && G.local) ? G.local.unit : null;
        if (u !== me && !u.boss && !inView(u)) { e._pdt = (e._pdt || 0) + dt; if (e._pdt < .25) return; dt = e._pdt; e._pdt = 0; }
        else if (e._pdt) { dt += e._pdt; e._pdt = 0; }
      } catch (er) { }
      return an.call(this, e, u, Math.min(dt, .3), now);
    };
  };
  // soft particle cap: keeps the newest particles when the list gets long and the frame rate is low
  var fps = 60, fn = 0, ft = performance.now();
  var cap = function () { try { if (typeof G === 'undefined' || !G || !G.parts) return; var lim = fps < 40 ? 900 : fps < 50 ? 1300 : 1800; if (G.parts.length > lim) G.parts.splice(0, G.parts.length - lim); } catch (e) { } };
  var tick = function (t) { fn++; if (t - ft > 1000) { fps = fn * 1000 / (t - ft); fn = 0; ft = t; } cap(); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  setInterval(hook, 800); hook();
  window.__pf2 = { inView: inView, get fps() { return fps; } };
})();
