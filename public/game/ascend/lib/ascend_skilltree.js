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
  var spent = function () { var s = 0; ORDER.forEach(function (k) { for (var i = 0; i < lvOf(k); i++) s += costOf(i); }); try { var n = (ST().n || {}); for (var id in n) if (n[id] && NID[id]) s += NID[id].cost; } catch (e) { } return s; };
  var total = function () { var r = R(); if (!r) return 0; var t = r.lv || 1; try { for (var id in r.epi || {}) if (r.epi[id] && r.epi[id].done) t += 2; } catch (e) { } try { for (var f in r.front || {}) { var a = r.front[f]; if (a && a[0] && a[1] && a[2]) t += 3; } } catch (e) { } try { t += Math.floor(((r.lsc || {}).best || 0) / 2); } catch (e) { } return t; };
  var free = function () { return Math.max(0, total() - spent()); };
  var mult = function (k) { var lv = lvOf(k), ev = ST().ev[k], m = 1 + lv * (k === 'R' || k === 'T' || k === 'A' ? .08 : .07); if (lv >= 10) m *= 1.3; if (k === 'Q' && ev === 'b') m *= 1.45; if (k === 'R' && ev === 'b') m *= 1.5; if (k === 'T' && ev === 'b') m *= 1.4; try { m *= 1 + bonus(k, 'dmg'); } catch (e) { } return m; };
  var cdm = function (k) { var b = 0; try { b = bonus(k, 'cd'); } catch (e) { } return Math.max(.45, (1 - lvOf(k) * .03) * (1 - b)); };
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
  // v4.68 — a deep skill constellation (user: at pilot level ~300 there will be 300+ points; look at Crimson Desert).
  // Each of the 5 skills keeps its trunk of 10 ranks (evolution at 5, awakening at 10) and grows FOUR side branches, each a path of
  // 8 nodes with two small twigs and a KEY node at its tip (12 nodes per branch, 48 per skill, 240 in total). Minor nodes add a little
  // damage or cooldown to that skill; key nodes add a lot. A branch opens when the trunk reaches its rank; every node needs the one
  // before it. Filling everything costs about 560 points, so even a level-300 pilot has to choose. Tap a skill to zoom into it.
  var COL = { Q: '#5ab4ff', E: '#7dffb0', R: '#ff6b6b', T: '#c58cff', A: '#ffd166' };
  var ANG = { Q: -90, E: -18, R: 54, T: 126, A: 198 };
  var BR = {
    Q: [K('출력 회로', 'Output circuit'), K('냉각 회로', 'Cooling loop'), K('집속 렌즈', 'Focus lens'), K('과부하', 'Overload')],
    E: [K('날 연마', 'Edge honing'), K('반응 속도', 'Reflex'), K('검기', 'Blade wave'), K('전투 본능', 'Battle instinct')],
    R: [K('탄두', 'Warheads'), K('장전 속도', 'Reload'), K('유도 체계', 'Guidance'), K('폭심', 'Epicentre')],
    T: [K('동조', 'Resonance'), K('증폭', 'Amplifier'), K('지속', 'Persistence'), K('연쇄', 'Chain')],
    A: [K('링크 동기', 'Link sync'), K('출력', 'Output'), K('범위', 'Area'), K('회복 회로', 'Recovery')]
  };
  var KEYN = {
    Q: [K('광자 폭주', 'Photon surge'), K('무한 냉각', 'Endless cooling'), K('관통 초점', 'Piercing focus'), K('임계 출력', 'Critical output')],
    E: [K('명검', 'Masterwork edge'), K('찰나', 'Instant'), K('천검', 'Heaven blade'), K('투신', 'War god')],
    R: [K('대구경 탄두', 'Heavy warheads'), K('연속 장전', 'Rapid reload'), K('완전 유도', 'Perfect guidance'), K('섬멸 폭심', 'Annihilation')],
    T: [K('완전 동조', 'Full resonance'), K('극한 증폭', 'Max amplifier'), K('영속', 'Everlasting'), K('연쇄 붕괴', 'Chain collapse')],
    A: [K('완전 동기', 'Full sync'), K('한계 돌파', 'Limit break'), K('광역 전개', 'Wide deploy'), K('재생 회로', 'Regen circuit')]
  };
  var PT = function (deg, r) { var a = deg * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; };
  var NODES = [], NID = {};
  (function build() {
    var cdOK = function (k) { return k === 'Q' || k === 'E' || k === 'A'; };
    ORDER.forEach(function (k) {
      var th = ANG[k];
      [[2, -1, 0, 31], [2, 1, 1, 31], [4, -1, 2, 17], [4, 1, 3, 17]].forEach(function (b) {
        var rank = b[0], side = b[1], j = b[2], off = b[3], r0 = 13 + rank * 8, prev = null;
        for (var m = 1; m <= 8; m++) {
          var key = m === 8, eff = key ? { dmg: .12 } : (cdOK(k) && m % 3 === 2 ? { cd: .015 } : { dmg: .02 + (m > 4 ? .005 : 0) });
          if (key && cdOK(k) && j === 1) eff = { dmg: .06, cd: .06 };
          var ang = th + side * off * Math.min(1, m / 2), rad = r0 + 3 + m * 5.6;
          var id = k + j + 'm' + m, p = PT(ang, rad);
          var n = { id: id, k: k, j: j, rank: rank, key: key, cost: key ? 5 : m <= 4 ? 1 : 2, eff: eff, par: prev, x: p[0], y: p[1] };
          NODES.push(n); NID[id] = n;
          if (m === 3 || m === 6) { var tp = null; for (var t = 1; t <= 2; t++) { var q = PT(th + side * (off + (off > 20 ? -5 : 5) * t), rad + 2.2 * t), tid = id + 't' + t; var tn = { id: tid, k: k, j: j, rank: rank, key: false, cost: 2, eff: cdOK(k) && t === 2 ? { cd: .02 } : { dmg: .025 }, par: tp || id, x: q[0], y: q[1], twig: 1 }; NODES.push(tn); NID[tid] = tn; tp = tid; } }
          prev = id;
        }
      });
    });
  })();
  var NS = function () { var s = ST(); s.n = s.n || {}; return s.n; };
  var has = function (id) { return !!NS()[id]; };
  var bonus = function (k, f) { var s = 0, n = NS(); for (var id in n) { var d = NID[id]; if (d && d.k === k && d.eff[f]) s += d.eff[f]; } return s; };
  var brSum = function (k, j, f, only) { var s0 = 0; NODES.forEach(function (d) { if (d.k === k && d.j === j && d.eff[f] && (!only || has(d.id))) s0 += d.eff[f]; }); return s0; };
  var brCnt = function (k, j) { var a = 0, b = 0; NODES.forEach(function (d) { if (d.k === k && d.j === j) { b++; if (has(d.id)) a++; } }); return [a, b]; };
  var pc = function (v) { return Math.round(v * 1000) / 10; };
  var canNode = function (d) { if (has(d.id)) return false; if (free() < d.cost) return false; if (d.par) return has(d.par); return lvOf(d.k) >= d.rank; };
  var nodeTxt = function (d) { var t = []; if (d.eff.dmg) t.push(L2('피해 +', 'Damage +') + Math.round(d.eff.dmg * 1000) / 10 + '%'); if (d.eff.cd) t.push(L2('재사용 -', 'Cooldown -') + Math.round(d.eff.cd * 1000) / 10 + '%'); return t.join(' · '); };
  var SEL = 'Q', PICK = null, ZOOM = true;
  var css2 = function () {
    if (document.getElementById('sktCss2')) return; var s = document.createElement('style'); s.id = 'sktCss2';
    s.textContent =
      '#sktOv.v2{display:grid!important;grid-template-columns:minmax(0,1fr) clamp(250px,34vw,420px);grid-template-rows:auto minmax(0,1fr);gap:clamp(6px,1.4vh,12px) clamp(10px,1.6vw,22px);overflow:hidden!important;padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))!important;background:radial-gradient(ellipse at 35% 55%,rgba(40,70,130,.35),transparent 60%),#05080f!important}' +
      '#sktOv.v2 .hd{grid-column:1/-1;margin:0!important;padding-right:96px;flex-wrap:nowrap!important}#sktOv.v2 .hd b{font-size:clamp(17px,4vh,24px)!important}#sktOv.v2 .hd small{font-size:clamp(9px,1.8vh,11px)!important}#sktOv.v2 .hd .x{display:none}' +
      '#sktOv.v2 .tree{position:relative;min-height:0;display:flex;align-items:center;justify-content:center}#sktOv.v2 .tree svg{height:100%;max-width:100%;aspect-ratio:1;overflow:hidden;touch-action:manipulation}' +
      '#sktOv.v2 .tree svg .nd{cursor:pointer}#sktOv.v2 .tree svg text{font-family:Rajdhani,"Noto Sans KR",sans-serif;font-weight:800;pointer-events:none}' +
      '#sktOv.v2 .zb{position:absolute;left:0;top:0;display:flex;gap:6px}#sktOv.v2 .zb button{all:unset;cursor:pointer;padding:5px 11px;border-radius:99px;font-size:clamp(10px,2.3vh,12px);font-weight:800;color:#cfd8ea;border:1px solid rgba(255,255,255,.18);background:rgba(8,12,22,.7)}#sktOv.v2 .zb button.on{color:#ffd166;border-color:#ffd166}' +
      '#sktOv.v2 .pane{min-height:0;display:flex;flex-direction:column;gap:clamp(5px,1.2vh,10px);border-radius:14px;padding:clamp(10px,2vh,18px);background:linear-gradient(180deg,rgba(14,22,40,.92),rgba(6,10,20,.95));border:1px solid rgba(255,255,255,.1);overflow:hidden}' +
      '#sktOv.v2 .ph{display:flex;align-items:center;gap:12px}#sktOv.v2 .ph .em{width:clamp(44px,12vh,72px);height:clamp(44px,12vh,72px);border-radius:50%;overflow:hidden;flex:0 0 auto;border:2px solid var(--c);box-shadow:0 0 18px var(--c);background:#0a0e18}#sktOv.v2 .ph .em img{width:100%;height:100%;object-fit:cover}' +
      '#sktOv.v2 .ph small{display:block;font:800 clamp(9px,1.9vh,11px) Rajdhani,"Noto Sans KR",sans-serif;letter-spacing:.2em;color:var(--c)}#sktOv.v2 .ph b{display:block;font-size:clamp(15px,3.6vh,20px);font-weight:900}#sktOv.v2 .ph em{font-style:normal;font:800 clamp(12px,2.8vh,15px) Rajdhani,"Noto Sans KR",sans-serif;color:#ffd166}' +
      '#sktOv.v2 .ln{font-size:clamp(11px,2.4vh,13px);line-height:1.45;color:#c7d3ea}#sktOv.v2 .ln b{color:#fff}#sktOv.v2 .sep{height:1px;background:rgba(255,255,255,.08);flex:0 0 auto}' +
      '#sktOv.v2 .evo{display:grid;grid-template-columns:1fr 1fr;gap:6px}#sktOv.v2 .evo button{all:unset;box-sizing:border-box;cursor:pointer;padding:clamp(5px,1.4vh,9px) 9px;border-radius:9px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.03);font-size:clamp(10px,2.2vh,12px);line-height:1.35;color:#c7d3ea;min-width:0}' +
      '#sktOv.v2 .evo button b{display:block;font-size:clamp(11px,2.5vh,13px);color:#fff;margin-bottom:2px}#sktOv.v2 .evo button.on{border-color:var(--c);background:rgba(255,255,255,.07);box-shadow:0 0 0 1px var(--c) inset}#sktOv.v2 .evo button.off{opacity:.4}#sktOv.v2 .evo button.pick{border-color:#ffd166;animation:sktPulse 1.4s ease-in-out infinite}#sktOv.v2 .evo button[disabled]{cursor:default}' +
      '@keyframes sktPulse{50%{box-shadow:0 0 14px rgba(255,209,102,.45)}}' +
      '#sktOv.v2 .st{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#sktOv.v2 .st div{border-radius:8px;background:rgba(255,255,255,.04);padding:clamp(3px,1vh,7px) 6px;text-align:center}#sktOv.v2 .st b{display:block;font:900 clamp(13px,3.2vh,18px) Rajdhani,"Noto Sans KR",sans-serif;color:#fff}#sktOv.v2 .st span{font-size:clamp(9px,2vh,11px);color:#9fb0cc}' +
      '#sktOv.v2 .br{display:flex;flex-direction:column;gap:2px;min-height:0;overflow:hidden}#sktOv.v2 .bh{font-size:clamp(10px,2.2vh,12px);font-weight:800;color:var(--c);margin-bottom:1px}#sktOv.v2 .bt{display:grid;grid-template-columns:minmax(0,1fr) auto auto;column-gap:8px;align-items:baseline;padding:clamp(1px,.5vh,4px) 8px;border-radius:7px;background:rgba(255,255,255,.03);font-size:clamp(10px,2.2vh,12px)}#sktOv.v2 .bt.on{background:rgba(255,255,255,.08);box-shadow:0 0 0 1px var(--c) inset}#sktOv.v2 .bt b{font-weight:800;color:#e8f0ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#sktOv.v2 .bt span{color:#9fb0cc;font:700 clamp(10px,2.2vh,12px) Rajdhani,sans-serif}#sktOv.v2 .bt em{font-style:normal;color:#ffd166;font-size:clamp(9.5px,2vh,11.5px);white-space:nowrap}@media (max-height:520px){#sktOv.v2 .st{display:none}#sktOv.v2 .evo button{padding:4px 8px}}' +
      '#sktOv.v2 .sp2{margin-top:auto;flex:0 0 auto}#sktOv.v2 .up2{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:clamp(40px,9.5vh,56px);border-radius:12px;font-weight:900;font-size:clamp(13px,3vh,17px);color:#1a1204;background:linear-gradient(180deg,#ffe08a,#e0b04a)}#sktOv.v2 .up2[disabled]{cursor:default;color:#8b95a8;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12)}';
    document.head.appendChild(s);
  };
  var openTree = function () {
    css(); css2(); var o = document.getElementById('sktOv'); if (o) o.remove(); o = document.createElement('div'); o.id = 'sktOv'; o.className = 'v2'; document.body.appendChild(o);
    var close = function () { o.remove(); };
    var draw = function () {
      var S = ST(), mech = ''; try { var rr = R(); mech = window.__frThumb ? window.__frThumb(rr.mech) : ''; } catch (e) { }
      var g = '<defs><filter id="sktG" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
      g += '<circle r="98" fill="none" stroke="rgba(140,180,255,.08)"/><circle r="62" fill="none" stroke="rgba(140,180,255,.07)"/><circle r="30" fill="none" stroke="rgba(140,180,255,.06)"/>';
      var seg = function (a, b, on, c) { return '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="' + (on ? c : 'rgba(150,170,210,.2)') + '" stroke-width="' + (on ? .9 : .5) + '"' + (on ? ' filter="url(#sktG)"' : '') + '/>'; };
      var zc0 = PT(ANG[SEL], 60), clampX = function (x) { return ZOOM ? Math.max(zc0[0] - 50 + 14, Math.min(zc0[0] + 50 - 14, x)) : x; }, clampY = function (y) { return ZOOM ? Math.max(zc0[1] - 50 + 6, Math.min(zc0[1] + 50 - 10, y)) : y; };
      ORDER.forEach(function (k) {
        var c = COL[k], th = ANG[k], lv = lvOf(k), ev = S.ev[k];
        var main = [PT(th, 13)]; for (var i = 1; i <= 5; i++) main.push(PT(th, 13 + i * 8));
        var fork = { a: [], b: [] }; ['a', 'b'].forEach(function (x) { var d = x === 'a' ? -7 : 7; for (var j = 1; j <= 5; j++) fork[x].push(PT(th + d * Math.min(1, j / 2), 53 + j * 9)); });
        // side branches (drawn first, under the trunk)
        NODES.forEach(function (d) { if (d.k !== k) return; var pa = d.par ? NID[d.par] : null, from = pa ? [pa.x, pa.y] : main[d.rank]; g += seg(from, [d.x, d.y], has(d.id), c); });
        for (var i2 = 1; i2 <= 5; i2++) g += seg(main[i2 - 1], main[i2], i2 <= lv, c);
        ['a', 'b'].forEach(function (x) { var pts = [main[5]].concat(fork[x]); for (var q = 1; q < pts.length; q++) g += seg(pts[q - 1], pts[q], ev === x && lv >= 5 + q, c); });
        NODES.forEach(function (d) { if (d.k !== k) return; var on = has(d.id), av = !on && canNode(d), sel = PICK === d.id, r = d.key ? 2.6 : d.twig ? 1.15 : 1.4;
          g += '<circle class="nd" data-n="' + d.id + '" cx="' + d.x.toFixed(1) + '" cy="' + d.y.toFixed(1) + '" r="' + r + '" fill="' + (on ? c : '#0c1324') + '" stroke="' + (sel ? '#fff' : av ? '#ffd166' : c) + '" stroke-opacity="' + (on || av || sel ? 1 : .45) + '" stroke-width="' + (sel ? .7 : .4) + '"' + (on ? ' filter="url(#sktG)"' : '') + '/>' + (d.key ? '<path d="M' + d.x.toFixed(1) + ' ' + (d.y - 1.3).toFixed(1) + 'l1.1 1.3-1.1 1.3-1.1-1.3z" fill="' + (on ? '#fff' : c) + '" pointer-events="none"/>' : ''); });
        for (var n = 1; n <= 5; n++) { var p = main[n], on = n <= lv; g += '<circle class="nd" data-k="' + k + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (n === 5 ? 3.2 : 2.2) + '" fill="' + (on ? c : '#0c1324') + '" stroke="' + (on ? '#fff' : c) + '" stroke-opacity="' + (on ? .9 : .6) + '" stroke-width=".5"' + (on ? ' filter="url(#sktG)"' : '') + '/>'; }
        ['a', 'b'].forEach(function (x) { var mine = ev === x, other = ev && !mine; fork[x].forEach(function (p, j) { var rank = 6 + j, on = mine && rank <= lv; if (j === 4) { var R2 = 6.5; g += '<g class="nd" data-k="' + k + '" opacity="' + (other ? .3 : 1) + '"><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (R2 + 1) + '" fill="#0c1324" stroke="' + c + '" stroke-width="' + (mine && lv >= 10 ? 1.2 : .6) + '"/><image href="' + esc(icon(k)) + '" x="' + (p[0] - R2).toFixed(1) + '" y="' + (p[1] - R2).toFixed(1) + '" width="' + R2 * 2 + '" height="' + R2 * 2 + '" preserveAspectRatio="xMidYMid slice" clip-path="circle(' + R2 + 'px at ' + R2 + 'px ' + R2 + 'px)" opacity="' + (mine && lv >= 10 ? 1 : .5) + '"/></g>'; } else g += '<circle class="nd" data-k="' + k + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="1.8" fill="' + (on ? c : '#0c1324') + '" stroke="' + c + '" stroke-opacity="' + (other ? .25 : .6) + '" stroke-width=".45"/>'; }); });
        if (ZOOM && k === SEL) { [[0, 31, -1], [1, 31, 1], [2, 17, -1], [3, 17, 1]].forEach(function (q) { var j = q[0], side = q[2], kn = NID[k + j + 'm8'], kr = Math.hypot(kn.x, kn.y), tp0 = [kn.x * (kr + 8) / kr, kn.y * (kr + 8) / kr], tp = [clampX(tp0[0]), clampY(tp0[1])], dmg = brSum(k, j, 'dmg', 1), cdv = brSum(k, j, 'cd', 1), mxd = brSum(k, j, 'dmg'), mxc = brSum(k, j, 'cd');
            g += '<g pointer-events="none"><rect x="' + (tp[0] - 13).toFixed(1) + '" y="' + (tp[1] - 4.2).toFixed(1) + '" width="26" height="' + (mxc ? 9.6 : 7) + '" rx="1.6" fill="rgba(5,8,15,.82)" stroke="' + c + '" stroke-opacity=".5" stroke-width=".25"/><text x="' + tp[0].toFixed(1) + '" y="' + (tp[1] - 1.2).toFixed(1) + '" text-anchor="middle" font-size="2.3" fill="' + c + '">' + esc(tx(BR[k][j])) + '</text><text x="' + tp[0].toFixed(1) + '" y="' + (tp[1] + 1.7).toFixed(1) + '" text-anchor="middle" font-size="2.1" fill="#fff">' + L2('피해 +', 'DMG +') + pc(dmg) + '% / ' + pc(mxd) + '%</text>' + (mxc ? '<text x="' + tp[0].toFixed(1) + '" y="' + (tp[1] + 4.4).toFixed(1) + '" text-anchor="middle" font-size="2.1" fill="#cfe8ff">' + L2('재사용 -', 'CD -') + pc(cdv) + '% / ' + pc(mxc) + '%</text>' : '') + '</g>'; }); }
        if (!ZOOM) { var mp = PT(th, 40); g += '<text x="' + mp[0].toFixed(1) + '" y="' + (mp[1] + 1.4).toFixed(1) + '" text-anchor="middle" font-size="4" fill="#fff" stroke="#05080f" stroke-width=".8" paint-order="stroke">×' + mult(k).toFixed(2) + '</text>'; }
        var lp = PT(th, 26); g += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 1.4).toFixed(1) + '" text-anchor="middle" font-size="3.6" fill="' + c + '">' + (k === 'A' ? 'N' : k) + '</text>';
      });
      g += '<circle r="10" fill="#0c1324" stroke="rgba(255,209,102,.7)" stroke-width=".9"/>' + (mech ? '<image href="' + esc(mech) + '" x="-9" y="-9" width="18" height="18" preserveAspectRatio="xMidYMid slice" clip-path="circle(9px at 9px 9px)"/>' : '');
      var vb = '-104 -104 208 208'; if (ZOOM) { var zc = PT(ANG[SEL], 60); vb = (zc[0] - 50).toFixed(1) + ' ' + (zc[1] - 50).toFixed(1) + ' 100 100'; }
      // ---- detail pane
      var k = SEL, Sk = SK[k], lv = lvOf(k), ev = S.ev[k], d = PICK ? NID[PICK] : null; if (d && d.k !== k) d = null;
      var unlocked = NODES.filter(function (x) { return x.k === k && has(x.id); }).length, all = NODES.filter(function (x) { return x.k === k; }).length;
      var head = '<div class="ph" style="--c:' + COL[k] + '"><div class="em"><img src="' + esc(icon(k)) + '" alt="" style="' + (k === 'A' ? 'object-position:50% 0;transform:scale(1.9);transform-origin:50% 8%' : '') + '"></div><div style="min-width:0"><small>' + (d ? esc(tx(BR[k][d.j])) : (k === 'A' ? 'ANDROID · N' : 'KEY · ' + k)) + '</small><b>' + (d ? (d.key ? esc(tx(KEYN[k][d.j])) : esc(tx(BR[k][d.j])) + ' ' + L2('노드', 'node')) : esc(skName(k))) + '</b><em>' + (d ? (has(d.id) ? L2('해금됨', 'Unlocked') : L2('필요 ', 'Cost ') + d.cost) : 'Lv ' + lv + ' / 10' + (lv >= 10 ? ' · ' + L2('각성', 'AWAKENED') : '')) + '</em></div></div>';
      var body, btn, can, act;
      if (d) {
        var why = has(d.id) ? '' : d.par && !has(d.par) ? L2('앞 노드를 먼저 해금하세요', 'Unlock the node before it first') : !d.par && lv < d.rank ? L2('몸통 ' + d.rank + '단계에서 열립니다', 'Opens at trunk rank ' + d.rank) : free() < d.cost ? L2('진화 포인트가 부족합니다', 'Not enough points') : '';
        body = '<div class="sep"></div><div class="ln"><b>' + nodeTxt(d) + '</b>' + (d.key ? '<br>' + L2('갈래 끝의 핵심 노드 · 효과가 큽니다', 'Key node at the end of the branch · big effect') : '') + (why ? '<br><span style="color:#ffb38a">' + why + '</span>' : '') + '</div>';
        can = canNode(d); btn = has(d.id) ? L2('해금됨', 'Unlocked') : L2('해금', 'Unlock') + ' · ' + L2('진화 포인트 ', 'points ') + d.cost; act = 'node';
      } else {
        var c2 = lv < 10 ? costOf(lv) : 0; can = lv < 10 && free() >= c2 && !(lv === 5 && !ev);
        var evb = ['a', 'b'].map(function (x) { var E = Sk.ev[x], st = ev === x ? 'on' : ev ? 'off' : lv >= 5 ? 'pick' : ''; return '<button class="' + st + '" data-e="' + x + '" ' + (lv >= 5 && !ev ? '' : 'disabled') + '><b>' + esc(tx(E.n)) + '</b>' + esc(tx(E.d)) + '</button>'; }).join('');
        body = '<div class="sep"></div><div class="ln" style="color:' + COL[k] + ';font-weight:800">' + L2('5단계 진화 · 하나만 고릅니다', 'Rank 5 evolution · pick one') + '</div><div class="evo" style="--c:' + COL[k] + '">' + evb + '</div>';
        btn = lv >= 10 ? L2('몸통 최대 단계', 'Trunk at max rank') : lv === 5 && !ev ? L2('먼저 진화를 고르세요', 'Choose an evolution first') : free() < c2 ? L2('진화 포인트 부족 · ', 'Not enough points · ') + c2 : L2('몸통 강화', 'Upgrade trunk') + ' · ' + L2('진화 포인트 ', 'points ') + c2; act = 'rank';
      }
      var stats = '<div class="st"><div><b>×' + mult(k).toFixed(2) + '</b><span>' + L2('피해', 'Damage') + '</span></div><div><b>×' + cdm(k).toFixed(2) + '</b><span>' + L2('재사용', 'Cooldown') + '</span></div><div><b>' + unlocked + '/' + all + '</b><span>' + L2('노드', 'Nodes') + '</span></div></div>';
      var brs = '<div class="br"><div class="bh">' + L2('갈래별 향상', 'Gains by branch') + '</div><div class="bt"><b>' + L2('몸통', 'Trunk') + '</b><span>' + lv + '/10</span><em>' + L2('피해 +', 'DMG +') + pc((k === 'R' || k === 'T' || k === 'A' ? .08 : .07) * lv) + '%' + (k === 'Q' || k === 'E' || k === 'A' ? ' · ' + L2('재사용 -', 'CD -') + pc(.03 * lv) + '%' : '') + '</em></div>' +
        [0, 1, 2, 3].map(function (j) { var cn = brCnt(k, j), dm = brSum(k, j, 'dmg', 1), cd = brSum(k, j, 'cd', 1); return '<div class="bt' + (d && d.j === j ? ' on' : '') + '"><b>' + esc(tx(BR[k][j])) + '</b><span>' + cn[0] + '/' + cn[1] + '</span><em>' + L2('피해 +', 'DMG +') + pc(dm) + '%' + (cd ? ' · ' + L2('재사용 -', 'CD -') + pc(cd) + '%' : '') + '</em></div>'; }).join('') + '</div>';
      var pane = head + stats + (d ? body + brs : brs + body) + '<div class="sp2"><button class="up2" data-act="' + act + '" ' + (can ? '' : 'disabled') + '>' + btn + '</button></div>';
      o.innerHTML = '<div class="hd"><div><small>SKILL CONSTELLATION</small><b>' + L2('전투 기술 진화', 'Skill Evolution') + '</b></div><span class="sp">' + L2('진화 포인트 ', 'Points ') + free() + ' / ' + total() + '</span><button class="rs" id="sktRs">' + L2('초기화 (무료)', 'Reset (free)') + '</button><button class="x" id="sktX">✕</button></div>' +
        '<div class="tree"><div class="zb"><button data-z="1"' + (ZOOM ? ' class="on"' : '') + '>' + L2('확대', 'Zoom') + '</button><button data-z="0"' + (ZOOM ? '' : ' class="on"') + '>' + L2('전체', 'All') + '</button></div><svg viewBox="' + vb + '">' + g + '</svg></div><div class="pane" style="--c:' + COL[k] + '">' + pane + '</div>';
      o.querySelector('#sktX').onclick = close;
      o.querySelector('#sktRs').onclick = function () { var s = ST(); s.lv = {}; s.ev = {}; s.n = {}; PICK = null; save(); draw(); };
      [].forEach.call(o.querySelectorAll('.zb button'), function (b) { b.onclick = function () { ZOOM = b.getAttribute('data-z') === '1'; draw(); }; });
      [].forEach.call(o.querySelectorAll('.tree .nd'), function (el) { el.addEventListener('click', function () { var nid = el.getAttribute('data-n'); if (nid) { PICK = nid; SEL = NID[nid].k; } else { SEL = el.getAttribute('data-k'); PICK = null; } if (!ZOOM) ZOOM = true; draw(); }); });
      o.querySelector('.up2').onclick = function () {
        if (this.getAttribute('data-act') === 'node') { var dd = NID[PICK]; if (!dd || !canNode(dd)) return; NS()[dd.id] = 1; save(); draw(); return; }
        var lv0 = lvOf(SEL); if (lv0 >= 10 || free() < costOf(lv0) || (lv0 === 5 && !ST().ev[SEL])) return; ST().lv[SEL] = lv0 + 1; save(); draw(); };
      [].forEach.call(o.querySelectorAll('.evo button'), function (b) { b.onclick = function () { if (lvOf(SEL) < 5 || ST().ev[SEL]) return; ST().ev[SEL] = b.getAttribute('data-e'); save(); draw(); }; });
    };
    draw();
    var esc0 = function (e) { if (e.key === 'Escape' && document.getElementById('sktOv')) { close(); removeEventListener('keydown', esc0); } }; addEventListener('keydown', esc0);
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
