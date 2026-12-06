/* ASCEND v5.45 - phone battle HUD overlaps (landscape phone, height <= 500px, touch layout body.dim)
   Measured at 1008x432 (v5.44 photo cb_p116):
   1) the big "auto battle" button (#autoBtn) sat on top of the radio toggle (#rdTog) and the radio line under it
      -> it moves to the right of the squad button (#sqCmd) on the same row, same height (40px);
         if the radio line ever reaches that row, the row moves below the radio line.
   2) the android button (#andBtn) covered the minimap -> it moves to the left of the minimap, a little smaller (56px, top 34px),
      so it also clears the kill feed line drawn under the minimap (v5.46).
   3) the top-bar squad button "G" (#tSq) covered the enemy team name drawn at the right end of the score bar
      -> it moves to the left of the pause button (#hkPause), over the plain bar.
   (4) the HP plate name/HP number overlap is fixed in index.html itself.)
   5) larger screens (1440x810): the pause button (#hkPause) sat on the enemy team name at the right end of the score bar
      -> it moves to the right of the AUTO / G buttons.
   Switch off: window.__mhudOff = true. Swallowed errors: window.__mhudErr. */
(function () {
  'use strict';
  if (window.__mhudOn) return; window.__mhudOn = 1;
  window.__mhudErr = window.__mhudErr || [];
  var err = function (e) { try { if (window.__mhudErr.length < 20) window.__mhudErr.push(String(e && e.message || e)); } catch (x) {} };
  var css = 'html.mhud body.dim #autoBtn#autoBtn{left:var(--mhAutoL,150px)!important;right:auto!important;top:auto!important;bottom:var(--mhRowB,calc(234px + env(safe-area-inset-bottom)))!important;height:40px!important;min-width:0!important;padding:0 14px!important;font:800 14px/40px "Noto Sans KR",sans-serif!important;border-radius:20px!important}' +
    'html.mhud body.dim #sqCmd#sqCmd{top:auto!important;bottom:var(--mhRowB,calc(234px + env(safe-area-inset-bottom)))!important}' +
    'html.mhud body.dim #andBtn#andBtn{right:var(--mhAndR,140px)!important;top:var(--mhAndT,34px)!important;bottom:auto!important;width:56px!important;height:56px!important}' +
    'html.mhud body.dim #touchUI #tSq#tSq{right:var(--mhGR,calc(50% - 144px))!important;left:auto!important}' +
    'html.mhud2 #hkPause#hkPause{left:var(--mhPzL,50%)!important;transform:none!important}';
  var st = document.createElement('style'); st.id = 'mhudCss'; st.textContent = css; document.head.appendChild(st);
  var root = document.documentElement;
  var vis = function (e) { if (!e || !e.getClientRects().length) return false; var s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  var setV = function (k, v) { if (root.style.getPropertyValue(k) !== v) root.style.setProperty(k, v); };
  var tick = function () {
    try {
      var g = (typeof G !== 'undefined') ? G : (window.__ascend && window.__ascend.G);
      var on = !window.__mhudOff && innerHeight <= 500 && document.body && document.body.classList.contains('dim') && !!(g && g.local && !g.over);
      var big = !window.__mhudOff && innerHeight > 500 && !!(g && g.local && !g.over);
      if (big) {
        var pz2 = document.getElementById('hkPause'), ax = 0;
        ['tAuto', 'tSq'].forEach(function (id) { var e = document.getElementById(id); if (vis(e)) { var r = e.getBoundingClientRect(); if (r.top < 40) ax = Math.max(ax, r.right); } });
        if (vis(pz2) && ax > 0 && ax + 52 < innerWidth) { setV('--mhPzL', Math.round(ax + 8) + 'px'); if (!root.classList.contains('mhud2')) root.classList.add('mhud2'); }
        else if (root.classList.contains('mhud2')) root.classList.remove('mhud2');
      } else if (root.classList.contains('mhud2')) root.classList.remove('mhud2');
      if (!on) { if (root.classList.contains('mhud')) root.classList.remove('mhud'); return; }
      if (!root.classList.contains('mhud')) root.classList.add('mhud');
      var VW = innerWidth, VH = innerHeight;
      // 2) android button left of the minimap (minimap: width 118 on a landscape phone, else 140, 14px from the right edge)
      var PL = false; try { PL = !!(window.__phoneLand && window.__phoneLand()); } catch (e) {}
      setV('--mhAndR', ((PL ? 118 : 140) + 14 + 8) + 'px');
      // 3) G left of the pause button
      var pz = document.getElementById('hkPause');
      if (vis(pz)) { var pr = pz.getBoundingClientRect(); setV('--mhGR', Math.round(VW - pr.left + 6) + 'px'); }
      // 1) auto button beside the squad button; keep the row clear of the radio line
      var sq = document.getElementById('sqCmd'), rd = document.getElementById('rdTog');
      var sqR = vis(sq) ? sq.getBoundingClientRect() : null;
      setV('--mhAutoL', (sqR ? Math.round(sqR.right + 8) : 12) + 'px');
      var rowB = 234, rowTop = VH - rowB - 40;
      if (vis(rd)) {
        var rr = rd.getBoundingClientRect(), bandT = rr.top, bandB = rr.top + 42;
        if (bandB > rowTop - 4 && bandT < rowTop + 44) { rowTop = Math.round(bandB + 6); rowB = Math.max(96, VH - rowTop - 40); }
      }
      setV('--mhRowB', rowB + 'px');
      window.__mhudN = (window.__mhudN || 0) + 1;
    } catch (e) { err(e); }
  };
  setInterval(tick, 300);
})();
