/* ACT-A 3막 '바다 너머로'(61~90장) — 새 전투 데이터. 표지 ACT-A
   바다 규칙: current 해류 칸(> < U V, 흐름 따라 빠름·거슬러 느림) · wind 바람(바람 등진 탑 사거리↑, 하늘 적 바람 타고 빠름) ·
   ship 유령선(S 칸 물 위에 떠올라 좀비를 내려놓음, 쏘아 가라앉힘) · shock 해파리 좀비(죽을 때 둘레 탑 감전) ·
   thief 해적 좀비(사당 앞에서 엽전을 훔쳐 달아남) · admiral 수귀 제독(우두머리 밤에 유령선을 부름).
   그림은 옛 그림 재사용(xwisp·xlooter·nb_obsidian·zshield·yangban·boss_sugwi, 소품 boat). */
(function () {
'use strict';
const W = window, SGACT = W.SGACT = W.SGACT || {}; SGACT.rules = SGACT.rules || {};
const RU = SGACT.rules, api = () => SGACT.api, SG = () => W.SGD;
const T12 = (...a) => a;
const dist = (a, b, x, y) => Math.hypot(a - x, b - y);
const BOT = () => !!W.__sgBot;
const dbg = k => { const D0 = W.__a2dbg; if (D0) D0[k] = (D0[k] || 0) + 1; };
const chData = G => { const K = G.ch, act = K <= 30 ? 1 : K <= 60 ? 2 : Math.floor((K - 1) / 30) + 1, n = act === 2 ? K - 30 : K - 30 * (act - 1), A = SGACT.acts && SGACT.acts[act]; return (A && A.chapters && A.chapters[n]) || {}; };
const PASSV = new Set([0, 3, 5, 6, 7, 8, 9, 10, 11]);
function spawnX(G, k, tag) { G.__tag = tag || 1; let e = null; try { e = api().spawn(k, 0); } finally { G.__tag = 0; } return e; }
function place(e, c, r) { const a = api(); e.c = c; e.r = r; e.x = a.cx(c) + (Math.random() * 12 - 6); e.y = a.cy(r); }
function twIdx(G, t) { if (t.__i != null && G.tw[t.__i] === t) return t.__i; for (const i in G.tw) if (G.tw[i] === t) { t.__i = +i; return +i; } return -1; }
function twXY(G, t) { const a = api(), i = twIdx(G, t); return i < 0 ? null : { x: a.cx(i % a.COLS()), y: a.cy((i / a.COLS()) | 0) }; }
function nearLand(c0, r0) { const a = api(), g = a.grid(); let b = null, bd = 1e9; for (let r = 1; r < a.ROWS() - 1; r++) for (let c = 0; c < a.COLS(); c++) { if (!PASSV.has(g[a.idx(c, r)])) continue; const d = Math.abs(c - c0) + Math.abs(r - r0); if (d < bd) { bd = d; b = [c, r]; } } return b; }
let boatImg = null; function boat() { if (boatImg || typeof Image === 'undefined') return boatImg; try { boatImg = new Image(); boatImg.src = 'sprites/props/boat.png'; } catch (e) { boatImg = null; } return boatImg; }

/* 글자: 해류(지나가지만 못 지음), 유령선 자리(물) */
function glyphs() { const S = SG(); if (!S || !S.GLYPH) return false;
  const cur = (dx, dy) => (M, c, r) => { (M.ford = M.ford || []).push([c, r]); (M.cur = M.cur || []).push([c, r, dx, dy]); };
  if (!S.GLYPH['>']) S.GLYPH['>'] = cur(1, 0); if (!S.GLYPH['<']) S.GLYPH['<'] = cur(-1, 0); if (!S.GLYPH.U) S.GLYPH.U = cur(0, -1); if (!S.GLYPH.V) S.GLYPH.V = cur(0, 1);
  if (!S.GLYPH.S) S.GLYPH.S = (M, c, r) => { (M.water = M.water || []).push([c, r]); (M.ships = M.ships || []).push([c, r]); };
  return true; }

RU.a3_sea = { enemyTick(G, e) { if (e.k !== 'sugwi' || e.dead || e.r < 0) return; const a = api(), g = a.grid(); let w = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) { const c = e.c + dx, r = e.r + dy; if (c >= 0 && r >= 0 && c < a.COLS() && r < a.ROWS() && g[a.idx(c, r)] === 4) w = 1; } speedK(e, 'wet', w ? 1.5 : 1); }, draw(ctx, G, day) { if (day) return; const a = api(); ctx.save(); ctx.fillStyle = 'rgba(30,90,160,.08)'; ctx.fillRect(0, a.GY(), a.W(), a.ROWS() * a.CS()); ctx.restore(); } };

/* ---------- 해류 ---------- */
function speedK(e, key, k) { const o = e['__' + key] || 1; if (o === k) return; e.sp = e.sp / o * k; e['__' + key] = k; }
RU.a3_current = {
  init(G, M) { const a = api(); G.cur = {}; for (const [c, r, dx, dy] of ((M && M.cur) || [])) G.cur[a.idx(c, r)] = [dx, dy]; },
  enemyTick(G, e, dt) { if (!G.cur || e.dead) return; const d = SG().EN[e.k] || {}; if (d.fly || d.ghost || e.ship) return; const a = api(); const f = e.r >= 0 ? G.cur[a.idx(e.c, e.r)] : null;
    let k = 1; if (f && e.px != null) { const vx = e.x - e.px, vy = e.y - e.py, L = Math.hypot(vx, vy); if (L > .01) { const dot = (vx * f[0] + vy * f[1]) / L; k = dot > .5 ? 1.8 : dot < -.5 ? .5 : 1; } } speedK(e, 'cur', k); e.px = e.x; e.py = e.y; },
  draw(ctx, G, day) { if (!G.cur) return; const a = api(), CS = a.CS(); ctx.save(); ctx.globalAlpha = .55; ctx.strokeStyle = '#bfe8ff'; ctx.lineWidth = 3;
    for (const i in G.cur) { const [dx, dy] = G.cur[i], c = i % a.COLS(), r = (i / a.COLS()) | 0, x = a.cx(c), y = a.cy(r), ph = ((G.t * .8) % 1) * CS * .5 - CS * .25;
      ctx.beginPath(); const px = x + dx * ph, py = y + dy * ph; ctx.moveTo(px - dx * 10 - dy * 7, py - dy * 10 + dx * 7); ctx.lineTo(px + dx * 6, py + dy * 6); ctx.lineTo(px - dx * 10 + dy * 7, py - dy * 10 - dx * 7); ctx.stroke(); } ctx.restore(); }
};

/* ---------- 바람 ---------- */
const WD = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const WN = ['a3_w_e', 'a3_w_w', 'a3_w_s', 'a3_w_n'];
RU.a3_wind = {
  init(G) { G.windNext = (Math.random() * 4) | 0; G.wind = null; },
  dayStart(G) { G.windNext = (Math.random() * 4) | 0; if (!BOT()) api().hint(api().T('a3_h_wind') + ' ' + api().T(WN[G.windNext]), 3); },
  nightStart(G) { G.wind = G.windNext; G.windShift = chData(G).windShift ? 25 : 0; },
  tick(G, dt) { if (G.phase !== 'night' || !G.windShift) return; G.windShift -= dt; if (G.windShift <= 0) { G.windShift = 25; G.wind = (G.wind + 1 + ((Math.random() * 3) | 0)) % 4; if (!BOT()) api().hint(api().T('a3_h_windShift') + ' ' + api().T(WN[G.wind]), 2.5); } },
  towerRange(G, t) { if (G.phase !== 'night' || G.wind == null) return 1; const D = (SG().TW[t.k] || {}).kind; if (['shot', 'rocket', 'shell', 'lob', 'beam'].indexOf(D) < 0) return 1; const p = twXY(G, t); if (!p) return 1; const a = api(), [dx, dy] = WD[G.wind], cx0 = a.W() / 2, cy0 = a.GY() + a.ROWS() * a.CS() / 2; const s = (p.x - cx0) * -dx + (p.y - cy0) * -dy; return s > 30 ? 1.3 : s < -30 ? .8 : 1; },
  enemyTick(G, e) { if (G.wind == null || G.phase !== 'night') return; const d = SG().EN[e.k] || {}; if (!d.fly || e.ship) return; let k = 1; if (e.wx != null) { const vx = e.x - e.wx, vy = e.y - e.wy, L = Math.hypot(vx, vy); if (L > .01) { const [dx, dy] = WD[G.wind]; k = (vx * dx + vy * dy) / L > .3 ? 1.3 : 1; } } speedK(e, 'a3_wind', k); e.wx = e.x; e.wy = e.y; },
  draw(ctx, G, day) { const w = day ? G.windNext : G.wind; if (w == null) return; const a = api(), [dx, dy] = WD[w], x = a.W() - 46, y = a.GY() - 40; ctx.save(); ctx.globalAlpha = .9; ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - dx * 18, y - dy * 18); ctx.lineTo(x + dx * 18, y + dy * 18); ctx.lineTo(x + dx * 6 - dy * 10, y + dy * 6 + dx * 10); ctx.moveTo(x + dx * 18, y + dy * 18); ctx.lineTo(x + dx * 6 + dy * 10, y + dy * 6 - dx * 10); ctx.stroke(); ctx.restore(); a.txt(a.T('a3_wind'), x, y + 30, '#e8f4ff', 13); }
};

/* ---------- 유령선 ---------- */
function shipUp(G, si, crew, life) { const S = G.shipCells || []; const cell = S[si % Math.max(1, S.length)]; if (!cell) return; const e = spawnX(G, 'ghostship', 'ship'); if (!e) return; place(e, cell[0], cell[1]); e.ship = 1; dbg('ship'); e.hp = e.max = 700 * (1 + .15 * G.night); e.crew = crew || 'zsword'; e.sT = 3; e.life = life || 42; e.hx = e.x; e.hy = e.y; e.land = nearLand(cell[0], cell[1]); if (!G.shipHint && !BOT()) { G.shipHint = 1; api().hint(api().T('a3_h_ship'), 4); api().snd('boss'); } }
RU.a3_ship = {
  init(G, M) { G.shipCells = (M && M.ships) || []; G.shipQ = []; },
  nightStart(G, n) { G.shipQ = ((chData(G).ships || {})[n + 1] || []).map(s => ({ at: s[2] || 6, si: s[0], crew: s[1] })); G.shipT = 0; },
  tick(G, dt) { if (G.phase !== 'night') return; G.shipT = (G.shipT || 0) + dt; while (G.shipQ && G.shipQ.length && G.shipQ[0].at <= G.shipT) { const s = G.shipQ.shift(); shipUp(G, s.si, s.crew, chData(G).shipLife); } },
  enemyTick(G, e, dt) { if (!e.ship || e.dead) return; e.x = e.hx; e.y = e.hy; e.sp = 0; e.life -= dt; if (e.hp < e.max) e.hurtSeen = 1; if (e.life <= 0) { if (e.hurtSeen) dbg('shipHurt'); e.dead = 1; e.hp = 0; api().fx({ k: 'ring', x: e.x, y: e.y, t: 0, life: .6, col: '120,200,255', R: 50 }); return; }
    e.sT -= dt; if (e.sT <= 0 && e.land) { e.sT = 8; for (let j = 0; j < 3; j++) { const z = spawnX(G, e.crew, 'crew'); if (z) { place(z, e.land[0], e.land[1]); dbg('crew'); } } } },
  onKill(G, e) { if (e.ship) dbg('sunk'); if (e.ship) api().fx({ k: 'ring', x: e.x, y: e.y, t: 0, life: .8, col: '160,220,255', R: 70 }); },
  draw(ctx, G, day) { const a = api(), CS = a.CS(); for (const [c, r] of (G.shipCells || [])) { if (day) { ctx.save(); ctx.globalAlpha = .25 + .15 * Math.sin(G.t * 3); ctx.strokeStyle = '#9fe0ff'; ctx.setLineDash && ctx.setLineDash([5, 5]); ctx.strokeRect(a.cx(c) - CS * .4, a.cy(r) - CS * .3, CS * .8, CS * .6); ctx.restore(); } }
    const im = boat(); for (const e of G.en) if (e.ship && !e.dead) { ctx.save(); ctx.globalAlpha = .85; if (im && im.complete && im.naturalWidth) { const w = CS * 1.4, h = w * im.naturalHeight / im.naturalWidth; ctx.filter = 'hue-rotate(160deg) brightness(.7)'; ctx.drawImage(im, e.x - w / 2, e.y - h * .7, w, h); } else { ctx.fillStyle = '#3a4f6a'; ctx.fillRect(e.x - 30, e.y - 14, 60, 24); }
      ctx.restore(); ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(e.x - 26, e.y - CS * .75, 52, 5); ctx.fillStyle = '#7fd8ff'; ctx.fillRect(e.x - 26, e.y - CS * .75, 52 * Math.max(0, e.hp / e.max), 5); ctx.restore(); } }
};

/* ---------- 해파리 감전 ---------- */
RU.a3_shock = {
  onKill(G, e) { if (e.k !== 'jelly') return; const a = api(); let n = 0; for (const i in G.tw) { const c = i % a.COLS(), r = (i / a.COLS()) | 0; if (dist(a.cx(c), a.cy(r), e.x, e.y) < 80) { G.tw[i].offT = G.t + 3; n++; dbg('shockTw'); } } a.fx({ k: 'ring', x: e.x, y: e.y - 20, t: 0, life: .5, col: '120,220,255', R: 80 }); if (n && !G.shockHint && !BOT()) { G.shockHint = 1; a.hint(a.T('a3_h_shock'), 4); } },
  towerRange(G, t) { return t.offT > G.t ? 0 : 1; },
  draw(ctx, G) { const a = api(); for (const i in G.tw) { const t = G.tw[i]; if (!(t.offT > G.t)) continue; const x = a.cx(i % a.COLS()), y = a.cy((i / a.COLS()) | 0); ctx.save(); ctx.strokeStyle = '#9fe8ff'; ctx.lineWidth = 2; ctx.globalAlpha = .8; ctx.beginPath(); for (let j = 0; j < 5; j++) { const ang = Math.random() * 6.28; ctx.moveTo(x, y - 30); ctx.lineTo(x + Math.cos(ang) * 22, y - 30 + Math.sin(ang) * 22); } ctx.stroke(); ctx.restore(); } }
};

/* ---------- 해적(엽전 도둑) ---------- */
RU.a3_thief = {
  enemyTick(G, e, dt) { if (e.k !== 'pirate' || e.dead) return; const a = api();
    if (!e.loot && e.r >= a.ROWS() - 3) { e.loot = Math.min(G.gold, 15); G.gold -= e.loot; dbg('steal'); e.sp0 = e.sp0 || e.sp; e.sp = 0; a.fx({ k: 'coin', x: e.x, y: e.y - 40, t: 0 }); if (!G.thiefHint && !BOT()) { G.thiefHint = 1; a.hint(a.T('a3_h_thief'), 4); } }
    if (e.loot != null && e.loot !== false) { e.sp = 0; e.y -= (e.sp0 || 70) * dt * (e.slow > 0 ? .55 : 1); const cc = a.cellAt(e.x, e.y); if (cc && cc.r != null) { e.c = cc.c; e.r = cc.r; } if (e.y < a.GY() - 10) { e.dead = 1; e.hp = 0; } } },
  onKill(G, e) { if (e.k === 'pirate' && e.loot > 0 && e.y >= api().GY()) { G.gold += e.loot; api().fx({ k: 'coin', x: e.x, y: e.y - 30, t: 0 }); } }
};

/* ---------- 수귀 제독: 우두머리 밤 20초마다 유령선 ---------- */
RU.a3_admiral = { tick(G, dt) { if (G.phase !== 'night' || !(G.shipCells || []).length) return; const b = G.en.find(e => !e.dead && (e.k === 'boss' || e.k === 'boss2' || e.k === 'boss3')); if (!b) return; G.admT = (G.admT == null ? 8 : G.admT) - dt; if (G.admT > 0) return; G.admT = 20; shipUp(G, (Math.random() * 9) | 0, 'sugwi', 30); } };

/* ---------- 적·우두머리 ---------- */
const ENEMIES = {
  ghostship: { hp: 900, sp: 0, sd: 0, g: 14, r: 26, spr: 'ghostship_none', n: 'en_ghostship', elite: 1 },
  jelly: { hp: 90, sp: 50, sd: 5, g: 3, r: 13, spr: 'xwisp', tint: '110,220,255', n: 'en_jelly' },
  pirate: { hp: 130, sp: 72, sd: 6, g: 4, r: 13, spr: 'xlooter', n: 'en_pirate' },
  sugwi: { hp: 110, sp: 42, sd: 10, g: 3, r: 13, ghost: 1, rd: 12, spr: 'yangban', tint: '70,160,255', n: 'en_sugwi' },
  coral: { hp: 620, sp: 28, sd: 14, g: 10, r: 20, spr: 'nb_obsidian', tint: '255,140,170', arm: .55, aura: 1, elite: 1, n: 'en_coral' },
  crab: { hp: 210, sp: 40, sd: 8, g: 4, r: 14, spr: 'zshield', tint: '255,90,60', arm: .6, siege: 1, n: 'en_crab' }
};
const BOSSES = { sugwijedok: { sp: 26, h: 175, cut: 5, summon: ['sugwi', 2, 7], two: 1, spr: 'boss_sugwi', n: 'en_sugwijedok' } };

/* ---------- 밤 표 만들기 ---------- */
/* s: { b 기본 적들, x [[적, 첫 밤, 수]] 새 적, e 정예, air 하늘 적 }, E 입구 수 */
const UPG = { spear: 'iron_spear', zsword: 'red_sword', archer: 'black_archer', harcher: 'black_archer', zdog: 'blood_dog', zmonk: 'skull_monk', rider: 'plague_rider', yangban: 'ghost_yangban', zsamurai: 'shadow_samurai', zox: 'war_ox', zbear: 'giant_bear' };
const up = k => UPG[k] || k;
function gen(s, E, nN, gk) { const N = [], b0 = s.b, ent = i => i % E; let gi = 0; gk = gk || 1; /* gk = 물결 간격 곱(작을수록 빨리 나옴, 판 길이 줄이기) */ const g = (k, n, gap) => [ent(gi++), k, n, +(gap * gk).toFixed(2)];
  for (let n = 1; n <= nN; n++) { const L = [], f = (1 + (n - 1) * .22) * 1.6, gb = (i, c, gap) => { const k = b0[i % b0.length]; return n >= 3 + i && UPG[k] ? g(up(k), Math.max(1, Math.round(c * .4)), gap * 1.6) : g(k, c, gap); };
    L.push(gb(0, Math.round(12 * f), 1.4)); L.push(gb(1, Math.round(8 * f), 2)); if (n >= 2) L.push(gb(2, Math.round(6 * f), 2.4));
    if (s.air && n >= 2) L.push(g(s.air, Math.round(8 + n * 2), 1));
    for (const [k, n0, c] of (s.x || [])) if (n >= n0) L.push(g(k, Math.max(1, Math.round(c * 1.5 * (1 + (n - n0) * .35))), 3));
    if (s.e && n >= 2 && n < nN) L.push(g(s.e, n, 7)); if (n >= 3) L.push(g(n >= 4 ? 'war_ox' : 'zox', n - 2, 9));
    if (n === nN) { L.unshift([ent(gi++), 'boss', 1, 1]); if (s.e) L.push(g(s.e, 2, 10)); }
    N.push(L); }
  return N; }
const entN = rows => rows[0].split('').filter(ch => ch === 'E').length;

/* 지도(10칸 x 15줄) */
const MAPS = {
 1: ['.E....E...','..........','.###..###.','.#......#.','..........','>>>>>>>>>>','..........','...o..o...','..........','.##....##.','..........','.o......o.','..........','..........','..........'],
 2: ['..E..E..E.','..........','..........','...~~~~...','...~~~~...','...~~~~...','...~~~~...','..........','.o......o.','..........','..##..##..','..........','..........','..........','..........'],
 3: ['~.E....E.~','~........~','~..o..o..~','~........~','~........~','~.##..##.~','~........~','~........~','~...oo...~','~........~','~........~','~........~','~........~','~........~','~........~'],
 4: ['..E....E..','..........','~~~....~~~','~S~....~~~','~~~....~~~','..........','....oo....','..........','~~~~..~~~~','..........','.#......#.','..........','..........','..........','..........'],
 5: ['E...E...E.','.o.ooo.ooo','..........','..........','..o....o..','..........','..........','...####...','..........','..........','.o......o.','..........','..........','..........','..........'],
 6: ['.E...E..E.','..........','.o.o.o.o..','..o...o.o.','.o..o.....','...o..o.o.','.o...o....','..o.o..o..','..........','.o..o..o..','..........','..........','..........','..........','..........'],
 7: ['..E....E..','..........','..>>>>>V..','..U....V..','..U.oo.V..','..U.oo.V..','..U....V..','..U<<<<<..','..........','.~......~.','..........','...#..#...','..........','..........','..........'],
 8: ['.E......E.','..........','.ooooo....','..........','....ooooo.','..........','..........','VVVVVVVVVV','..........','.ooooo....','..........','..#....#..','..........','..........','..........'],
 9: ['.~E....E~.','.~......~.','.~..o...~.','.x......x.','.~..o...~.','.~......~.','.x..o...x.','.~......~.','.~......~.','.~..##..~.','.~......~.','..........','..........','..........','..........'],
 10: ['.E..E..E..','..........','~~~~..~~~~','~~~....~~~','~~......~~','~~~....~~~','~~~~..~~~~','..........','~~......~~','~~~.oo.~~~','~~......~~','..........','..........','..........','..........'],
 11: ['.E....E..E','..........','~~........','~~..o.....','~~........','~~.##..##.','~~........','~~....o...','~~........','~~........','..........','..........','..........','..........','..........'],
 12: ['..E..E..E.','..........','.iii..iii.','..........','>>>>......','..........','......<<<<','..........','.iii..iii.','..........','..##..##..','..........','..........','..........','..........'],
 13: ['.E..E..E..','..........','..o....o..','..........','..........','..........','..........','~~~....~~~','~S~....~S~','~~~....~~~','..........','...#..#...','.~~....~~.','.~~....~~.','..........'],
 14: ['..E.E..E..','..........','..o....o..','..........','~~~=~~=~~~','~S~=~~=~S~','~~~=~S=~~~','..........','..........','..#....#..','..........','.o......o.','..........','..........','..........'],
 15: ['.E..E..E..','..........','.xx.xx.xx.','..........','x.xx..xx.x','..........','.xx.xx.xx.','..........','..........','.o......o.','..........','..........','..........','..........','..........'],
 16: ['.E......E.','..........','..........','.......#..','..........','..#.......','..........','..........','......#...','..........','...o......','..........','..........','..........','..........'],
 17: ['..E..E..E.','..........','..........','.o......o.','..........','....B.....','..........','..##..##..','..........','.B......B.','..........','..........','..........','..........','..........'],
 18: ['.E..E..E..','..........','~~~....~~~','~S~....~~~','~~~....~~~','..........','..........','....##....','..........','~~~....~~~','~~~....~S~','~~~....~~~','..........','..........','..........'],
 19: ['.E..E..E..','..........','.#.#..#.#.','.#.#..#.#.','..........','>>>>>>>>>>','..........','.#.#..#.#.','.#.#..#.#.','..........','..........','.o......o.','..........','..........','..........'],
 20: ['.E......E.','.o.oooo.o.','.o......o.','.oooo.ooo.','......o...','.ooo..o.oo','...o......','.o.ooooo..','.o........','.oooo..oo.','..........','..........','..........','..........','..........'],
 21: ['..E....E..','..........','...~..~...','...~..~...','~~~~..~~~~','...~..~...','...~..~...','..........','...~..~...','~~~~..~~~~','...~..~...','..........','..........','..........','..........'],
 22: ['E..E..E..E','..........','.o..o...o.','..........','~S>>>>>>S~','..........','..o....o..','..........','.o..o..o..','..........','..##..##..','..........','..........','..........','..........'],
 23: ['.E..E..E..','..........','.#......#.','.#..o...#.','.#......#.','.#...o..#.','.#......#.','.#..o...#.','.#......#.','..........','..........','..........','..........','..........','..........'],
 24: ['.E....E...','..........','..o.....o.','..........','....U.....','....U.....','....U.....','....U.....','..........','.##....##.','..........','..o....o..','..........','..........','..........'],
 25: ['..E....E..','..........','..........','~S~~..~~S~','..........','..........','..o....o..','~~~~.S.~~~','..........','..........','..#....#..','..........','..........','..........','..........'],
 26: ['.E..E..E..','..........','..........','~=~~=~~=~~','~=~~=~~=~~','~=~~=~~=~~','..........','..........','...o..o...','..........','.##....##.','..........','..........','..........','..........'],
 27: ['..E..E..E.','..........','.##.##.##.','..........','#.##..##.#','..........','.##.##.##.','..........','..........','...o..o...','..........','..........','..........','..........','..........'],
 28: ['.E...E...E','..........','.oo..oo...','.oo..oo...','..........','...oo..oo.','...oo..oo.','..........','.oo..oo...','.oo..oo...','..........','..........','..........','..........','..........'],
 29: ['.E..E..E..','..........','V........V','V..o..o..V','V........V','V####.###V','V........V','V........V','V..#..#..V','V........V','..........','..........','..........','..........','..........'],
 30: ['E..E..E..E','..........','..o....o..','..........','~S......S~','..>>>>V...','..U...V...','..U...V...','..U<<<<...','..........','..##..##..','..........','..........','..........','..........']
};
const B0 = ['dream_none'];
/* 장 표: s 밤 재료, rules, ships {밤: [[배 번호, 선원, 몇 초]]}, boss, theme, feat 1막 장 규칙, star3 */
const RS = ['a3_sea'];
const C = {
  1: { s: { b: ['spear', 'zsword', 'zwaegun'], x: [['zsamurai', 3, 2]], e: 'zox' }, rules: RS.concat(['a3_current']), boss: 'mujang', theme: 'fortress', star3: ['leak', 5] },
  2: { s: { b: ['spear', 'zwaegun', 'zsword'], x: [['iron_spear', 2, 2]], e: 'zsiege' }, rules: RS, boss: 'bulgasari', theme: 'ferry', star3: ['twLost', 1] },
  3: { gapK: .75, s: { b: ['zsword', 'archer', 'spear'], x: [['rider', 2, 3]], air: 'zcrow' }, rules: RS.concat(['a3_wind']), boss: 'zsamurai', theme: 'ferry', star3: ['leak', 5] },
  4: { gapK: .75, s: { b: ['spear', 'zsword', 'archer'], x: [['zplague', 3, 1]] }, ships: { 2: [[0, 'zsword', 8]], 3: [[0, 'zsword', 6]], 4: [[0, 'spear', 6]], 5: [[0, 'zsamurai', 10]] }, rules: RS.concat(['a3_ship']), boss: 'mudang', theme: 'ferry', star3: ['leak', 5] },
  5: { s: { b: ['spear', 'zsword', 'archer'], x: [['pirate', 1, 3]], e: 'zox' }, rules: RS.concat(['a3_thief']), boss: 'zgrand', theme: 'burning', star3: ['leak', 4] },
  6: { gapK: .75, s: { b: ['spear', 'munsin', 'zsword'], x: [['coral', 2, 1]], air: 'zbat' }, rules: RS, boss: 'byeomra', theme: 'hwangcheon', star3: ['leak', 5] },
  7: { gapK: .8, nN: 4, s: { b: ['peasant', 'zdog', 'zsword'], x: [['jelly', 1, 3]], e: 'rider' }, rules: RS.concat(['a3_current', 'a3_shock']), boss: 'bdokryong', theme: 'hwangcheon', star3: ['twLost', 0] },
  8: { gapK: .85, nN: 4, s: { b: ['peasant', 'zdog', 'rider'], x: [['giant_bear', 3, 1]] }, rules: RS.concat(['a3_current']), boss: 'bdukkeobi', theme: 'ferry', star3: ['leak', 5] },
  9: { s: { b: ['spear', 'zmonk', 'zsamurai'], x: [['pirate', 2, 3]], air: 'zbat' }, rules: RS.concat(['a3_wind', 'a3_thief']), boss: 'mujang', theme: 'burning', star3: ['leak', 5] },
  10: { s: { b: ['spear', 'munsin', 'black_archer'], x: [['skull_monk', 3, 1]], air: 'zbat' }, windShift: 1, rules: RS.concat(['a3_wind']), boss: 'bdokryong', theme: 'hwangcheon', star3: ['leak', 5] },
  11: { s: { b: ['zsword', 'rider', 'harcher'], x: [['sugwi', 1, 3]], e: 'zox' }, rules: RS, boss: 'zqueen2', theme: 'village', star3: ['leak', 5] },
  12: { s: { b: ['zsword', 'rider', 'iron_spear'], x: [['plague_rider', 3, 1]] }, rules: RS.concat(['a3_current']), boss: 'zbear', theme: 'frozen', feat: { ice: 1 }, star3: ['leak', 5] },
  13: { s: { b: ['spear', 'yangban', 'zsamurai'], x: [['sugwi', 2, 3]] }, ships: { 2: [[0, 'zsamurai', 8]], 3: [[1, 'red_sword', 8]], 4: [[0, 'zsamurai', 6], [1, 'zsamurai', 14]], 5: [[0, 'red_sword', 8], [1, 'sugwi', 12]] }, rules: RS.concat(['a3_ship']), boss: 'bheukryong', theme: 'seowon', star3: ['leak', 5] },
  14: { s: { b: ['spear', 'yangban', 'red_sword'], x: [['ghost_yangban', 3, 1]] }, ships: { 1: [[2, 'spear', 10]], 2: [[0, 'zsamurai', 6], [1, 'zsamurai', 12]], 3: [[2, 'red_sword', 6]], 4: [[0, 'red_sword', 6], [1, 'sugwi', 10], [2, 'zsamurai', 16]], 5: [[0, 'red_sword', 6], [1, 'red_sword', 10]] }, rules: RS.concat(['a3_ship', 'a3_admiral']), boss: 'sugwijedok', bossHp: 7000, theme: 'hwangcheon', star3: ['bossT', 50] },
  15: { s: { b: ['zsword', 'zwaegun', 'zsamurai'], x: [['crab', 1, 3]], e: 'plague_rider' }, rules: RS, boss: 'bdukkeobi', theme: 'hwangcheon', star3: ['leak', 5] },
  16: { s: { b: ['zsword', 'zwaegun', 'black_archer'], x: [['coral', 2, 1]], air: 'mob_kkachi_a1' }, rules: RS.concat(['a3_wind']), boss: 'bdukkeobi', theme: 'snow', star3: ['towers', 7] },
  17: { s: { b: ['spear', 'zox', 'iron_spear'], x: [['jelly', 1, 3]], e: 'war_ox' }, rules: RS.concat(['a3_shock']), boss: 'mudang', theme: 'ferry', feat: { beacon: 1 }, star3: ['beacon', 0] },
  18: { gapK: .75, s: { b: ['spear', 'iron_spear', 'blood_dog'], x: [['pirate', 2, 3]] }, ships: { 2: [[0, 'pirate', 8]], 3: [[1, 'spear', 8]], 4: [[0, 'pirate', 6], [1, 'pirate', 12]], 5: [[0, 'iron_spear', 8], [1, 'pirate', 10]] }, rules: RS.concat(['a3_ship', 'a3_thief']), boss: 'zgrand', theme: 'burning', star3: ['leak', 5] },
  19: { s: { b: ['zsword', 'zsamurai', 'red_sword'], x: [['crab', 2, 3]] }, rules: RS.concat(['a3_current']), boss: 'zsamurai', theme: 'fortress', star3: ['leak', 5] },
  20: { s: { b: ['zsword', 'zsamurai', 'skull_monk'], x: [['coral', 2, 1], ['jelly', 3, 3]] }, rules: RS.concat(['a3_shock']), boss: 'bdokryong', theme: 'hwangcheon', star3: ['twLost', 1] },
  21: { s: { b: ['spear', 'iron_spear', 'black_archer'], x: [['sugwi', 1, 4]], e: 'giant_bear' }, rules: RS, boss: 'mudang', theme: 'seowon', star3: ['leak', 5] },
  22: { s: { b: ['spear', 'iron_spear', 'blood_dog'], x: [['jelly', 2, 3], ['crab', 3, 2]], e: 'war_ox' }, ships: { 2: [[0, 'pirate', 8]], 3: [[1, 'spear', 8]], 4: [[0, 'red_sword', 6], [1, 'sugwi', 12]], 5: [[0, 'red_sword', 6], [1, 'red_sword', 10]] }, rules: RS.concat(['a3_current', 'a3_wind', 'a3_ship', 'a3_shock', 'a3_thief', 'a3_admiral']), boss: 'byeomra', theme: 'hwangcheon', star3: ['leak', 5] },
  23: { s: { b: ['zsword', 'red_sword', 'skull_monk'], x: [['pirate', 1, 4]], e: 'plague_rider' }, rules: RS.concat(['a3_thief']), boss: 'king', theme: 'palace', star3: ['leak', 4] },
  24: { s: { b: ['zsword', 'red_sword', 'zplague'], x: [['sugwi', 2, 3]], air: 'zbat' }, rules: RS.concat(['a3_wind', 'a3_current']), boss: 'bdukkeobi', theme: 'ferry', feat: { fog: 1 }, star3: ['leak', 5] },
  25: { s: { b: ['spear', 'iron_spear', 'blood_dog'], x: [['shadow_samurai', 4, 1]] }, ships: { 1: [[0, 'spear', 10]], 2: [[1, 'spear', 6], [2, 'zsword', 12]], 3: [[0, 'blood_dog', 6], [1, 'iron_spear', 10], [2, 'spear', 14]], 4: [[0, 'red_sword', 6], [1, 'blood_dog', 10], [2, 'iron_spear', 14]], 5: [[0, 'red_sword', 6], [1, 'red_sword', 10], [2, 'blood_dog', 14]] }, shipLife: 55, rules: RS.concat(['a3_ship']), boss: 'mujang', theme: 'burning', star3: ['leak', 5] },
  26: { s: { b: ['spear', 'iron_spear', 'black_archer'], x: [['pirate', 1, 4]], e: 'giant_bear' }, rules: RS.concat(['a3_thief']), boss: 'bheukryong', theme: 'burning', star3: ['leak', 5] },
  27: { s: { b: ['zsword', 'black_archer', 'red_sword'], x: [['crab', 2, 3]], e: 'giant_bear' }, rules: RS, boss: 'zgrand', theme: 'fortress', star3: ['twLost', 1] },
  28: { s: { b: ['zsword', 'red_sword', 'zplague'], x: [['jelly', 1, 4]], e: 'giant_bear' }, rules: RS.concat(['a3_shock']), boss: 'bulgasari', theme: 'burning', star3: ['twLost', 0] },
  29: { s: { b: ['spear', 'iron_spear', 'red_sword'], x: [['crab', 2, 3]], e: 'plague_rider' }, rules: RS.concat(['a3_wind', 'a3_current']), boss: 'jangsanbeom', theme: 'fortress', star3: ['leak', 5] },
  30: { gapK: .7, s: { b: ['spear', 'iron_spear', 'red_sword'], x: [['jelly', 2, 3], ['pirate', 3, 3], ['sugwi', 4, 4]], e: 'giant_bear' }, ships: { 3: [[0, 'sugwi', 8]], 4: [[1, 'red_sword', 6]], 5: [[0, 'red_sword', 6], [1, 'sugwi', 10]] }, rules: RS.concat(['a3_current', 'a3_wind', 'a3_ship', 'a3_shock', 'a3_thief', 'a3_admiral']), boss: 'sugwijedok', bossX: { three: 1 }, bossHp: 8200, nN: 6, theme: 'hwangcheon', star3: ['bossT', 60] }
};

/* ---------- 글 ---------- */
const TX = {
  act3_t: T12('바다 너머로', 'Beyond the Sea', '跨越大海', '跨越大海', '海の彼方へ', 'Vượt biển', 'Au-delà des mers', 'Más allá del mar', 'Além do mar', 'Seberang lautan', 'ข้ามทะเล', 'ما وراء البحر'),
  a3_wind: T12('바람', 'Wind', '风', '風', '風', 'Gió', 'Vent', 'Viento', 'Vento', 'Angin', 'ลม', 'الريح'),
  a3_h_wind: T12('다음 밤 바람:', 'Next night\'s wind:', '下一夜风向：', '下一夜風向：', '次の夜の風：', 'Gió đêm tới:', 'Vent de la nuit prochaine :', 'Viento de la próxima noche:', 'Vento da próxima noite:', 'Angin malam berikut:', 'ลมคืนถัดไป:', 'رياح الليلة القادمة:'),
  a3_h_windShift: T12('바람이 바뀌었다:', 'The wind shifted:', '风向变了：', '風向變了：', '風向きが変わった：', 'Gió đổi hướng:', 'Le vent tourne :', 'El viento cambió:', 'O vento mudou:', 'Angin berubah:', 'ลมเปลี่ยนทิศ:', 'تغيرت الريح:'),
  a3_w_e: T12('→ 동쪽으로 — 왼쪽 탑이 멀리 쏴요', '→ eastward — left-side towers reach farther', '→ 向东——左侧塔射得更远', '→ 向東——左側塔射得更遠', '→ 東へ——左の塔が遠くまで', '→ hướng đông — tháp bên trái bắn xa hơn', '→ vers l\'est — tours de gauche plus loin', '→ al este — torres de la izquierda más lejos', '→ para leste — torres da esquerda mais longe', '→ ke timur — menara kiri lebih jauh', '→ ไปตะวันออก — หอซ้ายยิงไกลขึ้น', '→ شرقاً — الأبراج اليسرى أبعد'),
  a3_w_w: T12('← 서쪽으로 — 오른쪽 탑이 멀리 쏴요', '← westward — right-side towers reach farther', '← 向西——右侧塔射得更远', '← 向西——右側塔射得更遠', '← 西へ——右の塔が遠くまで', '← hướng tây — tháp bên phải bắn xa hơn', '← vers l\'ouest — tours de droite plus loin', '← al oeste — torres de la derecha más lejos', '← para oeste — torres da direita mais longe', '← ke barat — menara kanan lebih jauh', '← ไปตะวันตก — หอขวายิงไกลขึ้น', '← غرباً — الأبراج اليمنى أبعد'),
  a3_w_s: T12('↓ 아래로 — 위쪽 탑이 멀리 쏴요', '↓ downward — upper towers reach farther', '↓ 向下——上方塔射得更远', '↓ 向下——上方塔射得更遠', '↓ 下へ——上の塔が遠くまで', '↓ xuống — tháp phía trên bắn xa hơn', '↓ vers le bas — tours du haut plus loin', '↓ hacia abajo — torres de arriba más lejos', '↓ para baixo — torres de cima mais longe', '↓ ke bawah — menara atas lebih jauh', '↓ ลง — หอด้านบนยิงไกลขึ้น', '↓ للأسفل — الأبراج العليا أبعد'),
  a3_w_n: T12('↑ 위로 — 아래쪽 탑이 멀리 쏴요', '↑ upward — lower towers reach farther', '↑ 向上——下方塔射得更远', '↑ 向上——下方塔射得更遠', '↑ 上へ——下の塔が遠くまで', '↑ lên — tháp phía dưới bắn xa hơn', '↑ vers le haut — tours du bas plus loin', '↑ hacia arriba — torres de abajo más lejos', '↑ para cima — torres de baixo mais longe', '↑ ke atas — menara bawah lebih jauh', '↑ ขึ้น — หอด้านล่างยิงไกลขึ้น', '↑ للأعلى — الأبراج السفلى أبعد'),
  a3_h_ship: T12('유령선이 떠올랐다! 쏘아서 가라앉히면 좀비가 그쳐요', 'A ghost ship surfaced! Sink it to stop the landings', '幽灵船浮现！击沉它就不再登陆', '幽靈船浮現！擊沉它就不再登陸', '幽霊船が浮上！沈めれば上陸が止まる', 'Thuyền ma nổi lên! Bắn chìm để dừng đổ bộ', 'Un navire fantôme surgit ! Coulez-le', '¡Surge un barco fantasma! Húndelo', 'Um navio fantasma surgiu! Afunde-o', 'Kapal hantu muncul! Tenggelamkan', 'เรือผีโผล่! ยิงให้จม', 'ظهرت سفينة أشباح! أغرقها'),
  a3_h_shock: T12('해파리 감전! 둘레 탑이 3초 멈춰요 — 탑과 길 사이 한 칸 띄우기', 'Jellyfish shock! Nearby towers stop for 3s — leave a gap', '水母电击！周围塔停3秒——塔与路间隔一格', '水母電擊！周圍塔停3秒——塔與路間隔一格', 'クラゲの感電！近くの塔が3秒止まる——一マス空けよう', 'Sứa giật! Tháp gần dừng 3 giây — chừa một ô', 'Méduse ! Tours proches bloquées 3 s — laissez un espace', '¡Medusa! Torres cercanas paran 3 s — deja un hueco', 'Água-viva! Torres próximas param 3 s — deixe um espaço', 'Ubur-ubur! Menara dekat mati 3 dtk — beri jarak', 'แมงกะพรุนช็อต! หอใกล้หยุด 3 วิ — เว้นช่อง', 'صعق قنديل! تتوقف الأبراج القريبة 3 ث — اترك فراغاً'),
  a3_h_thief: T12('해적이 엽전을 훔쳐 달아나요! 돌아가는 길에서 잡으면 되찾아요', 'A pirate stole coins! Catch it on the way back to recover them', '海盗偷了铜钱逃跑！在回去路上抓住可夺回', '海盜偷了銅錢逃跑！在回去路上抓住可奪回', '海賊が銭を盗んで逃げる！帰り道で倒せば取り戻せる', 'Hải tặc trộm tiền! Bắt trên đường về để lấy lại', 'Un pirate vole des pièces ! Rattrapez-le', '¡Un pirata robó monedas! Atrápalo al volver', 'Um pirata roubou moedas! Pegue-o na volta', 'Bajak laut mencuri koin! Tangkap saat kabur', 'โจรสลัดขโมยเหรียญ! จับระหว่างหนี', 'قرصان سرق النقود! أمسكه في طريق العودة'),
  en_ghostship: T12('유령선', 'Ghost Ship', '幽灵船', '幽靈船', '幽霊船', 'Thuyền ma', 'Navire fantôme', 'Barco fantasma', 'Navio fantasma', 'Kapal hantu', 'เรือผี', 'سفينة الأشباح'),
  en_jelly: T12('해파리 좀비', 'Jellyfish Zombie', '水母僵尸', '水母殭屍', 'クラゲゾンビ', 'Zombie sứa', 'Zombie méduse', 'Zombi medusa', 'Zumbi água-viva', 'Zombi ubur-ubur', 'ซอมบี้แมงกะพรุน', 'زومبي قنديل'),
  en_pirate: T12('해적 좀비', 'Pirate Zombie', '海盗僵尸', '海盜殭屍', '海賊ゾンビ', 'Zombie hải tặc', 'Zombie pirate', 'Zombi pirata', 'Zumbi pirata', 'Zombi bajak laut', 'ซอมบี้โจรสลัด', 'زومبي قرصان'),
  en_sugwi: T12('물귀신', 'Drowned Spirit', '水鬼', '水鬼', '水鬼', 'Ma nước', 'Esprit noyé', 'Espíritu ahogado', 'Espírito afogado', 'Hantu air', 'ผีน้ำ', 'روح غريق'),
  en_coral: T12('산호 골렘', 'Coral Golem', '珊瑚魔像', '珊瑚魔像', '珊瑚ゴーレム', 'Golem san hô', 'Golem de corail', 'Gólem de coral', 'Golem de coral', 'Golem karang', 'โกเลมปะการัง', 'غولم المرجان'),
  en_sugwijedok: T12('수귀 제독', 'Admiral Drowned', '水鬼提督', '水鬼提督', '水鬼提督', 'Đô đốc Ma Nước', 'Amiral noyé', 'Almirante ahogado', 'Almirante afogado', 'Laksamana Tenggelam', 'พลเรือเอกผีน้ำ', 'الأميرال الغريق'),
  en_crab: T12('게 좀비', 'Crab Zombie', '螃蟹僵尸', '螃蟹殭屍', 'カニゾンビ', 'Zombie cua', 'Zombie crabe', 'Zombi cangrejo', 'Zumbi caranguejo', 'Zombi kepiting', 'ซอมบี้ปู', 'زومبي سلطعون')
};
const TTL = [
  ['다시 연 수군 진영', 'Reopened Naval Base', '重开水军营', '重開水軍營', '再開した水軍陣営', 'Doanh trại thủy quân mở lại', 'Base navale reprise', 'Base naval reabierta', 'Base naval reaberta', 'Pangkalan laut dibuka lagi', 'ค่ายทัพเรือที่เปิดใหม่', 'القاعدة البحرية المستعادة'],
  ['거북선 조선소', 'Turtle Ship Dockyard', '龟船船坞', '龜船船塢', '亀甲船の造船所', 'Xưởng thuyền rùa', 'Chantier du bateau-tortue', 'Astillero del barco tortuga', 'Estaleiro do navio-tartaruga', 'Galangan kapal kura-kura', 'อู่เรือเต่า', 'حوض سفينة السلحفاة'],
  ['첫 출항', 'First Voyage', '首次出航', '首次出航', '初出航', 'Chuyến ra khơi đầu', 'Premier départ', 'Primera travesía', 'Primeira viagem', 'Pelayaran pertama', 'ออกเรือครั้งแรก', 'الرحلة الأولى'],
  ['안개 섬 등대', 'Lighthouse of Fog Isle', '雾岛灯塔', '霧島燈塔', '霧の島の灯台', 'Hải đăng đảo sương', 'Phare de l\'île brumeuse', 'Faro de la isla de niebla', 'Farol da ilha da névoa', 'Mercusuar pulau kabut', 'ประภาคารเกาะหมอก', 'منارة جزيرة الضباب'],
  ['해적 소굴', 'Pirate Den', '海盗巢穴', '海盜巢穴', '海賊の巣窟', 'Sào huyệt hải tặc', 'Repaire de pirates', 'Guarida pirata', 'Covil pirata', 'Sarang bajak laut', 'รังโจรสลัด', 'وكر القراصنة'],
  ['산호 묘지', 'Coral Graveyard', '珊瑚墓地', '珊瑚墓地', '珊瑚の墓場', 'Nghĩa địa san hô', 'Cimetière de corail', 'Cementerio de coral', 'Cemitério de coral', 'Kuburan karang', 'สุสานปะการัง', 'مقبرة المرجان'],
  ['소용돌이 해협', 'Whirlpool Strait', '漩涡海峡', '漩渦海峽', '渦潮の海峡', 'Eo biển xoáy nước', 'Détroit des tourbillons', 'Estrecho del remolino', 'Estreito do redemoinho', 'Selat pusaran', 'ช่องแคบน้ำวน', 'مضيق الدوامة'],
  ['고래 무덤', 'Whale Graveyard', '鲸鱼墓地', '鯨魚墓地', '鯨の墓場', 'Mộ cá voi', 'Cimetière des baleines', 'Cementerio de ballenas', 'Cemitério de baleias', 'Kuburan paus', 'สุสานวาฬ', 'مقبرة الحيتان'],
  ['표류하는 검은 배', 'Drifting Black Ship', '漂流的黑船', '漂流的黑船', '漂流する黒い船', 'Con thuyền đen trôi dạt', 'Navire noir à la dérive', 'Barco negro a la deriva', 'Navio negro à deriva', 'Kapal hitam hanyut', 'เรือดำล่องลอย', 'السفينة السوداء التائهة'],
  ['폭풍의 바다', 'Stormy Sea', '暴风之海', '暴風之海', '嵐の海', 'Biển bão', 'Mer déchaînée', 'Mar tormentoso', 'Mar tempestuoso', 'Laut badai', 'ทะเลพายุ', 'البحر العاصف'],
  ['진주 마을', 'Pearl Village', '珍珠村', '珍珠村', '真珠の村', 'Làng ngọc trai', 'Village des perles', 'Aldea de perlas', 'Vila das pérolas', 'Desa mutiara', 'หมู่บ้านไข่มุก', 'قرية اللؤلؤ'],
  ['얼음 바다', 'Frozen Sea', '冰海', '冰海', '氷の海', 'Biển băng', 'Mer gelée', 'Mar helado', 'Mar congelado', 'Laut beku', 'ทะเลน้ำแข็ง', 'البحر المتجمد'],
  ['해룡의 사당', 'Sea Dragon Shrine', '海龙祠堂', '海龍祠堂', '海竜の祠', 'Miếu rồng biển', 'Sanctuaire du dragon marin', 'Santuario del dragón marino', 'Santuário do dragão marinho', 'Kuil naga laut', 'ศาลมังกรทะเล', 'مزار تنين البحر'],
  ['유령 함대', 'Ghost Fleet', '幽灵舰队', '幽靈艦隊', '幽霊艦隊', 'Hạm đội ma', 'Flotte fantôme', 'Flota fantasma', 'Frota fantasma', 'Armada hantu', 'กองเรือผี', 'الأسطول الشبح'],
  ['침몰한 도시', 'Sunken City', '沉没之城', '沉沒之城', '沈んだ都市', 'Thành phố chìm', 'Cité engloutie', 'Ciudad hundida', 'Cidade submersa', 'Kota tenggelam', 'เมืองจมน้ำ', 'المدينة الغارقة'],
  ['소금 사막 섬', 'Salt Desert Isle', '盐漠岛', '鹽漠島', '塩の砂漠島', 'Đảo sa mạc muối', 'Île du désert de sel', 'Isla del desierto de sal', 'Ilha do deserto de sal', 'Pulau gurun garam', 'เกาะทะเลทรายเกลือ', 'جزيرة صحراء الملح'],
  ['거꾸로 선 등대', 'Upside-down Lighthouse', '倒立的灯塔', '倒立的燈塔', '逆さの灯台', 'Hải đăng lộn ngược', 'Phare à l\'envers', 'Faro invertido', 'Farol invertido', 'Mercusuar terbalik', 'ประภาคารกลับหัว', 'المنارة المقلوبة'],
  ['검은 배 조선소', 'Black Ship Yard', '黑船船坞', '黑船船塢', '黒い船の造船所', 'Xưởng thuyền đen', 'Chantier des navires noirs', 'Astillero negro', 'Estaleiro negro', 'Galangan kapal hitam', 'อู่เรือดำ', 'حوض السفن السوداء'],
  ['노예선', 'Prison Ship', '囚船', '囚船', '囚人船', 'Thuyền nô lệ', 'Navire-prison', 'Barco prisión', 'Navio-prisão', 'Kapal tawanan', 'เรือทาส', 'سفينة الأسرى'],
  ['산호 미궁', 'Coral Maze', '珊瑚迷宫', '珊瑚迷宮', '珊瑚の迷宮', 'Mê cung san hô', 'Labyrinthe de corail', 'Laberinto de coral', 'Labirinto de coral', 'Labirin karang', 'เขาวงกตปะการัง', 'متاهة المرجان'],
  ['바다 무당의 섬', 'Sea Shaman Isle', '海巫之岛', '海巫之島', '海の巫女の島', 'Đảo pháp sư biển', 'Île de la chamane marine', 'Isla de la chamana del mar', 'Ilha da xamã do mar', 'Pulau dukun laut', 'เกาะหมอผีทะเล', 'جزيرة كاهنة البحر'],
  ['해골 암초', 'Skull Reef', '骷髅暗礁', '骷髏暗礁', '髑髏の暗礁', 'Rạn san hô đầu lâu', 'Récif des crânes', 'Arrecife de calaveras', 'Recife das caveiras', 'Karang tengkorak', 'แนวหินหัวกะโหลก', 'شعاب الجماجم'],
  ['해적 왕의 무덤', 'Pirate King\'s Tomb', '海盗王之墓', '海盜王之墓', '海賊王の墓', 'Mộ vua hải tặc', 'Tombeau du roi pirate', 'Tumba del rey pirata', 'Túmulo do rei pirata', 'Makam raja bajak laut', 'สุสานราชาโจรสลัด', 'قبر ملك القراصنة'],
  ['안개 장벽', 'Wall of Fog', '雾墙', '霧牆', '霧の壁', 'Bức tường sương', 'Mur de brume', 'Muro de niebla', 'Muralha de névoa', 'Dinding kabut', 'กำแพงหมอก', 'جدار الضباب'],
  ['시체 운반선', 'Ships of the Dead', '运尸船', '運屍船', '死者の船', 'Thuyền chở xác', 'Navires des morts', 'Barcos de los muertos', 'Navios dos mortos', 'Kapal pengangkut mayat', 'เรือขนศพ', 'سفن الموتى'],
  ['검은 항구', 'Black Harbor', '黑港', '黑港', '黒い港', 'Cảng đen', 'Port noir', 'Puerto negro', 'Porto negro', 'Pelabuhan hitam', 'ท่าเรือดำ', 'الميناء الأسود'],
  ['등대 요새', 'Lighthouse Fortress', '灯塔要塞', '燈塔要塞', '灯台要塞', 'Pháo đài hải đăng', 'Forteresse du phare', 'Fortaleza del faro', 'Fortaleza do farol', 'Benteng mercusuar', 'ป้อมประภาคาร', 'قلعة المنارة'],
  ['역병 창고', 'Plague Warehouse', '瘟疫仓库', '瘟疫倉庫', '疫病の倉庫', 'Kho dịch bệnh', 'Entrepôt de la peste', 'Almacén de la plaga', 'Armazém da praga', 'Gudang wabah', 'โกดังโรคระบาด', 'مستودع الوباء'],
  ['제독의 기함', 'Admiral\'s Flagship', '提督旗舰', '提督旗艦', '提督の旗艦', 'Kỳ hạm của đô đốc', 'Vaisseau amiral', 'Buque insignia', 'Nau capitânia', 'Kapal bendera laksamana', 'เรือธงของพลเรือเอก', 'سفينة القيادة'],
  ['깊은 바다의 왕좌', 'Throne of the Deep', '深海王座', '深海王座', '深海の玉座', 'Ngai vàng biển sâu', 'Trône des abysses', 'Trono de las profundidades', 'Trono das profundezas', 'Takhta laut dalam', 'บัลลังก์ใต้ทะเลลึก', 'عرش الأعماق']
];
const NEWK = ['a3_current', 'catapult', 'a3_wind', 'a3_ship', 'a3_thief', 'coral', 'a3_shock', 'bear', 'windthief', 'windShift', 'sugwi', 'icecur', 'ship2', 'a3_admiral', 'crab', 'windcoral', 'beacon', 'shipthief', 'curcrab', 'coraljelly', 'mudang', 'gate', 'pirates', 'fog', 'shiprise', 'bridge', 'archers', 'jellyplague', 'mix', 'final'];
const NEWT = {
  current: T12('해류: 화살 방향으로 흐르는 물길. 흐름을 타면 빠르고 거스르면 느려요', 'Currents: flowing with the arrows is fast, against is slow', '海流：顺流快，逆流慢', '海流：順流快，逆流慢', '海流：流れに乗ると速く、逆らうと遅い', 'Hải lưu: xuôi dòng nhanh, ngược dòng chậm', 'Courants : avec le flux c\'est rapide, contre c\'est lent', 'Corrientes: a favor rápido, en contra lento', 'Correntes: a favor rápido, contra lento', 'Arus: searah cepat, melawan lambat', 'กระแสน้ำ: ตามกระแสเร็ว ทวนกระแสช้า', 'التيارات: مع التيار أسرع، ضده أبطأ'),
  catapult: T12('투석기가 열렸어요: 아주 멀리, 물 위 표적에 강해요(가까운 곳은 못 쏴요)', 'Catapult unlocked: very long range, strong on water (cannot hit close)', '投石机解锁：射程极远，对水上目标强', '投石機解鎖：射程極遠，對水上目標強', '投石機解放：とても遠く、水上に強い', 'Máy bắn đá: tầm rất xa, mạnh trên nước', 'Catapulte : très longue portée, forte sur l\'eau', 'Catapulta: alcance enorme, fuerte en el agua', 'Catapulta: alcance enorme, forte na água', 'Katapel: jarak sangat jauh, kuat di air', 'เครื่องยิงหิน: ระยะไกลมาก แรงบนน้ำ', 'المنجنيق: مدى بعيد جداً، قوي على الماء'),
  wind: T12('바람: 낮에 다음 밤 바람을 보고, 바람을 등진 쪽에 탑을', 'Wind: check tomorrow\'s wind and put towers on the upwind side', '风：看下一夜风向，把塔放在上风处', '風：看下一夜風向，把塔放在上風處', '風：次の夜の風を見て、風上に塔を', 'Gió: xem gió đêm tới, đặt tháp đầu gió', 'Vent : placez les tours au vent', 'Viento: torres a barlovento', 'Vento: torres a barlavento', 'Angin: taruh menara di arah datang angin', 'ลม: วางหอด้านต้นลม', 'الريح: ضع الأبراج في مهب الريح'),
  ship: T12('유령선: 물 위 점선 자리에 떠올라 좀비를 내려요. 멀리 쏘는 탑으로 가라앉혀요', 'Ghost ships rise at the dotted spots. Sink them with long-range towers', '幽灵船在虚线处浮现，用远程塔击沉', '幽靈船在虛線處浮現，用遠程塔擊沉', '幽霊船が点線の所に。遠距離の塔で沈めよう', 'Thuyền ma nổi ở chỗ chấm. Bắn chìm bằng tháp xa', 'Navires fantômes : coulez-les de loin', 'Barcos fantasma: húndelos desde lejos', 'Navios fantasmas: afunde de longe', 'Kapal hantu: tenggelamkan dari jauh', 'เรือผี: ยิงจมด้วยหอระยะไกล', 'سفن الأشباح: أغرقها بأبراج بعيدة المدى'),
  thief: T12('해적 좀비: 사당 앞에서 엽전을 훔쳐 달아나요. 막기 장수로 붙잡아요', 'Pirates steal coins at the shrine and flee. Hold them with blockers', '海盗在祠堂前偷钱逃跑，用阻挡武将抓住', '海盜在祠堂前偷錢逃跑，用阻擋武將抓住', '海賊が祠の前で銭を盗む。足止め武将で捕まえる', 'Hải tặc trộm tiền rồi chạy. Dùng tướng chặn', 'Pirates voleurs : bloquez-les', 'Piratas ladrones: bloquéalos', 'Piratas ladrões: bloqueie-os', 'Bajak laut pencuri: tahan mereka', 'โจรสลัดขโมยเงิน: ใช้ขุนพลขวาง', 'القراصنة يسرقون: احجزهم'),
  coral: T12('산호 골렘: 단단하고 둘레 적을 지켜요. 화력을 한곳에 모아요', 'Coral golems: tough and protect nearby foes. Focus your fire', '珊瑚魔像：坚硬且保护周围，集中火力', '珊瑚魔像：堅硬且保護周圍，集中火力', '珊瑚ゴーレム：硬く周りを守る。火力を集中', 'Golem san hô: cứng, bảo vệ đồng bọn. Dồn hỏa lực', 'Golems de corail : concentrez le feu', 'Gólems de coral: concentra el fuego', 'Golens de coral: concentre o fogo', 'Golem karang: pusatkan tembakan', 'โกเลมปะการัง: รวมพลังยิง', 'غولم المرجان: ركّز النيران'),
  shock: T12('해파리: 죽을 때 둘레 탑이 감전돼 멈춰요. 길과 탑 사이 한 칸 띄우기', 'Jellyfish stun nearby towers when they die. Leave a gap from the path', '水母死时电停周围塔，塔离路一格', '水母死時電停周圍塔，塔離路一格', 'クラゲは死ぬと近くの塔を止める。道から一マス離す', 'Sứa chết làm tháp gần tê liệt. Chừa một ô', 'Les méduses bloquent les tours proches', 'Las medusas paralizan torres cercanas', 'Águas-vivas paralisam torres próximas', 'Ubur-ubur melumpuhkan menara dekat', 'แมงกะพรุนตายแล้วหอใกล้หยุด', 'القناديل تشل الأبراج القريبة'),
  bear: T12('해류 + 거대 곰: 해류를 거슬러 오는 긴 길로', 'Currents and a giant bear: make it walk against the current', '海流+巨熊：让它逆流走长路', '海流+巨熊：讓它逆流走長路', '海流＋巨大熊：流れに逆らう長い道に', 'Hải lưu + gấu khổng lồ: bắt nó đi ngược dòng', 'Courants + ours : faites-le remonter', 'Corrientes + oso: que vaya contra corriente', 'Correntes + urso: faça-o ir contra', 'Arus + beruang: buat ia melawan arus', 'กระแส + หมียักษ์: ให้เดินทวนน้ำ', 'تيار + دب: اجعله يمشي ضد التيار'),
  windthief: T12('바람 + 해적: 바람 위쪽에 탑, 사당 앞에 막기 장수', 'Wind and pirates: upwind towers, a blocker at the shrine', '风+海盗：上风放塔，祠堂前放阻挡', '風+海盜：上風放塔，祠堂前放阻擋', '風＋海賊：風上に塔、祠の前に足止め', 'Gió + hải tặc: tháp đầu gió, tướng chặn ở miếu', 'Vent + pirates', 'Viento + piratas', 'Vento + piratas', 'Angin + bajak laut', 'ลม + โจรสลัด', 'ريح + قراصنة'),
  windShift: T12('폭풍: 밤 중에 바람이 바뀌어요. 탑을 사방에 고르게', 'Storm: the wind changes mid-night. Spread your towers', '暴风：夜里风向会变，塔要分散', '暴風：夜裡風向會變，塔要分散', '嵐：夜中に風が変わる。塔を散らそう', 'Bão: gió đổi giữa đêm. Rải tháp đều', 'Tempête : le vent change, dispersez les tours', 'Tormenta: el viento cambia, dispersa', 'Tempestade: o vento muda, espalhe', 'Badai: angin berubah, sebarkan menara', 'พายุ: ลมเปลี่ยนกลางคืน กระจายหอ', 'عاصفة: الريح تتغير، وزّع الأبراج'),
  sugwi: T12('물귀신: 물가에서 빨라지는 혼. 물가에 금줄을', 'Drowned spirits speed up by water. Rope the shoreline', '水鬼：在水边加速，在岸边拉禁绳', '水鬼：在水邊加速，在岸邊拉禁繩', '水鬼：水辺で速くなる。水辺に禁縄を', 'Ma nước nhanh hơn gần nước. Giăng dây ven bờ', 'Esprits noyés : cordez la rive', 'Espíritus ahogados: cuerda en la orilla', 'Espíritos afogados: corda na margem', 'Hantu air: pasang tali di tepi air', 'ผีน้ำ: ขึงเชือกริมน้ำ', 'أرواح غريقة: حبل على الشاطئ'),
  icecur: T12('빙판 + 해류: 둘 다 빨라요. 길을 길게', 'Ice and currents both speed them up. Make the path long', '冰面+海流都加速，路要长', '冰面+海流都加速，路要長', '氷と海流どちらも速い。道を長く', 'Băng và hải lưu đều nhanh. Kéo dài đường', 'Glace + courants : chemin long', 'Hielo + corrientes: camino largo', 'Gelo + correntes: caminho longo', 'Es + arus: jalan panjang', 'น้ำแข็ง + กระแส: ทางยาว', 'جليد + تيار: طريق طويل'),
  ship2: T12('유령선 둘: 사당 양쪽. 먼저 하나를 빨리', 'Two ghost ships on both sides. Sink one fast first', '两艘幽灵船：先快速击沉一艘', '兩艘幽靈船：先快速擊沉一艘', '幽霊船二隻：まず一隻を早く', 'Hai thuyền ma: đánh chìm một chiếc trước', 'Deux navires : coulez-en un vite', 'Dos barcos: hunde uno rápido', 'Dois navios: afunde um rápido', 'Dua kapal: tenggelamkan satu dulu', 'เรือผีสองลำ: จมลำแรกให้เร็ว', 'سفينتان: أغرق واحدة أولاً'),
  admiral: T12('수귀 제독 난입: 우두머리가 있는 동안 유령선을 계속 불러요', 'Admiral Drowned arrives: he keeps summoning ghost ships', '水鬼提督闯入：在场时不断召唤幽灵船', '水鬼提督闖入：在場時不斷召喚幽靈船', '水鬼提督乱入：いる間ずっと幽霊船を呼ぶ', 'Đô đốc Ma Nước: liên tục gọi thuyền ma', 'L\'amiral noyé invoque des navires', 'El almirante invoca barcos', 'O almirante invoca navios', 'Laksamana memanggil kapal hantu', 'พลเรือเอกผีน้ำเรียกเรือผี', 'الأميرال يستدعي السفن'),
  crab: T12('게 좀비: 방패 + 성벽을 갉아요. 처용이 다시 쌓기', 'Crab zombies: shielded and gnaw walls. Rebuild with Cheoyong', '螃蟹僵尸：有盾会啃墙，处容重建', '螃蟹殭屍：有盾會啃牆，處容重建', 'カニゾンビ：盾＋壁をかじる。処容で積み直す', 'Zombie cua: có khiên, gặm tường. Xây lại', 'Crabes : bouclier et rongent les murs', 'Cangrejos: escudo y roen muros', 'Caranguejos: escudo e roem muros', 'Kepiting: perisai dan gigit tembok', 'ปู: มีโล่ แทะกำแพง', 'سلطعون: درع ويقضم الأسوار'),
  windcoral: T12('바람 + 산호 골렘: 바람 위쪽에 화력을 모아요', 'Wind and coral golems: focus fire on the upwind side', '风+珊瑚魔像：上风集中火力', '風+珊瑚魔像：上風集中火力', '風＋珊瑚ゴーレム：風上に火力集中', 'Gió + golem: dồn hỏa lực đầu gió', 'Vent + golems', 'Viento + gólems', 'Vento + golens', 'Angin + golem', 'ลม + โกเลม', 'ريح + غولم'),
  beacon: T12('봉화대 지키기 + 해파리: 봉화대 둘레 탑은 한 칸 띄워서', 'Guard the beacons; keep towers a tile away from jellyfish paths', '守烽火台+水母：塔要隔一格', '守烽火台+水母：塔要隔一格', '烽火台を守る＋クラゲ：塔は一マス離す', 'Giữ đài lửa + sứa: tháp cách một ô', 'Gardez les phares', 'Protege las balizas', 'Proteja os faróis', 'Jaga suar', 'เฝ้าหอสัญญาณ', 'احرس المنارات'),
  shipthief: T12('유령선의 해적: 배에서 내린 해적이 엽전을 노려요', 'Pirates land from ghost ships and go for your coins', '幽灵船的海盗：下船后抢铜钱', '幽靈船的海盜：下船後搶銅錢', '幽霊船の海賊：降りて銭を狙う', 'Hải tặc từ thuyền ma nhắm tiền', 'Pirates débarqués', 'Piratas desembarcados', 'Piratas desembarcados', 'Bajak laut dari kapal', 'โจรสลัดจากเรือผี', 'قراصنة من السفن'),
  curcrab: T12('해류 + 게: 칸막이를 지켜요', 'Currents and crabs: keep your partitions intact', '海流+螃蟹：守住隔墙', '海流+螃蟹：守住隔牆', '海流＋カニ：仕切りを守る', 'Hải lưu + cua: giữ vách', 'Courants + crabes', 'Corrientes + cangrejos', 'Correntes + caranguejos', 'Arus + kepiting', 'กระแส + ปู', 'تيار + سلطعون'),
  coraljelly: T12('산호 미궁: 미로는 이미 있어요. 골렘과 해파리를 따로', 'Coral maze: the maze exists. Handle golems and jellyfish separately', '珊瑚迷宫：迷宫已在，分开处理', '珊瑚迷宮：迷宮已在，分開處理', '珊瑚の迷宮：迷路はある。別々に処理', 'Mê cung có sẵn: xử lý riêng golem và sứa', 'Labyrinthe existant', 'Laberinto existente', 'Labirinto existente', 'Labirin sudah ada', 'เขาวงกตมีอยู่แล้ว', 'المتاهة موجودة'),
  mudang: T12('바다 무당: 혼을 불러요. 섬 사이에 금줄 두 겹', 'Sea shaman summons spirits. Double rope between islands', '海巫召魂：岛间两层禁绳', '海巫召魂：島間兩層禁繩', '海の巫女が魂を呼ぶ。島の間に禁縄二重', 'Pháp sư biển gọi hồn. Hai lớp dây', 'La chamane invoque : double corde', 'La chamana invoca: doble cuerda', 'A xamã invoca: corda dupla', 'Dukun memanggil arwah: tali ganda', 'หมอผีเรียกวิญญาณ: เชือกสองชั้น', 'الكاهنة تستدعي: حبل مزدوج'),
  gate: T12('관문 — 해골 암초: 해류·바람·유령선·해파리·해적 모두', 'Gate — Skull Reef: currents, wind, ships, jellyfish and pirates', '关卡——骷髅暗礁：全部规则', '關卡——骷髏暗礁：全部規則', '関門——髑髏の暗礁：すべての規則', 'Cửa ải — Rạn đầu lâu: tất cả', 'Porte — Récif des crânes : tout', 'Puerta — Arrecife: todo', 'Portão — Recife: tudo', 'Gerbang — Karang tengkorak: semuanya', 'ด่าน — แนวหิน: ทุกอย่าง', 'البوابة — الشعاب: كل شيء'),
  pirates: T12('해적 왕의 무덤: 해적이 떼로. 사당 앞 막기 장수 둘', 'Pirate King\'s Tomb: pirate swarms. Two blockers at the shrine', '海盗王之墓：海盗成群，祠堂前两名阻挡', '海盜王之墓：海盜成群，祠堂前兩名阻擋', '海賊王の墓：海賊の群れ。祠の前に足止め二人', 'Bầy hải tặc: hai tướng chặn ở miếu', 'Nuées de pirates', 'Enjambre de piratas', 'Enxame de piratas', 'Kawanan bajak laut', 'ฝูงโจรสลัด', 'أسراب القراصنة'),
  fog: T12('안개 장벽 + 바람: 사거리가 줄어요. 바람 위쪽으로', 'Fog wall and wind: ranges shrink. Use the upwind side', '雾墙+风：射程缩短，放上风处', '霧牆+風：射程縮短，放上風處', '霧の壁＋風：射程が縮む。風上へ', 'Sương + gió: tầm bắn giảm. Đầu gió', 'Brume + vent', 'Niebla + viento', 'Névoa + vento', 'Kabut + angin', 'หมอก + ลม', 'ضباب + ريح'),
  shiprise: T12('시체 운반선: 배가 세 척, 늦게까지 버텨요. 같은 밤 둘 이상 가라앉혀요', 'Ships of the dead: three ships that stay longer. Sink two in one night', '运尸船：三艘且停留更久，同夜击沉两艘', '運屍船：三艘且停留更久，同夜擊沉兩艘', '死者の船：三隻で長く残る。一夜に二隻沈める', 'Ba thuyền ở lâu: đánh chìm hai chiếc', 'Trois navires tenaces', 'Tres barcos tenaces', 'Três navios teimosos', 'Tiga kapal bertahan', 'เรือสามลำอยู่นาน', 'ثلاث سفن عنيدة'),
  bridge: T12('부두 다리 + 해적: 다리 끝에서 막기', 'Pier bridges and pirates: block at the bridge ends', '码头桥+海盗：在桥尽头阻挡', '碼頭橋+海盜：在橋盡頭阻擋', '桟橋＋海賊：橋の先で止める', 'Cầu tàu + hải tặc: chặn ở đầu cầu', 'Pontons + pirates', 'Muelles + piratas', 'Píeres + piratas', 'Dermaga + bajak laut', 'ท่าเทียบ + โจรสลัด', 'أرصفة + قراصنة'),
  archers: T12('등대 요새: 흑염 궁수가 성벽을 쏴요. 다시 쌓기와 결계', 'Lighthouse fort: black archers shoot walls. Rebuild and use the ward', '灯塔要塞：黑焰弓手射墙，重建+结界', '燈塔要塞：黑焰弓手射牆，重建+結界', '灯台要塞：黒炎弓兵が壁を射る。積み直しと結界', 'Cung thủ đen bắn tường: xây lại', 'Archers noirs : reconstruisez', 'Arqueros negros: reconstruye', 'Arqueiros negros: reconstrua', 'Pemanah hitam: bangun ulang', 'นักธนูดำยิงกำแพง', 'رماة سود: أعد البناء'),
  jellyplague: T12('역병 창고: 해파리 + 역병 술사(탑 느림). 탑을 흩어서', 'Plague warehouse: jellyfish and plague mages slow towers. Spread out', '瘟疫仓库：水母+瘟疫术士，塔要分散', '瘟疫倉庫：水母+瘟疫術士，塔要分散', '疫病の倉庫：クラゲ＋疫病術師。塔を散らす', 'Sứa + pháp sư dịch: rải tháp', 'Méduses + mages', 'Medusas + magos', 'Águas-vivas + magos', 'Ubur-ubur + penyihir', 'แมงกะพรุน + หมอผี', 'قناديل + سحرة'),
  mix: T12('제독의 기함: 바람·해류·게가 한꺼번에', 'Admiral\'s flagship: wind, currents and crabs together', '提督旗舰：风、海流、螃蟹齐至', '提督旗艦：風、海流、螃蟹齊至', '提督の旗艦：風・海流・カニが一度に', 'Kỳ hạm: gió, hải lưu, cua', 'Vaisseau amiral : tout ensemble', 'Buque: todo junto', 'Capitânia: tudo junto', 'Kapal bendera: semuanya', 'เรือธง: ทุกอย่าง', 'سفينة القيادة: كل شيء'),
  final: T12('결전 — 수귀 제독: 소용돌이 해류 + 유령선. 투석기를 배 가까이', 'Final — Admiral Drowned: whirlpool and ghost ships. Catapults near the ships', '决战——水鬼提督：漩涡+幽灵船，投石机靠近船', '決戰——水鬼提督：漩渦+幽靈船，投石機靠近船', '決戦——水鬼提督：渦潮＋幽霊船。投石機を船の近くに', 'Quyết chiến — Đô đốc: xoáy nước và thuyền ma', 'Final — l\'amiral noyé', 'Final — el almirante', 'Final — o almirante', 'Final — laksamana', 'ศึกสุดท้าย — พลเรือเอก', 'النهائي — الأميرال')
};

const CH = {};
for (let n = 1; n <= 30; n++) { const c = C[n], rows = MAPS[n], E = entN(rows), nN = c.nN || 5;
  const o = { title: TTL[n - 1], newRule: NEWT[NEWK[n - 1]], map: rows, pieces: n % 2 ? ['I4', 'L'] : ['I4', 'T'], nights: gen(c.s, E, nN, c.gapK), boss: c.boss, rules: c.rules, star3: c.star3, theme: c.theme, heroN: 6, gold0: 340 + Math.round((n - 1) * 1.4), hp: 3.5, n: 1.2, bossHp: c.bossHp || 6400 + n * 120, live: n <= (W.SG_ACT3_LIVE || 30) };
  if (c.bossX) o.bossX = c.bossX; if (c.ships) o.ships = c.ships; if (c.shipLife) o.shipLife = c.shipLife; if (c.windShift) o.windShift = 1; if (c.feat) o.feat = c.feat; CH[n] = o; }
const TUNE = {1:{hp:1.44,n:1},2:{hp:1.43,n:1},3:{hp:4,n:1.25},4:{hp:1.94,n:1},5:{hp:1.64,n:1},6:{hp:1.73,n:1},7:{hp:4,n:1.897},8:{hp:4,n:1.661},9:{hp:1.93,n:1},10:{hp:2.19,n:1},11:{hp:3.5,n:1.838},12:{hp:1.59,n:1},13:{hp:2.17,n:1},14:{hp:1.33,n:1},15:{hp:3.19,n:1},16:{hp:3.41,n:1},17:{hp:0.85,n:1},18:{hp:1.21,n:1},19:{hp:3.5,n:1},20:{hp:1.78,n:1},21:{hp:1.42,n:1},22:{hp:1.51,n:1},23:{hp:1.74,n:1},24:{hp:3.5,n:1.212},25:{hp:1.04,n:1},26:{hp:0.91,n:1},27:{hp:3.5,n:1},28:{hp:2.15,n:1},29:{hp:0.88,n:1},30:{hp:0.99,n:1}};
for (const n in TUNE) if (CH[n]) Object.assign(CH[n], TUNE[n]);

function boot() { if (!glyphs()) return false; const S = SG(); for (let n = 1; n <= 30; n++) if (C[n].feat && S.FEAT) S.FEAT[60 + n] = Object.assign({}, S.FEAT[60 + n] || {}, C[n].feat);
  (W.SGACTQ = W.SGACTQ || []).push({ act: 3, theme: 'ferry', live: true, text: TX, enemies: ENEMIES, bosses: BOSSES, chapters: CH }); return true; }
if (!boot()) { let tries = 0; const iv = setInterval(() => { if (boot() || ++tries > 200) clearInterval(iv); }, 100); }
})();







