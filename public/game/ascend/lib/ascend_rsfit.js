/* ASCEND v5.37 - result screen fits one screen (independent file, no wrapping of game functions)
   Problem (measured 1440x810): the result panel (#result .panel, 840px wide) was 1094px tall, so the
   TOP 10 table sat at the very bottom edge and "this battle" + the play-again / menu buttons were below
   the fold (needed scrolling). On a wide screen there is plenty of room left and right.
   Fix: when the panel overflows on a landscape screen, split #rsBody into two columns
   (left: title, tiles, rewards, rank, battle log, buttons / right: TOP 10 table), tighten spacing,
   keep clear of the fixed side card (#rc348) at bottom-right, and zoom down only what still overflows.
   Off switch: window.__rsfitOff = 1. Swallowed errors: window.__rsfitErr. Last measure: window.__rsfitLast. */
(function () {
  'use strict';
  var ERR = window.__rsfitErr = window.__rsfitErr || [];
  var note = function (tag, e) { try { if (ERR.length < 20) ERR.push(tag + ': ' + String(e && e.stack || e).slice(0, 200)); } catch (_) {} };
  var css = function () {
    if (document.getElementById('rsfitCss')) return;
    var s = document.createElement('style'); s.id = 'rsfitCss';
    s.textContent =
      '#result.rsfOn{align-items:center}' +
      '#result.rsfOn .panel{max-width:none;width:min(1240px,var(--rsfW,96vw));box-sizing:border-box;padding:clamp(10px,2.2vh,20px) clamp(12px,1.8vw,24px)}' +
      '#rsBody.rsfOn{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);gap:0 clamp(12px,2vw,26px);align-items:start}' +
      '#rsBody.rsfOn .rsfL,#rsBody.rsfOn .rsfR{min-width:0}' +
      '#rsBody.rsfOn .rs-title{font-size:clamp(30px,8vh,60px);line-height:1.05}' +
      '#rsBody.rsfOn .sub{margin-top:2px!important}' +
      '#rsBody.rsfOn .tiles{margin:clamp(4px,1.2vh,10px) 0;gap:6px}' +
      '#rsBody.rsfOn .tiles .tile{padding:clamp(4px,1vh,10px) 4px}' +
      '#rsBody.rsfOn p{margin:clamp(3px,.8vh,8px) 0}' +
      '#rsBody.rsfOn .promo{margin:clamp(3px,.8vh,8px) 0;padding:clamp(4px,1vh,10px) 12px}' +
      '#rsBody.rsfOn h3{margin:clamp(4px,1vh,10px) 0 clamp(3px,.6vh,6px)}' +
      '#rsBody.rsfOn .rsfR h3{margin-top:0}' +
      '#rsBody.rsfOn table td,#rsBody.rsfOn table th{padding:clamp(2px,.55vh,6px) 8px}' +
      '#rsBody.rsfOn .onemore{margin-top:clamp(4px,1vh,10px)}';
    document.head.appendChild(s);
  };
  var visible = function (el) { if (!el) return false; if (el.classList.contains('hidden')) return false; var c = getComputedStyle(el); return c.display !== 'none' && c.visibility !== 'hidden'; };
  var tick = function () {
    try {
      var R = document.getElementById('result'), B = document.getElementById('rsBody');
      if (!R || !B) return;
      if (window.__rsfitOff) { if (R.classList.contains('rsfOn')) undo(R, B); return; }
      if (!visible(R)) return;
      var W = innerWidth, H = innerHeight;
      var L = B.querySelector(':scope > .rsfL'), RT = B.querySelector(':scope > .rsfR');
      if (!L) {
        var tbl = B.querySelector(':scope > table');
        if (!tbl || W / H < 1.3) return;
        if (R.scrollHeight <= R.clientHeight + 4) return;   // already fits: leave it alone
        css();
        L = document.createElement('div'); L.className = 'rsfL';
        RT = document.createElement('div'); RT.className = 'rsfR';
        var h3 = tbl.previousElementSibling && tbl.previousElementSibling.tagName === 'H3' ? tbl.previousElementSibling : null;
        var kids = Array.prototype.slice.call(B.children);
        kids.forEach(function (k) { if (k === tbl || k === h3) RT.appendChild(k); else L.appendChild(k); });
        B.appendChild(L); B.appendChild(RT);
        B.classList.add('rsfOn'); R.classList.add('rsfOn');
        B.style.zoom = '';
      }
      // anything another script appended later goes to the left column (in order)
      Array.prototype.slice.call(B.children).forEach(function (k) { if (k !== L && k !== RT) L.appendChild(k); });
      // keep the panel clear of the fixed side card at bottom-right
      var rc = document.getElementById('rc348'), pad = 0;
      if (rc && visible(rc)) { var q = rc.getBoundingClientRect(); if (q.width > 0 && q.left > W * 0.6) pad = W - q.left + 10; }
      // the panel takes the area left of the card (padding only on the right, so small screens keep their width)
      var wcss = (W - pad - 32) + 'px', pr = pad ? pad + 'px' : '';
      if (R.style.getPropertyValue('--rsfW') !== wcss) R.style.setProperty('--rsfW', wcss);
      if (R.style.paddingRight !== pr) R.style.paddingRight = pr;
      // zoom down only if it still does not fit
      var panel = B.parentElement, ph = panel.getBoundingClientRect().height / (parseFloat(B.style.zoom) || 1);
      var avail = H - 2 * 16, z = Math.max(0.5, Math.min(1, avail / Math.max(1, ph)));
      var zs = z < 0.995 ? z.toFixed(3) : '';
      if (B.style.zoom !== zs) B.style.zoom = zs;
      window.__rsfitLast = { w: W, h: H, panelH: Math.round(panel.getBoundingClientRect().height), zoom: z, pad: Math.round(pad), scroll: R.scrollHeight - R.clientHeight };
    } catch (e) { note('tick', e); }
  };
  var undo = function (R, B) {
    try {
      var L = B.querySelector(':scope > .rsfL'), RT = B.querySelector(':scope > .rsfR');
      [L, RT].forEach(function (c) { if (!c) return; while (c.firstChild) B.insertBefore(c.firstChild, c); c.remove(); });
      B.classList.remove('rsfOn'); R.classList.remove('rsfOn'); B.style.zoom = ''; R.style.paddingRight = '';
    } catch (e) { note('undo', e); }
  };
  setInterval(tick, 250);
})();
