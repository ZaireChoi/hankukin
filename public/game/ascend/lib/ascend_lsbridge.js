/* ASCEND v4.22 — 은하 원정 전투를 라스트 스탠드 전투 엔진으로 (사용자 결정 2026-11-30)
   Why: the expedition battles ran on the big AI-army engine (1,500+ separate 3D objects, several pose layers fighting over the
   same mech), so they lagged and the mechs moved awkwardly. Last Stand draws each enemy kind in one batch (up to 175 on PC,
   100 on phones), has the natural robot motion, per-frame unique skills, detailed Zeta swarms, waves, elites and boss phases.
   What this file does:
     · story battles, choice battles and patrols in 은하 원정 open Last Stand full-screen (same site, /game/laststand/?embed=ascend)
     · the frame picked in the sortie picker goes in with its own ASCEND 3D model; its weapons and skills come from the Last Stand
       frame of the same role (KIT below); ASCEND gear / awakening / links and pilot level scale its damage and armour
     · each chapter maps onto the matching Last Stand act (1장 네오 서울 = 1막 ... ), the chapter's last battle is the 결전
     · the result comes back into the normal expedition flow (rewards, story progress, patrol) — no second economy
     · hunting fields, squad dungeon, duel, faction battles and online play stay on the ASCEND engine
     · while Last Stand runs, ASCEND stops drawing, mutes its music and gives its graphics memory back (restored on return)
     · if Last Stand cannot load (45 s), the battle falls back to the old engine */
(function () {
  'use strict';
  if (window.__lsBridge) return; window.__lsBridge = 1;
  var LS_URL = '/game/laststand/?embed=ascend';
  // ASCEND frame -> Last Stand frame whose weapons and skills it uses (same role)
  var KIT = {
    saber0: 'mech3', mech3: 'mech3', mech4: 'mech4', m_ranger: 'm_ranger', m_artillery: 'm_artillery', m_guardian: 'm_guardian', m_titan: 'm_titan',
    m_sky: 'm_sky', m_striker: 'm_striker', m_wizard: 'm_wizard', m_phantom: 'm_phantom', m_origin: 'm_origin', m_samurai: 'm_samurai', mech_leg: 'mech_leg',
    god: 'god', god_red: 'god_red', god_black: 'god_black', god_white: 'god_white',
    fed_leg_astra: 'astra', fed_hero_longshot: 'm_ranger', fed_hero_bastion: 'ironlead', fed_hero_atlas: 'm_wizard', fed_hero_mortar: 'm_artillery',
    fed_leg_orion: 'm_striker', fed_leg_tempest: 'fortune', fed_myth_libertas: 'zero',
    emp_leg_aurelian: 'rex', emp_myth_sol: 'god', emp_hero_lancer: 'lumen', emp_mp_assault: 'm_striker', emp_mp_heavy: 'm_titan', emp_mp_artillery: 'm_artillery',
    emp_hero_archer: 'm_ranger', emp_hero_inquisitor: 'm_samurai', emp_hero_herald: 'm_origin', emp_leg_valerian: 'mech4', emp_leg_gravis: 'm_guardian',
    alp_leg_aeon: 'm_origin', alp_hero_prism: 'astra', alp_hero_seeker: 'm_sky', alp_hero_oracle: 'm_wizard', alp_hero_glyph: 'm_guardian', alp_leg_solaris: 'mech_leg', alp_myth_genesis: 'god_white',
    omg_leg_nocturne: 'god_black', omg_hero_venom: 'm_phantom', omg_hero_wraith: 'wraith', omg_hero_crusher: 'm_titan', omg_hero_hive: 'm_sky', omg_leg_warlord: 'arkos', omg_myth_eclipse: 'god_red'
  };
  // chapter -> Last Stand act (4 stages each: 1·2·3 then 결전)
  var ACT = { e_p: 0, e0: 0, e1: 1, e2: 2, e3: 3, e4: 4, e5: 5 };
  var REC = [1, 3, 8, 14, 20, 28, 36, 45];
  var LL = function (ko, en) { try { return (typeof L === 'function') ? L(ko, en) : ko; } catch (e) { return ko; } };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var S = { on: false, wrap: null, X: null, E: null, n: null, t0: 0, poll: 0, gotEnd: null, ctxs: [] };

  // --- audio: remember every AudioContext so ASCEND's music can be paused while Last Stand plays its own
  try {
    var AC0 = window.AudioContext || window.webkitAudioContext;
    if (AC0 && !AC0.__lsWrap) { var W2 = function () { var c = new (Function.prototype.bind.apply(AC0, [null].concat([].slice.call(arguments))))(); S.ctxs.push(c); return c; }; W2.prototype = AC0.prototype; W2.__lsWrap = 1; window.AudioContext = W2; if (window.webkitAudioContext) window.webkitAudioContext = W2; }
    var mb = window.__musicBus; if (typeof mb === 'function' && !mb.__ls) { window.__musicBus = function (c) { if (c && S.ctxs.indexOf(c) < 0) S.ctxs.push(c); return mb.apply(this, arguments); }; window.__musicBus.__ls = 1; }
  } catch (e) { }
  var audio = function (off) { for (var i = 0; i < S.ctxs.length; i++) { try { off ? S.ctxs[i].suspend() : S.ctxs[i].resume(); } catch (e) { } }
    document.querySelectorAll('audio').forEach(function (a) { try { if (off) { if (!a.paused) { a.__lsP = 1; a.pause(); } } else if (a.__lsP) { a.__lsP = 0; a.play().catch(function () { }); } } catch (e) { } }); };

  // --- ASCEND graphics: stop drawing and hand the GPU memory to Last Stand
  var gl = function (off) {
    try {
      var R = window.R3; if (!R || !R.r) return;
      if (off) { if (R.menu && !R.__lsMenu) { var m0 = R.menu; R.__lsMenu = m0; R.menu = function () { if (S.on) return; return m0.apply(this, arguments); }; }
        var ext = R.r.getContext().getExtension('WEBGL_lose_context'); if (ext && !R.r.getContext().isContextLost()) { window.__glQuiet = 1; S.ext = ext; ext.loseContext(); } }
      else if (S.ext) { var e2 = S.ext; S.ext = null; setTimeout(function () { try { e2.restoreContext(); } catch (e) { } setTimeout(function () { window.__glQuiet = 0; }, 1500); }, 60); }
    } catch (e) { }
  };

  var RX = function () { return window.__rpgX || {}; };
  var frameOf = function () { try { return RX().R().mech; } catch (e) { return 'mech3'; } };
  var plan = function (E, n, X) {
    var epi = E.id, act = ACT[epi] != null ? ACT[epi] : 5, bt = E.nodes.filter(function (b) { return b.t === 'battle'; });
    var idx = -1; for (var i = 0; i < bt.length; i++) if (bt[i] === n || (bt[i].x === n.x && bt[i].boss === n.boss && bt[i].waves === n.waves)) { idx = i; break; }
    var last = idx >= 0 && idx === bt.length - 1, stage = epi === 'e_p' ? 1 : last ? 4 : clamp(idx >= 0 ? idx + 1 : 2, 1, 3);
    var ch = act * 4 + stage;
    var X0 = RX(), k = frameOf(), M = (X0.MECHS || {})[k] || {}, a = {}; try { a = X0.arkStats() || {}; } catch (e) { }
    var lvRec = REC[(X0.EPIS || []).indexOf(E)] || 1, my = 1; try { my = X0.plv ? X0.plv() : (window.P && P.lv) || 1; } catch (e) { }
    var lvF = clamp(1 + (my - lvRec) * .025, .7, 1.35);
    var pDmg = clamp((a.dmg || 1) / (M.dmg || 1) * lvF, .6, 4), pHp = clamp((a.hp || 1) / (M.hp || 1) * lvF, .6, 4);
    var title = ''; try { title = X0.tx(E.t); } catch (e) { }
    var chal = { ch: ch, label: title || LLm('은하 원정', 'Expedition'), pDmg: pDmg, pHp: pHp };
    if (epi === 'e_p') { chal.threat = .9; chal.time = 180; }
    var nm = ''; try { nm = X0.tx(M.n); } catch (e) { }
    return { kit: KIT[k] || 'mech3', model: M.mdl || k, name: nm, frame: k, chal: chal, swarm: 1.2 + Math.min(.3, act * .05) };
  };
  function LLm(ko, en) { return LL(ko, en); }

  var cover = function (txt, err) {
    var c = S.wrap && S.wrap.querySelector('.lsb-msg'); if (!c) return;
    c.innerHTML = '<div style="font:800 12px Rajdhani,sans-serif;letter-spacing:.4em;opacity:.7">SORTIE</div><div>' + txt + '</div>' + (err ? '<div style="display:flex;gap:10px;margin-top:6px"><button class="lsb-old">' + LL('기존 전투로 출격', 'Use the classic battle') + '</button><button class="lsb-x">' + LL('취소', 'Cancel') + '</button></div>' : '');
    if (err) { c.querySelector('.lsb-old').onclick = function () { var E = S.E, n = S.n; close(); window.__lsSkip = 1; try { RX().go(E, Object.assign({}, n, { __picked: 1 })); } finally { window.__lsSkip = 0; } };
      c.querySelector('.lsb-x').onclick = function () { close(); try { RX().openRpg(); } catch (e) { } }; }
  };

  var close = function () {
    S.on = false; clearInterval(S.poll); removeEventListener('message', onMsg);
    if (S.wrap) { try { S.wrap.querySelector('iframe').src = 'about:blank'; } catch (e) { } S.wrap.remove(); S.wrap = null; }
    gl(false); audio(false);
  };
  var finish = function (res) {
    var X = S.X; close(); if (!X) return;
    X.lsRun = res || null; window.__rpgRes = { win: !!(res && res.won), X: X };
    try { if (window.__ascend && __ascend.leaveMatch) __ascend.leaveMatch(); else leaveMatch(); } catch (e) { window.__lsErr = 'leave ' + String(e && e.stack || e).slice(0, 200); }
  };
  function onMsg(ev) {
    if (ev.origin !== location.origin || !ev.data || !ev.data.lsAscend) return;
    var d = ev.data; if (d.lsAscend === 'end') S.gotEnd = d.res; else if (d.lsAscend === 'close') finish(d.res || S.gotEnd); else if (d.lsAscend === 'error') cover(LL('전장을 불러오지 못했습니다.', 'The battlefield failed to load.'), true);
  }

  window.__lsBattle = function (E, n) {
    try {
      if (window.__lsSkip || window.__lsOff || S.on || !E || !n) return false;
      if (n.obj || n.quest) return false;            // hunting field, squad dungeon, duel, side quests: ASCEND engine
      var X = { epi: E.id, map: E.map, waves: n.waves, boss: n.boss, diff: n.diff, rw: n.rw, choice: n.t !== 'battle', patrol: !!n.patrol, quest: null, obj: null };
      var cfg = plan(E, n, X);
      S.on = true; S.X = X; S.E = E; S.n = n; S.gotEnd = null; S.t0 = performance.now();
      try { var hd = RX().hide; if (hd) hd('#rpg'); else document.getElementById('rpg').classList.add('hidden'); } catch (e) { }
      var w = document.createElement('div'); w.id = 'lsBridge';
      w.style.cssText = 'position:fixed;inset:0;z-index:9900;background:#03050b';
      w.innerHTML = '<div class="lsb-msg" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#cfe0ff;font:700 16px Noto Sans KR,sans-serif"></div>' +
        '<iframe allow="autoplay; fullscreen" style="position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent"></iframe>' +
        '<style>#lsBridge .lsb-msg button{padding:10px 18px;border-radius:8px;border:1px solid #3a4a6a;background:#101a30;color:#e8f0ff;font-weight:800}</style>';
      document.body.appendChild(w); S.wrap = w; cover(LL('전장으로 이동 중…', 'Heading to the battlefield…'));
      audio(true); gl(true); addEventListener('message', onMsg);
      var fr = w.querySelector('iframe'); fr.src = LS_URL + '&t=' + Date.now();
      var sent = false;
      S.poll = setInterval(function () {
        if (!S.on) { clearInterval(S.poll); return; }
        var LSw = null; try { LSw = fr.contentWindow && fr.contentWindow.LS; } catch (e) { }
        if (!sent && LSw && LSw.ready) { sent = LSw.ascendRun(cfg); if (sent) { var m = w.querySelector('.lsb-msg'); if (m) m.style.display = 'none'; } }
        if (!sent && performance.now() - S.t0 > 45000) { clearInterval(S.poll); cover(LL('전장을 불러오지 못했습니다.', 'The battlefield failed to load.'), true); }
      }, 250);
      return true;
    } catch (e) { window.__lsErr = String(e && e.stack || e).slice(0, 300); S.on = false; return false; }
  };
  window.__lsBridgeInfo = function () { return { on: S.on, KIT: KIT, ctxs: S.ctxs.length }; };
})();
