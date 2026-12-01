/* ASCEND v4.58 — SORTIE screen (user 12-01: "게임을 하나하나 시작할 때도 헷갈린다 · 중복되지 않도록 · 기존 게임들을 참조해라").
   Reference: Blue Archive "Campaign" screen / NIKKE "Ark" — every way to fight sits on ONE screen as picture cards:
   two big cards (Galactic Expedition story, Planet Fronts) and one row of small cards (Challenge Dungeon, Hunting, Squad Dungeon, PvP).
   Each card shows one status line (progress / best record). PvP opens a small chooser (5v5 Orbit Front · Online · Duel).
   The main screen keeps a single big gold SORTIE button that opens this screen, plus a slim "Continue" card that jumps straight
   back into the story. No scrolling, no emoji. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var EN = function () { return typeof LANG !== 'undefined' && LANG === 'en'; };
  var L2 = function (k, e) { return EN() ? e : k; };
  var tx = function (o) { return o ? (EN() ? o.en : o.ko) || o.ko || '' : ''; };
  var A = function () { return window.__A; }, F = function () { return window.__rpgF; };
  var IC = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    story: '<circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="10" ry="3.6" transform="rotate(-20 12 12)"/>',
    front: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    chal: '<path d="M4 20h16M6 20V9l6-5 6 5v11M10 20v-5h4v5"/>',
    hunt: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    squad: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2.5 20c.8-3.4 3-5 5.5-5s4.7 1.6 5.5 5M10.5 20c.8-3.4 3-5 5.5-5s4.7 1.6 5.5 5"/>',
    pvp: '<path d="M4 4l9 9M4 4h4M4 4v4M20 4l-9 9M20 4h-4M20 4v4M7 17l-3 3M17 17l3 3M9 15l-2 2M15 15l2 2"/>',
    arrow: '<path d="M9 5l7 7-7 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + IC[k] + '</svg>'; };
  var R = function () { try { return A().R(); } catch (e) { return null; } };
  var LBG = { e_p: 'hangar', e0: 'seoul', e1: 'station', e2: 'fire', e3: 'ice', e4: 'temple', e5: 'gate', e6: 'sanctum' };
  var nextEp = function () { try { var E = F().EPIS, r = R(); for (var i = 0; i < E.length; i++) if (!(r.epi[E[i].id] && r.epi[E[i].id].done)) return E[i]; return E[E.length - 1]; } catch (e) { return null; } };
  var status = function () {
    var r = R() || {}, s = {};
    var E = nextEp(); s.ep = E; s.epT = E ? tx(E.t) : L2('은하 원정', 'Expedition');
    try { var done = F().EPIS.filter(function (e) { return r.epi[e.id] && r.epi[e.id].done; }).length; s.epP = done + ' / ' + F().EPIS.length; var st = r.epi[E.id] || {}; s.epN = (st.n || 0) + ' / ' + ((E.nodes || []).length || '?'); } catch (e) { s.epP = ''; s.epN = ''; }
    var fr = r.front || {}, lib = 0; Object.keys(fr).forEach(function (k) { var a = fr[k] || []; if ((a[0] || 0) + (a[1] || 0) + (a[2] || 0) >= 3) lib++; }); s.lib = lib;
    var c = r.lsc || {}; s.chal = c.best || 0; s.chalNext = c.t || 1;
    s.sq = (r.sq && r.sq.best) || 0;
    return s;
  };
  // ---------------------------------------------------------------- actions (all reuse the game's own entry points)
  var hideMenu = function () { var m = $('menu'); if (m) m.classList.add('hidden'); };
  var rpgTab = function (t) { hideMenu(); try { (window.openRpg || (window.__rpgX && window.__rpgX.openRpg))(); var f = F(); if (f && f.tab) f.tab(t); } catch (e) { } };
  var GO = {
    story: function () { rpgTab('map'); },
    front: function () { if (window.__openFronts) window.__openFronts(); else rpgTab('front'); },
    chal: function () { rpgTab('chal'); },
    hunt: function () { var b = $('mHunt'); if (b) b.click(); else rpgTab('hunt'); },
    squad: function () { var b = $('mSq'); if (b) b.click(); },
    arena: function () { var b = $('mArena'); if (b) b.click(); },
    online: function () { var b = $('mOnline'); if (b) b.click(); },
    duel: function () { var b = $('mDuel'); if (b) b.click(); }
  };
  // ---------------------------------------------------------------- style
  var css = function () {
    if ($('hubCss')) return; var s = document.createElement('style'); s.id = 'hubCss';
    s.textContent =
      '#hub{position:fixed;inset:0;z-index:8800;color:#eef3fb;overflow:hidden;box-sizing:border-box;background:linear-gradient(180deg,rgba(4,7,14,.82),rgba(4,7,14,.9)),url(bg/space.jpg) center/cover #05080f;' +
      'padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));' +
      'display:grid;grid-template-rows:clamp(38px,8vh,56px) minmax(0,1.32fr) minmax(0,1fr);gap:clamp(8px,1.6vh,14px);animation:hubIn .25s ease}' +
      '@keyframes hubIn{from{opacity:0;transform:scale(1.02)}to{opacity:1;transform:none}}' +
      '#hub *{box-sizing:border-box}#hub svg{width:100%;height:100%}' +
      '#hub .hb-top{display:flex;align-items:center;gap:12px}' +
      '#hub .hb-ib{all:unset;box-sizing:border-box;cursor:pointer;width:clamp(34px,7vh,44px);height:clamp(34px,7vh,44px);padding:9px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(10,16,30,.6);color:#eef3fb}#hub .hb-ib:hover{color:#ffd166;border-color:#ffd166}' +
      '#hub .hb-tt small{display:block;font-size:clamp(9px,1.7vh,11px);letter-spacing:.32em;color:#c9a54e;font-weight:800}#hub .hb-tt b{font-size:clamp(17px,3.8vh,26px);font-weight:900;letter-spacing:.06em}' +
      '#hub .hb-row{display:grid;gap:clamp(8px,1.2vw,14px);min-height:0}#hub .hb-big{grid-template-columns:1.45fr 1fr}#hub .hb-sm{grid-template-columns:repeat(4,1fr)}' +
      '#hub .hc{all:unset;box-sizing:border-box;cursor:pointer;position:relative;overflow:hidden;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:#0b1224 center/cover no-repeat;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(8px,2vh,18px) clamp(10px,1.4vw,20px);transition:transform .15s,border-color .15s;box-shadow:0 8px 24px rgba(0,0,0,.35)}' +
      '#hub .hc:before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(4,8,18,.94) 0%,rgba(4,8,18,.55) 45%,rgba(4,8,18,.08) 100%)}' +
      '#hub .hc:after{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--ac,#ffd166)}' +
      '#hub .hc:hover{transform:translateY(-2px);border-color:var(--ac,#ffd166)}' +
      '#hub .hc>*{position:relative}' +
      '#hub .hc .ic{position:absolute;top:clamp(8px,2vh,16px);left:clamp(10px,1.4vw,20px);width:clamp(26px,6vh,36px);height:clamp(26px,6vh,36px);padding:6px;border-radius:10px;background:rgba(4,8,18,.6);border:1px solid rgba(255,255,255,.16);color:var(--ac,#ffd166)}' +
      '#hub .hc .tag{position:absolute;top:clamp(8px,2vh,16px);right:clamp(10px,1.4vw,20px);font-size:clamp(10px,2.1vh,12px);font-weight:800;padding:3px 9px;border-radius:99px;background:rgba(4,8,18,.7);border:1px solid var(--ac,#ffd166);color:var(--ac,#ffd166)}' +
      '#hub .hc small{font-size:clamp(9px,1.8vh,11px);letter-spacing:.24em;color:var(--ac,#ffd166);font-weight:800}' +
      '#hub .hc b{font-size:clamp(15px,3.6vh,24px);font-weight:900;line-height:1.15;text-shadow:0 2px 10px rgba(0,0,0,.7)}#hub .hb-big .hc b{font-size:clamp(20px,5.6vh,38px)}' +
      '#hub .hc span.st{font-size:clamp(11px,2.4vh,14px);color:#cfd8ea;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#hub .hc .go{position:absolute;right:clamp(10px,1.4vw,20px);bottom:clamp(8px,2vh,18px);display:flex;align-items:center;gap:6px;font-size:clamp(12px,2.8vh,16px);font-weight:900;color:#1a1204;background:linear-gradient(180deg,#ffe08a,#e0b04a);padding:clamp(5px,1.4vh,10px) clamp(10px,1.2vw,18px);border-radius:10px}#hub .hc .go i{width:16px;height:16px;display:block}' +
      '#hub .hc .mech{position:absolute;right:16%;bottom:0;height:100%;max-width:40%;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6));pointer-events:none;opacity:0;transition:opacity .5s}' +
      '#hub .hc .mech.on{opacity:1}' +
      '#hub .hb-big .hc.story .txt{max-width:56%}#hub .hc.story .go{z-index:1}' +
      '#hub .hb-pv{position:absolute;inset:0;z-index:2;background:rgba(3,6,12,.78);display:none;align-items:center;justify-content:center;padding:4vh 4vw}#hub .hb-pv.on{display:flex}' +
      '#hub .hb-pv .box{width:min(980px,100%);height:min(70vh,420px);display:grid;grid-template-rows:auto 1fr;gap:12px}' +
      '#hub .hb-pv .hd{display:flex;align-items:center;justify-content:space-between}#hub .hb-pv .hd b{font-size:clamp(16px,3.6vh,22px);font-weight:900}' +
      '#hub .hb-pv .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;min-height:0}';
    document.head.appendChild(s);
  };
  var card = function (o) {
    return '<button class="hc ' + o.k + '" data-k="' + o.k + '" style="--ac:' + o.ac + ';background-image:url(bg/' + o.bg + '.jpg)">' +
      '<span class="ic">' + svg(o.ic) + '</span>' + (o.tag ? '<span class="tag">' + o.tag + '</span>' : '') + (o.mech ? '<img class="mech" alt="">' : '') +
      '<span class="txt" style="display:flex;flex-direction:column;min-width:0"><small>' + o.ey + '</small><b>' + o.t + '</b><span class="st">' + o.st + '</span></span>' +
      (o.go ? '<span class="go">' + o.go + '<i>' + svg('arrow') + '</i></span>' : '') + '</button>';
  };
  var close = function () { var h = $('hub'); if (h) h.remove(); };
  var open = function () {
    if (!R()) return; css(); close(); var s = status(); var E = s.ep;
    var big = [
      { k: 'story', ac: '#ffd166', bg: (E && LBG[E.id]) || 'space', ic: 'story', ey: L2('은하 원정 · 이야기', 'GALACTIC EXPEDITION'), t: s.epT, st: L2('이번 장 ', 'Chapter ') + s.epN + ' · ' + L2('완료한 장 ', 'Cleared ') + s.epP, tag: L2('진행 중', 'IN PROGRESS'), go: L2('이어하기', 'Continue'), mech: 1 },
      { k: 'front', ac: '#7df9ff', bg: 'station', ic: 'front', ey: L2('행성 전선', 'PLANET FRONTS'), t: L2('행성 해방 작전', 'Liberation ops'), st: L2('해방한 행성 ', 'Liberated ') + s.lib + ' / 8', go: L2('작전 선택', 'Choose op') }
    ];
    var sm = [
      { k: 'chal', ac: '#c58cff', bg: 'sanctum', ic: 'chal', ey: L2('도전', 'CHALLENGE'), t: L2('도전 던전', 'Challenge Dungeon'), st: s.chal ? L2('최고 ', 'Best ') + s.chal + L2('층', 'F') : L2('다음 ', 'Next ') + s.chalNext + L2('층', 'F') },
      { k: 'hunt', ac: '#7dffb0', bg: 'fire', ic: 'hunt', ey: L2('사냥', 'HUNTING'), t: L2('사냥터', 'Hunting grounds'), st: L2('경험치 · 장비 · 필드 보스', 'EXP · gear · field bosses') },
      { k: 'squad', ac: '#9fb7ff', bg: 'ice', ic: 'squad', ey: L2('분대', 'SQUAD'), t: L2('분대 던전', 'Squad Dungeon'), st: L2('최고 단계 ', 'Best stage ') + s.sq },
      { k: 'pvp', ac: '#ff7a6a', bg: 'seoul', ic: 'pvp', ey: L2('대전', 'PVP'), t: L2('대전', 'PvP'), st: L2('5:5 · 온라인 · 결투', '5v5 · Online · Duel') }
    ];
    var pv = [
      { k: 'arena', ac: '#ff7a6a', bg: 'station', ic: 'squad', ey: '5 : 5', t: L2('궤도 전선', 'Orbit Front'), st: L2('AI 아군과 함께 5:5 전투', '5v5 with AI allies') },
      { k: 'online', ac: '#7df9ff', bg: 'seoul', ic: 'pvp', ey: L2('온라인', 'ONLINE'), t: L2('온라인 대전', 'Online battle'), st: L2('다른 파일럿과 실시간 대전', 'Live battles with pilots') },
      { k: 'duel', ac: '#ffd166', bg: 'gate', ic: 'hunt', ey: L2('결투', 'DUEL'), t: L2('결투장', 'Duel arena'), st: L2('1:1 결투 점수전', '1v1 ranked duels') }
    ];
    var d = document.createElement('div'); d.id = 'hub';
    d.innerHTML = '<div class="hb-top"><button class="hb-ib" id="hbBack" aria-label="back">' + svg('back') + '</button><div class="hb-tt"><small>SORTIE</small><b>' + L2('출격', 'Sortie') + '</b></div></div>' +
      '<div class="hb-row hb-big">' + big.map(card).join('') + '</div><div class="hb-row hb-sm">' + sm.map(card).join('') + '</div>' +
      '<div class="hb-pv"><div class="box"><div class="hd"><b>' + L2('대전 방식 선택', 'Choose PvP mode') + '</b><button class="hb-ib" id="hbPvX" aria-label="close">' + svg('x') + '</button></div><div class="cards">' + pv.map(card).join('') + '</div></div></div>';
    document.body.appendChild(d);
    d.querySelector('#hbBack').onclick = close;
    var pvb = d.querySelector('.hb-pv'); d.querySelector('#hbPvX').onclick = function () { pvb.classList.remove('on'); };
    [].forEach.call(d.querySelectorAll('.hc'), function (b) { b.onclick = function () { var k = b.getAttribute('data-k'); if (k === 'pvp') { pvb.classList.add('on'); return; } close(); try { GO[k](); } catch (e) { } }; });
    var mi = d.querySelector('.hc.story .mech'); if (mi && window.__frHero) { try { window.__frHero(R().mech, function (u) { mi.src = u; mi.onload = function () { mi.classList.add('on'); }; }); } catch (e) { } }
  };
  window.__sortieHub = open; window.__sortieGo = function (k) { var h0 = $('hub'); if (h0) h0.remove(); try { GO[k](); } catch (e) { } };
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('hub')) close(); });
})();
