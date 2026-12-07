/* CV1 새 전투 '성벽과 금줄' (?sg=1 일 때만). 1막 1~3장 모험을 새 전투로 돌리고 결과는 JZB.onEnd 로 옛 결과 화면. battle.js·meta.js 는 그대로, JZB.start 를 감싸서 연결 */
(function () {
'use strict';
if (window.SGB) return;
const SG = window.SGD; if (!SG) return;
const T = (k, a, b) => (window.SGT ? window.SGT(k, a, b) : k), NM = s => (window.SGN ? window.SGN(s) : s);
const W = 720; let VH = 1280, OY = 0, SC = 1, DPR = 1;
const CS = 60, COLS = 12, ROWS = 15, GY = 150, SHR = { x: 360, y: 1105 };
const EXIT = [[5, ROWS - 1], [6, ROWS - 1]];
const cx = c => c * CS + CS / 2, cy = r => GY + r * CS + CS / 2, idx = (c, r) => r * COLS + c;
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }, rr = (a, b) => a + R() * (b - a);
let G = null, grid = null, FLOW = null, BAR = null, ENTR = [], NIGHTS = [];
const BOT = () => window.__sgBot || null, DUMB = () => !!(window.__sgBot && window.__sgBot.dumb);
const ui = {}; /* 화면 조각(p3 에서 채움): hint, upd, cards, end, layerDirty */
const hint = (s, t) => { if (ui.hint) ui.hint(s, t); };

/* ---------- 적 ---------- */
function EN(k) { return k === 'boss' ? G.bossDef : (SG.EN[k] || SG.EN.peasant); }
const sprOf = (k, d) => (k === 'boss' ? G.bossKey : (d && d.spr) || k);

/* ---------- 격자·길 ---------- */
function passable(c, r) { if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return false; const v = grid[idx(c, r)]; return v === 0 || v === 3; }
function bfs() { const d = new Int16Array(COLS * ROWS).fill(-1), q = []; for (const [c, r] of EXIT) if (passable(c, r)) { d[idx(c, r)] = 0; q.push(idx(c, r)); }
  for (let h = 0; h < q.length; h++) { const i = q[h], c = i % COLS, r = (i / COLS) | 0; for (const [dx, dy] of D4) { const nc = c + dx, nr = r + dy; if (!passable(nc, nr)) continue; const j = idx(nc, nr); if (d[j] >= 0) continue; d[j] = d[i] + 1; q.push(j); } } return d; }
const pathOK = d => ENTR.every(([c, r]) => d[idx(c, r)] > 0);
const pathLenSum = d => ENTR.reduce((a, [c, r]) => a + d[idx(c, r)], 0);
function segX(a, b, c, d) { const cr = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); const d1 = cr(c, d, a), d2 = cr(c, d, b), d3 = cr(a, b, c), d4 = cr(a, b, d); return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)); }
function distSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1; let t = ((px - ax) * dx + (py - ay) * dy) / L; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - dx * t, py - ay - dy * t); }
const stakeXY = i => ({ x: cx(i % COLS), y: cy((i / COLS) | 0) });
const cellXY = i => ({ x: cx(i % COLS), y: cy((i / COLS) | 0) });
function edgeRope(a, b) { const A = cellXY(a), B = cellXY(b); for (const r of G.ropes) { if (r.broken) continue; if (segX(A, B, stakeXY(r.a), stakeXY(r.b))) return r; } return null; }
/* 결계: 성벽과 끊기지 않은 금줄로 둘러싸여 입구·출구에서 줄을 넘지 않고는 못 닿는 빈 칸(한 덩어리 14칸까지) */
function calcBarrier() {
  const N = COLS * ROWS, seen = new Uint8Array(N), q = [];
  for (const [c, r] of ENTR.concat(EXIT)) if (passable(c, r)) { seen[idx(c, r)] = 1; q.push(idx(c, r)); }
  for (let h = 0; h < q.length; h++) { const i = q[h], c = i % COLS, r = (i / COLS) | 0; for (const [dx, dy] of D4) { const nc = c + dx, nr = r + dy; if (!passable(nc, nr)) continue; const j = idx(nc, nr); if (seen[j] || edgeRope(i, j)) continue; seen[j] = 1; q.push(j); } }
  BAR = new Uint8Array(N); let n = 0; const vis = new Uint8Array(N);
  for (let i0 = 0; i0 < N; i0++) { if (vis[i0] || seen[i0] || !passable(i0 % COLS, (i0 / COLS) | 0) || !(FLOW && FLOW[i0] >= 0)) continue; const comp = [i0]; vis[i0] = 1;
    for (let h = 0; h < comp.length; h++) { const i = comp[h], c = i % COLS, r = (i / COLS) | 0; for (const [dx, dy] of D4) { const nc = c + dx, nr = r + dy; if (!passable(nc, nr)) continue; const j = idx(nc, nr); if (vis[j] || seen[j] || edgeRope(i, j)) continue; vis[j] = 1; comp.push(j); } }
    if (comp.length <= 14) for (const i of comp) { BAR[i] = 1; n++; } }
  G.barN = n; G.st.barMax = Math.max(G.st.barMax, n); ui.layerDirty = 1;
}
function recalc() { FLOW = bfs(); calcBarrier(); ui.layerDirty = 1; }
function nextCell(e) { let best = null, bd = FLOW[idx(e.c, e.r)]; if (bd < 0) bd = 9999;
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const nc = e.c + dx, nr = e.r + dy; if (!passable(nc, nr)) continue; const v = FLOW[idx(nc, nr)]; if (v >= 0 && v < bd) { bd = v; best = [nc, nr]; } } return best; }

/* ---------- 성벽 조각 ---------- */
const SHAPES = { I2: [[0, 0], [1, 0]], I3: [[0, 0], [1, 0], [2, 0]], I4: [[0, 0], [1, 0], [2, 0], [3, 0]], L: [[0, 0], [0, 1], [0, 2], [1, 2]], J: [[1, 0], [1, 1], [1, 2], [0, 2]], T: [[0, 0], [1, 0], [2, 0], [1, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], O: [[0, 0], [1, 0], [0, 1], [1, 1]], ONG: [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1]] };
function rot(cells, n) { let c = cells; for (let i = 0; i < n; i++) c = c.map(([x, y]) => [-y, x]); const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); return c.map(([x, y]) => [x - mx, y - my]); }
const groundEn = e => { const d = EN(e.k); return !d.fly && !d.ghost; };
function canPlace(cells, c0, r0) {
  for (const [x, y] of cells) { const c = c0 + x, r = r0 + y; if (c < 0 || r < 1 || c >= COLS || r >= ROWS - 1) return false; const v = grid[idx(c, r)]; if (v === 1 || v === 2) return false;
    if (G.en.some(e => !e.dead && groundEn(e) && e.c === c && e.r === r)) return false; if (G.heroes.some(h => h.role !== 'range' && h.cell === idx(c, r))) return false; }
  const save = cells.map(([x, y]) => grid[idx(c0 + x, r0 + y)]); cells.forEach(([x, y]) => grid[idx(c0 + x, r0 + y)] = 1); const d = bfs(); const ok = pathOK(d); const L = ok ? pathLenSum(d) : 0; cells.forEach(([x, y], i) => grid[idx(c0 + x, r0 + y)] = save[i]); return ok ? L : false; }
function place(cells, c0, r0) { if (canPlace(cells, c0, r0) === false) { hint(T('h_noBlock'), 2); return false; }
  cells.forEach(([x, y]) => { const i = idx(c0 + x, r0 + y); grid[i] = 1; G.whp[i] = G.wallMax; burst(cx(c0 + x), cy(r0 + y), '#c9b28a', 5); }); recalc(); snd('place'); G.st.pieces++; G.shake = .12; return true; }
/* 누른 곳 둘레 5x5 에서 가장 가까운 놓을 수 있는 자리(자동 맞춤) */
function snapPlace(cells, px, py) { const w = Math.max(...cells.map(q => q[0])) + 1, h = Math.max(...cells.map(q => q[1])) + 1; const c0 = Math.round(px / CS - w / 2), r0 = Math.round((py - GY) / CS - h / 2); let best = null, bd = 1e9;
  for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const c = c0 + dc, r = r0 + dr; if (canPlace(cells, c, r) === false) continue; const d = dc * dc + dr * dr; if (d < bd) { bd = d; best = { c, r }; } } return best; }

/* ---------- 효과·소리(소리는 하나의 AudioContext 를 다시 씀, 같은 소리 70ms 안 겹침) ---------- */
const MAXFX = 160;
function burst(x, y, col, n) { if (!G) return; n = Math.min(n, ui.q === 0 ? 3 : n); for (let i = 0; i < n && G.fx.length < MAXFX; i++) G.fx.push({ k: 'p', x, y, vx: rr(-90, 90), vy: rr(-140, -20), t: 0, life: rr(.35, .7), col }); }
function fx(o) { if (G && G.fx.length < MAXFX) G.fx.push(o); }
let AC = null, MG = null; const sndT = {};
const SNDP = { place: [160, 80, .18, 'square', .2], crash: [120, 40, .3, 'sawtooth', .18], hit: [300, 120, .05, 'square', .04], boom: [90, 30, .3, 'sawtooth', .16], boss: [90, 40, .8, 'sawtooth', .22], win: [523, 1046, .6, 'triangle', .22], card: [660, 990, .12, 'triangle', .14], fix: [400, 700, .15, 'triangle', .16], tie: [520, 260, .18, 'triangle', .2], snap: [180, 60, .22, 'sawtooth', .16], ring: [700, 1400, .5, 'sine', .18], ult: [330, 990, .45, 'triangle', .22] };
function sfxOn() { try { if (BOT()) return false; const s = window.JZMeta && JZMeta.S; if (s && (s.sfx === 0 || s.sfx === false || s.mute)) return false; } catch (e) {} return true; }
function snd(type) { if (!sfxOn()) return; const now = performance.now(); if (now - (sndT[type] || 0) < 70) return; sndT[type] = now;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (!MG) { MG = AC.createGain(); MG.gain.value = .6; MG.connect(AC.destination); } } catch (e) { return; }
  const P = SNDP[type] || [440, 440, .1, 'sine', .1], t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(MG);
  o.type = P[3]; o.frequency.setValueAtTime(P[0], t); o.frequency.exponentialRampToValueAtTime(P[1], t + P[2]); g.gain.setValueAtTime(P[4], t); g.gain.exponentialRampToValueAtTime(.001, t + P[2]); o.start(t); o.stop(t + P[2] + .02); }
function log(k, v) { if (G.dec.length < 600) G.dec.push([Math.round(G.t * 10) / 10, k, v == null ? '' : v]); }
let SRC = 'etc', HC = null;
function hurt(e, v, col) { if (e.dead) return; v *= e.vuln || 1; { const dv = Math.min(v, Math.max(0, e.hp)); G.dmg[SRC] = (G.dmg[SRC] || 0) + dv; if (SRC === 'hero' && HC) HC.dd = (HC.dd || 0) + dv; } e.hp -= v; e.hitT = .1;
  if (e.hp <= 0) { const d = EN(e.k); e.dead = 1; G.st.kills++; G.gold += d.g; G.dance = Math.min(1, G.dance + .025); if (SRC === 'hero' && e.lastH) e.lastH.ult = Math.min(1, e.lastH.ult + .03);
    burst(e.x, e.y - 20, col || '#e8e0c8', 6); if (d.g) fx({ k: 'coin', x: e.x, y: e.y - 30, t: 0 }); if (d.boss) { G.over = 'win'; G.overT = 1.6; } } }

/* ---------- 말뚝·금줄 ---------- */
const stakesOn = () => G.night >= G.stakeN;
const ROPE_MAX = 280;
function buildStake(i, k, free) { if (G.tw[i] || G.sk[i] || grid[i] === 3 || G.heroes.some(h => h.cell === i)) return false; if (grid[i] !== 1 && grid[i] !== 2) return false;
  const c = free ? 0 : SG.STK[k].cost; if (G.gold < c) { hint(T('h_noGold'), 2); return false; } snap(); G.gold -= c; G.sk[i] = { k, cd: 0, rise: .3 }; G.st.stakes++; log('stake', k); snd('place'); const p = stakeXY(i); burst(p.x, p.y - 30, '#ffe7a0', 8);
  if (G.tut === 3) { G.tut = 4; hint(T('h_stake'), 7); } return true; }
const ropeLen = (a, b) => { const A = stakeXY(a), B = stakeXY(b); return Math.hypot(A.x - B.x, A.y - B.y); };
function addRope(a, b) { if (a === b || !G.sk[a] || !G.sk[b]) return false; if (G.ropes.some(r => (r.a === a && r.b === b) || (r.a === b && r.b === a))) return false; const L = ropeLen(a, b);
  if (L > ROPE_MAX) { hint(T('h_long'), 2); return false; } if (L > G.rope) { hint(T('h_noRope'), 2); return false; }
  snap(); G.rope -= L; const high = G.sk[a].k === 'sot' || G.sk[b].k === 'sot'; G.ropes.push({ a, b, L, hp: 200, max: 200, broken: false, high, glow: 0 }); G.st.ropes++; log('rope', a + '-' + b); snd('tie');
  const A = stakeXY(a), B = stakeXY(b); for (let k = 0; k <= 6; k++) burst(A.x + (B.x - A.x) * k / 6, A.y + (B.y - A.y) * k / 6 - 40, '#fff3c0', 2); calcBarrier();
  if (G.barN && !G.barHint) { G.barHint = 1; hint(T('h_bar'), 6); } else if (G.tut === 4) { G.tut = 5; hint(T('h_ghostRule'), 5); } return true; }
function breakRope(r) { if (r.broken) return; r.broken = true; r.hp = 0; G.st.cut++; snd('snap'); const A = stakeXY(r.a), B = stakeXY(r.b); burst((A.x + B.x) / 2, (A.y + B.y) / 2 - 40, '#d9b57a', 10); calcBarrier(); if (!G.cutHint) { G.cutHint = 1; hint(T('h_cut'), 5); } }
function retie(r, k) { if (!r.broken || !G.sk[r.a] || !G.sk[r.b] || G.sk[r.a].down || G.sk[r.b].down) return false; r.broken = false; r.hp = r.max * (k || .7); G.st.reties++; calcBarrier(); const A = stakeXY(r.a), B = stakeXY(r.b); burst((A.x + B.x) / 2, (A.y + B.y) / 2 - 40, '#fff3c0', 8); return true; }
function removeStake(i) { delete G.sk[i]; G.ropes = G.ropes.filter(r => r.a !== i && r.b !== i); }

/* ---------- 되돌리기(하루 한 번) ---------- */
function snap() { if (G.phase !== 'day') return; G.undo = JSON.stringify({ grid: Array.from(grid), whp: Array.from(G.whp), tw: G.tw, sk: G.sk, ropes: G.ropes, gold: G.gold, rope: G.rope, pieces: G.pieces, freeSot: G.freeSot, hc: G.heroes.map(h => h.cell) }); }
function doUndo() { if (!G.undo || G.undoLeft <= 0 || G.phase !== 'day') return; const o = JSON.parse(G.undo); grid = Uint8Array.from(o.grid); G.whp = Float32Array.from(o.whp); G.tw = o.tw; G.sk = o.sk; G.ropes = o.ropes; G.gold = o.gold; G.rope = o.rope; G.pieces = o.pieces; G.freeSot = o.freeSot;
  G.heroes.forEach((h, i) => { h.cell = o.hc[i]; if (h.cell != null) heroXY(h); }); G.undo = null; G.undoLeft--; G.st.undo++; G.cur = 0; G.rotN = 0; G.ghost = null; recalc(); log('undo'); snd('card'); if (ui.upd) ui.upd(); }

/* ---------- 탑 ---------- */
function buildTw(i, k) { if (G.tw[i] || G.sk[i] || grid[i] !== 1 || G.heroes.some(h => h.cell === i)) return false; if (G.gold < SG.TW[k].cost) { hint(T('h_noGold'), 2); return false; }
  snap(); G.gold -= SG.TW[k].cost; G.tw[i] = { k, lv: 1, cd: 0, ang: Math.PI / 2 }; G.st.towers++; log('tw', k); snd('place'); burst(cx(i % COLS), cy((i / COLS) | 0) - 30, '#ffe7a0', 8);
  if (G.tut === 1 || G.tut === 2) { G.tut = 2; } return true; }
const upCost = T0 => Math.round(SG.TW[T0.k].cost * (.7 + T0.lv * .5));
function upTw(i) { const T0 = G.tw[i]; if (!T0 || T0.lv >= 3) return false; const c = upCost(T0); if (G.gold < c) { hint(T('h_noGold'), 2); return false; } snap(); G.gold -= c; T0.lv++; G.st.ups++; log('up', T0.k + T0.lv); snd('fix'); fx({ k: 'pillar', x: cx(i % COLS), y: cy((i / COLS) | 0), t: 0, life: .5 }); return true; }
function breakWall(i) { if (grid[i] !== 1) return; grid[i] = 3; G.whp[i] = 0; G.st.broken++; const c = i % COLS, r = (i / COLS) | 0; delete G.tw[i];
  if (G.sk[i]) { G.sk[i].down = 1; G.ropes.forEach(rp => { if (rp.a === i || rp.b === i) breakRope(rp); }); }
  G.heroes.forEach(h => { if (h.cell === i && h.role === 'range') { h.cell = null; h.off = 1; } });
  burst(cx(c), cy(r), '#a08a60', 12); fx({ k: 'dust', x: cx(c), y: cy(r), t: 0 }); snd('crash'); G.shake = .2; recalc(); if (!G.bh) { G.bh = 1; hint(T('h_wall'), 5); } }


/* ---------- 장수 ---------- */
const HB = SG.HB || { block: { hp: 640, dmg: 44, rate: 1, rng: 90, hold: 3 }, range: { hp: 320, dmg: 26, rate: .8, rng: 260, hold: 0 }, support: { hp: 420, dmg: 16, rate: 1.2, rng: 220, hold: 0, heal: 16 } };
function compN(id) { const C = window.JZD && JZD.COMP && JZD.COMP[id]; return NM((C && C.n) || id); }
function compSpr(id) { const C = window.JZD && JZD.COMP && JZD.COMP[id]; return (C && C.spr) || id; }
function mkHero(id, ls) { const role = SG.roleOf(id), B = HB[role], lv = (ls && ls[0]) || 1, st = (ls && ls[1]) || 1, k = Math.min(2.2, 1 + .03 * (lv - 1) + .12 * (st - 1));
  return { id, role, spr: compSpr(id), n: compN(id), cell: null, x: SHR.x, y: SHR.y - 40, hp: B.hp * k, max: B.hp * k, dmg: B.dmg * k, rate: B.rate, rng: B.rng, hold: B.hold, heal: (B.heal || 0) * k, cd: 0, held: [], dead: 0, at: null, ang: Math.PI / 2, ult: .3, k }; }
function heroXY(h) { const p = cellXY(h.cell); h.x = p.x; h.y = p.y + (h.role === 'range' ? 0 : 10); }
function heroOK(h, i) { const c = i % COLS, r = (i / COLS) | 0; if (i == null || i < 0 || i >= COLS * ROWS) return false; if (G.heroes.some(o => o !== h && o.cell === i)) return false;
  if (h.role === 'block') return passable(c, r) && r >= 1 && r < ROWS - 1 && FLOW && FLOW[i] >= 0;
  if (h.role === 'range') return grid[i] === 1 && !G.tw[i] && !G.sk[i];
  return passable(c, r) && r >= 1 && FLOW && FLOW[i] >= 0 && ((BAR && BAR[i]) || r >= ROWS - 4); }
function putHero(h, i, why) { if (!heroOK(h, i)) { hint(T(h.role === 'block' ? 'h_pBlock' : h.role === 'range' ? 'h_pRange' : 'h_pSup', h.n), 2); return false; }
  h.cell = i; h.off = 0; heroXY(h); h.held.forEach(e => e.held = null); h.held = []; burst(h.x, h.y - 30, '#ffe7a0', 8); snd('place'); log(why || 'hero', h.id + '@' + i); return true; }
const SYN = () => SG.SYN || { tw: 1.35, held: 1.3, bar: 1.6, bond: 1.25 };
const supInBar = h => !!(h.cell != null && BAR && BAR[h.cell]);
function heroUlt(h) { if (G.phase !== 'night' || h.dead > 0 || h.ult < 1) return false; h.ult = 0; G.st.ult++; log('ult', h.id); snd('ult'); SRC = 'hero'; const k = h.k * G.heroK, x = h.cell == null ? SHR.x : h.x, y = h.cell == null ? SHR.y - 40 : h.y;
  if (h.role === 'block') { for (const e of G.en) if (!e.dead && groundEn(e) && Math.hypot(e.x - x, e.y - y) < 210) { hurt(e, (EN(e.k).boss ? 140 : 260) * k, '#9ff0ff'); e.stun = 2; } fx({ k: 'ring', x, y: y - 20, t: 0, life: .9, col: '160,230,255' }); G.shake = .3; }
  else if (h.role === 'range') { const L = G.en.filter(e => !e.dead && Math.hypot(e.x - x, e.y - y) < 460).sort((a, b) => b.hp - a.hp).slice(0, 14); L.forEach((e, n) => G.q.push({ t: n * .06, fn: () => { if (!e.dead) { SRC = 'hero'; hurt(e, 90 * k, '#ffd27a'); fx({ k: 'hit', x: e.x, y: e.y - 25, t: 0 }); } } })); fx({ k: 'ring', x, y: y - 40, t: 0, life: .6, col: '255,210,120' }); }
  else { for (let i = 0; i < grid.length; i++) if (grid[i] === 1) G.whp[i] = G.wallMax; G.ropes.forEach(r => { if (r.broken) retie(r, 1); else r.hp = r.max; }); G.heroes.forEach(o => { if (o.dead <= 0) o.hp = o.max; }); G.shr = Math.min(G.shrMax, G.shr + 12);
    for (const e of G.en) if (!e.dead && Math.hypot(e.x - x, e.y - y) < 300) e.slow = 3; fx({ k: 'ring', x, y: y - 20, t: 0, life: .9, col: '160,255,180' }); }
  return true; }

/* ---------- 판 시작 ---------- */
/* 가진 공격 기술(별 1 이상)만. 하나도 없으면 화륜·벼락 */
function ownedOf(cfg) { const all = SG.ownedSkills(Math.max(cfg.chapter | 0, 3), cfg.skillStars || {}), st = cfg.skillStars || {}, own = all.filter(o => (st[o.id] | 0) > 0); return own.length ? own : all.filter(o => o.id === 'k_hwaryun' || o.id === 'thunder'); }
function newGame(cfg) {
  const ch = cfg.chapter | 0, M = SG.MAPS[ch]; ENTR = M.entr; NIGHTS = SG.NIGHTS[ch]; seed = (cfg.seed || (Date.now() % 99991)) + 1;
  grid = new Uint8Array(COLS * ROWS); M.rocks.forEach(([c, r]) => grid[idx(c, r)] = 2);
  const C = (window.JZD && JZD.CHAPTERS && JZD.CHAPTERS[ch - 1]) || {}, bk = C.boss || 'mujang', guard = [1, .9, .8, .65][cfg.guardLv | 0] || 1;
  const sv = loadSv(), owned = ownedOf(cfg);
  let slots = (cfg.slots || sv.slots || []).filter(id => owned.some(o => o.id === id)); for (const o of owned.slice().sort((a, b) => b.star - a.star)) if (slots.length < 2 && slots.indexOf(o.id) < 0) slots.push(o.id);
  for (const d0 of ['k_hwaryun', 'thunder']) if (slots.length < 2 && slots.indexOf(d0) < 0) slots.push(d0);
  const pk = 1 + Math.min(.5, Math.max(0, ((cfg.heroLv | 0) || 1) - 1) * .015);
  const nPas = Object.keys(cfg.skillStars || {}).filter(id => { const s = (JZD.SKILLS || []).find(o => o.id === id); return s && s.kind !== 'atk'; }).length;
  G = { cfg, ch, t: 0, phase: 'day', night: 0, gold: Math.round(SG.K.gold0 * (cfg.retryLv ? 1.2 : 1)), rope: 0, ropeCap: 0, shr: 100 * (cfg.retryLv >= 2 ? 1.1 : 1), shrMax: 100 * (cfg.retryLv >= 2 ? 1.1 : 1),
    en: [], tw: {}, sk: {}, ropes: [], whp: new Float32Array(COLS * ROWS), wallMax: 160, fx: [], pr: [], spawns: [], q: [], zones: [], dec: [], barN: 0, guard, pk, pas: 1 + Math.min(.2, nPas * .02),
    st: { pieces: 0, towers: 0, ups: 0, fixes: 0, cards: 0, kills: 0, leak: 0, broken: 0, dance: 0, stakes: 0, ropes: 0, reties: 0, cut: 0, undo: 0, barMax: 0, skill: 0, ult: 0, flag: 0 }, dmg: {},
    p: { x: 360, y: 1000, tx: 360, ty: 1000, ang: Math.PI / 2, cd: 0, dmg: 8 * pk, rate: .6, range: 190, at: null, job: null, jt: 0, moving: 0 }, dance: 0, pieces: M.pieces.slice(), cur: 0, rotN: 0, ghost: null, sel: null, shake: 0,
    twK: 1, heroK: 1, undo: null, undoLeft: 1, freeSot: 0, aim: null, flagCd: 0, stakeN: SG.STAKE_N[ch], startT: performance.now(), slots,
    skl: slots.map(id => { const o = owned.find(q => q.id === id), star = o ? o.star : Math.max(1, (cfg.skillStars || {})[id] | 0 || 1), arch = SG.archOf(id), A = SG.ARCH[arch]; return { id, arch, star, cd: 0, max: A.cd, k: (1 + .15 * (star - 1)) * pk, evo: 0 }; }),
    bossKey: bk, bossDef: { hp: SG.K.boss[ch] * guard, sp: bk === 'ztiger' ? 34 : 26, sd: 999, g: 0, r: 24, boss: 1, siege: 1, h: SG.BOSSH[bk] || 150 },
    heroes: [] };
  const comps = (cfg.companions || []).slice(0, 2); if (!comps.length) comps.push('honggildong');
  G.heroes = comps.map(id => mkHero(id, (cfg.heroLS || {})[id]));
  M.walls.forEach(([c, r]) => { grid[idx(c, r)] = 1; G.whp[idx(c, r)] = G.wallMax; });
  if (G.stakeN === 0) { G.rope = G.ropeCap = SG.ROPE0[ch]; G.freeSot = SG.SOT0[ch]; }
  recalc();
  const tutDone = (sv.tut | 0) >= 9; G.tut = tutDone && ch > 1 ? 0 : 1;
  /* 지난번 장수 자리(같은 장) */
  const posts = (sv.posts || {})[ch] || {}; G.heroes.forEach(h => { const i = posts[h.id]; if (i != null && heroOK(h, i)) { h.cell = i; heroXY(h); } });
  if (G.tut) hint(T('h_start'), 8); else if (G.stakeN === 0) hint(T('h_ghost'), 7);
  log('start', ch);
}

/* ---------- 밤 ---------- */
function startNight() { if (G.phase !== 'day') return false; if (G.pieces.length && !BOT()) { hint(T('h_left'), 2); return false; }
  G.pieces = []; G.phase = 'night'; G.undo = null; G.ghost = null; G.sel = null; log('night', G.night + 1); G.nightT0 = G.t;
  const nK = SG.K.n[G.ch] || 1;
  G.spawns = NIGHTS[G.night].map(([ei, k, n, gap]) => ({ ei, k, n: k === 'boss' ? 1 : Math.max(1, Math.round(n * nK * (G.night ? 1.5 : 1.2))), gap: gap * 1.3, t: k === 'boss' ? 6 : rr(0, 1.5) }));
  const hasBoss = NIGHTS[G.night].some(s => s[1] === 'boss'); snd(hasBoss ? 'boss' : 'place'); hint(hasBoss ? T('h_boss') : '', hasBoss ? 5 : .1);
  saveSv(o => { o.posts = o.posts || {}; o.posts[G.ch] = {}; G.heroes.forEach(h => { if (h.cell != null) o.posts[G.ch][h.id] = h.cell; }); });
  if (ui.upd) ui.upd(); return true; }
function spawn(k, ei) { const d = EN(k), hpK = d.boss ? 1 : (SG.K.hp[G.ch] || 1) * (1.15 + G.night * .3) * G.guard, [c, r] = ENTR[ei];
  const e = { k, c, r, x: cx(c) + rr(-8, 8), y: GY - 30, hp: d.hp * hpK, max: d.hp * hpK, sp: d.sp * rr(.92, 1.08), t: R() * 9, at: null, slow: 0, stun: 0, hitT: 0, dead: 0, ang: Math.PI / 2, tgt: null, smash: null, blk: null, zapped: [] };
  if (d.boss) { e.smT = 4; e.cutT = 6; snd('boss'); } G.en.push(e); }
function sendP(job, x, y) { G.p.job = job; G.p.jt = 0; G.p.tx = x; G.p.ty = y; }
function sendFix(i) { if (G.gold < 10) { hint(T('h_noGold'), 2); return; } G.gold -= 10; sendP({ k: 'wall', i }, cx(i % COLS), cy((i / COLS) | 0) + 20); log('sendFix', i); }
function sendRetie(r) { if (!G.sk[r.a] || !G.sk[r.b] || G.sk[r.a].down || G.sk[r.b].down) { hint(T('h_needWall'), 2); return; } const A = stakeXY(r.a), B = stakeXY(r.b); sendP({ k: 'rope', r }, (A.x + B.x) / 2, (A.y + B.y) / 2 + 10); log('sendRetie'); }
function pJob(dt) { const p = G.p, j = p.job; if (!j || Math.hypot(p.x - p.tx, p.y - p.ty) >= 30) return; p.jt += dt; if (p.jt <= .8) return; p.jt = 0; p.job = null;
  if (j.k === 'wall' && grid[j.i] === 3) { const c = j.i % COLS, r = (j.i / COLS) | 0; if (G.en.some(e => !e.dead && groundEn(e) && e.c === c && e.r === r) || G.heroes.some(h => h.cell === j.i && h.role !== 'range')) { p.job = j; p.jt = .5; return; }
    grid[j.i] = 1; G.whp[j.i] = G.wallMax * .8; FLOW = bfs(); if (!pathOK(FLOW)) { grid[j.i] = 3; recalc(); hint(T('h_noPath'), 2); return; } if (G.sk[j.i]) G.sk[j.i].down = 0; recalc(); G.st.fixes++; log('fix'); snd('fix'); burst(cx(c), cy(r), '#fff3c0', 8); }
  else if (j.k === 'rope' && retie(j.r)) { log('retie'); snd('tie'); } }
function endNight() { G.phase = 'card'; G.night++; const inc = 55 + G.night * 15; G.gold += inc; log('dawn', 'shr' + Math.round(G.shr) + ' +' + inc);
  for (let i = 0; i < grid.length; i++) if (grid[i] === 1) G.whp[i] = G.wallMax; for (const r of G.ropes) if (!r.broken) r.hp = r.max;
  G.heroes.forEach(h => { if (h.dead > 0) { h.dead = 0; } h.hp = h.max; h.held = []; });
  if (G.night >= NIGHTS.length) { G.over = 'win'; G.overT = .5; return; }
  G.ghostGift = 0; if (G.night === G.stakeN) { G.rope += SG.ROPE0[G.ch]; G.ropeCap += SG.ROPE0[G.ch]; G.freeSot += SG.SOT0[G.ch]; G.ghostGift = 1; } else if (G.night > G.stakeN) { G.rope += 220; G.ropeCap += 220; }
  showCards(); }
function useDance() { if (G.dance < 1 || G.phase !== 'night') return false; G.dance = 0; G.st.dance++; log('dance'); snd('ring'); SRC = 'skill';
  for (let i = 0; i < grid.length; i++) if (grid[i] === 3 && !G.en.some(e => !e.dead && groundEn(e) && idx(e.c, e.r) === i)) { grid[i] = 1; G.whp[i] = G.wallMax; if (G.sk[i]) G.sk[i].down = 0; }
  FLOW = bfs(); if (!pathOK(FLOW)) { for (let i = 0; i < grid.length && !pathOK(FLOW); i++) if (grid[i] === 1 && !G.tw[i] && !G.sk[i] && !G.heroes.some(h => h.cell === i)) { grid[i] = 3; FLOW = bfs(); } }
  for (const r of G.ropes) if (G.sk[r.a] && G.sk[r.b]) { r.broken = false; r.hp = r.max; } recalc();
  for (const e of G.en) if (!e.dead && Math.hypot(e.x - G.p.x, e.y - G.p.y) < 340) { hurt(e, EN(e.k).boss ? 150 : 60, '#ffe27a'); e.stun = 1.5; } fx({ k: 'ring', x: G.p.x, y: G.p.y - 30, t: 0, life: .9 }); G.shake = .3; return true; }

/* ---------- 처용 기술(누르는 기술 2칸) ---------- */
function castSkill(si, x, y) { const s = G.skl[si]; if (!s || s.cd > 0 || G.phase !== 'night') return false; const A = SG.ARCH[s.arch], k = s.k * G.pas; s.cd = s.max; G.st.skill++; log('skill', s.id); SRC = 'skill';
  const live = r0 => G.en.filter(e => !e.dead && Math.hypot(e.x - x, e.y - y) < r0); const gh = (e, m) => (EN(e.k).ghost ? m : 1);
  switch (s.arch) {
    case 'zone': G.zones.push({ x, y, r: A.r, t: A.t, dps: A.dps * k, col: '255,110,40' }); snd('boom'); break;
    case 'vine': G.zones.push({ x, y, r: A.r, t: A.t, dps: A.dps * k, col: '110,210,100', stun: A.stun }); snd('tie'); break;
    case 'bolt': live(A.r).sort((a, b) => b.hp - a.hp).slice(0, A.n).forEach(e => { hurt(e, A.dmg * k * gh(e, A.ghost), '#ffe27a'); e.slow = 1.5; fx({ k: 'zap', x: e.x, y: e.y - 30, t: 0 }); }); snd('ring'); break;
    case 'frost': live(A.r).forEach(e => { hurt(e, A.dmg * k, '#bfefff'); e.slow = A.slow; }); snd('ring'); break;
    case 'holy': live(A.r).forEach(e => hurt(e, A.dmg * k * gh(e, A.ghost), '#fff2a8')); G.ropes.forEach(r => { const P = stakeXY(r.a), Q = stakeXY(r.b); if (r.broken && Math.hypot((P.x + Q.x) / 2 - x, (P.y + Q.y) / 2 - y) < 200) retie(r, .8); }); fx({ k: 'pillar', x, y, t: 0, life: .6 }); snd('fix'); break;
    case 'blade': for (let n = 0; n < A.hits; n++) G.q.push({ t: n * .3, fn: () => { SRC = 'skill'; live(A.r).forEach(e => hurt(e, A.dmg * k, '#dfe6f5')); fx({ k: 'ring', x, y, t: 0, life: .35, col: '220,230,250' }); } }); snd('hit'); break;
    case 'gust': live(A.r).forEach(e => { hurt(e, A.dmg * k, '#c8ffe0'); if (EN(e.k).boss) return; if (!groundEn(e)) { e.y = Math.max(GY - 20, e.y - 120); e.blk = null; return; }
      for (let n = 0; n < A.push; n++) { let b = null, bv = FLOW[idx(e.c, e.r)]; for (const [dx, dy] of D4) { const nc = e.c + dx, nr = e.r + dy; if (!passable(nc, nr)) continue; const v = FLOW[idx(nc, nr)]; if (v > bv) { bv = v; b = [nc, nr]; } } if (!b) break; e.c = b[0]; e.r = b[1]; }
      e.x = cx(e.c); e.y = cy(e.r); e.tgt = null; e.smash = null; if (e.held) { e.held.held = e.held.held.filter(q => q !== e); e.held = null; } }); fx({ k: 'ring', x, y, t: 0, life: .5, col: '170,240,200' }); snd('boom'); break;
    case 'chain': live(A.r).forEach(e => { hurt(e, A.dmg * k * gh(e, A.ghost), '#d0a0ff'); e.stun = EN(e.k).boss ? 1 : A.stun; }); snd('snap'); break;
    case 'meteor': fx({ k: 'fall', x, y, t: 0, life: .6 }); G.q.push({ t: .6, fn: () => { SRC = 'skill'; live(A.r).forEach(e => hurt(e, A.dmg * k, '#ff8a3a')); fx({ k: 'boom', x, y, t: 0 }); G.shake = .25; snd('boom'); } }); break;
    case 'beam': { const px = G.p.x, py = G.p.y - 40, L = Math.hypot(x - px, y - py) || 1, ex = px + (x - px) / L * 700, ey = py + (y - py) / L * 700; for (const e of G.en) if (!e.dead && distSeg(e.x, e.y - 25, px, py, ex, ey) < A.w) hurt(e, A.dmg * k, '#9ef0ff'); fx({ k: 'beam', x: px, y: py, x2: ex, y2: ey, t: 0, life: .3, col: '160,240,255', w: 16 }); snd('ring'); break; }
    case 'homing': { const L = G.en.filter(e => !e.dead && Math.hypot(e.x - x, e.y - y) < 300).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)); for (let n = 0; n < A.n && L.length; n++) G.pr.push({ x: G.p.x, y: G.p.y - 60, tg: L[n % L.length], sp: 520, dmg: A.dmg * k, k: 'soul', r: 0, src: 'skill' }); snd('hit'); break; }
  }
  if (G.tut && !G.skHint) G.skHint = 1; G.shake = Math.max(G.shake, .12); return true; }

/* ---------- 새벽 카드(한 번) ---------- */
function bonusList() { const L = [{ id: 'gold', n: T('b_gold'), f: () => G.gold += 60 }, { id: 'wall', n: T('b_wall'), f: () => { G.wallMax *= 1.4; for (let i = 0; i < grid.length; i++) if (grid[i] === 1) G.whp[i] = G.wallMax; } }, { id: 'tw', n: T('b_tw'), f: () => G.twK *= 1.25 }, { id: 'hero', n: T('b_hero'), f: () => { G.heroK *= 1.35; G.heroes.forEach(h => { h.max *= 1.35; h.hp = h.max; }); } }];
  if (stakesOn() || G.night >= G.stakeN) L.push({ id: 'rope', n: T('b_rope'), f: () => { G.rope += 200; G.ropeCap += 200; } }, { id: 'sot', n: T('b_sot'), f: () => G.freeSot++ });
  G.skl.forEach(s => { const nm = skName(s.id); if (s.star >= 3 && !s.evo && G.night >= 2) L.push({ id: 'evo_' + s.id, n: T('b_evo', nm), f: () => { s.evo = 1; s.k *= 1.6; s.max *= .8; } }); else L.push({ id: 'sk_' + s.id, n: T('b_sk', nm), f: () => { s.k *= 1.4; s.max *= .9; } }); });
  return L; }
function skName(id) { const s = (window.JZD && JZD.SKILLS || []).find(o => o.id === id); return NM((s && s.n) || id); }
function showCards() { const keys = Object.keys(SHAPES), pool = bonusList(), offer = []; let g = 0;
  while (offer.length < 3 && g++ < 50) { const k = keys[(R() * keys.length) | 0]; if (offer.some(o => o.s === k)) continue; let b; do { b = pool[(R() * pool.length) | 0]; } while (offer.some(o => o.b.id === b.id) && pool.length > 3 && g++ < 60); offer.push({ s: k, b }); }
  G.offer = offer; if (ui.cards) ui.cards(offer); }
function pickCard(i) { if (G.phase !== 'card' || !G.offer) return; const o = G.offer[i] || G.offer[0]; o.b.f(); G.pieces = [o.s, ['I2', 'I3'][(R() * 2) | 0]]; G.cur = 0; G.rotN = 0; G.st.cards++; G.undoLeft = 1; G.undo = null; log('card', o.s + '+' + o.b.id); snd('card');
  G.phase = 'day'; G.offer = null; G.heroes.forEach(h => { if (h.cell != null && !heroOK(h, h.cell)) { const c0 = h.cell; h.cell = null; if (heroOK(h, c0)) h.cell = c0; } });
  if (G.night === G.stakeN) { G.tut = G.tut ? 3 : 0; hint(T('h_ghost'), 9); } else prevHint(); if (ui.upd) ui.upd(); if (ui.cardsClose) ui.cardsClose(); }
function prevHint() { const nx = NIGHTS[G.night]; if (!nx) return; const nm = ENTR.length === 2 ? [T('left'), T('right')] : [T('left'), T('mid'), T('right')], s = {};
  nx.forEach(([ei, k, n]) => { const d = k === 'boss' ? null : (window.JZD && JZD.EN[k]); (s[nm[ei]] = s[nm[ei]] || []).push(NM(k === 'boss' ? ((JZD.EN[G.bossKey] || {}).n || '') : (d && d.n) || k) + (k === 'boss' ? '' : ' ' + n)); });
  hint(T('nextN') + ' — ' + Object.entries(s).map(([k, v]) => k + ': ' + v.join(', ')).join(' / '), 8); }


/* ---------- 저장(sg_v1). 처음 쓰기 전 옛 저장 jz_save 를 sg_bak_pre 로 한 번 복사 ---------- */
function loadSv() { try { return JSON.parse(localStorage.getItem('sg_v1') || '{}') || {}; } catch (e) { return {}; } }
function saveSv(fn) { try { if (!localStorage.getItem('sg_bak_pre')) { const s = localStorage.getItem('jz_save'); localStorage.setItem('sg_bak_pre', s ? s : '{}'); } const o = loadSv(); fn(o); o.at = Date.now(); localStorage.setItem('sg_v1', JSON.stringify(o)); } catch (e) {} }

/* ---------- 한 틀 진행 ---------- */
function update(dt) {
  if (!G) return;
  if (G.over) { G.overT -= dt; if (G.overT <= 0 && !G.shown) { G.shown = 1; finish(); } return; }
  if (G.paused) return; if (G.phase === 'card' || G.phase === 'prep') { if (window.__sgBot) botTick(dt); return; }
  G.t += dt;
  for (const q of G.q) { q.t -= dt; if (q.t <= 0) { q.done = 1; try { q.fn(); } catch (e) {} } } if (G.q.length) G.q = G.q.filter(q => !q.done);
  const p = G.p, dx = p.tx - p.x, dy = p.ty - p.y, dd = Math.hypot(dx, dy); p.moving = dd > 4; if (p.moving) { const s = Math.min(dd, 250 * dt); p.x += dx / dd * s; p.y += dy / dd * s; p.ang = Math.atan2(dy, dx); }
  pJob(dt);
  if (G.phase === 'night') nightTick(dt);
  for (const q of G.pr) { SRC = q.src || (q.k === 'fan' ? 'player' : 'building'); const t = q.tg, tx = t.x, ty = t.y - 25, a = Math.atan2(ty - q.y, tx - q.x), s = q.sp * dt; q.r = a;
    if (Math.hypot(tx - q.x, ty - q.y) < s + 8 || t.dead) { if (!t.dead || q.splash) { if (q.splash) { for (const e of G.en) if (!e.dead && groundEn(e) && Math.hypot(e.x - tx, e.y - ty) < q.splash) hurt(e, q.dmg * (e.held ? SYN().held : 1), '#ffb070'); fx({ k: 'boom', x: tx, y: ty, t: 0 }); snd('boom'); } else { if (q.h) t.lastH = q.h; HC = q.h || null; hurt(t, q.dmg); HC = null; fx({ k: 'hit', x: tx, y: ty, t: 0 }); } } q.done = 1; }
    else { q.x += Math.cos(a) * s; q.y += Math.sin(a) * s; } }
  if (G.pr.length) G.pr = G.pr.filter(q => !q.done);
  for (const f of G.fx) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; } } G.fx = G.fx.filter(f => f.t < (f.life || .6));
  for (const r of G.ropes) if (r.glow > 0) r.glow -= dt; for (const i in G.sk) if (G.sk[i].rise > 0) G.sk[i].rise -= dt;
  if (G.shake > 0) G.shake -= dt;
  if (window.__sgBot && G && !G.over) botTick(dt);
}
function nightTick(dt) {
  for (const s of G.spawns) { if (s.n <= 0) continue; s.t -= dt; if (s.t <= 0) { spawn(s.k, s.ei); s.n--; s.t = s.gap; } }
  G.dance = Math.min(1, G.dance + dt / 90);
  for (const e of G.en) enemyTick(e, dt);
  /* 지원 장수 둘레(결계 안이면 x1.6) */
  const sups = []; for (const h of G.heroes) if (h.role === 'support' && h.dead <= 0) { const b = supInBar(h) ? SYN().bar : 1, x = h.cell == null ? SHR.x : h.x, y = h.cell == null ? SHR.y - 40 : h.y; sups.push({ x, y, rad: (h.cell == null ? 110 : 150) * b, eff: b, h }); }
  for (const s of sups) { const hk = s.h.heal * s.eff * G.heroK * dt / 16;
    for (let i = 0; i < grid.length; i++) if (grid[i] === 1 && G.whp[i] < G.wallMax) { const P = cellXY(i); if (Math.hypot(P.x - s.x, P.y - s.y) < s.rad) G.whp[i] = Math.min(G.wallMax, G.whp[i] + 10 * hk); }
    for (const r of G.ropes) if (!r.broken && r.hp < r.max) { const A = stakeXY(r.a), B = stakeXY(r.b); if (Math.hypot((A.x + B.x) / 2 - s.x, (A.y + B.y) / 2 - s.y) < s.rad) r.hp = Math.min(r.max, r.hp + 8 * hk); }
    for (const o of G.heroes) if (o.dead <= 0 && o.cell != null && Math.hypot(o.x - s.x, o.y - s.y) < s.rad) o.hp = Math.min(o.max, o.hp + 14 * hk);
    if (Math.hypot(SHR.x - s.x, SHR.y - 40 - s.y) < s.rad + 60) G.shr = Math.min(G.shrMax, G.shr + .08 * hk); }
  /* 탑 */
  for (const i in G.tw) { const T0 = G.tw[i], D = SG.TW[T0.k], c0 = i % COLS, r0 = (i / COLS) | 0, tx = cx(c0), ty = cy(r0); T0.cd -= dt; if (T0.cd > 0) continue; const rg = D.rng * (1 + .1 * (T0.lv - 1));
    const bk = BAR && D4.some(([a, b]) => { const c = c0 + a, r = r0 + b; return c >= 0 && r >= 0 && c < COLS && r < ROWS && BAR[idx(c, r)]; }) ? 1.4 : 1; T0.bar = bk > 1;
    let tg = null, bd = 1e9; for (const e of G.en) { if (e.dead) continue; const d = EN(e.k); if ((d.fly || d.ghost) && !D.air) continue; if (Math.abs(e.x - tx) > rg || Math.abs(e.y - ty) > rg) continue; if (Math.hypot(e.x - tx, e.y - ty) > rg) continue; const prog = (d.fly || d.ghost) ? 1000 - e.y : (FLOW[idx(e.c, Math.max(0, e.r))] || 0); if (prog < bd) { bd = prog; tg = e; } }
    if (!tg) continue;
    const yk = G.heroes.some(h => h.role === 'range' && h.cell != null && h.dead <= 0 && Math.abs((h.cell % COLS) - c0) <= 1 && Math.abs(((h.cell / COLS) | 0) - r0) <= 1) ? SYN().tw : 1; T0.yk = yk > 1;
    let sk = 1; for (const s of sups) if (Math.hypot(s.x - tx, s.y - ty) < s.rad) sk = Math.max(sk, 1 + (SYN().sup || .15) * s.eff); T0.sup = sk > 1;
    T0.cd = D.rate / G.pas; T0.ang = Math.atan2(tg.y - ty, tg.x - tx);
    G.pr.push({ x: tx, y: ty - (T0.k === 'arrow' ? 80 : 40), tg, sp: T0.k === 'cannon' ? 420 : 700, dmg: D.dmg * G.twK * bk * yk * sk * (1 + .6 * (T0.lv - 1)) * (EN(tg.k).ghost ? .5 : 1) * (tg.held && !D.splash ? SYN().held : 1), k: T0.k, splash: D.splash, r: 0 }); }
  /* 장수 */
  G.flagCd = Math.max(0, G.flagCd - dt);
  for (const h of G.heroes) heroTick(h, dt);
  /* 불바다·덩굴 */
  SRC = 'skill'; for (const z of G.zones) { z.t -= dt; for (const e of G.en) if (!e.dead && groundEn(e) && Math.hypot(e.x - z.x, e.y - z.y) < z.r) { hurt(e, z.dps * dt, z.stun ? '#8fe07a' : '#ff8a3a'); if (z.stun && !e.vined) { e.vined = 1; e.stun = Math.max(e.stun, z.stun); } } } if (G.zones.length) G.zones = G.zones.filter(z => z.t > 0);
  for (const s of G.skl) s.cd = Math.max(0, s.cd - dt);
  /* 말뚝: 장승 = 자기 줄에 막힌 혼·줄 둘레 몸 좀비, 솟대 = 하늘·혼 */
  SRC = 'building'; for (const i in G.sk) { const s = G.sk[i]; if (s.down) continue; s.cd -= dt; if (s.cd > 0) continue; const P = stakeXY(+i), mine = G.ropes.filter(r => !r.broken && (r.a == i || r.b == i)); let tg = null, bd = s.k === 'sot' ? 230 : 200;
    for (const e of G.en) { if (e.dead) continue; const d = EN(e.k); let okT; if (s.k === 'sot') okT = d.fly || d.ghost; else okT = (e.blk && mine.includes(e.blk)) || (e.chop && mine.includes(e.chop)) || mine.some(r => { const A = stakeXY(r.a), B = stakeXY(r.b); return distSeg(e.x, e.y, A.x, A.y, B.x, B.y) < 50; }); if (!okT) continue; const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < bd) { bd = q; tg = e; } }
    if (tg) { s.cd = .6; hurt(tg, (s.k === 'sot' ? 16 : 18) * G.twK, s.k === 'sot' ? '#d0b0ff' : '#ff9a7a'); fx({ k: 'beam', x: P.x, y: P.y - 62, x2: tg.x, y2: tg.y - 30, t: 0, life: .18, col: s.k === 'sot' ? '200,160,255' : '255,90,60' }); } }
  /* 처용 자동 공격 */
  const p = G.p; p.cd -= dt; if (p.cd <= 0) { let tg = null, bd = p.range; for (const e of G.en) { if (e.dead) continue; const d2 = Math.hypot(e.x - p.x, e.y - p.y); if (d2 < bd) { bd = d2; tg = e; } } if (tg) { p.cd = p.rate; G.pr.push({ x: p.x, y: p.y - 60, tg, sp: 620, dmg: p.dmg, k: 'fan', r: 0, src: 'player' }); p.at = 0; if (!p.moving) p.ang = Math.atan2(tg.y - p.y, tg.x - p.x); } }
  if (p.at != null) { p.at += dt * 2.2; if (p.at >= 1) p.at = null; }
  G.en = G.en.filter(e => !(e.dead && (e.dead === 2 || (e.dt = (e.dt || 0) + dt) > .5)));
  if (G.shr <= 0) { G.shr = 0; G.over = 'lose'; G.overT = 1.6; const b = G.en.find(e => EN(e.k).boss); log('boss', b ? Math.round(b.hp) + '/' + Math.round(b.max) : '-'); return; }
  if (!G.over && G.spawns.every(s => s.n <= 0) && !G.en.some(e => !e.dead)) endNight();
}
function enemyTick(e, dt) {
  if (e.dead) return; const d = EN(e.k); e.t += dt; if (e.hitT > 0) e.hitT -= dt; e.slow -= dt;
  SRC = 'building'; const inBar = BAR && !d.fly && !d.ghost && e.r >= 0 && BAR[idx(e.c, e.r)]; if (inBar) { hurt(e, 16 * dt, '#ffe27a'); e.slow = Math.max(e.slow, .2); }
  if (e.dead) return;
  if (e.stun > 0) { e.stun -= dt; return; }
  const sp = e.sp * (e.slow > 0 ? .55 : 1);
  if (d.fly || d.ghost) {
    if (e.blk) { const r = e.blk; if (r.broken) { e.blk = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.2) % 1; r.hp -= d.rd * dt; r.glow = .2; hurt(e, (r.high ? 22 : 12) * dt, '#ffe27a'); if (r.hp <= 0) breakRope(r); return; } }
    const a = Math.atan2(SHR.y - 60 - e.y, SHR.x - e.x), nx = e.x + Math.cos(a) * sp * dt, ny = e.y + Math.sin(a) * sp * dt; let hit = null;
    for (const r of G.ropes) { if (r.broken) continue; const A = stakeXY(r.a), B = stakeXY(r.b); if (!segX({ x: e.x, y: e.y }, { x: nx, y: ny }, A, B)) continue; if (d.ghost) { hit = r; break; } if (d.fly && r.high && !e.zapped.includes(r)) { e.zapped.push(r); hurt(e, 45, '#ffe27a'); fx({ k: 'zap', x: e.x, y: e.y - 40, t: 0 }); } }
    if (hit) { e.blk = hit; e.at = 0; snd('hit'); return; }
    e.x = nx; e.y = ny; e.ang = a; e.c = Math.max(0, Math.min(COLS - 1, Math.floor(e.x / CS))); e.r = Math.floor((e.y - GY) / CS);
    if (Math.hypot(SHR.x - e.x, SHR.y - 60 - e.y) < 30) { G.shr -= d.sd * (SG.K.sd || 1); G.st.leak++; e.dead = 2; burst(SHR.x, SHR.y - 80, '#a060ff', 8); } return; }
  if (e.atShr) { e.at = ((e.at || 0) + dt) % 1; G.shr -= 7 * dt; G.shake = Math.max(G.shake, .05); return; }
  if (d.boss) { e.smT -= dt; if (e.smT <= 0) { e.smT = 7; for (let xx = -1; xx <= 1; xx++) { const c = e.c + xx, r = e.r + 1; if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue; if (grid[idx(c, r)] === 1) breakWall(idx(c, r)); } fx({ k: 'slash', x: e.x, y: e.y - 60, t: 0 }); }
    e.cutT -= dt; if (e.cutT <= 0) { e.cutT = 8; let best = null, bd = 1e9; for (const r of G.ropes) { if (r.broken) continue; const A = stakeXY(r.a), B = stakeXY(r.b), q = distSeg(e.x, e.y, A.x, A.y, B.x, B.y); if (q < bd) { bd = q; best = r; } } if (best && bd < 400) { breakRope(best); fx({ k: 'slash', x: e.x, y: e.y - 60, t: 0 }); } } }
  if (e.smash != null) { if (grid[e.smash] !== 1) { e.smash = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.2) % 1; G.whp[e.smash] -= (d.boss ? 200 : d.elite ? 60 : 32) * dt; if (G.whp[e.smash] <= 0) breakWall(e.smash); return; } }
  if (e.held) { const h = e.held; if (h.dead > 0 || h.cell == null || !h.held.includes(e)) { e.held = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.2) % 1; e.ang = Math.atan2(h.y - e.y, h.x - e.x); return; } }
  if (e.chop) { const r = e.chop; if (r.broken) { e.chop = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.4) % 1; r.hp -= d.rd * dt; r.glow = .2; if (r.hp <= 0) { breakRope(r); e.chop = null; } return; } }
  if (!e.tgt) { if (e.y < GY + 10) e.tgt = [e.c, e.r]; else { const nx = nextCell(e); e.tgt = nx || [e.c, Math.min(ROWS - 1, e.r + 1)];
      if (d.siege && !d.boss && e.r >= 1) { const down = idx(e.c, e.r + 1); if (e.r + 1 < ROWS && grid[down] === 1 && FLOW[idx(e.c, e.r)] > 6) { e.smash = down; e.tgt = null; return; } }
      const hh = G.heroes.find(h => h.role === 'block' && h.cell === idx(e.tgt[0], e.tgt[1]) && h.dead <= 0 && h.held.length < h.hold); if (hh && (!d.boss || !hh.held.length)) { e.held = hh; hh.held.push(e); e.tgt = null; return; }
      const rp = edgeRope(idx(e.c, e.r), idx(e.tgt[0], e.tgt[1])); if (rp) { if (d.axe) { e.chop = rp; e.tgt = null; return; } SRC = 'building'; hurt(e, 18 + 4 * G.night, '#ff9a5a'); e.burn = 1.2; rp.glow = .2; } } }
  if (e.burn > 0) { e.burn -= dt; SRC = 'building'; hurt(e, 8 * dt, '#ff8a3a'); }
  const tx = cx(e.tgt[0]), ty = cy(e.tgt[1]), ex = tx - e.x, ey = ty - e.y, ed = Math.hypot(ex, ey);
  if (ed < sp * dt + 1) { e.x = tx; e.y = ty; e.c = e.tgt[0]; e.r = e.tgt[1]; e.tgt = null;
    if (EXIT.some(([c, r]) => c === e.c && r === e.r)) { if (d.boss) { e.atShr = 1; e.y = SHR.y - 70; G.shake = .4; snd('boss'); hint(T('h_bossShr'), 4); } else { G.shr -= d.sd * (SG.K.sd || 1); G.st.leak++; e.dead = 2; burst(SHR.x, SHR.y - 60, '#a060ff', 8); snd('crash'); G.shake = .25; } } }
  else { e.x += ex / ed * sp * dt; e.y += ey / ed * sp * dt; e.ang = Math.atan2(ey, ex); }
}
function heroTick(h, dt) {
  if (h.dead > 0) { h.dead -= dt; if (h.dead <= 0) { h.dead = 0; h.hp = h.max; burst(h.x, h.y - 30, '#fff3c0', 10); } return; }
  h.ult = Math.min(1, h.ult + dt / 40);
  if (h.cell == null && h.role !== 'support') return; if (h.role === 'range' && grid[h.cell] !== 1) return;
  if (h.cell == null) { h.x = SHR.x - 70; h.y = SHR.y - 20; }
  h.held = h.held.filter(e => !e.dead && e.held === h);
  if (h.role === 'block') { for (const e of h.held) h.hp -= (EN(e.k).boss ? 70 : EN(e.k).sd * 2.2) * dt; if (!h.held.length) h.hp = Math.min(h.max, h.hp + 12 * dt);
    if (h.hp <= 0) { h.dead = 20; h.held.forEach(e => e.held = null); h.held = []; burst(h.x, h.y - 30, '#a08a60', 12); snd('crash'); log('down', h.id); hint(T('h_down', h.n), 4); return; } }
  h.cd -= dt; if (h.at != null) { h.at += dt * 2; if (h.at >= 1) h.at = null; } if (h.cd > 0) return;
  let tg = null, bd = h.rng; for (const e of G.en) { if (e.dead) continue; const q = Math.hypot(e.x - h.x, e.y - h.y); if (q < bd) { bd = q; tg = e; } } if (!tg) return;
  const bond = G.heroes.some(o => o !== h && o.cell != null && h.cell != null && o.dead <= 0 && SG.bonded(h.id, o.id) && Math.abs((o.cell % COLS) - (h.cell % COLS)) <= 2 && Math.abs(((o.cell / COLS) | 0) - ((h.cell / COLS) | 0)) <= 2) ? SYN().bond : 1; h.bond = bond > 1;
  const dmg = h.dmg * G.heroK * bond * G.pas; HC = h; h.cd = h.rate; h.at = 0; h.ang = Math.atan2(tg.y - h.y, tg.x - h.x); SRC = 'hero';
  if (h.role === 'block') { for (const e of G.en) if (!e.dead && groundEn(e) && Math.hypot(e.x - h.x, e.y - h.y) < 95) { e.lastH = h; hurt(e, dmg, '#9ff0ff'); } fx({ k: 'ring2', x: h.x, y: h.y - 20, t: 0, life: .3 }); }
  else if (h.role === 'range') { const a0 = h.ang; for (let k = -1; k <= 1; k++) { const a = a0 + k * .25; let t2 = null, b2 = 1e9; for (const e of G.en) { if (e.dead) continue; const q = Math.hypot(e.x - h.x, e.y - h.y); if (q > h.rng) continue; const da = Math.abs(((Math.atan2(e.y - h.y, e.x - h.x) - a + 9.42) % 6.28) - 3.14); if (da < .35 && q < b2) { b2 = q; t2 = e; } } if (t2) G.pr.push({ x: h.x, y: h.y - 70, tg: t2, sp: 760, dmg, k: 'arrow', r: 0, src: 'hero', h }); } }
  else { G.pr.push({ x: h.x, y: h.y - 60, tg, sp: 560, dmg: dmg * (EN(tg.k).ghost ? 1.5 : 1), k: 'soul', r: 0, src: 'hero', h }); }
}

/* ---------- 끝: 옛 결과 화면으로 ---------- */
function finish() { const w = G.over === 'win', sec = Math.round((performance.now() - G.startT) / 1000);
  const res = { win: w, chapter: G.ch, wave: Math.min(G.night + 1, NIGHTS.length), waves: NIGHTS.length, dmg: { skill: Math.round(G.dmg.skill || 0), hero: Math.round(G.dmg.hero || 0), building: Math.round(G.dmg.building || 0), player: Math.round(G.dmg.player || 0) },
    hint: null, mode: 'adventure', php: 1, stars: null, bossDmg: 0, kills: G.st.kills, gold: Math.round(G.gold), time: sec, objective: null, tierK: 1, nightmare: false, act: 0, pairs: [], nemBox: 0, sg: { st: G.st, shr: Math.round(G.shr), night: G.night }, st3: { pMin: 1, sMin: +(Math.max(0, G.shr) / G.shrMax).toFixed(3) } };
  window.SG_RESULT = { win: w, ch: G.ch, dmg: G.dmg, hd: G.heroes.map(h => [h.role, Math.round(h.dd || 0), h.cell]), leak: G.st.leak, night: G.night, sec, st: G.st, shr: G.shr, dec: G.dec, t: G.t };
  saveSv(o => { o.plays = (o.plays | 0) + 1; if (w) o.wins = (o.wins | 0) + 1; o.best = o.best || {}; o.best[G.ch] = Math.max(o.best[G.ch] | 0, w ? 99 : G.night); if (G.night >= 4 || w) o.tut = Math.max(o.tut | 0, 9); o.slots = G.slots; });
  try { window.__ui4Snap = ui.snapImg ? ui.snapImg() : ''; } catch (e) {}
  snd(w ? 'win' : 'crash'); log('end', G.over);
  const J = window.JZB, cb = active.onEnd; active.on = false;
  if (window.__sgBot && window.__sgBot.noMeta) { if (ui.hide) ui.hide(); if (window.__sgBot.done) window.__sgBot.done(window.SG_RESULT); return; }
  try { if (typeof cb === 'function') cb(res); else if (J && J.hide) J.hide(); } catch (e) { console.error(e); if (ui.hide) ui.hide(); }
}
const active = { on: false, onEnd: null };


/* ---------- 그림(기존 그림만 다시 씀). PERF2 원칙: 바닥·성벽 층 캐시, 자동 품질(q 0~2), 작은 그림판(_s) ---------- */
const IM = {}, MAN = {};
/* 미리 풀어 둔(decode) 그림만 그림(처음 그릴 때 멈칫 막기). LD2 그림 받기 줄에서 새 전투 그림은 맨 앞(0) */
function im(src, st) { if (IM[src]) return IM[src]; const i = new Image(); i.decoding = 'async'; IM[src] = i;
  i.onload = () => { const done = () => { i._ok = 1; (ui.warm || (ui.warm = [])).push(i); if (st) { GROUND = null; ui.layerDirty = 1; } }; if (i.decode) i.decode().then(done, done); else done(); };
  try { if (window.__ld2 && window.__ld2.boost) window.__ld2.boost([src], 0); } catch (e) {} i.src = src; return i; }
const ok = i => i && i._ok && i.naturalWidth > 0;
function loadMan() { if (ui.manOk) return; const P = window.__kzManP || fetch('sprites/manifest.json').then(r => r.json()); Promise.resolve(P).then(m => { if (m && typeof m === 'object') { Object.assign(MAN, m); ui.manOk = 1; preload(ui.pch, ui.phs); } }).catch(() => {}); }
const PICS = ['sprites/tower_arrow.png', 'sprites/tower_cannon.png', 'sprites/tower_cannon_barrel.png', 'sprites/tur_general.png', 'sprites/guard_phoenix.png', 'sprites/shrine.png', 'sprites/gate.png', 'sprites/props/pine.png', 'sprites/props/grass_a.png', 'sprites/props/rock_b.png', 'sprites/props/house_a.png', 'sprites/props/house_b.png', 'sprites/props/lantern.png', 'img/ground/ui5_village.webp', 'img/fx/proj_fan.webp', 'img/fx/proj_arrow.webp', 'img/fx/vfx_explode.webp', 'img/fx/vfx_dust.webp', 'img/fx/vfx_holy.webp', 'img/fx/vfx_soul.webp', 'img/fx/vfx_zap.webp', 'img/fx/vfx_fire.webp'];
/* 미리 받기: 판 시작 전(준비 창·타이틀 뒤)부터. ch 장의 적·우두머리·장수·처용 그림 */
function preload(ch, heroSprs) { PICS.forEach(s => im(s, 1)); if (!ui.manOk) return; ch = ch || (G && G.ch) || 1; const NN = SG.NIGHTS[ch] || [], ks = new Set(); NN.forEach(n => n.forEach(s => { if (s[1] !== 'boss') ks.add((SG.EN[s[1]] && SG.EN[s[1]].spr) || s[1]); })); const C = (window.JZD && JZD.CHAPTERS && JZD.CHAPTERS[ch - 1]) || {}; const keys = ['player', C.boss || 'mujang'].concat([...ks], heroSprs || (G ? G.heroes.map(h => h.spr) : []));
  for (const k of keys) { const s = MAN[k]; if (!s) continue; const L = s.anims ? ['walk', 'idle', 'atk'].map(a => s.anims[a]).filter(Boolean) : [s]; for (const a of L) im('sprites/' + (a.s || a.src)); } }
let ctx = null;
function drawChar(key, x, y, o) { const s = ui.manOk ? MAN[key] : null; if (!s) { ctx.fillStyle = 'rgba(40,30,20,.8)'; ctx.beginPath(); ctx.arc(x, y - 20, 14, 0, 7); ctx.fill(); return; }
  const an = o.anim && s.anims && s.anims[o.anim] ? s.anims[o.anim] : (s.anims && s.anims.walk) || s;
  let img = IM['sprites/' + (an.s || an.src)] || im('sprites/' + (an.s || an.src));
  if (!ok(img)) { img = IM['sprites/' + an.src] || im('sprites/' + an.src); if (!ok(img)) { img = IM['sprites/' + s.src]; if (!ok(img)) { const r0 = (o.h || s.height || 60) * (o.sc || 1) * .28; ctx.fillStyle = 'rgba(40,30,20,.75)'; ctx.fillRect(x - r0 * .6, y - r0 * 2.6, r0 * 1.2, r0 * 2.4); return; } } }
  const FR = an.frames || s.frames || 1, cs = img.naturalWidth / FR, cell = s.cell || 256;
  const f = o.at != null ? Math.min(FR - 1, Math.floor(o.at * FR)) : Math.floor((o.t || 0) * 9) % FR;
  const dirs = s.dirs || 1, row = dirs > 1 ? ((Math.round(((o.ang == null ? Math.PI / 2 : o.ang) * 180 / Math.PI - 90) / 45) % 8) + 8) % 8 : 0; if (row * cs >= img.naturalHeight) return;
  const hh = (o.h || s.height || 60) * (o.sc || 1), k = hh / (cell * (s.ch || .62)), w = cell * k;
  if (o.alpha != null) ctx.globalAlpha = o.alpha; const d0 = performance.now(); ctx.drawImage(img, f * cs, row * cs, cs, cs, x - w * (s.anchorX || .5), y - w * (s.anchorY || .9), w, w); const d1 = performance.now() - d0; if (d1 > 30) (ui.slow || (ui.slow = [])).push(key + ':' + (img.src || '').split('/').pop() + ':' + Math.round(d1) + ':' + img.naturalWidth + 'x' + img.naturalHeight); if (o.alpha != null) ctx.globalAlpha = 1; }
function drawPic(src, x, y, h, ay, g) { const i = IM[src] || im(src); if (!ok(i)) return; const w = i.naturalWidth * h / i.naturalHeight, d0 = performance.now(); (g || ctx).drawImage(i, x - w / 2, y - h * (ay || .95), w, h); const d1 = performance.now() - d0; if (d1 > 30) (ui.slow || (ui.slow = [])).push(src + ':' + Math.round(d1)); }
/* 글자·그림자는 한 번 그린 캔버스를 다시 씀(글꼴 바꾸기·도형 채우기가 비쌈) */
const TXC = new Map();
function txtImg(s, col, sz) { const k = s + '|' + col + '|' + sz; let c = TXC.get(k); if (c) return c; if (TXC.size > 300) TXC.clear(); const sc = Math.max(1, SC * DPR); c = document.createElement('canvas'); const g = c.getContext('2d'), f = '900 ' + sz + 'px ' + (window.KZ_FONT || 'sans-serif'); g.font = f; const w = Math.ceil(g.measureText(s).width + 10); c.width = Math.ceil(w * sc); c.height = Math.ceil((sz + 12) * sc); g.scale(sc, sc); g.font = f; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = 4; g.strokeStyle = '#3A2418'; g.lineJoin = 'round'; g.strokeText(s, w / 2, sz + 3); g.fillStyle = col; g.fillText(s, w / 2, sz + 3); c._w = w; c._h = sz + 12; c._b = sz + 3; TXC.set(k, c); return c; }
function txt(s, x, y, col, sz, g) { g = g || ctx; sz = sz || 16; const c = txtImg(String(s), col || '#fff', sz); g.drawImage(c, x - c._w / 2, y - c._b, c._w, c._h); }
const SHC = {};
function shadow(x, y, rx, ry, col) { const k = col + rx + ',' + ry; let c = SHC[k]; if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(rx * 2 + 2); c.height = Math.ceil(ry * 2 + 2); const g = c.getContext('2d'); g.fillStyle = col; g.beginPath(); g.ellipse(rx + 1, ry + 1, rx, ry, 0, 0, 7); g.fill(); SHC[k] = c; } ctx.drawImage(c, x - rx - 1, y - ry - 1); }
/* 바닥(땅·격자·소품·사당) 캐시 */
let GROUND = null, LAYER = null; const PROPS = [];
function mkProps() { PROPS.length = 0; let s0 = 23; const r0 = () => { s0 = (s0 * 16807) % 2147483647; return (s0 - 1) / 2147483646; };
  for (let i = 0; i < 26; i++) { const x = 10 + r0() * 700, y = GY + ROWS * CS + 10 + r0() * 190; if (Math.hypot(x - SHR.x, y - SHR.y) < 170) continue; PROPS.push({ x, y, k: r0() < .5 ? 'grass_a' : 'pine' }); }
  PROPS.forEach(p => p.h = p.k === 'pine' ? 100 : 26); PROPS.push({ x: 110, y: 1225, k: 'house_a', h: 110 }, { x: 610, y: 1230, k: 'house_b', h: 110 }, { x: 250, y: 1130, k: 'lantern', h: 50 }, { x: 470, y: 1130, k: 'lantern', h: 50 }); PROPS.sort((a, b) => a.y - b.y); }
function mkGround() { const sc = SC * DPR, c = document.createElement('canvas'); c.width = Math.ceil(W * sc); c.height = Math.ceil(VH * sc); const g = c.getContext('2d'); g.setTransform(sc, 0, 0, sc, 0, 0);
  const t = IM['img/ground/ui5_village.webp']; if (ok(t)) { for (let y = 0; y < VH; y += 256) for (let x = 0; x < W; x += 256) g.drawImage(t, x, y, 256, 256); } else { g.fillStyle = '#6a9a43'; g.fillRect(0, 0, W, VH); }
  g.translate(0, OY); g.fillStyle = 'rgba(217,181,122,.45)'; g.fillRect(0, GY, W, ROWS * CS); g.strokeStyle = 'rgba(90,60,30,.12)'; g.lineWidth = 1;
  for (let x = 0; x <= COLS; x++) { g.beginPath(); g.moveTo(x * CS, GY); g.lineTo(x * CS, GY + ROWS * CS); g.stroke(); } for (let y = 0; y <= ROWS; y++) { g.beginPath(); g.moveTo(0, GY + y * CS); g.lineTo(W, GY + y * CS); g.stroke(); }
  g.fillStyle = '#d9b57a'; g.beginPath(); g.ellipse(SHR.x, SHR.y + 10, 150, 70, 0, 0, 7); g.fill();
  for (const p of PROPS) drawPic('sprites/props/' + p.k + '.png', p.x, p.y, p.h, .95, g); drawPic('sprites/shrine.png', SHR.x, SHR.y, 170, .95, g);
  ENTR.forEach(([c0]) => drawPic('sprites/gate.png', cx(c0), GY + 6, 80, .95, g));
  GROUND = ok(t) && ok(IM['sprites/shrine.png']) ? c : null; return c; }
/* 성벽·바위·결계 층(바뀔 때만 다시) */
function mkLayer() { const sc = SC * DPR; if (!LAYER) LAYER = document.createElement('canvas'); LAYER.width = Math.ceil(W * sc); LAYER.height = Math.ceil(VH * sc); const g = LAYER.getContext('2d'); g.setTransform(sc, 0, 0, sc, 0, OY * sc);
  if (BAR) { g.fillStyle = 'rgba(255,226,122,.28)'; for (let i = 0; i < BAR.length; i++) if (BAR[i]) g.fillRect((i % COLS) * CS + 1, GY + ((i / COLS) | 0) * CS + 1, CS - 2, CS - 2); }
  for (let i = 0; i < grid.length; i++) { const v = grid[i], c = i % COLS, r = (i / COLS) | 0; if (v === 2) drawPic('sprites/props/rock_b.png', cx(c), cy(r) + 22, 46, .95, g); else if (v === 1) wallG(g, i); else if (v === 3) brokenG(g, i); }
  ui.layerDirty = 0; }
function wallG(g, i) { const c = i % COLS, r = (i / COLS) | 0, x = c * CS, y = GY + r * CS, up = r > 0 && grid[idx(c, r - 1)] === 1, o = up ? 0 : 14;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 2, y + CS - 6, CS - 2, 8); g.fillStyle = '#7d6c55'; g.fillRect(x, y + o, CS, CS - o); g.fillStyle = '#a8977a'; g.fillRect(x, y + o - 14, CS, 16);
  g.strokeStyle = '#3A2418'; g.lineWidth = 2; g.strokeRect(x + 1, y + o - 14, CS - 2, CS - o + 12); g.strokeStyle = 'rgba(58,36,24,.45)'; g.lineWidth = 1.5;
  for (let k = 0; k < 3; k++) { const yy = y + 24 + k * 13, off = k % 2 ? 15 : 30; g.beginPath(); g.moveTo(x + 2, yy); g.lineTo(x + CS - 2, yy); g.moveTo(x + off, yy); g.lineTo(x + off, yy + 13); g.stroke(); }
  if (!up) { g.fillStyle = '#b9a888'; g.strokeStyle = '#3A2418'; for (let k = 0; k < 3; k++) { g.fillRect(x + 4 + k * 19, y - 2, 14, 10); g.strokeRect(x + 4 + k * 19, y - 2, 14, 10); } } }
function brokenG(g, i) { const x = (i % COLS) * CS, y = GY + ((i / COLS) | 0) * CS; g.fillStyle = 'rgba(80,60,40,.35)'; g.fillRect(x + 4, y + 20, CS - 8, CS - 20); g.fillStyle = '#8a7a62'; for (let k = 0; k < 5; k++) { const a = (i * 7 + k * 13) % 40; g.beginPath(); g.arc(x + 10 + a, y + 30 + (k * 9) % 22, 6, 0, 7); g.fill(); } }
function drawStake(i) { const s = G.sk[i], P = stakeXY(i); if (s.down) return; const rise = s.rise > 0 ? s.rise / .3 : 0; ctx.save(); ctx.translate(P.x, P.y + 4); if (rise) ctx.scale(1 + rise * .3, 1 - rise * .3);
  if (s.k === 'sot') { ctx.fillStyle = '#7a5530'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.fillRect(-4, -80, 8, 80); ctx.strokeRect(-4, -80, 8, 80); drawPic('sprites/guard_phoenix.png', 0, -72, 44, .9); } else drawPic('sprites/tur_general.png', 0, 0, 74); ctx.restore(); }
function drawRope(r) { const A = stakeXY(r.a), B = stakeXY(r.b), hg = r.high ? 76 : 46, ax = A.x, ay = A.y - hg, bx = B.x, by = B.y - hg;
  if (r.broken) { ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 4; for (const [x, y, s] of [[ax, ay, 1], [bx, by, -1]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (bx - ax) * .12 * s, y + 20, x + (bx - ax) * .18 * s, y + 38); ctx.stroke(); }
    const pul = .5 + .5 * Math.sin(G.t * 8); ctx.strokeStyle = 'rgba(255,240,180,' + (.35 + .5 * pul) + ')'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,240,180,' + (.5 + .4 * pul) + ')'; ctx.beginPath(); ctx.arc((ax + bx) / 2, (ay + by) / 2 + 30, 14 + pul * 4, 0, 7); ctx.fill(); return; }
  const L = Math.hypot(bx - ax, by - ay), sag = Math.min(22, L * .08), mx = (ax + bx) / 2, my = (ay + by) / 2 + sag, sh = r.glow > 0 ? Math.sin(G.t * 60) * 3 : 0;
  ctx.lineCap = 'round'; if (r.high) { ctx.strokeStyle = 'rgba(200,160,255,.35)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); }
  ctx.strokeStyle = '#6b4a22'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my + sh, bx, by); ctx.stroke(); ctx.strokeStyle = '#d8b56a'; ctx.lineWidth = 4.5; ctx.stroke();
  if (ui.q > 0) { const q = t => ({ x: (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * bx, y: (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * (my + sh) + t * t * by }), n = Math.max(2, Math.floor(L / 30));
    for (let i = 1; i < n; i++) { const p = q(i / n), k = i % 3; ctx.fillStyle = k === 0 ? '#2a211c' : k === 1 ? '#fffaf0' : '#d8301c'; ctx.fillRect(p.x - 3, p.y + 2, 6, k === 1 ? 14 : 10); } }
  if (r.hp < r.max * .7) { const w = 40, x = mx - w / 2, y = my - 16; ctx.fillStyle = '#3A2418'; ctx.fillRect(x - 1, y - 1, w + 2, 7); ctx.fillStyle = r.hp < r.max * .35 ? '#E0482F' : '#F5B731'; ctx.fillRect(x, y, w * Math.max(0, r.hp / r.max), 5); } }
function drawEnemy(e) { const d = EN(e.k), key = sprOf(e.k, d), alpha = e.dead ? Math.max(0, 1 - (e.dt || 0) * 2) : d.ghost ? .72 : 1;
  shadow(e.x, e.y + (d.fly ? 40 : 0), Math.round(d.r * 1.2), Math.round(d.r * .5), d.ghost ? 'rgba(110,220,255,.35)' : 'rgba(0,0,0,.22)');
  const act = e.smash != null || e.blk || e.chop || e.held || e.atShr; drawChar(key, e.x, e.y, { t: e.t, anim: act ? 'atk' : null, at: act ? e.at : null, ang: act ? Math.PI / 2 : e.ang, alpha, h: d.boss ? d.h : null, sc: d.boss ? 1 : 1.3 });
  if (e.hitT > 0 || e.stun > 0) shadow(e.x, e.y - 25, Math.round(d.r * 1.4), Math.round(d.r * 1.4), e.stun > 0 ? 'rgba(255,240,150,.35)' : 'rgba(255,255,255,.35)');
  if (!e.dead && e.hp < e.max) { const w = d.boss ? 90 : 30, y = e.y - (d.boss ? d.h + 10 : d.fly ? 60 : 70); ctx.fillStyle = '#3A2418'; ctx.fillRect(e.x - w / 2 - 1, y - 1, w + 2, 6); ctx.fillStyle = '#E0482F'; ctx.fillRect(e.x - w / 2, y, w * e.hp / e.max, 4); } }
function drawHero(h) { if (h.dead > 0) ctx.globalAlpha = .35; ctx.fillStyle = h.role === 'block' ? 'rgba(120,200,255,.3)' : h.role === 'range' ? 'rgba(255,90,70,.25)' : 'rgba(120,255,150,.28)'; ctx.fillRect(h.x - 22, h.y - 5, 44, 10);
  if (h.role === 'support' && h.dead <= 0 && G.phase === 'night') { const rad = (h.cell == null ? 110 : 150) * (supInBar(h) ? SYN().bar : 1); ctx.strokeStyle = 'rgba(140,255,170,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(h.x, h.y, rad, rad * .55, 0, 0, 7); ctx.stroke(); }
  drawChar(h.spr, h.x, h.y - (h.role === 'range' ? 10 : 0), { t: G.t, anim: h.at != null ? 'atk' : 'idle', at: h.at, ang: h.ang, h: 88 }); ctx.globalAlpha = 1;
  if (h.dead > 0) { txt(Math.ceil(h.dead) + '', h.x, h.y - 50, '#fff', 22); return; }
  if (h.role === 'block') { const w = 44, y = h.y - 104; ctx.fillStyle = '#3A2418'; ctx.fillRect(h.x - w / 2 - 1, y - 1, w + 2, 7); ctx.fillStyle = '#3FB89A'; ctx.fillRect(h.x - w / 2, y, w * Math.max(0, h.hp / h.max), 5); for (let k = 0; k < h.hold; k++) { ctx.fillStyle = k < h.held.length ? '#E0482F' : 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(h.x - 12 + k * 12, y - 8, 4, 0, 7); ctx.fill(); } }
  if (h.bond) txt('♥', h.x + 24, h.y - 70, '#ff8ab0', 16); }
function drawP() { const p = G.p; shadow(p.x, p.y, 20, 8, 'rgba(0,0,0,.25)');
  if (p.job && p.jt > 0) { ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(p.x, p.y - 110, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, p.jt / .8)); ctx.stroke(); }
  drawChar(G.cfg.skin && MAN['player_' + G.cfg.skin] ? 'player_' + G.cfg.skin : 'player', p.x, p.y, { t: G.t, anim: p.at != null ? 'atk' : p.moving ? null : 'idle', at: p.at, ang: p.ang }); }


/* ---------- 한 화면 그리기 ---------- */
const ENTRY_Y = 92;
function render() {
  const cv = ui.cv; if (!cv || !G) return; ctx = ui.ctx; const sc = SC * DPR;
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (ui.warm && ui.warm.length) { ctx.globalAlpha = .01; for (let k = 0; k < 2 && ui.warm.length; k++) { const wi = ui.warm.shift(); try { ctx.drawImage(wi, 0, 0, 2, 2); } catch (e) {} } ctx.globalAlpha = 1; } if (!GROUND && (!ui.g0 || performance.now() - ui.g0t > 400)) { const g1 = performance.now(); ui.g0 = mkGround(); ui.g0t = performance.now(); perf.gr = Math.max(perf.gr || 0, ui.g0t - g1); } ctx.drawImage(GROUND || ui.g0, 0, 0);
  if (ui.layerDirty || !LAYER) { const l0 = performance.now(); mkLayer(); perf.lay = Math.max(perf.lay || 0, performance.now() - l0); } { const l1 = performance.now(); ctx.drawImage(LAYER, 0, 0); perf.ld = Math.max(perf.ld || 0, performance.now() - l1); }
  ctx.setTransform(sc, 0, 0, sc, 0, OY * sc); const sh = G.shake > 0 && ui.q > 0 ? G.shake * 12 : 0; if (sh) ctx.translate((Math.random() - .5) * sh * 2, (Math.random() - .5) * sh * 2);
  /* 길 표시(낮) */
  if (G.phase === 'day' && FLOW) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 4; ctx.setLineDash([10, 10]); ctx.lineDashOffset = -G.t * 30;
    for (const [c0, r0] of ENTR) { let c = c0, r = r0, n = 0; ctx.beginPath(); ctx.moveTo(cx(c), GY - 30); ctx.lineTo(cx(c), cy(r)); while (n++ < 200) { const nx = nextCell({ c, r }); if (!nx) break; c = nx[0]; r = nx[1]; ctx.lineTo(cx(c), cy(r)); } ctx.stroke(); }
    const nx = NIGHTS[G.night] || []; for (const [ei, k] of nx) { const d = EN(k); if (!d.ghost && !d.fly) continue; ctx.strokeStyle = d.ghost ? 'rgba(110,220,255,.85)' : 'rgba(180,120,255,.85)'; ctx.lineWidth = 5; ctx.setLineDash([4, 12]); ctx.beginPath(); ctx.moveTo(cx(ENTR[ei][0]), GY - 20); ctx.lineTo(SHR.x, SHR.y - 60); ctx.stroke(); }
    ctx.setLineDash([]);
    /* 입구마다 다음 밤 적 */
    ENTR.forEach(([c0], ei) => { const items = nx.filter(s => s[0] === ei); let x = cx(c0) - (items.length - 1) * 22; for (const [, k, n] of items) { const d = EN(k); x = Math.max(22, Math.min(W - 22, x));
      ctx.fillStyle = 'rgba(27,34,56,.9)'; ctx.strokeStyle = d.boss ? '#E0482F' : d.ghost ? '#6ee0ff' : d.fly ? '#c08aff' : '#F5B731'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, ENTRY_Y, 20, 0, 7); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(x, ENTRY_Y, 18, 0, 7); ctx.clip(); drawChar(sprOf(k, d), x, ENTRY_Y + (d.boss ? 30 : 16), { t: 0, h: d.boss ? 56 : 34, alpha: d.ghost ? .8 : null }); ctx.restore(); if (k !== 'boss') txt('' + Math.round(n * (SG.K.n[G.ch] || 1) * (G.night ? 1.5 : 1.2)), x + 13, ENTRY_Y + 22, '#fff', 14); x += 44; } }); }
  /* 무너진 터 깜빡임 */
  const pul = .5 + .5 * Math.sin(G.t * 7); ctx.strokeStyle = 'rgba(255,240,180,' + (.4 + .5 * pul) + ')'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); for (let i = 0; i < grid.length; i++) if (grid[i] === 3) ctx.strokeRect((i % COLS) * CS + 3, GY + ((i / COLS) | 0) * CS + 3, CS - 6, CS - 6); ctx.setLineDash([]);
  if (G.phase === 'night') for (let i = 0; i < grid.length; i++) if (grid[i] === 1 && G.whp[i] < G.wallMax * .7) { const x = (i % COLS) * CS, y = GY + ((i / COLS) | 0) * CS; ctx.fillStyle = '#3A2418'; ctx.fillRect(x + 8, y - 10, CS - 16, 6); ctx.fillStyle = G.whp[i] < G.wallMax * .35 ? '#E0482F' : '#F5B731'; ctx.fillRect(x + 9, y - 9, (CS - 18) * Math.max(0, G.whp[i] / G.wallMax), 4); }
  /* 깊이 순서로 */
  const L = ui.L || (ui.L = []); L.length = 0;
  for (const i in G.tw) L.push([cy((i / COLS) | 0) + 26, 1, +i]);
  for (const i in G.sk) L.push([cy((+i / COLS) | 0) + 27, 2, +i]);
  for (const e of G.en) L.push([e.y + (EN(e.k).fly ? 200 : 0), 3, e]);
  L.push([G.p.y, 4, null]); for (const h of G.heroes) if (h.cell != null || h.role === 'support') L.push([h.y + (h.role === 'range' ? 28 : 0), 5, h]);
  for (const z of G.zones) L.push([z.y - 60, 6, z]);
  L.sort((a, b) => a[0] - b[0]);
  for (const it of L) { const k = it[1], o = it[2]; if (k === 1) drawTower(o); else if (k === 2) drawStake(o); else if (k === 3) drawEnemy(o); else if (k === 4) drawP(); else if (k === 5) drawHero(o); else if (k === 6) drawZone(o); }
  for (const r of G.ropes) drawRope(r);
  /* 고르는 중 표시 */
  const ph = G.pickHero; if (ph) { ctx.strokeStyle = 'rgba(124,255,154,.8)'; ctx.lineWidth = 3; for (let i = 0; i < grid.length; i++) if (heroOK(ph, i)) ctx.strokeRect((i % COLS) * CS + 6, GY + ((i / COLS) | 0) * CS + 6, CS - 12, CS - 12);
    if (ui.drag && ui.drag.hero && ui.drag.cell != null) { const P = cellXY(ui.drag.cell), okk = heroOK(ph, ui.drag.cell); ctx.fillStyle = okk ? 'rgba(124,255,154,.45)' : 'rgba(224,72,47,.4)'; ctx.fillRect(P.x - CS / 2 + 2, P.y - CS / 2 + 2, CS - 4, CS - 4); drawChar(ph.spr, P.x, P.y + 10, { t: G.t, anim: 'idle', h: 88, alpha: .7 }); } }
  if (G.aim != null) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.strokeRect(4, GY, W - 8, ROWS * CS); ctx.setLineDash([]); }
  if (G.phase === 'day' && G.pieces.length && G.ghost) { const cells = rot(SHAPES[G.pieces[G.cur]], G.rotN); for (const [x, y] of cells) { const c = G.ghost.c + x, r = G.ghost.r + y; ctx.fillStyle = 'rgba(124,255,154,.45)'; ctx.fillRect(c * CS + 2, GY + r * CS + 2, CS - 4, CS - 4); ctx.strokeStyle = '#7CFF9A'; ctx.lineWidth = 3; ctx.strokeRect(c * CS + 2, GY + r * CS + 2, CS - 4, CS - 4); }
    if (G.ghost.L == null) G.ghost.L = canPlace(cells, G.ghost.c, G.ghost.r); const L2 = G.ghost.L, L0 = pathLenSum(FLOW); if (L2 !== false) txt(T('pathN', (L2 - L0 >= 0 ? '+' : '') + (L2 - L0)), Math.min(W - 60, Math.max(60, cx(G.ghost.c) + 30)), GY + G.ghost.r * CS - 12, L2 > L0 ? '#7CFF9A' : '#fff', 20); }
  const pd = ui.pd; if (pd && pd.s != null && pd.moved) { const P = stakeXY(pd.s); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.arc(P.x, P.y, ROPE_MAX, 0, 7); ctx.fill(); const t = ui.stakeNear(pd.x, pd.y, 80, pd.s), okk = t != null && ropeLen(pd.s, t) <= Math.min(ROPE_MAX, G.rope), T2 = t != null ? stakeXY(t) : null;
    ctx.strokeStyle = okk ? '#7CFF9A' : '#fff3c0'; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(P.x, P.y - 46); ctx.lineTo(okk ? T2.x : pd.x, okk ? T2.y - 46 : pd.y); ctx.stroke(); ctx.setLineDash([]); if (okk) txt(T('rope') + ' ' + Math.round(ropeLen(pd.s, t)), (P.x + T2.x) / 2, (P.y + T2.y) / 2 - 60, '#fff', 18); }
  for (const q of G.pr) { if (q.k === 'cannon') { ctx.fillStyle = '#2a211c'; ctx.beginPath(); ctx.arc(q.x, q.y, 8, 0, 7); ctx.fill(); continue; } if (q.k === 'soul') { ctx.fillStyle = 'rgba(200,150,255,.9)'; ctx.beginPath(); ctx.arc(q.x, q.y, 8, 0, 7); ctx.fill(); continue; }
    const i = IM[q.k === 'fan' ? 'img/fx/proj_fan.webp' : 'img/fx/proj_arrow.webp']; if (ok(i)) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r + (q.k === 'fan' ? G.t * 14 : 0)); ctx.drawImage(i, -16, -16, 32, 32); ctx.restore(); } }
  drawFx();
  if (G.phase === 'night') { ctx.fillStyle = 'rgba(20,20,60,.16)'; ctx.fillRect(0, -OY, W, VH); }
  const sw = 150; ctx.fillStyle = '#3A2418'; ctx.fillRect(SHR.x - sw / 2 - 2, SHR.y - 190, sw + 4, 14); ctx.fillStyle = G.shr < 35 ? '#E0482F' : '#3FB89A'; ctx.fillRect(SHR.x - sw / 2, SHR.y - 188, sw * Math.max(0, G.shr) / G.shrMax, 10);
}
function drawTower(i) { const T0 = G.tw[i]; if (!T0) return; const D = SG.TW[T0.k], x = cx(i % COLS), y = cy((i / COLS) | 0), s = 1 + .12 * (T0.lv - 1);
  if (T0.bar || T0.yk || T0.sup) shadow(x, y + 4, 30, 12, T0.yk ? 'rgba(255,120,90,.35)' : T0.sup ? 'rgba(140,255,170,.35)' : 'rgba(255,226,122,.4)');
  drawPic('sprites/' + D.spr + '.png', x, y + 6, D.h * s);
  if (T0.k === 'cannon') { const b = IM['sprites/tower_cannon_barrel.png']; if (ok(b)) { ctx.save(); ctx.translate(x, y - 28 * s); ctx.rotate(T0.ang); const bw = 44 * s, bh = bw * b.naturalHeight / b.naturalWidth; ctx.drawImage(b, -bw * .3, -bh / 2, bw, bh); ctx.restore(); } }
  txt('★★★'.slice(0, T0.lv), x, y + 26, '#F5B731', 13);
  if (G.sel === i) { const rg = D.rng * (1 + .1 * (T0.lv - 1)); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, rg, 0, 7); ctx.stroke(); } }
function drawZone(z) { const i = IM['img/fx/vfx_fire.webp']; ctx.fillStyle = 'rgba(' + z.col + ',' + (.2 + .08 * Math.sin(G.t * 12)) + ')'; ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r, z.r * .55, 0, 0, 7); ctx.fill();
  if (z.col[0] === '2' && ok(i) && ui.q > 0) for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + G.t; ctx.drawImage(i, z.x + Math.cos(a) * z.r * .6 - 18, z.y + Math.sin(a) * z.r * .33 - 44, 36, 48); } }
function drawFx() { for (const f of G.fx) { const k = f.k;
  if (k === 'p') { ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); ctx.fillStyle = f.col; ctx.fillRect(f.x - 3, f.y - 3, 6, 6); ctx.globalAlpha = 1; }
  else if (k === 'hit' || k === 'dust') { f.life = k === 'dust' ? .6 : .3; if (k === 'hit' && ui.q === 0) continue; const i = IM['img/fx/vfx_dust.webp'], s = k === 'dust' ? 90 : 36; ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); if (ok(i)) ctx.drawImage(i, f.x - s / 2, f.y - s / 2, s, s); ctx.globalAlpha = 1; }
  else if (k === 'boom') { f.life = .4; const i = IM['img/fx/vfx_explode.webp']; ctx.globalAlpha = Math.max(0, 1 - f.t / .4); if (ok(i)) ctx.drawImage(i, f.x - 50, f.y - 60, 100, 100); ctx.globalAlpha = 1; }
  else if (k === 'zap') { f.life = .35; const i = IM['img/fx/vfx_zap.webp']; ctx.globalAlpha = Math.max(0, 1 - f.t / .35); if (ok(i)) ctx.drawImage(i, f.x - 30, f.y - 50, 60, 80); ctx.globalAlpha = 1; }
  else if (k === 'slash') { f.life = .6; const i = IM['img/fx/vfx_soul.webp']; ctx.globalAlpha = Math.max(0, 1 - f.t / .6); if (ok(i)) ctx.drawImage(i, f.x - 90, f.y - 90, 180, 180); ctx.globalAlpha = 1; }
  else if (k === 'ring2') { const q = f.t / .3; ctx.strokeStyle = 'rgba(160,230,255,' + Math.max(0, 1 - q) + ')'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(f.x, f.y + 20, 90 * q + 1, 40 * q + 1, 0, 0, 7); ctx.stroke(); }
  else if (k === 'beam') { ctx.strokeStyle = 'rgba(' + f.col + ',' + Math.max(0, 1 - f.t / f.life) + ')'; ctx.lineWidth = f.w || 6; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2); ctx.stroke(); }
  else if (k === 'pillar') { ctx.fillStyle = 'rgba(255,230,140,' + Math.max(0, 1 - f.t / f.life) * .6 + ')'; ctx.fillRect(f.x - 14, f.y - 160, 28, 160); }
  else if (k === 'fall') { const q = f.t / f.life; ctx.fillStyle = 'rgba(255,140,60,.9)'; ctx.beginPath(); ctx.arc(f.x + 120 * (1 - q), f.y - 400 * (1 - q), 18, 0, 7); ctx.fill(); }
  else if (k === 'ring') { const q = f.t / (f.life || .9), R0 = f.life && f.life < .8 ? 160 : 340; ctx.strokeStyle = 'rgba(' + (f.col || '255,226,122') + ',' + Math.max(0, 1 - q) + ')'; ctx.lineWidth = 14 * (1 - q) + 2; ctx.beginPath(); ctx.ellipse(f.x, f.y, R0 * q + 1, R0 * q * .5 + 1, 0, 0, 7); ctx.stroke(); }
  else if (k === 'coin') { if (ui.q === 0) continue; ctx.globalAlpha = Math.max(0, 1 - f.t / .6); ctx.fillStyle = '#F5B731'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y - f.t * 50, 7, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; } } }

/* ---------- 틀 돌리기 + 자동 품질(평균 틀 시간으로 q 내리고 올림) ---------- */
const QD = [1.1, 1.5, 2]; ui.q = 2; let lastT = 0, raf = 0; const perf = { n: 0, sum: 0, t0: 0, good: 0, fr: [] };
function fit() { const r = ui.root; if (!r) return; const vw = r.clientWidth || innerWidth, vh = r.clientHeight || innerHeight; VH = Math.max(1280, Math.min(1720, Math.round(W * vh / vw))); OY = VH - 1280; SC = Math.min(vw / W, vh / VH);
  DPR = Math.min(window.devicePixelRatio || 1, QD[ui.q]); const cv = ui.cv; cv.style.width = Math.round(W * SC) + 'px'; cv.style.height = Math.round(VH * SC) + 'px'; cv.width = Math.round(W * SC * DPR); cv.height = Math.round(VH * SC * DPR); GROUND = null; ui.layerDirty = 1; }
function setQ(q) { if (q === ui.q) return; ui.q = q; fit(); if (G) preload(); }
function loop(now) { if (!active.on) { raf = 0; return; } raf = requestAnimationFrame(loop); const real = Math.min(.05, (now - (lastT || now)) / 1000); lastT = now;
  const fast = (window.__sgBot && window.__sgBot.fast) || 1; try { const a0 = performance.now(); for (let i = 0; i < fast; i++) update(real); const a1 = performance.now(); render(); const a2 = performance.now(); if (ui.hud) ui.hud(); const a3 = performance.now(); perf.u = (perf.u || 0) * .95 + (a1 - a0) * .05; perf.r = (perf.r || 0) * .95 + (a2 - a1) * .05; perf.h = (perf.h || 0) * .95 + (a3 - a2) * .05; perf.um = Math.max((perf.um || 0) * .995, a1 - a0); perf.rm = Math.max((perf.rm || 0) * .995, a2 - a1); } catch (e) { if (!ui.err) { ui.err = 1; console.error('SG', e); } }
  /* 품질: 2초마다 평균 틀 시간 */
  const ms = now - (perf.last || now); perf.last = now; if (ms > 0 && ms < 500) { perf.sum += ms; perf.n++; perf.fr.push(ms); if (perf.fr.length > 600) perf.fr.shift(); }
  if (now - perf.t0 > 2000) { const rec = perf.fr.slice(-Math.max(1, perf.n)).sort((a, b) => a - b), av = rec.length ? rec[rec.length >> 1] : 16; perf.t0 = now; perf.sum = 0; perf.n = 0; if (!G || G.phase !== 'night' || G.t - (G.nightT0 || 0) < 3) { perf.good = 0; return; } if (window.__sgQ != null) setQ(window.__sgQ); else if (av > 24 && ui.q > 0) { setQ(ui.q - 1); perf.good = 0; } else if (av < 15) { if (++perf.good >= 4 && ui.q < 2) { setQ(ui.q + 1); perf.good = 0; } } else perf.good = 0; } }


/* ---------- 화면 틀(DOM) ---------- */
const CSS = '#sgRoot{position:fixed;inset:0;z-index:8500;background:#1a1410;display:none;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:inherit;color:#fff}' +
 '#sgRoot.on{display:block}#sgCv{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);touch-action:none}' +
 '#sgHud{position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top,0px) + 6px) 8px 0;display:flex;gap:6px;flex-wrap:wrap;justify-content:center;pointer-events:none}' +
 '.sgP{background:rgba(27,20,14,.82);border:2px solid #6b4a22;border-radius:99px;padding:3px 10px;font-weight:900;font-size:15px;line-height:20px;display:flex;align-items:center;gap:5px;white-space:nowrap}' +
 '.sgBarO{width:64px;height:9px;border-radius:5px;background:#3A2418;overflow:hidden;display:inline-block}.sgBarO i{display:block;height:100%;background:#3FB89A}' +
 '#sgHint{position:absolute;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 40px);text-align:center;pointer-events:none;font-weight:900;font-size:15px;line-height:1.35;text-shadow:0 2px 3px #000,0 0 6px #000;color:#fff6d8;min-height:20px}' +
 '#sgBot{position:absolute;left:0;right:0;bottom:0;padding:6px 6px calc(env(safe-area-inset-bottom,0px) + 6px);display:flex;align-items:center;gap:6px;background:linear-gradient(rgba(26,20,16,0),rgba(26,20,16,.88) 30%)}' +
 '#sgTals{flex:1;display:flex;gap:5px;align-items:center;overflow-x:auto;min-width:0;scrollbar-width:none}#sgTals::-webkit-scrollbar{display:none}' +
 '.sgT{flex:none;width:56px;height:56px;border-radius:12px;border:3px solid #6b4a22;background:#2a1e14 center/cover no-repeat;position:relative;display:flex;align-items:center;justify-content:center;box-sizing:border-box}' +
 '.sgT.sel{border-color:#7CFF9A;box-shadow:0 0 0 3px rgba(124,255,154,.4)}.sgT .c{position:absolute;inset:0;border-radius:9px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:17px;text-shadow:0 1px 2px #000}' +
 '.sgT .r{position:absolute;left:-2px;right:-2px;bottom:-3px;font-size:10px;font-weight:900;text-align:center;background:rgba(0,0,0,.7);border-radius:6px;line-height:13px}' +
 '.sgT.ult{border-color:#ffd25a;box-shadow:0 0 10px #ffd25a}' +
 '.sgB{flex:none;min-width:64px;padding:0 10px;height:52px;border-radius:14px;border:3px solid #3A2418;background:linear-gradient(#ffe48a,#f2b63a);color:#3a1a00;font-weight:900;font-size:17px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-sizing:border-box;text-align:center;line-height:1.1}' +
 '.sgB.s{background:linear-gradient(#f4e9d2,#d8c6a0);font-size:14px;height:44px;min-width:0;padding:0 8px}.sgB.dis{opacity:.45;filter:grayscale(.6)}' +
 '#sgCtx{position:absolute;left:6px;right:6px;bottom:calc(env(safe-area-inset-bottom,0px) + 76px);display:none;flex-wrap:wrap;gap:6px;justify-content:center}' +
 '#sgOv{position:absolute;inset:0;background:rgba(6,4,2,.72);display:none;align-items:center;justify-content:center;z-index:5}#sgOv.on{display:flex}' +
 '#sgBox{width:min(94vw,480px);max-height:92vh;overflow:auto;background:linear-gradient(#3a2a1c,#1d140d);border:3px solid #d8b56a;border-radius:18px;padding:14px;box-sizing:border-box;text-align:center}' +
 '#sgBox h2{margin:2px 0 6px;font-size:22px;color:#ffe3a3}#sgBox p{margin:4px 0 8px;font-size:15px;color:#f4e6c8;line-height:1.4}' +
 '.sgCards{display:flex;gap:8px;justify-content:center}.sgCard{flex:1;min-width:0;background:#F4E9D2;color:#3A2418;border:3px solid #6b4a22;border-radius:14px;padding:8px 4px;cursor:pointer;font-size:14px}.sgCard b{display:block;margin:4px 0}.sgCard small{font-size:12px;font-weight:700;color:#7a3300}' +
 '.sgSk{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0}.sgSkI{background:#2a1e14;border:2px solid #6b4a22;border-radius:10px;padding:3px;font-size:11px;line-height:1.2;cursor:pointer}.sgSkI img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;display:block}.sgSkI.on{border-color:#7CFF9A}' +
 '.sgSlots{display:flex;gap:8px;justify-content:center;margin:6px 0}.sgSlot{width:76px;border:3px solid #d8b56a;border-radius:12px;padding:3px;font-size:12px;background:#2a1e14;cursor:pointer}.sgSlot img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;display:block}.sgSlot.sel{border-color:#7CFF9A}' +
 '.sgHr{display:flex;gap:8px;justify-content:center;margin:6px 0}.sgHr div{background:#2a1e14;border:2px solid #6b4a22;border-radius:10px;padding:4px 8px;font-size:13px}';
const $ = id => document.getElementById(id);
function skIcon(id) { return ((window.KZSK3 && window.KZSK3[id]) ? 'img/sk3/' : 'img/skills/') + id + '.webp'; }
function heroIcon(id) { return 'img/ui/hero_' + id + '.webp?v=4'; }
function mkDom() { if (ui.root) return; const st = document.createElement('style'); st.id = 'sgCss'; st.textContent = CSS; document.head.appendChild(st);
  const r = document.createElement('div'); r.id = 'sgRoot'; r.innerHTML = '<canvas id="sgCv"></canvas><div id="sgNight" style="position:absolute;inset:0;background:rgba(20,20,60,.16);pointer-events:none;opacity:0;transition:opacity .6s"></div><div id="sgHud"></div><div id="sgHint"></div><div id="sgCtx"></div><div id="sgBot"><div id="sgTals"></div><div class="sgB" id="sgGo"></div></div><div id="sgOv"><div id="sgBox"></div></div>';
  document.body.appendChild(r); ui.root = r; ui.cv = $('sgCv'); ui.ctx = ui.cv.getContext('2d', { alpha: false }); ui.cv.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('resize', () => { if (active.on) fit(); }); bindInput();
  $('sgGo').addEventListener('click', () => { if (!G) return; if (G.phase === 'day') startNight(); else if (G.phase === 'night') { if (!useDance()) hint(T('dance') + ' ' + Math.floor(G.dance * 100) + '%', 1.2); } closeCtx(); }); }
let hintT = 0;
ui.hint = (s, t) => { const h = $('sgHint'); if (!h) return; h.textContent = s || ''; hintT = performance.now() + (t || 6) * 1000; };
ui.hide = () => { active.on = false; if (ui.root) ui.root.classList.remove('on'); closeOv(); G = null; };
ui.snapImg = () => { const c = document.createElement('canvas'); c.width = 180; c.height = Math.round(180 * VH / W); c.getContext('2d').drawImage(ui.cv, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .72); };
function closeOv() { const o = $('sgOv'); if (o) o.classList.remove('on'); }
function openOv(html) { if (!$('sgBox')) return; $('sgBox').innerHTML = html; $('sgOv').classList.add('on'); }

/* ---------- 위 막대·아래 칸 ---------- */
let hudK = '';
ui.hud = () => { if (!G) return; if (hintT && performance.now() > hintT) { hintT = 0; $('sgHint').textContent = ''; }
  tutTick();
  const nt = G.phase === 'night' ? T('nightN', G.night + 1) : G.phase === 'day' ? T('dayN', G.night + 1) : T('dawn');
  const k = [Math.round(G.shr), Math.floor(G.gold), Math.floor(G.rope), nt, G.barN, G.freeSot].join();
  if (k !== hudK) { hudK = k; $('sgHud').innerHTML = '<div class="sgP"><span class="sgBarO"><i style="width:' + Math.max(0, G.shr / G.shrMax * 100) + '%"></i></span></div><div class="sgP" style="color:#F5B731">' + T('gold') + ' ' + Math.floor(G.gold) + '</div>' +
    (G.ropeCap || G.rope ? '<div class="sgP" style="color:#f2dc9a">' + T('rope') + ' ' + Math.floor(G.rope) + '</div>' : '') + '<div class="sgP">' + nt + '/' + NIGHTS.length + '</div>' + (G.barN ? '<div class="sgP" style="color:#ffe27a">' + T('bar') + ' ' + G.barN + '</div>' : ''); }
  if (ui.undoB) ui.undoB.classList.toggle('dis', !G.undo || G.undoLeft <= 0);
  for (const el of document.querySelectorAll('#sgTals [data-s]')) { const s = G.skl[+el.dataset.s], c = el.firstChild; if (!s || !c) continue; const v = s.cd > 0 ? Math.ceil(s.cd) + '' : ''; if (c.textContent !== v) { c.textContent = v; c.style.background = s.cd > 0 ? 'rgba(0,0,0,.6)' : 'transparent'; } }
  for (const el of document.querySelectorAll('#sgTals [data-h]')) { const h = G.heroes[+el.dataset.h], c = el.firstChild; if (!h || !c) continue; const dn = h.dead > 0, fl = G.phase === 'night' && G.flagCd > 0;
    const v = dn ? Math.ceil(h.dead) + '' : h.cell == null && h.role !== 'support' ? T('place2') : (G.phase === 'night' && h.ult >= 1) ? T('ultReady') : fl ? Math.ceil(G.flagCd) + '' : ''; if (c.textContent !== v) c.textContent = v;
    c.style.background = dn ? 'rgba(0,0,0,.6)' : h.cell == null && h.role !== 'support' ? 'rgba(224,72,47,.4)' : 'transparent'; c.style.fontSize = v.length > 3 ? '12px' : '17px'; el.classList.toggle('ult', G.phase === 'night' && h.ult >= 1 && !dn); }
  const go = $('sgGo'); if (G.phase === 'day') { setTx(go, T('night')); go.classList.toggle('dis', G.pieces.length > 0); } else if (G.phase === 'night') { setTx(go, T('dance') + ' ' + Math.floor(G.dance * 100) + '%'); go.classList.toggle('dis', G.dance < 1); } else go.classList.add('dis'); };
const setTx = (el, s) => { if (el.textContent !== s) el.textContent = s; };
function tutTick() { if (!G.tut) return; if (G.tut === 1 && G.phase === 'day' && !G.pieces.length) { G.tut = 2; hint(T('h_tower'), 7); }
  else if (G.tut === 2 && G.phase === 'day' && G.st.towers > 0 && G.heroes.every(h => h.cell != null || h.role === 'support')) { G.tut = 2.5; hint(T('h_ready'), 7); } }
ui.upd = () => { const t = $('sgTals'); if (!t || !G) return; t.innerHTML = ''; ui.undoB = null;
  if (G.phase === 'day') G.pieces.forEach((k, i) => { const b = document.createElement('div'); b.className = 'sgT' + (i === G.cur ? ' sel' : ''); b.style.background = '#F4E9D2'; b.innerHTML = shapeSvg(k); b.title = T('sh_' + k); b.onclick = () => { G.cur = i; G.rotN = 0; G.ghost = null; closeCtx(); ui.upd(); }; t.appendChild(b); });
  G.heroes.forEach((h, i) => { const b = document.createElement('div'); b.className = 'sgT'; b.dataset.h = i; b.style.backgroundImage = 'url(' + heroIcon(h.id) + ')'; b.innerHTML = '<span class="c"></span><span class="r">' + T('r_' + h.role) + '</span>'; b.addEventListener('pointerdown', ev => heroDown(ev, h)); t.appendChild(b); });
  if (G.phase === 'night') G.skl.forEach((s, i) => { const b = document.createElement('div'); b.className = 'sgT' + (G.aim === i ? ' sel' : ''); b.dataset.s = i; b.style.backgroundColor = SG.ARCH[s.arch].c; b.style.backgroundImage = 'url(' + skIcon(s.id) + ')'; b.innerHTML = '<span class="c"></span>';
    b.onclick = e => { e.stopPropagation(); if (s.cd > 0) return; G.aim = G.aim === i ? null : i; G.pickHero = null; hint(G.aim != null ? T('h_aim', skName(s.id), T('a_' + s.arch)) : '', 3); ui.upd(); }; t.appendChild(b); });
  if (G.phase === 'day' && G.undoLeft > 0) { const u = document.createElement('div'); u.className = 'sgB s' + (G.undo ? '' : ' dis'); u.textContent = T('undo'); u.onclick = () => doUndo(); t.appendChild(u); ui.undoB = u; } hudK = ''; };
function shapeSvg(k) { const c = SHAPES[k], w = Math.max(...c.map(p => p[0])) + 1, h = Math.max(...c.map(p => p[1])) + 1, s = 11; return '<svg width="' + (w * s + 4) + '" height="' + (h * s + 4) + '" style="display:block;margin:0 auto">' + c.map(([x, y]) => '<rect x="' + (x * s + 2) + '" y="' + (y * s + 2) + '" width="' + (s - 1) + '" height="' + (s - 1) + '" rx="2" fill="#8a7a62" stroke="#3A2418" stroke-width="1.5"/>').join('') + '</svg>'; }
function closeCtx() { const c = $('sgCtx'); if (c) { c.style.display = 'none'; c.innerHTML = ''; } if (G) G.sel = null; }
function ctxBtns(list) { const c = $('sgCtx'); c.innerHTML = ''; c.style.display = 'flex'; for (const [t, f, dis] of list) { const b = document.createElement('div'); b.className = 'sgB s' + (dis ? ' dis' : ''); b.textContent = t; b.onclick = e => { e.stopPropagation(); if (!dis) { f(); if (ui.upd) ui.upd(); } }; c.appendChild(b); } }
function openWall(i) { if (G.phase !== 'day') return; G.sel = i; const T0 = G.tw[i], S = G.sk[i];
  if (S) { ctxBtns([[T(S.k) + ': ' + T('dragRope'), closeCtx, 1], [T('remove'), () => { snap(); removeStake(i); G.gold += 15; calcBarrier(); log('unstake'); closeCtx(); }], [T('close'), closeCtx]]); return; }
  if (T0) { const c = upCost(T0); ctxBtns([[T0.lv >= 3 ? T('maxed') : T('upg', c), () => { upTw(i); closeCtx(); }, T0.lv >= 3 || G.gold < c], [T('close'), closeCtx]]); return; }
  const L = []; if (grid[i] === 1) for (const k in SG.TW) L.push([T(k) + ' ' + SG.TW[k].cost, () => { buildTw(i, k); closeCtx(); }, G.gold < SG.TW[k].cost]);
  if (stakesOn()) { L.push([T('jang') + ' ' + SG.STK.jang.cost, () => { buildStake(i, 'jang'); closeCtx(); }, G.gold < SG.STK.jang.cost]); L.push([G.freeSot ? T('sot') + ' ' + T('free') : T('sot') + ' ' + SG.STK.sot.cost, () => { if (G.freeSot) { if (buildStake(i, 'sot', true)) G.freeSot--; } else buildStake(i, 'sot'); closeCtx(); }, !G.freeSot && G.gold < SG.STK.sot.cost]); }
  L.push([T('close'), closeCtx]); ctxBtns(L); }
function openRope(r) { ctxBtns([[T('remove'), () => { snap(); G.ropes = G.ropes.filter(x => x !== r); G.rope += r.L; calcBarrier(); log('unrope'); closeCtx(); }], [T('close'), closeCtx]]); }


/* ---------- 터치: 긋기(말뚝→말뚝 금줄, 자동 맞춤), 조각 끌어 놓기, 큰 판정 ---------- */
function wpos(ev) { const r = ui.cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * VH - OY }; }
const cellAt = (x, y) => { const c = Math.floor(x / CS), r = Math.floor((y - GY) / CS); return c >= 0 && r >= 0 && c < COLS && r < ROWS ? idx(c, r) : null; };
ui.stakeNear = (x, y, rad, not) => { let b = null, bd = rad; for (const i in G.sk) { if (G.sk[i].down || +i === not) continue; const P = stakeXY(+i); const d = Math.min(Math.hypot(P.x - x, P.y - 30 - y), Math.hypot(P.x - x, P.y - y)); if (d < bd) { bd = d; b = +i; } } return b; };
function ropeNear(x, y) { let b = null, bd = 44; for (const r of G.ropes) { const A = stakeXY(r.a), B = stakeXY(r.b); const d = Math.min(distSeg(x, y + 40, A.x, A.y, B.x, B.y), distSeg(x, y, A.x, A.y - 46, B.x, B.y - 46)); if (d < bd) { bd = d; b = r; } } return b; }
/* 장수 자리 큰 판정: 손가락 칸이 안 되면 둘레 8칸 중 가까운 곳 */
function heroCellNear(h, x, y) { const i0 = cellAt(x, y); if (i0 != null && heroOK(h, i0)) return i0; let b = null, bd = 1e9; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const i = cellAt(x + dc * CS, y + dr * CS); if (i == null || !heroOK(h, i)) continue; const P = cellXY(i), d = Math.hypot(P.x - x, P.y - y); if (d < bd) { bd = d; b = i; } } return b != null ? b : i0; }
function bindInput() { const cv = ui.cv;
  cv.addEventListener('pointerdown', ev => { if (!G || G.over || G.phase === 'card' || G.phase === 'prep') return; const p = wpos(ev); try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
    const s = G.phase === 'day' || G.phase === 'night' ? ui.stakeNear(p.x, p.y, 60) : null; ui.pd = { x0: p.x, y0: p.y, x: p.x, y: p.y, s, moved: false, piece: G.phase === 'day' && G.pieces.length > 0 && s == null && G.aim == null && !G.pickHero }; });
  cv.addEventListener('pointermove', ev => { const pd = ui.pd; if (!pd || !G) return; const p = wpos(ev); pd.x = p.x; pd.y = p.y; if (Math.hypot(p.x - pd.x0, p.y - pd.y0) > 22) pd.moved = true;
    if (pd.piece && pd.moved && G.phase === 'day' && G.pieces.length) { const sp = snapPlace(rot(SHAPES[G.pieces[G.cur]], G.rotN), p.x, p.y - 50); G.ghost = sp ? { c: sp.c, r: sp.r, ok: true } : null; } });
  cv.addEventListener('pointerup', ev => { const pd = ui.pd; ui.pd = null; if (!pd || !G) return; const p = wpos(ev); tap(p, pd, pd.moved); });
  cv.addEventListener('pointercancel', () => { ui.pd = null; });
  document.addEventListener('pointermove', ev => { const d = ui.drag; if (!d || !G) return; if (Math.hypot(ev.clientX - d.cx0, ev.clientY - d.cy0) > 12) { d.moved = true; G.pickHero = d.hero; } if (d.moved) { const p = wpos(ev); d.cell = heroCellNear(d.hero, p.x, p.y - 40); } });
  document.addEventListener('pointerup', ev => { const d = ui.drag; if (!d) return; ui.drag = null; if (!G) return; const h = d.hero;
    if (d.moved) { G.pickHero = null; const p = wpos(ev); const r = ui.cv.getBoundingClientRect(); if (ev.clientY > r.bottom - 10 || d.cell == null) { ui.upd(); return; } heroTo(h, d.cell); ui.upd(); return; }
    if (G.phase === 'night' && h.ult >= 1 && h.dead <= 0) { heroUlt(h); ui.upd(); return; }
    if (G.phase === 'night' && G.flagCd > 0) { hint(T('h_flag'), 1.5); return; }
    G.pickHero = G.pickHero === h ? null : h; G.aim = null; hint(G.pickHero ? T(h.role === 'block' ? 'h_pBlock' : h.role === 'range' ? 'h_pRange' : 'h_pSup', h.n) : '', 3); ui.upd(); }); }
function heroDown(ev, h) { ev.preventDefault(); if (!G || G.phase === 'card' || h.dead > 0) return; ui.drag = { hero: h, cx0: ev.clientX, cy0: ev.clientY, moved: false, cell: null }; }
function heroTo(h, i) { if (G.phase === 'night') { if (G.flagCd > 0) { hint(T('h_flag'), 1.5); return false; } if (putHero(h, i, 'flag')) { G.flagCd = 20; G.st.flag++; snd('tie'); return true; } return false; } snap(); const ok2 = putHero(h, i); if (!ok2) G.undo = null; return ok2; }
function tap(p, d, moved) {
  if (G.aim != null && !moved) { const k = G.aim; G.aim = null; castSkill(k, p.x, p.y); ui.upd(); return; }
  if (G.pickHero && !moved) { const h = G.pickHero; G.pickHero = null; const i = heroCellNear(h, p.x, p.y + 10); if (i != null) heroTo(h, i); ui.upd(); return; }
  if (d.s != null && moved) { const t = ui.stakeNear(p.x, p.y, 80, d.s); if (t != null) addRope(d.s, t); else hint(T('h_drop'), 2); return; }
  if (d.piece && moved) { if (G.ghost) ctxBtns([[T('place'), confirmPlace], [T('rotate'), rotPiece]]); else hint(T('h_noPlace'), 1.5); return; }
  if (moved) return;
  if (G.phase === 'day' && G.pieces.length) { const cells = rot(SHAPES[G.pieces[G.cur]], G.rotN);
    if (G.ghost && G.ghost.ok && cells.some(([x, y]) => { const c = G.ghost.c + x, r = G.ghost.r + y; return Math.abs(cx(c) - p.x) < 50 && Math.abs(cy(r) - p.y) < 50; })) { confirmPlace(); return; }
    const sp = snapPlace(cells, p.x, p.y); if (sp) { G.ghost = { c: sp.c, r: sp.r, ok: true }; ctxBtns([[T('place'), confirmPlace], [T('rotate'), rotPiece]]); } else { G.ghost = null; hint(T('h_noPlace'), 1.5); } return; }
  const r = ropeNear(p.x, p.y); if (r && r.broken) { sendRetie(r); closeCtx(); return; }
  const i = cellAt(p.x, p.y + 10); if (i == null) { movP(p); return; }
  if (grid[i] === 1 || (grid[i] === 2 && stakesOn())) { if (G.phase === 'day') { openWall(i); return; } }
  if (grid[i] === 3) { sendFix(i); closeCtx(); return; }
  if (r && G.phase === 'day') { openRope(r); return; }
  movP(p); }
function confirmPlace() { if (!G.ghost || !G.ghost.ok) return; const k = G.pieces[G.cur]; snap(); if (place(rot(SHAPES[k], G.rotN), G.ghost.c, G.ghost.r)) { log('piece', k); G.pieces.splice(G.cur, 1); G.cur = 0; G.rotN = 0; G.ghost = null; closeCtx(); ui.upd(); } else G.undo = null; }
function rotPiece() { G.rotN = (G.rotN + 1) % 4; if (G.ghost) { const sp = snapPlace(rot(SHAPES[G.pieces[G.cur]], G.rotN), cx(G.ghost.c) + 30, cy(G.ghost.r) + 30); G.ghost = sp ? { c: sp.c, r: sp.r, ok: true } : null; } }
function movP(p) { G.p.tx = Math.max(30, Math.min(690, p.x)); G.p.ty = Math.max(GY, Math.min(1060, p.y)); G.p.job = null; closeCtx(); }

/* ---------- 출전 준비: 기술 3칸(처용무 고정 + 2칸) ---------- */
function prep(cfg, go, old) { const owned = ownedOf(cfg); const sv = loadSv(); let slots = (sv.slots || []).filter(id => owned.some(o => o.id === id)); for (const o of owned.slice().sort((a, b) => b.star - a.star)) if (slots.length < 2 && slots.indexOf(o.id) < 0) slots.push(o.id); let sel = 0;
  const comps = (cfg.companions || []).slice(0, 2);
  const draw = () => { const so = id => owned.find(o => o.id === id) || { id, n: skName(id), star: 1, arch: SG.archOf(id) };
    openOv('<h2>' + T('title') + '</h2><p>' + T('sub') + '</p><p style="color:#ffe27a;font-weight:900;margin:6px 0 2px">' + T('slots') + '</p><p style="font-size:13px">' + T('slotHelp') + '</p>' +
      '<div class="sgSlots"><div class="sgSlot"><img src="' + skIcon('dance') + '" onerror="this.style.visibility=\'hidden\'"><b>' + T('dance') + '</b><br><small>' + T('fixed') + '</small></div>' +
      [0, 1].map(i => { const s = slots[i] ? so(slots[i]) : null; return '<div class="sgSlot' + (sel === i ? ' sel' : '') + '" data-slot="' + i + '">' + (s ? '<img src="' + skIcon(s.id) + '" onerror="this.style.visibility=\'hidden\'"><b>' + NM(s.n) + '</b><br><small>' + T('lv', s.star) + '</small>' : '+') + '</div>'; }).join('') + '</div>' +
      (slots[sel] ? '<p style="font-size:13px;color:#cfe8ff">' + T('a_' + SG.archOf(slots[sel])) + ' · ' + T('cd', SG.ARCH[SG.archOf(slots[sel])].cd) + '</p>' : '') +
      '<div class="sgSk">' + owned.map(o => '<div class="sgSkI' + (slots.indexOf(o.id) >= 0 ? ' on' : '') + '" data-sk="' + o.id + '"><img src="' + skIcon(o.id) + '" onerror="this.style.visibility=\'hidden\'">' + NM(o.n) + ' ' + T('lv', o.star) + '</div>').join('') + '</div><p style="font-size:12px">' + T('passive') + '</p>' +
      '<p style="color:#ffe27a;font-weight:900;margin:8px 0 2px">' + T('heroes') + '</p><div class="sgHr">' + comps.map(id => '<div>' + compN(id) + ' · ' + T('r_' + SG.roleOf(id)) + '</div>').join('') + '</div>' +
      '<div style="display:flex;gap:8px;justify-content:center;margin-top:10px"><div class="sgB" id="sgPrepGo" style="min-width:140px">' + T('go') + '</div><div class="sgB s" id="sgPrepOld">' + T('oldWay') + '</div></div>');
    $('sgBox').querySelectorAll('[data-slot]').forEach(el => el.onclick = () => { sel = +el.dataset.slot; draw(); });
    $('sgBox').querySelectorAll('[data-sk]').forEach(el => el.onclick = () => { const id = el.dataset.sk, j = slots.indexOf(id); if (j >= 0) { sel = j; draw(); return; } slots[sel] = id; sel = sel ? 0 : 1; draw(); });
    $('sgPrepGo').onclick = () => { closeOv(); saveSv(o => o.slots = slots.slice()); go(slots.slice()); }; $('sgPrepOld').onclick = () => { closeOv(); old(); }; };
  draw(); }
/* ---------- 새벽 카드 ---------- */
ui.cards = offer => { const gift = G.ghostGift ? '<br><b style="color:#F5B731">' + T('cardGhost', SG.ROPE0[G.ch], SG.SOT0[G.ch]) + '</b>' : '';
  openOv('<h2>' + T('cardT', G.night) + '</h2><p>' + T('cardP', 55 + G.night * 15) + gift + '</p><div class="sgCards">' + offer.map((o, i) => '<div class="sgCard" data-i="' + i + '">' + shapeSvg(o.s) + '<b>' + T('sh_' + o.s) + '</b><small>+ ' + o.b.n + '</small></div>').join('') + '</div>');
  const bx = $('sgBox'); if (bx) bx.querySelectorAll('.sgCard').forEach(el => el.onclick = () => pickCard(+el.dataset.i)); };
ui.cardsClose = () => closeOv();
ui.cardsClose = () => closeOv();


/* ---------- 시험 봇: window.__sgBot = { dumb, hrand, fast } ---------- */
let botT = 0;
function bestPlace(k) { let best = null, bl = -1; const dumb = DUMB(); for (let n = 0; n < 4; n++) { const cells = rot(SHAPES[k], n); for (let r = 1; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) { const L = canPlace(cells, c, r); if (L === false) continue; const sc = L + R() * (dumb ? 4 : .5); if (sc > bl) { bl = sc; best = [cells, c, r, n]; } } } return best; }
function ghostLine(ei) { return [{ x: cx(ENTR[ei][0]), y: GY - 20 }, { x: SHR.x, y: SHR.y - 60 }]; }
function bestRopeFor(ei, prefer) { const [a, b] = ghostLine(ei); let best = null, bs = -1e9; const cand = []; for (let i = 0; i < grid.length; i++) if ((grid[i] === 1 || grid[i] === 2) && !G.tw[i] && !(G.sk[i] && G.sk[i].down) && !G.heroes.some(h => h.cell === i)) cand.push(i);
  for (const i of cand) for (const j of cand) { if (i >= j) continue; const L = ropeLen(i, j); if (L > ROPE_MAX || L < 70 || L > G.rope) continue; if (!segX(a, b, stakeXY(i), stakeXY(j))) continue; if (G.ropes.some(r => (r.a === i && r.b === j) || (r.a === j && r.b === i))) continue;
    const have = (G.sk[i] ? 1 : 0) + (G.sk[j] ? 1 : 0), y = (stakeXY(i).y + stakeXY(j).y) / 2, s = have * 120 - L * .3 + (prefer ? -Math.abs(y - prefer) * .3 : 0); if (s > bs) { bs = s; best = [i, j]; } } return best; }
function pathVis() { const vis = new Uint16Array(COLS * ROWS); for (const [c0, r0] of ENTR) { let c = c0, r = r0, n = 0; while (n++ < 200) { vis[idx(c, r)]++; const nx = nextCell({ c, r }); if (!nx) break; c = nx[0]; r = nx[1]; } } return vis; }
function botHeroes() { const B = BOT() || {}; if (B.nohero) return;
  const rnd = h => B.hrand && (!B.hr || B.hr === h.role); if (B.hrand) { for (const h of G.heroes) { if (!rnd(h)) continue; if (h.cell != null && heroOK(h, h.cell) && G.night > 0) continue; const L = []; for (let i = 0; i < grid.length; i++) { const o = h.cell; h.cell = null; if (heroOK(h, i)) L.push(i); h.cell = o; } if (L.length) putHero(h, L[(R() * L.length) | 0]); } if (!B.hr) return; }
  const vis = pathVis();
  for (const h of G.heroes) { if (rnd(h)) continue; let bi = -1, bs = -1; const keep = h.cell; h.cell = null;
    for (let i = 0; i < grid.length; i++) { if (!heroOK(h, i)) continue; const c = i % COLS, r = (i / COLS) | 0; let s = 0;
      if (h.role === 'block') { if (!vis[i] || r < 3 || r > 12) continue; let tw = 0; for (let j = 0; j < grid.length; j++) if (grid[j] === 1 && Math.abs((j % COLS) - c) <= 2 && Math.abs(((j / COLS) | 0) - r) <= 2) tw++; s = vis[i] * 10 + r * 2 + tw; }
      else if (h.role === 'range') { for (let j = 0; j < grid.length; j++) if (vis[j] && Math.hypot(cx(j % COLS) - cx(c), cy((j / COLS) | 0) - cy(r)) < h.rng + 20) s += vis[j]; for (const k in G.tw) if (G.tw[k].k === 'arrow' && Math.abs((k % COLS) - c) <= 1 && Math.abs(((k / COLS) | 0) - r) <= 1) s += 6; }
      else { s = (BAR && BAR[i] ? 50 : 0) + vis[i] * 3 + r; let w = 0; for (let j = 0; j < grid.length; j++) if (grid[j] === 1 && Math.hypot(cx(j % COLS) - cx(c), cy((j / COLS) | 0) - cy(r)) < 150) w++; s += w; }
      if (s > bs) { bs = s; bi = i; } }
    h.cell = keep; if (bi >= 0 && bi !== keep) putHero(h, bi); else if (bi < 0) h.cell = keep; } }
function botDay() { const dumb = DUMB();
  while (G.pieces.length) { const b = bestPlace(G.pieces[0]); if (b) place(b[0], b[1], b[2]); G.pieces.shift(); }
  if ((BOT() || {}).lazy && G.night > 0) { startNight(); return; }
  const nx = NIGHTS[G.night] || [];
  if (stakesOn()) { const lanes = [...new Set(nx.filter(s => EN(s[1]).ghost || EN(s[1]).fly || s[1] === 'boss').map(s => s[0]))], axes = nx.some(s => EN(s[1]).axe);
    for (const ei of lanes) { const want = dumb ? 1 : (axes ? 2 : 1); for (let w = 0; w < want; w++) { const L0 = ghostLine(ei), have = G.ropes.filter(r => !r.broken && segX(L0[0], L0[1], stakeXY(r.a), stakeXY(r.b))).length; if (have > w) continue; const pr = bestRopeFor(ei, w ? 900 : 650); if (!pr) break;
      for (const i of pr) if (!G.sk[i]) { const k = G.freeSot ? 'sot' : (dumb ? 'jang' : (G.gold > 120 ? 'sot' : 'jang')); if (k === 'sot' && G.freeSot) { if (buildStake(i, 'sot', true)) G.freeSot--; } else buildStake(i, k); } if (G.sk[pr[0]] && G.sk[pr[1]]) addRope(pr[0], pr[1]); } }
    if (!dumb && G.rope > 150) { for (let tries = 0; tries < 20 && G.rope > 100; tries++) { let done = false; const cand = Object.keys(G.sk).map(Number).filter(i => !G.sk[i].down);
      for (const i of cand) { for (let j = 0; j < grid.length && !done; j++) { if (grid[j] !== 1 || G.tw[j] || G.sk[j] || G.heroes.some(h => h.cell === j) || ropeLen(i, j) > 200 || ropeLen(i, j) > G.rope) continue; const b0 = G.barN; G.sk[j] = { k: 'jang', cd: 0 }; G.ropes.push({ a: i, b: j, L: ropeLen(i, j), hp: 200, max: 200, high: false }); calcBarrier(); const gain = G.barN - b0; G.ropes.pop(); delete G.sk[j]; calcBarrier(); if (gain >= 3 && G.gold >= SG.STK.jang.cost) { buildStake(j, 'jang'); addRope(i, j); done = true; } } if (done) break; } if (!done) break; } } }
  botHeroes();
  const rh = G.heroes.filter(h => h.role === 'range' && h.cell != null), near = [];
  for (let i = 0; i < grid.length; i++) { if (grid[i] !== 1 || G.tw[i] || G.sk[i] || G.heroes.some(h => h.cell === i)) continue; const c = i % COLS, r = (i / COLS) | 0; let n = 0;
    for (let yy = -2; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) { const c2 = c + xx, r2 = r + yy; if (c2 < 0 || r2 < 0 || c2 >= COLS || r2 >= ROWS) continue; if (FLOW[idx(c2, r2)] >= 0) n += BAR && BAR[idx(c2, r2)] ? 2 : 1; }
    if (rh.some(h => Math.abs((h.cell % COLS) - c) <= 1 && Math.abs(((h.cell / COLS) | 0) - r) <= 1)) n += 2; near.push([dumb ? n + R() * 3 : n, i]); }
  near.sort((a, b) => b[0] - a[0]);
  const air = nx.some(s => EN(s[1]).fly || EN(s[1]).ghost); let guard = 0;
  while (guard++ < 20) { const have = Object.values(G.tw), want = air && have.filter(t => t.k === 'arrow').length < 3 ? 'arrow' : have.length % 3 === 1 ? 'cannon' : 'arrow';
    const up = !dumb && have.length >= 4 ? Object.keys(G.tw).find(i => G.tw[i].lv < 2) : null;
    if (up && G.gold >= SG.TW[G.tw[up].k].cost * 1.2 + 10 && R() < .5) { if (!upTw(+up)) break; continue; }
    if (!near.length || G.gold < SG.TW[want].cost + (stakesOn() && !dumb ? 20 : 0)) break; const [, i] = near.shift(); if (G.tw[i]) continue; buildTw(i, want); }
  G.p.tx = 360; G.p.ty = 1000; startNight(); }
function botNight() { const dumb = DUMB(), live = G.en.filter(e => !e.dead);
  if (!dumb) { const cl = (f, R2) => { let b = null, bn = 0; for (const e of live) { if (!f(e)) continue; let n = 0; for (const o of live) if (f(o) && Math.abs(o.x - e.x) < R2 && Math.hypot(o.x - e.x, o.y - e.y) < R2) n += o.hp; if (n > bn) { bn = n; b = e; } } return [b, bn]; };
    G.skl.forEach((s, i) => { if (s.cd > 0) return; const sp = ['bolt', 'holy', 'chain'].indexOf(s.arch) >= 0; const [b, n] = sp ? cl(e => EN(e.k).ghost || EN(e.k).boss || e.y > 820, 150) : cl(e => groundEn(e) && e.y > 560, 120); if (b && n > (sp ? 220 : 280)) castSkill(i, b.x, b.y); });
    for (const h of G.heroes) if (h.ult >= 1 && h.dead <= 0) { const x = h.cell == null ? SHR.x : h.x, y = h.cell == null ? SHR.y : h.y, n = live.filter(e => Math.hypot(e.x - x, e.y - y) < (h.role === 'range' ? 400 : 220)).length; const broken = G.ropes.some(r => r.broken) || grid.some(v => v === 3); if (n >= 5 || (h.role === 'support' && broken) || live.some(e => EN(e.k).boss && e.y > 700)) heroUlt(h); }
    const eu = G.heroes.find(h => h.role === 'block'); if (eu && !(BOT() || {}).hrand && G.flagCd <= 0 && eu.cell != null && eu.dead <= 0 && !eu.held.length) { const nr = live.filter(e => groundEn(e) && e.r >= 9 && Math.hypot(e.x - eu.x, e.y - eu.y) > 150); if (nr.length >= 3) { const e = nr.sort((a, b) => b.r - a.r)[0], n2 = nextCell(e); if (n2 && heroOK(eu, idx(n2[0], n2[1]))) { putHero(eu, idx(n2[0], n2[1]), 'flag'); G.flagCd = 20; G.st.flag++; } } } }
  if (G.dance >= 1 && (grid.filter(v => v === 3).length >= 3 || G.ropes.filter(r => r.broken).length >= 2 || G.shr < 40)) { useDance(); return; }
  if (!dumb && !G.p.job) { const br = G.ropes.filter(r => r.broken && G.sk[r.a] && G.sk[r.b] && !G.sk[r.a].down && !G.sk[r.b].down); if (br.length) { sendRetie(br[0]); return; }
    if (G.gold >= 10) { let bi = -1, bs = -1; for (let i = 0; i < grid.length; i++) if (grid[i] === 3) { const s = ((i / COLS) | 0) + (G.sk[i] ? 20 : 0); if (s > bs) { bs = s; bi = i; } } if (bi >= 0) sendFix(bi); } } }
function botTick(dt) { botT -= dt; if (botT > 0) return; botT = .4;
  if (G.phase === 'card') { if (G.offer) { let i = 0; if (!DUMB()) { let bl = -1; G.offer.forEach((o, j) => { const b = bestPlace(o.s); const L = b ? canPlace(b[0], b[1], b[2]) : 0; const bonus = /rope|sot/.test(o.b.id) && G.night >= G.stakeN ? 6 : /tw|hero|evo/.test(o.b.id) ? 4 : 0; if (L + bonus > bl) { bl = L + bonus; i = j; } }); } pickCard(i); } return; }
  if (G.phase === 'day') { botDay(); return; } if (G.phase === 'night') botNight(); }


/* ---------- 시작·감싸기 ---------- */
const sgOn = () => { try { return localStorage.getItem('sg_on') === '1'; } catch (e) { return false; } };
/* CV2-hf 진행한 계정은 1막도 act 1 이 올 수 있음 → act 0·1 은 1막. 옛 전투로 간 까닭은 기기에 sg_last 로 남김(SGB.why) */
function sgWhy(cfg) { if (!sgOn()) return 'off'; if (!cfg) return 'nocfg'; if (cfg.__old) return 'old'; if ((cfg.mode || 'adventure') !== 'adventure') return 'mode:' + cfg.mode; if ((cfg.act | 0) > 1) return 'act:' + cfg.act; if (cfg.nightmare) return 'nightmare'; if (cfg.wbBoss || cfg.arena || cfg.mdk || cfg.dgKind) return 'special'; if ((cfg.chapter | 0) < 1 || (cfg.chapter | 0) > 3) return 'ch:' + cfg.chapter; return ''; }
function shouldSg(cfg) { const w = sgWhy(cfg); try { if (sgOn() && cfg && !cfg.__old) localStorage.setItem('sg_last', JSON.stringify({ t: Date.now(), ch: cfg.chapter | 0, act: cfg.act | 0, nm: !!cfg.nightmare, mode: cfg.mode || '', why: w || 'sg' })); } catch (e) {} return !w; }
let oldStart = null;
function begin(cfg) { newGame(cfg); mkProps(); fit(); preload(G.ch); active.on = true; ui.upd(); closeCtx(); lastT = 0; if (!raf) raf = requestAnimationFrame(loop); }
function start(cfg, onEnd) { mkDom(); ui.pch = cfg.chapter | 0; ui.phs = (cfg.companions || []).slice(0, 2).map(compSpr); loadMan(); if (ui.manOk) preload(ui.pch, ui.phs); active.onEnd = onEnd || null; active.on = false; G = null; ui.root.classList.add('on'); ui.err = 0; ui.hint('', .1);
  try { const st = document.getElementById('stage'); if (st) st.style.display = 'none'; } catch (e) {}
  if (window.__sgBot || cfg.noPrep) { begin(cfg); return; }
  prep(cfg, slots => begin(Object.assign({}, cfg, { slots })), () => { ui.hide(); try { (oldStart || window.JZB.start)(Object.assign({}, cfg, { __old: 1 })); } catch (e) { console.error(e); } }); }
function wrap() { const J = window.JZB; if (!J) return false; if (J.__sg) return true; J.__sg = 1; const o = J.start, oh = J.hide, op = J.pause; oldStart = cfg => o.call(J, cfg);
  J.start = cfg => { if (shouldSg(cfg)) { try { start(cfg, J.onEnd); return; } catch (e) { console.error('SG start', e); ui.hide(); } } return o.call(J, cfg); };
  J.hide = () => { if (ui.root && ui.root.classList.contains('on')) ui.hide(); return oh.call(J); };
  if (typeof op === 'function') J.pause = on => { if (G && active.on) { G.paused = !!on; return; } return op.call(J, on); };
  return true; }
/* 순수 시뮬레이션(화면 없이): 봇 균형 맞추기용 */
function sim(cfg, bo, dt) { window.__sgBot = Object.assign({ noMeta: 1 }, bo || {}); let res = null; window.__sgBot.done = r => { res = r; }; newGame(Object.assign({ noPrep: 1 }, cfg)); active.on = false; dt = dt || 1 / 30; let n = 0;
  try { while (!res && n++ < 30 * 60 * 40) update(dt); } finally { window.__sgBot = null; } const out = res || { timeout: 1, night: G && G.night, ch: cfg.chapter }; G = null; return out; }
window.SGB = { start, wrap, sim, shouldSg, why: sgWhy, sgOn, get G() { return G; }, get q() { return ui.q; }, setQ: q => { window.__sgQ = q; }, fps: () => { const f = perf.fr.slice(-300); if (!f.length) return null; const av = f.reduce((a, b) => a + b, 0) / f.length, mx = Math.max(...f); return { avg: Math.round(1000 / av), min: Math.round(1000 / mx), q: ui.q, n: f.length, u: +(perf.u || 0).toFixed(1), r: +(perf.r || 0).toFixed(1), h: +(perf.h || 0).toFixed(1), um: Math.round(perf.um || 0), rm: Math.round(perf.rm || 0), lay: Math.round(perf.lay || 0), ld: Math.round(perf.ld || 0), gr: Math.round(perf.gr || 0), fxm: Math.round(perf.fxm || 0), slow: (ui.slow || []).slice(-6) }; },
  scr: (x, y) => { const r = ui.cv.getBoundingClientRect(); return { x: r.left + x / W * r.width, y: r.top + (y + OY) / VH * r.height }; }, stakeXY, cellXY, cx, cy, COLS, pickCard, startNight, useDance, castSkill, heroUlt, putHero, place, bestPlace, doUndo, hide: () => ui.hide(), get grid() { return grid; } };
/* 켜져 있으면 타이틀 뒤 4초에 1장 그림부터 미리 받기(전투 들어가자마자 캐릭터가 안 보이는 일 막기) */
if (sgOn()) setTimeout(() => { try { ui.pch = ui.pch || 1; loadMan(); } catch (e) {} }, 4000);
if (!wrap()) { let n = 0; const iv = setInterval(() => { if (wrap() || ++n > 200) clearInterval(iv); }, 100); }
})();
