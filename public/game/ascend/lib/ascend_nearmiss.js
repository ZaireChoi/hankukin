/* ASCEND v4.87 — "so close" lines on the battle result (score loop item: near-miss on the result screen, reference Diablo 4 / Hades).
   Shows at most two short lines right under the stat tiles: one death short of a flawless run, a few kills short of the personal best
   (or a new best), a few points short of first place. Personal best kills are kept per device. */
(function () {
  'use strict';
  var L2 = function (ko, en) { try { return (typeof LANG !== 'undefined' && LANG !== 'ko') ? en : ko; } catch (e) { return ko; } };
  var hook = function () {
    if (window.__nmHk || typeof showResult !== 'function') return; window.__nmHk = 1; var sr = showResult;
    showResult = function (w, rows, mySid, myTeam) {
      var r = sr.apply(this, arguments);
      try {
        var me = (rows || []).find(function (x) { return x[0] === mySid; }); var b = document.getElementById('rsBody'); if (!me || !b || b.querySelector('.nmBox')) return r;
        var kills = me[3] | 0, deaths = me[4] | 0, score = me[6] | 0, lines = [];
        var all = rows.slice().sort(function (a, c) { return c[6] - a[6]; }), rank = all.findIndex(function (x) { return x[0] === mySid; }) + 1;
        var best = 0; try { best = +(localStorage.getItem('ascBestK') || 0); } catch (e) { }
        if (kills > best && kills > 0) { lines.push(L2('개인 최고 격추 경신! ' + best + ' → ' + kills, 'New personal best: ' + best + ' → ' + kills + ' kills')); try { localStorage.setItem('ascBestK', String(kills)); } catch (e) { } }
        else if (best > 0 && best - kills <= 12 && best > kills) lines.push(L2('개인 최고 격추까지 ' + (best - kills) + '기 남았습니다 (' + best + ')', (best - kills) + ' kills short of your best (' + best + ')'));
        if (deaths === 1) lines.push(L2('한 번만 덜 격파됐으면 무사망 기록이었습니다', 'One fewer loss and it would have been flawless'));
        if (rank === 2 && all[0]) { var gap = (all[0][6] | 0) - score; if (gap > 0 && gap <= Math.max(150, score * .25)) lines.push(L2('1위까지 점수 ' + gap + ' 차이', gap + ' points short of first place')); }
        if (!lines.length) return r;
        var box = document.createElement('div'); box.className = 'nmBox';
        box.style.cssText = 'margin:8px auto 2px;display:flex;flex-direction:column;gap:4px;align-items:center;font:800 14px "Noto Sans KR",sans-serif';
        box.innerHTML = lines.slice(0, 2).map(function (t) { return '<div style="padding:5px 14px;border-radius:99px;background:linear-gradient(90deg,rgba(255,209,102,.18),rgba(255,209,102,.05));border:1px solid rgba(255,209,102,.45);color:#ffe08a">' + t + '</div>'; }).join('');
        var tiles = b.querySelector('.tiles'); if (tiles && tiles.parentNode) tiles.parentNode.insertBefore(box, tiles.nextSibling); else b.insertBefore(box, b.firstChild);
      } catch (e) { }
      return r;
    };
  };
  // toasts that arrive on the result screen (blueprints, unlocks) used to sit on top of the title line: move them to the bottom there
  var st = document.createElement('style'); st.textContent = 'body.rsOn #toast{top:auto!important;bottom:9vh!important}'; document.head.appendChild(st);
  setInterval(function () { try { hook(); var b = document.getElementById('rsBody'), on = !!(b && b.offsetParent !== null); document.body.classList.toggle('rsOn', on); } catch (e) { } }, 300);
})();
