/* ASCEND v4.05 — PILOT DOSSIER (파일럿): replaces the old infantry paint screen (user 2026-11-24: "the character screen is crude").
   A military personnel file in the same visual language as the hangar: rank insignia, callsign, level and rank path,
   service record, the frame in service and the LINK partner, and the full 21-step rank ladder with the frame licences on it.
   Opens from the lobby dock "파일럿" button. */
(function () {
  'use strict';
  var A = function () { return window.__A; };
  var EN = function () { return typeof LANG !== 'undefined' && LANG === 'en'; };
  var L2 = function (k, e) { return EN() ? e : k; };
  var tx2 = function (o) { return o ? (EN() ? o.en : o.ko) || o.ko : ''; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); };
  var rkName = function (i) { try { return rankName(i); } catch (e) { return 'R' + i; } };
  var LIC = { 2: 1, 4: 2, 7: 3, 10: 4, 15: 5 }; // rank -> frame grade it licenses
  // ------------------------------------------------------------------ insignia (SVG, drawn per rank)
  var insignia = function (rk, sz) {
    var s = sz || 64, g = '#ffd166', w = '#e8eef7', parts = '';
    var chev = function (n, y0) { for (var i = 0; i < n; i++) { var y = y0 + i * 9; parts += '<path d="M14 ' + (y + 8) + ' L32 ' + y + ' L50 ' + (y + 8) + '" stroke="' + g + '" stroke-width="5" fill="none" stroke-linejoin="round"/>'; } };
    var star = function (cx, cy, r) { var p = ''; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); } parts += '<path d="' + p + 'Z" fill="' + g + '"/>'; };
    var dia = function (cx, cy, r) { parts += '<path d="M' + cx + ' ' + (cy - r) + ' L' + (cx + r * .7) + ' ' + cy + ' L' + cx + ' ' + (cy + r) + ' L' + (cx - r * .7) + ' ' + cy + 'Z" fill="' + w + '"/>'; };
    if (rk === 0) parts += '<rect x="22" y="26" width="20" height="12" rx="2" fill="none" stroke="' + g + '" stroke-width="3"/>';
    else if (rk <= 4) chev(rk, 18);
    else if (rk <= 9) { chev(3, 12); var arcs = rk - 6; for (var i = 0; i <= arcs; i++) parts += '<path d="M16 ' + (40 + i * 7) + ' Q32 ' + (48 + i * 7) + ' 48 ' + (40 + i * 7) + '" stroke="' + g + '" stroke-width="4" fill="none"/>'; }
    else if (rk <= 12) { var n = rk - 9; for (var j = 0; j < n; j++) parts += '<rect x="' + (32 - n * 7 + j * 14 + 2) + '" y="18" width="10" height="28" rx="2" fill="' + w + '"/>'; }
    else if (rk <= 15) { var n2 = rk - 12; for (var k = 0; k < n2; k++) dia(32 - (n2 - 1) * 9 + k * 18, 32, 13); }
    else { var n3 = rk - 15; for (var q = 0; q < n3; q++) star(32 - (n3 - 1) * 6.5 + q * 13, 32, n3 > 3 ? 7 : 10); }
    return '<svg viewBox="0 0 64 64" width="' + s + '" height="' + s + '">' + parts + '</svg>';
  };
  window.__insignia = insignia;
  // v4.57 — rebuilt like the Honkai: Star Rail character screen: left tab rail, hero in the centre, one info pane on the right,
  // one primary button bottom-right. Everything fits one screen (no vertical or sideways scrolling), no emoji.
  var IC = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    sum: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/></svg>',
    rec: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    rank: '<svg viewBox="0 0 24 24"><path d="M5 9l7-4 7 4M5 14l7-4 7 4M5 19l7-4 7 4"/></svg>'
  };
  var css = function () {
    if (document.getElementById('pdCss2')) return; var s = document.createElement('style'); s.id = 'pdCss2';
    s.textContent =
      '#pilotDos{position:fixed;inset:0;z-index:9000;color:#e9eef8;font-family:inherit;overflow:hidden;background:linear-gradient(90deg,rgba(5,8,15,.95) 0%,rgba(5,8,15,.8) 30%,rgba(5,8,15,.74) 55%,rgba(5,8,15,.92) 78%,rgba(5,8,15,.97) 100%),linear-gradient(0deg,rgba(5,8,15,.9),transparent 40%),url(bg/hangar.jpg) center 30%/cover #070b16;' +
      'padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));' +
      'display:grid;grid-template-columns:clamp(84px,9vw,128px) minmax(0,1fr) clamp(268px,30vw,420px);grid-template-rows:clamp(38px,8vh,56px) minmax(0,1fr);gap:clamp(8px,1.6vh,16px) clamp(10px,1.4vw,22px);box-sizing:border-box}' +
      '#pilotDos *{box-sizing:border-box}#pilotDos svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
      '#pilotDos:before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgba(120,160,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(120,160,255,.05) 1px,transparent 1px);background-size:48px 48px;-webkit-mask-image:radial-gradient(ellipse at 50% 50%,#000 30%,transparent 80%);mask-image:radial-gradient(ellipse at 50% 50%,#000 30%,transparent 80%)}' +
      '#pilotDos .pd-top{grid-column:1/-1;display:flex;align-items:center;gap:12px;position:relative}' +
      '#pilotDos .pd-ib{width:clamp(34px,7vh,44px);height:clamp(34px,7vh,44px);padding:9px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(10,16,30,.6);color:#e9eef8;cursor:pointer;flex:0 0 auto}' +
      '#pilotDos .pd-ib:hover{border-color:#ffd166;color:#ffd166}' +
      '#pilotDos .pd-tt small{display:block;font-size:clamp(9px,1.7vh,11px);letter-spacing:.32em;color:#c9a54e;font-weight:800}#pilotDos .pd-tt b{font-size:clamp(17px,3.6vh,24px);font-weight:900;letter-spacing:.04em}' +
      '#pilotDos .pd-top .pd-ib.x{margin-left:auto}' +
      '#pilotDos .pd-rail{display:flex;flex-direction:column;gap:clamp(6px,1.4vh,10px);position:relative}' +
      '#pilotDos .pd-rail button{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;height:clamp(54px,14vh,76px);border-radius:12px;color:#9fb0cc;font-size:clamp(11px,2.3vh,13px);font-weight:800;border:1px solid transparent;position:relative}' +
      '#pilotDos .pd-rail button i{width:clamp(20px,5vh,26px);height:clamp(20px,5vh,26px);display:block}' +
      '#pilotDos .pd-rail button.on{color:#fff;background:linear-gradient(90deg,rgba(255,209,102,.16),rgba(255,209,102,.03));border-color:rgba(255,209,102,.35)}' +
      '#pilotDos .pd-rail button.on:before{content:"";position:absolute;left:-1px;top:22%;bottom:22%;width:3px;border-radius:3px;background:#ffd166}' +
      '#pilotDos .pd-hero{position:relative;min-height:0;min-width:0;margin-top:calc(-1 * clamp(38px,8vh,56px))}' +
      '#pilotDos .pd-mech{position:absolute;right:2%;bottom:0;height:100%;max-width:62%;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 18px 30px rgba(0,0,0,.6)) drop-shadow(0 0 30px rgba(120,170,255,.18));transition:opacity .4s}' +
      '#pilotDos .pd-glow{position:absolute;right:8%;bottom:2%;width:50%;height:14%;border-radius:50%;background:radial-gradient(ellipse,rgba(120,180,255,.28),transparent 70%)}' +
      '#pilotDos .pd-id{position:absolute;left:0;bottom:clamp(6px,3vh,28px);max-width:56%;display:flex;flex-direction:column;align-items:flex-start;gap:2px}' +
      '#pilotDos .pd-rkrow{display:flex;align-items:center;gap:10px}' +
      '#pilotDos .pd-ins{width:clamp(40px,12vh,72px);height:clamp(40px,12vh,72px);filter:drop-shadow(0 0 12px rgba(255,209,102,.45));flex:0 0 auto}#pilotDos .pd-ins svg{stroke:none}' +
      '#pilotDos .pd-cs{font-size:clamp(24px,7.4vh,52px);font-weight:900;letter-spacing:.03em;line-height:1.05;display:flex;align-items:center;gap:10px;text-shadow:0 2px 12px rgba(0,0,0,.6)}' +
      '#pilotDos .pd-cs button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;width:clamp(26px,5.6vh,34px);height:clamp(26px,5.6vh,34px);padding:6px;border-radius:8px;color:#cfd8ea;background:rgba(10,16,30,.6);border:1px solid rgba(255,255,255,.18)}#pilotDos .pd-cs button svg{width:100%;height:100%}#pilotDos .pd-cs button:hover{color:#ffd166}' +
      '#pilotDos .pd-rk{font-size:clamp(13px,3.2vh,19px);color:#ffd166;font-weight:900}#pilotDos .pd-rk small{display:block;font-size:.72em;color:#b7c3da;font-weight:700;letter-spacing:.06em}' +
      '#pilotDos .pd-xp{width:clamp(180px,30vw,360px);height:6px;border-radius:6px;background:rgba(255,255,255,.14);margin:clamp(4px,1.4vh,10px) 0 4px;overflow:hidden}#pilotDos .pd-xp em{display:block;height:100%;background:linear-gradient(90deg,#c9a54e,#ffd166)}' +
      '#pilotDos .pd-nx{font-size:clamp(11px,2.5vh,14px);color:#cfd8ea}' +
      '#pilotDos .pd-mini{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#pilotDos .pd-mini div{text-align:center;border-radius:8px;background:rgba(255,255,255,.04);padding:clamp(2px,.9vh,8px) 2px}#pilotDos .pd-mini b{display:block;font-size:clamp(13px,3.4vh,26px);font-weight:900;line-height:1.1}#pilotDos .pd-mini span{font-size:clamp(9px,2vh,11px);color:#9fb0cc}' +
      '#pilotDos .pd-pane{display:flex;flex-direction:column;gap:clamp(6px,1.5vh,12px);min-height:0;position:relative}' +
      '#pilotDos .pd-box{flex:1 1 auto;min-height:0;border-radius:14px;background:rgba(10,16,30,.72);border:1px solid rgba(255,255,255,.1);padding:clamp(8px,2vh,16px);display:flex;flex-direction:column;gap:clamp(5px,1.4vh,12px);overflow:hidden}' +
      '#pilotDos .pd-h{font-size:clamp(10px,2vh,12px);letter-spacing:.26em;color:#c9a54e;font-weight:800}' +
      '#pilotDos .pd-card{display:flex;align-items:center;gap:12px;min-height:0}#pilotDos .pd-card img{width:clamp(40px,11vh,96px);height:clamp(40px,11vh,96px);object-fit:cover;border-radius:10px;background:radial-gradient(circle at 50% 40%,#1c2c48,#0a1020);border:1px solid rgba(255,255,255,.1);flex:0 0 auto}' +
      '#pilotDos .pd-card b{display:block;font-size:clamp(13px,3vh,17px);font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#pilotDos .pd-card span{display:block;font-size:clamp(11px,2.3vh,13px);color:#9fb0cc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#pilotDos .pd-box.sum{justify-content:space-between}#pilotDos .pd-sep{height:1px;background:rgba(255,255,255,.08);flex:0 0 auto}' +
      '#pilotDos .pd-kv{display:flex;justify-content:space-between;font-size:clamp(12px,2.6vh,14px);color:#b7c3da}#pilotDos .pd-kv b{color:#fff}' +
      '#pilotDos .pd-st{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:clamp(4px,1.2vh,10px);flex:1;min-height:0}' +
      '#pilotDos .pd-st div{border-radius:10px;background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.06);padding:clamp(2px,1vh,10px) 10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:0}' +
      '#pilotDos .pd-st b{font-size:clamp(18px,5.6vh,36px);font-weight:900;line-height:1.05}#pilotDos .pd-st span{font-size:clamp(10px,2.4vh,13px);color:#9fb0cc}' +
      '#pilotDos .pd-lad{display:flex;flex-direction:column;gap:clamp(2px,.7vh,6px);flex:1;min-height:0}#pilotDos .pd-lad>div{flex:1 1 0;min-height:0}' +
      '#pilotDos .pd-lad div{display:flex;align-items:center;gap:10px;padding:clamp(1px,.6vh,6px) 10px;border-radius:10px;font-size:clamp(12px,2.6vh,14px);color:#8293b0;border:1px solid transparent}' +
      '#pilotDos .pd-lad div i{width:clamp(20px,5vh,32px);height:clamp(20px,5vh,32px);flex:0 0 auto}#pilotDos .pd-lad div i svg{stroke:none}' +
      '#pilotDos .pd-lad div.got{color:#cfd8ea}#pilotDos .pd-lad div.cur{color:#fff;background:rgba(255,209,102,.12);border-color:rgba(255,209,102,.4)}' +
      '#pilotDos .pd-lad div em{margin-left:auto;font-style:normal;font-size:.86em;font-weight:800}' +
      '#pilotDos .pd-go{all:unset;box-sizing:border-box;cursor:pointer;flex:0 0 auto;height:clamp(40px,10vh,58px);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:clamp(14px,3.2vh,18px);font-weight:900;letter-spacing:.06em;color:#1a1204;background:linear-gradient(180deg,#ffe08a,#e0b04a);box-shadow:0 6px 18px rgba(224,176,74,.3)}' +
      '#pilotDos .pd-go:hover{filter:brightness(1.08)}' +
      '#pilotDos .pd-sub{all:unset;box-sizing:border-box;cursor:pointer;flex:1;height:clamp(32px,7.4vh,44px);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:clamp(12px,2.7vh,15px);font-weight:800;color:#e9eef8;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04)}' +
      '#pilotDos .pd-row{display:flex;gap:8px;flex:0 0 auto}' +
      '@media (max-height:460px){#pilotDos .pd-tt small{display:none}}';
    document.head.appendChild(s);
  };
  var close = function () { var d = document.getElementById('pilotDos'); if (d) d.remove(); };
  var TAB = 'sum';
  var open = function (tab) {
    if (!A() || !A().R) return; css(); close(); if (typeof tab === 'string') TAB = tab;
    var r = A().R(), Pp = typeof P !== 'undefined' ? P : {}, st = Pp.st || {}, lv = r.lv || 1, rk = Math.floor(lv / 3), M = A().MECHS, RAR = A().RAR;
    var m = M[r.mech] || {}, link = (r.links3 || [])[0] || Pp.linkM || 'link2';
    var kd = st.d ? (st.k / st.d).toFixed(2) : (st.k ? L2('무패', 'Flawless') : '-'), wr = st.m ? Math.round((st.w || 0) / st.m * 100) : 0;
    var linkName = link === 'link2' ? L2('세라', 'Sera') : link === 'link3' ? L2('루나', 'Luna') : (function () { try { var Q = window.__rpgF && window.__rpgF.LINKS && window.__rpgF.LINKS[link]; if (Q && Q.n) return L2(Q.n.ko, Q.n.en); } catch (e) { } return link === 'link_leg' ? L2('아스트라', 'Astra') : link; })();
    var nx = rk >= 20 ? L2('최고 계급', 'Top rank') : L2('다음 진급 ' + rkName(rk + 1) + ' · 레벨 ' + ((rk + 1) * 3 - lv) + ' 남음', rkName(rk + 1) + ' in ' + ((rk + 1) * 3 - lv) + ' levels');
    var pane = '', go = '<button class="pd-go" id="pdHangar">' + L2('격납고로', 'To hangar') + '</button>';
    if (TAB === 'sum') {
      pane = '<div class="pd-h">' + L2('탑승 기체', 'FRAME') + '</div>' +
        '<div class="pd-card"><img src="' + esc(window.__frThumb ? window.__frThumb(r.mech) : 'models/thumbs/' + r.mech + '.jpg') + '"><div style="min-width:0"><b style="color:' + ((RAR[m.r || 0] || {}).c || '#fff') + '">' + esc(tx2(m.n)) + '</b><span>' + esc(tx2(m.ty)) + '</span></div></div>' +
        '<div class="pd-sep"></div><div class="pd-h">' + L2('링크 파트너', 'LINK PARTNER') + '</div>' +
        '<div class="pd-card"><img src="models/thumbs/' + esc(link) + '.jpg" onerror="this.style.visibility=\'hidden\'"><div style="min-width:0"><b>' + esc(linkName) + '</b><span>' + L2('동기율', 'Sync') + ' ' + Math.min(100, 60 + lv) + '%</span></div></div>' +
        '<div class="pd-sep"></div><div class="pd-kv"><span>' + L2('기체 등급', 'Frame grade') + '</span><b style="color:' + RAR[r.ftier || 0].c + '">' + esc(tx2(RAR[r.ftier || 0])) + '</b></div>' +
        '<div class="pd-kv"><span>' + L2('설계도 조각', 'Blueprints') + '</span><b>' + (r.bp || 0) + '</b></div>' +
        '<div class="pd-sep"></div><div class="pd-mini">' + [[st.m || 0, L2('출격', 'Sorties')], [st.w || 0, L2('승리', 'Wins')], [wr + '%', L2('승률', 'Win rate')], [st.k || 0, L2('격추', 'Kills')]].map(function (x) { return '<div><b>' + esc(x[0]) + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div>';
      go = '<div class="pd-row"><button class="pd-sub" id="pdLad">' + L2('기체 승급', 'Frame ladder') + '</button></div>' + go;
    } else if (TAB === 'rec') {
      pane = '<div class="pd-h">' + L2('전투 기록', 'SERVICE RECORD') + '</div><div class="pd-st">' +
        [[st.m || 0, L2('출격', 'Sorties')], [st.w || 0, L2('승리', 'Wins')], [wr + '%', L2('승률', 'Win rate')], [st.k || 0, L2('격추', 'Kills')], [kd, 'K/D'], [st.best || 0, L2('최고 연속', 'Best streak')]].map(function (x) { return '<div><b>' + esc(x[0]) + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div>';
    } else {
      var lo = Math.max(0, Math.min(rk - 2, 14)), rows = '';
      for (var i = lo; i <= Math.min(20, lo + 6); i++) rows += '<div class="' + (i < rk ? 'got' : '') + (i === rk ? ' cur' : '') + '"><i>' + insignia(i, 32) + '</i><span><b style="color:inherit">' + esc(rkName(i)) + '</b> · Lv' + i * 3 + '</span>' + (LIC[i] ? '<em style="color:' + RAR[LIC[i]].c + '">' + esc(tx2(RAR[LIC[i]])) + ' ' + L2('운용', 'licence') + '</em>' : '') + '</div>';
      pane = '<div class="pd-h">' + L2('계급과 운용 자격', 'RANK PATH') + '</div><div class="pd-lad">' + rows + '</div>';
    }
    var tabs = [['sum', IC.sum, L2('개요', 'Overview')], ['rec', IC.rec, L2('기록', 'Record')], ['rank', IC.rank, L2('계급', 'Rank')]];
    var d = document.createElement('div'); d.id = 'pilotDos';
    d.innerHTML = '<div class="pd-top"><button class="pd-ib" id="pdBack" aria-label="back">' + IC.back + '</button><div class="pd-tt"><small>PILOT DOSSIER</small><b>' + L2('파일럿', 'Pilot') + '</b></div><button class="pd-ib x" id="pdX" aria-label="close">' + IC.x + '</button></div>' +
      '<nav class="pd-rail">' + tabs.map(function (t) { return '<button data-t="' + t[0] + '"' + (t[0] === TAB ? ' class="on"' : '') + '><i>' + t[1] + '</i>' + t[2] + '</button>'; }).join('') + '</nav>' +
      '<div class="pd-hero"><div class="pd-glow"></div><img class="pd-mech" id="pdMech" alt="" src="' + esc(window.__frThumb ? window.__frThumb(r.mech) : 'models/thumbs/' + r.mech + '.jpg') + '" style="opacity:.0">' +
      '<div class="pd-id"><div class="pd-cs"><span id="pdCs">' + esc(Pp.name || 'PILOT') + '</span><button id="pdName" aria-label="rename"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg></button></div>' +
      '<div class="pd-rkrow"><div class="pd-ins">' + insignia(rk, 72).replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"') + '</div><div class="pd-rk">' + esc(rkName(rk)) + ' · Lv ' + lv + '<small>' + esc(tx2(m.n)) + L2(' 파일럿', ' pilot') + '</small></div></div>' +
      '<div class="pd-xp"><em style="width:' + ((lv % 3) / 3 * 100).toFixed(0) + '%"></em></div><div class="pd-nx">' + nx + '</div></div></div>' +
      '<div class="pd-pane"><div class="pd-box' + (TAB === 'sum' ? ' sum' : '') + '">' + pane + '</div>' + go + '</div>';
    document.body.appendChild(d);
    var mi = d.querySelector('#pdMech'); mi.onload = function () { if (mi.src.indexOf('data:') === 0 && mi.naturalWidth > 300) mi.style.opacity = '1'; };
    try { if (window.__frHero) window.__frHero(r.mech, function (u) { mi.src = u; }); } catch (e) {}
    d.querySelector('#pdX').onclick = close; d.querySelector('#pdBack').onclick = close;
    [].forEach.call(d.querySelectorAll('.pd-rail button'), function (b) { b.onclick = function () { open(b.getAttribute('data-t')); }; });
    d.querySelector('#pdHangar').onclick = function () { close(); try { window.__garage && window.__garage(); } catch (e) {} };
    var lb = d.querySelector('#pdLad'); if (lb) lb.onclick = function () { try { window.__frameLadder && window.__frameLadder(); } catch (e) {} };
    d.querySelector('#pdName').onclick = function () { var n = prompt(L2('새 콜사인 (12자)', 'New callsign (12 chars)'), Pp.name || ''); if (n == null) return; n = String(n).trim().replace(/[<>&"]/g, '').slice(0, 12); if (!n) return; Pp.name = n; try { var mn = document.getElementById('mName'); if (mn) mn.value = n; } catch (e) {} A().saveP(); open(); };
  };
  window.__pilotDossier = open;
  var mine = function () { open('sum'); };
  setInterval(function () { try { var b = document.getElementById('mChar'); if (b && b.onclick !== mine) b.onclick = mine; } catch (e) {} }, 800);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.getElementById('pilotDos')) close(); });
})();
