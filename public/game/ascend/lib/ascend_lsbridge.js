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
      else if (S.ext) { var e2 = S.ext; S.ext = null; setTimeout(function () { try { e2.restoreContext(); } catch (e) { } setTimeout(function () { window.__glQuiet = 0; }, 1500);
        setTimeout(function () { try { if (R.r.getContext().isContextLost()) R.r.forceContextRestore(); } catch (e) { } }, 2500); }, 60); }
    } catch (e) { }
  };

  var RX = function () { if (window.__rpgX) return window.__rpgX;   /* v5.14: 이야기 장을 아직 안 열었으면 __rpgX가 비어 도전 던전이 늘 기본 기체(세이버)·기본 능력치로 나갔다. 항상 있는 값으로 대신 읽는다 */
    var F0 = window.__rpgF || {}, A0 = window.__A || {}; return { R: F0.R, EPIS: F0.EPIS, MECHS: A0.MECHS, arkStats: window.__arkStats, plv: function () { try { return F0.R().lv || 1; } catch (e) { return 1; } }, tx: function (o) { return o ? (typeof LANG !== 'undefined' && LANG !== 'ko' ? o.en : o.ko) : ''; } }; };
  var frameOf = function () { try { return RX().R().mech; } catch (e) { return 'mech3'; } };
  /* v4.48 (user: "은하원정에 보스는 왜 제타여왕만 있지? 골고루 나와야 하지 않나?"): Last Stand chapters 1-24 all end with the Zeta Queen.
     Each expedition chapter now has its own boss line-up (Zeta beasts, Empire guard frames, corrupted aces, Alpha guardians, Omega giants,
     the divine trial frames); the chapter's last battle meets its signature boss, the others rotate through the rest. */
  var BOSS = { e_p: ['goliath', 'scorp', 'brood', 'queen'], e0: ['brood', 'goliath', 'dk_mech3', 'scorp', 'queen'], e1: ['mb_impg', 'dk_mech4', 'mb_heavy', 'mb_aurora'],
    e2: ['goliath', 'dk_m_artillery', 'mb_wall', 'dk_m_titan'], e3: ['keeper', 'mb_guard', 'dk_m_ranger', 'mb_core', 'warden'], e4: ['mb_p5_1', 'mb_p5_3', 'dk_mech_leg', 'mb_seraphine', 'mb_p5_5'],
    e5: ['mb_p6_2', 'dk_m_phantom', 'mb_p6_1', 'mb_p6_6', 'mb_p7_6'], e6: ['mb_p9_2', 'mb_p9_4', 'mb_p9_3', 'mb_p9_6'] };
  var BOSS_ALL = [].concat(BOSS.e0, BOSS.e1, BOSS.e2, BOSS.e3, BOSS.e4, BOSS.e5, BOSS.e6, ['dk_m_samurai', 'dk_m_striker', 'dk_m_guardian', 'dk_m_sky', 'dk_m_wizard', 'dk_m_origin', 'mb_rex', 'mb_spy', 'mb_proto', 'mb_moon']);
  window.__lsBossPick = function (epi, idx, last) { var p = BOSS[epi] || BOSS_ALL; if (last) return p[p.length - 1]; return p[Math.max(0, idx) % Math.max(1, p.length - 1)]; };
  // v4.51: the android riding in the frame goes into the expedition battle with its signature area skill (same skill tree bonuses)
  var andOf = function () { try { var r = window.__rpgF && __rpgF.R(), crew = ((r && r.links3) || []).filter(function (k) { return (window.__ANDSK || {})[k]; }); var k = crew[0] || 'link2', A = (window.__ANDSK || {})[k]; if (!A) return null;
      var s = (window.__skA && window.__skA()) || {}, LK = (window.__rpgF && __rpgF.LINKS) || {}, tx = function (o) { return o ? (typeof LANG !== 'undefined' && LANG !== 'ko' ? o.en : o.ko) : ''; };
      return { k: k, kind: A.kind, col: A.col, name: tx(A.n), who: tx((LK[k] || {}).n) || k, img: '../ascend/models/portraits/' + k + '.png', cd: A.cd * (s.cd || 1), dmg: (s.dmg || 1) * (1 + .12 * Math.max(0, crew.length - 1)), r: s.r || 1, twice: !!s.twice }; } catch (e) { return null; } };
  var ownW = function (k) { try { var L = (window.__LOADOUT || {})[k]; return !!(L && L.kind === 'own'); } catch (e) { return false; } };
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
    try { chal.boss = window.__lsBossPick(epi, idx, last || !!n.boss); } catch (e) { }
    var nm = ''; try { nm = X0.tx(M.n); } catch (e) { }
    return { kit: KIT[k] || 'mech3', model: M.mdl || k, name: nm, frame: k, chal: chal, swarm: 1.2 + Math.min(.3, act * .05), android: andOf(), sk: (window.__skTree && window.__skTree.ls) ? window.__skTree.ls() : null,   /* v5.12: 진화표 효과도 원정 전투로 */
      arm: ownW(k) ? '' : undefined, off: ownW(k) ? '' : undefined, prim: ownW(k) ? 'saber' : undefined,
      sig: ownW(k) ? [['dash', LLm('섬광 돌격', 'Flash Assault')], ['slash', LLm('5연격', 'Five Cuts')]] : undefined };   /* v5.15: 자기 쌍검 기체는 방패 카드 대신 쌍검 고유 기술 */   /* v5.14: 자기 쌍검을 가진 모델(나이트)은 원정에서도 총·방패 없이 */
  };
  function LLm(ko, en) { return LL(ko, en); }

  /* v4.38 (user: the waiting screens looked like concept art, finish them): the sortie loading screen now looks like a real game's —
     chapter art with a slow push-in, chapter / planet / mission, a progress bar that fills while the battlefield loads, rotating tips
     and Sera on the radio. Errors still show the plain message with the two buttons. */
  var LBG = { e_p: 'hangar', e0: 'seoul', e1: 'station', e2: 'fire', e3: 'ice', e4: 'temple', e5: 'gate', e6: 'sanctum' };
  var TIPS = [['이동하면서 싸우세요. 적 무리 가장자리를 돌며 쏘면 포위당하지 않습니다.', 'Keep moving. Circle the edge of a swarm so you never get surrounded.'],
    ['붉은 경고 표시가 뜨면 바로 옆으로 피하세요. 보스의 큰 공격입니다.', 'When a red warning appears, sidestep at once — it is a boss attack.'],
    ['궁극기는 적이 가장 많이 모였을 때 쓰면 효과가 가장 큽니다.', 'Save your ultimate for the moment the enemy is most bunched up.'],
    ['위기 때는 비행 형태로 변신해 빠르게 빠져나가세요.', 'In a pinch, transform into flight form and break away.'],
    ['세라의 제안은 판세를 바꿉니다. 왼쪽 모니터를 확인하세요.', 'Sera\'s suggestions can turn a fight. Watch the left monitor.'],
    ['격납고에서 장비를 강화하면 원정이 훨씬 쉬워집니다.', 'Upgrading gear in the hangar makes the expedition much easier.']];
  var txo = function (o) { try { return RX().tx ? RX().tx(o) : (o && (o.ko || o.en)) || ''; } catch (e) { return (o && (o.ko || o.en)) || ''; } };
  var loadScr = function (c) {
    var OV = S.ov || null; var E = S.E || {}, n = S.n || {}, ch = OV ? OV.ch : E.id === 'e_p' ? 'PROLOGUE' : /^e(\d)$/.test(E.id || '') ? 'CHAPTER 0' + (+E.id.slice(1) + 1) : 'SORTIE';
    var obj = n.x ? txo(n.x) : n.boss ? LL('보스를 쓰러뜨려라', 'Defeat the boss') : LL('전장을 지켜 내라', 'Hold the battlefield');
    /* v5.12 (테스터 의견): 로딩 화면에 기기에 맞는 조작 안내 한 줄. 폰은 터치 이동·변신 단추부터, PC는 키보드 */
    var touchDev = (function () { try { return matchMedia('(pointer:coarse)').matches || ('ontouchstart' in window); } catch (e) { return false; } })();
    var ctl = touchDev ? LL('조작 · 화면 왼쪽을 끌어 이동 · 공격은 자동 · 오른쪽 아래 단추: 변신(F) · 대시 · 기술(E·R) · 필살기(Q)', 'Controls · drag the left side to move · attacks are automatic · bottom-right buttons: transform (F) · dash · skills (E·R) · ultimate (Q)') : LL('조작 · WASD 이동 · 공격은 자동 · Space 대시 · F 변신 · E·R 기술 · Q 필살기', 'Controls · WASD move · attacks are automatic · Space dash · F transform · E·R skills · Q ultimate');
    c.style.cssText += ';align-items:stretch;justify-content:flex-end;gap:0;padding:0;overflow:hidden';
    c.innerHTML = '<style>@keyframes lsbZoom{from{transform:scale(1.04)}to{transform:scale(1.14)}}@keyframes lsbIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@keyframes lsbScan{from{background-position:0 0}to{background-position:0 6px}}' +
      '#lsBridge .lb-bg{position:absolute;inset:-4%;background:#05070d center/cover no-repeat;animation:lsbZoom 14s ease-out forwards;filter:saturate(1.1)}#lsBridge .lb-sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(3,5,11,.55) 0%,rgba(3,5,11,.1) 35%,rgba(3,5,11,.7) 70%,rgba(3,5,11,.96) 100%),repeating-linear-gradient(180deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px);animation:lsbScan .6s linear infinite}' +
      '#lsBridge .lb-tp{position:absolute;left:max(4vw,22px);top:max(5vh,20px);animation:lsbIn .6s ease both}#lsBridge .lb-ch{font:800 12px Rajdhani,sans-serif;letter-spacing:.45em;color:#ffd166}#lsBridge .lb-ti{font:900 clamp(26px,4.4vw,52px)/1.08 "Noto Sans KR",sans-serif;margin:6px 0 4px;text-shadow:0 3px 22px rgba(0,0,0,.85)}#lsBridge .lb-pl{font-size:clamp(13px,1.4vw,16px);opacity:.85;letter-spacing:.06em}' +
      '#lsBridge .lb-ob{margin-top:14px;display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-left:3px solid #ff6a5a;background:rgba(10,12,20,.6);font:700 clamp(12px,1.25vw,15px) "Noto Sans KR",sans-serif}' +
      '#lsBridge .lb-bt{position:relative;padding:0 max(4vw,22px) max(4.5vh,18px);animation:lsbIn .6s .15s ease both}#lsBridge .lb-tip{font-size:clamp(12px,1.2vw,14.5px);opacity:.88;min-height:2.6em;max-width:780px;line-height:1.45}#lsBridge .lb-tip b{color:#9ff6ff;margin-right:6px;font-weight:800}' +
      '#lsBridge .lb-row{display:flex;align-items:center;gap:12px;margin-top:8px}#lsBridge .lb-bar{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}#lsBridge .lb-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7df9ff,#ffd166);box-shadow:0 0 12px rgba(125,249,255,.6);transition:width .35s ease}#lsBridge .lb-st{font:700 12px Rajdhani,"Noto Sans KR",sans-serif;letter-spacing:.12em;min-width:150px;text-align:right;opacity:.8}' +
      '#lsBridge .lb-se{position:absolute;right:max(4vw,22px);bottom:calc(max(4.5vh,18px) + 54px);display:flex;align-items:flex-end;gap:10px;animation:lsbIn .6s .35s ease both;max-width:46vw}#lsBridge .lb-se .pf{width:clamp(54px,7vw,84px);height:clamp(54px,7vw,84px);border-radius:10px;border:1px solid rgba(125,249,255,.5);background:radial-gradient(circle at 50% 30%,#1d3a5c,#0b1426);overflow:hidden;flex:0 0 auto}#lsBridge .lb-se .pf img{width:100%;height:100%;object-fit:cover;object-position:50% 0;transform:scale(2.6);transform-origin:50% 6%}#lsBridge .lb-se div{padding:8px 12px;border-radius:10px 10px 10px 2px;background:rgba(8,16,30,.82);border:1px solid rgba(125,249,255,.3);font-size:clamp(12px,1.15vw,14px);line-height:1.45}#lsBridge .lb-se small{display:block;color:#7df9ff;font-weight:800;font-size:11px;letter-spacing:.08em;margin-bottom:2px}' +
      '#lsBridge .lb-mk{width:9px;height:9px;flex:0 0 auto;transform:rotate(45deg);border:2px solid #ff6a5a;box-sizing:border-box}#lsBridge .lb-ct{margin-top:6px;max-width:min(92vw,760px);padding:6px 12px;border-left:3px solid #7df9ff;background:rgba(10,12,20,.6);font:700 clamp(11.5px,1.15vw,14px)/1.45 "Noto Sans KR",sans-serif;color:#dff6ff}' +
      '@media(max-height:480px){#lsBridge .lb-se{display:none}#lsBridge .lb-ob{margin-top:8px}#lsBridge .lb-ct{margin-top:4px}}</style>' +
      '<div class="lb-bg" style="background-image:url(bg/' + ((OV && OV.bg) || LBG[E.id] || 'space') + '.jpg)"></div><div class="lb-sh"></div>' +
      '<div class="lb-tp"><div class="lb-ch">' + ch + '</div><div class="lb-ti">' + (OV ? OV.ti : E.t ? txo(E.t).replace(/^[^·]*·\s*/, '') : 'SORTIE') + '</div><div class="lb-pl">' + (E.planet ? txo(E.planet) : '') + '</div><div class="lb-ob"><i class="lb-mk"></i>' + obj + '</div><div class="lb-ct">' + ctl + '</div></div>' +
      '<div class="lb-se"><span class="pf"><img src="models/portraits/link2.png" alt="" onerror="this.style.display=\'none\'"></span><div><small>SERA · LINK</small>' + LL('링크 연결 중… 조종사, 강하 준비하세요.', 'Linking… Pilot, prepare to drop.') + '</div></div>' +
      '<div class="lb-bt"><div class="lb-tip"></div><div class="lb-row"><div class="lb-bar"><i></i></div><div class="lb-st"></div></div></div>';
    var ti = 0, tip = c.querySelector('.lb-tip'), bar = c.querySelector('.lb-bar i'), stx = c.querySelector('.lb-st');
    var showTip = function () { var t2 = TIPS[(ti++ + Math.floor(Math.random() * TIPS.length)) % TIPS.length]; tip.innerHTML = '<b>TIP</b>' + LL(t2[0], t2[1]); };
    showTip(); clearInterval(S.tipT); S.tipT = setInterval(showTip, 4200);
    clearInterval(S.barT); S.barT = setInterval(function () { if (!S.wrap) { clearInterval(S.barT); clearInterval(S.tipT); return; } var k = Math.min(.92, 1 - Math.exp(-(performance.now() - S.t0) / 4200)); bar.style.width = (k * 100).toFixed(1) + '%'; }, 200);
    S.lb = { stx: stx, bar: bar };
  };
  var cover = function (txt, err) {
    var c = S.wrap && S.wrap.querySelector('.lsb-msg'); if (!c) return;
    if (!err) { if (!S.lb || !c.querySelector('.lb-bt')) loadScr(c); if (S.lb) S.lb.stx.textContent = txt; return; }
    clearInterval(S.tipT); clearInterval(S.barT); S.lb = null; c.style.justifyContent = 'center'; c.style.alignItems = 'center'; c.style.gap = '12px';
    c.innerHTML = '<div style="font:800 12px Rajdhani,sans-serif;letter-spacing:.4em;opacity:.7">SORTIE</div><div>' + txt + '</div>' + (err ? '<div style="display:flex;gap:10px;margin-top:6px"><button class="lsb-old">' + LL('기존 전투로 출격', 'Use the classic battle') + '</button><button class="lsb-x">' + LL('취소', 'Cancel') + '</button></div>' : '');
    if (err && S.cb) { var ob = c.querySelector('.lsb-old'); if (ob) ob.remove(); var cb0 = S.cb; c.querySelector('.lsb-x').onclick = function () { S.cb = null; close(); try { cb0(null); } catch (e) { } }; return; }
    if (err) { c.querySelector('.lsb-old').onclick = function () { var E = S.E, n = S.n; close(); window.__lsSkip = 1; try { RX().go(E, Object.assign({}, n, { __picked: 1 })); } finally { window.__lsSkip = 0; } };
      c.querySelector('.lsb-x').onclick = function () { close(); try { RX().openRpg(); } catch (e) { } }; }
  };

  var close = function () {
    S.on = false; S.ov = null; clearInterval(S.poll); removeEventListener('message', onMsg);
    if (S.wrap) { try { S.wrap.querySelector('iframe').src = 'about:blank'; } catch (e) { } S.wrap.remove(); S.wrap = null; }
    gl(false); audio(false);
  };
  var finish = function (res) {
    var cb = S.cb; S.cb = null; if (cb) { close(); try { cb(res || null); } catch (e) { window.__lsErr = 'chal ' + String(e).slice(0, 160); } return; }
    var X = S.X; close(); if (!X) return;
    X.lsRun = res || null; window.__rpgRes = { win: !!(res && res.won), X: X };
    try { if (window.__ascend && __ascend.leaveMatch) __ascend.leaveMatch(); else leaveMatch(); } catch (e) { window.__lsErr = 'leave ' + String(e && e.stack || e).slice(0, 200); }
  };
  function onMsg(ev) {
    if (ev.origin !== location.origin || !ev.data || !ev.data.lsAscend) return;
    var d = ev.data; if (d.lsAscend === 'end') S.gotEnd = d.res; else if (d.lsAscend === 'close') finish(d.res || S.gotEnd); else if (d.lsAscend === 'error') cover(LL('전장을 불러오지 못했습니다.', 'The battlefield failed to load.'), true);
  }

  try { Object.defineProperty(window, '__lsOn', { get: function () { return !!S.on; }, configurable: true }); } catch (e) { }
  /* v4.44 Challenge Dungeon (Last Stand's tower, now inside the Galactic Expedition, one economy): floor t → a Last Stand stage with
     rising threat; the result comes back to the caller (rewards are paid by ascend_front.js) */
  window.__lsChallenge = function (t, done) {
    try {
      if (S.on || window.__lsOff) return false; var X0 = RX(), EP = (window.__rpgF && __rpgF.EPIS) || X0.EPIS || [];
      var ch = ((t - 1) % 28) + 1, loop = Math.floor((t - 1) / 28), E = EP[Math.min(EP.length - 1, Math.floor((ch - 1) / 4))] || EP[0] || {};
      var n = { t: 'battle', x: { ko: '도전 던전 ' + t + '층 · ' + (t % 5 === 0 ? '수문장 격파' : '끝까지 살아남아라'), en: 'Challenge floor ' + t + ' · ' + (t % 5 === 0 ? 'defeat the warden' : 'survive to the end') }, boss: t % 5 === 0 };
      var cfg = plan(E, n, {}); cfg.chal.ch = ch; cfg.chal.label = LL('도전 던전 ', 'Challenge ') + t + LL('층', 'F'); cfg.chal.threat = 1 + loop * .45 + (t % 5 === 0 ? .15 : 0); cfg.chal.boss = BOSS_ALL[(t - 1) % BOSS_ALL.length]; cfg.swarm = Math.min(2.2, 1.2 + t * .02);
      S.cb = done; S.ov = { ch: 'CHALLENGE DUNGEON', ti: LL('도전 던전 ', 'Challenge ') + t + LL('층', 'F'), bg: t % 5 === 0 ? 'gate' : null }; return launchCfg(E, n, cfg, { epi: 'chal', chal: t });
    } catch (e) { window.__lsErr = String(e && e.stack || e).slice(0, 300); S.cb = null; return false; }
  };
  window.__lsBattle = function (E, n) {
    try {
      if (window.__lsSkip || window.__lsOff || S.on || !E || !n) return false;
      if (n.obj || n.quest) return false;            // hunting field, squad dungeon, duel, side quests: ASCEND engine
      var X = { epi: E.id, map: E.map, waves: n.waves, boss: n.boss, diff: n.diff, rw: n.rw, choice: n.t !== 'battle', patrol: !!n.patrol, quest: null, obj: null };
      var cfg = plan(E, n, X);
      return launchCfg(E, n, cfg, X);
    } catch (e) { window.__lsErr = String(e && e.stack || e).slice(0, 300); S.on = false; return false; }
  };
  var launchCfg = function (E, n, cfg, X) {
    try {
      S.on = true; S.X = X; S.E = E; S.n = n; S.gotEnd = null; S.t0 = performance.now();
      try { var hd = RX().hide; if (hd) hd('#rpg'); else document.getElementById('rpg').classList.add('hidden'); } catch (e) { }
      var w = document.createElement('div'); w.id = 'lsBridge';
      w.style.cssText = 'position:fixed;inset:0;z-index:9900;background:#03050b';
      w.innerHTML = '<div class="lsb-msg" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#cfe0ff;font:700 16px Noto Sans KR,sans-serif"></div>' +
        '<iframe allow="autoplay; fullscreen" style="position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent"></iframe>' +
        '<style>#lsBridge .lsb-msg button{padding:10px 18px;border-radius:8px;border:1px solid #3a4a6a;background:#101a30;color:#e8f0ff;font-weight:800}</style>';
      document.body.appendChild(w); S.wrap = w; cover(LL('전장으로 이동 중…', 'Heading to the battlefield…'));
      audio(true); gl(true); addEventListener('message', onMsg);
      var fr = w.querySelector('iframe'); var lq = ''; try { if (window.__ascI18n && __ascI18n.lang) lq = '&lang=' + __ascI18n.lang; else if (typeof P !== 'undefined' && P && P.lang) lq = '&lang=' + P.lang; } catch (e) { } fr.src = LS_URL + lq + '&t=' + Date.now();   // 사용자가 ASCEND에서 언어를 골랐으면 원정 전투도 같은 언어로(아니면 휴대폰 언어)
      var sent = false;
      S.poll = setInterval(function () {
        if (!S.on) { clearInterval(S.poll); return; }
        var LSw = null; try { LSw = fr.contentWindow && fr.contentWindow.LS; } catch (e) { }
        if (!sent && LSw && LSw.ready) { sent = LSw.ascendRun(cfg); if (sent) { var m = w.querySelector('.lsb-msg'); if (m) { m.style.zIndex = '3'; if (S.lb) S.lb.stx.textContent = LL('전장 구축 중…', 'Building the battlefield…');
              /* keep this screen over the battlefield until Last Stand has really finished loading (its own plain cover is gone) */
              var t1 = performance.now(), wt = setInterval(function () { var cv = null; try { cv = fr.contentWindow.document.getElementById('embCover'); } catch (e) { }
                if (cv && performance.now() - t1 < 60000 && S.wrap) return; clearInterval(wt);
                try { if (S.lb) { S.lb.bar.style.width = '100%'; S.lb.stx.textContent = LL('강하!', 'DROP!'); } } catch (e) { } clearInterval(S.barT); clearInterval(S.tipT); m.style.transition = 'opacity .5s'; setTimeout(function () { m.style.opacity = '0'; m.style.pointerEvents = 'none'; }, 300); setTimeout(function () { m.style.display = 'none'; }, 850); }, 200); } } }
        if (!sent && performance.now() - S.t0 > 45000) { clearInterval(S.poll); cover(LL('전장을 불러오지 못했습니다.', 'The battlefield failed to load.'), true); }
      }, 250);
      return true;
    } catch (e) { window.__lsErr = String(e && e.stack || e).slice(0, 300); S.on = false; return false; }
  };
  // Last Stand kit per frame (weapon, E skill, cooldown, Q ultimate, trait) — shown in the hangar as the expedition kit
  var KINFO = {"mech4": ["방패", "섬광 돌격", 7.0, "천검 낙하", "대시 재사용 -40% · 장갑 +20"], "m_samurai": ["카타나", "발도", 6.0, "천섬", "근접 피해 +25% · 불꽃 드론으로 시작"], "m_striker": ["레이저 소총", "과충전", 9.0, "레이저 폭풍", "치명타 +10% · 소총 2단계로 시작"], "mech3": ["빔 세이버", "손바닥 레이저", 5.0, "불사조 일섬", "가까이선 베고 멀면 손바닥 레이저 · 필살 게이지 +20%"], "m_guardian": ["산탄 캐논", "방패 돌진", 6.0, "수호 결계", "받는 피해 -20% · 가까울수록 강함"], "m_titan": ["회전 기관포", "지면 강타", 6.0, "타이탄 낙하", "초당 내구 1% 회복 · 쏘수록 빨라짐"], "m_ranger": ["레일 저격총", "후방 도약", 7.0, "위성 저격", "멈춰 있으면 피해 +30% · 한 줄을 모두 꾰뚫는다"], "m_artillery": ["해머", "박격포 3연발", 5.0, "융단 포격", "포탄이 넓게 터진다 · 어깨 곡사포"], "m_sky": ["유도 미사일", "급강하 폭격", 6.0, "미사일 폭풍", "비행 재사용 대기 거의 없음 · 이동 +10%"], "m_phantom": ["소음 소총", "광학 은신", 10.0, "그림자 처형", "은신 뒤 첫 공격 3배 · 정밀 3점사"], "m_wizard": ["비트 레이저", "비트 사출", 7.0, "전방위 공격", "모든 재사용 -15% · 비트가 적을 저격"], "m_origin": ["알파 빔", "순간 이동", 6.0, "알파 노바", "모든 재사용 -20% · 끊임없이 지지는 광선"], "mech_leg": ["빛 깃털", "광익 방출", 5.0, "세라핌 강림", "모든 피해 +10% · 가까이선 대검, 멀면 빛 깃털"], "astra": ["방패", "수호 도약", 5.5, "수호의 빛", "받는 피해 -15% · 모든 재사용 -10%"], "rex": ["황금 대검", "제왕의 돌진", 5.5, "황금 사자 낙하", "받는 피해 -20% · 근접 피해 +25%"], "fortune": ["행운의 미사일", "행운의 도약", 5.0, "행운의 유성우", "치명타 +15% · 이동 +5%"], "lumen": ["성검", "빛의 일섬", 4.5, "성검 강림", "근접 피해 +30% · 초당 내구 +1"], "wraith": ["점사 소총", "사냥꾼의 그림자", 7.0, "사냥 개시", "치명타 +10% · 이동 +10%"], "ironlead": ["방패", "분대장의 돌격", 5.0, "분대여, 내 뒤로", "받는 피해 -25%"], "god": ["빛 깃털", "태양 깃털", 3.5, "태양 강림", "모든 피해 +15% · 피격 20% 확률로 피해 무효"], "god_white": ["성광 비트", "성광 비트", 5.0, "천상 포위", "비트 +2 · 모든 재사용 -25%"], "god_red": ["혈광 세이버", "혈월 발도", 4.0, "일식 천섬", "근접 피해 +40% · 적을 처치할 때마다 내구 1 회복"], "god_black": ["공허 광선", "공허 도약", 4.0, "심연 처형", "치명타 +20% · 이동 +10%"], "arkos": ["군주의 검", "군주의 일섬", 4.0, "아르케 붕괴", "근접 피해 +40% · 적을 처치할 때마다 내구 1 회복"], "zero": ["모든 기종 전환", "제로 시프트", 4.0, "어센드 노바", "어느 장이든 추천 기종 보너스 · 모든 재사용 -20%"]};
  var KINFO_EN = {"mech4": ["Pistol & shield", "Flash Charge", 7.0, "Heaven Blade Drop", "Dash cooldown −40% · Armor +20"], "m_samurai": ["Katana", "Quickdraw", 6.0, "Heaven Flash", "Melee DMG +25% · Starts with Flame Drones"], "m_striker": ["Laser Rifle", "Overcharge", 9.0, "Laser Storm", "Crit +10% · Starts with Rifle Lv 2"], "mech3": ["Beam Saber", "Palm Laser", 5.0, "Phoenix Slash", "Slashes up close, palm laser at range · Ultimate gauge +20%"], "m_guardian": ["Scatter Cannon", "Shield Rush", 6.0, "Guardian Barrier", "Damage taken −20% · Stronger up close"], "m_titan": ["Rotary Gun", "Ground Slam", 6.0, "Titanfall", "Regen 1% HP/s · Fires faster over time"], "m_ranger": ["Rail Sniper", "Backstep", 7.0, "Satellite Snipe", "DMG +30% while standing still · Pierces a whole line"], "m_artillery": ["Hammer & howitzer", "Triple Mortar", 5.0, "Carpet Bombing", "Wide shell blasts · Shoulder howitzer"], "m_sky": ["Homing Missiles", "Dive Bomb", 6.0, "Missile Storm", "Almost no flight cooldown · Move +10%"], "m_phantom": ["Silenced Rifle", "Optical Cloak", 10.0, "Shadow Execution", "First hit after cloak ×3 · 3-round burst"], "m_wizard": ["Bit Laser", "Bit Launch", 7.0, "All-Range Attack", "All cooldowns −15% · Bits snipe enemies"], "m_origin": ["Alpha Beam", "Teleport", 6.0, "Alpha Nova", "All cooldowns −20% · Constant burning beam"], "mech_leg": ["Light Feathers", "Light Wing Burst", 5.0, "Seraphim Descent", "All DMG +10% · Greatsword up close, light feathers at range"], "astra": ["Alpha beam & shield", "Guardian Leap", 5.5, "Guardian Light", "Damage taken -15% · All cooldowns -10%"], "rex": ["Golden greatsword", "Emperor's Charge", 5.5, "Golden Lion Drop", "Damage taken -20% · Melee damage +25%"], "fortune": ["Lucky missiles", "Lucky Leap", 5.0, "Lucky Meteor Shower", "Crit +15% · Move +5%"], "lumen": ["Holy sword", "Light Slash", 4.5, "Holy Sword Descent", "Melee DMG +30% · HP/s +1"], "wraith": ["Burst rifle", "Hunter's Shadow", 7.0, "Hunt Begins", "Crit +10% · Move +10%"], "ironlead": ["Shotgun & shield", "Squad Leader's Charge", 5.0, "Squad, behind me", "Damage taken -25%"], "god": ["Light Feathers", "Sun Feather", 3.5, "Solar Descent", "All DMG +15% · 20% chance to negate hits"], "god_white": ["Holy Bits", "Holy Bits", 5.0, "Heavenly Siege", "Bits +2 · All cooldowns −25%"], "god_red": ["Blood-light saber", "Blood Moon Draw", 4.0, "Eclipse Flash", "Melee DMG +40% · Heal 1 HP per kill"], "god_black": ["Void Ray", "Void Leap", 4.0, "Abyss Execution", "Crit +20% · Move +10%"], "arkos": ["Sovereign's blade", "Sovereign Slash", 4.0, "Arche Collapse", "Melee DMG +40% · Heal 1 HP per kill"], "zero": ["Switches between all frame types", "Zero Shift", 4.0, "Ascend Nova", "Recommended-type bonus in every chapter · All cooldowns -20%"]};
  window.__lsKit = function (k) { var id = KIT[k] || 'mech3', en = (typeof LANG !== 'undefined' && LANG === 'en'), v = (en && KINFO_EN[id]) || KINFO[id]; return v ? { kit: id, w: v[0], e: v[1], ecd: v[2], q: v[3], pass: v[4] } : null; };
  // 사용자 요청(2026-11-30): 기체·적 발밑의 검은 동그라미 그림자(blob)는 어색해서 모든 전장에서 뺀다 (공유 재질 하나를 숨긴다)
  var noBlob = setInterval(function () { try { var R = window.R3; if (!R || !R.ready || typeof R.M !== 'function') return; var m = R.M('blobm', function () { return new window.THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }); }); if (m) { m.visible = false; clearInterval(noBlob); } } catch (e) { } }, 1000);
  // 사용자 지적(2026-11-30): 기체 날개·장갑이 휘어 보인다 → 기체 모델(사람 파일럿·보병 제외)은 꼭짓점마다 가장 센 뼈 하나를 따르게 해서 판이 단단하게 움직인다
  var MECH_RE = /models\/(?:mech\d|mech_leg|m_[a-z]+|god(?:_[a-z]+)?|saber\d*|fed_(?:leg|hero|myth)_[a-z]+|emp_(?:leg|hero|myth|mp)_[a-z]+|alp_[a-z_]+|omg_[a-z_]+)(?:_alt)?\.glb/i;
  var rigidSkin = function (root) { try { root.traverse(function (o) { if (!o.isSkinnedMesh || o.geometry.userData.rigid) return; var w = o.geometry.attributes.skinWeight; if (!w) return;
    for (var i = 0; i < w.count; i++) { var a = Math.pow(w.getX(i), 6), b2 = Math.pow(w.getY(i), 6), c = Math.pow(w.getZ(i), 6), d = Math.pow(w.getW(i), 6), s = a + b2 + c + d || 1; w.setXYZW(i, a / s, b2 / s, c / s, d / s); }
    w.needsUpdate = true; o.geometry.userData.rigid = 1; }); } catch (e) { } };
  var hookLoader = setInterval(function () { var X = window.__TX; if (!X || !X.GLTFLoader) return; clearInterval(hookLoader); var P0 = X.GLTFLoader.prototype; if (P0.__rigid) return; P0.__rigid = 1; var ld = P0.load;
    P0.load = function (url, onLoad, onProg, onErr) { if (MECH_RE.test(String(url))) { var cb = onLoad; onLoad = function (g) { try { rigidSkin(g.scene); } catch (e) { } if (cb) cb(g); }; } return ld.call(this, url, onLoad, onProg, onErr); }; }, 30);
  // 전투 성향 선택 화면: 파일럿 그림이 전신이라 작은 동그라미에서 얼굴이 안 보였다 → 머리·어깨만 확대해서 보여 준다. 늦게 뜨거나 실패한 그림은 한 번 다시 받는다
  try { var pcs = document.createElement('style'); pcs.textContent = '#clsOv img[src*="portraits/"]{object-fit:cover!important;object-position:50% 0!important;object-view-box:inset(6% 33% 61% 33%)}'; document.head.appendChild(pcs);
    document.addEventListener('error', function (e) { var im = e.target; if (!im || im.tagName !== 'IMG' || im.__retry || !/portraits\/|thumbs\//.test(im.getAttribute('src') || '')) return; im.__retry = 1; setTimeout(function () { im.src = im.getAttribute('src').split('?')[0] + '?r=' + Date.now(); }, 800); }, true); } catch (e) { }
  // 언어 고르기(6개 언어)는 lib/ascend_i18n.js가 맡는다
  // 사용자 요청(11-30): 폰 접기·덮기·화면 보호·잠금·전화 → 소리를 바로 끈다(전투 일시정지는 ascend_dimobile 이 한다). 다시 보이면 소리만 돌아오고 전투는 '계속하기'를 눌러야 이어진다
  var quiet = function (h) { try { if (S.on && !h) return; for (var i = 0; i < S.ctxs.length; i++) { try { h ? S.ctxs[i].suspend() : S.ctxs[i].resume(); } catch (e) { } }
      try { if (typeof SFX !== 'undefined' && SFX && SFX.ctx) { h ? SFX.ctx.suspend() : SFX.ctx.resume(); } } catch (e) { }
      document.querySelectorAll('audio').forEach(function (a) { try { if (h) { if (!a.paused) { a.__qP = 1; a.pause(); } } else if (a.__qP) { a.__qP = 0; a.play().catch(function () { }); } } catch (e) { } });
      if (h) { try { speechSynthesis.cancel(); } catch (e) { } } } catch (e) { } };
  document.addEventListener('visibilitychange', function () { quiet(document.hidden); }); addEventListener('pagehide', function () { quiet(true); }); document.addEventListener('freeze', function () { quiet(true); });
  try { if (navigator.audioSession && navigator.audioSession.addEventListener) navigator.audioSession.addEventListener('statechange', function () { if (navigator.audioSession.state === 'interrupted') quiet(true); }); } catch (e) { }
  try { if (navigator.mediaSession) { navigator.mediaSession.metadata = null; ['play', 'pause', 'stop', 'seekbackward', 'seekforward', 'previoustrack', 'nexttrack'].forEach(function (a) { try { navigator.mediaSession.setActionHandler(a, null); } catch (e) { } }); } } catch (e) { }
  window.__lsBridgeInfo = function () { return { on: S.on, KIT: KIT, ctxs: S.ctxs.length }; };
})();
