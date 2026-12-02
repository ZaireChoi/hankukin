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
  window.__skA = function () { var lv = lvOf('A'), ev = ST().ev.A, sg = false, sp = 0; try { sg = ksHas('A', 'sig'); sp = bonus('A', 'sp'); } catch (e) { } return { dmg: mult('A') * (sg && ev === 'b' ? 1.2 : 1), cd: cdm('A') * (lv >= 10 ? .8 : 1), r: (1 + lv * .02) * (ev === 'a' ? 1.35 : 1) * (1 + sp), twice: ev === 'b' || sg }; };
  window.__skTree = { total: total, free: free, lvOf: lvOf, mult: mult };
  /* v5.12 (사용자: 진화표 능력이 원정 전투에도 적용돼야 한다): 라스트 스탠드 엔진으로 넘길 값. 칸 이름표: LS E 스킬 ← Q 갈래, LS R 계열 기술 ← E 갈래, LS Q 필살기 ← R 갈래(+T의 게이지 반환·정지), LS 대시 ← T의 방어·회피·수리 */
  window.__skTree.ls = function () { try {
    var S = ST(), base = function (k) { return { dmg: mult(k), cd: cdm(k), crit: bonus(k, 'crit'), boss: bonus(k, 'boss'), exec: ksHas(k, 'exec'), def: bonus(k, 'def'), heal: bonus(k, 'heal'), kheal: bonus(k, 'kheal'), eva: bonus(k, 'eva'), ghost: ksHas(k, 'ghost'), wall: ksHas(k, 'wall'), chg: bonus(k, 'chg') }; };
    var E = base('Q'); E.stun = Math.min(1, bonus('Q', 'sp') + (S.ev.Q === 'b' ? 1 : 0)); E.chain = ksHas('Q', 'sig');
    var R = base('E'); R.drain = bonus('E', 'sp') + (S.ev.E === 'b' ? .05 : 0); R.gale = ksHas('E', 'sig') || S.ev.E === 'a';
    var Q = base('R'); Q.shells = Math.floor(bonus('R', 'sp') + 1e-6) + (ksHas('R', 'sig') ? 4 : 0) + (S.ev.R === 'a' ? 6 : 0); Q.shellMul = ksHas('R', 'sig') ? 1.5 : 1;
    Q.chg = bonus('R', 'chg') + bonus('T', 'chg') + .016 * lvOf('R'); Q.refund = Math.min(.6, bonus('T', 'sp') + (S.ev.T === 'a' ? .35 : 0)); Q.freeze = ksHas('T', 'sig') ? 1.5 : S.ev.T === 'b' ? 1 : 0;
    var T = base('T'), D = { def: T.def, heal: T.heal, eva: T.eva, ghost: T.ghost, wall: T.wall };
    return { E: E, R: R, Q: Q, D: D };
  } catch (e) { return null; } };

  // ---------------------------------------------------------------- battle hooks (my frame only)
  var LAST = { k: null, t: 0 };
  // v5.04 — each branch has its own character (user: 특이점 · 방어력 · 공격력 · 특수 스킬 · 민첩 · 회피 · 특성 should feel different).
  // References: Path of Exile keystones (one cell that changes how you play), Diablo Immortal paragon trees (attack / survival lines),
  // Last Epoch skill trees (every skill has its own special line). Cast-time effects below; cell values are in effOf().
  var USE = {}, WALL = 0, GHOST = 0, CRT = 0, CHAIN = 0;
  var tnow = function () { return performance.now(); };
  var ftxt = function (u, t, c) { try { if (G.texts.length < 60) G.texts.push({ h: (typeof unitH === 'function' ? unitH(u) : 0) + 34, x: u.x, y: u.y - (u.r || 14) - 10, txt: t, c: c, l: .8 }); } catch (e) { } };
  var onCast = function (k) { var u = me(); if (!u) return; var n = tnow(); USE[k] = n; try { var h = bonus(k, 'heal'); if (h > 0) u.hp = Math.min(u.mhp, u.hp + u.mhp * h); if (ksHas(k, 'wall')) WALL = n + 3000; if (ksHas(k, 'ghost')) GHOST = n + 4000; } catch (e) { } };
  var defNow = function () { var n = tnow(), s = 0; ORDER.forEach(function (k) { if (USE[k] && n - USE[k] < 4000) s += bonus(k, 'def'); }); if (WALL > n) s += .35; return Math.min(.7, s); };
  var evaNow = function () { var n = tnow(), s = 0; ORDER.forEach(function (k) { if (USE[k] && n - USE[k] < 4000) s += bonus(k, 'eva'); }); return Math.min(.5, s); };
  var arty = function (u, n, b) { var p = aimPt(u, 420); for (var i = 0; i < n; i++) G.pend.push({ k: 'arty', x: p.x + (Math.random() - .5) * 320, y: p.y + (Math.random() - .5) * 320, t: .7 + i * .16, mt: .7 + i * .16, team: u.team, dmg: b, r: 110, owner: G.local, sm: 1.4 }); };
  var me = function () { try { return G && G.local && G.local.unit; } catch (e) { return null; } };
  var foes = function (u, x, y, r) { var o = []; for (var i = 0; i < G.units.length; i++) { var e = G.units[i]; if (e.dead || e.team === u.team || e.team === 2) continue; if (Math.hypot(e.x - x, e.y - y) <= r + (e.r || 14)) o.push(e); } return o; };
  var aimPt = function (u, d) { var a = u.aa != null ? u.aa : u.a; return { a: a, x: u.x + Math.cos(a) * d, y: u.y + Math.sin(a) * d }; };
  var beam = function (u, a, dmg) { try { shoot(u, a, { dmg: dmg, spd: 1700, range: 1100, kind: 3, rad: 7 }); } catch (e) { } };
  var hook = function () {
    if (!window.__skAb && typeof ability === 'function') { window.__skAb = 1; var ab = ability;
      ability = function (u, n, inp) { var c1 = u && u.cd1, c2 = u && u.cd2; var r = ab.apply(this, arguments);
        try { var m = me(); if (u && u === m && u.cls === 'arkframe') { var k = n === 1 ? 'Q' : 'E';
            if (n === 1 && (u.cd1 || 0) > (c1 || 0) + .05) { LAST = { k: 'Q', t: performance.now() }; onCast('Q'); u.cd1 *= cdm('Q'); if (ST().ev.Q === 'a') { var p = aimPt(u, 0); var d = 90 * (typeof dmgMul === 'function' ? dmgMul(u) : 1) * mult('Q'); beam(u, p.a - .22, d); beam(u, p.a + .22, d); } }
            if (n === 2 && (u.cd2 || 0) > (c2 || 0) + .05) { LAST = { k: 'E', t: performance.now() }; onCast('E'); u.cd2 *= cdm('E'); } } } catch (e) { }
        return r; }; }
    if (!window.__skUl && typeof ultimate === 'function') { window.__skUl = 1; var ul = ultimate;
      ultimate = function (u) { var r = ul.apply(this, arguments); try { if (u && u === me()) { LAST = { k: 'R', t: performance.now() }; onCast('R'); try { var xs = Math.floor(bonus('R', 'sp') + 1e-6) + (ksHas('R', 'sig') ? 4 : 0); if (xs > 0) arty(u, xs, 160 * (typeof dmgMul === 'function' ? dmgMul(u) : 1) * mult('R') * (ksHas('R', 'sig') ? 1.5 : 1)); } catch (e) { } if (ST().ev.R === 'a') { var p = aimPt(u, 420), b = 160 * (typeof dmgMul === 'function' ? dmgMul(u) : 1) * mult('R'); for (var i = 0; i < 6; i++) G.pend.push({ k: 'arty', x: p.x + (Math.random() - .5) * 320, y: p.y + (Math.random() - .5) * 320, t: .6 + i * .18, mt: .6 + i * .18, team: u.team, dmg: b, r: 110, owner: G.local, sm: 1.4 }); } } } catch (e) { } return r; }; }
    if (!window.__skAbs && typeof absolute === 'function') { window.__skAbs = 1; var as = absolute;
      absolute = function (u) { var r = as.apply(this, arguments); try { if (u && u === me()) { LAST = { k: 'T', t: performance.now() }; onCast('T'); try { var rf = bonus('T', 'sp'); if (rf > 0) setTimeout(function () { try { G.local.ab = Math.max(G.local.ab || 0, Math.round(rf * 100)); } catch (e) { } }, 60); if (ksHas('T', 'sig')) foes(u, u.x, u.y, 380).forEach(function (e) { if (!e.boss) e.stun = Math.max(e.stun || 0, 1.5); }); } catch (e) { } var ev = ST().ev.T; if (ev === 'a') setTimeout(function () { try { G.local.ab = Math.max(G.local.ab || 0, 35); } catch (e) { } }, 50); if (ev === 'b') foes(u, u.x, u.y, 320).forEach(function (e) { if (!e.boss) e.stun = Math.max(e.stun || 0, 1); }); } } catch (e) { } return r; }; }
    if (!window.__skHurt && typeof hurt === 'function') { window.__skHurt = 1; var hu = hurt;
      hurt = function (e, dmg, src, a, dt) {
        try { var u0 = me(); if (u0 && e === u0 && dmg > 0 && !e.dead) { var n0 = tnow(); if (GHOST > n0) { GHOST = 0; ftxt(e, L2('회피', 'DODGE'), '#7dffb0'); return; } var ev0 = evaNow(); if (ev0 > 0 && Math.random() < ev0) { ftxt(e, L2('회피', 'DODGE'), '#7dffb0'); return; } var dn = defNow(); if (dn > 0) dmg *= 1 - dn; } } catch (er) { }
        try { var u = me(); if (u && src === G.local && e && e !== u) { var k = null, now = performance.now();
            if (dt === 'qc') { } else if (dt === 'x' && now - LAST.t > 1500) { k = 'A'; if (!USE.A || now - USE.A > 3000) onCast('A'); USE.A = now; }
            else if (u.slashT > 0 || (u.melSw && Math.hypot(e.x - u.x, e.y - u.y) < (e.r || 14) + 260)) k = 'E';
            else if (now - LAST.t < 1400) k = LAST.k;
            if (k && k !== 'A') { dmg *= mult(k); if (k === 'Q' && ST().ev.Q === 'b' && !e.boss) e.stun = Math.max(e.stun || 0, .5); }
            if (k && dt !== 'qc') { var bo = bonus(k, 'boss'); if (bo && (e.boss || e.elite || e.elite2 || e.named || e.eMech)) dmg *= 1 + bo; if (ksHas(k, 'exec') && e.mhp && e.hp / e.mhp < .3) dmg *= 1.4; var cr = bonus(k, 'crit'); if (cr && Math.random() < cr) { dmg *= 1.75; if (now - CRT > 350) { CRT = now; ftxt(e, L2('치명타', 'CRIT'), '#ffb36b'); } }
              if (k === 'Q') { var sq = bonus('Q', 'sp'); if (sq && !e.boss && Math.random() < sq) e.stun = Math.max(e.stun || 0, .6); if (ksHas('Q', 'sig') && now - CHAIN > 250) { CHAIN = now; foes(u, e.x, e.y, 280).filter(function (f) { return f !== e; }).slice(0, 2).forEach(function (f) { try { hurt(f, dmg * .45, src, a, 'qc'); part(f.x, f.y, 0, 0, .3, '#9fdcff', 6, 40); } catch (er) { } }); } } }
            var kh = k ? bonus(k, 'kheal') : 0, ls = k === 'E' ? bonus('E', 'sp') : 0;
            if (kh || ls) { var hpA = e.hp, dA = e.dead, rA = hu(e, dmg, src, a, dt); try { var got = Math.max(0, hpA - (e.hp || 0)); if (k === 'E' && ST().ev.E === 'b') u.hp = Math.min(u.mhp, u.hp + got * .05); if (ls) u.hp = Math.min(u.mhp, u.hp + got * ls); if (kh && !dA && e.dead) u.hp = Math.min(u.mhp, u.hp + u.mhp * kh); } catch (er) { } return rA; }
            if (k === 'E' && ST().ev.E === 'b') { var hp0 = e.hp, r0 = hu(e, dmg, src, a, dt); try { var got = Math.max(0, hp0 - e.hp); u.hp = Math.min(u.mhp, u.hp + got * .05); } catch (er) { } return r0; } } } catch (er) { }
        return hu(e, dmg, src, a, dt); }; }
    if (!window.__skStep && typeof step === 'function') { window.__skStep = 1; var st = step; var seen = null;
      step = function (dt) { var L0 = (typeof G !== 'undefined' && G && G.local) || null, ul0 = L0 ? L0.ult || 0 : 0, ab0 = L0 ? L0.ab || 0 : 0; st(dt); try { var u = me(); if (!u || u.dead || G.over || u.cls !== 'arkframe') return; var L = G.local; if (L === L0) { var cR = bonus('R', 'chg'), cT = bonus('T', 'chg'); if (cR && (L.ult || 0) > ul0) L.ult = Math.min(100, L.ult + (L.ult - ul0) * cR); if (cT && (L.ab || 0) > ab0) L.ab = Math.min(100, L.ab + (L.ab - ab0) * cT); }
          if (lvOf('R')) L.ult = Math.min(100, (L.ult || 0) + dt * .16 * lvOf('R')); if (lvOf('T') && L.absK) L.ab = Math.min(100, (L.ab || 0) + dt * .12 * lvOf('T'));
          var wv = (ST().ev.E === 'a' ? 1 : 0) + (ksHas('E', 'sig') ? .6 : 0); if (wv && u.melSw && u.melSw !== seen) { seen = u.melSw; var p = aimPt(u, 0); try { shoot(u, p.a, { dmg: 70 * wv * (typeof dmgMul === 'function' ? dmgMul(u) : 1) * mult('E'), spd: 1000, range: 650, kind: 14, rad: 30 }); } catch (e) { } } } catch (e) { } }; }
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
  var TYP = ['atk', 'def', 'agi', 'spc'];
  var TCOL = { atk: '#ff8a5c', def: '#5cb8ff', agi: '#7dffb0', spc: '#d49cff' };
  var TNAME = { atk: K('공격력', 'Attack'), def: K('방어력', 'Defense'), agi: K('민첩', 'Agility'), spc: K('특수 스킬', 'Special') };
  var TWN = { atk: K('특성 · 약점 공략', 'Trait · Weak spot'), def: K('특성 · 장갑 재생', 'Trait · Armor regen'), agi: K('회피', 'Evasion'), spc: K('특성 · 강화', 'Trait · Boost') };
  var TDESC = { atk: K('이 기술의 피해와 치명타를 올립니다', 'Raises this skill\'s damage and critical hits'), def: K('이 기술을 쓴 뒤 4초 동안 받는 피해를 줄이고 체력을 수리합니다', 'After using this skill you take less damage for 4 s and repair'),
    agi: K('재사용 시간(게이지)을 줄이고, 곁가지에서 회피를 얻습니다', 'Shorter cooldown (faster gauge); its twigs give evasion'), spc: null };
  var SPD = { Q: K('Q로 맞힌 적을 0.6초 기절시킵니다', 'Q hits stun foes for 0.6 s'), E: K('E로 벤 피해의 일부를 체력으로 흡수합니다', 'E damage heals your frame'), R: K('궁극기 때 포탄을 더 떨어뜨립니다', 'The ultimate drops extra shells'), T: K('절대기술을 쓰면 게이지를 돌려받습니다', 'Using the absolute refunds gauge'), A: K('안드로이드 기술의 범위를 넓힙니다', 'Widens the android skill') };
  var SPV = { Q: .04, E: .008, R: .5, T: .03, A: .03 };
  var BR = {
    Q: [K('출력 회로', 'Output circuit'), K('반사 장갑', 'Reflect armor'), K('냉각 회로', 'Cooling loop'), K('감전 렌즈', 'Shock lens')],
    E: [K('날 연마', 'Edge honing'), K('받아치기', 'Parry'), K('반응 속도', 'Reflex'), K('흡혈 칼날', 'Drain edge')],
    R: [K('탄두', 'Warheads'), K('포격 차폐', 'Blast shield'), K('장전 속도', 'Reload'), K('추가 포격', 'Extra barrage')],
    T: [K('증폭', 'Amplifier'), K('시간 장벽', 'Time barrier'), K('동조', 'Resonance'), K('시간 왜곡', 'Time warp')],
    A: [K('링크 출력', 'Link output'), K('보호 회로', 'Guard circuit'), K('링크 동기', 'Link sync'), K('광역 전개', 'Wide deploy')]
  };
  var KEYN = {
    Q: [K('처형 광선', 'Execution beam'), K('반사 방벽', 'Reflect wall'), K('잔상 기동', 'Afterimage'), K('연쇄 번개', 'Chain lightning')],
    E: [K('처형 일섬', 'Execution cut'), K('불굴', 'Unbroken'), K('잔상 기동', 'Afterimage'), K('검풍', 'Blade gale')],
    R: [K('섬멸 조준', 'Annihilation sight'), K('포화 속 방벽', 'Wall under fire'), K('잔상 기동', 'Afterimage'), K('융단 폭격', 'Carpet barrage')],
    T: [K('종말 시계', 'Doomsday clock'), K('시간 방벽', 'Time wall'), K('잔상 기동', 'Afterimage'), K('시간 정지', 'Time stop')],
    A: [K('공명 처형', 'Resonant execution'), K('보호막 링크', 'Shield link'), K('잔상 기동', 'Afterimage'), K('공명 증폭', 'Resonant echo')]
  };
  var KSD = { exec: K('특이점: 체력 30% 미만인 적에게 이 기술 피해 +40%', 'Singularity: +40% damage to foes under 30% HP'), wall: K('특이점: 쓴 뒤 3초 동안 받는 피해 35% 추가 감소', 'Singularity: 35% less damage taken for 3 s after use'),
    ghost: K('특이점: 쓴 뒤 4초 안에 받는 첫 공격을 완전히 피함', 'Singularity: the first hit within 4 s after use is fully dodged'),
    sigQ: K('특이점: Q가 맞힌 적 주변 2명에게 번개가 튄다(피해 45%)', 'Singularity: Q arcs to 2 nearby foes (45%)'), sigE: K('특이점: 벨 때마다 검풍이 날아간다(60%)', 'Singularity: every swing throws a blade gale (60%)'),
    sigR: K('특이점: 궁극기 때 포탄 4발 추가, 추가 포탄 피해 +50%', 'Singularity: 4 more shells, extra shells +50% damage'), sigT: K('특이점: 절대기술 때 주변 적 1.5초 정지', 'Singularity: the absolute freezes nearby foes for 1.5 s'),
    sigA: K('특이점: 고유기를 한 번 더 시전한다(60%)', 'Singularity: the android casts once more (60%)') };
  var effOf = function (k, j, m, twig) { var T = TYP[j], cdOK = k === 'Q' || k === 'E' || k === 'A';
    if (m === 8) return T === 'atk' ? { dmg: .08, ks: 'exec' } : T === 'def' ? { def: .05, ks: 'wall' } : T === 'agi' ? (cdOK ? { cd: .05, ks: 'ghost' } : { chg: .1, ks: 'ghost' }) : { sp: SPV[k] * 2, ks: 'sig' };
    if (twig) return T === 'atk' ? { boss: .05 } : T === 'def' ? { kheal: .006 } : T === 'agi' ? { eva: .04 } : { sp: SPV[k] * .5 };
    var third = m % 3 === 0;
    if (T === 'atk') return third ? { crit: .04 } : { dmg: m > 4 ? .03 : .025 };
    if (T === 'def') return third ? { heal: .015 } : { def: .03 };
    if (T === 'agi') return cdOK ? { cd: third ? .02 : .015 } : { chg: third ? .06 : .05 };
    return { sp: SPV[k] }; };
  var PT = function (deg, r) { var a = deg * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; };
  var NODES = [], NID = {};
  (function build() {
    var cdOK = function (k) { return k === 'Q' || k === 'E' || k === 'A'; };
    ORDER.forEach(function (k) {
      var th = ANG[k];
      [[2, -1, 0, 31], [2, 1, 1, 31], [4, -1, 2, 17], [4, 1, 3, 17]].forEach(function (b) {
        var rank = b[0], side = b[1], j = b[2], off = b[3], r0 = 13 + rank * 8, prev = null;
        for (var m = 1; m <= 8; m++) {
          var key = m === 8, eff = effOf(k, j, m, false);
          var ang = th + side * off * Math.min(1, m / 2), rad = r0 + 3 + m * 5.6;
          var id = k + j + 'm' + m, p = PT(ang, rad);
          var n = { id: id, k: k, j: j, rank: rank, key: key, cost: key ? 5 : m <= 4 ? 1 : 2, eff: eff, par: prev, x: p[0], y: p[1] };
          NODES.push(n); NID[id] = n;
          if (m === 3 || m === 6) { var tp = null; for (var t = 1; t <= 2; t++) { var q = PT(th + side * (off + (off > 20 ? -5 : 5) * t), rad + 2.2 * t), tid = id + 't' + t; var tn = { id: tid, k: k, j: j, rank: rank, key: false, cost: 2, eff: effOf(k, j, m, true), par: tp || id, x: q[0], y: q[1], twig: 1 }; NODES.push(tn); NID[tid] = tn; tp = tid; } }
          prev = id;
        }
      });
    });
  })();
  var NS = function () { var s = ST(); s.n = s.n || {}; return s.n; };
  var has = function (id) { return !!NS()[id]; };
  var ksHas = function (k, ks) { var n = NS(); for (var id in n) { var d = NID[id]; if (n[id] && d && d.k === k && d.eff.ks === ks) return true; } return false; };
  var bonus = function (k, f) { var s = 0, n = NS(); for (var id in n) { var d = NID[id]; if (d && d.k === k && d.eff[f]) s += d.eff[f]; } return s; };
  var brSum = function (k, j, f, only) { var s0 = 0; NODES.forEach(function (d) { if (d.k === k && d.j === j && d.eff[f] && (!only || has(d.id))) s0 += d.eff[f]; }); return s0; };
  var brCnt = function (k, j) { var a = 0, b = 0; NODES.forEach(function (d) { if (d.k === k && d.j === j) { b++; if (has(d.id)) a++; } }); return [a, b]; };
  var pc = function (v) { return Math.round(v * 1000) / 10; };
  var canNode = function (d) { if (has(d.id)) return false; if (free() < d.cost) return false; if (d.par) return has(d.par); return lvOf(d.k) >= d.rank; };
  var pcs = function (v) { return Math.round(v * 1000) / 10; };
  var spTxt = function (k, v) { return k === 'Q' ? L2('기절 확률 +', 'Stun chance +') + pcs(v) + '%' : k === 'E' ? L2('흡혈 +', 'Drain +') + pcs(v) + '%' : k === 'R' ? L2('추가 포탄 +', 'Extra shells +') + (Math.round(v * 10) / 10) + L2('발', '') : k === 'T' ? L2('게이지 반환 +', 'Gauge refund +') + pcs(v) + '%' : L2('범위 +', 'Area +') + pcs(v) + '%'; };
  var effTxt = function (k, e) { var t = []; if (e.dmg) t.push(L2('피해 +', 'Damage +') + pcs(e.dmg) + '%'); if (e.crit) t.push(L2('치명타 확률 +', 'Crit chance +') + pcs(e.crit) + '%'); if (e.boss) t.push(L2('보스·정예 피해 +', 'Boss/elite damage +') + pcs(e.boss) + '%');
    if (e.def) t.push(L2('쓴 뒤 받는 피해 -', 'Damage taken after use -') + pcs(e.def) + '%'); if (e.heal) t.push(L2('쓸 때 체력 수리 ', 'Repair on use ') + pcs(e.heal) + '%'); if (e.kheal) t.push(L2('격파 때 체력 수리 ', 'Repair on kill ') + pcs(e.kheal) + '%');
    if (e.cd) t.push(L2('재사용 -', 'Cooldown -') + pcs(e.cd) + '%'); if (e.chg) t.push(L2('게이지 충전 +', 'Gauge charge +') + pcs(e.chg) + '%'); if (e.eva) t.push(L2('쓴 뒤 회피 확률 +', 'Evasion after use +') + pcs(e.eva) + '%'); if (e.sp) t.push(spTxt(k, e.sp));
    if (e.ks) t.push(tx(KSD[e.ks === 'sig' ? 'sig' + k : e.ks])); return t.join(' · '); };
  var nodeTxt = function (d) { return effTxt(d.k, d.eff); };
  var brTot = function (k, j, pick) { var e = {}; NODES.forEach(function (d) { if (d.k !== k || d.j !== j || !pick(d.id)) return; for (var f in d.eff) { if (f === 'ks') e.ks = d.eff.ks; else e[f] = (e[f] || 0) + d.eff[f]; } }); return e; };
  var SEL = 'Q', PICK = null, ZOOM = true;
  var css2 = function () {
    if (document.getElementById('sktCss2')) return; var s = document.createElement('style'); s.id = 'sktCss2';
    s.textContent =
      '#sktOv.v2{display:grid!important;grid-template-columns:minmax(0,1fr) clamp(250px,34vw,420px);grid-template-rows:auto minmax(0,1fr);gap:clamp(6px,1.4vh,12px) clamp(10px,1.6vw,22px);overflow:hidden!important;padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))!important;background:radial-gradient(ellipse at 35% 55%,rgba(40,70,130,.35),transparent 60%),#05080f!important}' +
      '#sktOv.v2 .hd{grid-column:1/-1;margin:0!important;padding-right:0;flex-wrap:nowrap!important;gap:clamp(6px,1vw,12px)!important;min-width:0}#sktOv.v2 .hd b{font-size:clamp(17px,4vh,24px)!important}#sktOv.v2 .hd small{font-size:clamp(9px,1.8vh,11px)!important}#sktOv.v2 .hd .x{display:none}' +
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
  // v4.71 — every cell says what it is and where it leads (user: "각 칸을 선택하면 어떤 진화로 이어지는지 명확하게", "기존 게임을 참고해 세련되게").
  // References: Honkai Star Rail traces (selected skill points up, one detail pane), Path of Exile / Last Epoch (route to the cell lights up,
  // the cells it leads to are ringed, the branch goal is named), Crimson Desert (constellation look). Zoom view rotates so the chosen skill
  // always grows upward; trunk cells carry their rank number, evolution ends carry the evolution name, key nodes are hexagons.
  var CID = function (k, n, x) { return 't:' + k + ':' + n + (x ? ':' + x : ''); };
  var perTxt = function (k) { return tx(SK[k].per).replace(/^단계마다 /, '').replace(/^Per rank: /, ''); };
  var TRP = {};
  ORDER.forEach(function (k) { var th = ANG[k]; for (var i = 0; i <= 5; i++) TRP[CID(k, i)] = PT(th, 13 + i * 8); ['a', 'b'].forEach(function (x) { var dd = x === 'a' ? -7 : 7; for (var j = 1; j <= 5; j++) TRP[CID(k, 5 + j, x)] = PT(th + dd * Math.min(1, j / 2), 53 + j * 9); }); });
  var kids = function (id) { return NODES.filter(function (q) { return q.par === id; }); };
  var sim = function (k, fn) { var s = ST(), b = JSON.stringify({ lv: s.lv || {}, ev: s.ev || {}, n: s.n || {} }), m0 = mult(k), c0 = cdm(k); try { fn(s); } catch (e) { } var m1 = mult(k), c1 = cdm(k), o = JSON.parse(b); s.lv = o.lv; s.ev = o.ev; s.n = o.n; return { m0: m0, m1: m1, c0: c0, c1: c1 }; };
  var trunkPts = function (k, from, to) { var t = 0; for (var r = from; r < to; r++) t += costOf(r); return t; };
  var cell = function (id, full) {
    var S = ST(), d = NID[id], o;
    if (d) {
      var k = d.k, chain = [], p = d; while (p) { chain.unshift(p.id); p = p.par ? NID[p.par] : null; }
      var route = chain.slice(); for (var i = 0; i <= d.rank; i++) route.push(CID(k, i));
      var need = chain.filter(function (q) { return !has(q); }), lvk = lvOf(k), tN = Math.max(0, d.rank - lvk);
      var m = +((/m(\d)/.exec(d.id) || [0, 0])[1]);
      var ty = TYP[d.j];
      o = { id: id, k: k, typ: ty, kind: d.key ? 'key' : d.twig ? 'twig' : 'side', tag: tx(TNAME[ty]) + ' · ' + tx(BR[k][d.j]) + (d.key ? ' · ' + L2('특이점', 'SINGULARITY') : d.twig ? ' · ' + tx(TWN[ty]) : ''),
        name: d.key ? tx(KEYN[k][d.j]) : d.twig ? tx(TWN[ty]).replace(/^특성 · |^Trait · /, '') + ' ' + id.slice(-1) : tx(BR[k][d.j]) + ' ' + m,
        eff: nodeTxt(d),
        bdesc: ty === 'spc' ? tx(SPD[k]) : tx(TDESC[ty]), chain: chain, on: has(id), av: canNode(d), cost: d.cost, route: route, leads: [], next: [], goal: null, opens: [],
        why: has(id) ? '' : tN ? L2('몸통 ' + d.rank + '단계를 먼저 강화하세요', 'Upgrade the trunk to rank ' + d.rank + ' first') : d.par && !has(d.par) ? L2('앞 칸을 먼저 여세요', 'Unlock the cell before it first') : free() < d.cost ? L2('진화 포인트가 부족합니다', 'Not enough points') : '',
        need: { cells: need.length + tN, pts: need.reduce(function (a, q) { return a + NID[q].cost; }, 0) + trunkPts(k, lvk, d.rank) }, act: canNode(d) ? 'node' : null };
      var nx = kids(id); o.next = nx.map(function (q) { return q.id; });
      var cur = d, steps = [], c2 = 0; for (;;) { var ch = kids(cur.id).filter(function (q) { return d.twig || !q.twig; }); if (!ch.length) break; cur = ch[0]; steps.push(cur.id); c2 += has(cur.id) ? 0 : cur.cost; }
      o.leads = steps.concat(o.next.filter(function (q) { return steps.indexOf(q) < 0; }));
      if (cur !== d) o.goal = { id: cur.id, name: cur.key ? L2('특이점 ', 'Singularity ') + tx(KEYN[k][d.j]) : tx(TWN[ty]) + ' ' + L2('끝', 'end'), eff: nodeTxt(cur), n: steps.length, pts: c2 };
      if (full) o.pv = sim(k, function (s) { if (lvOf(k) < d.rank) s.lv[k] = d.rank; var n0 = (s.n = s.n || {}); chain.forEach(function (q) { n0[q] = 1; }); });
      return o;
    }
    var pp = id.split(':'), k2 = pp[1], n = +pp[2], x = pp[3] || '', lv = lvOf(k2), ev = S.ev[k2], E = x ? SK[k2].ev[x] : null;
    var on = x ? ev === x && lv >= n : lv >= n, rt = []; for (var r = 0; r <= Math.min(n, 5); r++) rt.push(CID(k2, r)); if (x) for (var r2 = 6; r2 <= n; r2++) rt.push(CID(k2, r2, x));
    var choose = !!x && !ev && lv >= 5, okPath = !x || ev === x;
    o = { id: id, k: k2, kind: x ? 'fork' : n === 5 ? 'gate' : 'trunk', x: x, n: n, on: on, route: rt, leads: [], next: [], goal: null, opens: [],
      tag: x ? L2('진화', 'EVOLUTION') + ' · ' + tx(E.n) : L2('몸통', 'TRUNK PATH') + ' · ' + skName(k2),
      name: x ? (n === 10 ? tx(E.n) + ' ' + L2('각성', 'awakening') : tx(E.n) + ' ' + (n - 5) + L2('단계', '')) : n === 5 ? L2('5단계 · 진화 갈림길', 'Rank 5 · evolution fork') : L2('몸통 ' + n + '단계', 'Trunk rank ' + n),
      eff: perTxt(k2) + (n === 10 ? ' · ' + L2('각성: 피해 +30%', 'awakening: damage +30%') : '') + (x && n === 6 ? ' · ' + tx(E.d) : ''),
      av: !on && (choose ? n === 6 : okPath && n === lv + 1 && free() >= costOf(lv) && !(lv === 5 && !ev)), cost: costOf(Math.min(9, n - 1)),
      act: on ? null : choose ? 'choose' : okPath && n === lv + 1 ? 'rank' : null,
      why: on ? '' : x && ev && ev !== x ? L2('다른 진화를 골랐습니다 · 초기화하면 바꿀 수 있습니다', 'Another evolution is chosen · reset to change') : x && lv < 5 ? L2('몸통 5단계에서 두 진화 중 하나를 고릅니다', 'At trunk rank 5 you pick one of two evolutions') : n > lv + 1 && !choose ? L2('앞 단계를 먼저 강화하세요', 'Upgrade the rank before it first') : !choose && free() < costOf(lv) ? L2('진화 포인트가 부족합니다', 'Not enough points') : '',
      need: { cells: Math.max(0, n - lv), pts: okPath || choose ? trunkPts(k2, lv, n) : 0 } };
    if (!x && n < 5) o.next.push(CID(k2, n + 1)); if (!x && n === 5) o.next.push(CID(k2, 6, 'a'), CID(k2, 6, 'b')); if (x && n < 10) o.next.push(CID(k2, n + 1, x));
    if (!x) NODES.forEach(function (q) { if (q.k === k2 && !q.par && q.rank === n) { o.opens.push(q.j); o.next.push(q.id); } });
    o.leads = o.next.slice(); if (x) for (var r3 = n + 2; r3 <= 10; r3++) o.leads.push(CID(k2, r3, x));
    if (!x && n < 5) { o.goal = { name: L2('5단계 진화 갈림길', 'Rank-5 evolution fork'), eff: tx(SK[k2].ev.a.n) + ' / ' + tx(SK[k2].ev.b.n), n: 5 - n, pts: trunkPts(k2, Math.max(lv, n), 5) }; for (var r4 = n + 2; r4 <= 5; r4++) o.leads.push(CID(k2, r4)); }
    if (x && n < 10) o.goal = { name: tx(E.n) + ' ' + L2('각성', 'awakening'), eff: L2('피해 +30%', 'damage +30%'), n: 10 - n, pts: trunkPts(k2, Math.max(lv, n), 10) };
    if (full) o.pv = sim(k2, function (s) { if (x) s.ev[k2] = x; s.lv[k2] = Math.max(lv, n); });
    return o;
  };
  var STARS = (function () { var a = [], sd = 7; var rnd = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; for (var i = 0; i < 170; i++) a.push([rnd() * 216 - 108, rnd() * 216 - 108, rnd() * .45 + .12, rnd() * .5 + .15]); return a; })();
  var css3 = function () {
    if (document.getElementById('sktCss3')) return; var s = document.createElement('style'); s.id = 'sktCss3';
    s.textContent =
      '#sktOv.v2 .tree svg .av{animation:sktAv 1.6s ease-in-out infinite}@keyframes sktAv{50%{stroke-opacity:.35}}' +
      '#sktOv.v2 .tree svg .selr{transform-box:fill-box;transform-origin:center;animation:sktRot 6s linear infinite}@keyframes sktRot{to{transform:rotate(360deg)}}' +
      '#sktOv.v2 .tree svg .flow{animation:sktFlow 1.2s linear infinite}@keyframes sktFlow{to{stroke-dashoffset:-2.4}}' +
      '#sktOv.v2 .tree svg .nd:hover>*:first-child{stroke:#fff}' +
      '#sktOv.v2 .tip{position:absolute;z-index:3;pointer-events:none;max-width:240px;padding:7px 10px;border-radius:9px;background:rgba(5,9,18,.95);border:1px solid var(--c,#7df9ff);font-size:12px;line-height:1.4;color:#c7d3ea;box-shadow:0 6px 20px rgba(0,0,0,.5);display:none}#sktOv.v2 .tip b{display:block;color:#fff;font-size:13px}#sktOv.v2 .tip i{font-style:normal;color:#ffd166;font-size:11px}' +
      '#sktOv.v2 .lg{position:absolute;z-index:2;left:0;bottom:0;padding:4px 9px;border-radius:9px;background:rgba(5,8,15,.82);border:1px solid rgba(255,255,255,.08);display:flex;flex-wrap:wrap;gap:4px 10px;font-size:clamp(9.5px,2vh,11px);color:#9fb0cc;pointer-events:none;max-width:60%}#sktOv.v2 .lg span{display:inline-flex;align-items:center;gap:4px}#sktOv.v2 .lg svg{width:12px;height:12px;aspect-ratio:auto;height:12px!important}' +
      '#sktOv.v2 .zs{position:absolute;left:0;top:clamp(34px,8vh,44px);display:flex;flex-direction:column;gap:5px;z-index:2}#sktOv.v2 .zs button{all:unset;cursor:pointer;width:clamp(28px,7.5vh,38px);height:clamp(28px,7.5vh,38px);border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 clamp(12px,3vh,15px) Rajdhani,sans-serif;color:#cfd8ea;border:1px solid rgba(255,255,255,.18);background:rgba(8,12,22,.75)}#sktOv.v2 .zs button.on{box-shadow:0 0 12px currentColor}' +
      '#sktOv.v2 .hd .hb{all:unset;box-sizing:border-box;cursor:pointer;flex:0 0 auto;height:clamp(32px,7.5vh,40px);padding:0 14px;border-radius:99px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-weight:900;font-size:clamp(12px,2.8vh,14px);color:#eaf3fc;border:1px solid rgba(207,224,242,.35);background:rgba(8,12,22,.82);white-space:nowrap}#sktOv.v2 .hd .hb.ic{width:clamp(32px,7.5vh,40px);padding:0}#sktOv.v2 .hd #sktSave{margin-left:auto}#sktOv.v2 .hd .hb.dirty{color:#1a1204;border-color:#ffd166;background:linear-gradient(180deg,#ffe08a,#e0b04a);animation:sktPulse 1.4s ease-in-out infinite}#sktOv.v2 .hd .hb.ok{color:#a8ffd8;border-color:rgba(168,255,216,.5)}' +
      '#sktOv.v2 .hd .msg{font-size:clamp(10px,2.2vh,12px);color:#a8ffd8;white-space:nowrap;opacity:0;transition:opacity .3s}#sktOv.v2 .hd .sp,#sktOv.v2 .hd .rs{white-space:nowrap;flex:0 0 auto}#sktOv.v2 .hd{position:relative}#sktOv.v2 .hd>div:first-child{flex:0 1 auto;min-width:0;overflow:hidden}#sktOv.v2 .hd>div:first-child b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#sktOv.v2 .hd .msg{position:absolute;right:0;top:calc(100% + 4px);z-index:5;padding:4px 10px;border-radius:99px;background:rgba(5,12,20,.92);border:1px solid rgba(168,255,216,.35);pointer-events:none}@media (max-width:900px){#sktOv.v2 .hd>div:first-child small{display:none}#sktOv.v2 .hd .sp,#sktOv.v2 .hd .rs{padding:6px 10px!important;font-size:12px!important}#sktOv.v2 .hd .hb{padding:0 11px}}#sktOv.v2 .hd .hint{flex:1 1 auto}@media (max-width:1100px){#sktOv.v2 .hd .hint{display:none}}' +
      '#sktOv.v2 .hint{font-size:clamp(10px,2.2vh,12px);color:#9fb0cc;margin-left:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}' +
      '#sktOv.v2 .ph .bd{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:99px;font:800 clamp(9.5px,2vh,11px) "Noto Sans KR",sans-serif;vertical-align:middle;border:1px solid currentColor}#sktOv.v2 .bd.on{color:#a8ffd8}#sktOv.v2 .bd.av{color:#ffd166}#sktOv.v2 .bd.lk{color:#8b95a8}' +
      '#sktOv.v2 .cx{border-radius:10px;padding:clamp(5px,1.4vh,10px) 10px;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 16%,transparent),rgba(255,255,255,.02));border-left:3px solid var(--c)}#sktOv.v2 .cx small{display:block;font-size:clamp(9.5px,2vh,11px);color:#9fb0cc;font-weight:700}#sktOv.v2 .cx b{display:block;font-size:clamp(12px,2.8vh,15px);color:#fff;line-height:1.35}' +
      '#sktOv.v2 .pv{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;font-size:clamp(10.5px,2.3vh,12.5px);color:#9fb0cc}#sktOv.v2 .pv b{font:800 clamp(12px,2.7vh,14px) Rajdhani,"Noto Sans KR",sans-serif;color:#fff}#sktOv.v2 .pv b em{font-style:normal;color:#a8ffd8}' +
      '#sktOv.v2 .nx{display:flex;flex-direction:column;gap:3px;min-height:0;overflow:hidden}#sktOv.v2 .nx .nh{font-size:clamp(10px,2.2vh,12px);font-weight:800;color:var(--c)}#sktOv.v2 .nx>button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;padding:clamp(2px,.8vh,6px) 8px;border-radius:8px;background:rgba(255,255,255,.035);font-size:clamp(10.5px,2.3vh,12.5px);color:#dfe7f5}#sktOv.v2 .nx>button:hover{background:rgba(255,255,255,.08)}' +
      '#sktOv.v2 .nx>button i{width:8px;height:8px;border-radius:50%;border:1.5px solid var(--c)}#sktOv.v2 .nx>button.g i{border-radius:2px;transform:rotate(45deg);border-color:#ffd166;background:rgba(255,209,102,.3)}#sktOv.v2 .nx>button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#sktOv.v2 .nx>button em{font-style:normal;color:#ffd166;font-size:clamp(9.5px,2.1vh,11.5px);white-space:nowrap}#sktOv.v2 .nx>button.g{border:1px solid rgba(255,209,102,.35)}' +
      '#sktOv.v2 .why{font-size:clamp(10.5px,2.3vh,12.5px);color:#ffb38a}' +
      '@media (max-height:520px){#sktOv.v2 .nx>button:nth-of-type(n+3):not(.g){display:none}#sktOv.v2 .nx .evo button{font-size:10.5px}#sktOv.v2 .lg{display:none}}';
    document.head.appendChild(s);
  };
  var openTree = function () {
    css(); css2(); css3(); var o = document.getElementById('sktOv'); if (o) o.remove(); o = document.createElement('div'); o.id = 'sktOv'; o.className = 'v2'; document.body.appendChild(o);
    var close = function () { if (DIRTY) doSave(true); o.remove(); };
    var DIRTY = 0, SAVED = 0;
    var doSave = function (quiet) { save(); var acc = window.HKAccount, p = null; try { if (acc && acc.saveNow) p = acc.saveNow(); } catch (e) { } DIRTY = 0; SAVED = 1; if (!quiet) { var b = o.querySelector('#sktSave'); if (b) { b.className = 'hb ok'; b.innerHTML = '✓ ' + L2('저장됨', 'Saved'); } var m = o.querySelector('#sktMsg'); if (m) { m.textContent = acc ? L2('기록을 저장했습니다 · 계정에도 올리는 중', 'Saved · uploading to your account') : L2('이 기기에 저장했습니다', 'Saved on this device'); m.style.opacity = 1; setTimeout(function () { if (m.isConnected) m.style.opacity = 0; }, 2600); } if (p && p.then) p.then(function () { var m2 = o.querySelector('#sktMsg'); if (m2 && m2.isConnected) { m2.textContent = L2('계정에 저장했습니다', 'Saved to your account'); m2.style.opacity = 1; setTimeout(function () { if (m2.isConnected) m2.style.opacity = 0; }, 2200); } }, function () { }); } };
    var goHome = function () { if (DIRTY) doSave(true); o.remove(); setTimeout(function () { var h = document.getElementById('navHome'); if (h && h.offsetParent !== null) h.click(); else { try { if (typeof show === 'function') show('#menu'); } catch (e) { } } }, 380); };
    var draw = function () {
      var S = ST(), mech = ''; try { var rr = R(); mech = window.__frThumb ? window.__frThumb(rr.mech) : ''; } catch (e) { }
      if (PICK && !NID[PICK] && !TRP[PICK]) PICK = null;
      var P = PICK ? cell(PICK, true) : null; if (P) SEL = P.k;
      var RT = {}, LD = {}; if (P) { P.route.forEach(function (q) { RT[q] = 1; }); P.leads.forEach(function (q) { LD[q] = 1; }); RT[CID(P.k, 0)] = 1; }
      var rot = ZOOM ? (-90 - ANG[SEL]) * Math.PI / 180 : 0, cr = Math.cos(rot), sr = Math.sin(rot);
      var rp = function (p) { return [p[0] * cr - p[1] * sr, p[0] * sr + p[1] * cr]; };
      var pos = function (id) { var d = NID[id]; return rp(d ? [d.x, d.y] : TRP[id]); };
      var f1 = function (v) { return v.toFixed(1); };
      var g = '<defs><filter id="sktG" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
        '<radialGradient id="sktNeb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + COL[SEL] + '" stop-opacity=".16"/><stop offset="1" stop-color="' + COL[SEL] + '" stop-opacity="0"/></radialGradient></defs>';
      STARS.forEach(function (s) { g += '<circle cx="' + f1(s[0]) + '" cy="' + f1(s[1]) + '" r="' + s[2].toFixed(2) + '" fill="#cfe0ff" opacity="' + s[3].toFixed(2) + '"/>'; });
      if (ZOOM) g += '<circle cx="0" cy="-62" r="58" fill="url(#sktNeb)"/>';
      [98, 62, 30].forEach(function (r) { g += '<circle r="' + r + '" fill="none" stroke="rgba(140,180,255,.08)" stroke-width=".35"/>'; });
      for (var t0 = 0; t0 < 72; t0++) { var a0 = t0 * 5 * Math.PI / 180, L0 = t0 % 6 ? 1.2 : 2.6; g += '<line x1="' + f1(Math.cos(a0) * 101) + '" y1="' + f1(Math.sin(a0) * 101) + '" x2="' + f1(Math.cos(a0) * (101 + L0)) + '" y2="' + f1(Math.sin(a0) * (101 + L0)) + '" stroke="rgba(140,180,255,.16)" stroke-width=".3"/>'; }
      var seg = function (ia, ib, on, c) {
        var a = pos(ia), b = pos(ib), rtx = RT[ia] && RT[ib], ld = (RT[ia] || LD[ia] || ia === PICK) && LD[ib];
        var st = on ? 'stroke="' + c + '" stroke-width=".9" filter="url(#sktG)"' : rtx ? 'class="flow" stroke="#fff" stroke-opacity=".85" stroke-width=".6" stroke-dasharray="1.2 1.2"' : ld ? 'stroke="#ffd166" stroke-opacity=".75" stroke-width=".5" stroke-dasharray=".7 .9"' : 'stroke="rgba(150,170,210,.2)" stroke-width=".5"';
        var extra = on && rtx ? '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(b[0]) + '" y2="' + f1(b[1]) + '" class="flow" stroke="#fff" stroke-opacity=".7" stroke-width=".35" stroke-dasharray="1.2 1.2"/>' : '';
        return '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(b[0]) + '" y2="' + f1(b[1]) + '" ' + st + '/>' + extra; };
      var hexP = function (x, y, r) { var s = ''; for (var i = 0; i < 6; i++) { var a = (60 * i + 30) * Math.PI / 180; s += (i ? 'L' : 'M') + f1(x + Math.cos(a) * r) + ' ' + f1(y + Math.sin(a) * r); } return s + 'Z'; };
      var nodeG = function (id, shape, r, on, av, c, inner) {
        var p = pos(id), x = p[0], y = p[1], sel = id === PICK, lead = LD[id], rtx = RT[id] && !on;
        var fill = on ? c : '#0b1222', stroke = sel ? '#fff' : av ? '#ffd166' : on ? '#fff' : rtx ? '#fff' : c, so = on || av || sel || rtx ? 1 : .45, sw = sel ? .7 : on ? .45 : .4, cls = av && !sel ? ' class="av"' : '';
        var body = shape === 'hex' ? '<path d="' + hexP(x, y, r) + '"' : shape === 'dia' ? '<path d="M' + f1(x) + ' ' + f1(y - r) + 'L' + f1(x + r) + ' ' + f1(y) + 'L' + f1(x) + ' ' + f1(y + r) + 'L' + f1(x - r) + ' ' + f1(y) + 'Z"' : '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + r + '"';
        body += cls + ' fill="' + fill + '" stroke="' + stroke + '" stroke-opacity="' + so + '" stroke-width="' + sw + '"' + (on ? ' filter="url(#sktG)"' : '') + '/>';
        var ring = sel ? '<circle class="selr" cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + (r + 1.6).toFixed(2) + '" fill="none" stroke="#fff" stroke-width=".35" stroke-dasharray="1 .8"/>' : lead ? '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + (r + 1.1).toFixed(2) + '" fill="none" stroke="#ffd166" stroke-opacity=".8" stroke-width=".3" stroke-dasharray=".6 .6"/>' : '';
        return '<g class="nd" data-c="' + id + '">' + body + (inner ? inner(x, y, on) : '') + ring + '</g>'; };
      var glyph = function (d) { return function (x, y, on) { if (!ZOOM) return ''; var ty = TYP[d.j], col = on ? '#05080f' : TCOL[ty], pe = ' pointer-events="none"';
        if (d.key) return '<path d="M' + f1(x) + ' ' + f1(y - 1.6) + 'l.45 1.15 1.15.45-1.15.45-.45 1.15-.45-1.15-1.15-.45 1.15-.45z" fill="' + (on ? '#fff' : col) + '"' + pe + '/>';
        if (d.twig && ty === 'agi') return '<path d="M' + f1(x - .55) + ' ' + f1(y + .45) + 'Q' + f1(x) + ' ' + f1(y - .9) + ' ' + f1(x + .55) + ' ' + f1(y + .45) + '" stroke="' + col + '" stroke-width=".22" fill="none"' + pe + '/>';
        if (ty === 'atk') return '<path d="M' + f1(x - .6) + ' ' + f1(y + .45) + 'L' + f1(x) + ' ' + f1(y - .6) + 'L' + f1(x + .6) + ' ' + f1(y + .45) + 'Z" fill="' + col + '" opacity=".9"' + pe + '/>';
        if (ty === 'def') return '<path d="M' + f1(x - .55) + ' ' + f1(y - .5) + 'H' + f1(x + .55) + 'V' + f1(y + .05) + 'Q' + f1(x + .55) + ' ' + f1(y + .5) + ' ' + f1(x) + ' ' + f1(y + .7) + 'Q' + f1(x - .55) + ' ' + f1(y + .5) + ' ' + f1(x - .55) + ' ' + f1(y + .05) + 'Z" fill="' + col + '" opacity=".9"' + pe + '/>';
        if (ty === 'agi') return '<path d="M' + f1(x - .6) + ' ' + f1(y - .45) + 'L' + f1(x - .1) + ' ' + f1(y) + 'L' + f1(x - .6) + ' ' + f1(y + .45) + 'M' + f1(x) + ' ' + f1(y - .45) + 'L' + f1(x + .5) + ' ' + f1(y) + 'L' + f1(x) + ' ' + f1(y + .45) + '" stroke="' + col + '" stroke-width=".22" fill="none"' + pe + '/>';
        return '<path d="M' + f1(x) + ' ' + f1(y - .65) + 'L' + f1(x + .18) + ' ' + f1(y - .18) + 'L' + f1(x + .65) + ' ' + f1(y) + 'L' + f1(x + .18) + ' ' + f1(y + .18) + 'L' + f1(x) + ' ' + f1(y + .65) + 'L' + f1(x - .18) + ' ' + f1(y + .18) + 'L' + f1(x - .65) + ' ' + f1(y) + 'L' + f1(x - .18) + ' ' + f1(y - .18) + 'Z" fill="' + col + '"' + pe + '/>'; }; };
      var num = function (n) { return function (x, y, on) { return ZOOM ? '<text x="' + f1(x) + '" y="' + f1(y + .85) + '" text-anchor="middle" font-size="2.3" fill="' + (on ? '#05080f' : '#dfe7f5') + '">' + n + '</text>' : ''; }; };
      var labels = '';
      var pill = function (x, y, txt, c, anchor) { try { if (window.__ascI18n && window.__ascI18n.T) txt = window.__ascI18n.T(txt); } catch (e) { } /* v5.07: width from the text actually shown (translated; wide letters count double) */ var w = Math.max(8, String(txt).split('').reduce(function (a, ch) { return a + (/[\u1100-\u11ff\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(ch) ? 2.15 : /[\u0e00-\u0e7f\u0600-\u06ff]/.test(ch) ? 1.05 : 1.2); }, 0) + 3), x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2; if (ZOOM) { x0 = Math.max(-50 + 1, Math.min(50 - 1 - w, x0)); y = Math.max(-110 + 3, y); } return '<g pointer-events="none"><rect x="' + f1(x0) + '" y="' + f1(y - 2.3) + '" width="' + f1(w) + '" height="3.9" rx="1.9" fill="rgba(5,8,15,.86)" stroke="' + c + '" stroke-opacity=".55" stroke-width=".22"/><text x="' + f1(x0 + w / 2) + '" y="' + f1(y + .55) + '" text-anchor="middle" font-size="2.15" fill="' + c + '">' + esc(txt) + '</text></g>'; };
      ORDER.forEach(function (k) {
        var c = COL[k], lv = lvOf(k), ev = S.ev[k];
        NODES.forEach(function (d) { if (d.k === k) g += seg(d.par || CID(k, d.rank), d.id, has(d.id), TCOL[TYP[d.j]]); });
        for (var i = 1; i <= 5; i++) g += seg(CID(k, i - 1), CID(k, i), i <= lv, c);
        ['a', 'b'].forEach(function (x) { for (var q = 6; q <= 10; q++) g += seg(q === 6 ? CID(k, 5) : CID(k, q - 1, x), CID(k, q, x), ev === x && lv >= q, c); });
        NODES.forEach(function (d) { if (d.k !== k) return; g += nodeG(d.id, d.key ? 'hex' : 'c', d.key ? 3 : d.twig ? 1.15 : 1.45, has(d.id), canNode(d), TCOL[TYP[d.j]], glyph(d)); });
        var r0 = pos(CID(k, 0)); g += '<circle cx="' + f1(r0[0]) + '" cy="' + f1(r0[1]) + '" r="1.1" fill="' + c + '"/>';
        for (var n = 1; n <= 5; n++) { var cn = cell(CID(k, n)); g += nodeG(CID(k, n), n === 5 ? 'dia' : 'c', n === 5 ? 3.6 : 2.3, cn.on, cn.av, c, num(n)); }
        ['a', 'b'].forEach(function (x) { var mine = ev === x, other = ev && !mine;
          for (var q = 6; q <= 9; q++) { var cq = cell(CID(k, q, x)); g += (other ? '<g opacity=".35">' : '') + nodeG(CID(k, q, x), 'c', 1.9, cq.on, cq.av, c, num(q)) + (other ? '</g>' : ''); }
          var id10 = CID(k, 10, x), p = pos(id10), R2 = 6.2, aw = mine && lv >= 10, c10 = cell(id10), sel10 = PICK === id10;
          g += '<g class="nd" data-c="' + id10 + '" opacity="' + (other ? .35 : 1) + '"><circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + (R2 + 1) + '" fill="#0b1222" stroke="' + (sel10 ? '#fff' : c10.av ? '#ffd166' : c) + '" stroke-width="' + (aw ? 1.2 : .6) + '"' + (aw ? ' filter="url(#sktG)"' : '') + '/><image href="' + esc(icon(k)) + '" x="' + f1(p[0] - R2) + '" y="' + f1(p[1] - R2) + '" width="' + R2 * 2 + '" height="' + R2 * 2 + '" preserveAspectRatio="xMidYMid slice" clip-path="circle(' + R2 + 'px at ' + R2 + 'px ' + R2 + 'px)" opacity="' + (aw ? 1 : mine ? .8 : .5) + '"/>' +
            '<text x="' + f1(p[0]) + '" y="' + f1(p[1] + R2 * .35) + '" text-anchor="middle" font-size="' + (ZOOM ? 5 : 4) + '" fill="#fff" stroke="#05080f" stroke-width=".8" paint-order="stroke" opacity=".9">' + x.toUpperCase() + '</text>' + (sel10 ? '<circle class="selr" cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + (R2 + 2.4) + '" fill="none" stroke="#fff" stroke-width=".35" stroke-dasharray="1 .8"/>' : LD[id10] ? '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + (R2 + 1.9) + '" fill="none" stroke="#ffd166" stroke-width=".3" stroke-dasharray=".6 .6"/>' : '') + '</g>';
          if (ZOOM && k === SEL) labels += pill(p[0], p[1] - R2 - 3.6, tx(SK[k].ev[x].n), mine ? '#ffd166' : '#e8f0ff', 'middle');
        });
        if (ZOOM && k === SEL) [0, 1, 2, 3].forEach(function (j) { var kp = pos(k + j + 'm8'), cnt = brCnt(k, j), tc = TCOL[TYP[j]], t = tx(TNAME[TYP[j]]) + ' · ' + tx(KEYN[k][j]) + ' ' + cnt[0] + '/' + cnt[1], side = j % 2 ? 1 : -1;
          labels += j < 2 ? pill(kp[0], kp[1] - 5.8, t, tc, 'middle') : pill(kp[0] - side * 3, kp[1] - 5.6, t, tc, side > 0 ? 'start' : 'end'); });
        if (!ZOOM) { var mp = PT(ANG[k], 40), lp = PT(ANG[k], 26); g += '<text x="' + f1(mp[0]) + '" y="' + f1(mp[1] + 1.4) + '" text-anchor="middle" font-size="4" fill="#fff" stroke="#05080f" stroke-width=".8" paint-order="stroke">×' + mult(k).toFixed(2) + '</text><text x="' + f1(lp[0]) + '" y="' + f1(lp[1] + 1.4) + '" text-anchor="middle" font-size="3.6" fill="' + c + '" stroke="#05080f" stroke-width=".6" paint-order="stroke">' + (k === 'A' ? 'N' : k) + '</text>'; }
      });
      g += labels + '<circle r="10" fill="#0c1324" stroke="rgba(255,209,102,.7)" stroke-width=".9"/>' + (mech ? '<image href="' + esc(mech) + '" x="-9" y="-9" width="18" height="18" preserveAspectRatio="xMidYMid slice" clip-path="circle(9px at 9px 9px)"/>' : '');
      var vb = ZOOM ? '-50 -110 100 100' : '-108 -108 216 216';
      // ---- detail pane
      var k = SEL, Sk = SK[k], lv = lvOf(k), ev = S.ev[k], pane, can = false, act = '', btn = '';
      var fx = function (v) { return v.toFixed(2); };
      if (P) {
        var badge = P.on ? '<span class="bd on">' + L2('열림', 'Unlocked') + '</span>' : P.av ? '<span class="bd av">' + L2('열 수 있음', 'Can unlock') + '</span>' : '<span class="bd lk">' + L2('잠김', 'Locked') + '</span>';
        var head = '<div class="ph" style="--c:' + COL[k] + '"><div class="em"><img src="' + esc(icon(k)) + '" alt="" style="' + (k === 'A' ? 'object-position:50% 0;transform:scale(1.9);transform-origin:50% 8%' : '') + '"></div><div style="min-width:0"><small>' + esc(P.tag) + '</small><b>' + esc(P.name) + badge + '</b><em>' + (P.kind === 'fork' || P.kind === 'trunk' || P.kind === 'gate' ? skName(k) + ' · Lv ' + lv + ' / 10' : L2('필요 진화 포인트 ', 'Cost ') + P.cost) + '</em></div></div>';
        var pv = P.pv, dm = Math.abs(pv.m1 - pv.m0) > .0005, dc = (k === 'Q' || k === 'E' || k === 'A') && Math.abs(pv.c1 - pv.c0) > .0005;
        var pvH = P.on ? '<div class="pv">' + L2('이미 적용 중', 'Already active') + ' · ' + L2('피해', 'Damage') + ' <b>×' + fx(pv.m0) + '</b>' + (k === 'Q' || k === 'E' || k === 'A' ? ' ' + L2('재사용', 'Cooldown') + ' <b>×' + fx(pv.c0) + '</b>' : '') + '</div>' :
          (dm || dc ? '<div class="pv">' + (P.need.cells > 1 ? L2('여기까지 열면', 'Up to here') : L2('열면', 'If opened')) + (dm ? ' · ' + L2('피해', 'Damage') + ' <b>×' + fx(pv.m0) + ' → <em>×' + fx(pv.m1) + '</em></b>' : '') + (dc ? ' · ' + L2('재사용', 'Cooldown') + ' <b>×' + fx(pv.c0) + ' → <em>×' + fx(pv.c1) + '</em></b>' : '') + '</div>' : '');
        var row = function (id, gcls) { var q = cell(id); return '<button data-go="' + id + '"' + (gcls ? ' class="g"' : '') + '><i></i><span>' + esc(q.name) + '</span><em>' + esc(nodeTxt(NID[id] || { eff: {} }) || (q.kind === 'fork' && q.n === 6 ? tx(SK[q.k].ev[q.x].n) : perTxt(q.k).split('·')[0])) + '</em></button>'; };
        var rows = '';
        if (P.kind === 'gate' || (P.kind === 'fork' && P.act === 'choose')) {
          rows = '<div class="nh">' + L2('여기서 두 진화 중 하나를 고릅니다', 'Pick one of two evolutions here') + '</div><div class="evo" style="--c:' + COL[k] + '">' + ['a', 'b'].map(function (x) { var E = Sk.ev[x], st = ev === x ? 'on' : ev ? 'off' : lv >= 5 ? 'pick' : ''; return '<button class="' + st + '" data-e="' + x + '" ' + (lv >= 5 && !ev ? '' : 'disabled') + '><b>' + x.toUpperCase() + ' · ' + esc(tx(E.n)) + '</b>' + esc(tx(E.d)) + '</button>'; }).join('') + '</div>';
        } else {
          var nx = P.next.filter(function (q) { return !(P.goal && P.goal.id === q); }).slice(0, 3);
          if (nx.length || P.goal || P.opens.length) rows = '<div class="nh">' + L2('이어지는 길', 'Leads to') + '</div>' + nx.map(function (q) { return row(q); }).join('') +
            (P.opens.length ? '<button data-go="' + P.next[P.next.length - 1] + '"><i></i><span>' + L2('갈래 열림 · ', 'Opens · ') + P.opens.map(function (j) { return esc(tx(BR[k][j])); }).join(', ') + '</span><em></em></button>' : '') +
            (P.goal ? '<button class="g"' + (P.goal.id ? ' data-go="' + P.goal.id + '"' : '') + '><i></i><span>' + L2('도착 · ', 'Goal · ') + esc(P.goal.name) + ' · ' + esc(P.goal.eff) + '</span><em>' + P.goal.n + L2('칸 · ', ' cells · ') + P.goal.pts + 'P</em></button>' : '');
          else if (P.kind === 'key') rows = '<div class="nh">' + L2('이 갈래의 마지막 칸입니다', 'This is the last cell of the branch') + '</div>';
        }
        var needH = !P.on && P.need.cells > 1 && !P.why.match(/다른 진화|Another/) ? '<div class="pv">' + L2('여기까지 남은 칸 ', 'Cells to here ') + '<b>' + P.need.cells + '</b> · ' + L2('진화 포인트 ', 'points ') + '<b>' + P.need.pts + '</b></div>' : '';
        var brH = ''; if (P.typ) { var dN = NID[P.id], inC = {}; (P.chain || []).forEach(function (q) { inC[q] = 1; }); var t0 = effTxt(k, brTot(k, dN.j, function (q) { return has(q); })), t1 = effTxt(k, brTot(k, dN.j, function (q) { return has(q) || inC[q]; }));
          brH = '<div class="pv" style="display:block"><b style="color:' + TCOL[P.typ] + '">' + esc(tx(TNAME[P.typ])) + '</b> · ' + esc(P.bdesc) + '</div>' + (t1 && t1 !== t0 ? '<div class="pv" style="display:block">' + L2('이 갈래 합계 ', 'Branch total ') + '<b>' + esc(t0 || L2('없음', 'none')) + '</b> → <b><em>' + esc(t1) + '</em></b></div>' : t0 ? '<div class="pv" style="display:block">' + L2('이 갈래 합계 ', 'Branch total ') + '<b>' + esc(t0) + '</b></div>' : ''); pvH = ''; }
        pane = head + '<div class="cx"' + (P.typ ? ' style="--c:' + TCOL[P.typ] + '"' : '') + '><small>' + L2('이 칸의 효과', 'This cell') + '</small><b>' + esc(P.eff) + '</b></div>' + brH + pvH + needH + '<div class="nx" style="--c:' + COL[k] + '">' + rows + '</div>' + (P.why ? '<div class="why">' + P.why + '</div>' : '');
        act = P.act || ''; can = !!P.av || P.act === 'choose';
        btn = P.on ? L2('열림', 'Unlocked') : P.act === 'choose' ? L2('이 진화 고르기 · ', 'Choose · ') + tx(Sk.ev[P.x].n) : P.act === 'node' ? L2('열기 · 진화 포인트 ', 'Unlock · points ') + P.cost : P.act === 'rank' ? (lv === 5 && !ev ? L2('먼저 진화를 고르세요', 'Choose an evolution first') : free() < costOf(lv) ? L2('진화 포인트 부족 · ', 'Not enough points · ') + costOf(lv) : L2('강화 · 진화 포인트 ', 'Upgrade · points ') + costOf(lv)) : L2('아직 열 수 없음', 'Not available yet');
      } else {
        var unlocked = NODES.filter(function (x) { return x.k === k && has(x.id); }).length, all = NODES.filter(function (x) { return x.k === k; }).length;
        var head2 = '<div class="ph" style="--c:' + COL[k] + '"><div class="em"><img src="' + esc(icon(k)) + '" alt="" style="' + (k === 'A' ? 'object-position:50% 0;transform:scale(1.9);transform-origin:50% 8%' : '') + '"></div><div style="min-width:0"><small>' + (k === 'A' ? 'ANDROID · N' : 'KEY · ' + k) + '</small><b>' + esc(skName(k)) + '</b><em>Lv ' + lv + ' / 10' + (lv >= 10 ? ' · ' + L2('각성', 'AWAKENED') : '') + '</em></div></div>';
        var stats = '<div class="st"><div><b>×' + mult(k).toFixed(2) + '</b><span>' + L2('피해', 'Damage') + '</span></div><div><b>×' + cdm(k).toFixed(2) + '</b><span>' + L2('재사용', 'Cooldown') + '</span></div><div><b>' + unlocked + '/' + all + '</b><span>' + L2('칸', 'Cells') + '</span></div></div>';
        var brs = '<div class="br"><div class="bh">' + L2('갈래별 향상', 'Gains by branch') + '</div><div class="bt"><b>' + L2('몸통', 'Trunk') + '</b><span>' + lv + '/10</span><em>' + L2('피해 +', 'DMG +') + pc((k === 'R' || k === 'T' || k === 'A' ? .08 : .07) * lv) + '%</em></div>' +
          [0, 1, 2, 3].map(function (j) { var cn = brCnt(k, j), tt = effTxt(k, brTot(k, j, function (q) { return has(q); })).split(' · ').filter(function (s) { return !/^특이점|^Singularity/.test(s); }).slice(0, 2).join(' · '); return '<div class="bt"><b style="color:' + TCOL[TYP[j]] + '">' + esc(tx(TNAME[TYP[j]])) + '</b><span>' + cn[0] + '/' + cn[1] + '</span><em>' + esc(tt || '-') + '</em></div>'; }).join('') + '</div>';
        pane = head2 + stats + brs + '<div class="why" style="color:#9fb0cc">' + L2('칸을 누르면 그 칸의 효과와 이어지는 진화가 보입니다.', 'Tap a cell to see its effect and where it leads.') + '</div>';
        act = 'next'; can = true; btn = L2('다음 칸 보기', 'Show next cell');
      }
      pane += '<div class="sp2"><button class="up2" data-act="' + act + '" ' + (can || act === 'next' ? '' : 'disabled') + '>' + btn + '</button></div>';
      var lgS = function (sh) { return '<svg viewBox="-6 -6 12 12">' + sh + '</svg>'; };
      var legend = '<div class="lg"><span>' + lgS('<circle r="4" fill="' + COL[k] + '" stroke="#fff" stroke-width="1"/>') + L2('열림', 'Unlocked') + '</span><span>' + lgS('<circle r="4" fill="#0b1222" stroke="#ffd166" stroke-width="1.4"/>') + L2('열 수 있음', 'Can unlock') + '</span><span>' + lgS('<circle r="4" fill="#0b1222" stroke="' + COL[k] + '" stroke-opacity=".5" stroke-width="1"/>') + L2('잠김', 'Locked') + '</span><span>' + lgS('<path d="' + 'M0 -5L4.3 -2.5L4.3 2.5L0 5L-4.3 2.5L-4.3 -2.5Z" fill="#0b1222" stroke="' + COL[k] + '" stroke-width="1"/>') + L2('특이점', 'Singularity') + '</span>' + TYP.map(function (t) { return '<span>' + lgS('<circle r="4" fill="' + TCOL[t] + '"/>') + esc(tx(TNAME[t])) + '</span>'; }).join('') + '<span>' + lgS('<path d="M-5 0H5" stroke="#fff" stroke-width="1.4" stroke-dasharray="2 1.5"/>') + L2('고른 칸까지 길', 'Route') + '</span><span>' + lgS('<circle r="4" fill="none" stroke="#ffd166" stroke-width="1" stroke-dasharray="1.5 1.2"/>') + L2('이어지는 칸', 'Leads to') + '</span></div>';
      o.innerHTML = '<div class="hd"><div><small>SKILL CONSTELLATION</small><b>' + L2('전투 기술 진화', 'Skill Evolution') + '</b></div><span class="sp">' + L2('진화 포인트 ', 'Points ') + free() + ' / ' + total() + '</span><button class="rs" id="sktRs">' + L2('초기화 (무료)', 'Reset (free)') + '</button><span class="hint">' + L2('칸을 누르면 효과와 이어지는 진화가 보입니다', 'Tap a cell to see where it leads') + '</span><span class="msg" id="sktMsg"></span>' +
        '<button class="hb' + (DIRTY ? ' dirty' : SAVED ? ' ok' : '') + '" id="sktSave">' + (DIRTY ? L2('저장하기', 'Save') : SAVED ? '✓ ' + L2('저장됨', 'Saved') : L2('저장', 'Save')) + '</button>' +
        '<button class="hb ic" id="sktBack" title="' + L2('이전 화면', 'Back') + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' +
        '<button class="hb ic" id="sktHome" title="' + L2('메인 화면', 'Home') + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg></button><button class="x" id="sktX">✕</button></div>' +
        '<div class="tree" style="--c:' + COL[k] + '"><div class="zb"><button data-z="1"' + (ZOOM ? ' class="on"' : '') + '>' + L2('확대', 'Zoom') + '</button><button data-z="0"' + (ZOOM ? '' : ' class="on"') + '>' + L2('전체', 'All') + '</button></div>' +
        (ZOOM ? '<div class="zs">' + ORDER.map(function (q) { return '<button data-s="' + q + '"' + (q === SEL ? ' class="on"' : '') + ' style="' + (q === SEL ? 'color:' + COL[q] + ';border-color:' + COL[q] : '') + '">' + (q === 'A' ? 'N' : q) + '</button>'; }).join('') + '</div>' : '') + '<svg viewBox="' + vb + '">' + g + '</svg>' + legend + '<div class="tip"></div></div><div class="pane" style="--c:' + COL[k] + '">' + pane + '</div>';
      o.querySelector('#sktX').onclick = close; o.querySelector('#sktBack').onclick = close; o.querySelector('#sktHome').onclick = goHome; o.querySelector('#sktSave').onclick = function () { doSave(false); };
      o.querySelector('#sktRs').onclick = function () { var s = ST(); s.lv = {}; s.ev = {}; s.n = {}; PICK = null; save(); DIRTY = 1; draw(); };
      [].forEach.call(o.querySelectorAll('.zb button[data-z]'), function (b) { b.onclick = function () { ZOOM = b.getAttribute('data-z') === '1'; draw(); }; });
      [].forEach.call(o.querySelectorAll('.zs button[data-s]'), function (b) { b.onclick = function () { SEL = b.getAttribute('data-s'); PICK = null; draw(); }; });
      var tip = o.querySelector('.tip'), tree = o.querySelector('.tree');
      [].forEach.call(o.querySelectorAll('.tree .nd'), function (el) {
        el.addEventListener('click', function () { PICK = el.getAttribute('data-c'); SEL = (NID[PICK] || { k: PICK.split(':')[1] }).k; if (!ZOOM) ZOOM = true; draw(); });
        el.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; var q = cell(el.getAttribute('data-c')), br = el.getBoundingClientRect(), tr = tree.getBoundingClientRect();
          tip.style.setProperty('--c', COL[q.k]); tip.innerHTML = '<i>' + esc(q.tag) + '</i><b>' + esc(q.name) + '</b>' + esc(q.eff) + (q.goal ? '<br><i>' + L2('도착 · ', 'Goal · ') + esc(q.goal.name) + '</i>' : '');
          tip.style.display = 'block'; var tw = tip.offsetWidth, th2 = tip.offsetHeight, lx = br.left - tr.left + br.width / 2 - tw / 2, ty = br.top - tr.top - th2 - 8; if (ty < 0) ty = br.bottom - tr.top + 8;
          tip.style.left = Math.max(0, Math.min(tr.width - tw, lx)) + 'px'; tip.style.top = ty + 'px'; });
        el.addEventListener('pointerleave', function () { tip.style.display = 'none'; });
      });
      [].forEach.call(o.querySelectorAll('.nx [data-go]'), function (b) { b.onclick = function () { PICK = b.getAttribute('data-go'); draw(); }; });
      o.querySelector('.up2').onclick = function () {
        var a = this.getAttribute('data-act');
        if (a === 'next') { var lvn = lvOf(SEL), evn = ST().ev[SEL]; PICK = lvn < 5 ? CID(SEL, lvn + 1) : lvn === 5 && !evn ? CID(SEL, 5) : lvn < 10 ? CID(SEL, lvn + 1, evn) : CID(SEL, 10, evn); ZOOM = true; draw(); return; }
        if (a === 'node') { var dd = NID[PICK]; if (!dd || !canNode(dd)) return; NS()[dd.id] = 1; save(); DIRTY = 1; var nx2 = kids(dd.id).filter(function (q) { return !q.twig; })[0]; if (nx2) PICK = nx2.id; draw(); return; }
        if (a === 'choose') { var cc = cell(PICK); if (lvOf(SEL) < 5 || ST().ev[SEL]) return; ST().ev[SEL] = cc.x; save(); DIRTY = 1; draw(); return; }
        if (a === 'rank') { var lv0 = lvOf(SEL); if (lv0 >= 10 || free() < costOf(lv0) || (lv0 === 5 && !ST().ev[SEL])) return; ST().lv[SEL] = lv0 + 1; save(); DIRTY = 1; var ev0 = ST().ev[SEL]; if (lv0 + 1 < 10) PICK = lv0 + 1 < 5 ? CID(SEL, lv0 + 2) : lv0 + 1 === 5 ? CID(SEL, 5) : CID(SEL, lv0 + 2, ev0); draw(); }
      };
      [].forEach.call(o.querySelectorAll('.evo button'), function (b) { b.onclick = function () { if (lvOf(SEL) < 5 || ST().ev[SEL]) return; ST().ev[SEL] = b.getAttribute('data-e'); PICK = CID(SEL, 6, b.getAttribute('data-e')); save(); DIRTY = 1; draw(); }; });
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
