/* ASCEND v4.46 — 기술 강화 · 진화 + 안드로이드 편성 (user 11-30: "전장에서 사용할 스킬들은 스킬포인트로 발전시킬 수 있다. 스킬을 강하게 하는 것도 있지만
   스킬을 진화시키는 것도 필요하다. 그렇지 않고서는 거듭되어 오는 전장과 앞으로 가야 할 전쟁에서 이길 수 없다." · "격납고에서 기체와 안드로이드의 조합")
   · 기술 5개: Q · E · R(궁극) · T(절대기술) · 안드로이드 고유기. 각 0~10단계. 단계마다 피해·재사용·충전이 좋아진다.
   · 5단계: 진화 — 두 갈래 중 하나를 고른다(기술의 모양이 바뀐다). 10단계: 각성(피해 +30 %, 고유 효과).
   · 기술 점수(SP) = 파일럿 레벨 + 이야기 장 클리어 ×2 + 해방한 행성 ×3 + 도전 던전 최고층 ÷2. 언제든 무료로 초기화.
   · 격납고(Hangar) 오른쪽 시트에 「안드로이드 편성」(좌석: 신화 기체 3석, 그 외 1석)과 「기술 강화」 단추가 붙는다. */
(function () {
  'use strict';
  var EN = function () { try { return typeof LANG !== 'undefined' && LANG !== 'ko'; } catch (e) { return false; } };
  var L2 = function (ko, en) { return EN() ? en : ko; };
  var K = function (ko, en) { return { ko: ko, en: en }; };
  var tx = function (o) { return o ? (EN() ? o.en : o.ko) : ''; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); };
  var F = function () { return window.__rpgF || null; };
  var R = function () { try { return F().R(); } catch (e) { return null; } };
  var save = function () { try { saveP(); } catch (e) { } };

  var SK = {
    Q: { k: 'Q', n: K('Q 기술', 'Q skill'), per: K('단계마다 피해 +7% · 재사용 -3%', 'Per rank: damage +7% · cooldown -3%'),
      ev: { a: { n: K('확산 레이저', 'Spread Laser'), d: K('Q를 쓸 때 양옆으로 빔 2줄이 함께 나간다.', 'Q also fires two side beams.') }, b: { n: K('집속 관통포', 'Focused Lance'), d: K('Q 피해 +45%, 맞은 적은 0.5초 기절.', 'Q damage +45%; hit foes are stunned 0.5 s.') } } },
    E: { k: 'E', n: K('E 기술', 'E skill'), per: K('단계마다 피해 +7% · 재사용 -3%', 'Per rank: damage +7% · cooldown -3%'),
      ev: { a: { n: K('검기 해방', 'Released Edge'), d: K('벨 때마다 앞으로 날아가는 검기가 함께 나간다.', 'Every slash also launches a flying blade wave.') }, b: { n: K('흡혈 칼날', 'Drain Blade'), d: K('근접 피해의 5%만큼 기체를 수리한다.', 'Repairs the frame by 5% of melee damage dealt.') } } },
    R: { k: 'R', n: K('R 궁극기', 'R ultimate'), per: K('단계마다 피해 +8% · 게이지 충전 +', 'Per rank: damage +8% · faster gauge'),
      ev: { a: { n: K('융단 폭격', 'Carpet Barrage'), d: K('궁극기와 함께 폭격 6발이 목표 주위에 떨어진다.', 'Six bombardment shells fall around the target with the ultimate.') }, b: { n: K('집중 탄두', 'Focused Warheads'), d: K('궁극기 피해 +50%.', 'Ultimate damage +50%.') } } },
    T: { k: 'T', n: K('T 절대기술', 'T absolute'), per: K('단계마다 피해 +8% · 게이지 충전 +', 'Per rank: damage +8% · faster gauge'),
      ev: { a: { n: K('시간 연장', 'Overclock'), d: K('절대기술을 쓰면 게이지 35%를 바로 돌려받는다.', 'Using it refunds 35% of the gauge at once.') }, b: { n: K('연쇄 충격', 'Chain Shock'), d: K('절대기술 피해 +40%, 주변 적 1초 기절.', 'Absolute damage +40%; nearby foes stunned 1 s.') } } },
    A: { k: 'A', n: K('안드로이드 고유기', 'Android skill'), per: K('단계마다 피해 +8% · 재사용 -3% · 범위 +2%', 'Per rank: damage +8% · cooldown -3% · area +2%'),
      ev: { a: { n: K('증폭', 'Amplify'), d: K('기술 범위·대상 수 +35%.', 'Area and target count +35%.') }, b: { n: K('연속 시전', 'Double Cast'), d: K('한 번 더 시전한다(두 번째는 60%).', 'Casts once more (second cast at 60%).') } } }
  };
  var ORDER = ['Q', 'E', 'R', 'T', 'A'];
  var ST = function () { var r = R(); if (!r) return { lv: {}, ev: {} }; r.skt = r.skt || { lv: {}, ev: {} }; return r.skt; };
  var lvOf = function (k) { return ST().lv[k] || 0; };
  var costOf = function (lv) { return lv < 4 ? 1 : lv < 7 ? 2 : 3; };
  var spent = function () { var s = 0; ORDER.forEach(function (k) { for (var i = 0; i < lvOf(k); i++) s += costOf(i); }); return s; };
  var total = function () { var r = R(); if (!r) return 0; var t = r.lv || 1; try { for (var id in r.epi || {}) if (r.epi[id] && r.epi[id].done) t += 2; } catch (e) { } try { for (var f in r.front || {}) { var a = r.front[f]; if (a && a[0] && a[1] && a[2]) t += 3; } } catch (e) { } try { t += Math.floor(((r.lsc || {}).best || 0) / 2); } catch (e) { } return t; };
  var free = function () { return Math.max(0, total() - spent()); };
  var mult = function (k) { var lv = lvOf(k), ev = ST().ev[k], m = 1 + lv * (k === 'R' || k === 'T' || k === 'A' ? .08 : .07); if (lv >= 10) m *= 1.3; if (k === 'Q' && ev === 'b') m *= 1.45; if (k === 'R' && ev === 'b') m *= 1.5; if (k === 'T' && ev === 'b') m *= 1.4; return m; };
  var cdm = function (k) { return Math.max(.55, 1 - lvOf(k) * .03); };
  window.__skA = function () { var lv = lvOf('A'), ev = ST().ev.A; return { dmg: mult('A'), cd: cdm('A') * (lv >= 10 ? .8 : 1), r: (1 + lv * .02) * (ev === 'a' ? 1.35 : 1), twice: ev === 'b' }; };
  window.__skTree = { total: total, free: free, lvOf: lvOf, mult: mult };

  // ---------------------------------------------------------------- battle hooks (my frame only)
  var LAST = { k: null, t: 0 };
  var me = function () { try { return G && G.local && G.local.unit; } catch (e) { return null; } };
  var foes = function (u, x, y, r) { var o = []; for (var i = 0; i < G.units.length; i++) { var e = G.units[i]; if (e.dead || e.team === u.team || e.team === 2) continue; if (Math.hypot(e.x - x, e.y - y) <= r + (e.r || 14)) o.push(e); } return o; };
  var aimPt = function (u, d) { var a = u.aa != null ? u.aa : u.a; return { a: a, x: u.x + Math.cos(a) * d, y: u.y + Math.sin(a) * d }; };
  var beam = function (u, a, dmg) { try { shoot(u, a, { dmg: dmg, spd: 1700, range: 1100, kind: 3, rad: 7 }); } catch (e) { } };
  var hook = function () {
    if (!window.__skAb && typeof ability === 'function') { window.__skAb = 1; var ab = ability;
      ability = function (u, n, inp) { var c1 = u && u.cd1, c2 = u && u.cd2; var r = ab.apply(this, arguments);
        try { var m = me(); if (u && u === m && u.cls === 'arkframe') { var k = n === 1 ? 'Q' : 'E';
            if (n === 1 && (u.cd1 || 0) > (c1 || 0) + .05) { LAST = { k: 'Q', t: performance.now() }; u.cd1 *= cdm('Q'); if (ST().ev.Q === 'a') { var p = aimPt(u, 0); var d = 90 * (typeof dmgMul === 'function' ? dmgMul(u) : 1) * mult('Q'); beam(u, p.a - .22, d); beam(u, p.a + .22, d); } }
            if (n === 2 && (u.cd2 || 0) > (c2 || 0) + .05) { LAST = { k: 'E', t: performance.now() }; u.cd2 *= cdm('E'); } } } catch (e) { }
        return r; }; }
    if (!window.__skUl && typeof ultimate === 'function') { window.__skUl = 1; var ul = ultimate;
      ultimate = function (u) { var r = ul.apply(this, arguments); try { if (u && u === me()) { LAST = { k: 'R', t: performance.now() }; if (ST().ev.R === 'a') { var p = aimPt(u, 420), b = 160 * (typeof dmgMul === 'function' ? dmgMul(u) : 1) * mult('R'); for (var i = 0; i < 6; i++) G.pend.push({ k: 'arty', x: p.x + (Math.random() - .5) * 320, y: p.y + (Math.random() - .5) * 320, t: .6 + i * .18, mt: .6 + i * .18, team: u.team, dmg: b, r: 110, owner: G.local, sm: 1.4 }); } } } catch (e) { } return r; }; }
    if (!window.__skAbs && typeof absolute === 'function') { window.__skAbs = 1; var as = absolute;
      absolute = function (u) { var r = as.apply(this, arguments); try { if (u && u === me()) { LAST = { k: 'T', t: performance.now() }; var ev = ST().ev.T; if (ev === 'a') setTimeout(function () { try { G.local.ab = Math.max(G.local.ab || 0, 35); } catch (e) { } }, 50); if (ev === 'b') foes(u, u.x, u.y, 320).forEach(function (e) { if (!e.boss) e.stun = Math.max(e.stun || 0, 1); }); } } catch (e) { } return r; }; }
    if (!window.__skHurt && typeof hurt === 'function') { window.__skHurt = 1; var hu = hurt;
      hurt = function (e, dmg, src, a, dt) {
        try { var u = me(); if (u && src === G.local && e && e !== u) { var k = null, now = performance.now();
            if (dt === 'x' && now - LAST.t > 1500) k = 'A';
            else if (u.slashT > 0 || (u.melSw && Math.hypot(e.x - u.x, e.y - u.y) < (e.r || 14) + 260)) k = 'E';
            else if (now - LAST.t < 1400) k = LAST.k;
            if (k && k !== 'A') { dmg *= mult(k); if (k === 'Q' && ST().ev.Q === 'b' && !e.boss) e.stun = Math.max(e.stun || 0, .5); }
            if (k === 'E' && ST().ev.E === 'b') { var hp0 = e.hp, r0 = hu(e, dmg, src, a, dt); try { var got = Math.max(0, hp0 - e.hp); u.hp = Math.min(u.mhp, u.hp + got * .05); } catch (er) { } return r0; } } } catch (er) { }
        return hu(e, dmg, src, a, dt); }; }
    if (!window.__skStep && typeof step === 'function') { window.__skStep = 1; var st = step; var seen = null;
      step = function (dt) { st(dt); try { var u = me(); if (!u || u.dead || G.over || u.cls !== 'arkframe') return; var L = G.local;
          if (lvOf('R')) L.ult = Math.min(100, (L.ult || 0) + dt * .16 * lvOf('R')); if (lvOf('T') && L.absK) L.ab = Math.min(100, (L.ab || 0) + dt * .12 * lvOf('T'));
          if (ST().ev.E === 'a' && u.melSw && u.melSw !== seen) { seen = u.melSw; var p = aimPt(u, 0); try { shoot(u, p.a, { dmg: 70 * (typeof dmgMul === 'function' ? dmgMul(u) : 1) * mult('E'), spd: 1000, range: 650, kind: 14, rad: 30 }); } catch (e) { } } } catch (e) { } }; }
  };
  // remember the battle skill-bar pictures so the skill screen shows the same icons outside battle
  var iconCache = function () { ['Q', 'E', 'R', 'T'].forEach(function (k) { var el = document.querySelector('#skb2 .sk2[data-k="' + k + '"] img.ski'); if (!el || !el.src || el.style.visibility === 'hidden') return; try { if (localStorage.getItem('skIcon_' + k) !== el.src && el.src.length < 120000) localStorage.setItem('skIcon_' + k, el.src); } catch (e) { } }); };
  setInterval(function () { try { hook(); iconCache(); } catch (e) { } }, 500);

  // ---------------------------------------------------------------- UI
  var css = function () { if (document.getElementById('sktCss')) return; var s = document.createElement('style'); s.id = 'sktCss';
    s.textContent = '#sktOv{position:fixed;inset:0;z-index:9500;background:radial-gradient(ellipse at 50% 0%,rgba(40,80,140,.35),transparent 60%),rgba(3,6,14,.94);color:#e8f0ff;font-family:"Noto Sans KR",sans-serif;display:flex;flex-direction:column;padding:max(2vh,12px) max(2.5vw,12px);box-sizing:border-box;overflow:auto}' +
      '#sktOv::before{content:"";position:fixed;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(125,249,255,.03) 0 1px,transparent 1px 4px)}' +
      '#sktOv .hd{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}#sktOv .hd small{display:block;font:800 11px Rajdhani,sans-serif;letter-spacing:.4em;color:#7df9ff}#sktOv .hd b{font:900 24px "Noto Sans KR",sans-serif}' +
      '#sktOv .sp{padding:8px 14px;border-radius:10px;border:1px solid rgba(255,209,102,.5);background:rgba(40,30,8,.6);font:800 15px Rajdhani,"Noto Sans KR",sans-serif;color:#ffd166}#sktOv .x,#sktOv .rs{margin-left:auto;padding:8px 14px;border-radius:9px;border:1px solid rgba(160,200,255,.3);background:rgba(10,16,30,.8);color:#cfe0ff;font-weight:800;cursor:pointer}#sktOv .rs{margin-left:0}' +
      '#sktOv .grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}@media(max-width:900px){#sktOv .grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:520px){#sktOv .grid{grid-template-columns:1fr}}' +
      '#sktOv .cd{position:relative;border-radius:14px;padding:12px;background:linear-gradient(180deg,rgba(16,26,48,.92),rgba(6,10,20,.95));border:1px solid rgba(125,249,255,.22);clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,14px 100%,0 calc(100% - 14px));display:flex;flex-direction:column;gap:8px}' +
      '#sktOv .cd.aw{border-color:#ffd166;box-shadow:0 0 22px rgba(255,209,102,.25) inset}#sktOv .ic{width:64px;height:64px;border-radius:12px;background:#0a0e18 center/cover;border:1px solid rgba(125,249,255,.4);flex:0 0 auto;overflow:hidden}#sktOv .ic img{width:100%;height:100%;object-fit:cover}' +
      '#sktOv .top{display:flex;gap:10px;align-items:center}#sktOv .nm{font:900 15px "Noto Sans KR",sans-serif}#sktOv .ky{font:800 11px Rajdhani,sans-serif;letter-spacing:.2em;color:#7df9ff}' +
      '#sktOv .pips{display:flex;gap:3px}#sktOv .pips i{flex:1;height:7px;border-radius:2px;background:rgba(255,255,255,.1)}#sktOv .pips i.on{background:linear-gradient(90deg,#7df9ff,#a8ffd8)}#sktOv .pips i.v{outline:1px solid #ffd166}#sktOv .pips i.on.v{background:linear-gradient(90deg,#ffd166,#ff9b5a)}' +
      '#sktOv .per{font-size:12px;opacity:.8;line-height:1.45}#sktOv .now{font-size:12.5px;color:#a8ffd8}#sktOv .up{padding:9px;border-radius:9px;border:1px solid rgba(125,249,255,.6);background:linear-gradient(90deg,rgba(20,60,90,.9),rgba(10,30,60,.9));color:#e8fbff;font:800 13.5px "Noto Sans KR",sans-serif;cursor:pointer}#sktOv .up:disabled{opacity:.35;cursor:default}' +
      '#sktOv .evs{display:flex;flex-direction:column;gap:6px}#sktOv .ev{text-align:left;padding:8px 10px;border-radius:9px;border:1px solid rgba(255,209,102,.35);background:rgba(30,24,8,.6);color:#ffe9b0;cursor:pointer;font-size:12px;line-height:1.4}#sktOv .ev b{display:block;font-size:13.5px;color:#ffd166}#sktOv .ev.on{border-color:#ffd166;background:rgba(80,60,10,.75)}#sktOv .ev.off{opacity:.38}#sktOv .ev:disabled{cursor:default}' +
      '#sktOv .ft{margin-top:12px;font-size:12px;opacity:.75;line-height:1.6}#sktOv details summary{cursor:pointer;list-style:none;color:#7df9ff;font-weight:700}#sktOv details summary::-webkit-details-marker{display:none}#sktOv .more{font-size:12px;line-height:1.5;opacity:.85}#sktOv .ev{padding:7px 10px}' +
      '#garage .crew{display:flex;gap:8px;margin-top:6px}#garage .crew .seat{position:relative;flex:1;min-width:0;border-radius:10px;border:1px solid rgba(125,249,255,.3);background:rgba(8,14,28,.8);padding:6px;cursor:pointer;display:flex;gap:8px;align-items:center}#garage .crew .seat:hover{border-color:#7df9ff}' +
      '#garage .crew .pf{width:44px;height:44px;border-radius:8px;overflow:hidden;flex:0 0 auto;background:#0b1426}#garage .crew .pf img{width:100%;height:100%;object-fit:cover;object-position:50% 0;transform:scale(1.9);transform-origin:50% 8%}#garage .crew small{display:block;font-size:10.5px;opacity:.7}#garage .crew b{font-size:13px}' +
      '#garage .ask summary{cursor:pointer;list-style:none}#garage .ask summary::-webkit-details-marker{display:none}#garage .ask{margin-top:6px;font-size:12px;line-height:1.5;padding:7px 9px;border-left:3px solid #7df9ff;background:rgba(10,24,40,.6)}#garage .skb{width:100%;margin-top:8px;padding:10px;border-radius:9px;border:1px solid #ffd166;background:linear-gradient(90deg,rgba(90,60,10,.85),rgba(40,26,6,.85));color:#ffe9b0;font:900 14px "Noto Sans KR",sans-serif;cursor:pointer}' +
      '#andPick{position:fixed;inset:0;z-index:9600;background:rgba(3,6,14,.82);display:flex;align-items:center;justify-content:center}#andPick .bx{width:min(720px,94vw);max-height:86vh;overflow:auto;padding:14px;border-radius:14px;background:#08101e;border:1px solid rgba(125,249,255,.3)}#andPick .ls{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:10px}#andPick .it{border-radius:10px;border:1px solid rgba(255,255,255,.12);padding:8px;cursor:pointer;background:rgba(14,22,40,.9);font-size:12px;line-height:1.4}#andPick .it:hover{border-color:#7df9ff}#andPick .it img{width:100%;height:110px;object-fit:cover;object-position:50% 0;border-radius:8px;background:#0b1426}#andPick .it.on{border-color:#ffd166}';
    document.head.appendChild(s); };
  var icon = function (k) { if (k === 'A') { var r = R(), lead = (r && r.links3 && r.links3[0]) || 'link2'; return 'models/portraits/' + lead + '.png'; } var el = document.querySelector('#skb2 .sk2[data-k="' + k + '"] img.ski'); if (el && el.src) return el.src; try { var c = localStorage.getItem('skIcon_' + k); if (c) return c; } catch (e) { } return { Q: 'models/thumbs/u_verdict.jpg', E: 'models/thumbs/u_oath.jpg', R: 'models/thumbs/u_starswarm.jpg', T: 'models/thumbs/u_tempest.jpg' }[k]; };
  var skName = function (k) { try { if (k === 'A') { var r = R(), lead = (r && r.links3 && r.links3[0]) || 'link2', A = (window.__ANDSK || {})[lead]; return A ? tx(A.n) : tx(SK.A.n); } var B = window.__SKB; if (B) { var i = { Q: 0, E: 1, R: 2 }[k]; if (i != null && B[i] && B[i][2]) return tx(B[i][2]); } } catch (e) { } return tx(SK[k].n); };
  var openTree = function () {
    css(); var o = document.getElementById('sktOv'); if (o) o.remove(); o = document.createElement('div'); o.id = 'sktOv'; document.body.appendChild(o);
    var draw = function () {
      var h = '<div class="hd"><div><small>COMBAT SKILL MATRIX</small><b>' + L2('기술 강화 · 진화', 'Skill Upgrade · Evolution') + '</b></div><span class="sp">SP ' + free() + ' / ' + total() + '</span><button class="rs" id="sktRs">' + L2('초기화 (무료)', 'Reset (free)') + '</button><button class="x" id="sktX">✕</button></div><div class="grid">';
      ORDER.forEach(function (k) { var S = SK[k], lv = lvOf(k), ev = ST().ev[k], c = lv < 10 ? costOf(lv) : 0, can = lv < 10 && free() >= c && !(lv === 5 && !ev);
        h += '<div class="cd ' + (lv >= 10 ? 'aw' : '') + '"><div class="top"><div class="ic"><img src="' + esc(icon(k)) + '" alt="" onerror="this.style.display=\'none\'" style="' + (k === 'A' ? 'object-position:50% 0;transform:scale(1.9);transform-origin:50% 8%' : '') + '"></div><div><div class="ky">' + (k === 'A' ? 'ANDROID · N' : 'KEY · ' + k) + '</div><div class="nm">' + esc(skName(k)) + '</div><div class="ky" style="color:#ffd166">Lv ' + lv + ' / 10' + (lv >= 10 ? ' · ' + L2('각성', 'AWAKENED') : '') + '</div></div></div>';
        h += '<div class="pips">'; for (var i = 1; i <= 10; i++) h += '<i class="' + (i <= lv ? 'on ' : '') + (i === 5 || i === 10 ? 'v' : '') + '"></i>'; h += '</div>';
        h += '<div class="now">' + L2('현재 피해 ×', 'Damage ×') + mult(k).toFixed(2) + (k === 'Q' || k === 'E' || k === 'A' ? ' · ' + L2('재사용 ×', 'Cooldown ×') + cdm(k).toFixed(2) : '') + '</div>';
        h += '<div class="evs">'; ['a', 'b'].forEach(function (x) { var E = S.ev[x], st = ev === x ? 'on' : ev ? 'off' : ''; h += '<button class="ev ' + st + '" title="' + esc(tx(E.d)) + '" data-k="' + k + '" data-e="' + x + '" ' + (lv >= 5 && !ev ? '' : 'disabled') + '><b>' + (ev === x ? '✔ ' : lv < 5 ? '🔒 ' : '') + esc(tx(E.n)) + '</b></button>'; }); h += '</div><details class="more"><summary>ⓘ ' + L2('자세히', 'Details') + '</summary>' + esc(tx(S.per)) + '<br>' + esc(tx(S.ev.a.n)) + ': ' + esc(tx(S.ev.a.d)) + '<br>' + esc(tx(S.ev.b.n)) + ': ' + esc(tx(S.ev.b.d)) + '<br>' + L2('10단계 각성: 피해 +30%', 'Rank 10 awakening: +30% damage') + '</details>';
        h += '<button class="up" data-k="' + k + '" ' + (can ? '' : 'disabled') + '>' + (lv >= 10 ? L2('최대 단계', 'Max rank') : lv === 5 && !ev ? L2('먼저 진화를 고르세요', 'Choose an evolution first') : L2('강화', 'Upgrade') + ' · SP ' + c) + '</button></div>'; });
      h += '</div><details class="ft"><summary>ⓘ ' + L2('기술 점수(SP)란?', 'About skill points') + '</summary>' + L2('기술 점수(SP)는 파일럿 레벨, 이야기 장 클리어(×2), 행성 해방(×3), 도전 던전 최고층(÷2)으로 쌓입니다. 진화는 5단계에서 두 갈래 중 하나를 고르며, 초기화하면 SP를 모두 돌려받고 다시 고를 수 있습니다.', 'Skill points come from pilot level, cleared chapters (×2), liberated planets (×3) and your best Challenge floor (÷2). At rank 5 pick one of two evolutions; a reset refunds every point so you can choose again.') + '</details>';
      o.innerHTML = h;
      o.querySelector('#sktX').onclick = function () { o.remove(); }; o.querySelector('#sktRs').onclick = function () { var s = ST(); s.lv = {}; s.ev = {}; save(); draw(); };
      o.querySelectorAll('.up').forEach(function (b) { b.onclick = function () { var k = b.dataset.k, lv = lvOf(k); if (lv >= 10 || free() < costOf(lv) || (lv === 5 && !ST().ev[k])) return; ST().lv[k] = lv + 1; save(); draw(); }; });
      o.querySelectorAll('.ev').forEach(function (b) { b.onclick = function () { var k = b.dataset.k; if (lvOf(k) < 5 || ST().ev[k]) return; ST().ev[k] = b.dataset.e; save(); draw(); }; });
    };
    draw();
  };
  window.__openSkillTree = openTree;

  // android crew in the hangar sheet
  var pick = function (seat, seats) {
    css(); var r = R(); if (!r) return; var o = document.createElement('div'); o.id = 'andPick'; var LK = (F() && F().LINKS) || {}, AS = window.__ANDSK || {};
    var h = '<div class="bx"><b style="font-size:17px">' + L2('안드로이드 편성 · 좌석 ', 'Android crew · seat ') + (seat + 1) + '</b> <small style="opacity:.7">' + L2('첫 번째 좌석의 안드로이드가 고유기를 쓰고, 나머지는 공명으로 위력을 올립니다.', 'The first seat casts its signature skill; the others resonate to raise its power.') + '</small><div class="ls">';
    (r.links || []).forEach(function (k) { var Lk = LK[k] || {}, A = AS[k]; h += '<div class="it ' + ((r.links3 || []).indexOf(k) >= 0 ? 'on' : '') + '" data-k="' + k + '"><img src="models/portraits/' + k + '.png" alt=""><b>' + esc(tx(Lk.n) || k) + '</b> <small>' + esc(tx(Lk.el)) + '</small><br><span style="color:#7df9ff">' + esc(A ? tx(A.n) : '') + '</span></div>'; });
    h += '</div><div style="text-align:right;margin-top:10px"><button class="sm" id="apX">' + L2('닫기', 'Close') + '</button></div></div>'; o.innerHTML = h; document.body.appendChild(o);
    o.querySelector('#apX').onclick = function () { o.remove(); };
    o.querySelectorAll('.it').forEach(function (it) { it.onclick = function () { var k = it.dataset.k, L3 = (r.links3 || []).slice(0, seats); var j = L3.indexOf(k); if (j >= 0) L3.splice(j, 1); L3.splice(Math.min(seat, L3.length), 0, k); r.links3 = L3.slice(0, seats); try { P.linkM = r.links3[0]; } catch (e) { } save(); o.remove(); crewPanel(true); }; });
  };
  var crewPanel = function (force) {
    var sh = document.querySelector('#garage .sheet'); if (!sh) return; var host = sh.querySelector('.crewHost') || sh; var have = sh.querySelector('.crewPn'); if (have && !force && have.parentNode === host) return; if (have) have.remove();
    css(); var r = R(); if (!r) return; var M = (window.__A && window.__A.MECHS) || {}, key = (document.querySelector('#garage .roster .on') || {}).dataset ? null : null; var m = M[r.mech] || {}, seats = m.god ? 3 : 1, LK = (F() && F().LINKS) || {}, AS = window.__ANDSK || {};
    r.links3 = (r.links3 || []).filter(function (k) { return (r.links || []).indexOf(k) >= 0; }); if (!r.links3.length && r.links && r.links.length) r.links3 = [r.links[0]];
    var lead = r.links3[0], A = AS[lead];
    var pn = document.createElement('div'); pn.className = 'crewPn'; var h = '<div class="sec">' + L2('안드로이드 편성', 'ANDROID CREW') + ' <span style="opacity:.6">· ' + seats + L2('석', ' seat' + (seats > 1 ? 's' : '')) + '</span></div><div class="crew">';
    for (var i = 0; i < seats; i++) { var k = r.links3[i]; h += '<div class="seat" data-s="' + i + '"><div class="pf">' + (k ? '<img src="models/portraits/' + k + '.png" alt="">' : '') + '</div><div style="min-width:0"><small>' + (i === 0 ? L2('주 좌석', 'Lead') : L2('공명 좌석', 'Resonance')) + '</small><b>' + esc(k ? tx((LK[k] || {}).n) || k : L2('비어 있음', 'Empty')) + '</b></div></div>'; }
    h += '</div>' + (A ? '<details class="ask"><summary><b style="color:' + A.col + '">' + esc(tx(A.n)) + '</b> <small style="opacity:.7">[N] ⓘ</small></summary>' + esc(tx(A.d)) + '</details>' : '') + '<button class="skb" id="grSkt">◆ ' + L2('기술 강화 · 진화', 'Skill upgrade · evolution') + ' <span style="opacity:.8">(SP ' + free() + ')</span></button>';
    pn.innerHTML = h; if (host !== sh) host.appendChild(pn); else { var act = sh.querySelector('.act'); if (act) sh.insertBefore(pn, act); else sh.appendChild(pn); }
    pn.querySelectorAll('.seat').forEach(function (s) { s.onclick = function () { pick(+s.dataset.s, seats); }; });
    pn.querySelector('#grSkt').onclick = function () { openTree(); };
  };
  setInterval(function () { try { if (document.getElementById('garage')) crewPanel(false); } catch (e) { } }, 400);
})();
