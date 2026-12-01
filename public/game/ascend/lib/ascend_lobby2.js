/* 기록 두 개 정리: 계정 동기화가 이 기기 기록과 계정 기록이 다를 때 묻지 않고 진행이 더 많은 쪽 하나로 맞춘다 */
window.HKAccountScore = function (d) {
  try { var p = JSON.parse(d['ascend_profile_v2'] || d['ascend_profile_v2_bak'] || 'null'); if (!p) return 0; var r = p.rpg || {};
    return (r.exp || 0) + (p.merit || 0) * 10 + (r.mechs ? r.mechs.length : 0) * 5000 + (r.inv ? r.inv.length : 0) * 50 + (r.lv || 0) * 1000;
  } catch (e) { return 0; }
};
/* ASCEND v4.55 — main screen rebuilt like a commercial mobile game lobby (user 12-01: "메인 화면은 정리가 너무 안 되어 있다. 심각하다.
   유저들이 게임도 하기 전에 품질이 떨어진 것을 눈치채고 나가버린다." · "게임 컨셉에 맞게 세련되게 배치")
   Reference layout (Genshin / Honkai Star Rail / NIKKE lobbies): the frame art owns the centre; thin top bar; one sortie panel on the right
   with a single big primary button; small icon dock; words only where they are needed.
   · top bar: pilot badge (tap → pilot) · gold / crystal · icon buttons (missions, mail, info, manual, settings, language) with tooltips
   · left: compact logo + an "operations" stack (idle reward, victory chests, weekly boss) as small status chips
   · right: SORTIE panel — 2×2 mode tiles (Planet Fronts, Field Hunt, Squad Dungeon, PvP) and a big gold "Galactic Expedition" button;
     PvP opens a small tray with 5v5 Orbit Front / Online / Duel
   · bottom-left: icon dock (hangar, pilot, wingmates, growth, ranking, events, records, profile)
   Existing buttons are moved, not rebuilt, so every handler keeps working. */
(function () {
  'use strict';
  var EN = function () { try { return typeof LANG !== 'undefined' && LANG !== 'ko'; } catch (e) { return false; } };
  var L2 = function (ko, en) { return EN() ? en : ko; };
  var $ = function (id) { return document.getElementById(id); };
  var ICO = {
    mission: '<path d="M9 4h6l1 2h3v14H5V6h3z"/><path d="M9 12l2 2 4-4"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', vs: '<path d="M4 4l7 7M4 11l7-7M14 13l6 7M14 20l6-7"/>',
    planet: '<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="3.5" transform="rotate(-20 12 12)"/>', home: '<path d="M3 11l9-7 9 7v9H5v-9"/>'
  };
  var svg = function (k, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (ICO[k] || '') + '</svg>'; };
  var css = function () { if ($('lb2Css')) return; var s = document.createElement('style'); s.id = 'lb2Css';
    s.textContent =
      '#menu:not(.l2) #l2,#menu.hidden #l2{display:none!important}#menu.l2 .lb-top,#menu.l2 .lb-left,#menu.l2 .lb-right,#menu.l2 .lb-foot,#menu.l2 .hm-stack,#menu.l2 #lbyDock{display:none!important}' +
      '#l2{position:fixed;top:0;bottom:0;left:env(safe-area-inset-left);right:env(safe-area-inset-right);z-index:5;pointer-events:none;font-family:"Noto Sans KR",sans-serif;color:#eef3fb;--pad:clamp(10px,1.6vw,22px);--gold:#ffcf5a}' +
      '#l2 *,#l2 button{box-sizing:border-box!important}#l2 button{pointer-events:auto}' +
      '#l2 .x2shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(4,7,14,.78) 0%,rgba(4,7,14,.15) 30%,rgba(4,7,14,0) 55%,rgba(4,7,14,.25) 72%,rgba(4,7,14,.82) 100%),linear-gradient(180deg,rgba(4,7,14,.65) 0%,transparent 16%,transparent 78%,rgba(4,7,14,.8) 100%)}' +
      // top bar
      '#l2 .x2tb{position:absolute;left:var(--pad);right:var(--pad);top:clamp(6px,1.2vh,14px);display:flex;align-items:center;gap:clamp(6px,.8vw,10px);pointer-events:auto}' +
      '#l2 .x2tb #lbyChip{all:unset;display:flex;align-items:center;gap:8px;cursor:pointer;padding:3px 12px 3px 3px;border-radius:24px;background:rgba(8,12,22,.62);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(8px)}#l2 .x2tb #lbyChip .lv{width:clamp(30px,3.2vw,38px);height:clamp(30px,3.2vw,38px);border-radius:50%;display:grid;place-items:center;font:900 13px Rajdhani;background:radial-gradient(circle,#2a3a5e,#0c1322);border:2px solid var(--gold);color:#fff}#l2 .x2tb #lbyChip b{font:800 clamp(12px,1.1vw,15px) "Noto Sans KR"}#l2 .x2tb #lbyChip small{display:none}' +
      '#l2 .x2tb #lbyCur{display:flex;gap:6px}#l2 .x2tb #lbyCur>span{height:clamp(28px,3vw,34px);display:inline-flex;align-items:center;gap:6px;padding:0 12px;border-radius:17px;background:rgba(8,12,22,.62);border:1px solid rgba(255,255,255,.1);font:800 clamp(11.5px,1vw,13.5px) Rajdhani,"Noto Sans KR";backdrop-filter:blur(8px)}' +
      '#l2 .x2tb .x2sp{flex:1}#l2 .x2ib{all:unset;position:relative;cursor:pointer;width:clamp(30px,3vw,36px);height:clamp(30px,3vw,36px);border-radius:50%;display:grid;place-items:center;background:rgba(8,12,22,.62);border:1px solid rgba(255,255,255,.12);color:#dfe8f5;backdrop-filter:blur(8px)}#l2 .x2ib:hover{border-color:var(--gold);color:#fff}#l2 .x2ib .bd{position:absolute;right:-3px;top:-3px;min-width:15px;height:15px;padding:0 3px;border-radius:8px;background:#ff5a5a;color:#fff;font:800 10px/15px Rajdhani;text-align:center}' +
      '#l2 #mShop{all:unset;cursor:pointer;height:clamp(28px,3vw,34px);display:inline-flex;align-items:center;gap:6px;padding:0 14px;border-radius:17px;background:linear-gradient(180deg,rgba(255,207,90,.22),rgba(255,207,90,.08));border:1px solid rgba(255,207,90,.6);color:#ffe3a0;font:800 clamp(11.5px,1vw,13.5px) "Noto Sans KR"}' +
      // left: logo + ops
      '#l2 .x2lg{position:absolute}#l2 .x2lg .x2ver{position:absolute;left:100%;bottom:.5em;margin-left:10px;white-space:nowrap;font:700 10px Rajdhani,sans-serif;font-style:normal;letter-spacing:.2em;color:#9fb0cc;opacity:.6}' +
      '#l2 .x2lg{position:absolute;left:var(--pad);top:clamp(52px,11vh,96px)}#l2 .x2lg small{display:block;font:700 clamp(9px,.8vw,11px) Rajdhani;letter-spacing:.5em;color:var(--gold);opacity:.9}#l2 .x2lg b{display:block;font:900 clamp(30px,5.2vw,72px)/1 Rajdhani,sans-serif;letter-spacing:.06em;background:linear-gradient(180deg,#fff,#9fb0c8);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 14px rgba(0,0,0,.6))}' +
      '#l2 .x2ops{position:absolute;left:var(--pad);top:calc(clamp(52px,11vh,96px) + clamp(48px,8vw,104px));display:flex;flex-direction:column;gap:6px;pointer-events:auto;max-width:min(300px,30vw)}#l2 .x2ops small.h{font:700 10px Rajdhani;letter-spacing:.4em;color:#8fb2d6;margin-bottom:2px}' +
      '#l2 .x2ops #lbyLoop{display:flex!important;flex-direction:column;gap:6px;width:auto!important}#l2 .x2ops #lbyLoop>*{all:unset;box-sizing:border-box;cursor:pointer;display:flex!important;align-items:center;gap:8px;padding:0 12px!important;height:clamp(28px,4.4vh,36px)!important;border-radius:10px!important;background:rgba(8,12,22,.66)!important;border:1px solid rgba(255,255,255,.1)!important;border-left:3px solid var(--gold)!important;box-shadow:none!important;color:#eef3fb!important;font:700 clamp(11px,1vw,13px) "Noto Sans KR";white-space:nowrap;backdrop-filter:blur(8px)}#l2 .x2ops #lbyLoop>*:hover{background:rgba(30,40,64,.8)}' +
      // right sortie panel
      '#l2 .x2so{position:absolute;right:var(--pad);bottom:clamp(10px,2.2vh,22px);width:clamp(240px,25vw,340px);display:flex;flex-direction:column;gap:clamp(6px,.8vh,10px);pointer-events:auto}#l2 .x2so small.h{font:700 10px Rajdhani;letter-spacing:.45em;color:#8fb2d6}' +
      '#l2 .x2grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(6px,.6vw,8px)}' +
      '#l2 .x2grid .x2card,#l2 .x2grid .x2pvp{all:unset;cursor:pointer;position:relative;display:flex;align-items:center;gap:8px;height:clamp(40px,7.2vh,58px);padding:0 12px;border-radius:12px;background:linear-gradient(180deg,rgba(20,28,48,.86),rgba(8,12,22,.86));border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(8px);overflow:hidden}' +
      '#l2 .x2grid .x2card::before,#l2 .x2grid .x2pvp::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--ac,#7df9ff)}#l2 .x2grid .x2card:hover,#l2 .x2grid .x2pvp:hover{border-color:var(--ac,#7df9ff);background:linear-gradient(180deg,rgba(30,42,70,.92),rgba(12,18,32,.92))}' +
      '#l2 .x2grid .x2card .ic,#l2 .x2grid .x2pvp .ic{width:clamp(24px,2.4vw,30px);height:clamp(24px,2.4vw,30px);display:grid;place-items:center;color:var(--ac,#7df9ff);flex:0 0 auto}#l2 .x2grid .x2card .ic svg{width:clamp(18px,1.8vw,22px);height:auto}#l2 .x2grid .x2card .ss{display:none}#l2 .x2grid .x2card .tt,#l2 .x2grid .x2pvp .tt{font:800 clamp(12px,1.1vw,14.5px) "Noto Sans KR";white-space:nowrap}' +
      '#l2 .x2go .x2rpg{all:unset;cursor:pointer;position:relative;display:flex;align-items:center;gap:12px;width:100%;height:clamp(54px,10vh,78px);padding:0 18px;border-radius:14px;background:linear-gradient(100deg,#ffdc84 0%,#e6a93a 55%,#b8761c 100%);color:#1c1204;box-shadow:0 6px 26px rgba(255,180,60,.35),inset 0 1px 0 rgba(255,255,255,.6);overflow:hidden}' +
      '#l2 .x2go .x2rpg::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-50%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg);animation:l2Shine 3.6s ease-in-out infinite}@keyframes l2Shine{0%,60%{left:-50%}100%{left:130%}}' +
      '#l2 .x2go .x2rpg .ic{width:clamp(30px,3vw,40px);height:clamp(30px,3vw,40px);display:grid;place-items:center;border-radius:50%;background:rgba(28,18,4,.15);color:#1c1204}#l2 .x2go .x2rpg .tt{font:900 clamp(16px,1.7vw,22px) "Noto Sans KR";letter-spacing:.02em}#l2 .x2go .x2rpg .ss{display:block;font:700 clamp(10px,.9vw,12px) "Noto Sans KR";opacity:.75}#l2 .x2go .x2rpg>span:last-child{display:flex;flex-direction:column}' +
      '#l2 .x2tray{display:none;grid-template-columns:1fr 1fr 1fr;gap:6px}#l2 .x2tray.on{display:grid}#l2 .x2tray .x2card{all:unset;cursor:pointer;text-align:center;padding:8px 4px;border-radius:10px;background:rgba(8,12,22,.85);border:1px solid rgba(255,255,255,.14);font:800 12px "Noto Sans KR"}#l2 .x2tray .x2card .ic,#l2 .x2tray .x2card .ss{display:none}#l2 .x2tray .x2card:hover{border-color:#ff8a7a}' +
      // dock
      '#l2 .x2dk{position:absolute;left:var(--pad);bottom:clamp(10px,2.2vh,22px);display:flex;gap:2px;padding:4px;border-radius:16px;background:rgba(8,12,22,.66);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(10px);pointer-events:auto;max-width:calc(100% - var(--pad) * 3 - clamp(240px,25vw,340px))}' +
      '#l2 .x2dk>*{all:unset;position:relative;cursor:pointer;width:clamp(44px,4.6vw,60px);height:clamp(44px,7.6vh,58px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:12px;color:#dfe8f5}#l2 .x2dk>*:hover{background:rgba(255,255,255,.07);color:#fff}#l2 .x2dk .di{display:grid;place-items:center}#l2 .x2dk .di svg{width:clamp(17px,1.7vw,21px);height:auto}#l2 .x2dk>* span:not(.di):not(.bd){font:700 clamp(9.5px,.85vw,11.5px) "Noto Sans KR";white-space:nowrap}#l2 .x2dk .bd{position:absolute;top:2px;right:4px;min-width:15px;height:15px;padding:0 3px;border-radius:8px;background:#ff5a5a;color:#fff;font:800 9.5px/15px Rajdhani;text-align:center}' +
      '@media (max-height:520px){#l2 .x2lg b{font-size:clamp(26px,4vw,40px)}#l2 .x2ops{top:calc(clamp(52px,11vh,96px) + 60px)}#l2 .x2tb #lbyCur>span:nth-child(n+3){display:none}}' +
      '@media (max-width:760px){#l2 .x2ops{display:none}#l2 .x2dk>* span:not(.di):not(.bd){display:none}#l2 .x2tb #lbyChip b{display:none}}';
    document.head.appendChild(s); };

  var css2 = function () { if ($('l2Css2')) return; var s = document.createElement('style'); s.id = 'l2Css2'; s.textContent =
    '#l2 .x2so>small.h{display:none}#l2 .x2tray{display:none!important}#l2 .x2grid{display:block}' +
    '#l2 .x2grid .x2cont{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;width:100%;height:clamp(40px,8vh,56px);padding:0 14px;border-radius:12px;background:linear-gradient(180deg,rgba(20,28,48,.88),rgba(8,12,22,.9));border:1px solid rgba(255,255,255,.12);border-left:3px solid #ffd166;backdrop-filter:blur(8px);color:#eef3fb}' +
    '#l2 .x2grid .x2cont:hover{border-color:#ffd166}#l2 .x2grid .x2cont .ic{width:28px;height:28px;display:grid;place-items:center;border-radius:50%;background:rgba(255,209,102,.16);color:#ffd166;flex:0 0 auto}' +
    '#l2 .x2grid .x2cont .tt{display:block;font:800 clamp(12px,1.1vw,14px) "Noto Sans KR"}#l2 .x2grid .x2cont .ss{display:block;font:600 clamp(10px,.9vw,12px) "Noto Sans KR";color:#b7c3da;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#l2 .x2grid .x2cont>span:last-child{min-width:0}' +
    '#l2 .x2go #l2Hub .tt{font-size:clamp(20px,2.2vw,28px);letter-spacing:.12em}' +
    '#l2Pop{position:absolute;top:calc(clamp(10px,2vh,18px) + 46px);right:var(--pad);display:none;flex-direction:column;min-width:160px;padding:6px;border-radius:12px;background:rgba(8,12,22,.95);border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 30px rgba(0,0,0,.5);pointer-events:auto;z-index:3}#l2Pop.on{display:flex}' +
    '#l2Pop button{all:unset;cursor:pointer;padding:9px 12px;border-radius:8px;font:700 13px "Noto Sans KR";color:#dfe8f5}#l2Pop button:hover{background:rgba(255,255,255,.08);color:#fff}';
    document.head.appendChild(s); };
  var build = function () {
    var menu = $('menu'); if (!menu || !menu.classList.contains('lobby') || !$('lbyDock') || !$('lbyMain') || !$('lbyChip')) return;
    css(); css2();
    var l2 = $('l2'); if (!l2) { l2 = document.createElement('div'); l2.id = 'l2'; l2.innerHTML = '<div class="x2shade"></div><div class="x2tb"></div><div class="x2lg"><small>GALACTIC FRONT</small><b>ASCEND</b><em class="x2ver"></em></div><div class="x2ops"><small class="h">' + L2('작전 현황', 'OPERATIONS') + '</small></div><div class="x2so"><small class="h">' + L2('출격', 'SORTIE') + '</small><div class="x2tray"></div><div class="x2grid"></div><div class="x2go"></div></div><div class="x2dk"></div>'; (menu.querySelector('.lb') || menu).appendChild(l2); }
    try { var vv = l2.querySelector('.x2ver'), vs = document.querySelector('#menu .ver'); if (vv && vs) { var m0 = (vs.textContent.match(/v[\d.]+/) || [''])[0]; if (vv.textContent !== m0) vv.textContent = m0; } } catch (e) { }
    var tb = l2.querySelector('.x2tb'), grid = l2.querySelector('.x2grid'), go = l2.querySelector('.x2go'), dk = l2.querySelector('.x2dk'), tray = l2.querySelector('.x2tray'), ops = l2.querySelector('.x2ops');
    // top bar
    var chip = $('lbyChip'); if (chip && chip.parentNode !== tb) { tb.appendChild(chip); chip.title = L2('파일럿 정보', 'Pilot'); chip.onclick = function () { var c = $('mChar'); if (c) c.click(); }; }
    var cur = $('lbyCur'); if (cur && cur.parentNode !== tb) tb.appendChild(cur);
    var shop = $('mShop'); if (shop && shop.parentNode !== tb) tb.appendChild(shop);
    if (shop && !shop.__fx) { shop.__fx = 1; shop.addEventListener('click', function (e) { if (window.__sortieGo) { e.stopImmediatePropagation(); e.preventDefault(); var m = $('menu'); if (m) m.classList.add('hidden'); window.__sortieGo('shop'); } }, true); }
    if (!tb.querySelector('.x2sp')) { var sp = document.createElement('span'); sp.className = 'x2sp'; tb.appendChild(sp); }
    var icon = function (id, ico, title, badgeFrom) { var src = $(id); if (!src) return; var b = $('l2_' + id); if (!b) { b = document.createElement('button'); b.className = 'x2ib'; b.id = 'l2_' + id; b.innerHTML = svg(ico, 18); b.onclick = function () { var s0 = $(id); if (s0) s0.click(); }; tb.appendChild(b); } b.title = title;
      var n = ''; try { var d = badgeFrom ? badgeFrom() : (src.querySelector('.m3dot,.bd') || {}).textContent; n = (d || '').trim(); } catch (e) { } var bd = b.querySelector('.bd'); if (n) { if (!bd) { bd = document.createElement('span'); bd.className = 'bd'; b.appendChild(bd); } bd.textContent = n; } else if (bd) bd.remove(); };
    icon('m3Btn', 'mission', L2('임무', 'Missions')); icon('mMail', 'mail', L2('메일', 'Mail'));
    ['l2_mInfo', 'l2_mHelp', 'l2_mSet', 'l2_langPick'].forEach(function (id) { var e = $(id); if (e) e.remove(); });
    // v4.72 one globe button opens the language grid (user: show only the globe; the list of languages appears when it is pressed)
    var gb = $('l2Globe'); if (!gb && $('langPick')) { gb = document.createElement('button'); gb.id = 'l2Globe'; gb.className = 'x2ib'; gb.title = L2('언어', 'Language'); gb.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>'; gb.onclick = function (e) { e.stopPropagation(); if (window.__ascLangMenu) window.__ascLangMenu(gb); else { var lp = $('langPick'); if (lp) lp.click(); } }; var mb0 = $('l2Menu'); if (mb0) tb.insertBefore(gb, mb0); else tb.appendChild(gb); }
    var mb = $('l2Menu'); if (!mb) { mb = document.createElement('button'); mb.id = 'l2Menu'; mb.className = 'x2ib'; mb.title = L2('메뉴', 'Menu'); mb.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
      var pop = document.createElement('div'); pop.id = 'l2Pop'; l2.appendChild(pop);
      mb.onclick = function (e) { e.stopPropagation(); if (pop.classList.toggle('on')) { pop.innerHTML = [['mRec', L2('기록 · 랭킹', 'Records · ranking')], ['mInfo', L2('게임 정보 · 교범', 'Game info · manual')], ['mSet', L2('설정', 'Settings')]].filter(function (x) { return $(x[0]); }).map(function (x) { return '<button data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('');
        [].forEach.call(pop.querySelectorAll('button'), function (b) { b.onclick = function (ev) { ev.stopPropagation(); pop.classList.remove('on'); var s0 = $(b.getAttribute('data-id')); if (s0) s0.click(); }; }); } };
      document.addEventListener('click', function () { pop.classList.remove('on'); }); }
    if (mb.parentNode !== tb) tb.appendChild(mb);
    // operations (idle reward / chests / weekly boss)
    var loop = $('lbyLoop'); if (loop && loop.parentNode !== ops) ops.appendChild(loop);
    // sortie panel + dock: PROXY buttons (the lobby script keeps re-parenting its own cards, so we mirror them and click the original)
    var proxy = function (id, host, cls, render) { var src = $(id); if (!src) return null; var p = $('x2_' + id); if (!p) { p = document.createElement('button'); p.id = 'x2_' + id; p.className = cls; p.onclick = function (e) { e.stopPropagation(); var s0 = $(id); if (s0) s0.click(); }; }
      if (p.className !== cls) p.className = cls; if (p.parentNode !== host) host.appendChild(p); var h = render(src); if (p.__h !== h) { p.__h = h; p.innerHTML = h; } var ac = src.style.getPropertyValue('--ac'); if (ac) p.style.setProperty('--ac', ac); p.title = src.title || ''; return p; };
    var card = function (ico) { return function (src) { var t = (src.querySelector('.tt') || src).textContent.trim(); var ic = src.querySelector('.ic svg') ? src.querySelector('.ic').innerHTML : svg(ico, 20); return '<span class="ic">' + ic + '</span><span class="tt">' + t + '</span>'; }; };
    // v4.58: the 2x2 mode tiles and the PvP tray moved to the SORTIE screen (one door per mode). Here: Continue card + one big SORTIE button.
    ['x2_mSolo', 'x2_mHunt', 'x2_mSq', 'l2Pvp', 'x2_mArena', 'x2_mOnline', 'x2_mDuel'].forEach(function (id) { var e = $(id); if (e) e.remove(); });
    var hb = $('l2Hub'); if (!hb) { hb = document.createElement('button'); hb.id = 'l2Hub'; hb.className = 'x2rpg'; hb.innerHTML = '<span class="ic">' + svg('planet', 24) + '</span><span><span class="tt">' + L2('출격', 'SORTIE') + '</span><span class="ss">' + L2('원정 · 전선 · 던전 · 사냥 · 대전', 'Story · Fronts · Dungeons · Hunt · PvP') + '</span></span>'; hb.onclick = function (e) { e.stopPropagation(); if (window.__sortieHub) { window.__sortieHub(); return; } var sc = document.createElement('script'); sc.src = 'lib/ascend_hub.js?v=475'; sc.onload = function () { if (window.__sortieHub) window.__sortieHub(); }; sc.onerror = function () { var s0 = $('mRpg'); if (s0) s0.click(); }; document.head.appendChild(sc); }; }
    if (hb.parentNode !== go) go.appendChild(hb);
    proxy('mRpg', grid, 'x2cont', function () { var sub = ''; try { var X = window.__rpgF, ep = X && X.EPIS, r = X && X.R(); if (ep && r) { var nx = ep.find(function (E) { return !(r.epi[E.id] && r.epi[E.id].done); }); if (nx) sub = EN() ? nx.t.en : nx.t.ko; } } catch (e) { } return '<span class="ic"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span><span><span class="tt">' + L2('이어하기', 'Continue') + '</span><span class="ss">' + sub + '</span></span>'; });
    var cp = $('x2_mRpg'); if (cp && !cp.__st) { cp.__st = 1; cp.onclick = function (e) { e.stopPropagation(); if (window.__sortieGo) window.__sortieGo('story'); else { var s0 = $('mRpg'); if (s0) s0.click(); } }; }
    var KEEP = ['mHangar', 'mWing', 'mGrow', 'x2sum', 'mEvent'];
    [].slice.call(dk.children).forEach(function (c) { var id = c.id.replace(/^x2_/, ''); if (KEEP.indexOf(id) < 0 && c.id !== 'x2sum') c.remove(); });
    ['mHangar', 'mWing', 'mGrow'].forEach(function (id) { proxy(id, dk, 'x2dkb', function (src) { return src.innerHTML; }); });
    var sm = $('x2sum'); if (!sm) { sm = document.createElement('button'); sm.id = 'x2sum'; sm.className = 'x2dkb'; sm.innerHTML = '<span class="di"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/></svg></span><span>' + L2('소환', 'Summon') + '</span>'; sm.onclick = function (e) { e.stopPropagation(); var m = $('menu'); if (m) m.classList.add('hidden'); if (window.__sortieGo) { window.__sortieGo('summon'); return; } try { window.openRpg(); window.__rpgF.tab('summon'); } catch (er) { } }; }
    if (sm.parentNode !== dk) dk.appendChild(sm);
    proxy('mEvent', dk, 'x2dkb', function (src) { return src.innerHTML; });
    menu.classList.add('l2');
  };
  setInterval(function () { try { build(); var menu = $('menu'); if (menu && menu.classList.contains('l2')) { var l2 = $('l2'); if (l2) { var ib = l2.querySelectorAll('.x2ib'); ib.forEach(function (b) { var id = b.id.slice(3), src = $(id); if (!src) return; var d = (src.querySelector('.m3dot,.bd') || {}).textContent || ''; var bd = b.querySelector('.bd'); d = d.trim(); if (d) { if (!bd) { bd = document.createElement('span'); bd.className = 'bd'; b.appendChild(bd); } if (bd.textContent !== d) bd.textContent = d; } else if (bd) bd.remove(); }); } } } catch (e) { window.__l2Err = String(e).slice(0, 160); } }, 600);
})();
