/* ACT-A 4막 '안개의 나라'(91~120장) — 새 전투 데이터. 표지 ACT-A
   안개의 나라 규칙: clock 시계탑 종(C 칸, 15초마다 종 — 1.5초 동안 기술 x2·탑 한 번에 쏨·태엽 적 멈춤) ·
   front 태엽 기사(앞에서 오는 탑 공격에 강함 → 옆·뒤 탑) · trap 가스관 함정(T 칸을 누르면 1초 뒤 불기둥, 20초 재충전) ·
   flask 역병 의사(탑에 약병 → 8초 멈춤, 우물 둘레 면역, 누르면 씻김) · golem 약병 골렘(죽은 자리 웅덩이, 적 빨라짐) ·
   wolf 늑대 인간(반피에서 빨라짐) · strings 인형 실(장수 묶기) · morgan 모르간(우두머리 밤에 탑에 약병).
   그림은 옛 그림 재사용(nb_goblin·nb_stone·zplague·nb_wolf·nb_warlock·nb_orc·xlooter·boss_morgan·boss_noegong·nb_lich·nb_verdant). */
(function () {
'use strict';
const W = window, SGACT = W.SGACT = W.SGACT || {}; SGACT.rules = SGACT.rules || {};
const RU = SGACT.rules, api = () => SGACT.api, SG = () => W.SGD;
const T12 = (...a) => a;
const dist = (a, b, x, y) => Math.hypot(a - x, b - y);
const BOT = () => !!W.__sgBot, SMART = () => !!(W.__sgBot && !W.__sgBot.dumb);
const dbg = k => { const D0 = W.__a2dbg; if (D0) D0[k] = (D0[k] || 0) + 1; };
const chData = G => { const K = G.ch, act = K <= 30 ? 1 : K <= 60 ? 2 : Math.floor((K - 1) / 30) + 1, n = act === 2 ? K - 30 : K - 30 * (act - 1), A = SGACT.acts && SGACT.acts[act]; return (A && A.chapters && A.chapters[n]) || {}; };
function twXY(i) { const a = api(); return { x: a.cx(i % a.COLS()), y: a.cy((i / a.COLS()) | 0) }; }
function speedK(e, key, k) { const o = e['__' + key] || 1; if (o === k) return; e.sp = e.sp / o * k; e['__' + key] = k; }
const isBoss = e => e.k === 'boss' || e.k === 'boss2' || e.k === 'boss3';

function glyphs() { const S = SG(); if (!S || !S.GLYPH) return false;
  if (!S.GLYPH.C) S.GLYPH.C = (M, c, r) => { (M.rocks = M.rocks || []).push([c, r]); (M.clocks = M.clocks || []).push([c, r]); };
  if (!S.GLYPH.T) S.GLYPH.T = (M, c, r) => { (M.ford = M.ford || []).push([c, r]); (M.traps = M.traps || []).push([c, r]); };
  return true; }

RU.a4_fogland = { draw(ctx, G, day) { const a = api(); ctx.save(); ctx.fillStyle = day ? 'rgba(150,180,165,.07)' : 'rgba(60,90,80,.12)'; ctx.fillRect(0, a.GY(), a.W(), a.ROWS() * a.CS()); ctx.restore(); } };

/* ---------- 시계탑 종 ---------- */
RU.a4_clock = {
  init(G, M) { G.clocks = (M && M.clocks) || []; G.clkT = 15; G.bell = 0; },
  nightStart(G) { G.clkT = 12; G.bell = 0; },
  tick(G, dt) { if (G.phase !== 'night' || !G.clocks.length) { if (G.bell > 0) bellEnd(G); return; } const a = api();
    if (G.bell > 0) { G.bell -= dt; if (G.bell <= 0) bellEnd(G); return; }
    G.clkT -= dt; if (G.clkT <= 0) { G.clkT = 15; G.bell = 1.5; dbg('bell'); for (const s of (G.skl || [])) { if (!s.__ck) { s.k *= 2; s.__ck = 1; } } for (const i in G.tw) G.tw[i].cd = 0;
      for (const e of G.en) if (!e.dead && e.k === 'clockknight') e.stun = Math.max(e.stun || 0, .8);
      if (chData(G).clockZap) { const ks = Object.keys(G.tw); if (ks.length) { const t = G.tw[ks[(Math.random() * ks.length) | 0]]; t.offT = G.t + 2.5; } }
      a.snd('boss'); for (const [c, r] of G.clocks) a.fx({ k: 'ring', x: a.cx(c), y: a.cy(r) - 40, t: 0, life: .9, col: '255,230,150', R: 160 }); if (!G.bellHint && !BOT()) { G.bellHint = 1; a.hint(a.T('a4_h_bell'), 3); } } },
  draw(ctx, G, day) { if (!G.clocks || !G.clocks.length) return; const a = api(), CS = a.CS();
    for (const [c, r] of G.clocks) { const x = a.cx(c), y = a.cy(r) - CS * .3; ctx.save(); ctx.fillStyle = 'rgba(40,40,50,.85)'; ctx.beginPath(); ctx.arc(x, y, CS * .36, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = G.bell > 0 ? '#ffe28a' : '#d8d0b8'; ctx.lineWidth = 3; ctx.stroke();
      const f = day ? 0 : 1 - G.clkT / 15, ang = -Math.PI / 2 + f * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * CS * .3, y + Math.sin(ang) * CS * .3); ctx.stroke(); ctx.restore();
      if (!day && G.clkT < 3 && G.bell <= 0) a.txt(a.T('a4_tick'), x, y - CS * .55, '#ffe28a', 15); if (G.bell > 0) a.txt('x2', x, y - CS * .6, '#ffe28a', 22); } }
};
function bellEnd(G) { G.bell = 0; for (const s of (G.skl || [])) if (s.__ck) { s.k /= 2; s.__ck = 0; } }

/* ---------- 태엽 기사(정면 방패) ---------- */
RU.a4_front = {
  enemyTick(G, e) { if (e.k !== 'clockknight' || e.dead) return; if (e.fx0 != null) { const vx = e.x - e.fx0, vy = e.y - e.fy0, L = Math.hypot(vx, vy); if (L > .3) { e.dx = vx / L; e.dy = vy / L; } } e.fx0 = e.x; e.fy0 = e.y; if (e.dx == null) { e.dx = 0; e.dy = 1; }
    e.shield = 1; },
  towerHit(G, t, e) { if (!e || e.k !== 'clockknight' || e.dx == null) return 1; let p = null; for (const i in G.tw) if (G.tw[i] === t) { p = twXY(+i); break; } if (!p) return 1; const d0 = Math.max(1, dist(p.x, p.y, e.x, e.y)), dot = ((p.x - e.x) * e.dx + (p.y - e.y) * e.dy) / d0; e.lastFront = dot > .5 ? G.t : e.lastFront; return dot > .5 ? .2 : 1.15; },
  draw(ctx, G, day) { if (day) return; ctx.save(); ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 4; for (const e of G.en) if (!e.dead && e.k === 'clockknight' && e.dx != null) { const a0 = Math.atan2(e.dy, e.dx); ctx.globalAlpha = (e.lastFront && G.t - e.lastFront < .4) ? .95 : .35; ctx.beginPath(); ctx.arc(e.x, e.y - 30, 26, a0 - .7, a0 + .7); ctx.stroke(); } ctx.restore(); }
};

/* ---------- 가스관 함정 ---------- */
function boom(G, tp) { const a = api(), x = a.cx(tp.c), y = a.cy(tp.r), dmg = 240 * (1 + .18 * G.night); let n = 0; for (const e of G.en) if (!e.dead && !e.ship && dist(e.x, e.y, x, y) < 80) { a.hurt(e, isBoss(e) ? dmg * .5 : dmg); n++; } a.fx({ k: 'ring', x, y: y - 20, t: 0, life: .7, col: '255,140,40', R: 85 }); a.snd('boss'); tp.cd = 20; tp.arm = 0; dbg('trap'); }
RU.a4_trap = {
  init(G, M) { G.traps = ((M && M.traps) || []).map(([c, r]) => ({ c, r, cd: 0, arm: 0 })); },
  nightStart(G) { for (const t of G.traps) { t.cd = 0; t.arm = 0; } if (G.traps.length && !G.trapHint && !BOT()) { G.trapHint = 1; api().hint(api().T('a4_h_trap'), 3.5); } },
  tick(G, dt) { if (G.phase !== 'night') return; const a = api();
    for (const t of G.traps) { if (t.cd > 0) t.cd -= dt; if (t.arm > 0) { t.arm -= dt; if (t.arm <= 0) boom(G, t); continue; } if (t.cd > 0) continue;
      const x = a.cx(t.c), y = a.cy(t.r); const fireNear = Object.keys(G.tw).some(i => G.tw[i].k === 'fire' && dist(twXY(+i).x, twXY(+i).y, x, y) < 70);
      const near = G.en.filter(e => !e.dead && dist(e.x, e.y, x, y) < 75).length;
      if (fireNear && G.en.some(e => !e.dead && e.c === t.c && e.r === t.r)) { boom(G, t); continue; }
      if (SMART() && near >= 4 && Math.random() < dt * .35) t.arm = 1; } },
  tap(G, x, y) { if (G.phase !== 'night') return false; const a = api(); for (const t of G.traps) if (dist(a.cx(t.c), a.cy(t.r), x, y) < 34) { if (t.cd <= 0 && !(t.arm > 0)) { t.arm = 1; a.snd('hit'); } return true; } return false; },
  draw(ctx, G, day) { const a = api(), CS = a.CS(); for (const t of G.traps) { const x = a.cx(t.c), y = a.cy(t.r); ctx.save(); ctx.fillStyle = '#3b3a38'; ctx.fillRect(x - CS * .32, y - CS * .32, CS * .64, CS * .64); ctx.strokeStyle = t.arm > 0 ? '#ff7a2a' : t.cd > 0 ? '#777' : '#ffb04a'; ctx.lineWidth = 3; ctx.strokeRect(x - CS * .32, y - CS * .32, CS * .64, CS * .64);
      if (t.cd > 0) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x - CS * .32, y - CS * .32, CS * .64, CS * .64 * Math.min(1, t.cd / 20)); } else if (!day) { ctx.globalAlpha = .5 + .4 * Math.sin(G.t * 6); ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); } }
};

/* ---------- 역병 의사(약병) ---------- */
function flaskTower(G, x, y, R, dur) { const a = api(); let best = null, bd = R; for (const i in G.tw) { const p = twXY(+i), d0 = dist(p.x, p.y, x, y); if (d0 < bd && !(G.tw[i].flaskT > G.t)) { bd = d0; best = +i; } } if (best == null) return false; const p = twXY(best);
  const wellNear = Object.keys(G.tw).some(i => G.tw[i].k === 'well' && dist(twXY(+i).x, twXY(+i).y, p.x, p.y) < 150); a.fx({ k: 'ring', x: p.x, y: p.y - 30, t: 0, life: .5, col: wellNear ? '160,220,255' : '120,255,120', R: 34 }); if (wellNear) { dbg('flaskBlocked'); return true; }
  const t = G.tw[best]; t.flaskT = G.t + dur; t.offT = Math.max(t.offT || 0, G.t + dur); dbg('flask'); if (!G.flaskHint && !BOT()) { G.flaskHint = 1; a.hint(a.T('a4_h_flask'), 4); } return true; }
RU.a4_flask = {
  enemyTick(G, e, dt) { if (e.k !== 'plaguedoc' || e.dead) return; e.flT = (e.flT == null ? 3 : e.flT) - dt; if (e.flT > 0) return; e.flT = 6; flaskTower(G, e.x, e.y, 210, 8); },
  tick(G, dt) { if (!SMART()) return; for (const i in G.tw) { const t = G.tw[i]; if (t.flaskT > G.t && t.flaskT - G.t < 5 && Math.random() < dt * .3) { t.flaskT = 0; t.offT = 0; } } },
  towerRange(G, t) { return t.offT > G.t ? 0 : 1; },
  tap(G, x, y) { for (const i in G.tw) { const t = G.tw[i]; if (!(t.flaskT > G.t)) continue; const p = twXY(+i); if (dist(p.x, p.y - 20, x, y) < 36) { t.flaskT = 0; t.offT = 0; api().fx({ k: 'ring', x: p.x, y: p.y - 30, t: 0, life: .4, col: '200,240,255', R: 30 }); api().snd('hit'); return true; } } return false; },
  draw(ctx, G) { const a = api(); for (const i in G.tw) { const t = G.tw[i]; if (!(t.offT > G.t)) continue; const p = twXY(+i); ctx.save(); ctx.globalAlpha = .55; ctx.fillStyle = t.flaskT > G.t ? '#6fd04a' : '#9fe8ff'; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(p.x + Math.sin(G.t * 2 + j) * 12, p.y - 40 - j * 8, 9 - j, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); } }
};

/* ---------- 약병 골렘 웅덩이 · 늑대 인간 · 인형 실 · 모르간 ---------- */
RU.a4_golem = {
  init(G) { G.pud = []; }, nightStart(G) { G.pud = []; },
  onKill(G, e) { if (e.k === 'golem') { G.pud.push({ x: e.x, y: e.y, t: 9 }); dbg('puddle'); } },
  tick(G, dt) { for (const p of G.pud) p.t -= dt; G.pud = G.pud.filter(p => p.t > 0); },
  enemyTick(G, e) { if (e.dead) return; const d = SG().EN[e.k] || {}; if (d.fly) return; speedK(e, 'pud', G.pud.some(p => dist(p.x, p.y, e.x, e.y) < 70) ? 1.35 : 1); },
  draw(ctx, G) { ctx.save(); for (const p of G.pud) { ctx.globalAlpha = .3 * Math.min(1, p.t / 2); ctx.fillStyle = '#5be07a'; ctx.beginPath(); ctx.ellipse ? ctx.ellipse(p.x, p.y, 70, 38, 0, 0, Math.PI * 2) : ctx.arc(p.x, p.y, 60, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
};
RU.a4_glass = { nightStart(G) { const g = api().grid(); if (!G.whp) return; for (let i = 0; i < g.length; i++) if (g[i] === 1 && G.whp[i] > 0 && !G.__gl) G.whp[i] *= .5; G.__gl = 1; } };
RU.a4_wolf = { enemyTick(G, e) { if (e.k !== 'werewolf' || e.dead || e.raged || e.hp > e.max * .5) return; e.raged = 1; speedK(e, 'rage', 1.6); api().fx({ k: 'ring', x: e.x, y: e.y - 30, t: 0, life: .4, col: '255,80,60', R: 30 }); if (!G.wolfHint && !BOT()) { G.wolfHint = 1; api().hint(api().T('a4_h_wolf'), 3); } } };
RU.a4_strings = {
  tick(G, dt) { if (G.phase !== 'night') return; const b = G.en.find(e => !e.dead && isBoss(e)); G.strT = (G.strT == null ? 10 : G.strT) - dt * (b ? 1.5 : 1); if (G.strT > 0) return; G.strT = 12;
    const hs = G.heroes.filter(h => h.dead <= 0 && h.cell != null && !(h.stun > 0)); if (!hs.length) return; const h = hs[(Math.random() * hs.length) | 0];
    const sup = G.heroes.some(o => o !== h && o.role === 'support' && o.dead <= 0 && dist(o.x, o.y, h.x, h.y) < 130); if (sup) { api().fx({ k: 'ring', x: h.x, y: h.y - 30, t: 0, life: .4, col: '180,255,200', R: 34 }); return; } h.stun = Math.max(h.stun || 0, 3.5); h.strung = 3.5; dbg('strung'); },
  heroTick(G, h, dt) { if (h.strung > 0) h.strung -= dt; },
  draw(ctx, G, day) { if (day) return; ctx.save(); ctx.strokeStyle = 'rgba(240,240,255,.7)'; ctx.lineWidth = 1; for (const h of G.heroes) if (h.strung > 0 && h.stun > 0) { for (const dx of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(h.x + dx, h.y - 60); ctx.lineTo(h.x + dx * 2, api().GY()); ctx.stroke(); } } ctx.restore(); }
};
RU.a4_morgan = { tick(G, dt) { if (G.phase !== 'night') return; const b = G.en.find(e => !e.dead && isBoss(e)); if (!b) return; G.mgT = (G.mgT == null ? 6 : G.mgT) - dt; if (G.mgT > 0) return; G.mgT = 12; flaskTower(G, b.x, b.y, 400, 6); } };

/* ---------- 적·우두머리 ---------- */
const ENEMIES = {
  goblin: { hp: 30, sp: 82, sd: 2, g: 1, r: 10, spr: 'nb_goblin', sc: .75, n: 'en_goblin' },
  clockknight: { hp: 260, sp: 40, sd: 9, g: 6, r: 15, spr: 'nb_stone', tint: '230,160,80', sc: .85, n: 'en_clockknight' },
  plaguedoc: { hp: 150, sp: 38, sd: 7, g: 5, r: 14, spr: 'zplague', tint: '60,60,70', n: 'en_plaguedoc' },
  werewolf: { hp: 240, sp: 62, sd: 10, g: 6, r: 16, spr: 'nb_wolf', tint: '170,170,170', sc: 1.2, n: 'en_werewolf' },
  witch: { hp: 200, sp: 36, sd: 9, g: 6, r: 14, spr: 'nb_warlock', tint: '120,255,120', heal: 1, n: 'en_witch' },
  golem: { hp: 700, sp: 28, sd: 14, g: 10, r: 20, spr: 'nb_orc', tint: '120,230,120', siege: 1, elite: 1, n: 'en_golem' },
  clown: { hp: 130, sp: 70, sd: 6, g: 4, r: 13, spr: 'xlooter', tint: '255,120,210', jump: 1, n: 'en_clown' }
};
const BOSSES = { morgan: { sp: 24, h: 175, summon: ['clockknight', 2, 9], cut: 6, two: 1, spr: 'boss_morgan', n: 'en_b_morgan' }, noegong: { sp: 24, h: 170, howl: 10, smash: 5, spr: 'boss_noegong', n: 'en_b_noegong' }, clockgiant: { sp: 22, h: 160, smash: 4, spr: 'nb_stone', tint: '230,160,80', n: 'en_b_clockgiant' }, bookworm: { sp: 24, h: 150, summon: ['goblin', 4, 7], spr: 'nb_lich', n: 'en_b_bookworm' }, poisonqueen: { sp: 20, h: 150, summon: ['witch', 1, 10], spr: 'nb_verdant', n: 'en_b_poisonqueen' }, steamgiant: { sp: 20, h: 170, smash: 3, eat: 1, spr: 'nb_orc', tint: '170,170,170', n: 'en_b_steamgiant' }, goblinking: { sp: 28, h: 130, summon: ['goblin', 4, 8], smash: 5, spr: 'nb_goblin', n: 'en_b_goblinking' }, wolfking: { sp: 34, h: 150, howl: 9, summon: ['werewolf', 1, 10], spr: 'nb_cwolf', tint: '170,170,170', n: 'en_b_wolfking' } };

/* ---------- 밤 표 ---------- */
const UPG = { spear: 'iron_spear', zsword: 'red_sword', archer: 'black_archer', harcher: 'black_archer', zdog: 'blood_dog', zmonk: 'skull_monk', rider: 'plague_rider', yangban: 'ghost_yangban', zsamurai: 'shadow_samurai', zox: 'war_ox', zbear: 'giant_bear' };
const up = k => UPG[k] || k;
function gen(s, E, nN, gk) { const N = [], b0 = s.b, ent = i => i % E; let gi = 0; gk = gk || 1; /* gk = 물결 간격 곱(작을수록 빨리 나옴, 판 길이 줄이기) */ const g = (k, n, gap) => [ent(gi++), k, n, +(gap * gk).toFixed(2)];
  for (let n = 1; n <= nN; n++) { const L = [], f = (1 + (n - 1) * .22) * 1.6, gb = (i, c, gap) => { const k = b0[i % b0.length]; return n >= 3 + i && UPG[k] ? g(up(k), Math.max(1, Math.round(c * .4)), gap * 1.6) : g(k, c, gap); };
    L.push(gb(0, Math.round(12 * f), 1.4)); L.push(gb(1, Math.round(8 * f), 2)); if (n >= 2) L.push(gb(2, Math.round(6 * f), 2.4));
    if (s.air && n >= 2) L.push(g(s.air, Math.round(8 + n * 2), 1));
    for (const [k, n0, c] of (s.x || [])) if (n >= n0) L.push(g(k, Math.max(1, Math.round(c * 1.5 * (1 + (n - n0) * .35))), k === 'goblin' ? .5 : 3));
    if (s.e && n >= 2 && n < nN) L.push(g(s.e, n, 7)); if (n >= 3) L.push(g(n >= 4 ? 'war_ox' : 'zox', n - 2, 9));
    if (n === nN) { L.unshift([ent(gi++), 'boss', 1, 1]); if (s.e) L.push(g(s.e, 2, 10)); }
    N.push(L); }
  return N; }
const entN = rows => rows[0].split('').filter(ch => ch === 'E').length;

const MAPS = {
 1: ['.E...E...E','..........','####..####','..........','..........','..........','...o..o...','..........','..........','.##....##.','..........','..........','..........','..........','..........'],
 2: ['..E..E..E.','..........','.o.o.o.o.o','..........','.o.o.o.o.o','..........','..........','..........','o.o.o.o.o.','..........','..........','..........','..........','..........','..........'],
 3: ['.E..E..E..','..........','.o.o..o.o.','..........','.o.o..o.o.','..........','..........','.########.','..........','..........','..o....o..','..........','..........','..........','..........'],
 4: ['..E..E..E.','..........','.#.##.##.#','.#.##.##.#','..T..T..T.','.#.##.##.#','.#.##.##.#','..........','..........','....T.....','..........','..o....o..','..........','..........','..........'],
 5: ['.E..E...E.','....~.....','....~.....','....=.....','....~.....','~=~~~~~~=~','....~.....','....~.....','....=.....','....~.....','..........','..o....o..','..........','..........','..........'],
 6: ['.E...E...E','..........','###.###.##','..#...#...','..#...#...','..###.##.#','..........','..........','#.###.###.','..........','..........','..........','..........','..........','..........'],
 7: ['..E....E..','..........','..........','..o....o..','..........','....CC....','....CC....','..........','..o....o..','..........','..........','.##....##.','..........','..........','..........'],
 8: ['.E..E..E..','..........','.####.###.','..........','.###.####.','..........','.####.###.','..........','..........','.....C....','..........','..........','..........','..........','..........'],
 9: ['.E..E..E..','.=..=..=..','.=..=..=..','.====..=..','....=..=..','....====..','.......=..','..........','.o......o.','..........','..##..##..','..........','..........','..........','..........'],
 10: ['E..E..E..E','..........','..........','..oooooo..','..o....o..','..o....o..','..o....o..','..oo..oo..','..........','..........','.#......#.','..........','..........','..........','..........'],
 11: ['..E....E..','..........','.###..###.','.#......#.','.#.####.#.','.#......#.','.##.##.##.','..........','..........','..o....o..','..........','..........','..........','..........','..........'],
 12: ['.E..E..E..','..........','bbbb..bbbb','..........','..bbbbbb..','..........','bbb....bbb','..........','...bbbb...','..........','..........','.o......o.','..........','..........','..........'],
 13: ['..E..E..E.','..........','.#.#.#.#.#','..........','#.#.#.#.#.','..........','.#.#.#.#.#','..........','..........','...o..o...','..........','..........','..........','..........','..........'],
 14: ['.E...E...E','..........','.oo.oo.oo.','..T.....T.','.oo.oo.oo.','..........','.....T....','.oo.oo.oo.','..........','..........','..........','..........','..........','..........','..........'],
 15: ['..E..E..E.','..........','==========','..........','....o.....','==========','..........','.T......T.','==========','..........','..##..##..','..........','..........','..........','..........'],
 16: ['...E..E...','..........','~~~....~~~','~~~....~~~','~~~....~~~','~~~====~~~','~~~....~~~','~~~....~~~','~~~....~~~','~~~====~~~','..........','..........','..........','..........','..........'],
 17: ['.E..E..E..','..........','....o.....','...o.o....','..o...o...','..........','.o.....o..','..........','.......o..','..o.......','..........','..##..##..','..........','..........','..........'],
 18: ['.E..E...E.','..........','....#.....','....#.....','....#.....','.##.#.##..','....#.....','..........','....#.....','....#.....','..........','..........','..........','..........','..........'],
 19: ['..E....E..','..........','..iiiiii..','.iiiiiiii.','.iii..iii.','.iii..iii.','.iiiiiiii.','..iiiiii..','..........','....C.....','..........','.##....##.','..........','..........','..........'],
 20: ['E...E...E.','.o..o..o..','...o..o..o','.o..o..o..','..........','o..o..o..o','..o..o..o.','..........','..........','..........','..........','..........','..........','..........','..........'],
 21: ['.E..E..E..','..........','..........','..oo......','..oo...oo.','.......oo.','....oo....','....oo....','..........','..........','.#......#.','..........','..........','..........','..........'],
 22: ['E..E..E..E','..........','..o....o..','..........','...T..T...','..........','.C......C.','..........','...T..T...','..........','..o....o..','..........','..........','..........','..........'],
 23: ['.E....E...','..........','.########.','.#......#.','.#......#.','.#......#.','.###..###.','..........','..........','..o....o..','..........','..........','..........','..........','..........'],
 24: ['..E..E..E.','..........','..........','..B....B..','..........','..........','....B.....','..........','.o......o.','..........','..##..##..','..........','..........','..........','..........'],
 25: ['.E..E..E..','..........','pp..pp..pp','..........','..pp..pp..','..........','pp..pp..pp','..........','..........','..o....o..','..........','..........','..........','..........','..........'],
 26: ['.E..E..E..','..........','.o......o.','..........','....C.....','...o.o....','..........','..........','.o......o.','..........','..#....#..','..........','..........','..........','..........'],
 27: ['..E....E..','..........','..........','..........','...##.....','..........','..........','o.........','.....##...','.........o','..........','..........','..........','..........','..........'],
 28: ['.E......E.','..........','.#######..','.#.....#..','.#.###.#..','.#.#...#..','.#.#####..','.#........','.#########','..........','..........','..........','..........','..........','..........'],
 29: ['~~.E..E.~~','~~......~~','~~~....~~~','~~~....~~~','~~......~~','~~......~~','~~~.oo.~~~','~~......~~','~~......~~','~~~....~~~','~~......~~','~~......~~','~~~....~~~','~~~....~~~','~~~....~~~'],
 30: ['.E.E..E.E.','..........','..........','..######..','..#....#..','..#.CC.#..','..#....#..','..##..##..','..........','..T....T..','..........','.o......o.','..........','..........','..........']
};
const F = ['a4_fogland'];
const C = {
  1: { s: { b: ['spear', 'zsword', 'zwaegun'], x: [['goblin', 1, 8]], e: 'zox' }, rules: F, boss: 'zgrand', theme: 'market', star3: ['leak', 6], nk: 'goblin' },
  2: { gapK: .75, s: { b: ['spear', 'zsword', 'zdog'], x: [['goblin', 1, 10]] }, rules: F, boss: 'mujang', theme: 'village', star3: ['towers', 6], nk: 'goblin2' },
  3: { s: { b: ['spear', 'archer', 'zsword'], x: [['clockknight', 1, 2]] }, rules: F.concat(['a4_front']), boss: 'bdukkeobi', theme: 'seowon', star3: ['leak', 5], nk: 'front' },
  4: { s: { b: ['spear', 'zsword', 'rider'], x: [['plaguedoc', 2, 1]] }, rules: F.concat(['a4_trap', 'a4_flask']), boss: 'king', theme: 'palace', star3: ['leak', 5], nk: 'trapflask' },
  5: { s: { b: ['spear', 'archer', 'munsin'], x: [['clockknight', 2, 2]] }, rules: F.concat(['a4_front']), boss: 'bdokryong', theme: 'fortress', star3: ['leak', 5], nk: 'canal' },
  6: { gapK: .75, s: { b: ['spear', 'zsword', 'black_archer'], x: [['golem', 2, 1]] }, rules: F.concat(['a4_golem']), boss: 'bulgasari', theme: 'burning', star3: ['leak', 5], nk: 'golem' },
  7: { gapK: .7, nN: 4, s: { b: ['peasant', 'zdog', 'zsword'], x: [['clockknight', 2, 2]] }, rules: F.concat(['a4_clock', 'a4_front']), boss: 'clockgiant', theme: 'market', star3: ['bossT', 45], nk: 'clock' },
  8: { gapK: .75, nN: 4, s: { b: ['peasant', 'zsword', 'rider'], x: [['plaguedoc', 2, 2]] }, rules: F.concat(['a4_clock', 'a4_flask']), boss: 'bookworm', theme: 'village', star3: ['twLost', 0], nk: 'library' },
  9: { s: { b: ['spear', 'zmonk', 'zsamurai'], x: [['goblin', 1, 14], ['znest', 3, 1]] }, rules: F, boss: 'king', theme: 'seowon', star3: ['leak', 6], nk: 'sewer' },
  10: { s: { b: ['spear', 'munsin', 'black_archer'], x: [['goblin', 2, 8], ['clockknight', 3, 2], ['plaguedoc', 4, 1]] }, rules: F.concat(['a4_front', 'a4_flask']), boss: 'goblinking', theme: 'palace', star3: ['leak', 5], nk: 'hundred' },
  11: { s: { b: ['zsword', 'rider', 'harcher'], x: [['clockknight', 1, 4]], e: 'plague_rider' }, rules: F.concat(['a4_front']), boss: 'clockgiant', theme: 'fortress', star3: ['leak', 5], nk: 'knights' },
  12: { s: { b: ['zsword', 'rider', 'zbomb'], x: [['witch', 2, 1]] }, rules: F, boss: 'bdokryong', theme: 'burning', star3: ['bamboo', 4], nk: 'witch' },
  13: { gapK: .75, s: { b: ['spear', 'yangban', 'zsamurai'], x: [['golem', 2, 1]] }, rules: F.concat(['a4_golem', 'a4_glass']), boss: 'poisonqueen', theme: 'market', star3: ['leak', 5], nk: 'glass' },
  14: { s: { b: ['spear', 'red_sword', 'skull_monk'], x: [['goblin', 1, 10]] }, rules: F.concat(['a4_trap', 'a4_morgan']), boss: 'morgan', bossHp: 7600, theme: 'village', star3: ['bossT', 50], nk: 'morgan14' },
  15: { gapK: .7, nN: 4, s: { b: ['zsword', 'zwaegun', 'black_archer'], x: [['golem', 3, 1]] }, rules: F.concat(['a4_trap', 'a4_golem']), boss: 'steamgiant', theme: 'seowon', star3: ['leak', 5], nk: 'steam' },
  16: { gapK: .75, nN: 4, s: { b: ['zsword', 'zsamurai', 'black_archer'], x: [['zox', 2, 1]] }, rules: F, boss: 'bheukryong', theme: 'palace', star3: ['leak', 5], nk: 'train' },
  17: { gapK: .75, s: { b: ['spear', 'iron_spear', 'blood_dog'], x: [['clown', 1, 4]] }, rules: F, boss: 'goblinking', theme: 'fortress', star3: ['leak', 5], nk: 'clown' },
  18: { s: { b: ['spear', 'zox', 'iron_spear'], x: [['plaguedoc', 2, 2]] }, rules: F.concat(['a4_flask', 'a4_strings']), boss: 'mudang', theme: 'burning', star3: ['leak', 5], nk: 'strings' },
  19: { s: { b: ['zsword', 'zsamurai', 'red_sword'], x: [['clockknight', 2, 3]] }, rules: F.concat(['a4_clock', 'a4_front']), boss: 'zqueen2', theme: 'frozen', feat: { ice: 1 }, star3: ['leak', 5], nk: 'icelake' },
  20: { s: { b: ['zsword', 'red_sword', 'skull_monk'], x: [['werewolf', 1, 3]] }, rules: F.concat(['a4_wolf']), boss: 'wolfking', theme: 'village', star3: ['leak', 5], nk: 'wolf' },
  21: { s: { b: ['spear', 'iron_spear', 'black_archer'], x: [['witch', 2, 2]], e: 'giant_bear' }, rules: F, boss: 'mudang', theme: 'seowon', star3: ['leak', 5], nk: 'witches' },
  22: { s: { b: ['spear', 'iron_spear', 'blood_dog'], x: [['clockknight', 2, 3], ['plaguedoc', 3, 2]], e: 'war_ox' }, rules: F.concat(['a4_clock', 'a4_trap', 'a4_front', 'a4_flask', 'a4_morgan']), boss: 'morgan', bossHp: 8400, theme: 'palace', star3: ['leak', 5], nk: 'gate' },
  23: { s: { b: ['zsword', 'red_sword', 'ghost_yangban'], x: [['werewolf', 2, 3]] }, rules: F.concat(['a4_wolf']), boss: 'king', theme: 'fortress', feat: { rise: 1 }, star3: ['leak', 5], nk: 'king' },
  24: { s: { b: ['zsword', 'red_sword', 'zplague'], x: [['witch', 1, 2]] }, rules: F, boss: 'mudang', theme: 'burning', feat: { beacon: 1 }, star3: ['beacon', 0], nk: 'altar' },
  25: { s: { b: ['spear', 'iron_spear', 'blood_dog'], x: [['golem', 2, 2]] }, rules: F.concat(['a4_golem']), boss: 'steamgiant', theme: 'market', feat: { poison: 1 }, star3: ['leak', 5], nk: 'lab' },
  26: { s: { b: ['spear', 'iron_spear', 'black_archer'], x: [['clockknight', 2, 3]] }, clockZap: 1, rules: F.concat(['a4_clock', 'a4_front']), boss: 'noegong', theme: 'village', star3: ['twLost', 1], nk: 'lightning' },
  27: { gapK: .6, nN: 4, s: { b: ['zsword', 'red_sword', 'plague_rider'], x: [['zbat', 1, 12]], air: 'mob_kkachi_a1' }, rules: F.concat(['a3_wind']), boss: 'bdukkeobi', theme: 'seowon', star3: ['leak', 5], nk: 'airship' },
  28: { s: { b: ['zsword', 'red_sword', 'skull_monk'], x: [['clockknight', 2, 3]] }, rules: F.concat(['a4_front', 'a4_trap']), boss: 'clockgiant', theme: 'palace', star3: ['leak', 5], nk: 'spiral' },
  29: { s: { b: ['spear', 'iron_spear', 'red_sword'], x: [['werewolf', 2, 2], ['golem', 3, 1], ['plaguedoc', 3, 1]], e: 'giant_bear' }, rules: F.concat(['a4_wolf', 'a4_golem', 'a4_flask']), boss: 'bheukryong', theme: 'fortress', star3: ['leak', 5], nk: 'top' },
  30: { s: { b: ['spear', 'iron_spear', 'red_sword'], x: [['clockknight', 2, 3], ['plaguedoc', 3, 2], ['werewolf', 4, 2]], e: 'giant_bear' }, rules: F.concat(['a4_clock', 'a4_trap', 'a4_front', 'a4_flask', 'a4_wolf', 'a4_morgan']), boss: 'morgan', bossX: { three: 1 }, bossHp: 9000, nN: 6, theme: 'burning', star3: ['bossT', 60], nk: 'final' }
};

/* ---------- 글 ---------- */
const TX = {
  act4_t: T12('안개의 나라', 'Land of Fog', '雾之国', '霧之國', '霧の国', 'Xứ sương mù', 'Pays des brumes', 'Tierra de la niebla', 'Terra da névoa', 'Negeri kabut', 'ดินแดนหมอก', 'أرض الضباب'),
  a4_tick: T12('째깍…', 'tick…', '滴答…', '滴答…', 'チクタク…', 'tích tắc…', 'tic-tac…', 'tic-tac…', 'tique-taque…', 'tik-tok…', 'ติ๊กต็อก…', 'تك…'),
  a4_h_bell: T12('종이 울리는 동안 기술 위력 2배! 종에 맞춰 누르세요', 'While the bell rings, skills deal double! Time them with the bell', '钟响时技能伤害翻倍！配合钟声释放', '鐘響時技能傷害翻倍！配合鐘聲釋放', '鐘が鳴る間は技が2倍！鐘に合わせて', 'Khi chuông reo, kỹ năng x2! Canh theo chuông', 'Pendant la cloche, compétences x2 !', '¡Con la campana, habilidades x2!', 'Com o sino, habilidades x2!', 'Saat lonceng, skill x2!', 'ระหว่างระฆังดัง สกิลแรง x2!', 'أثناء رنين الجرس المهارات مضاعفة!'),
  a4_h_trap: T12('가스관 함정: 불 표시 칸을 누르면 1초 뒤 불기둥!', 'Gas trap: tap the glowing tile — a fire pillar in 1s!', '煤气陷阱：点亮着的格子，1秒后火柱！', '煤氣陷阱：點亮著的格子，1秒後火柱！', 'ガス管の罠：光るマスをタップ、1秒後に火柱！', 'Bẫy khí: chạm ô sáng — cột lửa sau 1 giây!', 'Piège à gaz : touchez la case lumineuse !', 'Trampa de gas: toca la casilla brillante', 'Armadilha de gás: toque na casa brilhante', 'Jebakan gas: ketuk petak menyala!', 'กับดักแก๊ส: แตะช่องเรืองแสง!', 'فخ الغاز: المس الخانة المضيئة!'),
  a4_h_flask: T12('역병 의사가 탑에 약병을! 그 탑을 누르면 씻겨요. 우물 둘레는 안전', 'A plague doctor flasked a tower! Tap it to clean. Towers near a well are safe', '瘟疫医生向塔扔药瓶！点塔清洗，井旁安全', '瘟疫醫生向塔扔藥瓶！點塔清洗，井旁安全', '疫病医が塔に薬瓶！タップで洗う。井戸の近くは安全', 'Bác sĩ dịch ném lọ vào tháp! Chạm để rửa. Gần giếng an toàn', 'Un médecin de peste ! Touchez la tour pour nettoyer', '¡Médico de la plaga! Toca la torre para limpiar', 'Médico da praga! Toque na torre para limpar', 'Dokter wabah! Ketuk menara untuk bersihkan', 'หมอโรคระบาด! แตะหอเพื่อล้าง', 'طبيب الطاعون! المس البرج لتنظيفه'),
  a4_h_wolf: T12('늑대 인간이 반피에서 날뛰어요 — 처음에 크게 때리세요', 'Werewolves go wild at half HP — hit them hard early', '狼人半血狂暴——开头就重击', '狼人半血狂暴——開頭就重擊', '狼男は半分で暴れる——最初に大きく', 'Người sói nửa máu nổi điên — đánh mạnh sớm', 'Loups-garous enragés à mi-vie', 'Hombres lobo enfurecen a media vida', 'Lobisomens enfurecem na metade', 'Manusia serigala mengamuk di setengah', 'มนุษย์หมาป่าคลั่งตอนเลือดครึ่ง', 'المستذئب يهيج عند النصف'),
  en_goblin: T12('하수도 고블린', 'Sewer Goblin', '下水道哥布林', '下水道哥布林', '下水道ゴブリン', 'Yêu tinh cống ngầm', 'Gobelin des égouts', 'Goblin de alcantarilla', 'Goblin do esgoto', 'Goblin selokan', 'ก็อบลินท่อระบายน้ำ', 'عفريت المجاري'),
  en_clockknight: T12('태엽 기사', 'Clockwork Knight', '发条骑士', '發條騎士', 'ぜんまい騎士', 'Hiệp sĩ dây cót', 'Chevalier mécanique', 'Caballero de relojería', 'Cavaleiro de corda', 'Ksatria mesin', 'อัศวินไขลาน', 'فارس آلي'),
  en_plaguedoc: T12('역병 의사', 'Plague Doctor', '瘟疫医生', '瘟疫醫生', '疫病医', 'Bác sĩ dịch hạch', 'Médecin de peste', 'Médico de la plaga', 'Médico da praga', 'Dokter wabah', 'หมอโรคระบาด', 'طبيب الطاعون'),
  en_werewolf: T12('늑대 인간', 'Werewolf', '狼人', '狼人', '狼男', 'Người sói', 'Loup-garou', 'Hombre lobo', 'Lobisomem', 'Manusia serigala', 'มนุษย์หมาป่า', 'مستذئب'),
  en_witch: T12('역병 마녀', 'Plague Witch', '瘟疫女巫', '瘟疫女巫', '疫病の魔女', 'Phù thủy dịch', 'Sorcière de peste', 'Bruja de la plaga', 'Bruxa da praga', 'Penyihir wabah', 'แม่มดโรคระบาด', 'ساحرة الطاعون'),
  en_golem: T12('약병 골렘', 'Flask Golem', '药瓶魔像', '藥瓶魔像', '薬瓶ゴーレム', 'Golem lọ thuốc', 'Golem de fioles', 'Gólem de frascos', 'Golem de frascos', 'Golem botol', 'โกเลมขวดยา', 'غولم القوارير'),
  en_b_morgan: T12("모르간", "Grand Alchemist Morgan", "大炼金术士莫尔根", "大煉金術士莫爾根", "大錬金術師モルガン", "Đại giả kim Morgan", "Grand alchimiste Morgan", "Gran alquimista Morgan", "Grande alquimista Morgan", "Alkemis Agung Morgan", "นักเล่นแร่มอร์แกน", "الخيميائي الأكبر مورغان"),
  en_b_noegong: T12("번개 연금술사", "Lightning Alchemist", "雷电炼金术士", "雷電煉金術士", "雷の錬金術師", "Giả kim sấm sét", "Alchimiste de la foudre", "Alquimista del rayo", "Alquimista do raio", "Alkemis petir", "นักเล่นแร่สายฟ้า", "خيميائي البرق"),
  en_b_clockgiant: T12("태엽 거인", "Clockwork Giant", "发条巨人", "發條巨人", "ぜんまい巨人", "Người khổng lồ dây cót", "Géant mécanique", "Gigante mecánico", "Gigante mecânico", "Raksasa mesin", "ยักษ์ไขลาน", "عملاق آلي"),
  en_b_bookworm: T12("책벌레 괴물", "Bookworm Horror", "书虫怪物", "書蟲怪物", "本の虫の怪物", "Quái vật mọt sách", "Monstre rat de bibliothèque", "Monstruo ratón de biblioteca", "Monstro traça", "Monster kutu buku", "อสูรหนอนหนังสือ", "وحش دودة الكتب"),
  en_b_poisonqueen: T12("독꽃 여왕", "Poison Bloom Queen", "毒花女王", "毒花女王", "毒花の女王", "Nữ hoàng hoa độc", "Reine des fleurs vénéneuses", "Reina de flores venenosas", "Rainha das flores venenosas", "Ratu bunga beracun", "ราชินีดอกไม้พิษ", "ملكة الزهور السامة"),
  en_b_steamgiant: T12("증기 거인", "Steam Giant", "蒸汽巨人", "蒸汽巨人", "蒸気巨人", "Người khổng lồ hơi nước", "Géant à vapeur", "Gigante de vapor", "Gigante a vapor", "Raksasa uap", "ยักษ์ไอน้ำ", "عملاق البخار"),
  en_b_goblinking: T12("하수도 고블린 두목", "Sewer Goblin Boss", "下水道哥布林头目", "下水道哥布林頭目", "下水道ゴブリンの親玉", "Trùm yêu tinh cống", "Chef gobelin des égouts", "Jefe goblin de alcantarilla", "Chefe goblin do esgoto", "Bos goblin selokan", "หัวหน้าก็อบลินท่อ", "زعيم عفاريت المجاري"),
  en_b_wolfking: T12("늑대 인간 우두머리", "Werewolf Alpha", "狼人首领", "狼人首領", "狼男の首領", "Thủ lĩnh người sói", "Alpha loup-garou", "Alfa hombre lobo", "Alfa lobisomem", "Alfa manusia serigala", "จ่าฝูงมนุษย์หมาป่า", "زعيم المستذئبين"),
  en_clown: T12('웃는 광대', 'Grinning Clown', '狞笑小丑', '獰笑小丑', '笑う道化', 'Hề cười', 'Clown ricanant', 'Payaso sonriente', 'Palhaço sorridente', 'Badut menyeringai', 'ตัวตลกยิ้ม', 'مهرج ضاحك')
};
const TTL = [
  ['안개의 해안', 'Coast of Fog', '雾之海岸', '霧之海岸', '霧の海岸', 'Bờ biển sương', 'Côte des brumes', 'Costa de niebla', 'Costa da névoa', 'Pantai kabut', 'ชายฝั่งหมอก', 'ساحل الضباب'],
  ['버려진 어촌', 'Abandoned Fishing Village', '废弃渔村', '廢棄漁村', '捨てられた漁村', 'Làng chài bỏ hoang', 'Village de pêcheurs abandonné', 'Aldea pesquera abandonada', 'Vila de pescadores abandonada', 'Desa nelayan terbengkalai', 'หมู่บ้านชาวประมงร้าง', 'قرية صيد مهجورة'],
  ['회색 성당 묘지', 'Grey Cathedral Graveyard', '灰色教堂墓地', '灰色教堂墓地', '灰色の聖堂墓地', 'Nghĩa trang nhà thờ xám', 'Cimetière de la cathédrale grise', 'Cementerio de la catedral gris', 'Cemitério da catedral cinza', 'Makam katedral kelabu', 'สุสานโบสถ์สีเทา', 'مقبرة الكاتدرائية الرمادية'],
  ['가스등 골목', 'Gaslamp Alley', '煤气灯小巷', '煤氣燈小巷', 'ガス灯の路地', 'Hẻm đèn khí', 'Ruelle aux becs de gaz', 'Callejón de faroles', 'Beco dos lampiões', 'Gang lampu gas', 'ตรอกตะเกียงแก๊ส', 'زقاق مصابيح الغاز'],
  ['운하의 도시', 'City of Canals', '运河之城', '運河之城', '運河の街', 'Thành phố kênh đào', 'Cité des canaux', 'Ciudad de canales', 'Cidade dos canais', 'Kota kanal', 'เมืองคลอง', 'مدينة القنوات'],
  ['연금술사의 숨은 집', 'Alchemist\'s Hideout', '炼金术士的藏身处', '煉金術士的藏身處', '錬金術師の隠れ家', 'Nơi ẩn náu của nhà giả kim', 'Repaire de l\'alchimiste', 'Escondite del alquimista', 'Esconderijo do alquimista', 'Persembunyian alkemis', 'ที่ซ่อนนักเล่นแร่', 'مخبأ الخيميائي'],
  ['시계탑 광장', 'Clock Tower Square', '钟楼广场', '鐘樓廣場', '時計塔広場', 'Quảng trường tháp đồng hồ', 'Place de l\'horloge', 'Plaza del reloj', 'Praça da torre do relógio', 'Alun-alun menara jam', 'จัตุรัสหอนาฬิกา', 'ساحة برج الساعة'],
  ['왕립 도서관', 'Royal Library', '皇家图书馆', '皇家圖書館', '王立図書館', 'Thư viện hoàng gia', 'Bibliothèque royale', 'Biblioteca real', 'Biblioteca real', 'Perpustakaan kerajaan', 'หอสมุดหลวง', 'المكتبة الملكية'],
  ['쥐의 하수도', 'Sewers of Rats', '鼠之下水道', '鼠之下水道', 'ネズミの下水道', 'Cống ngầm chuột', 'Égouts aux rats', 'Alcantarillas de ratas', 'Esgotos dos ratos', 'Selokan tikus', 'ท่อระบายน้ำหนู', 'مجاري الجرذان'],
  ['백 번째 밤', 'The Hundredth Night', '第一百夜', '第一百夜', '百番目の夜', 'Đêm thứ một trăm', 'La centième nuit', 'La noche cien', 'A centésima noite', 'Malam keseratus', 'คืนที่หนึ่งร้อย', 'الليلة المئة'],
  ['기사단 성채', 'Knights\' Citadel', '骑士团城寨', '騎士團城寨', '騎士団の城塞', 'Thành trì hiệp sĩ', 'Citadelle des chevaliers', 'Ciudadela de caballeros', 'Cidadela dos cavaleiros', 'Benteng ksatria', 'ป้อมอัศวิน', 'قلعة الفرسان'],
  ['장미 정원', 'Rose Garden', '玫瑰花园', '玫瑰花園', 'バラ園', 'Vườn hồng', 'Roseraie', 'Rosaleda', 'Roseiral', 'Taman mawar', 'สวนกุหลาบ', 'حديقة الورود'],
  ['유리 온실', 'Glass Greenhouse', '玻璃温室', '玻璃溫室', 'ガラスの温室', 'Nhà kính', 'Serre de verre', 'Invernadero de cristal', 'Estufa de vidro', 'Rumah kaca', 'เรือนกระจก', 'الدفيئة الزجاجية'],
  ['연금술 시장', 'Alchemy Market', '炼金市场', '煉金市場', '錬金術の市場', 'Chợ giả kim', 'Marché alchimique', 'Mercado alquímico', 'Mercado alquímico', 'Pasar alkimia', 'ตลาดเล่นแร่', 'سوق الخيمياء'],
  ['증기 공장', 'Steam Factory', '蒸汽工厂', '蒸汽工廠', '蒸気工場', 'Nhà máy hơi nước', 'Usine à vapeur', 'Fábrica de vapor', 'Fábrica a vapor', 'Pabrik uap', 'โรงงานไอน้ำ', 'مصنع البخار'],
  ['기차 다리', 'Railway Bridge', '铁路桥', '鐵路橋', '鉄道橋', 'Cầu đường sắt', 'Pont ferroviaire', 'Puente ferroviario', 'Ponte ferroviária', 'Jembatan kereta', 'สะพานรถไฟ', 'جسر القطار'],
  ['광대들의 천막', 'Clowns\' Tent', '小丑帐篷', '小丑帳篷', '道化のテント', 'Lều hề', 'Chapiteau des clowns', 'Carpa de payasos', 'Tenda dos palhaços', 'Tenda badut', 'เต็นท์ตัวตลก', 'خيمة المهرجين'],
  ['인형의 집', 'Doll House', '玩偶之家', '玩偶之家', '人形の家', 'Ngôi nhà búp bê', 'Maison de poupées', 'Casa de muñecas', 'Casa de bonecas', 'Rumah boneka', 'บ้านตุ๊กตา', 'بيت الدمى'],
  ['얼어붙은 호수 성', 'Frozen Lake Castle', '冰湖城堡', '冰湖城堡', '凍った湖の城', 'Lâu đài hồ băng', 'Château du lac gelé', 'Castillo del lago helado', 'Castelo do lago gelado', 'Kastil danau beku', 'ปราสาททะเลสาบน้ำแข็ง', 'قلعة البحيرة المتجمدة'],
  ['늑대 숲', 'Wolf Forest', '狼之森', '狼之森', '狼の森', 'Rừng sói', 'Forêt des loups', 'Bosque de lobos', 'Floresta dos lobos', 'Hutan serigala', 'ป่าหมาป่า', 'غابة الذئاب'],
  ['마녀의 마을', 'Witches\' Village', '女巫之村', '女巫之村', '魔女の村', 'Làng phù thủy', 'Village des sorcières', 'Aldea de brujas', 'Vila das bruxas', 'Desa penyihir', 'หมู่บ้านแม่มด', 'قرية الساحرات'],
  ['왕궁 무도회장', 'Palace Ballroom', '王宫舞厅', '王宮舞廳', '王宮の舞踏会場', 'Phòng khiêu vũ hoàng cung', 'Salle de bal du palais', 'Salón de baile del palacio', 'Salão de baile do palácio', 'Aula dansa istana', 'ห้องเต้นรำในวัง', 'قاعة رقص القصر'],
  ['잠든 왕', 'The Sleeping King', '沉睡的国王', '沉睡的國王', '眠れる王', 'Vị vua say ngủ', 'Le roi endormi', 'El rey dormido', 'O rei adormecido', 'Raja yang tertidur', 'กษัตริย์ผู้หลับใหล', 'الملك النائم'],
  ['검은 장미회 본부', 'Black Rose Headquarters', '黑玫瑰会总部', '黑玫瑰會總部', '黒薔薇会の本部', 'Tổng bộ Hoa Hồng Đen', 'QG de la Rose noire', 'Sede de la Rosa Negra', 'Sede da Rosa Negra', 'Markas Mawar Hitam', 'กองบัญชาการกุหลาบดำ', 'مقر الوردة السوداء'],
  ['실험실 지하', 'Laboratory Depths', '实验室地下', '實驗室地下', '実験室の地下', 'Hầm phòng thí nghiệm', 'Sous-sol du laboratoire', 'Sótano del laboratorio', 'Porão do laboratório', 'Ruang bawah laboratorium', 'ใต้ดินห้องทดลอง', 'أعماق المختبر'],
  ['번개 탑', 'Lightning Tower', '雷电塔', '雷電塔', '雷の塔', 'Tháp sấm sét', 'Tour de la foudre', 'Torre del rayo', 'Torre do relâmpago', 'Menara petir', 'หอสายฟ้า', 'برج البرق'],
  ['하늘 비행선', 'Sky Airship', '天空飞艇', '天空飛艇', '空の飛行船', 'Khí cầu trên trời', 'Dirigeable céleste', 'Aeronave celeste', 'Dirigível celeste', 'Kapal udara', 'เรือเหาะบนฟ้า', 'المنطاد السماوي'],
  ['역병의 탑 1층', 'Plague Tower, First Floor', '瘟疫之塔一层', '瘟疫之塔一層', '疫病の塔1階', 'Tháp dịch tầng 1', 'Tour de la peste, 1er étage', 'Torre de la plaga, piso 1', 'Torre da praga, 1º andar', 'Menara wabah lantai 1', 'หอโรคระบาดชั้น 1', 'برج الوباء، الطابق الأول'],
  ['역병의 탑 꼭대기', 'Top of the Plague Tower', '瘟疫之塔顶端', '瘟疫之塔頂端', '疫病の塔の頂上', 'Đỉnh tháp dịch', 'Sommet de la tour de la peste', 'Cima de la torre de la plaga', 'Topo da torre da praga', 'Puncak menara wabah', 'ยอดหอโรคระบาด', 'قمة برج الوباء'],
  ['검은 달의 문', 'Gate of the Black Moon', '黑月之门', '黑月之門', '黒い月の門', 'Cổng trăng đen', 'Porte de la lune noire', 'Puerta de la luna negra', 'Portão da lua negra', 'Gerbang bulan hitam', 'ประตูจันทร์ดำ', 'بوابة القمر الأسود']
];
const NEWT = {
  goblin: T12('하수도 고블린: 아주 많고 약해요. 화차로 쓸어요', 'Sewer goblins: many and weak. Sweep them with hwacha', '下水道哥布林：多而弱，用火车扫', '下水道哥布林：多而弱，用火車掃', '下水道ゴブリン：多くて弱い。火車で一掃', 'Yêu tinh: đông và yếu. Quét bằng hỏa xa', 'Gobelins : nombreux et faibles, hwacha', 'Goblins: muchos y débiles, hwacha', 'Goblins: muitos e fracos, hwacha', 'Goblin: banyak dan lemah, hwacha', 'ก็อบลิน: เยอะแต่อ่อน ใช้ฮวาชา', 'عفاريت: كثيرة وضعيفة، هواتشا'),
  goblin2: T12('그물 기둥 사이 좁은 길: 고블린과 들개를 범위 탑으로', 'Narrow lanes between net poles: splash towers for goblins and dogs', '网柱间窄路：范围塔对付', '網柱間窄路：範圍塔對付', '網の柱の間の細道：範囲塔で', 'Lối hẹp: dùng tháp diện rộng', 'Allées étroites : tours de zone', 'Pasillos estrechos: torres de área', 'Corredores estreitos: torres de área', 'Jalan sempit: menara area', 'ทางแคบ: หอวงกว้าง', 'ممرات ضيقة: أبراج منطقة'),
  front: T12('태엽 기사: 앞에서 오는 공격에 강해요. 길을 꺾어 옆·뒤에서 쏘게', 'Clockwork knights resist frontal fire. Bend the path so towers hit their sides', '发条骑士：正面坚固，弯曲道路从侧后射击', '發條騎士：正面堅固，彎曲道路從側後射擊', 'ぜんまい騎士：正面に強い。道を曲げて横・後ろから', 'Hiệp sĩ dây cót: mạnh phía trước. Bẻ đường để bắn bên hông', 'Chevaliers : solides de face, tirez de côté', 'Caballeros: fuertes de frente, dispara de lado', 'Cavaleiros: fortes de frente, atire de lado', 'Ksatria: kuat di depan, tembak dari samping', 'อัศวิน: แข็งด้านหน้า ยิงจากข้าง', 'الفرسان: أقوياء من الأمام، اضرب من الجانب'),
  trapflask: T12('가스관 함정 + 역병 의사: 함정은 눌러서 터뜨리고, 약병 맞은 탑은 눌러 씻어요', 'Gas traps and plague doctors: tap traps to blow them, tap flasked towers to clean', '煤气陷阱+瘟疫医生：点陷阱引爆，点被泼塔清洗', '煤氣陷阱+瘟疫醫生：點陷阱引爆，點被潑塔清洗', 'ガスの罠＋疫病医：罠はタップで爆発、薬瓶の塔はタップで洗う', 'Bẫy khí + bác sĩ dịch: chạm bẫy để nổ, chạm tháp để rửa', 'Pièges + médecins : touchez pour exploser / nettoyer', 'Trampas + médicos: toca para explotar / limpiar', 'Armadilhas + médicos: toque para explodir / limpar', 'Jebakan + dokter: ketuk untuk meledak / bersihkan', 'กับดัก + หมอ: แตะให้ระเบิด / แตะล้างหอ', 'فخاخ + أطباء: المس للتفجير / للتنظيف'),
  canal: T12('운하 다리 + 태엽 기사: 다리 끝 옆에 탑', 'Canal bridges and knights: towers beside the bridge ends', '运河桥+发条骑士：桥尽头侧面放塔', '運河橋+發條騎士：橋盡頭側面放塔', '運河の橋＋騎士：橋の端の横に塔', 'Cầu kênh + hiệp sĩ: tháp bên đầu cầu', 'Ponts + chevaliers : tours sur le côté', 'Puentes + caballeros: torres al lado', 'Pontes + cavaleiros: torres ao lado', 'Jembatan + ksatria: menara di samping', 'สะพาน + อัศวิน: หอข้างปลายสะพาน', 'جسور + فرسان: أبراج على الجانب'),
  golem: T12('연금로 탑 열림 + 약병 골렘: 죽은 자리 웅덩이가 적을 빠르게 해요', 'Alembic tower unlocked; flask golems leave puddles that speed foes up', '炼金炉解锁+药瓶魔像：死处水洼让敌人加速', '煉金爐解鎖+藥瓶魔像：死處水窪讓敵人加速', '錬金炉解放＋薬瓶ゴーレム：倒れた所の水たまりで敵が速くなる', 'Lò giả kim mở + golem: vũng nước làm địch nhanh hơn', 'Alambic + golems : flaques qui accélèrent', 'Alambique + gólems: charcos que aceleran', 'Alambique + golens: poças que aceleram', 'Tungku + golem: genangan mempercepat musuh', 'เตาแร่ + โกเลม: แอ่งทำให้ศัตรูเร็ว', 'إنبيق + غولم: برك تسرّع الأعداء'),
  clock: T12('시계탑 종: 15초마다 종! 울리는 동안 기술 2배·탑이 한꺼번에 쏴요', 'Clock tower: a bell every 15s! Skills x2 and towers volley while it rings', '钟楼：每15秒敲钟！钟响时技能x2、塔齐射', '鐘樓：每15秒敲鐘！鐘響時技能x2、塔齊射', '時計塔：15秒ごとに鐘！鳴る間は技2倍・塔が一斉射', 'Tháp đồng hồ: chuông mỗi 15 giây! Kỹ năng x2', 'Horloge : cloche toutes les 15 s ! Compétences x2', 'Reloj: campana cada 15 s, habilidades x2', 'Relógio: sino a cada 15 s, habilidades x2', 'Menara jam: lonceng tiap 15 dtk, skill x2', 'หอนาฬิกา: ระฆังทุก 15 วิ สกิล x2', 'الساعة: جرس كل 15 ث، المهارات مضاعفة'),
  library: T12('책장 미로 + 역병 의사: 우물 둘레 탑은 약병이 안 통해요', 'Bookshelf maze and plague doctors: towers near a well are immune', '书架迷宫+瘟疫医生：井旁塔免疫药瓶', '書架迷宮+瘟疫醫生：井旁塔免疫藥瓶', '本棚の迷路＋疫病医：井戸の近くの塔は効かない', 'Mê cung kệ sách + bác sĩ: tháp gần giếng miễn nhiễm', 'Étagères + médecins : puits protège', 'Estanterías + médicos: el pozo protege', 'Estantes + médicos: o poço protege', 'Rak + dokter: sumur melindungi', 'ชั้นหนังสือ + หมอ: บ่อน้ำป้องกัน', 'رفوف + أطباء: البئر يحمي'),
  sewer: T12('하수관 미로: 고블린 큰 무리와 쥐 둥지. 연금로 + 화차', 'Sewer maze: goblin hordes and rat nests. Alembic and hwacha', '下水道迷宫：大群哥布林，炼金炉+火车', '下水道迷宮：大群哥布林，煉金爐+火車', '下水道の迷路：大群。錬金炉＋火車', 'Mê cung cống: bầy lớn. Lò + hỏa xa', 'Égouts : hordes, alambic + hwacha', 'Alcantarillas: hordas, alambique + hwacha', 'Esgotos: hordas, alambique + hwacha', 'Selokan: gerombolan, tungku + hwacha', 'ท่อ: ฝูงใหญ่ เตาแร่ + ฮวาชา', 'مجارٍ: جحافل، إنبيق + هواتشا'),
  hundred: T12('백 번째 밤: 지금까지 나온 적이 다 섞여요. 엽전이 넉넉해요', 'The hundredth night: everything so far, mixed. Coins are plentiful', '第一百夜：之前的敌人全混在一起，铜钱充足', '第一百夜：之前的敵人全混在一起，銅錢充足', '百番目の夜：これまでの敵が混ざる。銭は多め', 'Đêm thứ 100: tất cả trộn lẫn. Nhiều tiền', 'Centième nuit : tout mélangé', 'Noche cien: todo mezclado', 'Centésima noite: tudo misturado', 'Malam ke-100: semua bercampur', 'คืนที่ 100: ทุกอย่างผสม', 'الليلة المئة: كل شيء مختلط'),
  knights: T12('기사단 성채: 태엽 기사 무리. 미로 모퉁이마다 탑', 'Knights\' citadel: knight squads. A tower at every corner', '骑士团城寨：骑士成群，每个拐角放塔', '騎士團城寨：騎士成群，每個拐角放塔', '騎士団の城塞：騎士の群れ。角ごとに塔', 'Thành hiệp sĩ: tháp ở mỗi góc', 'Citadelle : une tour à chaque angle', 'Ciudadela: torre en cada esquina', 'Cidadela: torre em cada esquina', 'Benteng: menara di tiap sudut', 'ป้อม: หอทุกมุม', 'القلعة: برج عند كل زاوية'),
  witch: T12('장미 울타리 + 역병 마녀: 마녀가 둘레를 고쳐요. 마녀 먼저', 'Rose hedges and witches: witches heal others. Kill them first', '玫瑰篱笆+女巫：女巫会治疗，先打女巫', '玫瑰籬笆+女巫：女巫會治療，先打女巫', 'バラの垣根＋魔女：魔女が回復。魔女を先に', 'Hàng rào hồng + phù thủy: diệt phù thủy trước', 'Haies + sorcières : tuez-les d\'abord', 'Setos + brujas: mátalas primero', 'Cercas + bruxas: mate-as primeiro', 'Pagar + penyihir: bunuh duluan', 'รั้ว + แม่มด: ฆ่าแม่มดก่อน', 'سياج + ساحرات: اقتلهن أولاً'),
  glass: T12('유리 온실: 성벽이 약해요. 처용이 다시 쌓기', 'Glass greenhouse: walls are fragile. Rebuild with Cheoyong', '玻璃温室：墙很脆，处容重建', '玻璃溫室：牆很脆，處容重建', 'ガラスの温室：壁が脆い。処容で積み直す', 'Nhà kính: tường yếu, xây lại', 'Serre : murs fragiles, reconstruisez', 'Invernadero: muros frágiles', 'Estufa: muros frágeis', 'Rumah kaca: tembok rapuh', 'เรือนกระจก: กำแพงเปราะ', 'الدفيئة: أسوار هشة'),
  morgan14: T12('모르간 난입: 탑에 약병을 던져요. 함정과 우물로', 'Morgan arrives and flasks your towers. Use traps and wells', '莫尔根闯入：向塔扔药瓶，用陷阱和井', '莫爾根闖入：向塔扔藥瓶，用陷阱和井', 'モルガン乱入：塔に薬瓶。罠と井戸で', 'Morgan xuất hiện: dùng bẫy và giếng', 'Morgan arrive : pièges et puits', 'Llega Morgan: trampas y pozos', 'Morgan chega: armadilhas e poços', 'Morgan datang: jebakan dan sumur', 'มอร์แกนบุก: กับดักและบ่อน้ำ', 'مورغان يصل: فخاخ وآبار'),
  steam: T12('증기관 줄: 화염탑 옆 함정은 저절로 터져요. 화염탑 자리를 조심', 'Steam pipes: traps next to fire towers go off by themselves', '蒸汽管：火焰塔旁陷阱会自爆', '蒸汽管：火焰塔旁陷阱會自爆', '蒸気管：火炎塔の横の罠は勝手に爆発', 'Ống hơi: bẫy cạnh tháp lửa tự nổ', 'Tuyaux : pièges près du feu explosent seuls', 'Tuberías: trampas junto al fuego explotan solas', 'Canos: armadilhas perto do fogo explodem', 'Pipa uap: jebakan dekat api meledak sendiri', 'ท่อไอน้ำ: กับดักข้างหอไฟระเบิดเอง', 'أنابيب: الفخاخ قرب النار تنفجر وحدها'),
  train: T12('기차 다리: 황소가 돌진해요. 다리 끝에 막기 장수', 'Railway bridge: oxen charge. A blocker at the bridge end', '铁路桥：公牛冲锋，桥尽头阻挡', '鐵路橋：公牛衝鋒，橋盡頭阻擋', '鉄道橋：牛が突進。橋の端に足止め', 'Cầu: bò húc. Tướng chặn ở đầu cầu', 'Pont : bœufs qui chargent', 'Puente: bueyes que embisten', 'Ponte: bois que investem', 'Jembatan: banteng menyeruduk', 'สะพาน: วัวพุ่งชน', 'الجسر: ثيران تندفع'),
  clown: T12('웃는 광대: 성벽 한 칸을 뛰어넘어요. 두 겹 성벽', 'Grinning clowns hop over one wall. Use double walls', '狞笑小丑：越过一格墙，用双层墙', '獰笑小丑：越過一格牆，用雙層牆', '笑う道化：壁を一つ飛び越える。二重の壁', 'Hề nhảy qua một ô tường. Tường đôi', 'Clowns sauteurs : murs doubles', 'Payasos saltan: muros dobles', 'Palhaços pulam: muros duplos', 'Badut melompat: tembok ganda', 'ตัวตลกกระโดด: กำแพงสองชั้น', 'مهرجون يقفزون: أسوار مزدوجة'),
  strings: T12('인형의 실: 장수가 묶여요. 지원 장수 곁의 장수는 안 묶여요', 'Puppet strings bind heroes. Heroes next to a support hero are safe', '人偶之线：武将被缚，支援武将旁安全', '人偶之線：武將被縛，支援武將旁安全', '人形の糸：武将が縛られる。支援武将の隣は安全', 'Dây rối: tướng bị trói. Gần tướng hỗ trợ an toàn', 'Fils : héros liés, près du soutien c\'est sûr', 'Hilos: héroes atados, junto al apoyo a salvo', 'Fios: heróis presos, perto do suporte seguro', 'Tali boneka: dekat pendukung aman', 'ด้ายหุ่น: ใกล้ขุนพลสนับสนุนปลอดภัย', 'خيوط الدمى: قرب الداعم آمن'),
  icelake: T12('얼음 호수 + 시계탑: 빙판에서 빨라지니 종에 맞춰 기술', 'Ice lake and clock: foes slide fast — time skills with the bell', '冰湖+钟楼：冰上加速，配合钟声放技能', '冰湖+鐘樓：冰上加速，配合鐘聲放技能', '氷の湖＋時計塔：滑って速い。鐘に合わせて技', 'Hồ băng + đồng hồ: canh chuông dùng kỹ năng', 'Lac gelé + horloge', 'Lago helado + reloj', 'Lago gelado + relógio', 'Danau es + jam', 'ทะเลสาบน้ำแข็ง + นาฬิกา', 'بحيرة + ساعة'),
  wolf: T12('늑대 인간: 반피에서 날뛰어요. 처음에 큰 한 방', 'Werewolves rage at half HP. Open with a big hit', '狼人：半血狂暴，开头重击', '狼人：半血狂暴，開頭重擊', '狼男：半分で暴れる。最初に大きな一撃', 'Người sói: đánh mạnh ngay đầu', 'Loups-garous : gros coup d\'entrée', 'Hombres lobo: golpe fuerte al inicio', 'Lobisomens: golpe forte no início', 'Manusia serigala: pukul keras di awal', 'มนุษย์หมาป่า: ตีหนักตอนแรก', 'المستذئب: ضربة قوية مبكراً'),
  witches: T12('마녀 셋: 솥 둘레의 마녀부터', 'Three witches: take out the witches around the cauldrons first', '三女巫：先打锅旁女巫', '三女巫：先打鍋旁女巫', '魔女三姉妹：釜の周りの魔女から', 'Ba phù thủy: diệt quanh vạc trước', 'Trois sorcières : d\'abord elles', 'Tres brujas: primero ellas', 'Três bruxas: primeiro elas', 'Tiga penyihir: mereka dulu', 'แม่มดสามคน: จัดการก่อน', 'ثلاث ساحرات: أولاً'),
  gate: T12('관문 — 무도회장: 모르간·시계탑·함정·태엽 기사·역병 의사 모두', 'Gate — Ballroom: Morgan, clock, traps, knights and doctors together', '关卡——舞厅：全部规则', '關卡——舞廳：全部規則', '関門——舞踏会場：すべて', 'Cửa ải — Phòng khiêu vũ: tất cả', 'Porte — Salle de bal : tout', 'Puerta — Salón: todo', 'Portão — Salão: tudo', 'Gerbang — Aula dansa: semuanya', 'ด่าน — ห้องเต้นรำ: ทุกอย่าง', 'البوابة — القاعة: كل شيء'),
  king: T12('잠든 왕: 쓰러진 적이 다시 일어나요 + 늑대 인간', 'The sleeping king: the fallen rise again, with werewolves', '沉睡的国王：倒下的会复活+狼人', '沉睡的國王：倒下的會復活+狼人', '眠れる王：倒れた敵が蘇る＋狼男', 'Vua ngủ: kẻ ngã sống lại + người sói', 'Roi endormi : les morts se relèvent', 'Rey dormido: los caídos se levantan', 'Rei adormecido: os caídos se erguem', 'Raja tidur: yang jatuh bangkit', 'กษัตริย์หลับ: ศพลุกขึ้น', 'الملك النائم: الموتى ينهضون'),
  altar: T12('제단 셋(봉화대)을 지켜요 + 마녀', 'Guard three altars (beacons) from the witches', '守护三座祭坛（烽火台）', '守護三座祭壇（烽火台）', '三つの祭壇（烽火台）を守る', 'Giữ ba tế đàn', 'Gardez les trois autels', 'Protege los tres altares', 'Proteja os três altares', 'Jaga tiga altar', 'เฝ้าแท่นบูชาสามแห่ง', 'احرس المذابح الثلاثة'),
  lab: T12('실험실 지하: 독 칸 + 약병 골렘. 지원 장수 둘레에', 'Lab depths: poison tiles and golems. Stay near support heroes', '实验室地下：毒格+魔像，靠近支援武将', '實驗室地下：毒格+魔像，靠近支援武將', '実験室の地下：毒マス＋ゴーレム。支援武将の近くに', 'Hầm thí nghiệm: ô độc + golem', 'Labo : poison + golems', 'Laboratorio: veneno + gólems', 'Laboratório: veneno + golens', 'Lab: racun + golem', 'ห้องทดลอง: พิษ + โกเลม', 'المختبر: سم + غولم'),
  lightning: T12('번개 탑: 종이 울릴 때 탑 하나에 번개가 떨어져요. 탑을 흩어 두기', 'Lightning tower: each bell strikes one tower. Spread them out', '雷电塔：钟响时雷劈一座塔，塔要分散', '雷電塔：鐘響時雷劈一座塔，塔要分散', '雷の塔：鐘のたびに塔に落雷。塔を散らす', 'Tháp sét: mỗi tiếng chuông sét đánh một tháp', 'Tour foudre : chaque cloche frappe une tour', 'Torre del rayo: cada campana golpea una torre', 'Torre do raio: cada sino atinge uma torre', 'Menara petir: tiap lonceng menyambar menara', 'หอสายฟ้า: ทุกระฆังฟ้าผ่าหอหนึ่ง', 'برج البرق: كل جرس يصعق برجاً'),
  airship: T12('하늘 비행선: 하늘 적이 많고 바람이 불어요. 솟대·화살탑을 바람 위에', 'Airship: many flyers and wind. Sotdae and arrow towers upwind', '飞艇：空中敌人多且有风，竖鸟杆与箭塔放上风', '飛艇：空中敵人多且有風，竪鳥竿與箭塔放上風', '飛行船：空の敵が多く風も。ソッテと矢塔を風上に', 'Khí cầu: nhiều địch bay, có gió', 'Dirigeable : volants et vent', 'Aeronave: voladores y viento', 'Dirigível: voadores e vento', 'Kapal udara: musuh terbang dan angin', 'เรือเหาะ: ศัตรูบินและลม', 'المنطاد: طائرون وريح'),
  spiral: T12('나선 계단: 길이 이미 나선. 모퉁이 옆에 탑, 함정은 모퉁이에서', 'Spiral stairs: the path already spirals. Towers by corners, traps at corners', '螺旋楼梯：拐角旁放塔，陷阱在拐角', '螺旋樓梯：拐角旁放塔，陷阱在拐角', '螺旋階段：角の横に塔、罠は角で', 'Cầu thang xoắn: tháp ở góc', 'Escalier : tours aux angles', 'Escalera: torres en esquinas', 'Escada: torres nas esquinas', 'Tangga spiral: menara di sudut', 'บันไดวน: หอที่มุม', 'سلم حلزوني: أبراج عند الزوايا'),
  top: T12('탑 꼭대기: 좁은 땅, 늑대·골렘·의사가 한꺼번에', 'Tower top: narrow ground, werewolves, golems and doctors at once', '塔顶：地窄，狼人·魔像·医生齐至', '塔頂：地窄，狼人·魔像·醫生齊至', '塔の頂上：狭い地面に全部', 'Đỉnh tháp: chật, tất cả cùng lúc', 'Sommet : étroit, tout à la fois', 'Cima: estrecho, todo a la vez', 'Topo: estreito, tudo junto', 'Puncak: sempit, semua sekaligus', 'ยอดหอ: แคบ ทุกอย่างพร้อมกัน', 'القمة: ضيقة، كل شيء'),
  final: T12('결전 — 모르간: 몸 → 혼 → 역병 구름. 종에 맞춰 처용무', 'Final — Morgan: body → spirit → plague cloud. Dance on the bell', '决战——莫尔根：肉身→魂→疫云，配合钟声跳处容舞', '決戰——莫爾根：肉身→魂→疫雲，配合鐘聲跳處容舞', '決戦——モルガン：体→魂→疫病の雲。鐘に合わせて処容舞', 'Quyết chiến — Morgan: canh chuông múa', 'Final — Morgan : dansez sur la cloche', 'Final — Morgan: baila con la campana', 'Final — Morgan: dance no sino', 'Final — Morgan: menari saat lonceng', 'ศึกสุดท้าย — มอร์แกน', 'النهائي — مورغان')
};

const CH = {};
for (let n = 1; n <= 30; n++) { const c = C[n], rows = MAPS[n], E = entN(rows), nN = c.nN || 5;
  const o = { title: TTL[n - 1], newRule: NEWT[c.nk], map: rows, pieces: n % 2 ? ['I4', 'T'] : ['I4', 'L'], nights: gen(c.s, E, nN, c.gapK), boss: c.boss, rules: c.rules, star3: c.star3, theme: c.theme, heroN: 6, gold0: 380 + Math.round((n - 1) * 1.4) + (n === 10 ? 120 : 0), hp: 3.5, n: 1.2, bossHp: c.bossHp || 7200 + n * 130, live: n <= (W.SG_ACT4_LIVE || 30) };
  if (c.bossX) o.bossX = c.bossX; if (c.clockZap) o.clockZap = 1; if (c.feat) o.feat = c.feat; CH[n] = o; }
const TUNE = {1:{hp:1.28,n:1},2:{hp:3,n:1},3:{hp:1.77,n:1},4:{hp:2.23,n:1},5:{hp:2.38,n:1},6:{hp:1.42,n:1},7:{hp:4,n:3.021},8:{hp:4,n:2.167},9:{hp:2.11,n:1},10:{hp:1.49,n:1},11:{hp:3.5,n:2.105},12:{hp:3.5,n:1.467},13:{hp:1.19,n:1},14:{hp:1.08,n:1},15:{hp:4,n:2.744},16:{hp:4,n:2.407},17:{hp:1.28,n:1},18:{hp:0.73,n:1},19:{hp:3.5,n:1.643},20:{hp:2.72,n:1},21:{hp:0.68,n:1},22:{hp:1.16,n:1},23:{hp:3.5,n:1.001},24:{hp:2.99,n:1},25:{hp:0.92,n:1},26:{hp:1.29,n:1},27:{hp:3.5,n:1},28:{hp:3.5,n:1.727},29:{hp:1.1,n:1},30:{hp:0.95,n:1}};
for (const n in TUNE) if (CH[n]) Object.assign(CH[n], TUNE[n]);

function boot() { if (!glyphs()) return false; const S = SG(); for (let n = 1; n <= 30; n++) if (C[n].feat && S.FEAT) S.FEAT[90 + n] = Object.assign({}, S.FEAT[90 + n] || {}, C[n].feat);
  (W.SGACTQ = W.SGACTQ || []).push({ act: 4, theme: 'market', live: true, text: TX, enemies: ENEMIES, bosses: BOSSES, chapters: CH }); return true; }
if (!boot()) { let tries = 0; const iv = setInterval(() => { if (boot() || ++tries > 200) clearInterval(iv); }, 100); }
})();






