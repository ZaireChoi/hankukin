/* ASCEND v4.80 — first launch goes straight to the battlefield (user 12-01: "앱을 설치하면 바로 전장으로 연결되는 구조").
   A brand-new pilot (no story progress, pilot level 1) does not land on the lobby: after a 2-second "first sortie" card the prologue
   battle (Seoul Outer Line, hold the hangar) starts at once. The callsign question and the story lines come after the fight.
   Runs once per install (localStorage asc_ftue1). Existing pilots - including ones whose cloud record arrives a moment later - are
   never touched: the check waits for the lobby to settle and looks again before starting. */
(function () {
  'use strict';
  var KEY = 'asc_ftue1';
  try { if (localStorage.getItem(KEY)) return; } catch (e) { return; }
  var L2 = function (ko, en) { try { return (typeof LANG !== 'undefined' && LANG !== 'ko') ? en : ko; } catch (e) { return ko; } };
  var $ = function (id) { return document.getElementById(id); };
  var R = function () { try { return window.__rpgF && window.__rpgF.R(); } catch (e) { return null; } };
  var mark = function () { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { } };
  var isNew = function () {
    var r = R(); if (!r) return null;
    var ep = r.epi || {}; for (var k in ep) { var s = ep[k]; if (s && (s.done || s.n > 0)) return false; }
    if ((r.lv || 1) > 1 || (r.exp || 0) > 0) return false;
    if (r.mechs && r.mechs.length > 2) return false;
    return true;
  };
  var vis = function (el) { if (!el) return false; var c = getComputedStyle(el); return c.display !== 'none' && c.visibility !== 'hidden' && !el.classList.contains('hidden'); };
  var ready = function () {
    if (document.visibilityState !== 'visible') return false;
    if ($('bootCover') && vis($('bootCover'))) return false;
    var m = $('menu'); if (!m || !vis(m) || !$('l2')) return false;
    if ($('rpg') && vis($('rpg'))) return false;
    if ([].some.call(document.querySelectorAll('[id^="hkacc"],[class*="hkacc"]'), function (e) { return e.tagName !== 'STYLE' && e.tagName !== 'SCRIPT' && e.tagName !== 'LINK' && vis(e) && e.getBoundingClientRect().width > 40; })) return false;
    if (document.querySelector('#hub, #sktOv, #pkOv, #ev348, #m3ov, #clsOv, #csIn')) return false;
    return true;
  };
  var css = '#ftue{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:clamp(6px,1.8vh,14px);text-align:center;color:#eaf3fc;font-family:"Noto Sans KR",sans-serif;background:radial-gradient(ellipse at 50% 60%,rgba(255,150,60,.18),transparent 55%),linear-gradient(180deg,rgba(2,4,10,.92),rgba(6,10,22,.96)),url(bg/seoul.jpg) center/cover;animation:ftIn .4s ease both}' +
    '#ftue small{font:800 clamp(10px,2.4vh,13px) Rajdhani,sans-serif;letter-spacing:.5em;color:#ffd166}#ftue b{font-size:clamp(28px,9vh,56px);font-weight:900;letter-spacing:.06em;text-shadow:0 4px 24px rgba(0,0,0,.7)}' +
    '#ftue p{margin:0;font-size:clamp(12px,3vh,16px);color:#cfd8ea;max-width:min(560px,86vw);line-height:1.5}#ftue i{display:block;width:min(320px,60vw);height:4px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:6px}#ftue i em{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffe08a,#e0b04a);animation:ftBar 2s linear forwards}' +
    '#ftue button{all:unset;cursor:pointer;margin-top:4px;font-size:clamp(11px,2.6vh,13px);color:#9fb0cc;text-decoration:underline;text-underline-offset:3px}' +
    '@keyframes ftIn{from{opacity:0}to{opacity:1}}@keyframes ftBar{to{width:100%}}';
  var card = null;
  var showCard = function () {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    card = document.createElement('div'); card.id = 'ftue';
    card.innerHTML = '<small>' + L2('첫 출격', 'FIRST SORTIE') + '</small><b>' + L2('서울 외곽 방어선', 'Seoul Outer Line') + '</b><p>' + L2('제타 무리가 격납고로 몰려옵니다. 지금 바로 출격해 막아 내세요.', 'A Zeta swarm is closing on the hangar. Sortie now and hold the line.') + '</p><i><em></em></i><button id="ftSkip">' + L2('나중에 하기 (로비로)', 'Later (go to lobby)') + '</button>';
    document.body.appendChild(card);
    card.querySelector('#ftSkip').onclick = function () { cancelled = true; if (card) card.remove(); };
  };
  var cancelled = false;
  var clickWhen = function (sel, tries, gap, done) { var n = 0; var go = function () { if (cancelled) return; var el = document.querySelector(sel); if (el && vis(el)) { el.click(); if (done) done(true); return; } if (++n < tries) setTimeout(go, gap); else if (done) done(false); }; go(); };
  var start = function () {
    try { if (window.openRpg) window.openRpg.asked = 1; } catch (e) { }   // the callsign question waits until after the first fight
    try { window.openRpg(); } catch (e) { window.__ftueErr = 'open ' + String(e).slice(0, 120); }
    try { window.__rpgF.tab('map'); } catch (e) { }
    // close a welcome gift / idle reward popup if one opened, then press the prologue's start button
    setTimeout(function () {
      if (cancelled) return;
      try { var d = $('rpgDlg'); if (d && vis(d)) { var b = d.querySelector('#dlgOpts button.pri') || d.querySelector('#dlgOpts button'); if (b) b.click(); } } catch (e) { }
      clickWhen('#epiGo', 30, 200, function (ok) {
        if (!ok) { window.__ftueErr = 'no epiGo'; if (card) card.remove(); return; }
        // skip the opening lines: the game's own SKIP jumps to the battle node and presses deploy
        clickWhen('#vnSkip', 30, 200, function () { setTimeout(function () { if (card) card.remove(); }, 1200); });
      });
    }, 700);
    setTimeout(function () { if (card) card.remove(); }, 15000);
  };
  // the style picker used to open first (a scrolling screen before any fight): a new pilot starts as Balanced (AX-00 + LINK Sera);
  // the style can be changed any time from the menu (성향)
  var pre = 0, ivp = setInterval(function () { var nw = isNew(); if (nw === null) { if (++pre > 40) clearInterval(ivp); return; } clearInterval(ivp); if (!nw) return; try { var r = R(); if (!r.cls0) { r.cls0 = 'mech3'; try { P.faction = P.faction || 'fed'; } catch (e) { } try { saveP(); } catch (e) { } } } catch (e) { } }, 100);
  var seen = 0, t0 = Date.now();
  var iv = setInterval(function () {
    if (Date.now() - t0 > 60000) { clearInterval(iv); return; }
    if (!ready()) { seen = 0; return; }
    var nw = isNew(); if (nw === null) return;
    if (nw === false) { mark(); clearInterval(iv); return; }
    if (++seen < 4) return;                 // new for ~2 s in a row (a cloud record has time to arrive)
    clearInterval(iv); mark(); showCard(); setTimeout(function () { if (!cancelled) start(); }, 2000);
  }, 500);
  window.__ftueGo = function () { showCard(); setTimeout(start, 2000); };
})();
