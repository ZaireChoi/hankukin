/* CV1·CV2 새 전투 '성벽과 금줄' (?sg=1 일 때만). 1막 1~10장 모험을 새 전투로 돌리고 결과는 JZB.onEnd 로 옛 결과 화면. battle.js·meta.js 는 그대로, JZB.start 를 감싸서 연결 */
(function () {
'use strict';
if (window.SGB) return;
const SG = window.SGD; if (!SG) return;
const T = (k, a, b) => (window.SGT ? window.SGT(k, a, b) : k), NM = s => (window.SGN ? window.SGN(s) : s);
/* CV2: 판 10칸x15줄, 칸 60, 논리 폭 600(화면에서 1.2배 커짐) */
const W = 600; let VH = 1240, OY = 0, SC = 1, DPR = 1;
const CS = 60, COLS = 10, ROWS = 15, GY = 106, GB = GY + ROWS * CS, SHR = { x: 300, y: GB + 90 };
const EXIT = [[4, ROWS - 1], [5, ROWS - 1]];
const cx = c => c * CS + CS / 2, cy = r => GY + r * CS + CS / 2, idx = (c, r) => r * COLS + c;
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }, rr = (a, b) => a + R() * (b - a);
let G = null, grid = null, FLOW = null, BAR = null, ENTR = [], NIGHTS = [];
const BOT = () => window.__sgBot || null, DUMB = () => !!(window.__sgBot && window.__sgBot.dumb);
const ui = {}; /* 화면 조각: hint, upd, cards, end, layerDirty */
const hint = (s, t, pr) => { if (G && t && t <= 2 && s) G.mis = (G.mis | 0) + 1; if (ui.hint) ui.hint(s, t, pr); };
const FEAT = () => (G && SG.FEAT[G.ch]) || {};

/* ---------- 적 ---------- */
function EN(k) { return k === 'boss' ? G.bossDef : k === 'boss2' ? G.boss2Def : k === 'boss3' ? G.boss3Def : (SG.EN[k] || SG.EN.peasant); }
const sprOf = (k, d) => (k === 'boss' || k === 'boss2' || k === 'boss3' ? bossSpr() : ((d && d.spr) || k) + (d && d.tint ? '#' + d.tint : ''));

/* ---------- 격자·길. 0 빈 땅 1 성벽 2 바위 3 무너진 터 4 못 지나는 땅(물·잔해·얼음) 5 지나가지만 못 짓는 땅(여울·다리) ---------- */
function passable(c, r) { if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return false; return PASS[grid[idx(c, r)]] === 1; }
function bfs() { const d = new Int16Array(COLS * ROWS).fill(-1), q = []; for (const [c, r] of EXIT.concat(EXIT2)) if (passable(c, r)) { d[idx(c, r)] = 0; q.push(idx(c, r)); }
  for (let h = 0; h < q.length; h++) { const i = q[h], c = i % COLS, r = (i / COLS) | 0; for (const [dx, dy] of D4) { const nc = c + dx, nr = r + dy; if (!passable(nc, nr)) continue; const j = idx(nc, nr); if (d[j] >= 0) continue; d[j] = d[i] + 1; q.push(j); } } return d; }
const pathOK = d => ENTR.concat(LAND).every(([c, r]) => d[idx(c, r)] > 0);
const pathLenSum = d => ENTR.concat(LAND).reduce((a, [c, r]) => a + d[idx(c, r)], 0);
function segX(a, b, c, d) { const cr = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); const d1 = cr(c, d, a), d2 = cr(c, d, b), d3 = cr(a, b, c), d4 = cr(a, b, d); return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)); }
function distSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1; let t = ((px - ax) * dx + (py - ay) * dy) / L; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - dx * t, py - ay - dy * t); }
const stakeXY = i => ({ x: cx(i % COLS), y: cy((i / COLS) | 0) });
const cellXY = stakeXY;
function edgeRope(a, b) { const A = cellXY(a), B = cellXY(b); for (const r of G.ropes) { if (r.broken) continue; if (segX(A, B, stakeXY(r.a), stakeXY(r.b))) return r; } return null; }
/* 결계: 성벽과 끊기지 않은 금줄로 둘러싸여 입구·출구에서 줄을 넘지 않고는 못 닿는 빈 칸(한 덩어리 14칸까지) */
function calcBarrier() {
  const N = COLS * ROWS, seen = new Uint8Array(N), q = [];
  for (const [c, r] of ENTR.concat(EXIT, LAND, EXIT2)) if (passable(c, r)) { seen[idx(c, r)] = 1; q.push(idx(c, r)); }
  for (let h = 0; h < q.length; h++) { const i = q[h], c = i % COLS, r = (i / COLS) | 0; for (const [dx, dy] of D4) { const nc = c + dx, nr = r + dy; if (!passable(nc, nr)) continue; const j = idx(nc, nr); if (seen[j] || edgeRope(i, j)) continue; seen[j] = 1; q.push(j); } }
  BAR = new Uint8Array(N); let n = 0; const vis = new Uint8Array(N);
  for (let i0 = 0; i0 < N; i0++) { if (vis[i0] || seen[i0] || !passable(i0 % COLS, (i0 / COLS) | 0) || !(FLOW && FLOW[i0] >= 0)) continue; const comp = [i0]; vis[i0] = 1;
    for (let h = 0; h < comp.length; h++) { const i = comp[h], c = i % COLS, r = (i / COLS) | 0; for (const [dx, dy] of D4) { const nc = c + dx, nr = r + dy; if (!passable(nc, nr)) continue; const j = idx(nc, nr); if (vis[j] || seen[j] || edgeRope(i, j)) continue; vis[j] = 1; comp.push(j); } }
    if (comp.length <= 14) for (const i of comp) { BAR[i] = 1; n++; } }
  { const n0 = G.barN | 0; G.barN = n; if (n > n0) barEmit(); } G.st.barMax = Math.max(G.st.barMax, n); ui.layerDirty = 1;
}
/* 무너진 터를 다시 쌓아도 길이 남는지 */
function fixOK(i) { if (grid[i] !== 3) return false; grid[i] = 1; const ok0 = pathOK(bfs()); grid[i] = 3; return ok0; }
function recalc() { FLOW = bfs(); calcBarrier(); if (G) G.jinD = 1; ui.layerDirty = 1; ui.roadDirty = 1; G.fixC = null; }
function nextCell(e, F) { F = F || FLOW; let best = null, bd = F[idx(e.c, e.r)]; if (bd < 0) bd = 9999;
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const nc = e.c + dx, nr = e.r + dy; if (!passable(nc, nr)) continue; const v = F[idx(nc, nr)]; if (v >= 0 && v < bd) { bd = v; best = [nc, nr]; } } return best; }

/* ---------- 성벽 조각 ---------- */
const SHAPES = { I2: [[0, 0], [1, 0]], I3: [[0, 0], [1, 0], [2, 0]], I4: [[0, 0], [1, 0], [2, 0], [3, 0]], L: [[0, 0], [0, 1], [0, 2], [1, 2]], J: [[1, 0], [1, 1], [1, 2], [0, 2]], T: [[0, 0], [1, 0], [2, 0], [1, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], O: [[0, 0], [1, 0], [0, 1], [1, 1]], ONG: [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1]] };
function rot(cells, n) { let c = cells; for (let i = 0; i < n; i++) c = c.map(([x, y]) => [-y, x]); const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); return c.map(([x, y]) => [x - mx, y - my]); }
const groundEn = e => { const d = EN(e.k); return !d.fly && !d.ghost; };
function canPlace(cells, c0, r0) {
  for (const [x, y] of cells) { const c = c0 + x, r = r0 + y; if (c < 0 || r < 1 || c >= COLS || r >= ROWS - 1) return false; const v = grid[idx(c, r)]; if (!buildable(idx(c, r), v)) return false;
    if (G.en.some(e => !e.dead && groundEn(e) && e.c === c && e.r === r)) return false; if (G.heroes.some(h => h.role !== 'range' && h.cell === idx(c, r))) return false; }
  const save = cells.map(([x, y]) => grid[idx(c0 + x, r0 + y)]); cells.forEach(([x, y]) => grid[idx(c0 + x, r0 + y)] = 1); const d = bfs(); const ok = pathOK(d); const L = ok ? pathLenSum(d) : 0; cells.forEach(([x, y], i) => grid[idx(c0 + x, r0 + y)] = save[i]); return ok ? L : false; }
function place(cells, c0, r0) { if (canPlace(cells, c0, r0) === false) { hint(T('h_noBlock'), 2); return false; }
  cells.forEach(([x, y]) => { const i = idx(c0 + x, r0 + y); grid[i] = 1; emit('wallBuilt', { c: c0 + x, r: r0 + y, rebuild: false }); G.whp[i] = G.wallMax; burst(cx(c0 + x), cy(r0 + y), '#c9b28a', 5); }); recalc(); snd('place'); G.st.pieces++; G.shake = .12; return true; }
/* 누른 곳 둘레 5x5 에서 가장 가까운 놓을 수 있는 자리(자동 맞춤) */
function snapPlace(cells, px, py) { const w = Math.max(...cells.map(q => q[0])) + 1, h = Math.max(...cells.map(q => q[1])) + 1; const c0 = Math.round(px / CS - w / 2), r0 = Math.round((py - GY) / CS - h / 2); let best = null, bd = 1e9;
  for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const c = c0 + dc, r = r0 + dr; if (canPlace(cells, c, r) === false) continue; const d = dc * dc + dr * dr; if (d < bd) { bd = d; best = { c, r }; } } return best; }

/* ---------- 효과·소리(하나의 AudioContext, 같은 소리 70ms 안 겹침) ---------- */
const MAXFX = 160;
function burst(x, y, col, n) { if (!G || BOT()) return; n = Math.min(n, ui.q === 0 ? 3 : n); for (let i = 0; i < n && G.fx.length < MAXFX; i++) G.fx.push({ k: 'p', x, y, vx: rr(-90, 90), vy: rr(-140, -20), t: 0, life: rr(.35, .7), col }); }
function fx(o) { if (G && G.fx.length < MAXFX && !(BOT() && BOT().noMeta)) G.fx.push(o); }
let AC = null, MG = null; const sndT = {};
const SNDP = { place: [160, 80, .18, 'square', .2], crash: [120, 40, .3, 'sawtooth', .18], hit: [300, 120, .05, 'square', .04], boom: [90, 30, .3, 'sawtooth', .16], boss: [90, 40, .8, 'sawtooth', .22], win: [523, 1046, .6, 'triangle', .22], card: [660, 990, .12, 'triangle', .14], fix: [400, 700, .15, 'triangle', .16], tie: [520, 260, .18, 'triangle', .2], snap: [180, 60, .22, 'sawtooth', .16], ring: [700, 1400, .5, 'sine', .18], ult: [330, 990, .45, 'triangle', .22], ram: [70, 30, .4, 'sawtooth', .22] };
function sfxOn() { try { if (BOT()) return false; const s = window.JZMeta && JZMeta.S; if (s && (s.sfx === 0 || s.sfx === false || s.mute)) return false; } catch (e) {} return true; }
function snd(type) { if (!sfxOn()) return; const now = performance.now(); if (now - (sndT[type] || 0) < 70) return; sndT[type] = now;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (!MG) { MG = AC.createGain(); MG.gain.value = .6; MG.connect(AC.destination); } } catch (e) { return; }
  const P = SNDP[type] || [440, 440, .1, 'sine', .1], t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(MG);
  o.type = P[3]; o.frequency.setValueAtTime(P[0], t); o.frequency.exponentialRampToValueAtTime(P[1], t + P[2]); g.gain.setValueAtTime(P[4], t); g.gain.exponentialRampToValueAtTime(.001, t + P[2]); o.start(t); o.stop(t + P[2] + .02); }
function log(k, v) { if (G.dec.length < 600) G.dec.push([Math.round(G.t * 10) / 10, k, v == null ? '' : v]); }
let SRC = 'etc', HC = null;
function hurt(e, v, col) { if (e.dead) return; if (SRC === 'skill' && G && G.jinOn) v *= jinSkK(e); if (SRC === 'building' && SGACT.hasRules) v *= rulesMul('towerHit', SGACT.curTw, e); v *= e.vuln || 1; if (e.charm > 0) v *= 1.3; if (e.prot > 0) v *= .7; { const a0 = EN(e.k).arm; if (a0 && SRC === 'building') v *= a0; } { const dv = Math.min(v, Math.max(0, e.hp)); G.dmg[SRC] = (G.dmg[SRC] || 0) + dv; if (SRC === 'hero' && HC) HC.dd = (HC.dd || 0) + dv; } e.hp -= v; e.hitT = .1;
  const d = EN(e.k); if (d.two && e.hp <= e.max * .5 && !e.ph2) { bossTwo(e); return; } if (d.three && e.ph2 && !e.ph3 && e.hp <= e.max * .2) { bossThree(e); return; }
  if (e.hp <= 0) { e.dead = 1; G.st.kills++; if (SGACT.hasRules) rulesCall('onKill', e, SRC); G.gold += d.g * (G.charm === 'horde' ? 2 : 1) / nKof() * (e.horde || 1); G.dance = Math.min(1, G.dance + .025 * (e.horde || 1)); mkTick(); if (SRC === 'hero' && e.lastH) e.lastH.ult = Math.min(1, e.lastH.ult + .03);
    burst(e.x, e.y - 20, col || '#e8e0c8', 6); if (d.g) fx({ k: 'coin', x: e.x, y: e.y - 30, t: 0 }); if (!BOT()) G.corpse.push({ k: sprOf(e.k, d), x: e.x, y: e.y, t: 0, ang: e.ang, h: d.boss ? d.h : null }); if (d.boss && !(G.md && (G.md.nightGen || (G.mdP || {}).bossWin === false))) { G.over = 'win'; G.overT = 1.6; if (G.bossSpT != null) G.cv3.bossKillT = G.t - G.bossSpT; } else cv3Death(e, d); G.lastK = { x: e.x, y: e.y }; emit('kill', { x: e.x, y: e.y, type: e.k, byTower: SRC === 'building' ? 1 : null, src: SRC, boss: !!d.boss }); } }

/* ---------- 말뚝·금줄 ---------- */
const stakesOn = () => G.night >= G.stakeN && !banOf('rope');
const ROPE_MAX = 280;
function buildStake(i, k, free) { if (isGate(i)) return false; if (G.tw[i] || G.sk[i] || grid[i] === 3 || G.heroes.some(h => h.cell === i)) return false; if (grid[i] !== 1 && grid[i] !== 2) return false;
  const c = free ? 0 : SG.STK[k].cost; if (G.gold < c) { hint(T('h_noGold'), 2); return false; } snap(); G.gold -= c; G.sk[i] = { k, cd: 0, rise: .3, day: G.night, paid: c, free: !!free }; G.st.stakes++; log('stake', k); snd('place'); const p = stakeXY(i); burst(p.x, p.y - 30, '#ffe7a0', 8); ui.layerDirty = 1;
  if (G.tut === 3) { G.tut = 4; hint(T('h_stake'), 7); } return true; }
const ropeLen = (a, b) => { const A = stakeXY(a), B = stakeXY(b); return Math.hypot(A.x - B.x, A.y - B.y); };
function addRope(a, b) { if (a === b || !G.sk[a] || !G.sk[b]) return false; if (G.ropes.some(r => (r.a === a && r.b === b) || (r.a === b && r.b === a))) return false; const L = ropeLen(a, b);
  if (L > ROPE_MAX) { hint(T('h_long'), 2); return false; } if (L > G.rope) { hint(T('h_noRope'), 2); return false; }
  snap(); G.rope -= L; const high = G.sk[a].k === 'sot' || G.sk[b].k === 'sot'; G.ropes.push({ a, b, L, hp: 200, max: 200, broken: false, high, glow: 0, ph: R() * 6 }); G.st.ropes++; log('rope', a + '-' + b); emit('ropeTied', { a, b, retie: false }); snd('tie');
  const A = stakeXY(a), B = stakeXY(b); for (let k = 0; k <= 6; k++) burst(A.x + (B.x - A.x) * k / 6, A.y + (B.y - A.y) * k / 6 - 40, '#fff3c0', 2); calcBarrier();
  if (G.barN && !G.barHint) { G.barHint = 1; hint(T('h_bar'), 6); } else if (G.tut === 4) { G.tut = 5; hint(T('h_ghostRule'), 5); } return true; }
function breakRope(r) { if (r.broken) return; r.broken = true; r.hp = 0; G.st.cut++; emit('ropeCut', { a: r.a, b: r.b }); snd('snap'); const A = stakeXY(r.a), B = stakeXY(r.b); burst((A.x + B.x) / 2, (A.y + B.y) / 2 - 40, '#d9b57a', 10); calcBarrier(); if (SG.AUTOTIE !== 0 && G.autoTieN !== G.night) { G.autoTieN = G.night; G.q.push({ t: 2, fn: () => { if (r.broken && G.phase === 'night' && G.sk[r.a] && G.sk[r.b] && !G.sk[r.a].down && !G.sk[r.b].down) { r.broken = false; r.hp = r.max * .6; calcBarrier(); emit('ropeTied', { a: r.a, b: r.b, retie: true }); snd('tie'); if (!BOT()) hint(T('h_autoTie'), 3, 2); } } }); } else if (!G.cutHint) { G.cutHint = 1; hint(T('h_cut'), 5, 2); } }
function retie(r, k) { if (!r.broken || !G.sk[r.a] || !G.sk[r.b] || G.sk[r.a].down || G.sk[r.b].down) return false; r.broken = false; r.hp = r.max * (k || .7); G.st.reties++; emit('ropeTied', { a: r.a, b: r.b, retie: true }); calcBarrier(); const A = stakeXY(r.a), B = stakeXY(r.b); burst((A.x + B.x) / 2, (A.y + B.y) / 2 - 40, '#fff3c0', 8); return true; }
function removeStake(i) { delete G.sk[i]; G.ropes = G.ropes.filter(r => r.a !== i && r.b !== i); ui.layerDirty = 1; }

/* ---------- 되돌리기(하루 한 번) ---------- */
function snap() { if (G.phase !== 'day') return; G.undo = JSON.stringify({ grid: Array.from(grid), whp: Array.from(G.whp), tw: G.tw, sk: G.sk, ropes: G.ropes, gold: G.gold, rope: G.rope, pieces: G.pieces, freeSot: G.freeSot, hc: G.heroes.map(h => h.cell) }, (k, v) => k === 'sol' ? undefined : v); }
function doUndo() { if (!G.undo || G.undoLeft <= 0 || G.phase !== 'day') return; const o = JSON.parse(G.undo); grid = Uint8Array.from(o.grid); G.whp = Float32Array.from(o.whp); G.tw = o.tw; G.sk = o.sk; G.ropes = o.ropes; G.gold = o.gold; G.rope = o.rope; G.pieces = o.pieces; G.freeSot = o.freeSot;
  G.heroes.forEach((h, i) => { h.cell = o.hc[i]; if (h.cell != null) heroXY(h); }); G.undo = null; G.undoLeft--; G.st.undo++; G.cur = 0; G.rotN = 0; G.ghost = null; recalc(); log('undo'); snd('card'); if (ui.upd) ui.upd(); }

/* ---------- 탑(화차는 4장부터: 부채꼴로 불화살 일곱) ---------- */
const twOpen = k => SG.TW[k] && (SG.TW[k].ch || 1) <= (G.twMax || G.ch);
function buildTw(i, k) { if (isGate(i)) { hint(T('h_gateTw'), 2); return false; } if (banOf('tower') && Object.keys(G.tw).length >= 3) { hint(T('h_banTw'), 2); return false; } if (!twOpen(k) || G.tw[i] || G.sk[i] || grid[i] !== 1 || G.heroes.some(h => h.cell === i)) return false; const cost0 = twCost(k); if (G.gold < cost0) { if (planOverAdd(i, k, cost0)) return true; hint(T('h_noGold'), 2); return false; }
  snap(); G.gold -= cost0; if (G.halfTw > 0) { G.halfTw--; G.lastHalf = i; } else G.lastHalf = -1; G.tw[i] = { k, lv: 1, cd: 0, ang: Math.PI / 2, plan: planOn() ? { paid: cost0 } : null }; G.st.towers++; emit('towerBuilt', { id: i, c: i % COLS, r: (i / COLS) | 0, type: k }); log('tw', k); snd('place'); burst(cx(i % COLS), cy((i / COLS) | 0) - 30, '#ffe7a0', 8); ui.layerDirty = 1;
  if (G.tut === 1 || G.tut === 2) { G.tut = 2; } if (G.rec) calcRec(); return true; }
const upCost = T0 => Math.round(SG.TW[T0.k].cost * (.7 + T0.lv * .5));
function upTw(i) { const T0 = G.tw[i]; if (!T0 || T0.lv >= 3 || (T0.plan && T0.plan.over)) return false; if (banOf('upg')) { hint(T('h_banUp'), 2); return false; } const c = upCost(T0); if (G.gold < c) { hint(T('h_noGold'), 2); return false; } snap(); G.gold -= c; if (T0.plan) T0.plan.paid += c; T0.lv++; G.st.ups++; emit('towerLv', { id: i, c: i % COLS, r: (i / COLS) | 0, lv: T0.lv }); log('up', T0.k + T0.lv); snd('fix'); fx({ k: 'pillar', x: cx(i % COLS), y: cy((i / COLS) | 0), t: 0, life: .5 }); return true; }
function breakWall(i) { if (grid[i] !== 1) return; grid[i] = 3; G.whp[i] = 0; G.st.broken++; const c = i % COLS, r = (i / COLS) | 0; if (G.tw[i] && G.cv3) G.cv3.twLost++; delete G.tw[i]; if (isGate(i) && G.cv3) { G.cv3.gate++; if (!G.gateHint) { G.gateHint = 1; hint(T('h_gateBroken'), 4, 2); } } breachFx(i); emit('wallBreak', { c, r });
  if (G.sk[i]) { G.sk[i].down = 1; G.ropes.forEach(rp => { if (rp.a === i || rp.b === i) breakRope(rp); }); }
  G.heroes.forEach(h => { if (h.cell === i && h.role === 'range') { h.cell = null; h.off = 1; } });
  burst(cx(c), cy(r), '#a08a60', 12); fx({ k: 'dust', x: cx(c), y: cy(r), t: 0 }); snd('crash'); G.shake = .2; recalc(); if (!G.bh) { G.bh = 1; hint(T('h_wall'), 5, 2); } }


/* ---------- 장수 ---------- */
const HB = SG.HB;
function compC(id) { return (window.JZD && JZD.COMP && JZD.COMP[id]) || {}; }
function compN(id) { return NM(compC(id).n || id); }
function compSpr(id) { return compC(id).spr || id; }
function mkHero(id, ls) { const role = SG.roleOf(id), B = HB[role], lv = (ls && ls[0]) || 1, st = (ls && ls[1]) || 1, k = Math.min(2.2, 1 + .03 * (lv - 1) + .12 * (st - 1)), C = compC(id);
  return { id, role, spr: compSpr(id), n: compN(id), cell: null, x: SHR.x, y: SHR.y - 40, hp: B.hp * k, max: B.hp * k, dmg: B.dmg * k, rate: B.rate, rng: B.rng, hold: B.hold, heal: (B.heal || 0) * k, cd: 0, held: [], dead: 0, at: null, ang: Math.PI / 2, ult: .3, k,
    ut: SG.ultOf(id), un: NM(C.ult || T('ult')), ucol: C.col || '255,226,122' }; }
function heroXY(h) { const p = cellXY(h.cell); h.x = p.x; h.y = p.y + (h.role === 'range' ? 0 : 10); }
function heroOK(h, i) { const c = i % COLS, r = (i / COLS) | 0; if (i == null || i < 0 || i >= COLS * ROWS) return false; if (G.heroes.some(o => o !== h && o.cell === i)) return false;
  if (h.role === 'block') return passable(c, r) && r >= 1 && r < ROWS - 1 && FLOW && FLOW[i] >= 0;
  if (h.role === 'range') return grid[i] === 1 && !G.tw[i] && !G.sk[i] && !isGate(i);
  return passable(c, r) && r >= 1 && FLOW && FLOW[i] >= 0 && ((BAR && BAR[i]) || r >= ROWS - 4); }
function putHero(h, i, why) { if (!heroOK(h, i)) { hint(T(h.role === 'block' ? 'h_pBlock' : h.role === 'range' ? 'h_pRange' : 'h_pSup', h.n), 2); return false; }
  h.cell = i; h.off = 0; heroXY(h); h.held.forEach(e => e.held = null); h.held = []; burst(h.x, h.y - 30, '#ffe7a0', 8); snd('place'); log(why || 'hero', h.id + '@' + i); if (G.rec) G.rec[G.heroes.indexOf(h)] = null; return true; }
const SYN = () => (G && SG.SYNCH && SG.SYNCH[G.ch]) || (G && G.ch >= 11 && SG.SYN3) || SG.SYN;
const supInBar = h => !!(h.cell != null && BAR && BAR[h.cell]);
/* 인연: 짝 장수끼리 2칸 안 */
const near2 = (a, b) => a.cell != null && b.cell != null && Math.abs((a.cell % COLS) - (b.cell % COLS)) <= 2 && Math.abs(((a.cell / COLS) | 0) - ((b.cell / COLS) | 0)) <= 2;
function bondPair() { const [a, b] = G.heroes; return a && b && SG.bonded(a.id, b.id) ? [a, b] : null; }

/* ---------- 자리 점수(봇·첫 판 추천 자리가 같이 씀) ---------- */
function pathVis() { const vis = new Uint16Array(COLS * ROWS); for (const [c0, r0] of openEntr().concat(LAND, FEAT().dig ? PITS : [])) { let c = c0, r = r0, n = 0; while (n++ < 200) { vis[idx(c, r)]++; const nx = nextCell({ c, r }); if (!nx) break; c = nx[0]; r = nx[1]; } } return vis; }
function heroScore(h, i, vis) { const c = i % COLS, r = (i / COLS) | 0, P = cellXY(i); let s = 0, cov = 0;
  for (const k in G.tw) { const D = SG.TW[G.tw[k].k]; if (!D.rng || /mine|drum|heal|barracks/.test(D.kind)) continue; const Q = cellXY(+k), q = Math.hypot(Q.x - P.x, Q.y - P.y); if (h.role === 'range') { if (Math.abs((k % COLS) - c) <= 1 && Math.abs(((k / COLS) | 0) - r) <= 1) cov++; } else if (q < D.rng * .95) cov++; }
  if (h.role === 'block') { if (!vis[i] || r < 2 || r > 13) return -1; s = vis[i] * 5 + cov * 9 + r * .3; }
  else if (h.role === 'range') { for (let j = 0; j < grid.length; j++) if (vis[j] && Math.hypot(cx(j % COLS) - cx(c), cy((j / COLS) | 0) - cy(r)) < h.rng + 20) s += vis[j]; s += cov * 14; }
  else { s = (BAR && BAR[i] ? 40 : 0) + vis[i] * 2 + cov * 4; for (let j = 0; j < grid.length; j++) if (grid[j] === 1 && Math.hypot(cx(j % COLS) - cx(c), cy((j / COLS) | 0) - cy(r)) < 150) s++; }
  const o = G.heroes.find(x => x !== h && x.cell != null && SG.bonded(h.id, x.id)); if (o && Math.abs((o.cell % COLS) - c) <= 2 && Math.abs(((o.cell / COLS) | 0) - r) <= 2) s += 8; return s; }
/* 자리 배수: 막기 = 이 칸을 사거리에 둔 공격 탑 수, 원거리 = 붙은 공격 탑 수 → 1 + 0.5 x (최대 3). 지원은 결계 안 */
function posKAt(h, i) { if (i == null) return 1; const c = i % COLS, r = (i / COLS) | 0, P0 = cellXY(i); let n = 0; for (const k in G.tw) { const D = SG.TW[G.tw[k].k]; if (/mine|drum|heal|barracks|aura/.test(D.kind)) continue; if (h.role === 'range') { if (Math.abs((k % COLS) - c) <= 1 && Math.abs(((k / COLS) | 0) - r) <= 1) n++; } else if (h.role === 'block') { const Q = cellXY(+k); if (Math.hypot(Q.x - P0.x, Q.y - P0.y) < D.rng * .95) n++; } }
  if (h.role === 'support') return BAR && BAR[i] ? 1.6 : 1; return 1 + .5 * Math.min(3, n); }
function bestHeroCell(h, vis) { let bi = -1, bs = -1; const keep = h.cell; h.cell = null; for (let i = 0; i < grid.length; i++) { if (!heroOK(h, i)) continue; const s = heroScore(h, i, vis); if (s > bs) { bs = s; bi = i; } } h.cell = keep; return bi; }
/* 첫 판(이 장을 아직 못 깸)에만 낮마다 추천 자리 표시 */
function calcRec() { G.rec = null; if (!G.firstCh || BOT()) return; const vis = pathVis(); G.rec = G.heroes.map(h => { if (h.cell != null) return null; const i = bestHeroCell(h, vis); return i >= 0 ? i : null; }); }

/* ---------- 영웅별 궁극기(옛 이름·색·얼굴 그림 그대로, 효과는 새 판에 맞춤) ---------- */
function crowd(R0, f) { let b = null, bn = 0; const L = G.en.filter(e => !e.dead && (!f || f(e))); for (const e of L) { let n = 0; for (const o of L) if (Math.abs(o.x - e.x) < R0 && Math.hypot(o.x - e.x, o.y - e.y) < R0) n += (1 + (EN(o.k).boss ? 4 : EN(o.k).elite ? 2 : 0)) * (G.jinOn && G.jin ? jinSkK(o) : 1); if (n > bn) { bn = n; b = e; } } return b ? { x: b.x, y: b.y, n: bn } : { x: SHR.x, y: SHR.y - 200, n: 0 }; }
function pushBack(e, n) { if (EN(e.k).boss) return; if (!groundEn(e)) { e.y = Math.max(GY - 20, e.y - 40 * n); e.blk = null; return; }
  for (let k = 0; k < n; k++) { let b = null, bv = FLOW[idx(e.c, Math.max(0, e.r))]; for (const [dx, dy] of D4) { const nc = e.c + dx, nr = e.r + dy; if (!passable(nc, nr)) continue; const v = FLOW[idx(nc, nr)]; if (v > bv) { bv = v; b = [nc, nr]; } } if (!b) break; e.c = b[0]; e.r = b[1]; }
  e.x = cx(e.c); e.y = cy(e.r); e.tgt = null; e.smash = null; e.chop = null; if (e.held) { e.held.held = e.held.held.filter(q => q !== e); e.held = null; } }
function liveIn(x, y, R0, f) { return G.en.filter(e => !e.dead && Math.hypot(e.x - x, e.y - y) < R0 && (!f || f(e))); }
function addAlly(h, i, k) { const B = HB.block; G.allies.push({ id: h.id, role: 'block', ally: 1, spr: h.spr, cell: i, x: cx(i % COLS), y: cy((i / COLS) | 0) + 10, hp: 300 * k, max: 300 * k, dmg: 40 * k, rate: 1, rng: 90, hold: 2, held: [], dead: 0, cd: 0, at: null, ang: Math.PI / 2, ttl: 10, k, ult: 0 }); }
function heroUlt(h) { if (G.phase !== 'night' || h.dead > 0 || h.ult < 1) return false; h.ult = 0; G.st.ult++; emit('ultimate', { hero: h.id }); log('ult', h.id + ':' + h.ut); snd('ult'); SRC = 'hero'; HC = h;
  const k = (SG.ULTK || 1) * h.k * G.heroK * (G.bondOn && bondPair() && near2(...bondPair()) ? 1.25 : 1), hx = h.cell == null ? SHR.x : h.x, hy = h.cell == null ? SHR.y - 40 : h.y, C = crowd(160), col = h.ucol;
  if (ui.cutin) ui.cutin(h);
  const ring = (x, y, life, R1) => fx({ k: 'ring', x, y: y - 20, t: 0, life: life || .9, col, R: R1 });
  switch (h.ut) {
    case 'wall': for (let i = 0; i < grid.length; i++) if (grid[i] === 1 && Math.hypot(cellXY(i).x - hx, cellXY(i).y - hy) < 240) G.whp[i] = G.wallMax; G.wallInv = 6; for (const e of liveIn(hx, hy, 200, groundEn)) { hurt(e, 60 * k, '#ffe27a'); pushBack(e, 2); } ring(hx, hy); G.shake = .3; break;
    case 'army': { if (h.id === 'honggildong') liveIn(C.x, C.y, 260).slice(0, 12).forEach((e, n) => G.q.push({ t: n * .05, fn: () => { SRC = 'hero'; hurt(e, 80 * k, '#ff8080'); fx({ k: 'hit', x: e.x, y: e.y - 25, t: 0 }); } }));
      const cells = []; for (let i = 0; i < grid.length; i++) { const c = i % COLS, r = (i / COLS) | 0; if (!passable(c, r) || r < 1 || r >= ROWS - 1 || !(FLOW[i] >= 0) || G.heroes.some(o => o.cell === i) || G.allies.some(o => o.cell === i)) continue; cells.push([Math.hypot(cx(c) - C.x, cy(r) - C.y - 40), i]); }
      cells.sort((a, b) => a[0] - b[0]); cells.slice(0, 3).forEach(([, i]) => { addAlly(h, i, k); const P = cellXY(i); burst(P.x, P.y - 30, '#fff3c0', 8); }); ring(C.x, C.y, .6); break; }
    case 'lift': { const L = liveIn(C.x, C.y, 200); L.forEach(e => { hurt(e, 120 * k, '#bfefff'); e.stun = Math.max(e.stun, 2.5); }); G.q.push({ t: 1.2, fn: () => { SRC = 'hero'; L.forEach(e => hurt(e, 80 * k, '#bfefff')); ring(C.x, C.y, .5); } }); ring(C.x, C.y); break; }
    case 'buff': G.twBuff = 8; ring(hx, hy, .9, 300); break;
    case 'fear': for (const e of liveIn(C.x, C.y, 230)) { hurt(e, 60 * k, '#ffd27a'); pushBack(e, 3); e.stun = Math.max(e.stun, .8); } ring(C.x, C.y); G.shake = .25; break;
    case 'coin': { const L = liveIn(C.x, C.y, 260); L.forEach((e, n) => G.q.push({ t: n * .04, fn: () => { SRC = 'hero'; hurt(e, 70 * k, '#F5B731'); fx({ k: 'coin', x: e.x, y: e.y - 40, t: 0 }); } })); G.gold += Math.min(40, L.length * 3); ring(C.x, C.y, .6); break; }
    case 'snipe': { const t = G.en.filter(e => !e.dead).sort((a, b) => (EN(b.k).boss ? 1e6 : 0) + b.hp - (EN(a.k).boss ? 1e6 : 0) - a.hp)[0]; if (t) { const d = EN(t.k); hurt(t, 600 * k * (d.boss || d.elite ? 2 : 1), '#ffb070'); fx({ k: 'beam', x: hx, y: hy - 60, x2: t.x, y2: t.y - 30, t: 0, life: .35, col, w: 10 }); fx({ k: 'boom', x: t.x, y: t.y - 30, t: 0 }); } break; }
    case 'whirl': for (let n = 0; n < 3; n++) G.zones.push({ x: C.x + (n - 1) * 70, y: C.y, r: 70, t: 5, dps: 50 * k, col: col, follow: 1 }); break;
    case 'bind': G.en.filter(e => !e.dead).sort((a, b) => Math.hypot(a.x - C.x, a.y - C.y) - Math.hypot(b.x - C.x, b.y - C.y)).slice(0, 10).forEach(e => { hurt(e, 40 * k, '#ff8080'); e.stun = Math.max(e.stun, 3.5); fx({ k: 'beam', x: hx, y: hy - 40, x2: e.x, y2: e.y - 25, t: 0, life: .4, col: '220,60,60', w: 4 }); }); break;
    case 'ring': for (let n = 0; n < 3; n++) G.q.push({ t: n * .4, fn: () => { SRC = 'hero'; for (const e of liveIn(hx, hy, 240)) hurt(e, 90 * k, '#fff2a8'); ring(hx, hy, .5, 240); } }); if (h.id === 'wonhyo') cureAll(.5); break;
    case 'cure': cureAll(1); if (h.id === 'heojun') liveIn(C.x, C.y, 230, e => !EN(e.k).boss && !EN(e.k).elite && !EN(e.k).ghost).slice(0, 10).forEach(e => { e.vuln = 1; hurt(e, 9999, '#9ff0b0'); }); else G.dmgRed = 6; ring(hx, hy, .9, 300); break;
    case 'barrage': for (let n = 0; n < 12; n++) G.q.push({ t: .1 + n * .12, fn: () => { const L = G.en.filter(e => !e.dead); if (!L.length) return; const e = L[(R() * L.length) | 0]; SRC = 'hero'; for (const o of liveIn(e.x, e.y, 60)) hurt(o, 90 * k, '#ffb070'); fx({ k: 'boom', x: e.x, y: e.y - 20, t: 0 }); } }); G.shake = .3; break;
    case 'wave': for (const e of G.en) if (!e.dead && Math.abs(e.y - C.y) < 300) { hurt(e, 100 * k, '#9ff0ff'); pushBack(e, 2); } fx({ k: 'wave', x: 0, y: C.y, t: 0, life: .8, col }); G.shake = .35; break;
    case 'storm': G.en.filter(e => !e.dead).slice(0, 40).forEach((e, n) => G.q.push({ t: n * .03, fn: () => { SRC = 'hero'; hurt(e, 110 * k * (EN(e.k).ghost ? 1.5 : 1), '#ffe27a'); fx({ k: 'zap', x: e.x, y: e.y - 30, t: 0 }); } })); G.shake = .3; break;
    case 'charm': liveIn(C.x, C.y, 220).slice(0, 8).forEach(e => { e.stun = Math.max(e.stun, EN(e.k).boss ? 1.5 : 5); e.charm = 5; }); ring(C.x, C.y); break;
    case 'soul': liveIn(C.x, C.y, 300).forEach(e => hurt(e, 80 * k, '#c8b0ff')); for (let n = 0; n < 6; n++) { const L = G.en.filter(e => !e.dead); if (L.length) G.pr.push({ x: hx, y: hy - 60, tg: L[n % L.length], sp: 520, dmg: 60 * k, k: 'soul', r: 0, src: 'hero', h }); } ring(C.x, C.y); break;
    case 'quake': for (let n = 0; n < 3; n++) G.q.push({ t: n * .5, fn: () => { SRC = 'hero'; for (const e of liveIn(C.x, C.y, 200, groundEn)) { hurt(e, 110 * k, '#ffd27a'); e.stun = Math.max(e.stun, 1.2); } ring(C.x, C.y, .5, 200); G.shake = .3; } }); break;
    case 'fire': G.zones.push({ x: C.x, y: C.y, r: 160, t: 5, dps: 70 * k, col: '255,110,40' }); G.shake = .2; break;
    case 'dash': { const L0 = Math.hypot(C.x - hx, C.y - hy) || 1, ex = hx + (C.x - hx) / L0 * 600, ey = hy + (C.y - hy) / L0 * 600; for (const e of G.en) if (!e.dead && distSeg(e.x, e.y - 20, hx, hy - 20, ex, ey) < 55) hurt(e, 260 * k, '#9ff0e0'); fx({ k: 'beam', x: hx, y: hy - 30, x2: ex, y2: ey - 30, t: 0, life: .35, col, w: 26 }); break; }
    case 'blink': G.en.filter(e => !e.dead).sort((a, b) => ((EN(b.k).shoot || EN(b.k).summon || EN(b.k).ghost) ? 1 : 0) - ((EN(a.k).shoot || EN(a.k).summon || EN(a.k).ghost) ? 1 : 0) || a.y - b.y).reverse().slice(0, 8).forEach((e, n) => G.q.push({ t: n * .12, fn: () => { SRC = 'hero'; hurt(e, 180 * k, '#ff6060'); fx({ k: 'slash', x: e.x, y: e.y - 30, t: 0 }); } })); break;
  }
  HC = null; return true; }
function cureAll(f) { for (let i = 0; i < grid.length; i++) if (grid[i] === 1) G.whp[i] = G.wallMax; G.ropes.forEach(r => { if (r.broken) retie(r, f); else r.hp = r.max; }); G.heroes.forEach(o => { if (o.dead <= 0) o.hp = o.max; }); G.shr = Math.min(G.shrMax, G.shr + 15 * f); }


/* ---------- 저장(sg_v1). 처음 쓰기 전 옛 저장 jz_save 를 sg_bak_pre 로 한 번 복사 ---------- */
function loadSv() { try { return JSON.parse(localStorage.getItem('sg_v1') || '{}') || {}; } catch (e) { return {}; } }
function saveSv(fn) { if (BOT() && BOT().noMeta) return; try { if (!localStorage.getItem('sg_bak_pre')) { const s = localStorage.getItem('jz_save'); localStorage.setItem('sg_bak_pre', s ? s : '{}'); } const o = loadSv(); fn(o); o.at = Date.now(); localStorage.setItem('sg_v1', JSON.stringify(o)); } catch (e) {} }

/* ---------- 판 시작 ---------- */
/* 가진 공격 기술(별 1 이상)만. 하나도 없으면 화륜·벼락 */
function ownedOf(cfg) { const all = SG.ownedSkills(Math.max(cfg.chapter | 0, 3), cfg.skillStars || {}), st = cfg.skillStars || {}, own = all.filter(o => (st[o.id] | 0) > 0); return own.length ? own : all.filter(o => o.id === 'k_hwaryun' || o.id === 'thunder'); }
/* 9장: 그 밤 표에 나오는 입구만 열림(낮에 다음 밤 입구를 미리 보여 줌). 그 밖 장은 모두 열림 */
function openEntr(n) { if (!FEAT().gates) return ENTR; const nx = NIGHTS[n == null ? G.night : n] || []; const S0 = new Set(nx.map(s => s[0])); return ENTR.filter((e, i) => S0.has(i)); }
const entrOpen = (ei, n) => !FEAT().gates || (NIGHTS[n == null ? G.night : n] || []).some(s => s[0] === ei);
function newGame(cfg) {
  const ch = sgKey(cfg), M = SG.MAPS[ch]; ENTR = M.entr; NIGHTS = SG.NIGHTS[ch]; seed = (cfg.seed || (Date.now() % 99991)) + 1;
  grid = new Uint8Array(COLS * ROWS); (M.rocks || []).forEach(([c, r]) => grid[idx(c, r)] = 2); (M.water || []).forEach(([c, r]) => grid[idx(c, r)] = 4); (M.ford || []).forEach(([c, r]) => grid[idx(c, r)] = 5); (M.broken || []).forEach(([c, r]) => grid[idx(c, r)] = 3);
  const C = (window.JZD && JZD.CHAPTERS && JZD.CHAPTERS[ch - 1]) || {}, bk = SG.BOSSOF[ch] || C.boss || 'mujang', BB = SG.BOSS[bk] || { sp: 26, h: 150 }, guard = [1, .9, .8, .65][cfg.guardLv | 0] || 1;
  const sv = loadSv(), owned = ownedOf(cfg);
  let slots = (cfg.slots || sv.slots || []).filter(id => owned.some(o => o.id === id)); for (const o of owned.slice().sort((a, b) => b.star - a.star)) if (slots.length < 2 && slots.indexOf(o.id) < 0) slots.push(o.id);
  for (const d0 of ['k_hwaryun', 'thunder']) if (slots.length < 2 && slots.indexOf(d0) < 0) slots.push(d0);
  const pk = 1 + Math.min(.5, Math.max(0, ((cfg.heroLv | 0) || 1) - 1) * .015);
  const nPas = Object.keys(cfg.skillStars || {}).filter(id => { const s = (window.JZD && JZD.SKILLS || []).find(o => o.id === id); return s && s.kind !== 'atk'; }).length;
  const bossDef = { hp: SG.K.boss[ch] * guard, sp: BB.sp, sd: 999, g: 0, r: 24, boss: 1, siege: 1, h: BB.h, ram: BB.ram, smash: BB.smash || 7, cut: BB.cut || 8, summon: BB.summon, two: BB.two }; Object.assign(bossDef, { blink: BB.blink, howl: BB.howl, hop: BB.hop, eat: BB.eat }, (SG.BOSSX || {})[ch] || {});
  G = { cfg, ch, t: 0, phase: 'day', night: 0, gold: Math.round((SG.GOLD0[ch] || SG.K.gold0) * (cfg.retryLv ? 1.2 : 1)), rope: 0, ropeCap: 0, shr: 100 * (cfg.retryLv >= 2 ? 1.1 : 1), shrMax: 100 * (cfg.retryLv >= 2 ? 1.1 : 1),
    en: [], tw: {}, sk: {}, ropes: [], whp: new Float32Array(COLS * ROWS), wallMax: 160, fx: [], pr: [], spawns: [], q: [], zones: [], dec: [], allies: [], corpse: [], barN: 0, guard, pk, pas: 1 + Math.min(.2, nPas * .02),
    st: { pieces: 0, towers: 0, ups: 0, fixes: 0, cards: 0, kills: 0, leak: 0, broken: 0, dance: 0, stakes: 0, ropes: 0, reties: 0, cut: 0, undo: 0, barMax: 0, skill: 0, ult: 0, flag: 0, ram: 0, shot: 0 }, dmg: {},
    p: { x: SHR.x + 130, y: GB - 20, tx: SHR.x + 130, ty: GB - 20, ang: Math.PI / 2, cd: 0, dmg: 8 * pk, rate: .6, range: 190, at: null, job: null, jt: 0, moving: 0 }, dance: 0, pieces: M.pieces.slice(), cur: 0, rotN: 0, ghost: null, sel: null, shake: 0,
    twK: 1, heroK: 1, undo: null, undoLeft: 1, freeSot: 0, aim: null, flagCd: 0, stakeN: SG.stakeN(ch), startT: performance.now(), slots, twBuff: 0, wallInv: 0, dmgRed: 0,
    firstCh: !(sv.best && sv.best[ch] != null), theme: SG.themeOf(ch), pf: {}, shrBy: {}, shrAll: {}, mis: 0, idle: 0, dayT0: performance.now(), twMax: Math.max(ch, ...Object.keys(sv.best || {}).filter(q => sv.best[q] >= 99).map(q => Math.min(10, +q + 1))),
    skl: slots.map(id => { const o = owned.find(q => q.id === id), star = o ? o.star : Math.max(1, (cfg.skillStars || {})[id] | 0 || 1), arch = SG.archOf(id), A = SG.ARCH[arch]; return { id, arch, star, cd: 0, max: A.cd, k: (1 + .15 * (star - 1)) * pk, evo: 0 }; }),
    bossKey: bk, bossDef, boss2Def: Object.assign({}, bossDef, { ghost: 1, siege: 0, sp: 34, rd: 60, summon: ['yangban', 2, 7], two: 0, ph2: 1 }), boss3Def: Object.assign({}, bossDef, { fly: 1, ghost: 0, siege: 0, sp: 22, summon: ['zplague', 2, 6], two: 0, three: 0, ph3: 1, blink: 0, h: (BB.h || 150) * 1.1 }),
    heroes: [] };
  /* 장수 칸: 장 진행에 따라 1~5명(SG.HN). 준비 창에서 고른 team → 출전 영웅 → 가진 영웅 → 체험 영웅 순 */
  const N = SG.HN[ch] || 2, comps = []; for (const id of (cfg.team || []).concat(cfg.companions || [], cfg.owned || [], trialOrder(cfg))) if (comps.length < N && comps.indexOf(id) < 0 && compC(id).n) comps.push(id);
  const LS = Object.assign({}, cfg.ownLS || {}, cfg.heroLS || {}); G.heroes = comps.map(id => { const h = mkHero(id, LS[id]); h.trial = !LS[id] && (cfg.owned || []).indexOf(id) < 0 && (cfg.companions || []).indexOf(id) < 0; return h; });
  (M.walls || []).forEach(([c, r]) => { grid[idx(c, r)] = 1; G.whp[idx(c, r)] = G.wallMax; });
  cv3Init(M); for (const i of G.gates) if (grid[i] === 1) G.whp[i] = gateK();
  if (G.stakeN === 0) { G.rope = G.ropeCap = SG.rope0(ch); G.freeSot = SG.sot0(ch); }
  recalc();
  const tutDone = (sv.tut | 0) >= 9; G.tut = tutDone || ch > 1 ? 0 : 1;
  /* 지난번 장수 자리(같은 장) */
  const posts = (sv.posts || {})[ch] || {}; G.heroes.forEach(h => { const i = posts[h.id]; if (i != null && heroOK(h, i)) { h.cell = i; heroXY(h); } });
  fun2Init(); calcRec();
  if (G.tut) hint(T('h_start'), 8); else if (FEAT().gates) prevHint(); else if (G.stakeN === 0) hint(T('h_ghost'), 7);
  if (G.firstCh && T('new_' + ch) !== 'new_' + ch && !G.tut) G.q.push({ t: 0, fn: () => hint(T('new_' + ch), 9, 1) });
  /* 앞 판 결과 뒤 바로 다시 했는지(같은 장·진 뒤)·다음 판까지 초 */ if (sv.lastEnd) { G.pf.prqs = Math.min(9999, Math.round((Date.now() - sv.lastEnd.t) / 1000)); G.pf.prq = sv.lastEnd.ch === ch && !sv.lastEnd.win ? 1 : 0; }
  try { if (window.kzStep && !BOT()) window.kzStep('sg_start', ch); } catch (e) {}
  log('start', ch);
}

/* ---------- 밤 ---------- */
function startNight() { if (G.phase !== 'day') return false; try { damCommit(); } catch (e) {} if (planList().length) { if (planSum().over) { if (!BOT()) planAsk(1); return false; } planCommit(); } if (G.pieces.length && SG.KEEPP !== 0) { const kn = SG.KEEPN || 2; G.keepP = G.pieces.slice(0, kn); if (G.pieces.length > kn) { const g = (G.pieces.length - kn) * (SG.PCGOLD || 10); G.gold += g; log('pieceGold', g); } } modeNight(); const t0 = performance.now(), TT = []; try { console.timeStamp('sgNight'); } catch (e) {}
  G.twSel = null; G.pieces = []; G.leakN = {}; G.shrNightD = 0; G.phase = 'night'; G.undo = null; G.ghost = null; G.sel = null; G.rec = null; log('night', G.night + 1); G.pf['d' + (G.night + 1)] = Math.round((performance.now() - (G.dayT0 || G.startT)) / 1000); G.nightT0 = G.t; G.lastIn = performance.now(); G.shrBy = {}; if (SGACT.hasRules) rulesCall('nightStart', G.night); G.shr0N = G.shr; G.shr2N0 = G.shr2; G.milBlk = 0; G.blockN = 0; G.leakLane = {}; G.gobDone = 0; militiaSpawn();
  const nK = nKof(); /* CV3-k: 이야기 판만 SG.NSTORY[장] 적 수 곱(모드 판은 SG.K.n 그대로) */
  G.spawns = NIGHTS[G.night].map(([ei, k, n, gap, b]) => ({ ei, k, b: b || 1, n: k === 'boss' ? 1 : Math.max(1, Math.round(n * nK * (G.night ? 1.5 : 1.2) * (G.charm === 'horde' ? 1.3 : 1) * nightK() * (G.riskN || 1) * (G.night === 0 && G.ch >= 7 && G.ch <= 10 && EN(k).ghost ? .5 : 1))), gap: gap * 1.3 / Math.sqrt(Math.max(1, nK)), t: k === 'boss' ? bossT0() : rr(0, 1.5) })); try { hordePrep(); } catch (e) {}
  tasteAdd(); laySave(); emit('nightStart', { night: G.night + 1, total: NIGHTS.length, bigWaves: G.spawns.filter(q => q.rush).map(q => Math.round(q.t)) }); TT.push('sp' + Math.round(performance.now() - t0)); const hasBoss = NIGHTS[G.night].some(s => s[1] === 'boss'); snd(hasBoss ? 'boss' : 'place'); TT.push('snd' + Math.round(performance.now() - t0)); if (ui.music) ui.music(hasBoss ? 'kz3_boss' : G.ch >= 6 ? 'kz3_night2' : 'kz3_night'); if (ui.nightBand) ui.nightBand(G.night + 1, hasBoss); hint(hasBoss ? T('h_boss') : '', hasBoss ? 5 : .1, hasBoss ? 3 : 0);
  saveSv(o => { o.twSeen = o.twSeen || {}; SG.TWO.forEach(k => { if (twOpen(k)) o.twSeen[k] = 1; }); o.posts = o.posts || {}; o.posts[G.ch] = {}; G.heroes.forEach(h => { if (h.cell != null) o.posts[G.ch][h.id] = h.cell; }); });
  TT.push('band' + Math.round(performance.now() - t0)); if (ui.upd) ui.upd(); TT.push('upd' + Math.round(performance.now() - t0)); (ui.updT || (ui.updT = [])).push(TT.join(' ')); return true; }
function spawn(k, ei, x0, y0) { const d = EN(k), hpK = d.boss ? 1 : (SG.K.hp[G.ch] || 1) * (1.15 + G.night * .3) * G.guard, [c, r] = ei >= 10 ? (LAND[ei - 10] || ENTR[0]) : (ENTR[ei] || ENTR[0]);
  const e = { k, c, r, x: x0 != null ? x0 : cx(c) + rr(-8, 8), y: y0 != null ? y0 : ei >= 10 ? cy(r) : GY - 30, hp: d.hp * hpK, max: d.hp * hpK, sp: d.sp * rr(.92, 1.08), t: R() * 9, at: null, slow: 0, stun: 0, hitT: 0, dead: 0, ang: Math.PI / 2, tgt: null, smash: null, blk: null, zapped: [] };
  if (x0 != null) { e.c = Math.max(0, Math.min(COLS - 1, Math.floor(x0 / CS))); e.r = Math.max(0, Math.min(ROWS - 1, Math.floor((y0 - GY) / CS))); if (groundEn(e) && !passable(e.c, e.r)) { e.c = c; e.r = r; e.x = cx(c); e.y = GY - 30; } }
  if (d.boss) { e.smT = 4; e.cutT = 6; e.sumT = 5; snd('boss'); } if (d.summon) { e.sumT = d.summon[2] * .6; e.sumN = 0; } if (d.shoot) e.shT = d.shoot.cd * .5; ramWarn(e, d); if (cv3Spawn(e, d, ei, x0)) return e; G.en.push(e); return e; }
/* 역신 2단계: 체력 절반에서 혼이 되어 성벽을 넘고 금줄만 막힘 */
function bossTwo(e) { emit('bossPhase', { phase: 2 }); e.ph2 = 1; e.k = 'boss2'; e.hp = Math.max(e.hp, e.max * .5); e.stun = 1.4; e.tgt = null; e.smash = null; e.chop = null; e.atShr = 0; if (e.held) { e.held.held = e.held.held.filter(q => q !== e); e.held = null; } e.sumT = 2;
  fx({ k: 'ring', x: e.x, y: e.y - 40, t: 0, life: 1.2, col: '190,90,255', R: 360 }); G.shake = .5; snd('boss'); if (ui.music) ui.music('kz2_nemesis'); hint(T('h_boss2'), 6, 3); log('boss2'); }
function sendP(job, x, y) { G.p.job = job; G.p.jt = 0; G.p.tx = x; G.p.ty = y; }
function sendFix(i) { if (!fixOK(i)) { hint(T('h_noPath'), 2); return; } if (G.gold < 10) { hint(T('h_noGold'), 2); return; } quickFix(i); log('sendFix', i); }
function sendRetie(r) { if (!G.sk[r.a] || !G.sk[r.b] || G.sk[r.a].down || G.sk[r.b].down) { hint(T('h_needWall'), 2); return; } const A = stakeXY(r.a), B = stakeXY(r.b); sendP({ k: 'rope', r }, (A.x + B.x) / 2, (A.y + B.y) / 2 + 10); log('sendRetie'); }
const jobT = () => FEAT().snow ? 1.25 : .8;
function pJob(dt) { const p = G.p, j = p.job; if (!j || Math.hypot(p.x - p.tx, p.y - p.ty) >= 30) return; p.jt += dt; if (p.jt <= jobT()) return; p.jt = 0; p.job = null;
  if (j.k === 'wall' && grid[j.i] === 3) { const c = j.i % COLS, r = (j.i / COLS) | 0; if (G.en.some(e => !e.dead && groundEn(e) && e.c === c && e.r === r) || G.heroes.concat(G.allies).some(h => h.cell === j.i && h.role !== 'range')) { p.job = j; p.jt = jobT() * .6; return; }
    grid[j.i] = 1; G.whp[j.i] = isGate(j.i) ? gateK() * .8 : G.wallMax * .8; FLOW = bfs(); if (!pathOK(FLOW)) { grid[j.i] = 3; recalc(); hint(T('h_noPath'), 2); return; } if (G.sk[j.i]) G.sk[j.i].down = 0; recalc(); G.st.fixes++; log('fix'); snd('fix'); burst(cx(c), cy(r), '#fff3c0', 8); }
  else if (j.k === 'rope' && retie(j.r)) { log('retie'); snd('tie'); } else pJob3(j); }
function endNight() { emit('lastKill', Object.assign({ night: G.night + 1 }, G.lastK || {})); emit('nightEnd', { night: G.night + 1, shrineDmg: Math.round(Object.values(G.shrBy || {}).reduce((a, b) => a + b, 0)) }); G.en = []; G.pr = []; G.zones = []; const nl = G.t - (G.nightT0 || 0); if (G.lastIn) { const gp = performance.now() - G.lastIn; if (gp > 5000) G.idle += gp / 1000; } G.pf['n' + (G.night + 1)] = Math.round(nl); G.pf['shr' + (G.night + 1)] = Math.round(G.shr / G.shrMax * 100); G.phase = 'card'; G.night++; let inc = dawnInc(); for (const i in G.tw) if (G.tw[i].k === 'mine') inc += SG.TW.mine.inc * G.tw[i].lv; G.gold += inc; log('dawn', 'shr' + Math.round(G.shr) + ' +' + inc);
  for (let i = 0; i < grid.length; i++) if (grid[i] === 1) G.whp[i] = G.wallMax; for (const r of G.ropes) if (!r.broken) r.hp = r.max;
  G.heroes.forEach(h => { if (h.dead > 0) { h.dead = 0; } h.hp = h.max; h.held = []; }); G.allies = []; G.corpse = []; G.twBuff = G.wallInv = G.dmgRed = 0;
  if (G.night >= NIGHTS.length) { G.over = 'win'; G.overT = .5; return; } cv3Dawn();
  G.shrEnd = G.shr; G.shr2End = G.shr2; G.shrHeal = Math.round(Math.min(G.shrMax - G.shr, G.shrMax * (G.shr < G.shrMax * .2 ? .5 : G.shr < G.shrMax * .4 ? .4 : .25))); G.shr += G.shrHeal;
  G.dawnHint = 0; if (ui.music) ui.music('kz2_day'); G.ghostGift = 0; if (G.night === G.stakeN) { G.rope += SG.rope0(G.ch); G.ropeCap += SG.rope0(G.ch); G.freeSot += SG.sot0(G.ch); G.ghostGift = 1; } else if (G.night > G.stakeN) { G.rope += 220; G.ropeCap += 220; }
  showCards(); }
function useDance() { if (G.dance < 1 || G.phase !== 'night') return false; G.dance = 0; if (!BOT() && !(window.SGF && !SGF.off)) G.bigT = { s: T('dance') + '!', t: 1.2 }; G.st.dance++; log('dance'); snd('ring'); SRC = 'skill';
  for (let i = 0; i < grid.length; i++) if (grid[i] === 3 && !G.en.some(e => !e.dead && groundEn(e) && idx(e.c, e.r) === i)) { grid[i] = 1; G.whp[i] = G.wallMax; if (G.sk[i]) G.sk[i].down = 0; }
  FLOW = bfs(); if (!pathOK(FLOW)) { for (let i = 0; i < grid.length && !pathOK(FLOW); i++) if (grid[i] === 1 && !G.tw[i] && !G.sk[i] && !G.heroes.some(h => h.cell === i)) { grid[i] = 3; FLOW = bfs(); } }
  for (const r of G.ropes) if (G.sk[r.a] && G.sk[r.b]) { r.broken = false; r.hp = r.max; } recalc();
  for (const e of G.en) if (!e.dead && Math.hypot(e.x - G.p.x, e.y - G.p.y) < 340) { hurt(e, EN(e.k).boss ? 150 : 60, '#ffe27a'); e.stun = 1.5; } fx({ k: 'ring', x: G.p.x, y: G.p.y - 30, t: 0, life: .9 }); G.shake = .3; return true; }

/* ---------- 처용 기술(누르는 기술 2칸). 진화하면 틀마다 다르게 ---------- */
function castSkill(si, x, y) { const s = G.skl[si]; if (!s || s.cd > 0 || G.phase !== 'night') return false; if (banOf('skill')) { hint(T('h_banSk'), 2); return false; } const A = skA(s), k = s.k * G.pas, ev = s.evo; s.cd = s.max; G.st.skill++; if (SGACT.hasRules) rulesCall('skill', s.id, x, y); emit('skill', { id: s.id, x, y }); log('skill', s.id); SRC = 'skill';
  const live = (r0, X, Y) => G.en.filter(e => !e.dead && Math.hypot(e.x - (X == null ? x : X), e.y - (Y == null ? y : Y)) < r0); const gh = (e, m) => (EN(e.k).ghost ? m : 1);
  switch (s.arch) {
    case 'zone': if (s.id === 'k_hwaryun' && !SG.NOFIRE) G.zones.push({ x, y, r: A.r * 1.3, t: A.t + 3, dps: A.dps * k * (SG.FIREK || .15), col: '255,70,20' }); G.zones.push({ x, y, r: A.r, t: A.t, dps: A.dps * k, col: '255,110,40' }); if (ev) { const C2 = crowd(140, e => Math.hypot(e.x - x, e.y - y) > A.r * 1.5); if (C2.n) G.zones.push({ x: C2.x, y: C2.y, r: A.r, t: A.t, dps: A.dps * k, col: '255,110,40' }); } snd('boom'); break;
    case 'vine': G.zones.push({ x, y, r: A.r, t: A.t * (ev ? 1.6 : 1), dps: A.dps * k, col: '110,210,100', stun: A.stun, root: ev }); snd('tie'); break;
    case 'bolt': live(A.r).sort((a, b) => b.hp - a.hp).slice(0, A.n).forEach(e => { if (!SG.NOCHAIN) boltChain(e, A.dmg * k, ev ? 4 : 3, A.ghost); hurt(e, A.dmg * k * gh(e, A.ghost), '#ffe27a'); e.slow = 1.5; fx({ k: 'zap', x: e.x, y: e.y - 30, t: 0 });
      if (ev) G.en.filter(o => !o.dead && o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 90).slice(0, 2).forEach(o => { hurt(o, A.dmg * k * .6 * gh(o, A.ghost), '#ffe27a'); fx({ k: 'beam', x: e.x, y: e.y - 30, x2: o.x, y2: o.y - 30, t: 0, life: .2, col: '255,230,120', w: 3 }); }); }); snd('ring'); break;
    case 'frost': live(A.r).forEach(e => { hurt(e, A.dmg * k, '#bfefff'); e.slow = A.slow; if (ev) e.stun = Math.max(e.stun, EN(e.k).boss ? .6 : 1.5); }); fx({ k: 'ring', x, y, t: 0, life: .5, col: '190,240,255', R: A.r }); snd('ring'); break;
    case 'holy': live(A.r).forEach(e => hurt(e, A.dmg * k * gh(e, A.ghost), '#fff2a8')); G.ropes.forEach(r => { const P = stakeXY(r.a), Q = stakeXY(r.b); if (r.broken && Math.hypot((P.x + Q.x) / 2 - x, (P.y + Q.y) / 2 - y) < (ev ? 320 : 200)) retie(r, .8); }); if (ev) G.shr = Math.min(G.shrMax, G.shr + 8); fx({ k: 'pillar', x, y, t: 0, life: .6 }); snd('fix'); break;
    case 'blade': { const n0 = ev ? 5 : A.hits, r0 = A.r * (ev ? 1.3 : 1); for (let n = 0; n < n0; n++) G.q.push({ t: n * .3, fn: () => { SRC = 'skill'; live(r0).forEach(e => hurt(e, A.dmg * k, '#dfe6f5')); fx({ k: 'ring', x, y, t: 0, life: .35, col: '220,230,250', R: r0 }); } }); snd('hit'); break; }
    case 'gust': live(A.r).forEach(e => { hurt(e, A.dmg * k, '#c8ffe0'); pushBack(e, ev ? 5 : A.push); if (ev && !EN(e.k).boss) e.stun = Math.max(e.stun, 1); }); fx({ k: 'ring', x, y, t: 0, life: .5, col: '170,240,200', R: A.r }); snd('boom'); break;
    case 'chain': live(A.r).forEach(e => { hurt(e, A.dmg * k * gh(e, ev ? 3 : A.ghost), '#d0a0ff'); e.stun = EN(e.k).boss ? 1 : A.stun + (ev ? 2 : 0); }); snd('snap'); break;
    case 'meteor': { const pts = ev ? [[x, y], [x - 90, y + 30], [x + 90, y - 30]] : [[x, y]]; pts.forEach(([X, Y], n) => { fx({ k: 'fall', x: X, y: Y, t: 0, life: .6 + n * .15 }); G.q.push({ t: .6 + n * .15, fn: () => { SRC = 'skill'; live(A.r, X, Y).forEach(e => hurt(e, A.dmg * k * (n ? .7 : 1), '#ff8a3a')); fx({ k: 'boom', x: X, y: Y, t: 0 }); G.shake = .25; snd('boom'); } }); }); break; }
    case 'beam': { const px = G.p.x, py = G.p.y - 40, a0 = Math.atan2(y - py, x - px); for (const da of ev ? [-.25, 0, .25] : [0]) { const ex = px + Math.cos(a0 + da) * 700, ey = py + Math.sin(a0 + da) * 700; for (const e of G.en) if (!e.dead && distSeg(e.x, e.y - 25, px, py, ex, ey) < A.w) hurt(e, A.dmg * k, '#9ef0ff'); fx({ k: 'beam', x: px, y: py, x2: ex, y2: ey, t: 0, life: .3, col: '160,240,255', w: 16 }); } snd('ring'); break; }
    case 'homing': { const L = G.en.filter(e => !e.dead && Math.hypot(e.x - x, e.y - y) < 300).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)); for (let n = 0; n < A.n * (ev ? 2 : 1) && L.length; n++) G.pr.push({ x: G.p.x, y: G.p.y - 60, tg: L[n % L.length], sp: 520, dmg: A.dmg * k, k: 'soul', r: 0, src: 'skill' }); snd('hit'); break; }
  }
  if (G.tut && !G.skHint) G.skHint = 1; G.shake = Math.max(G.shake, .12); return true; }

/* ---------- 새벽 카드(한 번) ---------- */
function bonusList0() { const L = [{ id: 'gold', n: T('b_gold'), f: () => G.gold += 60 }, { id: 'wall', n: T('b_wall'), f: () => { G.wallMax *= 1.4; for (let i = 0; i < grid.length; i++) if (grid[i] === 1) G.whp[i] = G.wallMax; } }, { id: 'tw', n: T('b_tw'), f: () => G.twK *= 1.25 }, { id: 'hero', n: T('b_hero'), f: () => { G.heroK *= 1.35; G.heroes.forEach(h => { h.max *= 1.35; h.hp = h.max; }); } }];
  if (G.night >= G.stakeN) L.push({ id: 'rope', n: T('b_rope'), f: () => { G.rope += 200; G.ropeCap += 200; } }, { id: 'sot', n: T('b_sot'), f: () => G.freeSot++ });
  G.skl.forEach(s => { const nm = skName(s.id); if (s.star >= 3 && !s.evo && G.night >= 2) L.push({ id: 'evo_' + s.id, evo: 1, n: T('b_evo', nm) + ' — ' + T('e_' + s.arch), f: () => { s.evo = 1; s.k *= 1.25; s.max *= .85; } }); else L.push({ id: 'sk_' + s.id, n: T('b_sk', nm), f: () => { s.k *= 1.4; s.max *= .9; } }); });
  return L; }
function skName(id) { const s = (window.JZD && JZD.SKILLS || []).find(o => o.id === id); return NM((s && s.n) || id); }
function sceneLock(ms) { ui.inBlock = Math.max(ui.inBlock || 0, performance.now() + (ms || 1000)); }
function showCards() { sceneLock(1000); const keys = Object.keys(SHAPES), pool = bonusList(), offer = []; let g = 0;
  const evo = pool.find(b => b.evo); /* 진화 카드는 나오면 한 자리 꼭 */
  while (offer.length < 3 && g++ < 50) { const k = keys[(R() * keys.length) | 0]; if (offer.some(o => o.s === k)) continue; let b; if (evo && !offer.some(o => o.b === evo)) b = evo; else do { b = pool[(R() * pool.length) | 0]; } while (offer.some(o => o.b.id === b.id) && pool.length > 3 && g++ < 60); offer.push({ s: k, b }); }
  comebackOffer(offer); G.offer = offer; if (ui.cards) ui.cards(offer); }
function pickCard(i) { if (G.phase !== 'card' || !G.offer) return; G.dayT0 = performance.now(); const o = G.offer[i] || G.offer[0]; o.b.f(); if (SG.CARDP !== 0) G.gold += (SG.CARDG != null ? SG.CARDG : 10); G.pieces = (SG.CARDP !== 0 ? [o.s] : [o.s, ['I2', 'I3'][(R() * 2) | 0]]).concat(G.keepP || []).slice(0, SG.KEEPP !== 0 ? 6 : 3); if (G.jinOn && SG.JINPC && jinAny()) G.pieces.push(['I3', 'L', 'T'][(R() * 3) | 0]); G.keepP = null; G.cur = BOT() ? 0 : -1; G.rotN = 0; G.st.cards++; G.undoLeft = 1; G.undo = null; log('card', o.s + '+' + o.b.id); snd('card');
  G.phase = 'day'; G.offer = null; sceneLock(1000); if (SGACT.hasRules) rulesCall('dayStart', G.night); G.heroes.forEach(h => { if (h.cell != null && !heroOK(h, h.cell)) { const c0 = h.cell; h.cell = null; if (heroOK(h, c0)) h.cell = c0; } }); calcRec();
  if (G.night === G.stakeN) { G.tut = G.tut ? 3 : 0; if (!ropeDemo()) hint(T('h_ghost'), 9); } else { prevHint(); newLaneGift(); yangWarn(); } if (ui.upd) ui.upd(); if (ui.cardsClose) ui.cardsClose(); ui.roadDirty = 1; G.dayAt = performance.now(); cv3Day(); }
function entrName(ei) { if (ei >= 10) return T('boatN'); if (ENTR.length > 4) return T('gateN', ei + 1); const n = ENTR.length; return T(n === 2 ? ['left', 'right'][ei] : n === 3 ? ['left', 'mid', 'right'][ei] : ['left', 'midL', 'midR', 'right'][ei]); }
function prevHint() { const nx = NIGHTS[G.night]; if (!nx) return; const s = {};
  nx.forEach(([ei, k, n]) => { const d = k === 'boss' ? null : (window.JZD && JZD.EN[k === 'boarR' ? 'zboar' : k]); const nm = entrName(ei); (s[nm] = s[nm] || []).push(enName(k) + (k === 'boss' ? '' : ' ' + n)); });
  const gh = nx.some(([ei, k]) => k !== 'boss' && EN(k).ghost); hint((FEAT().gates ? T('h_gates') + ' ' : '') + T('nextN') + ' — ' + Object.entries(s).map(([k, v]) => k + ': ' + v.join(', ')).join(' / ') + (gh ? ' · ' + T('h_ghostCtr') : ''), 8); }


/* ---------- 한 틀 진행 ---------- */
function update(dt) { if (G && !G.rI) { G.rI = 1; modeStart(); jinStart(); rulesStart(SG.MAPS[G.ch]); } if (G && G.md) modeTick(dt); if (G && G.jinOn) jinTick(dt); if (G && SGACT.hasRules) rulesCall('tick', dt);
  if (!G) return;
  if (G.over) { G.overT -= dt; if (G.overT <= 0 && !G.shown) { G.shown = 1; finish(); } return; }
  if (G.paused) return; if (G.phase === 'card' || G.phase === 'prep') { if (window.__sgBot) botTick(dt); return; }
  if (G.slowT > 0) { G.slowT -= dt; dt *= .35; }
  dt *= TSC;
  G.t += dt;
  for (const q of G.q) { q.t -= dt; if (q.t <= 0) { q.done = 1; try { q.fn(); } catch (e) {} } } if (G.q.length) G.q = G.q.filter(q => !q.done);
  const p = G.p, dx = p.tx - p.x, dy = p.ty - p.y, dd = Math.hypot(dx, dy); p.moving = dd > 4; if (p.moving) { const s = Math.min(dd, 250 * (FEAT().snow ? .6 : 1) * pSpK() * dt); p.x += dx / dd * s; p.y += dy / dd * s; p.ang = Math.atan2(dy, dx); m4Face(p, p.ang, 0, 1); } /* MOT4-pmv */
  pJob(dt);
  if (G.phase === 'night') nightTick(dt);
  for (const q of G.pr) { SRC = q.src || (q.k === 'fan' ? 'player' : 'building'); SGACT.curTw = q.tw || null; const t = q.tg, tx = t.x, ty = t.y - 25, a = Math.atan2(ty - q.y, tx - q.x), s = q.sp * dt; q.r = a;
    if (Math.hypot(tx - q.x, ty - q.y) < s + 8 || t.dead) { if (!t.dead || q.splash) { if (q.splash) { for (const e of G.en) if (!e.dead && (q.air || groundEn(e)) && Math.hypot(e.x - tx, e.y - ty) < q.splash) { hurt(e, q.dmg * (e.held ? SYN().held : 1), '#ffb070'); if (q.st && !e.dead) e.stun = Math.max(e.stun, EN(e.k).boss ? .3 : q.st); } fx({ k: 'boom', x: tx, y: ty, t: 0, s: q.splash > 50 ? 1 : .6 }); if (q.k === 'cannon') snd('boom'); } else { if (q.h) t.lastH = q.h; HC = q.h || null; hurt(t, q.dmg); HC = null; fx({ k: 'hit', x: tx, y: ty, t: 0 }); } } q.done = 1; }
    else { q.x += Math.cos(a) * s; q.y += Math.sin(a) * s; } }
  if (G.pr.length) G.pr = G.pr.filter(q => !q.done);
  for (const f of G.fx) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; } } if (G.fx.length) G.fx = G.fx.filter(f => f.t < (f.life || .6));
  for (const c of G.corpse) c.t += dt; if (G.corpse.length) G.corpse = G.corpse.filter(c => c.t < 1.6);
  for (const r of G.ropes) if (r.glow > 0) r.glow -= dt; for (const i in G.sk) if (G.sk[i].rise > 0) G.sk[i].rise -= dt; for (const i in G.tw) { const T0 = G.tw[i]; if (T0.fire > 0) T0.fire -= dt; }
  if (G.shake > 0) G.shake -= dt;
  if (window.__sgBot && G && !G.over) botTick(dt);
}
/* 안개(5장): 밤 탑 사거리 x0.75, 솟대·사당·처용 둘레 170 은 걷힘 */
function fogK(x, y) { if (!FEAT().fog || G.phase !== 'night') return 1; if (Math.hypot(x - SHR.x, y - SHR.y) < 260 || Math.hypot(x - G.p.x, y - G.p.y) < 170) return 1; for (const i in G.sk) if (G.sk[i].k === 'sot' && !G.sk[i].down) { const P = stakeXY(+i); if (Math.hypot(P.x - x, P.y - y) < 170) return 1; } return .75; }
function twDmgK(T0, c0, r0, tx, ty, sups) { const lvK = 1 + .6 * (T0.lv - 1);
  const bk = BAR && D4.some(([a, b]) => { const c = c0 + a, r = r0 + b; return c >= 0 && r >= 0 && c < COLS && r < ROWS && BAR[idx(c, r)]; }) ? 1.4 : 1; T0.bar = bk > 1;
  const yk = G.heroes.some(h => h.role === 'range' && h.cell != null && h.dead <= 0 && Math.abs((h.cell % COLS) - c0) <= 1 && Math.abs(((h.cell / COLS) | 0) - r0) <= 1) ? SYN().tw : 1; T0.yk = yk > 1;
  let sk = 1; for (const s of sups) if (Math.hypot(s.x - tx, s.y - ty) < s.rad) sk = Math.max(sk, 1 + (SYN().sup || .15) * s.eff); T0.sup = sk > 1;
  return G.twK * bk * yk * sk * lvK * (G.twBuff > 0 ? 1.5 : 1); }
function drumK(c0, r0) { let k = 1; for (const j in G.tw) { const D = G.tw[j]; if (D.k !== 'drum') continue; const P = cellXY(+j); if (Math.hypot(P.x - cx(c0), P.y - cy(r0)) < SG.TW.drum.rng) k = Math.max(k, 1 + SG.TW.drum.buff * D.lv); } return k; }
function pathCellNear(x, y, R0) { let b = null, bd = R0; for (let i = 0; i < grid.length; i++) { const c = i % COLS, r = (i / COLS) | 0; if (!passable(c, r) || r < 1 || r >= ROWS - 1 || !(FLOW[i] >= 0)) continue; if (G.allies.some(a => a.cell === i) || G.heroes.some(h => h.cell === i)) continue; const d = Math.hypot(cx(c) - x, cy(r) - y); if (d < bd) { bd = d; b = i; } } return b; }
function towerTick(i, T0, dt, sups) { const D = SG.TW[T0.k], c0 = i % COLS, r0 = (i / COLS) | 0, tx = cx(c0), ty = cy(r0); T0.cd -= dt; if (T0.cd > 0) return;
  SGACT.curTw = T0; const B = brOf(T0) || {}, rg = D.rng * (1 + .1 * (Math.min(T0.lv, 3) - 1)) * fogK(tx, ty) * (B.r || 1) * (G.jinRg || 1) * (SGACT.hasRules ? rulesMul('towerRange', T0) : 1), K = () => twDmgK(T0, c0, r0, tx, ty, sups) * (B.d || 1) * beaconK() * (SGACT.hasRules ? rulesMul('towerDmg', T0) : 1), rate = D.rate / G.pas / drumK(c0, r0) / (G.twBuff > 0 ? 1.3 : 1) * (B.t || 1) * stormSlow(tx, ty) * plagueSlow(tx, ty);
  if (D.kind === 'mine' || D.kind === 'drum') { T0.cd = 1; return; } T0.dark = !lampOK(tx, ty); if (T0.dark && D.kind !== 'heal') { T0.cd = .5; return; }
  if (D.kind === 'heal') { T0.cd = 1; const hk = D.heal * (1 + .5 * (T0.lv - 1)); for (let j = 0; j < grid.length; j++) if (grid[j] === 1 && G.whp[j] < G.wallMax) { const P = cellXY(j); if (Math.hypot(P.x - tx, P.y - ty) < rg) G.whp[j] = Math.min(G.wallMax, G.whp[j] + hk * 2 * (G.smashC && G.smashC[j] ? .25 : 1)); }
    for (const r of G.ropes) if (!r.broken && r.hp < r.max) { const A = stakeXY(r.a), B = stakeXY(r.b); if (Math.hypot((A.x + B.x) / 2 - tx, (A.y + B.y) / 2 - ty) < rg) r.hp = Math.min(r.max, r.hp + hk * 2); }
    for (const h of G.heroes.concat(G.allies)) if (h.dead <= 0 && Math.hypot(h.x - tx, h.y - ty) < rg) h.hp = Math.min(h.max, h.hp + hk * 3); return; }
  if (D.kind === 'barracks') { T0.sol = (T0.sol || []).filter(a => a.dead <= 0 && G.allies.includes(a)); if (T0.sol.length >= D.max + T0.lv - 1) { T0.cd = 1; return; } const ci = pathCellNear(tx, ty, rg + 30); if (ci == null) { T0.cd = 1; return; }
    const lvK = 1 + .5 * (T0.lv - 1), a = { id: 'sol', role: 'block', ally: 1, spr: D.crew[Math.min(2, T0.lv - 1)], cell: ci, x: cx(ci % COLS), y: cy((ci / COLS) | 0) + 10, hp: D.shp * lvK * G.twK, max: D.shp * lvK * G.twK, dmg: D.sdmg * lvK * G.twK, rate: 1, rng: 85, hold: 2, held: [], dead: 0, cd: 0, at: null, ang: Math.PI / 2, ttl: 40, k: 1, ult: 0, sol: 1 };
    G.allies.push(a); T0.sol.push(a); T0.cd = rate; T0.fire = .4; burst(a.x, a.y - 30, '#fff3c0', 5); return; }
  if (D.kind === 'aura') { T0.cd = .5; SRC = 'building'; let n = 0; for (const e of G.en) { if (e.dead || Math.hypot(e.x - tx, e.y - ty) > rg) continue; e.slow = Math.max(e.slow, .7); hurt(e, D.dps * .5 * K(), '#9fd8ff'); n++; } T0.fire = n ? .5 : 0; return; }
  if (D.kind === 'flame') { T0.cd = .1; SRC = 'building'; let n = 0; const k = K(); for (const e of G.en) { if (e.dead || !groundEn(e) || Math.abs(e.x - tx) > rg || Math.hypot(e.x - tx, e.y - ty) > rg) continue; hurt(e, D.dps * .1 * k * (e.held ? SYN().held : 1), '#ff8a3a'); e.burn = Math.max(e.burn || 0, .6); n++; } if (n) { T0.fire = .2; if (R() < .3) fx({ k: 'flame', x: tx + rr(-rg * .6, rg * .6), y: ty + rr(-rg * .5, rg * .5), t: 0, life: .4 }); } return; }
  /* 표적: 사당에 가장 가까운(길이 가장 남지 않은) 적 */
  let tg = null, bd = 1e9; for (const e of G.en) { if (e.dead) continue; const d = EN(e.k); if ((d.fly || d.ghost) && !D.air) continue; if (twHidden(e, d)) continue; if (Math.abs(e.x - tx) > rg || Math.abs(e.y - ty) > rg) continue; if (Math.hypot(e.x - tx, e.y - ty) > rg) continue; const prog = B.strong ? -e.hp : (d.fly || d.ghost || d.climb) ? 1000 - e.y : (FLOW[idx(e.c, Math.max(0, e.r))] || 0); if (prog < bd) { bd = prog; tg = e; } }
  if (!tg) return; const k = K(); T0.cd = rate; T0.ang = Math.atan2(tg.y - ty, tg.x - tx); T0.fire = .35; SRC = 'building'; G.st.shot++;
  const held = e => (e.held ? SYN().held : 1), gk = e => (EN(e.k).ghost ? (D.ghost || .5) * (B.g || 1) : 1);
  if (D.kind === 'shot') { G.pr.push({ x: tx, y: ty - D.h * .8, tg, sp: 760, dmg: D.dmg * k * gk(tg) * held(tg), k: 'arrow', r: 0, tw: T0 }); if (B.m) { const t2 = G.en.find(e => !e.dead && e !== tg && !twHidden(e, EN(e.k)) && Math.hypot(e.x - tx, e.y - ty) < rg); if (t2) G.pr.push({ x: tx, y: ty - D.h * .8, tg: t2, sp: 760, dmg: D.dmg * k * gk(t2) * held(t2), k: 'arrow', r: 0, tw: T0 }); } }
  else if (D.kind === 'shell') G.pr.push({ x: tx, y: ty - 44, tg, sp: 430, dmg: D.dmg * k, k: 'cannon', splash: D.splash * (B.s || 1), st: B.st, r: 0, tw: T0 });
  else if (D.kind === 'chain') { let cur = tg, dm = D.dmg * k; const hit = [tg]; fx({ k: 'zapL', x: tx, y: ty - D.h * .85, x2: tg.x, y2: tg.y - 30, t: 0, life: .22 }); hurt(tg, dm * gk(tg) * held(tg), '#bfe0ff'); if (B.st && !tg.dead) tg.stun = Math.max(tg.stun, EN(tg.k).boss ? .2 : B.st);
    for (let j = 0; j < D.jumps + Math.min(T0.lv, 3) - 1 + (B.j || 0); j++) { let nx = null, nd = 95; for (const e of G.en) { if (e.dead || hit.includes(e)) continue; const q = Math.hypot(e.x - cur.x, e.y - cur.y); if (q < nd) { nd = q; nx = e; } } if (!nx) break; dm *= .8; hit.push(nx); fx({ k: 'zapL', x: cur.x, y: cur.y - 30, x2: nx.x, y2: nx.y - 30, t: 0, life: .22 }); hurt(nx, dm * gk(nx) * held(nx), '#bfe0ff'); cur = nx; } }
  else if (D.kind === 'rocket') { const a0 = T0.ang, n = Math.max(3, D.n + (Math.min(T0.lv, 3) - 1) * 2 + (B.n0 || 0)); for (let j = 0; j < n; j++) { const a = a0 + (j / (n - 1) - .5) * D.cone * 2; let t2 = null, b2 = 1e9; for (const e of G.en) { if (e.dead) continue; const q = Math.hypot(e.x - tx, e.y - ty); if (q > rg) continue; const da = Math.abs(((Math.atan2(e.y - ty, e.x - tx) - a + 9.42) % 6.28) - 3.14); if (da < D.cone / 2 && q < b2) { b2 = q; t2 = e; } } if (t2) G.pr.push({ x: tx, y: ty - 40, tg: t2, sp: 520 + j * 20, dmg: D.dmg * k * held(t2), k: 'rocket', splash: 28 * (B.s || 1), air: 1, r: 0, tw: T0 }); } }
  else if (D.kind === 'beam') { const ex = tx + Math.cos(T0.ang) * rg, ey = ty - 70 + Math.sin(Math.atan2(tg.y - 25 - (ty - 70), tg.x - tx)) * rg; for (const e of G.en) if (!e.dead && distSeg(e.x, e.y - 25, tx, ty - 70, ex, ey) < 24) hurt(e, D.dmg * k * gk(e) * held(e), '#ff9a7a'); fx({ k: 'beam', x: tx, y: ty - 70, x2: ex, y2: ey, t: 0, life: .2, col: '255,90,60', w: 7 }); } }
function nightTick(dt) {
  for (const s of G.spawns) { if (s.n <= 0) continue; s.t -= dt; if (s.t <= 0) { for (let b = 0; b < s.b && s.n > 0; b++) { const e = spawn(s.k, s.ei); if (s.taste && e) { e.hp *= .6; e.max = e.hp; e.taste = 1; } if (s.horde && e) { e.hp *= s.horde; e.max = e.hp; e.horde = s.horde; if (!s.hEm) { s.hEm = 1; hordeEmit(s); } } if (b) e.x += (b % 2 ? 1 : -1) * 14; s.n--; } s.t = s.gap; } }
  G.dance = Math.min(1, G.dance + dt / 90); G.twBuff = Math.max(0, G.twBuff - dt); G.wallInv = Math.max(0, G.wallInv - dt); G.dmgRed = Math.max(0, G.dmgRed - dt);
  cv3Night(dt); fun2Night(dt); for (const e of G.en) enemyTick(e, dt); G.huntHit = false;
  const SM = G.smashC || (G.smashC = new Uint8Array(COLS * ROWS)); SM.fill(0); for (const e of G.en) if (!e.dead && e.smash != null) SM[e.smash] = 1;
  /* 막힘 방지: 밤이 150초를 넘으면 동이 터 남은 적이 1초에 3%씩 약해짐 */ if (G.t - G.nightT0 > 150) { SRC = 'etc'; for (const e of G.en) if (!e.dead) hurt(e, e.max * .03 * dt); if (!G.dawnHint) { G.dawnHint = 1; hint(T('dawn'), 3); } }
  /* 지원 장수 둘레(결계 안이면 x2) */
  const sups = []; for (const h of G.heroes) if (h.role === 'support' && h.dead <= 0) { const b = supInBar(h) ? SYN().bar : 1, x = h.cell == null ? SHR.x : h.x, y = h.cell == null ? SHR.y - 40 : h.y; sups.push({ x, y, rad: (h.cell == null ? 110 : 150) * b, eff: b, h }); }
  for (const s of sups) { const hk = s.h.heal * s.eff * G.heroK * dt / 16;
    for (let i = 0; i < grid.length; i++) if (grid[i] === 1 && G.whp[i] < G.wallMax) { const P = cellXY(i); if (Math.hypot(P.x - s.x, P.y - s.y) < s.rad) G.whp[i] = Math.min(G.wallMax, G.whp[i] + 10 * hk * (SM[i] ? .25 : 1)); }
    for (const r of G.ropes) if (!r.broken && r.hp < r.max) { const A = stakeXY(r.a), B = stakeXY(r.b); if (Math.hypot((A.x + B.x) / 2 - s.x, (A.y + B.y) / 2 - s.y) < s.rad) r.hp = Math.min(r.max, r.hp + 8 * hk); }
    for (const o of G.heroes) if (o.dead <= 0 && o.cell != null && Math.hypot(o.x - s.x, o.y - s.y) < s.rad) o.hp = Math.min(o.max, o.hp + 14 * hk);
    if (Math.hypot(SHR.x - s.x, SHR.y - 40 - s.y) < s.rad + 60) G.shr = Math.min(G.shrMax, G.shr + .08 * hk); }
  for (const i in G.tw) towerTick(+i, G.tw[i], dt, sups);
  /* 장수·병사 */
  G.flagCd = Math.max(0, G.flagCd - dt);
  for (const h of G.heroes) heroTick(h, dt);
  for (const a of G.allies) { a.ttl -= dt; if (a.ttl <= 0 && a.dead <= 0) { a.dead = 1; a.held.forEach(e => e.held = null); } else heroTick(a, dt); } if (G.allies.length) G.allies = G.allies.filter(a => a.dead <= 0);
  /* 불바다·덩굴·회오리 */
  SRC = 'skill'; for (const z of G.zones) { z.t -= dt; if (z.follow) { const tg = G.en.filter(e => !e.dead).sort((a, b) => Math.hypot(a.x - z.x, a.y - z.y) - Math.hypot(b.x - z.x, b.y - z.y))[0]; if (tg) { const a = Math.atan2(tg.y - z.y, tg.x - z.x); z.x += Math.cos(a) * 90 * dt; z.y += Math.sin(a) * 90 * dt; } SRC = 'hero'; }
    for (const e of G.en) if (!e.dead && (z.follow || groundEn(e)) && Math.hypot(e.x - z.x, e.y - z.y) < z.r) { hurt(e, z.dps * dt, z.stun ? '#8fe07a' : '#ff8a3a'); if (z.stun && !e.vined && (!EN(e.k).boss || z.root)) { e.vined = 1; e.stun = Math.max(e.stun, EN(e.k).boss ? 1.5 : z.stun); } } SRC = 'skill'; } if (G.zones.length) G.zones = G.zones.filter(z => z.t > 0);
  for (const s of G.skl) s.cd = Math.max(0, s.cd - dt);
  /* 말뚝: 장승 = 자기 줄에 막힌 혼·줄 둘레 몸 좀비, 솟대 = 하늘·혼 */
  SRC = 'building'; for (const i in G.sk) { const s = G.sk[i]; if (s.down) continue; s.cd -= dt; if (s.cd > 0) continue; const P = stakeXY(+i), mine = G.ropes.filter(r => !r.broken && (r.a == i || r.b == i)); let tg = null, bd = s.k === 'sot' ? 230 : 200;
    for (const e of G.en) { if (e.dead) continue; const d = EN(e.k); let okT; if (s.k === 'sot') okT = d.fly || d.ghost; else okT = (e.blk && mine.includes(e.blk)) || (e.chop && mine.includes(e.chop)) || mine.some(r => { const A = stakeXY(r.a), B = stakeXY(r.b); return distSeg(e.x, e.y, A.x, A.y, B.x, B.y) < 50; }); if (!okT) continue; const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < bd) { bd = q; tg = e; } }
    if (tg) { s.cd = .6; hurt(tg, (s.k === 'sot' ? 16 : 18) * G.twK, s.k === 'sot' ? '#d0b0ff' : '#ff9a7a'); fx({ k: 'beam', x: P.x, y: P.y - 62, x2: tg.x, y2: tg.y - 30, t: 0, life: .18, col: s.k === 'sot' ? '200,160,255' : '255,90,60' }); } }
  /* 처용 자동 공격 */
  const p = G.p; p.cd -= dt; if (p.cd <= 0) { let tg = m4Tg(p, p.range), bd = p.range; if (!tg) for (const e of G.en) { if (e.dead) continue; const d2 = Math.hypot(e.x - p.x, e.y - p.y); if (d2 < bd) { bd = d2; tg = e; } } if (tg) { p.tk = tg; p.atT = G.t; /* MOT4-ptg */ p.cd = p.rate; G.pr.push({ x: p.x, y: p.y - 60, tg, sp: 620, dmg: p.dmg, k: 'fan', r: 0, src: 'player' }); p.at = 0; if (!p.moving) { p.ang = Math.atan2(tg.y - p.y, tg.x - p.x); m4Face(p, p.ang, 1); } } } /* MOT4-pface */
  if (p.at != null) { p.at += dt * 2.2; if (p.at >= 1) p.at = null; }
  G.en = G.en.filter(e => !(e.dead && (e.dead === 2 || (e.dt = (e.dt || 0) + dt) > .3)));
  if (G.shr <= 0 || (G.shr2Max && G.shr2 <= 0)) { G.shr = Math.max(0, G.shr); G.over = 'lose'; G.overT = 1.6; const b = G.en.find(e => EN(e.k).boss); log('boss', b ? Math.round(b.hp) + '/' + Math.round(b.max) : '-'); return; }
  if (!G.over && G.spawns.every(s => s.n <= 0) && !G.en.some(e => !e.dead) && !G.under.length && !G.q.some(q => q.rise)) endNight();
}
const shrHit = (v, k) => { if (G.holdUntil > G.t && v > 0) { G.blockN = (G.blockN || 0) + v; emit('shrineBlocked', { x: SHR.x, y: SHR.y - 60, by: k }); } v *= (G.holdUntil > G.t ? 0 : G.dmgRed > 0 ? .5 : 1); if (SG.SHRCAP !== 0 && v > 0 && G.shrMax) { const cap = (SG.SHRCAP || .6) * G.shrMax; if ((G.shrNightD || 0) > cap) v *= (SG.SHRCK != null ? SG.SHRCK : .5); if (G.shr < G.shrMax * .3) { v *= (SG.CRK != null ? SG.CRK : .8); if (G.crisisN !== G.night) { G.crisisN = G.night; G.st.crisis = (G.st.crisis | 0) + 1; if (!BOT()) { G.bigT = { s: T('h_crisis'), t: 1.8 }; snd('boss'); } } } G.shrNightD = (G.shrNightD || 0) + v; }  G.shr -= v; emit('shrineHit', { hp: G.shr, max: G.shrMax, by: k }); if (k) { const n = k === 'boss' || k === 'boss2' ? G.bossKey : k; G.shrBy[n] = (G.shrBy[n] || 0) + v; G.shrAll[n] = (G.shrAll[n] || 0) + v; } };
function wallHit(i, v) { if (G.wallInv > 0) return; G.whp[i] -= v; if (G.whp[i] <= 0) { if (G.tw[i] && !G.huntHit) { G.whp[i] = 1; return; } breakWall(i); } }
function enemyTick(e, dt) { if (SGACT.hasRules) { rulesCall('enemyTick', e, dt); const ab = EN(e.k).abil; if (ab && SG.ABIL && SG.ABIL[ab] && SG.ABIL[ab].tick) try { SG.ABIL[ab].tick(G, e, dt); } catch (x) {} }
  if (e.dead) return; const d = EN(e.k); e.t += dt; if (e.prot > 0) e.prot -= dt; G.huntHit = !!d.hunt; if (e.hitT > 0) e.hitT -= dt; e.slow -= dt; if (e.charm > 0) e.charm -= dt;
  SRC = 'building'; const inBar = BAR && !d.fly && !d.ghost && e.r >= 0 && BAR[idx(e.c, e.r)]; if (inBar) { hurt(e, 16 * dt, '#ffe27a'); e.slow = Math.max(e.slow, .2); }
  if (e.dead) return;
  /* 불러내기(무당 좀비·우두머리) */
  if (d.summon && e.r >= 1 && e.y < GB - 60) { e.sumT -= dt; if (e.sumT <= 0 && (!d.summon[3] || (e.sumN | 0) < d.summon[3])) { e.sumT = d.summon[2]; e.sumN = (e.sumN | 0) + 1; for (let n = 0; n < d.summon[1]; n++) { const s = spawn(d.summon[0], 0, e.x + (n ? 22 : -22), e.y - 10); s.hp *= .7; s.max = s.hp; } fx({ k: 'ring', x: e.x, y: e.y - 30, t: 0, life: .6, col: '190,120,255', R: 120 }); if (!G.sumHint) { G.sumHint = 1; hint(T('h_summon'), 4, 2); } } }
  /* 불화살 궁수: 걸으면서 가까운 성벽(탑 있는 곳 먼저)을 쏨 */
  if (d.shoot && e.r >= 0) { e.shT -= dt; if (e.shT <= 0) { e.shT = d.shoot.cd; let b = -1, bs = 1e9; for (let i = 0; i < grid.length; i++) { if (grid[i] !== 1) continue; const P = cellXY(i), q = Math.hypot(P.x - e.x, P.y - e.y); if (q > d.shoot.rng) continue; const s = q - (G.tw[i] ? 80 : 0); if (s < bs) { bs = s; b = i; } }
    if (b >= 0) { const P = cellXY(b); fx({ k: 'farrow', x: e.x, y: e.y - 40, x2: P.x, y2: P.y - 20, t: 0, life: .35 }); G.q.push({ t: .3, fn: () => { if (grid[b] === 1) { wallHit(b, d.shoot.dmg); fx({ k: 'flame', x: P.x, y: P.y - 10, t: 0, life: .4 }); } } }); e.at = 0; if (!G.shootHint) { G.shootHint = 1; hint(T('h_shoot'), 4, 2); } } } }
  if (e.stun > 0) { e.stun -= dt; return; } if (e.dHold > 0) { e.dHold -= dt; return; }
  const sp = e.sp * (e.slow > 0 ? .55 : 1) * (e.horde && e.t < 2 && SG.RUSH ? 1.3 : 1) * terrSp(e) * rubK(e) * (d.climb && cellV(e) === 1 ? .5 : 1);
  if (d.fly || d.ghost || d.climb) {
    if (e.blk) { const r = e.blk; if (r.broken) { e.blk = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.2) % 1; r.hp -= d.rd * dt; r.glow = .2; hurt(e, (r.high ? 22 : 12) * dt, '#ffe27a'); if (r.hp <= 0) breakRope(r); return; } }
    if (d.boss && e.sumT != null && d.summon) {}
    const TG = e.tg2 || SHR, a = Math.atan2(TG.y - 60 - e.y, TG.x - e.x), nx = e.x + Math.cos(a) * sp * dt, ny = e.y + Math.sin(a) * sp * dt; let hit = null;
    for (const r of G.ropes) { if (r.broken) continue; const A = stakeXY(r.a), B = stakeXY(r.b); if (!segX({ x: e.x, y: e.y }, { x: nx, y: ny }, A, B)) continue; if (d.ghost || d.climb) { hit = r; break; } if (d.fly && r.high && !e.zapped.includes(r)) { e.zapped.push(r); hurt(e, 45, '#ffe27a'); fx({ k: 'zap', x: e.x, y: e.y - 40, t: 0 }); } }
    if (hit) { e.blk = hit; e.at = 0; snd('hit'); return; }
    e.x = nx; e.y = ny; e.ang = a; if (FEAT().lamp && (d.ghost || d.fly)) lampNear(e); e.c = Math.max(0, Math.min(COLS - 1, Math.floor(e.x / CS))); e.r = Math.floor((e.y - GY) / CS);
    if (Math.hypot(TG.x - e.x, TG.y - 60 - e.y) < 30) { if (d.boss) { G.cv3.bossShr++; arriveHit(e, d, TG !== SHR); G.st.leak++; e.dead = 2; burst(SHR.x, SHR.y - 80, '#ff3030', 14); G.shake = .5; snd('boss'); hint(T('h_bossShr'), 4, 3); } else { arriveHit(e, d, TG !== SHR); G.st.leak++; e.dead = 2; burst(SHR.x, SHR.y - 80, '#a060ff', 8); } } if (!e.atShr) return; }
  if (e.atShr) { e.at = ((e.at || 0) + dt) % 1; if (e.atShr === 2) G.shr2 -= 7 * dt; else { shrHit(7 * dt, e.k); G.shrCat.boss = (G.shrCat.boss || 0) + 7 * dt; } G.shake = Math.max(G.shake, .05); return; }
  if (d.boss) { if (bossAbil(e, d, dt)) return; e.smT -= dt; if (e.smT <= 0) { e.smT = d.smash; for (let xx = -1; xx <= 1; xx++) { const c = e.c + xx, r = e.r + 1; if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue; if (grid[idx(c, r)] === 1 && G.wallInv <= 0 && !G.tw[idx(c, r)]) breakWall(idx(c, r)); } fx({ k: 'slash', x: e.x, y: e.y - 60, t: 0 }); }
    e.cutT -= dt; if (e.cutT <= 0) { e.cutT = d.cut; let best = null, bd = 1e9; for (const r of G.ropes) { if (r.broken) continue; const A = stakeXY(r.a), B = stakeXY(r.b), q = distSeg(e.x, e.y, A.x, A.y, B.x, B.y); if (q < bd) { bd = q; best = r; } } if (best && bd < 400) { breakRope(best); fx({ k: 'slash', x: e.x, y: e.y - 60, t: 0 }); } } }
  if (e.smash != null) { if (grid[e.smash] !== 1) { e.smash = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.2) % 1; if (d.eat) e.hp = Math.min(e.max, e.hp + e.max * .012 * dt); wallHit(e.smash, (d.boss ? 200 : d.elite ? (G.ch <= 2 || d.soft ? 36 : 60) : 32) * dt * (e.horde || 1)); return; } }
  if (e.post != null && enPost(e, d, dt)) return;
  if (e.held) { const h = e.held; if (h.dead > 0 || h.cell == null || !h.held.includes(e)) { e.held = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.2) % 1; e.ang = Math.atan2(h.y - e.y, h.x - e.x); return; } }
  if (e.chop) { const r = e.chop; if (r.broken) { e.chop = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.4) % 1; r.hp -= d.rd * dt * (e.horde || 1); r.glow = .2; if (r.hp <= 0) { breakRope(r); e.chop = null; } return; } }
  if (!e.tgt) { if (e.y < GY + 10) e.tgt = [e.c, e.r]; else { if (enDecide(e, d)) { e.tgt = null; return; } const nx = nextCell(e); e.tgt = nx || [e.c, Math.min(ROWS - 1, e.r + 1)];
      /* 돌진(멧돼지·황소): 바로 아래 성벽이 돌아가는 길이면 들이받아 한 칸 뚫음(탑 있는 칸은 못 뚫고 어지러움) */
      if (d.ram && e.r >= 1 && e.r + 1 < ROWS - 1 && !(e.ramT > 0)) { const down = idx(e.c, e.r + 1); if (grid[down] === 1 && FLOW[idx(e.c, e.r)] > 5) { e.ramT = d.boss ? 6 : 99; if (G.tw[down] || G.sk[down]) { e.stun = 1.5; fx({ k: 'zap', x: e.x, y: e.y - 30, t: 0 }); } else if (G.wallInv <= 0) { breakWall(down); G.st.ram++; snd('ram'); G.shake = .3; e.stun = .5; if (!G.ramHint) { G.ramHint = 1; hint(T('h_ram'), 5, 2); } } e.tgt = null; return; } }
      if (d.siege && !d.boss && !d.ram && e.r >= 1) { const down = idx(e.c, e.r + 1); if (e.r + 1 < ROWS && grid[down] === 1 && FLOW[idx(e.c, e.r)] > (G.ch <= 3 ? 12 : 6) && !G.tw[down]) { e.smash = down; e.tgt = null; return; } }
      const ti = idx(e.tgt[0], e.tgt[1]); let hh = null; for (const h of G.heroes) if (h.role === 'block' && h.cell === ti && h.dead <= 0 && h.held.length < h.hold) { hh = h; break; } if (!hh) for (const h of G.allies) if (h.cell === ti && h.dead <= 0 && h.held.length < h.hold) { hh = h; break; }
      if (hh && (!d.boss || !hh.held.length)) { e.held = hh; hh.held.push(e); e.tgt = null; return; }
      const rp = edgeRope(idx(e.c, e.r), ti); if (rp) { if (d.axe) { e.chop = rp; e.tgt = null; return; } SRC = 'building'; hurt(e, 18 + 4 * G.night, '#ff9a5a'); e.burn = 1.2; rp.glow = .2; } } }
  if (e.ramT > 0 && d.boss) e.ramT -= dt;
  if (e.burn > 0) { e.burn -= dt; SRC = 'building'; hurt(e, 8 * dt, '#ff8a3a'); }
  if (!e.tgt || e.dead || e.k === 'boss2' && !EN('boss2').siege && e.ph2 && !groundEn(e)) return; /* 이 틀에 역신 2단계로 바뀐 경우 */
  const tx = cx(e.tgt[0]), ty = cy(e.tgt[1]), ex = tx - e.x, ey = ty - e.y, ed = Math.hypot(ex, ey);
  if (ed < sp * dt + 1) { e.x = tx; e.y = ty; e.c = e.tgt[0]; e.r = e.tgt[1]; e.tgt = null; if (G.brk && G.brk.has(idx(e.c, e.r))) e.viaBreak = 1;
    const ex2 = EXIT2.some(([c, r]) => c === e.c && r === e.r); if (ex2 || EXIT.some(([c, r]) => c === e.c && r === e.r)) { if (d.boss) { G.cv3.bossShr++; arriveHit(e, d, ex2); G.st.leak++; e.dead = 2; G.shake = .5; snd('boss'); hint(T('h_bossShr'), 4, 3); } else { arriveHit(e, d, ex2); G.st.leak++; e.dead = 2; burst(SHR.x, SHR.y - 60, '#a060ff', 8); snd('crash'); G.shake = .25; fx({ k: 'shrHit', x: SHR.x, y: SHR.y - 90, t: 0, life: .7 }); } } }
  else { e.x += ex / ed * sp * dt; e.y += ey / ed * sp * dt; e.ang = Math.atan2(ey, ex); }
}
function heroTick(h, dt) { if (SGACT.hasRules) rulesCall('heroTick', h, dt);
  if (h.dead > 0) { if (h.ally) return; h.dead -= dt; if (h.dead <= 0) { h.dead = 0; h.hp = h.max; burst(h.x, h.y - 30, '#fff3c0', 10); } return; }
  if (!h.ally) h.ult = Math.min(1, h.ult + dt / 40); if (h.stun > 0) { h.stun -= dt; return; } if (!h.ally && h.cell != null && grid[h.cell] === 10) { h.hp -= h.max * .03 * dt; if (h.hp <= 0 && h.role !== 'block') { h.hp = 0; h.dead = 20; G.cv3.down++; hint(T('h_down', h.n), 4, 2); return; } }
  if (h.cell == null && h.role !== 'support') return; if (h.role === 'range' && grid[h.cell] !== 1) return;
  if (h.cell == null) { h.x = SHR.x - 70; h.y = SHR.y - 20; }
  h.held = h.held.filter(e => !e.dead && e.held === h);
  if (h.role === 'block') { for (const e of h.held) h.hp -= (EN(e.k).boss ? 70 : EN(e.k).sd * 2.2 * (e.horde || 1)) * dt; if (!h.held.length) h.hp = Math.min(h.max, h.hp + 12 * dt);
    if (h.hp <= 0) { h.held.forEach(e => e.held = null); h.held = []; burst(h.x, h.y - 30, '#a08a60', 12); if (h.ally) { h.dead = 1; return; } h.dead = 20; G.cv3.down++; snd('crash'); log('down', h.id); hint(T('h_down', h.n), 4, 2); return; } }
  h.cd -= dt; if (h.at != null) { h.at += dt * 2; if (h.at >= 1) h.at = null; } if (h.cd > 0) return;
  let tg = m4Tg(h, h.rng, e => !(e.lit === false && EN(e.k).shade)), bd = h.rng; if (!tg) for (const e of G.en) { if (e.dead || (e.lit === false && EN(e.k).shade)) continue; const q = Math.hypot(e.x - h.x, e.y - h.y); if (q < bd) { bd = q; tg = e; } } if (!tg) return; h.tk = tg; /* MOT4-htg */
  const bp = !h.ally && bondPair(), bond = bp && bp.includes(h) && near2(bp[0], bp[1]) && bp[0].dead <= 0 && bp[1].dead <= 0 ? SYN().bond : 1; h.bond = bond > 1; G.bondOn = h.bond || G.bondOn;
  if (!h.ally && (h.pkT == null || G.t - h.pkT > 1)) { h.posK = posKAt(h, h.cell); h.pkT = G.t; } const dmg = h.dmg * (h.ally ? 1 : G.heroK * bond * G.pas * (h.posK || 1)); HC = h.ally ? null : h; h.cd = h.rate; h.at = 0; h.ang = Math.atan2(tg.y - h.y, tg.x - h.x); m4Face(h, h.ang, 1); h.atT = G.t; /* MOT4-hface */ SRC = h.sol ? 'building' : 'hero';
  if (h.role === 'block') { for (const e of G.en) if (!e.dead && groundEn(e) && Math.hypot(e.x - h.x, e.y - h.y) < 95) { if (!h.ally) e.lastH = h; hurt(e, dmg, '#9ff0ff'); } fx({ k: 'ring2', x: h.x, y: h.y - 20, t: 0, life: .3 }); }
  else if (h.role === 'range') { const a0 = h.ang; for (let k = -1; k <= 1; k++) { const a = a0 + k * .25; let t2 = null, b2 = 1e9; for (const e of G.en) { if (e.dead) continue; const q = Math.hypot(e.x - h.x, e.y - h.y); if (q > h.rng) continue; const da = Math.abs(((Math.atan2(e.y - h.y, e.x - h.x) - a + 9.42) % 6.28) - 3.14); if (da < .35 && q < b2) { b2 = q; t2 = e; } } if (t2) G.pr.push({ x: h.x, y: h.y - 70, tg: t2, sp: 760, dmg, k: 'arrow', r: 0, src: 'hero', h }); } }
  else { G.pr.push({ x: h.x, y: h.y - 60, tg, sp: 560, dmg: dmg * (EN(tg.k).ghost ? 1.5 : 1), k: 'soul', r: 0, src: 'hero', h }); }
  HC = null;
}

/* ---------- 끝: 옛 결과 화면으로 ---------- */
function finish() { sceneLock(1200); const w = G.over === 'win', sec = Math.round((performance.now() - G.startT) / 1000); const sb = starBits(w); G.sb = sb;
  const res = { win: w, chapter: (G.cfg.chapter | 0) || G.ch, wave: Math.min(G.night + 1, NIGHTS.length), waves: NIGHTS.length, dmg: { skill: Math.round(G.dmg.skill || 0), hero: Math.round(G.dmg.hero || 0), building: Math.round(G.dmg.building || 0), player: Math.round(G.dmg.player || 0) },
    hint: null, mode: 'adventure', php: 1, stars: null, bossDmg: 0, kills: G.st.kills, gold: Math.round(G.gold), time: sec, objective: null, tierK: 1, nightmare: false, act: 0, pairs: [], nemBox: 0, sg: { st: G.st, shr: Math.round(G.shr), night: G.night }, st3: { pMin: 1, sMin: +(Math.max(0, G.shr) / G.shrMax).toFixed(3) } }; if (sb != null && w) res.wave = sb === 7 ? res.waves : Math.max(1, res.waves - 1); res.sg.st3 = sb;
  modeRes(res); window.SG_RESULT = { win: w, ch: G.ch, dmg: G.dmg, hd: G.heroes.map(h => [h.role, Math.round(h.dd || 0), h.cell]), leak: G.st.leak, night: G.night, sec, st: G.st, shr: G.shr, shrK: Math.max(0, G.shr) / G.shrMax, dec: G.dec, t: G.t, nh: G.heroes.length, sb, cv3: G.cv3, evt: G.evt, nTot: G.t, shrAll: G.shrAll, shr2: G.shr2, pf: G.pf };
  saveSv(o => { o.plays = (o.plays | 0) + 1; if (w) o.wins = (o.wins | 0) + 1; o.best = o.best || {}; o.best[G.ch] = Math.max(o.best[G.ch] | 0, w ? 99 : G.night); if (G.night >= 4 || w) o.tut = Math.max(o.tut | 0, 9); o.slots = G.slots; o.hn = Math.max(o.hn | 0, G.heroes.length); if (sb != null) { o.st3 = o.st3 || {}; o.st3[G.ch] = (o.st3[G.ch] | 0) | sb; } });
  runLog(w, res, sec);
  try { window.__ui4Snap = ui.snapImg ? ui.snapImg() : ''; } catch (e) {}
  snd(w ? 'win' : 'crash'); log('end', G.over); emit(w ? 'win' : 'lose', { stars: sb, log: G.dec });
  const J = window.JZB, cb = active.onEnd; active.on = false;
  if (window.__sgBot && window.__sgBot.noMeta) { if (ui.hide) ui.hide(); if (window.__sgBot.done) window.__sgBot.done(window.SG_RESULT); return; }
  const go = () => { const gd = document.createElement('div'); gd.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:transparent'; document.body.appendChild(gd); setTimeout(() => gd.remove(), 1400); /* 결과 창 단추가 처용무 자리에 떠서 튕기던 것 막기 */
    try { if (typeof cb === 'function') cb(res); else if (J && J.hide) J.hide(); } catch (e) { console.error(e); if (ui.hide) ui.hide(); } };
  if (!w && ui.loseTip && !BOT()) ui.loseTip(go); else if (w && sb != null && ui.starTip && !BOT()) ui.starTip(sb, go); else go();
}
function topHit(o) { let k = '', v = 0; for (const n in o) if (o[n] > v) { v = o[n]; k = n; } return k; }
/* 판 기록: 옛 전투처럼 kz_runlog(기기 최근 100판)에 한 줄. kzlog.js 가 이 쓰기를 가로채 서버로 보냄. perf 칸은 숫자만(영문숫자 키) */
function runLog(w, res, sec) { if (BOT() && BOT().noMeta) return; const pf = Object.assign({}, G.pf, { idle: Math.round(G.idle), sk: G.st.skill, ult: G.st.ult, rebuild: G.st.fixes, rope: G.st.ropes + G.st.reties, mis: G.mis | 0, tw: G.st.towers, ups: G.st.ups, hn: G.heroes.length, flag: G.st.flag, leak: G.st.leak, ram: G.st.ram, st3: G.sb | 0, gob: G.cv3 ? G.cv3.gobGot : 0, shop: G.cv3 ? G.cv3.shop : 0 });
  const L = { v: 1, at: Date.now(), ch: G.ch, mode: 'sg', nm: false, heroes: G.heroes.map(h => h.id), heroLv: G.cfg.heroLv | 0, gold0: SG.K.gold0, win: w, wave: res.wave, waves: res.waves, time: sec, kills: G.st.kills, goldEnd: Math.round(G.gold), dmg: res.dmg, stars: null, why: w ? 'win' : 'shrine:' + (topHit(G.shrAll) || '-'), skills: G.skl.map(s => [s.id, s.star]), cards: [], nights: [], builds: [] };
  for (let n = 1; n <= G.night + (w ? 0 : 1); n++) L.nights.push({ k: 'n', n, sh: G.pf['shr' + n] != null ? G.pf['shr' + n] : Math.round(G.shr / G.shrMax * 100), s: G.pf['n' + n] || 0 });
  const op = window.__kzPerfRun; try { window.__kzPerfRun = () => pf; const a = JSON.parse(localStorage.getItem('kz_runlog') || '[]'); a.push(L); while (a.length > 100) a.shift(); localStorage.setItem('kz_runlog', JSON.stringify(a)); } catch (e) {} finally { window.__kzPerfRun = op; }
  saveSv(o => { o.lastEnd = { t: Date.now(), ch: G.ch, win: w }; }); }
const active = { on: false, onEnd: null };


/* ---------- CV3 1막 11~30장 규칙: 성문·배·두더지·대나무·빙판·늪·독·지킬 것(집·봉화대·등불)·물 차오름·번지는 불·두 사당·눈보라·되살아남·탑 갈래·밤 사건·별 조건 ---------- */
let LAND = [], EXIT2 = [], PITS = [];
const PASS = [1, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0];
const isGate = i => !!(G && G.gates && G.gates.has(i));
const isPit = i => PITS.some(([c, r]) => idx(c, r) === i);
const SHR2 = () => EXIT2.length ? { x: cx(EXIT2[0][0]) + 6, y: cy(EXIT2[0][1]) + 20 } : SHR;
function shrTgtOf(ei) { return FEAT().shr2 && EXIT2.length && ei < 10 && ENTR[ei] && cx(ENTR[ei][0]) < 220 ? SHR2() : SHR; }
function cv3Init(M) { LAND = (M.land || []).slice(); EXIT2 = (M.exit2 || []).slice(); PITS = (M.pit || []).slice();
  G.gates = new Set(); (M.gate || []).forEach(([c, r]) => { const i = idx(c, r); grid[i] = 1; G.gates.add(i); }); (M.gopen || []).forEach(([c, r]) => { const i = idx(c, r); grid[i] = 6; G.gates.add(i); });
  const put = (L, v) => (L || []).forEach(([c, r]) => grid[idx(c, r)] = v); put(M.bamboo, 7); put(M.ice, 8); put(M.swamp, 9); put(M.poison, 10); put(M.land, 11);
  G.posts = {}; (M.posts || []).forEach(([c, r, k]) => { const i = idx(c, r); grid[i] = 12; const mx = k === 'house' ? 420 : k === 'beacon' ? 480 : 1; G.posts[i] = { k, hp: mx, max: mx, lit: 1 }; });
  G.tide = M.tide || {}; G.under = []; G.gob = null; G.charm = null; G.stormT = 0; G.storm = 0; G.bossTL = 0; G.bossSpT = null;
  G.cv3 = { gate: 0, landLeak: 0, digLeak: 0, bamboo: 0, twLost: 0, spread: 0, risen: 0, house: 0, bossShr: 0, down: 0, lampOut: 0, beacon: 0, bossKillT: null, bossLate: 0, shop: 0, charm: 0, gob: 0, gobGot: 0 };
  G.shr2 = G.shr2Max = FEAT().shr2 ? 60 : 0; { const hk = SG.K.hk && SG.K.hk[G.ch]; if (hk) G.heroes.forEach(h => { h.dmg *= hk; h.k *= hk; }); const tk = SG.K.twk && SG.K.twk[G.ch]; if (tk) G.twK *= tk; const sk = SG.K.skk && SG.K.skk[G.ch]; if (sk) G.skl.forEach(s => { s.k *= sk; s.max *= .8; }); }
  /* 밤 사건 계획: 11장부터, 2번째 낮~(우두머리 밤 앞 낮까지) 보부상·부적·도깨비를 섞어서, 21장부터 하나 더 */
  G.evt = {}; if (G.ch >= SG.EVT.from) { const N = NIGHTS.length, L = ['shop', 'charm', 'gob']; for (let i = L.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [L[i], L[j]] = [L[j], L[i]]; } let d = 1; for (const k of L) { if (d > N - 2) break; G.evt[d++] = k; } if (G.ch >= 21 && N - 2 >= 4) G.evt[4] = R() < .5 ? 'gob' : 'shop'; } }
const gateK = () => G.wallMax * (SG.GATEK || 2);
/* 놓을 수 있는 땅: 빈 땅·무너진 터·독 칸(성벽으로 덮기). 두더지 굴·출구는 안 됨 */
const buildable = (i, v) => (v === 0 || v === 3 || v === 10) && !isPit(i) && !isGate(i);

/* ---------- 칸 특성 ---------- */
function cellV(e) { return e.r >= 0 && e.r < ROWS && e.c >= 0 && e.c < COLS ? grid[idx(e.c, e.r)] : 0; }
function terrSp(e) { const v = cellV(e); return v === 8 ? 1.6 : v === 9 ? .55 : 1; }
function pSpK() { const c = Math.floor(G.p.x / CS), r = Math.floor((G.p.y - GY) / CS); if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return 1; const v = grid[idx(c, r)]; return v === 9 ? .35 : v === 10 ? .6 : 1; }
/* 빛: 그림자 무사는 이 안에서만 보임 */
function litAt(x, y) { if (Math.hypot(x - G.p.x, y - G.p.y) < 170 || Math.hypot(x - SHR.x, y - SHR.y + 40) < 260) return true; for (const i in G.tw) { const P = cellXY(+i); if (Math.abs(P.x - x) < 100 && Math.hypot(P.x - x, P.y - y) < 100) return true; }
  for (const i in G.sk) if (G.sk[i].k === 'sot' && !G.sk[i].down) { const P = stakeXY(+i); if (Math.hypot(P.x - x, P.y - y) < 170) return true; }
  for (const i in G.tw) if (G.tw[i].k === 'fire') { const P = cellXY(+i); if (Math.hypot(P.x - x, P.y - y) < SG.TW.fire.rng + 30) return true; }
  for (const i in G.posts) { const o = G.posts[i]; if ((o.k === 'lamp' || o.k === 'beacon') && o.lit && o.hp > 0) { const P = cellXY(+i); if (Math.hypot(P.x - x, P.y - y) < 210) return true; } } return false; }
/* 탑이 볼 수 없는 적: 땅속·대나무 속·어둠 속 그림자 */
function twHidden(e, d) { if (d.shade && !e.lit) return true; if (cellV(e) === 7 && !d.fly && !d.ghost && Math.hypot(e.x - G.p.x, e.y - G.p.y) > 150) return true; return false; }
function lampOK(x, y) { if (!FEAT().lamp) return true; for (const i in G.posts) { const o = G.posts[i]; if (o.k === 'lamp' && o.lit) { const P = cellXY(+i); if (Math.hypot(P.x - x, P.y - y) < 260) return true; } } return false; }
function beaconK() { if (!FEAT().beacon) return 1; let n = 0; for (const i in G.posts) if (G.posts[i].k === 'beacon' && G.posts[i].hp > 0) n++; return 1 + .08 * n; }
function stormSlow(x, y) { if (!G.storm) return 1; for (const i in G.tw) if (G.tw[i].k === 'fire') { const P = cellXY(+i); if (Math.hypot(P.x - x, P.y - y) < 160) return 1; } return 1.6; }
function plagueSlow(x, y) { let k = 1; for (const p of G.plagueL || []) if (Math.hypot(p[0] - x, p[1] - y) < p[2]) k = 1.5; return k; }

/* ---------- 탑 갈래 ---------- */
const brOpen = T0 => !!(SG.BR[T0.k] && (G.twMax || G.ch) >= SG.BR_CH);
const twMaxLv = T0 => brOpen(T0) ? 4 : 3;
const brOf = T0 => T0.br && SG.BR[T0.k] ? SG.BR[T0.k][T0.br] : null;
function upBr(i, br) { const T0 = G.tw[i]; if (!T0 || T0.lv !== 3 || !brOpen(T0)) return false; const c = upCost(T0); if (G.gold < c) { hint(T('h_noGold'), 2); return false; } snap(); G.gold -= c; T0.lv = 4; T0.br = br; G.st.ups++; emit('towerLv', { id: i, c: i % COLS, r: (i / COLS) | 0, lv: 4, br }); log('br', T0.k + br); snd('ult'); fx({ k: 'pillar', x: cx(i % COLS), y: cy((i / COLS) | 0), t: 0, life: .8 }); burst(cx(i % COLS), cy((i / COLS) | 0) - 40, '#ffe27a', 14); return true; }

/* ---------- 성문 ---------- */
function gateToggle(i) { if (G.phase !== 'day' || !isGate(i)) return false;
  if (grid[i] === 1) { snap(); grid[i] = 6; delete G.tw[i]; if (G.sk[i]) removeStake(i); recalc(); log('gateOpen', i); snd('tie'); return true; }
  if (grid[i] === 6) { if (G.en.some(e => !e.dead && e.c === i % COLS && e.r === ((i / COLS) | 0))) return false; grid[i] = 1; const d = bfs(); if (!pathOK(d)) { grid[i] = 6; hint(T('h_noBlock'), 2); return false; } snap(); G.whp[i] = gateK(); recalc(); log('gateClose', i); snd('place'); return true; } return false; }

/* ---------- 지킬 것(집·봉화대·등불) ---------- */
function postHit(i, v) { const o = G.posts[i]; if (!o || o.hp <= 0) return; o.hp -= v; o.hit = .2; if (o.hp > 0) return; o.hp = 0; o.lit = 0; const P = cellXY(i); burst(P.x, P.y - 30, '#a08a60', 14); fx({ k: 'dust', x: P.x, y: P.y, t: 0 }); snd('crash'); G.shake = .3;
  if (o.k === 'house') { G.cv3.house++; shrHit(G.shrMax * .08, 'house'); hint(T('h_houseDown'), 4, 2); } else if (o.k === 'beacon') { G.cv3.beacon++; shrHit(G.shrMax * .12, 'beacon'); hint(T('h_beaconDown'), 4, 2); } ui.layerDirty = 1; ui.nightDirty = 1; }
function lampOut(i) { const o = G.posts[i]; if (!o || !o.lit) return; o.lit = 0; G.cv3.lampOut++; const P = cellXY(i); burst(P.x, P.y - 40, '#6ee0ff', 8); snd('snap'); if (!G.lampHint) { G.lampHint = 1; hint(T('h_lampOut'), 5, 2); } ui.nightDirty = 1; }
function postJob(i) { const o = G.posts[i]; if (!o) return false; if (o.k === 'lamp') { if (o.lit) return false; sendP({ k: 'lamp', i }, cx(i % COLS), cy((i / COLS) | 0) + 30); return true; }
  if (G.phase !== 'day') { hint(T('h_dayOnly'), 2); return false; } if (o.k === 'house' && o.hp <= 0) return false; if (o.hp >= o.max) return false; const c = o.hp > 0 ? 15 : 30; if (G.gold < c) { hint(T('h_noGold'), 2); return false; } G.gold -= c; sendP({ k: 'post', i }, cx(i % COLS), cy((i / COLS) | 0) + 30); return true; }
function cutJob(i) { if (grid[i] !== 7) return false; sendP({ k: 'cut', i }, cx(i % COLS), cy((i / COLS) | 0) + 24); return true; }
function cutNow(i) { if (grid[i] !== 7) return; grid[i] = 0; G.gold += 6; G.cv3.bamboo++; recalc(); const P = cellXY(i); burst(P.x, P.y - 20, '#7fc060', 10); fx({ k: 'coin', x: P.x, y: P.y - 30, t: 0 }); snd('hit'); log('cut', i); }
/* pJob 의 새 일(대나무 베기·등불·봉화대·집 고치기) */
function pJob3(j) { if (j.k === 'cut') { cutNow(j.i); return true; } if (j.k === 'lamp') { const o = G.posts[j.i]; if (o) { o.lit = 1; o.hp = o.max; ui.nightDirty = 1; snd('fix'); const P = cellXY(j.i); burst(P.x, P.y - 40, '#ffe27a', 10); log('relight'); } return true; }
  if (j.k === 'post') { const o = G.posts[j.i]; if (o) { o.hp = o.max; o.lit = 1; snd('fix'); ui.layerDirty = 1; ui.nightDirty = 1; log('postFix'); } return true; } return false; }

/* ---------- 적: 새 능력 ---------- */
/* 성벽 지름길: 벽 한 칸 너머가 출구에 3칸 넘게 가까우면 그 벽 */
function shortWall(e) { const f0 = FLOW[idx(e.c, e.r)]; if (!(f0 > 0)) return null; let best = null, bg = 3;
  for (const [dx, dy] of D4) { const wc = e.c + dx, wr = e.r + dy, bc = e.c + dx * 2, br = e.r + dy * 2; if (wc < 0 || wr < 1 || wc >= COLS || wr >= ROWS - 1 || grid[idx(wc, wr)] !== 1) continue; if (!passable(bc, br)) continue; const fb = FLOW[idx(bc, br)]; if (fb < 0) continue; const g = f0 - fb - 2; if (g > bg) { bg = g; best = [idx(wc, wr), bc, br]; } } return best; }
/* 땅 위 적의 갈림 결정(갈 칸을 고를 때 한 번): 참이면 이번엔 걷지 않음 */
function enDecide(e, d) {
  if (d.hunt) for (const [dx, dy] of D4) { const c = e.c + dx, r = e.r + dy; if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue; const i = idx(c, r); if (grid[i] === 1 && G.tw[i]) { e.smash = i; return true; } }
  if (d.bomb && e.r >= 1) { const s = shortWall(e); if (s && !G.tw[s[0]]) { const w = s[0]; if (G.tw[w] || G.sk[w]) wallHit(w, 110); else if (G.wallInv <= 0) breakWall(w); fx({ k: 'boom', x: e.x, y: e.y - 20, t: 0 }); G.shake = .3; snd('boom'); e.dead = 2; G.st.kills++; if (!G.bombHint) { G.bombHint = 1; hint(T('h_bomb'), 5, 2); } return true; } }
  if (d.jump && !e.jumped && e.r >= 1) { const s = shortWall(e); if (s) { e.jumped = 1; e.c = s[1]; e.r = s[2]; e.x = cx(e.c); e.y = cy(e.r); fx({ k: 'dust', x: e.x, y: e.y, t: 0 }); if (!G.jumpHint) { G.jumpHint = 1; hint(T('h_jump'), 4, 2); } return true; } }
  if (G.posts && (FEAT().house || FEAT().beacon) && !(e.pchk === idx(e.c, e.r))) { e.pchk = idx(e.c, e.r); if (d.elite || R() < .3) for (const [dx, dy] of D4) { const c = e.c + dx, r = e.r + dy; if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue; const i = idx(c, r), o = G.posts[i]; if (o && o.k !== 'lamp' && o.hp > 0) { e.post = i; if (o.k === 'house' && !G.houseHint) { G.houseHint = 1; hint(T('h_house'), 4, 2); } return true; } } }
  return false; }
/* 지킬 것을 때리는 중 */
function enPost(e, d, dt) { const o = G.posts[e.post]; if (!o || o.hp <= 0) { e.post = null; e.at = null; return false; } e.at = ((e.at || 0) + dt * 1.2) % 1; postHit(e.post, (d.elite ? 40 : 12) * dt); return true; }
/* 우두머리 새 능력 */
function bossAbil(e, d, dt) {
  if (d.blink) { e.blT = (e.blT == null ? d.blink : e.blT) - dt; if (e.blT <= 0) { e.blT = d.blink; const x0 = e.x, y0 = e.y; for (let k = 0; k < 2; k++) { const nx = nextCell(e); if (!nx) break; e.c = nx[0]; e.r = nx[1]; } e.x = cx(e.c); e.y = cy(e.r); e.tgt = null; e.smash = null; fx({ k: 'ring', x: x0, y: y0 - 30, t: 0, life: .5, col: '170,80,255', R: 90 }); fx({ k: 'ring', x: e.x, y: e.y - 30, t: 0, life: .5, col: '170,80,255', R: 90 }); snd('ring'); if (!G.blinkHint) { G.blinkHint = 1; hint(T('h_blink'), 4, 2); } return true; } }
  if (d.hop) { e.hoT = (e.hoT == null ? d.hop : e.hoT) - dt; if (e.hoT <= 0) { e.hoT = d.hop; const tc = e.c, tr = e.r + 2; if (tr < ROWS - 1 && passable(tc, tr) && FLOW[idx(tc, tr)] >= 0 && FLOW[idx(tc, tr)] < FLOW[idx(e.c, e.r)]) { e.r = tr; } else for (let k = 0; k < 2; k++) { const nx = nextCell(e); if (!nx) break; e.c = nx[0]; e.r = nx[1]; } e.x = cx(e.c); e.y = cy(e.r); e.tgt = null; e.smash = null; G.shake = .4; fx({ k: 'dust', x: e.x, y: e.y, t: 0 }); snd('ram'); return true; } }
  if (d.howl) { e.hwT = (e.hwT == null ? d.howl * .6 : e.hwT) - dt; if (e.hwT <= 0) { e.hwT = d.howl; let n = 0; for (const h of G.heroes) if (h.dead <= 0 && h.cell != null && Math.hypot(h.x - e.x, h.y - e.y) < 260) { h.stun = 2.2; n++; } fx({ k: 'ring', x: e.x, y: e.y - 40, t: 0, life: .8, col: '255,200,90', R: 260 }); snd('boss'); if (n && !G.howlHint) { G.howlHint = 1; hint(T('h_howl'), 4, 2); } } }
  return false; }
/* 역신 3단계: 혼(2단계) 체력 20% 아래 → 역병 구름(하늘, 금줄 무시, 역병 술사 부름) */
function bossThree(e) { emit('bossPhase', { phase: 3 }); e.ph3 = 1; e.k = 'boss3'; e.blk = null; e.stun = 1.2; e.sumT = 2; e.atShr = 0; fx({ k: 'ring', x: e.x, y: e.y - 40, t: 0, life: 1.2, col: '120,255,60', R: 380 }); G.shake = .5; snd('boss'); hint(T('h_boss3'), 6, 3); log('boss3'); }
/* 땅속 두더지: 입구에서 굴까지 땅속(안 보이고 안 맞음) → 굴에서 솟음 */
function digSpawn(e) { if (!PITS.length) return false; const P = PITS.slice().sort((a, b) => Math.abs(cx(a[0]) - e.x) - Math.abs(cx(b[0]) - e.x) + (R() - .5) * 120)[0]; e.pit = P; e.hid = 1; G.under.push(e); return true; }
function underTick(dt) { if (!G.under.length) return; for (const u of G.under) { const tx = cx(u.pit[0]), ty = cy(u.pit[1]), dx = tx - u.x, dy = ty - u.y, d0 = Math.hypot(dx, dy), s = u.sp * 1.1 * dt; u.t += dt;
    if (d0 <= s + 2) { u.hid = 0; u.x = tx; u.y = ty; u.c = u.pit[0]; u.r = u.pit[1]; u.tgt = null; u.stun = .9; G.en.push(u); u.out = 1; burst(tx, ty, '#8a6a40', 12); fx({ k: 'dust', x: tx, y: ty, t: 0 }); snd('crash'); if (!G.digHint) { G.digHint = 1; hint(T('h_dig'), 5, 2); } } else { u.x += dx / d0 * s; u.y += dy / d0 * s; } }
  G.under = G.under.filter(u => !u.out); }
/* 한 틀(밤): 치유·보호·역병 기운·그림자 빛·두더지·도깨비·눈보라·우두머리 시간 */
function cv3Night(dt) { underTick(dt); G.plagueL = [];
  for (const e of G.en) { if (e.dead) continue; const d = EN(e.k); if (d.shade) e.lit = litAt(e.x, e.y); if (d.plague) G.plagueL.push([e.x, e.y, d.plague]);
    if (d.aura) for (const o of G.en) if (o !== e && !o.dead && Math.abs(o.x - e.x) < 110 && Math.hypot(o.x - e.x, o.y - e.y) < 110) o.prot = .5;
    if (d.heal) { e.hT = (e.hT == null ? 2 : e.hT) - dt; if (e.hT <= 0) { e.hT = 3; let n = 0; for (const o of G.en) if (!o.dead && o !== e && !EN(o.k).boss && Math.hypot(o.x - e.x, o.y - e.y) < 110) { o.hp = Math.min(o.max, o.hp + o.max * .07); n++; } if (n) fx({ k: 'ring', x: e.x, y: e.y - 20, t: 0, life: .5, col: '120,255,150', R: 110 }); } } }
  if (FEAT().storm) { G.stormT += dt; const ph = (G.stormT - 15) % 35; const on = G.stormT > 15 && ph < 10 ? 1 : 0; if (on && !G.storm && !G.stormHint) { G.stormHint = 1; hint(T('h_storm'), 5, 2); } G.storm = on; }
  if (G.bossTL > 0) { G.bossTL -= dt; if (G.bossTL <= 0) { G.bossTL = 0; G.cv3.bossLate = 1; shrHit(G.shrMax * .25, 'boss'); const b = G.en.find(e => !e.dead && EN(e.k).boss); if (b) b.sp *= 1.4; G.shake = .6; snd('boss'); hint(T('h_late'), 5, 3); } }
  gobTick(dt); }
/* 낮이 시작될 때(새벽 카드 뒤): 밤 사건 열기 */
function cv3Day() { const k = G.evt && G.evt[G.night]; if (!k || k === 'gob') return; if (k === 'shop') shopOpen(); else if (k === 'charm') charmOpen(); }
/* 새벽(밤 끝): 물 차오름·번지는 불·빙판 녹음·성문 체력·사당 2·부적 끝 */
function cv3Dawn() { const nT = G.night; G.storm = 0; G.stormT = 0; G.under = []; G.gob = null; G.bossTL = 0;
  for (const i of G.gates || []) if (grid[i] === 1) G.whp[i] = gateK();
  if (G.charm === 'swift') G.gold += 60; G.charm = null;
  const hereFree = i => !G.tw[i] && !G.sk[i] && !G.heroes.some(h => h.cell === i) && !EXIT.some(([c, r]) => idx(c, r) === i) && !EXIT2.some(([c, r]) => idx(c, r) === i) && !isPit(i);
  if (G.tide && G.tide[nT]) { let n = 0; for (const [c, r] of G.tide[nT]) { const i = idx(c, r), v = grid[i]; if (v === 1 || v === 2 || v === 4 || v === 12 || !hereFree(i)) continue; grid[i] = 4; if (!pathOK(bfs())) { grid[i] = v; continue; } n++; } if (n) { recalc(); hint(T('h_tide'), 5, 1); } }
  if (FEAT().spread) { const wells = Object.keys(G.tw).filter(i => G.tw[i].k === 'well').map(i => cellXY(+i)); const cand = []; for (let i = 0; i < grid.length; i++) { if (grid[i] !== 0 || !hereFree(i)) continue; const c = i % COLS, r = (i / COLS) | 0; if (r < 1 || r >= ROWS - 1) continue; if (!D4.some(([a, b]) => { const q = c + a, s = r + b; return q >= 0 && s >= 0 && q < COLS && s < ROWS && grid[idx(q, s)] === 4; })) continue; const P = cellXY(i); if (wells.some(w => Math.hypot(w.x - P.x, w.y - P.y) < 170)) continue; cand.push(i); }
    let n = 0; for (let k = 0; k < FEAT().spread && cand.length; k++) { const j = (R() * cand.length) | 0, i = cand.splice(j, 1)[0]; grid[i] = 4; if (!pathOK(bfs())) { grid[i] = 0; continue; } n++; G.cv3.spread++; } if (n) { recalc(); if (!G.spreadHint) { G.spreadHint = 1; hint(T('h_spread'), 6, 1); } } }
  { let n = 0; const fires = Object.keys(G.tw).filter(i => G.tw[i].k === 'fire').map(i => cellXY(+i)); if (fires.length) for (let i = 0; i < grid.length; i++) if (grid[i] === 8) { const P = cellXY(i); if (fires.some(f => Math.hypot(f.x - P.x, f.y - P.y) < SG.TW.fire.rng + 40)) { grid[i] = 0; n++; } } if (n) { recalc(); hint(T('h_melt'), 4); } }
  if (G.shr2Max) G.shr2 = Math.min(G.shr2Max, G.shr2 + G.shr2Max * .25); }

/* ---------- 밤 사건: 보물 도깨비 ---------- */
function gobTick(dt) { const k = G.evt && G.evt[G.night]; if (k !== 'gob' && !(G.gob)) return;
  if (!G.gob && !G.gobDone && G.t - G.nightT0 > 8) { G.gobDone = 1; const c = 1 + ((R() * 8) | 0), r = 3 + ((R() * 7) | 0); G.gob = { x: cx(c), y: cy(r), t: 10, ang: 0 }; G.cv3.gob++; if (!BOT()) hint(T('h_gob'), 4, 2); snd('card'); if (BOT() && !DUMB() && R() < .6) G.gobChase = 1; }
  const g = G.gob; if (!g) return; g.t -= dt; const p = G.p, dx = g.x - p.x, dy = g.y - p.y, d0 = Math.hypot(dx, dy) || 1;
  if (G.gobChase) { p.tx = g.x; p.ty = g.y; }
  if (d0 < 36) { const n = 35 + G.night * 5; G.gold += n; G.cv3.gobGot++; for (let q = 0; q < 8; q++) fx({ k: 'coin', x: g.x + rr(-30, 30), y: g.y - rr(10, 50), t: 0 }); burst(g.x, g.y - 30, '#F5B731', 14); snd('win'); hint(T('gob_got', n), 3, 2); G.gob = null; G.gobChase = 0; return; }
  if (g.t <= 0) { burst(g.x, g.y - 30, '#cfc6b0', 12); hint(T('gob_lost'), 2.5); G.gob = null; G.gobChase = 0; return; }
  const run = d0 < 260 ? 1.1 : .6, sp = 175 * run * (g.t < 3 ? .7 : 1); let a = Math.atan2(dy, dx) + Math.sin(G.t * 3) * .7; let nx = g.x + Math.cos(a) * sp * dt, ny = g.y + Math.sin(a) * sp * dt;
  if (nx < 30 || nx > W - 30) { a = Math.PI - a; nx = Math.max(30, Math.min(W - 30, nx)); } if (ny < GY + 30 || ny > GB - 30) ny = Math.max(GY + 30, Math.min(GB - 30, ny)); g.x = nx; g.y = ny; g.ang = a; }
/* ---------- 밤 사건: 보부상·운명의 부적(낮 창) ---------- */
function shopItems() { const L = [{ id: 'oil', f: () => G.twK *= 1.12 }, { id: 'inc', f: () => { G.shr = Math.min(G.shrMax, G.shr + 20); if (G.shr2Max) G.shr2 = Math.min(G.shr2Max, G.shr2 + 12); } }, { id: 'gin', f: () => { G.heroK *= 1.12; G.heroes.forEach(h => { h.max *= 1.2; h.hp = h.max; }); } }];
  if (stakesOn()) L.push({ id: 'rope', f: () => { G.rope += 160; G.ropeCap += 160; } }); const base = 50 + G.night * 12 + (G.ch - 10) * 2; L.forEach((o, i) => o.c = Math.round(base * [1, .8, .9, .6][i])); return L; }
function shopBuy(o) { if (!o || G.gold < o.c) return false; G.gold -= o.c; o.f(); G.cv3.shop++; log('shop', o.id); snd('card'); return true; }
function shopOpen() { const L = shopItems(); if (BOT()) { if (!DUMB()) { const o = L.find(q => q.id === 'oil' && G.gold >= q.c + 60) || null; shopBuy(o); } return; }
  ui.evt && ui.evt('shop', L.map(o => ({ t: T('it_' + o.id), c: o.c, dis: G.gold < o.c, f: () => shopBuy(o) }))); }
const CHARMS = { horde: { pic: 'horde' }, glass: { pic: 'glass' }, swift: { pic: 'swift' }, calm: { pic: 'calm' } };
function charmPick(k) { G.charm = k === 'calm' ? null : k; G.cv3.charm++; log('charm', k); snd('card'); }
function charmOpen() { const ks = ['horde', 'glass', 'swift'].sort(() => R() - .5).slice(0, 2).concat(['calm']); if (BOT()) { charmPick(ks[(R() * ks.length) | 0]); return; }
  ui.evt && ui.evt('charm', ks.map(k => ({ t: T('cm_' + k), pic: SG.EVT.pics[CHARMS[k].pic], f: () => charmPick(k) }))); }

/* ---------- 별 3 조건 ---------- */
function ch3OK(ch) { const q = SG.CH3[ch]; if (!q) return true; const [k, v] = q, C = G.cv3 || {};
  switch (k) { case 'gate': return C.gate <= v; case 'landLeak': return C.landLeak <= v; case 'digLeak': return C.digLeak <= v; case 'bamboo': return C.bamboo >= v; case 'bossT': return C.bossKillT != null && C.bossKillT <= v; case 'twLost': return C.twLost <= v; case 'spread': return C.spread <= v; case 'risen': return C.risen <= v; case 'house': return C.house <= v; case 'bossShr': return C.bossShr <= v;
    case 'leak': return G.st.leak <= v; case 'down': return C.down <= v; case 'cut': return G.st.cut <= v; case 'towers': return Object.keys(G.tw).length <= v; case 'bossTime': return !C.bossLate; case 'lampOut': return C.lampOut <= v; case 'beacon': return C.beacon <= v; } return true; }
function starBits(w) { if (G.ch < 11) return null; const s2 = w && G.shr / G.shrMax >= .8 && (!G.shr2Max || G.shr2 / G.shr2Max >= .8); return (w ? 1 : 0) | (s2 ? 2 : 0) | (w && ch3OK(G.ch) ? 4 : 0); }
function c3Text(ch) { const q = SG.CH3[ch]; return q ? T('c3_' + q[0], q[1]) : ''; }
/* 나올 때: 배·땅속·부적·우두머리 시간·향할 사당 */
function cv3Spawn(e, d, ei, x0) { if (G.charm === 'glass') { e.hp *= .8; e.max = e.hp; } if (G.charm === 'swift') e.sp *= 1.15; e.land = ei >= 10; e.ei = ei; e.tg2 = shrTgtOf(ei);
  if (e.land && !G.landHint) { G.landHint = 1; hint(T('h_land'), 4, 2); }
  if (d.boss && G.bossSpT == null) { G.bossSpT = G.t; emit('bossPhase', { phase: 1 }); if (FEAT().bossT && !BOT()) hint(T('h_bossT', FEAT().bossT), 5, 3); if (FEAT().bossT) G.bossTL = FEAT().bossT; }
  if (d.dig && x0 == null && digSpawn(e)) return true; return false; }
/* 죽을 때: 둥지 → 쥐, 되살아남(결계 안·솟대 곁·기술로 잡으면 안 일어남) */
function cv3Death(e, d) { if (d.nest) for (let n = 0; n < d.nest[1]; n++) { const s = spawn(d.nest[0], 0, e.x + (n - 1) * 18, e.y); s.hp *= .7; s.max = s.hp; }
  if (FEAT().rise && !d.fly && !d.boss && !e.risen && e.k !== 'zrat' && SRC !== 'skill' && !(BAR && e.r >= 0 && BAR[idx(e.c, e.r)])) { let sot = false; for (const i in G.sk) if (G.sk[i].k === 'sot' && !G.sk[i].down) { const P = stakeXY(+i); if (Math.hypot(P.x - e.x, P.y - e.y) < 170) { sot = true; break; } }
    if (!sot) { const k = e.k, x = e.x, y = e.y; G.q.push({ t: 2.6, rise: 1, fn: () => { if (!G || G.phase !== 'night') return; const n = spawn(k, 0, x, y); n.hp = n.max * .5; n.risen = 1; G.cv3.risen++; fx({ k: 'ring', x, y: y - 20, t: 0, life: .6, col: '160,255,200', R: 70 }); if (!G.riseHint) { G.riseHint = 1; hint(T('h_rise'), 6, 2); } } }); } } }
/* 사당 닿음(두 사당·배·두더지 기록) */
function arriveHit(e, d, two) { const v = leakOf(e, d) * (G.charm === 'glass' ? 1.3 : 1); if (d.ghost) ghostMark(e); leakNote(e, d, v, two && G.shr2Max); const vv = v; if (two && G.shr2Max) { G.shr2 -= (G.holdUntil > G.t ? 0 : v); G.shr2HitT = G.t; const S = SHR2(); fx({ k: 'shrHit', x: S.x, y: S.y - 80, t: 0, life: .7 }); if (!G.shr2Hint) { G.shr2Hint = 1; hint(T('h_shr2'), 5, 2); } } else { shrHit(vv, e.k); fx({ k: 'shrHit', x: SHR.x, y: SHR.y - 90, t: 0, life: .7 }); }
  shrCatAdd(e, d, v); if (e.land) G.cv3.landLeak++; if (d.dig) G.cv3.digLeak++; }
/* 혼·하늘 적이 켜진 등불 곁을 지나면 꺼짐 */
function lampNear(e) { for (const i in G.posts) { const o = G.posts[i]; if (o.k !== 'lamp' || !o.lit) continue; const P = cellXY(+i); if (Math.hypot(P.x - e.x, P.y - 40 - e.y) < 40) lampOut(+i); } }
/* 적 이름(새 적은 자기 문구) */
function enName(k) { if (k === 'house' || k === 'beacon') return T('en_' + k); if (k === 'boss') { const B0 = SG.BOSS[G.bossKey]; if (B0 && B0.n) return T(B0.n); return NM(((window.JZD && JZD.EN[G.bossKey]) || {}).n || ''); } const D0 = SG.EN[k]; if (D0 && D0.n) return T(D0.n); const d = window.JZD && (JZD.EN[k === 'boarR' ? 'zboar' : k] || (D0 && D0.spr && JZD.EN[D0.spr])); return NM((d && d.n) || k); }
















/* ---------- FUN2 고침(1~30장 공통, 표지 CV3-f2): 약한 벽 미리 표시·뚫림 경고·바로 다시 쌓기·잔해·맛보기 적·1밤 무리·밤 수 곱·조각 남음 묻기·패배 원인·같은 배치로 다시·체험 장수 역할 섞기 ---------- */
/* 밤 적 수 곱(1~10장): 2밤 x0.7, 3밤 x0.85, 10장 1밤 x0.6 */
function nightK() { if (G.ch > 10) return 1; const last = G.night === NIGHTS.length - 1, pen = G.night === NIGHTS.length - 2; return ([1.1, .95, 1][G.night] || 1) * (G.ch === 10 && G.night === 0 ? .7 : 1) * (G.ch === 3 && !last ? 1.35 : 1) * (last ? .85 : 1); }
/* 체험 장수: 팀에 없는 역할(성벽 위·돕기)부터 */
function trialOrder(cfg) { const have = new Set((cfg.team || []).concat(cfg.companions || [], cfg.owned || []).map(id => SG.roleOf(id))); return SG.TRIAL.slice().sort((a, b) => (have.has(SG.roleOf(a)) ? 1 : 0) - (have.has(SG.roleOf(b)) ? 1 : 0)); }
function fun2Init() { G.brk = new Set(); G.builds = []; G.rub = {}; G.shrCat = {}; G.weak = null; if (!BOT()) G.cur = -1;
  const sv = loadSv(); if (G.ch <= 3 && !(sv.twSafe | 0) && !BOT()) G.q.push({ t: 4, fn: () => { hint(T('h_twSafe'), 7, 1); saveSv(o => o.twSafe = 1); } });
  if (sv.relay === G.ch && sv.lay && sv.lay[G.ch] && !BOT()) { layLoad(sv.lay[G.ch]); saveSv(o => { o.relay = 0; }); G.q.push({ t: .5, fn: () => hint(T('h_relay'), 6, 1) }); } }
/* 지난 판 첫 밤 배치 저장·불러오기 */
function laySave() { if (G.night !== 0 || BOT()) return; const M = SG.MAPS[G.ch], base = new Set((M.walls || []).map(([c, r]) => idx(c, r)).concat((M.gate || []).map(([c, r]) => idx(c, r))));
  const L = { w: [], tw: [], sk: [], rp: [], hc: {} }; for (let i = 0; i < grid.length; i++) if (grid[i] === 1 && !base.has(i)) L.w.push(i); for (const i in G.tw) L.tw.push([+i, G.tw[i].k, G.tw[i].lv]); for (const i in G.sk) L.sk.push([+i, G.sk[i].k]); for (const r of G.ropes) L.rp.push([r.a, r.b]); for (const h of G.heroes) if (h.cell != null) L.hc[h.id] = h.cell;
  saveSv(o => { o.lay = o.lay || {}; o.lay[G.ch] = L; }); }
function layLoad(L) { for (const i of L.w) if (buildable(i, grid[i]) && grid[i] !== 10) { grid[i] = 1; G.whp[i] = G.wallMax; } recalc(); if (!pathOK(FLOW)) { for (const i of L.w) if (grid[i] === 1) grid[i] = 0; recalc(); return; } G.pieces = [];
  for (const [i, k, lv] of L.tw) { if (grid[i] !== 1 || G.tw[i] || !twOpen(k)) continue; let c = SG.TW[k].cost; for (let l = 1; l < Math.min(lv, 3); l++) c += Math.round(SG.TW[k].cost * (.7 + l * .5)); if (G.gold < c) continue; G.gold -= c; G.tw[i] = { k, lv: Math.min(lv, 3), cd: 0, ang: Math.PI / 2 }; }
  if (stakesOn()) { for (const [i, k] of L.sk) { if ((grid[i] === 1 || grid[i] === 2) && !G.tw[i] && !G.sk[i]) { if (k === 'sot' && G.freeSot) { G.freeSot--; G.sk[i] = { k, cd: 0 }; } else if (G.gold >= SG.STK[k].cost) { G.gold -= SG.STK[k].cost; G.sk[i] = { k, cd: 0 }; } } } for (const [a, b] of L.rp) if (G.sk[a] && G.sk[b]) { const l = ropeLen(a, b); if (l <= G.rope) { G.rope -= l; G.ropes.push({ a, b, L: l, hp: 200, max: 200, broken: false, high: G.sk[a].k === 'sot' || G.sk[b].k === 'sot', glow: 0, ph: R() * 6 }); } } }
  recalc(); for (const h of G.heroes) { const i = L.hc[h.id]; if (i != null && heroOK(h, i)) { h.cell = i; heroXY(h); } } ui.layerDirty = 1; }
/* 맛보기: 다음 밤에 처음 나오는 적을 이번 밤 끝에 1마리(체력 60%, 이름표) + 1밤 한가운데 '무리' 한 번(3초 예고) */
function tasteAdd() { G.riskN = 0; G.ghostDmg = 0; if (G.night + 1 === NIGHTS.length - 1 && G.redSeen) delete G.redSeen[.25]; const n = G.night, cur = NIGHTS[n] || [], nx = NIGHTS[n + 1]; let endT = 0; for (const s of G.spawns) endT = Math.max(endT, s.t + s.n * s.gap / Math.max(1, s.b));
  if (nx) { const seen = new Set(); for (let j = 0; j <= n; j++) for (const s of NIGHTS[j]) seen.add(s[1]); let m = 0; for (const s of nx) { if (s[1] === 'boss' || seen.has(s[1]) || m >= 2) continue; seen.add(s[1]); G.spawns.push({ ei: s[0], k: s[1], b: 1, n: 1, gap: 2, t: endT * .8 + m * 3, taste: 1 }); m++; } }
  if (n === 0 && cur.length) { const base = cur[0], k = base[1] === 'boss' ? 'peasant' : base[1], ei = cur[(R() * cur.length) | 0][0], T0 = Math.min(22, endT * .45); G.spawns.push({ ei, k, b: 3, n: G.ch <= 3 ? 5 : 6, gap: .7, t: T0, rush: 1 }); G.q.push({ t: Math.max(1, T0 - 3), fn: () => { if (G.phase === 'night' && !BOT()) { hint(T('h_rush'), 3, 2); if (ui.nightBand) ui.rushBand && ui.rushBand(ei); } } }); } }
/* 약한 벽: 뚫리면 길이 가장 많이 짧아지는 벽(공성·돌진·자폭 적이 다음 밤에 올 때만 낮에 빨간 테두리) */
function weakCalc() { if (G.weakF === FLOW) return G.weak; G.weakF = FLOW; G.weak = []; const nx = NIGHTS[G.night] || []; if (!nx.some(s => { const d = EN(s[1]); return d.siege || d.ram || d.bomb || d.jump || s[1] === 'boss'; })) return G.weak;
  const L0 = pathLenSum(FLOW), L = []; for (let i = 0; i < grid.length; i++) { if (grid[i] !== 1 || isGate(i) || G.tw[i]) continue; const r = (i / COLS) | 0; if (r < 1 || r >= ROWS - 1) continue; grid[i] = 3; const d = bfs(); grid[i] = 1; if (!pathOK(d)) continue; const g = L0 - pathLenSum(d); if (g >= 4 * Math.max(1, ENTR.length / 2)) L.push([g, i]); }
  L.sort((a, b) => b[0] - a[0]); G.weak = L.slice(0, 4).map(q => q[1]); return G.weak; }
/* 벽이 밤에 뚫림: 1.5초 느리게 + 가운데 큰 경고 + 새 지름길 빨간 점선(3초) + 3초 잔해 */
function breachFx(i) { if (G.phase !== 'night') return; G.brk.add(i); G.rub[i] = 3; if (BOT()) return; G.slowT = 1.5; G.breach = { i, t: 3.2, rt: routes() }; G.bigT = { s: T('h_breach'), t: 2.2 }; }
/* 바로 다시 쌓기(처용 안 걸어감): 엽전 10, 2.5초 쌓는 동안 그 칸 적 느려짐. 낮이면 바로 */
function quickFix(i) { if (G.builds.some(b => b.i === i)) return; G.gold -= 10; if (G.phase !== 'night') { G.builds.push({ i, t: 0 }); buildTick(0); return; } G.builds.push({ i, t: 2.5, T: 2.5 }); snd('fix'); burst(cx(i % COLS), cy((i / COLS) | 0), '#fff3c0', 6); }
function buildTick(dt) { if (!G.builds.length) return; for (const b of G.builds) { b.t -= dt; if (b.t > 0) continue; const i = b.i, c = i % COLS, r = (i / COLS) | 0; if (grid[i] !== 3) { b.done = 1; continue; }
    if (G.en.some(e => !e.dead && groundEn(e) && e.c === c && e.r === r)) { b.t = .3; continue; } grid[i] = 1; G.whp[i] = isGate(i) ? gateK() * .8 : G.wallMax * .8; FLOW = bfs(); if (!pathOK(FLOW)) { grid[i] = 3; recalc(); hint(T('h_noPath'), 2); G.gold += 10; b.done = 1; continue; }
    if (G.sk[i]) G.sk[i].down = 0; recalc(); G.st.fixes++; log('fix'); snd('fix'); burst(cx(c), cy(r), '#fff3c0', 8); b.done = 1; } G.builds = G.builds.filter(b => !b.done); }
const rubK = e => { const i = e.r >= 0 ? idx(e.c, e.r) : -1; return (G.rub && G.rub[i] > 0) || (G.builds && G.builds.some(b => b.i === i)) ? .4 : 1; };
function fun2Night(dt) { for (const i in G.rub) { G.rub[i] -= dt; if (G.rub[i] <= 0) delete G.rub[i]; } buildTick(dt); if (G.breach) { G.breach.t -= dt; if (G.breach.t <= 0) G.breach = null; } if (G.bigT) { G.bigT.t -= dt; if (G.bigT.t <= 0) G.bigT = null; }
  const p = G.shr / G.shrMax; for (const th of [.5, .25]) if (p < th && !(G.redSeen || {})[th]) { (G.redSeen = G.redSeen || {})[th] = 1; G.redT = 1.4; emit('shrineLow', { pct: th }); if (th === .5 || (th === .25 && G.night === NIGHTS.length - 1)) holdOn(); else if (!BOT()) { hint(T('h_shrLow', Math.round(th * 100)), 3, 3); G.slowT = Math.max(G.slowT || 0, .5); G.bigT = { s: T('h_shrLow', Math.round(th * 100)), t: 1.8 }; } } if (G.redT > 0) G.redT -= dt; }
/* 사당 피해 원인 모으기(패배 조언용) */
function shrCatAdd(e, d, v) { if ((d.ghost || d.fly) && e.ei != null && e.ei < 10) (G.airIn = G.airIn || {})[e.ei] = (G.airIn[e.ei] || 0) + v; const k = d.boss ? 'boss' : e.viaBreak ? 'breach' : d.ghost ? 'ghost' : d.fly ? 'fly' : d.dig ? 'dig' : d.climb ? 'climb' : 'lane' + (e.ei != null ? e.ei : 0); G.shrCat[k] = (G.shrCat[k] || 0) + v; }
/* 남은 조각이 있는데 밤 맞이: 묻기 */
function leftAsk() { const n = G.pieces.length; G.twSel = null; G.ghost = null; setTimeout(() => { if (!G || G.phase !== 'day') return; openOv('<h2>' + T('night') + '</h2><p style="font-size:16px">' + T('leftQ', n) + '</p><p style="font-size:13px;color:#cfe8ff">' + T('leftKeep') + '</p><div style="display:flex;gap:8px;justify-content:center;margin-top:10px"><div class="sgB" id="sgLeftGo" style="min-width:140px">' + T('goAnyway') + '</div><div class="sgB s" id="sgLeftNo">' + T('placeFirst') + '</div></div>');
  const y = $('sgLeftGo'), no = $('sgLeftNo'); if (y) y.onclick = () => { closeOv(); G.keepP = G.pieces.slice(0, 2); G.pieces = []; G.cur = -1; startNight(); if (ui.upd) ui.upd(); }; if (no) no.onclick = () => { closeOv(); G.cur = 0; if (ui.upd) ui.upd(); }; }, 0); }
/* 조각 고른 채로 성벽을 누르면 조각 미리보기를 접고 그 성벽 메뉴로 */
function pieceTapCancel(p) { return; /* FUN3: 조각을 든 동안엔 성벽 메뉴를 안 엶(취소는 '취소' 단추·조각 칸) */ if (G.phase !== 'day' || G.cur < 0) return; const ci = cellAt(p.x, p.y + 10); if (ci == null || grid[ci] !== 1) return; if (G.ghost) { const cells = rot(SHAPES[G.pieces[G.cur]], G.rotN); if (cells.some(([x, y]) => idx(G.ghost.c + x, G.ghost.r + y) === ci)) return; } G.cur = -1; G.ghost = null; closeCtx(); ui.upd(); }
/* 탑 카드 고르면 추천 자리 셋(사거리 원) */
function twRecCells(k) { if (G.twRecK === k + ':' + G.st.towers + ':' + G.st.pieces) return G.twRec; G.twRecK = k + ':' + G.st.towers + ':' + G.st.pieces; const vis = pathVis(), L = []; for (let i = 0; i < grid.length; i++) if (twFree(i)) L.push([twScore(i, k, vis), i]); L.sort((a, b) => b[0] - a[0]); G.twRec = L.slice(0, 3).map(q => q[1]); return G.twRec; }
/* 그리기: 약한 벽·뚫린 길·쌓는 중·잔해·맛보기 이름표·사당 띠·빨간 테두리·탑 추천 */
function fun2Draw(day) { fun7Draw(day); bossWarnDraw(); ghostDraw(day); riskShow(); domeDraw(); leakDraw(); if (SGACT.hasRules) rulesCall('draw', day); if (day) ropeHint();
  if (day) { const wk = weakCalc(); if (wk.length) { const a = .55 + .35 * Math.sin(G.t * 5); ctx.strokeStyle = 'rgba(224,72,47,' + a + ')'; ctx.lineWidth = 4; ctx.setLineDash([7, 5]); for (const i of wk) { const x = (i % COLS) * CS, y = GY + ((i / COLS) | 0) * CS; ctx.strokeRect(x + 3, y + 3, CS - 6, CS - 6); } ctx.setLineDash([]); for (const i of wk) txt('!', (i % COLS) * CS + CS - 10, GY + ((i / COLS) | 0) * CS + 18, '#ff6a50', 20); if (!G.weakHint && !BOT()) { G.weakHint = 1; hint(T('h_weak'), 6, 1); } } }
  if (day && G.twSel) for (const i of twRecCells(G.twSel)) { const P = cellXY(i), rg = SG.TW[G.twSel].rng || 60; ctx.fillStyle = 'rgba(124,255,154,.10)'; ctx.strokeStyle = 'rgba(124,255,154,.9)'; ctx.lineWidth = 4; ctx.setLineDash([10, 6]); ctx.beginPath(); ctx.arc(P.x, P.y, rg, 0, 7); ctx.fill(); ctx.stroke(); ctx.setLineDash([]); txt(T('rec'), P.x, P.y - 22, '#7CFF9A', 15); }
  if (G.breach) { ctx.strokeStyle = 'rgba(255,60,40,' + Math.min(1, G.breach.t) + ')'; ctx.lineWidth = 6; ctx.setLineDash([14, 8]); ctx.lineDashOffset = -G.t * 60; for (const pts of G.breach.rt) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } ctx.setLineDash([]); }
  for (const i in G.rub) { const x = (+i % COLS) * CS, y = GY + ((+i / COLS) | 0) * CS; ctx.fillStyle = 'rgba(120,90,60,.45)'; ctx.fillRect(x + 4, y + 10, CS - 8, CS - 14); }
  for (const b of G.builds || []) { const P = cellXY(b.i), q = b.T ? 1 - b.t / b.T : 1; ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(P.x, P.y, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * q); ctx.stroke(); ctx.fillStyle = 'rgba(200,180,140,.5)'; ctx.fillRect(P.x - 26, P.y + 26 - 40 * q, 52, 40 * q); }
  for (const e of G.en) if (e.taste && !e.dead) { const d = EN(e.k), w = d.ghost ? 'wk_ghost' : d.fly ? 'wk_fly' : d.ram ? 'wk_ram' : d.siege ? 'wk_siege' : d.axe ? 'wk_axe' : d.shoot ? 'wk_shoot' : d.summon ? 'wk_summon' : d.bomb ? 'wk_bomb' : d.jump ? 'wk_jump' : d.dig ? 'wk_dig' : d.shade ? 'wk_shade' : d.climb ? 'wk_climb' : 'wk_new'; txt(enName(e.k), e.x, e.y - 112, '#ffe27a', 15); txt(T(w), e.x, e.y - 94, '#fff', 13); }
  if (G.bigT) { const a = Math.min(1, G.bigT.t * 2); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(80,10,6,.7)'; ctx.fillRect(40, GY + 250, W - 80, 70); txt(G.bigT.s, W / 2, GY + 295, '#ffd2c0', 26); ctx.globalAlpha = 1; } }
/* 사당 체력 큰 띠(숫자) + 50·25% 아래로 떨어질 때 화면 테두리 빨강 */
function shrBar() { const sw = 230, sh = 20, x = SHR.x - sw / 2, y = SHR.y - 176, p = Math.max(0, G.shr) / G.shrMax; ctx.fillStyle = '#3A2418'; ctx.fillRect(x - 3, y - 3, sw + 6, sh + 6); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x, y, sw, sh); ctx.fillStyle = p < .25 ? '#E0482F' : p < .5 ? '#F5B731' : '#3FB89A'; ctx.fillRect(x, y, sw * p, sh); txt(T('shrine') + ' ' + Math.round(p * 100) + '%', SHR.x, y + 17, '#fff', 16);
  const red = (G.redT > 0 ? G.redT / 1.4 : 0) + (p < .25 && G.phase === 'night' ? .35 + .25 * Math.sin(G.t * 6) : 0); redSet(red); }
function redSet(v) { let d = ui.redEl; if (!d) { if (!ui.root) return; d = ui.redEl = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:4;box-shadow:inset 0 0 0 10px rgb(224,40,30),inset 0 0 40px rgba(224,40,30,.8);opacity:0;will-change:opacity'; ui.root.appendChild(d); } const o = Math.round(Math.min(.9, Math.max(0, v)) * 20) / 20; if (d._o !== o) { d._o = o; d.style.opacity = o; } }
/* ---------- 사건 알림 훅(FEEL2 용): SGB.on(name, fn), SGB._emit. 오류는 삼킴, ?nofeel=1 이면 안 보냄 ---------- */
const EVL = {}; let TSC = 1; const NOFEEL = /[?&]nofeel=1/.test(location.search || '');
function emit(n, d) { if (NOFEEL) return; const L = EVL[n]; if (!L || !L.length) return; for (const f of L) { try { f(d); } catch (e) {} } }
function barEmit() { if (!EVL.barrierClosed || !BAR || !G) return; const cells = [], ins = []; for (let i = 0; i < BAR.length; i++) if (BAR[i]) cells.push([i % COLS, (i / COLS) | 0]); for (const e of G.en) if (!e.dead && e.r >= 0 && BAR[idx(e.c, e.r)]) ins.push(e); emit('barrierClosed', { cells, enemiesInside: ins }); }
function sgState() { if (!G) return null; const left = G.phase === 'night' ? G.spawns.reduce((a, s) => a + s.n, 0) + G.en.filter(e => !e.dead).length : 0; return { plen: FLOW ? Math.round(pathLenSum(FLOW) / Math.max(1, ENTR.length)) : 0, plenSum: FLOW ? pathLenSum(FLOW) : 0, phase: G.phase, night: G.night + (G.phase === 'night' ? 1 : 0), nights: NIGHTS.length, prog: G.phase === 'night' && G.nTot ? 1 - left / G.nTot : 0, shr: G.shr, shrMax: G.shrMax, ch: G.ch, t: G.t }; }





/* ---------- CV3-f3 FUN3: 우두머리 결전(앞 무리 → 18초 뒤 우두머리, 5초 전 예고+길 표시)·사당 피해 초당 상한·조각 단추·모두 다시 쌓기 ---------- */
function bossT0() { const n = G.night; if (!BOT()) G.q.push({ t: 13, fn: () => { if (!G || G.phase !== 'night') return; const s = G.spawns.find(q => q.k === 'boss'); if (!s) return; const R0 = routes(); G.bossWarn = { t: 5, rt: R0[s.ei] ? [R0[s.ei]] : R0, ei: s.ei }; hint(T('h_bossWarn', entrName(s.ei)), 5, 3); snd('boss'); } }); return 18; }
function shrCap(v) { const now = G.t | 0; if (G.shrSecT !== now) { G.shrSecT = now; G.shrSecD = 0; } const cap = G.shrMax * .04, room = Math.max(0, cap - G.shrSecD); const u = Math.min(v, room); G.shrSecD += u; return u; }
function pieceBtns() { ctxBtns([[T('place'), confirmPlace], [T('rotate'), rotPiece], [T('cancel'), () => { G.cur = -1; G.ghost = null; closeCtx(); ui.upd(); }]]); }
function fixAll() { const L = []; for (let i = 0; i < grid.length; i++) if (grid[i] === 3 && fixOK(i) && !G.builds.some(b => b.i === i)) L.push(i); let n = 0; for (const i of L) { if (G.gold < 10) break; quickFix(i); n++; } if (n) hint(T('h_fixAll', n), 2); ui.hudK3 = ''; }
function bossWarnDraw() { const b = G.bossWarn; if (!b) return; b.t -= 1 / 60; if (b.t <= 0) { G.bossWarn = null; return; } const a = .5 + .5 * Math.sin(G.t * 10); ctx.strokeStyle = 'rgba(200,60,255,' + (.5 + .4 * a) + ')'; ctx.lineWidth = 7; ctx.setLineDash([16, 10]); ctx.lineDashOffset = -G.t * 80; for (const pts of b.rt) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } ctx.setLineDash([]); txt(T('bossCome'), W / 2, GY + 180, '#e8b0ff', 30); }

/* CV3-f3b 새벽 엽전: 4장부터 밤마다 늘어나는 몫을 줄여(15→8) 후반에 엽전이 남아돌지 않게 */
function dawnInc() { return 55 + G.night * (G.ch >= 4 ? 8 : 15); }

/* ---------- CV3-f4 FUN3 결과: 원귀 사당 피해 x0.5·50% 처음 아래 3초 버티기·원귀 넘은 길 표시·낮 '원귀 길 막힘 n/m'·같은 탑 둘째부터 값 +15%·대가 있는 새벽 카드 ---------- */
const twCost = k => { const n = Object.values(G.tw || {}).filter(t => t.k === k).length; return Math.round(SG.TW[k].cost * (1 + .15 * n) * (G && G.halfTw > 0 ? .5 : 1)); };
function holdOn() { G.holdUntil = G.t + 4; G.holdT0 = G.t; if (BOT()) return; for (const e of G.en) if (!e.dead && !EN(e.k).boss && Math.hypot(e.x - SHR.x, e.y - SHR.y + 40) < 240) pushBack(e, 2); fx({ k: 'ring', x: SHR.x, y: SHR.y - 50, t: 0, life: 1, col: '255,226,122', R: 260 }); if (!(window.SGF && !SGF.off)) { G.bigT = { s: T('h_hold'), t: 2.6 }; G.slowT = Math.max(G.slowT || 0, .6); snd('ring'); } emit('shrineHold', {}); }
function ghostMark(e) { if (BOT()) return; const why = ghostWhy(e); if (why) { G.ghostWhy = { s: T(why), t: 4 }; hint(T(why), 4, 2); } if (window.SGF && !SGF.off) return; G.ghostX = { x0: e.ei != null && ENTR[e.ei] ? cx(ENTR[e.ei][0]) : e.x, t: 3.5 }; }
function ghostDraw(day) { const g = G.ghostX; if (g) { g.t -= 1 / 60; if (g.t <= 0) G.ghostX = null; else { const a = Math.min(1, g.t); ctx.strokeStyle = 'rgba(255,40,30,' + a + ')'; ctx.lineWidth = 6; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(g.x0, GY); ctx.lineTo(SHR.x, SHR.y - 60); ctx.stroke(); ctx.setLineDash([]); const mx = (g.x0 + SHR.x) / 2, my = (GY + SHR.y - 60) / 2; txt('✕', mx, my + 12, 'rgba(255,60,40,' + a + ')', 40); txt(T('h_ghostHere'), mx, my - 22, 'rgba(255,220,210,' + a + ')', 17); } }
  if (!day) return; const nx = NIGHTS[G.night] || [], lanes = [...new Set(nx.filter(s => s[0] < 10 && EN(s[1]).ghost).map(s => s[0]))]; if (!lanes.length || !stakesOn()) return; let cut = 0;
  for (const ei of lanes) { const S0 = shrTgtOf(ei), A = { x: cx(ENTR[ei][0]), y: GY - 10 }, B = { x: S0.x, y: S0.y - 60 }; if (G.ropes.some(r => !r.broken && segX(A, B, stakeXY(r.a), stakeXY(r.b)))) cut++; }
  const ok2 = cut >= lanes.length; txt('👻 ' + cut + '/' + lanes.length, W - 46, GY + 20, ok2 ? '#7CFF9A' : 'rgba(255,' + (140 + 80 * Math.sin(G.t * 6)) + ',120,1)', 16); }
function bonusList() { const L = bonusList0(); if (G.night >= 1) L.push({ id: 'risk', n: T('b_risk'), f: () => { G.gold += 100; G.riskN = 1.25; G.riskShow = 1; } }); return L; }




/* CV3-f4 장승 산 직후 4초 '되돌리기'(FUN3 오구매 5번) */
function jangUndo(i) { return undoBtn(T('undoJang', SG.STK.jang.cost), () => { if (G.sk[i]) { removeStake(i); G.gold += SG.STK.jang.cost; calcBarrier(); } }); let b = document.getElementById('sgUndo'); if (!b) { b = document.createElement('button'); b.id = 'sgUndo'; b.className = 'sgB'; b.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:120px;z-index:60;min-height:44px;padding:0 18px;font-size:16px;background:#3a2a1a;color:#ffe6a0;border:2px solid #ffcf6a;border-radius:12px'; (ui.cv.parentNode || document.body).appendChild(b); }
  const cost = SG.STK.jang.cost; b.textContent = T('undoJang', cost); b.style.display = ''; clearTimeout(b._t); b._t = setTimeout(() => b.style.display = 'none', 4000);
  b.onclick = ev => { ev.stopPropagation(); b.style.display = 'none'; if (G.sk[i] && G.phase === 'day') { removeStake(i); G.gold += cost; calcBarrier(); ui.upd && ui.upd(); } }; }
/* CV3-f5 FUN4 중간: 탑도 지은 직후 4초 되돌리기(전액)·고른 탑 카드 테두리 진하게·대가 카드 밤 시작 때 크게 알림 */
function undoBtn(label, fn) { if (BOT()) return; let b = document.getElementById('sgUndo'); if (!b) { b = document.createElement('button'); b.id = 'sgUndo'; b.className = 'sgB'; b.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:120px;z-index:60;min-height:44px;padding:0 18px;font-size:16px;background:#3a2a1a;color:#ffe6a0;border:2px solid #ffcf6a;border-radius:12px'; (ui.cv.parentNode || document.body).appendChild(b); }
  b.textContent = label; b.style.display = ''; clearTimeout(b._t); b._t = setTimeout(() => b.style.display = 'none', 4000); b.onclick = ev => { ev.stopPropagation(); b.style.display = 'none'; if (G && G.phase === 'day') { fn(); ui.layerDirty = 1; ui.nightDirty = 1; ui.upd && ui.upd(); } }; }
function twUndo(i) { const t = G.tw[i]; if (!t) return; const n = Object.values(G.tw).filter(q => q.k === t.k).length, half = G.lastHalf === i, paid = Math.round(SG.TW[t.k].cost * (1 + .15 * (n - 1)) * (half ? .5 : 1)); undoBtn(T('undoTw', twName(t.k), paid), () => { if (G.tw[i] === t && t.lv <= 1) { delete G.tw[i]; G.gold += paid; if (half) { G.halfTw = (G.halfTw || 0) + 1; G.lastHalf = -1; } } }); }
try { const st5 = document.createElement('style'); st5.textContent = '.sgTw.sel{border-color:#7CFF9A!important;border-width:4px!important;box-shadow:0 0 0 3px #7CFF9A,0 0 18px rgba(124,255,154,.95)!important;transform:translateY(-6px)}'; document.head.appendChild(st5); } catch (e) {}
function riskShow() { if (G.riskShow && G.phase === 'night' && !BOT()) { G.riskShow = 0; G.bigT = { s: T('h_risk'), t: 2.4 }; } }



/* CV3-o FUN4: 결계 금빛 반구(눈에 보이게)·원귀 한 밤 사당 피해 상한 30%·금줄 추천 자리 반짝·7장부터 1밤 전 낮 '금줄 치세요' 크게 */
function domeDraw() { if (!(G.holdUntil > G.t)) return; const left = G.holdUntil - G.t, a = Math.min(1, left) * (.85 + .15 * Math.sin(G.t * 10)), R = 170 + 12 * Math.sin(G.t * 6);
  ctx.save(); const gr = ctx.createRadialGradient(SHR.x, SHR.y - 40, R * .3, SHR.x, SHR.y - 40, R); gr.addColorStop(0, 'rgba(255,226,122,0)'); gr.addColorStop(0, 'rgba(255,226,122,' + (.12 * a) + ')'); gr.addColorStop(.75, 'rgba(255,214,90,' + (.38 * a) + ')'); gr.addColorStop(1, 'rgba(255,244,180,' + (.85 * a) + ')'); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(SHR.x, SHR.y - 40, R, R * .85, 0, Math.PI, 0); ctx.ellipse(SHR.x, SHR.y - 40, R, R * .3, 0, 0, Math.PI); ctx.fill();
  ctx.globalCompositeOperation = 'source-over'; ctx.shadowColor = 'rgba(255,220,90,1)'; ctx.shadowBlur = 24; ctx.strokeStyle = 'rgba(255,236,150,' + a + ')'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(SHR.x, SHR.y - 40, R, R * .85, 0, Math.PI, 0); ctx.stroke(); ctx.restore();
  if (!BOT() && (G.t - (G.domePush || 0)) > .5) { G.domePush = G.t; for (const e of G.en) if (!e.dead && Math.hypot(e.x - SHR.x, e.y - SHR.y + 40) < R) pushBack(e, EN(e.k).boss ? .6 : 1.2); } }
function ghostCap(v) { const cap = G.shrMax * .3, u = G.ghostDmg || 0; const v2 = Math.max(0, Math.min(v, cap - u)); G.ghostDmg = u + v2; return v2; }
/* CV3-k FUN8 j: 금줄 추천 자리 누름 — 동그라미는 그 칸 메뉴(칸 판정이 어긋나도), 점선·글자(길 위)는 말뚝 없는 끝 칸 메뉴 + 안내. 끄기 SG.ROPESUGTAP=0 */
{ const X = window.SGTX; if (X) { if (!X.h_ropeSugTap) X.h_ropeSugTap = ['금줄 양 끝 동그라미에 장승·솟대를 세우고, 하나를 눌러 다른 쪽으로 끌어 이어요', 'Put a post on both glowing circles, then drag from one to the other to tie the rope', '在两个发光圆圈上立柱，再从一个拖到另一个系上金绳', '在兩個發光圓圈上立柱，再從一個拖到另一個繫上金繩', '光る円の両方に柱を立て、片方からもう片方へドラッグして金縄を張ろう', 'Dựng cột ở cả hai vòng sáng rồi kéo từ cột này sang cột kia để giăng dây', 'Placez un poteau sur les deux cercles, puis glissez de l\'un à l\'autre pour tendre la corde', 'Pon un poste en ambos círculos y arrastra de uno a otro para atar la cuerda', 'Coloque um poste nos dois círculos e arraste de um ao outro para amarrar a corda', 'Pasang tiang di kedua lingkaran, lalu seret dari satu ke yang lain untuk mengikat tali', 'ตั้งเสาที่วงกลมทั้งสอง แล้วลากจากอันหนึ่งไปอีกอันเพื่อผูกเชือก', 'ضع عمودًا على الدائرتين ثم اسحب من واحدة إلى الأخرى لربط الحبل']; if (!X.h_ropeSugDrag) X.h_ropeSugDrag = ['말뚝 하나를 눌러 다른 말뚝으로 끌면 금줄이 이어져요', 'Drag from one post to the other to tie the rope', '从一根柱子拖到另一根即可系上金绳', '從一根柱子拖到另一根即可繫上金繩', '柱から柱へドラッグすると金縄が張れます', 'Kéo từ cột này sang cột kia để giăng dây', 'Glissez d\'un poteau à l\'autre pour tendre la corde', 'Arrastra de un poste al otro para atar la cuerda', 'Arraste de um poste ao outro para amarrar a corda', 'Seret dari satu tiang ke tiang lain untuk mengikat tali', 'ลากจากเสาหนึ่งไปอีกเสาเพื่อผูกเชือก', 'اسحب من عمود إلى آخر لربط الحبل']; } }
function nKof() { return (G && !G.md && (!G.cfg || !G.cfg.mode || G.cfg.mode === 'adventure') && SG.NSTORY && SG.NSTORY[G.ch]) || SG.K.n[G.ch] || 1; }
function ropeSugTap(p) { try { if (G.phase !== 'day' || !G.ropeSug || !G.ropeSug.L || !G.ropeSug.L.length || BOT()) return false;
  const ci = cellAt(p.x, p.y + 10); const onWall = ci != null && (grid[ci] === 1 || grid[ci] === 2 || G.tw[ci] || G.sk[ci]);
  for (const [i, j] of G.ropeSug.L) { for (const k of [i, j]) { const P = stakeXY(k); if (Math.hypot(P.x - p.x, P.y - p.y) < 34) { openWall(k); return true; } /* CV3-o: 가운데도 바로(처용이 서 있어도) */ } }
  if (onWall) return false;
  for (const [i, j] of G.ropeSug.L) { const P = stakeXY(i), Q = stakeXY(j), dx = Q.x - P.x, dy = Q.y - P.y, L2 = dx * dx + dy * dy || 1; let u = ((p.x - P.x) * dx + (p.y - P.y) * dy) / L2; u = Math.max(0, Math.min(1, u)); const d = Math.hypot(P.x + u * dx - p.x, P.y + u * dy - p.y); if (d > 34) continue;
    const need = [i, j].filter(k => !(G.sk[k] && !G.sk[k].down)); if (need.length) { const k = need.sort((x, y) => Math.hypot(stakeXY(x).x - p.x, stakeXY(x).y - p.y) - Math.hypot(stakeXY(y).x - p.x, stakeXY(y).y - p.y))[0]; openWall(k); hint(T('h_ropeSugTap'), 3.5); return true; }
    hint(T('h_ropeSugDrag'), 3.5); return true; }
  return false; } catch (e) { return false; } }
/* CV3-n FUN8 m: 탑 그림은 칸보다 위로 솟아 지붕을 누르면 윗칸(길)으로 판정돼 처용이 걸어갔음 → 낮엔 탑 그림 안 누름 = 그 탑 메뉴. 끄기 SG.TWTAP=0 */
function twRoofTap(p) { try { if (G.phase !== 'day' || BOT()) return false; const ci = cellAt(p.x, p.y + 10); const heroOn = ci != null && G.heroes.some(h => h.cell === ci); /* CV3-o: 장수가 선 칸이면 탑 지붕 우선 */ if (ci != null && !heroOn && (grid[ci] === 1 || grid[ci] === 2 || G.tw[ci] || G.sk[ci] || grid[ci] === 3 || grid[ci] === 12)) return false; if (ci != null && G.tw[ci]) return false;
  let b = null, bd = 1e9; for (const k in G.tw) { const i = +k, P = cellXY(i), dx = Math.abs(P.x - p.x), dy = P.y - p.y; if (dx < 36 && dy > -30 && dy < 95) { const d = dx + Math.abs(dy - 30); if (d < bd) { bd = d; b = i; } } }
  if (b == null) return false; openWall(b); return true; } catch (e) { return false; } }
/* CV3-n: 낮에 엽전이 남는데 탑 놓을 빈 칸이 없고 강화할 탑이 있으면 엽전 옆 ⬆ 깜빡(창 없이). 끄기 SG.UPHINT=0 */
{ const st = document.createElement('style'); st.textContent = '#sgHud .sgP.cvUp::after{content:" \\2B06";color:#7CFC9A;font-weight:800;animation:cvUpB .8s ease-in-out infinite alternate}@keyframes cvUpB{from{opacity:.25}to{opacity:1}}'; (document.head || document.documentElement).appendChild(st);
  setInterval(() => { try { const hud = document.getElementById('sgHud'); if (!hud) return; const gEl = hud.querySelectorAll('.sgP')[1]; if (!gEl) return; let on = false;
    if (SG.UPHINT !== 0 && G && G.phase === 'day' && !BOT()) { let minUp = 1e9; for (const k in G.tw) { const T0 = G.tw[k]; if (T0 && T0.lv < 3 && !(T0.plan && T0.plan.over)) minUp = Math.min(minUp, upCost(T0)); }
      if (G.gold >= minUp) { const rec = G.rec || []; let free = 0; for (let i = 0; i < grid.length; i++) if (grid[i] === 1 && !G.tw[i] && !G.sk[i] && !isGate(i) && !rec.includes(i) && !G.heroes.some(h => h.cell === i)) { free++; break; } let minTw = 1e9; for (const k of SG.TWO) if (twOpen(k)) minTw = Math.min(minTw, SG.TW[k].cost); on = !free || G.gold < minTw; } } /* CV3-o: 엽전 ≥ 가장 싼 강화 && (새 탑 칸 없음 || 새 탑 엽전 없음), 장수 추천 칸은 빈 칸 아님 */
    gEl.classList.toggle('cvUp', on); } catch (e) {} }, 500); }
function ropeHint() { if (BOT() || !stakesOn()) return; const nx = NIGHTS[G.night] || [], lanes = [...new Set(nx.filter(s => s[0] < 10 && EN(s[1]).ghost).map(s => s[0]))]; if (!lanes.length) return;
  if (G.night === 0 && G.ch >= 7 && G.ch <= 10 && !G.ropeTip) { G.ropeTip = 1; G.ropeTipT = 4; G.bigT = { s: T('h_ropeTip'), t: 4 }; } if (G.ropeTipT > 0) { G.ropeTipT -= 1 / 60; const allCut = lanes.every(ei => { const S0 = shrTgtOf(ei), A = { x: cx(ENTR[ei][0]), y: GY - 10 }, B = { x: S0.x, y: S0.y - 60 }; return G.ropes.some(r => !r.broken && segX(A, B, stakeXY(r.a), stakeXY(r.b))); }); if ((G.ropeTipT <= 0 || allCut) && G.bigT && G.bigT.s === T('h_ropeTip')) { G.bigT = null; G.ropeTipT = 0; } }
  if (!G.ropeSug || G.ropeSug.k !== G.night + ':' + G.ropes.length + ':' + Object.keys(G.sk).length + ':' + Object.keys(G.tw).length) { const sug = []; const free = i => !(G.rec || []).includes(i) && ((G.sk[i] && !G.sk[i].down) || (!isGate(i) && !G.tw[i] && !G.sk[i] && grid[i] !== 3 && (grid[i] === 1 || grid[i] === 2) && !G.heroes.some(h => h.cell === i)));
    for (const ei of lanes) { const S0 = shrTgtOf(ei), A = { x: cx(ENTR[ei][0]), y: GY - 10 }, B = { x: S0.x, y: S0.y - 60 }; if (G.ropes.some(r => !r.broken && segX(A, B, stakeXY(r.a), stakeXY(r.b)))) continue; let best = null;
      const W2 = []; for (let i = 0; i < grid.length; i++) if (free(i)) { const P = stakeXY(i); const t = ((P.x - A.x) * (B.x - A.x) + (P.y - A.y) * (B.y - A.y)) / ((B.x - A.x) ** 2 + (B.y - A.y) ** 2); if (t > .05 && t < .95) W2.push(i); }
      for (const i of W2) for (const j of W2) { if (j <= i) continue; const L = ropeLen(i, j); if (L > Math.min(280, G.rope) || L < 40 || !segX(A, B, stakeXY(i), stakeXY(j))) continue; if (!best || L < best[2]) best = [i, j, L]; }
      if (best) sug.push(best); }
    G.ropeSug = { k: G.night + ':' + G.ropes.length + ':' + Object.keys(G.sk).length, L: sug }; }
  const bl = .5 + .5 * Math.sin(G.t * 7); for (const [i, j] of G.ropeSug.L) { const P = stakeXY(i), Q = stakeXY(j); ctx.strokeStyle = 'rgba(255,230,120,' + (.35 + .5 * bl) + ')'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(Q.x, Q.y); ctx.stroke(); ctx.setLineDash([]); for (const R0 of [P, Q]) { ctx.strokeStyle = 'rgba(255,240,150,' + (.5 + .5 * bl) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(R0.x, R0.y, 20 + 6 * bl, 0, 7); ctx.stroke(); } txt(T('h_ropeHere'), (P.x + Q.x) / 2, (P.y + Q.y) / 2 - 18, '#ffe9a0', 15); } }

/* CV3-p2 부모 결정: 사당 피해 '닿으면 한 번'(목숨 방식). 사당 100 기준 종류별 고정 피해, 닿은 적은 사라짐. 우두머리 20(3단계 25) */
const LEAK = { peasant: 1, zdog: 2, zrat: 1, spear: 2, archer: 2, zboar: 4, boarR: 4, zsiege: 5, zox: 8, mujang: 6, mujangS: 4, zcrow: 1, zbat: 1, mob_kkachi_a1: 1, yangban: 3, zmonk: 4, zsword: 3, rider: 3, zbear: 8, ztiger: 6, zsamurai: 2, znest: 3, munsin: 2, zshield: 3, zwaegun: 2, harcher: 2, zplague: 3, zbomb: 3, mole: 2, iron_spear: 4, red_sword: 4, black_archer: 3, blood_dog: 4, skull_monk: 4, plague_rider: 6, ghost_yangban: 5, shadow_samurai: 4, war_ox: 8, giant_bear: 10, climber: 3 };
function leakOf(e, d) { if (d.boss) return (SG.LEAKB || 20) * ((e.k === 'boss3' || (SG.BOSSX[G.ch] || {}).three) ? 1.25 : 1); return (LEAK[e.k] != null ? LEAK[e.k] : Math.max(1, Math.round((d.sd || 5) / 2.5))) * (SG.LEAKK || 1) * (e.horde || 1); }
function leakNote(e, d, v, two) { if (SGACT.hasRules) rulesCall('leak', e, d); const n = d.boss ? G.bossKey || e.k : e.k; (G.leakN = G.leakN || {})[n] = (G.leakN[n] || 0) + 1; leakLaneAdd(e); if (BOT()) return; (G.leakFx = G.leakFx || []).push({ s: '-' + Math.round(v) + ' ' + enName(n), t: 0, two: !!two }); if (G.leakFx.length > 4) G.leakFx.shift(); }
function leakDraw() { const L = G.leakFx; if (!L || !L.length) return; for (let i = 0; i < L.length; i++) { const f = L[i]; f.t += 1 / 60; const S0 = f.two ? SHR2() : SHR, a = Math.max(0, 1 - f.t / 2.2), yy = S0.y - 190 - i * 26 - f.t * 12; ctx.font = '900 17px sans-serif'; const w0 = ctx.measureText(f.s).width + 16; ctx.fillStyle = 'rgba(30,10,10,' + (.7 * a) + ')'; ctx.fillRect(S0.x + (f.two ? 60 : 140) - w0 / 2, yy - 19, w0, 25); txt(f.s, S0.x + (f.two ? 60 : 140), yy, 'rgba(255,150,140,' + a + ')', 17); } G.leakFx = L.filter(f => f.t < 2.2); }
function leakSum() { return shr2Sum() + leakSum0(); }
function leakSum0() { const gross = Math.round(Object.values(G.shrBy || {}).reduce((a, b) => a + b, 0)), net = Math.max(0, Math.round((G.shr0N != null ? G.shr0N : G.shrMax) - Math.max(0, G.shrEnd != null ? G.shrEnd : G.shr))); const extra = (gross - net >= 2 ? '<p style="font-size:12px;color:#bfe8ff">' + T('shrMend', gross - net) + '</p>' : '') + (G.blockN ? '<p style="font-size:12px;color:#ffe9a0">' + T('shrBlocked', Math.round(G.blockN)) + '</p>' : ''); const o0 = G.leakN || {}, o = {}; for (const k in o0) { const nm = enName(k); o[nm] = (o[nm] || 0) + o0[k]; } const ks = Object.keys(o).sort((a, b) => o[b] - o[a]); const n = ks.reduce((s, k) => s + o[k], 0); if (!n) return extra + '<p style="font-size:13px;color:#7CFF9A">' + T('leak0') + '</p>'; return extra + '<p style="font-size:13px;color:#ffb4a8">' + T('leakSum', n, ks.slice(0, 3).map(k => k + ' ' + o[k]).join('·')) + '</p>' + leakLaneHtml(); }



/* CV3-r FUN6: 역전 장치(밤 끝 사당 40% 아래면 새벽 카드 두 장이 '비상 축성'·'의병 합류'로), 새어 든 적의 길, 원귀가 금줄을 넘은 이유, 황소 돌진 예고 */
function comebackOffer(offer) { if (!G || !offer || !offer.length) return; const s0 = G.shrEnd != null ? G.shrEnd : G.shr; if (s0 >= G.shrMax * .4) return; G.cbN = (G.cbN || 0) + 1;
  const F = { id: 'cb_fort', n: T('b_cbFort'), f: () => { G.pieces.push('I4'); G.halfTw = (G.halfTw || 0) + 2; } }, M = { id: 'cb_mil', n: T('b_cbMil'), f: () => { G.militia = (G.militia || 0) + 2; } };
  offer[0].b = F; if (offer[1]) offer[1].b = M; if (!BOT()) hint(T('h_cb'), 4, 3); }
function militiaSpawn() { const n = G.militia | 0; if (!n) return; const mv = pathVis(); const L = []; for (let i = 0; i < grid.length; i++) { const r = (i / COLS) | 0; if (grid[i] === 0 && r >= ROWS - 9 && !G.heroes.some(h => h.cell === i)) L.push([SG.MILPATH !== 0 ? (mv[i] ? 0 : 900) + Math.abs(((FLOW && FLOW[i] >= 0) ? FLOW[i] : 99) - 4) * 60 + Math.abs(cx(i % COLS) - SHR.x) * .2 : Math.abs(cx(i % COLS) - SHR.x) + (ROWS - r) * 30, i]); } L.sort((a, b) => a[0] - b[0]);
  const k = 1 + G.ch * .08, tpl = { id: 'militia', spr: 's_spear' }; if (!BOT()) G.bigT = { s: T('h_milCome', n), t: 2.4 }; for (let j = 0; j < n && j < L.length; j++) { addAlly(tpl, L[j][1], k * 1.5); const a = G.allies[G.allies.length - 1]; if (a) { a.ttl = 9999; a.mil = 1; } } }
function laneName(ei) { if (ei >= 10) return T('ln_boat'); const E = ENTR[ei]; if (!E) return '?'; return E[0] <= 3 ? T('ln_left') : E[0] >= 6 ? T('ln_right') : T('ln_mid'); }
function leakLaneAdd(e) { const ei = e.ei == null ? -1 : e.ei; const nm = ei < 0 ? '?' : laneName(ei); (G.leakLane = G.leakLane || {})[nm] = (G.leakLane[nm] || 0) + 1; }
function leakLaneHtml() { const o = G.leakLane || {}, ks = Object.keys(o).sort((a, b) => o[b] - o[a]); if (!ks.length) return ''; return '<p style="font-size:12px;color:#ffd2c8">' + T('leakLane', ks.map(k => k + ' ' + o[k]).join(' · ')) + '</p>'; }
function ghostWhy(e) { const ei = e.ei; if (ei == null || ei >= 10 || !ENTR[ei]) return ''; const S0 = shrTgtOf(ei), A = { x: cx(ENTR[ei][0]), y: GY - 10 }, B = { x: S0.x, y: S0.y - 60 }; const hit = G.ropes.filter(r => segX(A, B, stakeXY(r.a), stakeXY(r.b))); if (hit.some(r => r.broken)) return 'h_whyBroken'; if (hit.length) return 'h_whySide'; return G.ropes.length ? 'h_whyNone' : ''; }
function ramWarn(e, d) { if (SGACT.hasRules) rulesCall('spawn', e, d); if (BOT() || G.ch > 10 || !(d.ram || d.siege) || !d.elite) return; if (G.ramWarnN === G.night) return; G.ramWarnN = G.night; G.bigT = { s: T('h_ram'), t: 3 }; snd('boss'); }


/* CV3-y 탑 자리 고르기: 지금 탑들이 사거리로 덮는 길 칸 수(배·두더지 지도에서 고르게 퍼뜨리기용) */
function twCov() { const cov = new Uint8Array(COLS * ROWS); for (const i in G.tw) { const T0 = G.tw[i], D = SG.TW[T0.k], rg = (D && D.rng) || 60, P = cellXY(+i); for (let j = 0; j < cov.length; j++) { const Q = cellXY(j); if (Math.hypot(Q.x - P.x, Q.y - P.y) < rg) cov[j]++; } } return cov; }


/* ---------- CV3-ACT 막 데이터 등록(2~10막·악몽·모드 갈래용). 형식: 70_구조전환\막데이터_형식.md ----------
   막 파일(js/sg_act2.js …)은 (window.SGACTQ = window.SGACTQ || []).push({ act, chapters: { 1: {...}, … } }) 만 함.
   엔진이 받아 내부 표(SG.MAPS·NIGHTS·BOSSOF·BOSSX·K.hp·K.n·K.boss·GOLD0·HN·CH3·THEMEOF·RULEOF·글)로 옮김.
   장 열쇠 K: 1막 1~30, 2막(악몽의 조선, cfg.nightmare) 31~60, 3~10막 30×(막−1)+장. 결과 창에는 원래 cfg.chapter 그대로 돌려줌. */
function sgKey(cfg) { if (!cfg) return 0; if (cfg.key) return cfg.key | 0; const n = cfg.chapter | 0, a = cfg.act | 0; if (a >= 3) return 30 * (a - 1) + n; if (cfg.nightmare) return 30 + n; return n; }
const SGACT = window.SGACT = window.SGACT || {};
SGACT.ver = 1; SGACT.on = SGACT.on || {}; SGACT.rules = SGACT.rules || {}; SGACT.acts = SGACT.acts || {}; SGACT.errs = SGACT.errs || [];
SGACT.key = (act, n) => (act | 0) >= 3 ? 30 * ((act | 0) - 1) + (n | 0) : (act | 0) === 2 ? 30 + (n | 0) : (n | 0);
SGACT.live = K => (K | 0) <= 30 || !!SGACT.on[K];
SGACT.reg = function (A) { try { const act = A.act | 0; if (act < 2) { SGACT.errs.push('act<2'); return; } SGACT.acts[act] = A;
    if (A.enemies) for (const k in A.enemies) if (!SG.EN[k]) SG.EN[k] = A.enemies[k];
    if (A.bosses) for (const k in A.bosses) if (!SG.BOSS[k]) SG.BOSS[k] = A.bosses[k];
    const X = window.SGTX; if (X && A.text) for (const k in A.text) X[k] = A.text[k];
    for (const ns in (A.chapters || {})) { const n = +ns, C = A.chapters[ns], K = SGACT.key(act, n); if (C && !C.map && C.base && SG.MAPS[C.base]) { let rows = mapRows(SG.MAPS[C.base]); if (C.mirror) rows = rows.map(s => s.split('').reverse().join('')); for (const [c, r, g] of (C.edit || [])) { const s = rows[r] || '..........'; rows[r] = s.slice(0, c) + g + s.slice(c + 1); } C.map = rows; if (!C.pieces) C.pieces = SG.MAPS[C.base].pieces; if (!C.nights && C.baseNights !== false && SG.NIGHTS[C.base]) C.nights = JSON.parse(JSON.stringify(SG.NIGHTS[C.base])); } if (!C || !C.map || !C.nights) { SGACT.errs.push(act + '막 ' + n + '장: map·nights 없음'); continue; }
      SG.MAPS[K] = SG.mp(C.map, C.pieces || ['I4', 'T'], C.mapX || {}); SG.NIGHTS[K] = C.nights; if (C.feat || (C.base && SG.FEAT[C.base])) SG.FEAT[K] = Object.assign({}, C.base && C.featBase !== false ? SG.FEAT[C.base] || {} : {}, C.feat || {});
      if (C.boss) SG.BOSSOF[K] = C.boss; if (C.bossX) SG.BOSSX[K] = C.bossX; SG.K.boss[K] = C.bossHp || SG.K.boss[K] || 4600 + K * 30;
      SG.K.hp[K] = Math.min(C.hpCap || SG.ACTHPCAP || 5, C.hp || 3); /* 막 파일 체력 곱 상한 5(부모 승인). 장별 C.hpCap·전체 SG.ACTHPCAP 로 조정 */ SG.K.n[K] = C.n || 1; SG.GOLD0[K] = C.gold0 || 260; SG.HN[K] = C.heroN || 5;
      if (C.star3) SG.CH3[K] = C.star3; if (C.ban) { (SG.BAN = SG.BAN || {})[K] = C.ban; if (C.ban.includes('hero')) SG.HN[K] = 0; } (SG.THEMEOF = SG.THEMEOF || {})[K] = C.theme || A.theme || 'village'; if (C.rules) (SG.RULEOF = SG.RULEOF || {})[K] = C.rules;
      if (X) { if (C.title) X['ttl_' + K] = C.title; if (C.newRule) X['new_' + K] = C.newRule; if (C.story) X['story_' + K] = C.story; }
      SGACT.on[K] = A.live !== false && C.live !== false; }
  } catch (e) { SGACT.errs.push(String(e)); } };
/* 지도 → 글자판(1막 1~10장은 글자판 없이 칸 목록이라 되살림). 2막(악몽)은 1막 지도 변이(base·mirror·edit)로 씀 */
function mapRows(M) { if (M.rows) return M.rows.slice(); const g = []; for (let r = 0; r < 15; r++) g.push('..........'.split('')); const put = (L, ch) => (L || []).forEach(p => { if (g[p[1]]) g[p[1]][p[0]] = ch; }); put(M.walls, '#'); put(M.rocks, 'o'); put(M.water, '~'); put(M.ford, '='); put(M.broken, 'x'); put(M.gate, 'G'); put(M.gopen, 'g'); put(M.bamboo, 'b'); put(M.ice, 'i'); put(M.swamp, 's'); put(M.poison, 'p'); put(M.land, 'L'); put(M.pit, 'P'); put(M.exit2, 'H'); (M.posts || []).forEach(([c, r, k]) => { if (g[r]) g[r][c] = k === 'house' ? 'h' : k === 'beacon' ? 'B' : 'l'; }); put(M.entr, 'E'); return g.map(a => a.join('')); }
SGACT.rows = k => SG.MAPS[k] ? mapRows(SG.MAPS[k]) : null;
/* 새 규칙 등록표: SGACT.rules[이름] = { start(G), night(G, n), tick(G, dt), draw(G, day), spawn(G, e, d), leak(G, e, d) } — 엔진 갈래(CV3)만 추가 */
function rulesOf() { return (G && G.mdP && G.mdP.rules) || (G && SG.RULEOF && SG.RULEOF[G.ch]) || []; }
function rulesCall(fn, a, b, c) { if (G && G.md) { if (fn === 'spawn') modeSpawn(a); modeHook(fn, a, b, c); } for (const nm of rulesOf()) { const R0 = SGACT.rules[nm]; if (R0 && R0[fn]) try { if (fn === 'draw') R0.draw(ctx, G, a); else R0[fn](G, a, b, c); } catch (e) { if (!G.ruleErr) { G.ruleErr = 1; console.warn('SG rule', nm, fn, e); } } } }
{ const th0 = SG.themeOf; SG.themeOf = k => (SG.THEMEOF && SG.THEMEOF[k]) || th0(k); }
{ const Q = window.SGACTQ = window.SGACTQ || []; Q.forEach(A => SGACT.reg(A)); Q.push = function (...A) { A.forEach(x => SGACT.reg(x)); return Array.prototype.push.apply(this, A); }; }
/* 예시 규칙 1개(형식 확인용): 'fog' — 밤마다 지도 위쪽 3줄이 어두워 탑 사거리 −20%(그림은 반투명 띠) */
SGACT.rules.fog = { init(G) { G.fogTop = 3; }, towerRange(G, t) { return .8; }, draw(ctx, G, day) { if (day) return; ctx.fillStyle = 'rgba(200,210,220,.28)'; ctx.fillRect(0, SGACT.api.GY(), SGACT.api.W(), SGACT.api.CS() * 3); } };
/* 막 파일 규칙이 쓰는 엔진 도구(읽기 위주): 좌표·칸·적·피해·글·소리 */
SGACT.api = { CS: () => CS, GY: () => GY, W: () => W, COLS: () => COLS, ROWS: () => ROWS, cx: c => cx(c), cy: r => cy(r), cellAt: (x, y) => cellAt(x, y), idx: (c, r) => idx(c, r), grid: () => grid, en: () => G.en, EN: k => EN(k), hurt: (e, v) => hurt(e, v, '#fff'), spawn: (k, ei, x, y) => spawn(k, ei, x, y), breakWall: i => { breakWall(i); recalc(); }, inBar: (x, y) => { const i = cellAt(x, y); return i != null && !!(BAR && BAR[i]); }, hint: (s, t) => hint(s, t || 3), T: (k, a, b) => T(k, a, b), txt: (s, x, y, c, z) => txt(s, x, y, c, z), fx: o => fx(o), snd: k => snd(k), recalc: () => recalc(), shr: () => ({ hp: G.shr, max: G.shrMax, x: SHR.x, y: SHR.y }), hitShrine: (v, k) => shrHit(v, k), heroes: () => G.heroes, towers: () => G.tw };
SG.ABIL = SG.ABIL || {}; SG.GLYPH = SG.GLYPH || {};
/* 꽂기 자리 도우미: 곱(towerDmg·towerRange — 막 파일 이름 towerFire 도 받음), 누름(tap → true 면 엔진이 처리 안 함) */
function rulesMul(fn, a, b) { let k = 1; for (const nm of rulesOf()) { const R0 = SGACT.rules[nm]; const f = R0 && (R0[fn] || (fn === 'towerDmg' && R0.towerFire)); if (f) try { const v = f(G, a, b); if (typeof v === 'number' && isFinite(v)) k *= v; } catch (e) {} } return k * modeMul(fn, a); }
function rulesTap(p) { for (const nm of rulesOf()) { const R0 = SGACT.rules[nm]; if (R0 && R0.tap) try { if (R0.tap(G, p.x, p.y)) return true; } catch (e) {} } return false; }
function rulesStart(M) { SGACT.hasRules = rulesOf().length > 0 || !!(G && G.md); if (SGACT.hasRules) { rulesCall('init', M); rulesCall('start', M); } }



/* ACT-B 요청: 우두머리 그림·이름 덮기(bosses:{k:{spr, tint, n}}) · 장 판결 ban:['skill','hero','tower','rope','upg'] */
function bossSpr(bk) { bk = bk || (G && G.bossKey); const B = SG.BOSS[bk]; return B && B.spr ? B.spr + (B.tint ? '#' + B.tint : '') : bk; }
const banOf = k => !!(G && SG.BAN && SG.BAN[G.ch] && SG.BAN[G.ch].includes(k));




/* CV3-j: 칸 옮기기(ACT-C 떠다니는 섬). pairs = [[from, to], ...] 칸 번호. 칸 위 장수·동료는 같이 옮김(적이 선 도착 칸만 건너뜀). canMove = 옮겨도 좀비 길이 안 막히는지, moveCells = grid·G.whp·G.tw 같이 옮기고 recalc */
SGACT.api.canMove = pairs => { const sv = grid.slice(); try { for (const [a] of pairs) grid[a] = 0; for (const [a, b] of pairs) grid[b] = sv[a]; return pathOK(bfs()); } finally { for (let i = 0; i < grid.length; i++) grid[i] = sv[i]; } };
SGACT.api.moveCells = pairs => { const busy = i => G.en.some(e => !e.dead && groundEn(e) && idx(e.c, e.r) === i); const src = new Set(pairs.map(q => q[0])), hb = i => !src.has(i) && G.heroes.concat(G.allies || []).some(h => h.cell === i && h.role !== 'range'); const P = pairs.filter(([a, b]) => !(G.tw[a] && G.tw[a].plan) && !busy(b) && !hb(b)); if (!SGACT.api.canMove(P)) return 0;
  const g = P.map(([a]) => grid[a]), w = P.map(([a]) => G.whp[a]), t = P.map(([a]) => G.tw[a]); for (const [a] of P) { grid[a] = 0; G.whp[a] = 0; delete G.tw[a]; } P.forEach(([a, b], k) => { grid[b] = g[k]; G.whp[b] = w[k]; if (t[k]) { G.tw[b] = t[k]; if (t[k].i != null) t[k].i = b; } }); { const mv = {}; P.forEach(([a, b]) => mv[a] = b); for (const h of G.heroes.concat(G.allies || [])) if (h.cell != null && mv[h.cell] != null) { const b = mv[h.cell], dx = cx(b % COLS) - cx(h.cell % COLS), dy = cy((b / COLS) | 0) - cy((h.cell / COLS) | 0); h.cell = b; h.x += dx; h.y += dy; if (h.tx != null) { h.tx += dx; h.ty += dy; } } }
  recalc(); return P.length; };
/* ---------- CV3-f7 FUN7: 작은 사당(22장) 경고·띠·새벽 요약 / 의병이 보이게 / 끊긴 금줄 한 번에 잇기 / 봉화대 띠·경고 / 추천 칸 겹침 ---------- */
/* 작은 사당: 50·25% 경고(결계도 같이), 맞는 동안 가장자리 붉은 고리·화살표, 늘 보이는 큰 띠 '작은 사당 n%' */
function shr2Check() { if (!G.shr2Max || G.phase !== 'night') return; const p = G.shr2 / G.shr2Max; for (const th of [.5, .25]) if (p < th && !(G.red2 || {})[th]) { (G.red2 = G.red2 || {})[th] = 1; G.redT = 1.4; emit('shrineLow', { pct: th, small: 1 }); if (th === .5) holdOn(); if (!BOT()) { G.bigT = { s: T('h_shr2Low', Math.round(th * 100)), t: 2.2 }; G.slowT = Math.max(G.slowT || 0, .5); snd('boss'); } } }
function shr2Draw(day) { if (!G.shr2Max) return; const S = SHR2(), p = Math.max(0, G.shr2) / G.shr2Max, hot = G.shr2HitT && G.t - G.shr2HitT < 2.5;
  const w = 110, sx = Math.max(w / 2 + 10, Math.min(W - w / 2 - 10, S.x)), x0 = sx - w / 2, y0 = S.y - 150; ctx.fillStyle = 'rgba(20,14,10,.85)'; ctx.fillRect(x0 - 3, y0 - 3, w + 6, 20); ctx.fillStyle = p < .35 ? '#E0482F' : p < .6 ? '#F5B731' : '#3FB89A'; ctx.fillRect(x0, y0, w * p, 14);
  txt(T('shr2Pct', Math.round(p * 100)), sx, y0 - 8, hot ? '#ffb0a0' : '#fff', 16);
  if (hot && !day) { const a = .5 + .5 * Math.sin(G.t * 12); ctx.strokeStyle = 'rgba(255,60,40,' + a + ')'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(S.x, S.y - 60, 70 + 10 * a, 0, 7); ctx.stroke();
    const ax = Math.max(26, Math.min(W - 26, S.x)), ay = GY + 70; ctx.fillStyle = 'rgba(255,60,40,' + a + ')'; ctx.beginPath(); ctx.moveTo(ax, ay + 26); ctx.lineTo(ax - 16, ay); ctx.lineTo(ax + 16, ay); ctx.fill(); txt(T('h_shr2Hit'), ax + (ax < W / 2 ? 70 : -70), ay - 6, '#ffd0c8', 15); } }
function shr2Sum() { if (!G.shr2Max || G.shr2N0 == null) return ''; const loss = Math.max(0, Math.round(G.shr2N0 - Math.max(0, G.shr2End != null ? G.shr2End : G.shr2))); if (!loss) return ''; return '<p style="color:#ff9a7a;font-weight:800">' + T('shr2Loss', Math.round(loss / G.shr2Max * 100), Math.round(Math.max(0, G.shr2) / G.shr2Max * 100)) + '</p>'; }
/* 의병: 크게·빛나게·이름표, 이 밤 막은 수 */
function milDraw(day) { if (day) return; const L = (G.allies || []).filter(a => a.mil && a.dead <= 0); if (!L.length) return; for (const a of L) { const pu = .6 + .4 * Math.sin(G.t * 5); ctx.strokeStyle = 'rgba(255,226,122,' + pu + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(a.x, a.y + 6, 34, 16, 0, 0, 7); ctx.stroke(); if (SG.MILPATH === 0) txt(T('militia'), a.x, a.y - 78, '#ffe9a0', 15);
    for (const e of a.held || []) if (e && !e.milSeen) { e.milSeen = 1; G.milBlk = (G.milBlk || 0) + 1; } }
  if (SG.MILPATH === 0) txt(T('milBlk', L.length, G.milBlk || 0), SHR.x, SHR.y - 200, '#ffe9a0', 17); else txt(T('milBlk', L.length, G.milBlk || 0), Math.max(100, Math.min(500, L[0].x)), L[0].y - 80, '#ffe9a0', 15); } /* CV3-y: 의병 글자 화면 안으로(4장 x=30 잘림) */
/* 끊긴 금줄: 밤에 한 번 누르면 처용이 안 가도 2초 뒤 다시 이어짐 */
function quickRetie(r) { if (!r || !r.broken) return; if (!G.sk[r.a] || !G.sk[r.b] || G.sk[r.a].down || G.sk[r.b].down) { hint(T('h_needWall'), 2); return; } if (r.fixing) return; r.fixing = 1; const A = stakeXY(r.a), B = stakeXY(r.b); fx({ k: 'ring', x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, t: 0, life: 2, col: '255,226,122', R: 60 }); hint(T('h_retie2'), 2);
  G.q.push({ t: 2, fn: () => { r.fixing = 0; if (G.sk[r.a] && G.sk[r.b] && !G.sk[r.a].down && !G.sk[r.b].down) { r.broken = false; calcBarrier(); emit('ropeTied', { a: r.a, b: r.b, retie: true }); snd('tie'); } } }); }
/* 봉화대: 체력 띠, 맞기 시작하면 '봉화대가 꺼져 간다!(오른쪽)', 꺼지면 남은 수 */
function beaconWatch() { if (!G.posts) return; for (const i in G.posts) { const o = G.posts[i]; if (o.k !== 'beacon') continue; const P = cellXY(+i);
    if (o.hp > 0 && o.hp < o.max) { const w = 60, p = o.hp / o.max; ctx.fillStyle = 'rgba(20,14,10,.85)'; ctx.fillRect(P.x - w / 2 - 2, P.y - 92, w + 4, 11); ctx.fillStyle = p < .35 ? '#E0482F' : '#F5B731'; ctx.fillRect(P.x - w / 2, P.y - 90, w * p, 7); }
    if (o.hit > 0 && o.hp > 0 && (G.t - (o.warnT || -99)) > 8 && !BOT()) { o.warnT = G.t; G.bigT = { s: T('h_beaconHit', P.x < W / 3 ? T('ln_left') : P.x > W * 2 / 3 ? T('ln_right') : T('ln_mid')), t: 2.2 }; }
    if (o.hp <= 0 && !o.downSaid) { o.downSaid = 1; if (!BOT()) { const left = Object.values(G.posts).filter(q => q.k === 'beacon' && q.hp > 0).length; G.bigT = { s: T('h_beaconOut', left), t: 3 }; } } } }
function fun7Draw(day) { jinDraw(day); planFrame(day); shr2Check(); shr2Draw(day); milDraw(day); beaconWatch(); }


/* ---------- CV3-g 끌어다 놓기·임시 배치(계획)·확정 (사용자 실기기 요청) ----------
   낮에 놓은 탑 = '계획'(점선·옅게). 엽전은 미리 떼지만 화면엔 '예정'으로 보이고, 빼면 전액 돌려받음.
   계획 탑: 끌어 옮기기(무료)·판 밖/아래 카드 줄로 끌어 빼기(전액)·눌러 바꾸기/강화/빼기.
   '배치 확정(엽전 -N)' → 확인 창(새 탑·옮김·엽전) → 확정. 확정한 탑은 다음 낮부터 옮기기(엽전 15)·팔기(70%).
   엽전이 모자라도 계획은 놓을 수 있음(빨강, 확정 막힘). 봇 판(BOT)은 예전 그대로 바로 지음. */
const PLAN_MV = 15;
function planOn() { return !!(G && G.phase === 'day' && !BOT()); }
function planList() { const o = []; if (!G || !G.tw) return o; for (const i in G.tw) { const t = G.tw[i]; if (t && t.plan) o.push([+i, t]); } return o; }
function planSum() { let s = 0, over = 0, nNew = 0, nMv = 0; const L = planList(); for (const [, t] of L) { s += t.plan.paid | 0; over += t.plan.over | 0; if (t.plan.old) nMv++; else nNew++; } return { s, over, n: L.length, nNew, nMv }; }
function planLift() { const r = ui.cv.getBoundingClientRect(); return 60 * W / Math.max(1, r.width) + 8; }
function planCss() { if (document.getElementById('sgPlanCss')) return; const st = document.createElement('style'); st.id = 'sgPlanCss'; st.textContent = '#sgCtx{flex-wrap:wrap}#sgGo.plan{background:linear-gradient(180deg,#b8ffb0 0%,#5fd67a 55%,#2fa552 100%);box-shadow:0 4px 0 #1d6a33,inset 0 2px 0 rgba(255,255,255,.6);color:#0b3418;font-size:15px}#sgGo.plan.bad{background:linear-gradient(180deg,#ffb0a0,#e0482f);color:#3a0a05;opacity:.75}#sgGo.pulse{animation:sgPlanP 1s ease-in-out infinite}@keyframes sgPlanP{50%{transform:scale(1.08)}}'; document.head.appendChild(st); }
/* 모자란 계획을 엽전이 생기는 대로 채움(놓은 순서) */
function planFund() { for (const [, t] of planList()) { const o = t.plan.over | 0; if (o > 0 && G.gold >= o) { G.gold -= o; t.plan.paid = (t.plan.paid | 0) + o; t.plan.over = 0; G.st.towers++; } } }
/* buildTw 에서 엽전이 모자랄 때: 계획만 놓기(빨강) */
function planOverAdd(i, k, cost0) { if (!planOn()) return false; G.tw[i] = { k, lv: 1, cd: 0, ang: Math.PI / 2, plan: { paid: 0, over: cost0 } }; snd('place'); hint(T('h_planOver', cost0 - Math.floor(G.gold)), 2.5); ui.layerDirty = 1; if (G.rec) calcRec(); planTutStep(1); return true; }
/* 판 누르기: 계획 탑을 잡으면 끌기 시작 */
function planGrab(ev, p) { if (!planOn() || G.twSel || G.aim != null || G.pickHero) return false; const i = cellAt(p.x, p.y); if (i == null || i < 0) return false; const t = G.tw[i]; if (!t || !t.plan) return false; delete G.tw[i]; ui.dragTw = { k: t.k, from: i, obj: t, cx0: ev.clientX, cy0: ev.clientY, moved: false, cell: i, px: p.x, py: p.y, ccy: ev.clientY, ccx: ev.clientX }; ui.layerDirty = 1; closeCtx(); return true; }
function planOutZone(cx0, cy0) { const r = ui.cv.getBoundingClientRect(), bb = $('sgBot') && $('sgBot').getBoundingClientRect(); return cy0 < r.top || cy0 > r.bottom || cx0 < r.left || cx0 > r.right || !!(bb && bb.height && cy0 > bb.top); }
function planRefund(t) { return (t.plan.paid | 0) + (t.plan.sell | 0); }
/* 놓기(계획 탑) */
function planDrop(t, ev) { const o = t.obj; if (!G) return; if (!t.moved) { G.tw[t.from] = o; ui.layerDirty = 1; planMenu(t.from); return; }
  if (planOutZone(ev.clientX, ev.clientY)) { const back = planRefund(o); G.gold += back; planFund(); const P = cellXY(t.from); burst(P.x, P.y - 20, '#ffe7a0', 8); snd('fix'); hint(T('h_planOut', back), 2); log('planOut', o.k); G.planMv = (G.planMv | 0) + 1; planTutStep(2); }
  else if (t.cell == null) { G.tw[t.from] = o; hint(T('h_twWall'), 2); }
  else { G.tw[t.cell] = o; if (t.cell !== t.from) { const P = cellXY(t.cell); burst(P.x, P.y - 30, '#bfffc0', 6); snd('place'); log('planMv', o.k); G.planMv = (G.planMv | 0) + 1; planTutStep(2); } }
  ui.layerDirty = 1; ui.nightDirty = 1; if (G.rec) calcRec(); }
function planRemove(i) { const t = G.tw[i]; if (!t || !t.plan) return; const back = planRefund(t); delete G.tw[i]; G.gold += back; planFund(); hint(T('h_planOut', back), 2); snd('fix'); ui.layerDirty = 1; ui.nightDirty = 1; closeCtx(); if (G.rec) calcRec(); }
/* 계획 탑 누름: 바꾸기·빼기·닫기 */
function planMenu(i) { const t = G.tw[i]; if (!t || !t.plan) return; G.sel = i; const back = planRefund(t);
  const L = [[T('planSwap'), () => planSwapMenu(i), !!t.plan.old], [T('planOutB', back), () => planRemove(i)], [T('close'), closeCtx]]; if (t.plan.old && SG.PLANUP !== 0) { const c = upCost(t); L[0] = t.lv >= 3 ? [T('maxed'), () => {}, true] : [T('upg', c), () => { upTw(i); closeCtx(); }, G.gold < c || !!t.plan.over || banOf('upg')]; } /* CV3-o: 옮기는 탑은 바꾸기 대신 강화(잠겨서 강화 못 하던 것) */
  ctxBtns(L); hint(T('h_planTap'), 2); }
function planSwapMenu(i) { const t = G.tw[i]; if (!t) return; const L = []; if (!t.plan.over && t.lv < 3 && !banOf('upg')) { const c = upCost(t); L.push([T('upg', c), () => { upTw(i); closeCtx(); }, G.gold < c]); }
  for (const k of SG.TWO.filter(twOpen)) if (k !== t.k) L.push([twName(k), () => planSwap(i, k)]);
  L.push([T('close'), closeCtx]); ctxBtns(L); }
function planSwap(i, k) { const t = G.tw[i]; if (!t || !t.plan || t.plan.old) return; const back = t.plan.paid | 0; delete G.tw[i]; G.gold += back; if (!buildTw(i, k)) { G.gold -= back; G.tw[i] = t; } else { planFund(); log('planSwap', k); } closeCtx(); ui.layerDirty = 1; }
/* 확정한 탑 옮기기(다음 낮부터): 엽전 15 → 다시 계획 상태(빼면 팔기 70%+15) */
function planMove(i) { const t = G.tw[i]; if (!t || t.plan || !planOn() || G.gold < PLAN_MV) return; G.gold -= PLAN_MV; t.plan = { paid: PLAN_MV, old: 1, sell: Math.round(SG.TW[t.k].cost * .7) }; closeCtx(); hint(T('h_planMv'), 3); ui.layerDirty = 1; }
/* 확정 */
function planCommit() { const L = planList(); if (!L.length) return 0; if (planSum().over) return 0; for (const [i, t] of L) { delete t.plan; const P = cellXY(i); burst(P.x, P.y - 30, '#ffe7a0', 10); fx({ k: 'pillar', x: P.x, y: P.y, t: 0, life: .5 }); } snd('fix'); log('planOk', L.length); emit('planOk', { n: L.length, mv: G.planMv | 0 }); G.planMv = 0; { const tg = document.getElementById('sgPlanTag'); if (tg) tg.style.display = 'none'; } { const go = $('sgGo'); if (go) go.classList.remove('plan', 'bad', 'pulse'); } ui.layerDirty = 1; ui.nightDirty = 1; try { localStorage.setItem('sg_planTut', '3'); } catch (e) {} if (G.planTut != null) G.planTut = 3; return L.length; }
function planAsk(go) { const ps = planSum(); G.twSel = null; closeCtx(); setTimeout(() => { if (!G || G.phase !== 'day') return;
  openOv('<h2>' + T('planT') + '</h2><p style="font-size:16px">' + T('planSum').replace('{0}', ps.nNew).replace('{1}', ps.nMv).replace('{2}', ps.s + ps.over) + '</p>' + (ps.over ? '<p style="color:#ff8a7a;font-size:14px">' + T('planShort', ps.over) + '</p>' : '<p style="font-size:13px;color:#cfe8ff">' + T('planNote') + '</p>') +
    '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px"><div class="sgB' + (ps.over ? ' dis' : '') + '" id="sgPlanGoN" style="min-width:150px">' + T('planGoN') + '</div><div class="sgB s' + (ps.over ? ' dis' : '') + '" id="sgPlanGo">' + T('planGo') + '</div><div class="sgB s" id="sgPlanNo">' + T('planMore') + '</div></div>');
  const a = $('sgPlanGoN'), b = $('sgPlanGo'), c = $('sgPlanNo');
  if (a) a.onclick = () => { if (planSum().over) return; closeOv(); planCommit(); startNight(); ui.upd && ui.upd(); };
  if (b) b.onclick = () => { if (planSum().over) return; closeOv(); planCommit(); ui.upd && ui.upd(); };
  if (c) c.onclick = () => { closeOv(); ui.upd && ui.upd(); }; }, 0); }
function planGoldTxt(el) { const ps = planSum(); let tg = document.getElementById('sgPlanTag'); if (!tg && el) { tg = document.createElement('div'); tg.id = 'sgPlanTag'; tg.style.cssText = 'position:fixed;z-index:30;pointer-events:none;font:bold 12px KZBody,sans-serif;padding:1px 7px;border-radius:9px;background:rgba(20,40,25,.88);border:1px solid #7cff9a;color:#bfffc8;white-space:nowrap;transform:translateX(-50%)'; document.body.appendChild(tg); }
  if (tg) { const on = ps.n > 0 && G.phase === 'day'; tg.style.display = on ? '' : 'none'; if (on && el) { const r = el.getBoundingClientRect(); tg.style.left = (r.left + r.width / 2) + 'px'; tg.style.top = (r.bottom + 2) + 'px'; tg.textContent = T('planCost', ps.s + ps.over); tg.style.color = ps.over ? '#ffb0a0' : '#bfffc8'; tg.style.borderColor = ps.over ? '#ff7a6a' : '#7cff9a'; } }
  if (el) el.style.color = ps.over ? '#ff8a7a' : ''; return T('gold') + ' ' + Math.floor(G.gold + ps.s); }
function planGoUpd(go) { const ps = planSum(); planCss(); go.classList.toggle('plan', !!ps.n); go.classList.toggle('bad', ps.over > 0); go.classList.toggle('pulse', !!ps.n && G.planTut === 2); if (ps.n) setTx(go, T('planGoN') + ' (' + (ps.s + ps.over) + ')'); }
/* 길 칸 몇 개에 닿나(놓기 전 미리 보기) */
function planCov(i, k) { const vis = ui.pv && ui.pvN === G.night && ui.pvT === G.dayT0 ? ui.pv : (ui.pv = pathVis(), ui.pvN = G.night, ui.pvT = G.dayT0, ui.pv); const P = cellXY(i), rg = (SG.TW[k] && SG.TW[k].rng) || 60; let n = 0; for (let j = 0; j < vis.length; j++) if (vis[j]) { const Q = cellXY(j); if (Math.hypot(Q.x - P.x, Q.y - P.y) < rg) n++; } return n; }
/* 끄는 동안: 손가락 위로 탑 그림, 붙을 칸 초록/빨강, 사거리 원, '길 n칸 · 엽전' */
function planDragDraw() { const d = ui.dragTw; if (!d || !G || G.phase !== 'day') return; if (!d.moved && d.from == null) return; if (!d.moved) return;
  const D = SG.TW[d.k], lift = planLift(), fx0 = d.px, fy0 = d.py - lift, out = d.from != null && planOutZone(d.ccx, d.ccy);
  if (d.cell != null && !out) { const P = cellXY(d.cell); ctx.fillStyle = 'rgba(124,255,154,.38)'; ctx.fillRect(P.x - CS / 2, P.y - CS / 2, CS, CS); ctx.strokeStyle = 'rgba(124,255,154,.95)'; ctx.lineWidth = 3; ctx.strokeRect(P.x - CS / 2 + 1.5, P.y - CS / 2 + 1.5, CS - 3, CS - 3);
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(P.x, P.y, (D && D.rng) || 60, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = .45; drawPic(twPic(d.k), P.x, P.y + 4, D.h, .95); ctx.globalAlpha = 1;
    const cost = d.from != null ? 0 : twCost(d.k), poor = cost > G.gold; txt(T('planCov', planCov(d.cell, d.k)) + (cost ? ' · ' + T('gold') + ' -' + cost : ''), P.x, P.y - CS / 2 - D.h * .55 - 10, poor ? '#ff8a7a' : '#eaffea', 15); }
  else if (!out) { const ci = cellAt(fx0, fy0); if (ci != null && ci >= 0) { const P = cellXY(ci); ctx.fillStyle = 'rgba(224,72,47,.4)'; ctx.fillRect(P.x - CS / 2, P.y - CS / 2, CS, CS); } }
  ctx.globalAlpha = out ? .5 : .95; drawPic(twPic(d.k), fx0, fy0 + D.h * .35, D.h * 1.1, .95); ctx.globalAlpha = 1;
  if (out) txt(T('planOutB', planRefund(d.obj)), fx0, fy0 - D.h * .8, '#ffd27a', 17); }
/* 계획 탑 표시: 옅은 덮개 + 점선 테두리 + '예정'(모자라면 빨강) */
function planDraw(day) { if (!day || !G) return; const L = planList(); if (!L.length) return; const ph = (performance.now() / 120) % 14;
  for (const [i, t] of L) { const P = cellXY(i), bad = t.plan.over > 0; ctx.fillStyle = bad ? 'rgba(160,30,20,.35)' : 'rgba(20,30,50,.28)'; ctx.fillRect(P.x - CS / 2, P.y - CS / 2 - CS * .9, CS, CS * 1.9);
    ctx.strokeStyle = bad ? 'rgba(255,110,90,.95)' : 'rgba(170,255,190,.95)'; ctx.lineWidth = 2.5; ctx.setLineDash([7, 5]); ctx.lineDashOffset = -ph; ctx.strokeRect(P.x - CS / 2 + 2, P.y - CS / 2 - CS * .9 + 2, CS - 4, CS * 1.9 - 4); ctx.setLineDash([]); ctx.lineDashOffset = 0;
    txt(bad ? T('planNeed', t.plan.over) : T('planTag'), P.x, P.y + CS / 2 - 4, bad ? '#ff9a8a' : '#d8ffd8', 12); }
  planTutDraw(); }
/* 첫 판 3단계 안내: ① 끌어다 놓아 보세요 ② 다시 끌어 옮겨요(밖으로 빼면 전액) ③ 다 되면 확정 */
function planTutStep(n) { if (G.planTut == null || G.planTut >= 3) return; if (n <= G.planTut) return; G.planTut = n; G.planTutT = performance.now(); try { localStorage.setItem('sg_planTut', String(n)); } catch (e) {} hint(T(n === 1 ? 'h_plan2' : 'h_plan3'), 5, 2); }
function planTutTick() { if (!planOn()) return; if (G.planTut == null) { let v = 0; try { v = +(localStorage.getItem('sg_planTut') || 0); } catch (e) {} G.planTut = v; }
  if (G.planTut >= 3) return; if (G.planTut === 0 && !G.planTut0 && !planList().length) { G.planTut0 = 1; hint(T('h_plan1'), 6, 2); }
  if (planList().length && G.planTut === 0) planTutStep(1); if (G.planTut === 1 && performance.now() - (G.planTutT || 0) > 9000) planTutStep(2); }
function planTutDraw() { if (G.planTut !== 1) return; const L = planList(); if (!L.length) return; const [i] = L[L.length - 1], P = cellXY(i), a = (performance.now() / 900) % 1, dx = CS * 1.2 * Math.sin(a * Math.PI);
  ctx.fillStyle = 'rgba(255,255,255,' + (.75 - .4 * a) + ')'; ctx.beginPath(); ctx.arc(P.x + dx, P.y - CS * .2, 11, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,230,120,.9)'; ctx.lineWidth = 3; ctx.stroke(); }
/* 첫 단계 손가락: 첫 탑 카드 → 추천 칸 */
function planTut0Draw() { if (!planOn() || G.planTut !== 0 || planList().length || ui.dragTw) return; const b = $('sgTws') && $('sgTws').firstElementChild; if (!b) return; const r = ui.cv.getBoundingClientRect(), br = b.getBoundingClientRect();
  if (G.planTutC == null) { let best = null, bn = -1; const k0 = b.dataset && b.dataset.k || SG.TWO.find(twOpen); for (let i = 0; i < grid.length; i++) if (twFree(i) && !isGate(i)) { const n = planCov(i, k0 || 'arrow'); if (n > bn) { bn = n; best = i; } } G.planTutC = best == null ? -1 : best; }
  if (G.planTutC < 0) return; const A = { x: (br.left + br.width / 2 - r.left) / r.width * W, y: (br.top + br.height / 2 - r.top) / r.height * VH - OY }, B = cellXY(G.planTutC), a = (performance.now() / 1600) % 1, e = a < .8 ? a / .8 : 1;
  const x = A.x + (B.x - A.x) * e, y = A.y + (B.y - A.y) * e; ctx.strokeStyle = 'rgba(255,230,120,.55)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,255,255,' + (a < .8 ? .9 : .9 - (a - .8) * 4) + ')'; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,200,60,.95)'; ctx.lineWidth = 3; ctx.stroke(); }
function planFrame(day) { if (!day || !G || BOT()) { const tg = document.getElementById('sgPlanTag'); if (tg && tg.style.display !== 'none') tg.style.display = 'none'; return; } planTutTick(); planDraw(day); planTut0Draw(); planDragDraw(); }
/* 시험용 손잡이 */
const planApi = { sum: () => planSum(), list: () => planList().map(([i, t]) => ({ i, k: t.k, paid: t.plan.paid | 0, over: t.plan.over | 0, old: !!t.plan.old })), commit: () => planCommit(), ask: () => planAsk(0), lift: () => planLift(),
  scr: i => { const r = ui.cv.getBoundingClientRect(), P = cellXY(i); return { x: r.left + P.x / W * r.width, y: r.top + (P.y + OY) / VH * r.height }; }, free: () => { const o = []; for (let i = 0; i < grid.length; i++) if (twFree(i) && !isGate(i)) o.push(i); return o; } };

/* ---------- CV3-m 모드 꽂기 자리 v1 (MODE 갈래: 오늘의 도전·무한의 밤·던전·월드보스·아레나·극한·엽전/경험치 던전) ----------
   (window.SGMODEQ = window.SGMODEQ || []).push({ id, match(cfg), prep(cfg)→P, init, dayStart(G,n), nightStart(G,n), tick(G,dt), nightGen(G,n), bossOf(G), spawn(G,e), onKill(G,e,src), leak(G,e,d), mul(G,name,x), hud(G), score(G,res), draw(ctx,G,day) })
   P: key·nights·seed·heroes·heroLv·skills·gold0·hp·shr0·rules·mul{이름:곱}. 자세한 것은 70_구조전환\막데이터_형식.md 6-2절. */
SGACT.modeVer = 1;
function modeOf(cfg) { if (!cfg || (cfg.mode || 'adventure') === 'adventure') return null; for (const d of (window.SGMODEQ || [])) { try { if (d && d.match && d.match(cfg)) return d; } catch (e) {} } return null; }
function modeErr(fn, e) { const s = 'mode.' + fn + ': ' + (e && e.message || e); if (SGACT.errs.length < 50) SGACT.errs.push(s); if (G && !G.mdErr) { G.mdErr = 1; console.warn('SG mode', s); } }
function modeHook(fn, a, b, c) { const M = G && G.md; if (!M || !M[fn]) return; try { if (fn === 'draw') M.draw(ctx, G, a); else return M[fn](G, a, b, c); } catch (e) { modeErr(fn, e); } }
function modeMul(nm, x) { if (!G || !G.md) return 1; let k = 1; const P = G.mdP || {}; if (P.mul && P.mul[nm] != null && isFinite(+P.mul[nm])) k *= +P.mul[nm]; if (G.md.mul) { try { const v = G.md.mul(G, nm, x); if (typeof v === 'number' && isFinite(v)) k *= v; } catch (e) { modeErr('mul', e); } } return k; }
/* start() 맨 앞: 모드면 prep 으로 판 설정을 바꿈(장 열쇠·씨앗·고정 장수·고정 기술) */
function modePrep(cfg) { const M = modeOf(cfg); if (!M || cfg.__md) return cfg; let P = {}; try { P = (M.prep && M.prep(cfg)) || {}; } catch (e) { modeErr('prep', e); }
  const c2 = Object.assign({}, cfg, { key: (P.key | 0) || (cfg.key | 0) || 1, noPrep: 1, __md: M, __mdP: P, noStory: 1, noTut: 1 });
  if (P.seed != null) c2.seed = (P.seed >>> 0) % 99990 + 1; if (P.heroes && P.heroes.length) { c2.companions = P.heroes.map(h => h[0]); c2.team = c2.companions.slice(); }
  if (P.heroLv) c2.heroLv = P.heroLv; if (P.skills && P.skills.length) c2.slots = P.skills.slice(0, 2); if (P.skStar && P.skills) { c2.skillStars = {}; for (const id of P.skills) c2.skillStars[id] = P.skStar; }
  if (P.fixed) { c2.retryLv = 0; c2.guardLv = 0; } return c2; }
/* 첫 프레임: 밤 표 복사(공용 표를 안 건드림)·곱 적용·모드 init */
function modeStart() { const cfg = G.cfg || {}, M = cfg.__md; if (!M) return; G.md = M; G.mdP = cfg.__mdP || {}; const P = G.mdP;
  NIGHTS = (P.nights && P.nights.length ? P.nights : NIGHTS).slice();
  G.st.shrMin = 100; G.st.bossDmg = G.st.bossDmg || 0; G.st.dayT = 0; G.st.leak = G.st.leak | 0;
  if (P.gold0 != null) G.gold = P.gold0; G.gold = Math.round(G.gold * modeMul('gold0'));
  const sm = modeMul('shrineMax'); G.shrMax *= sm; G.shr = G.shrMax * (P.shr0 != null ? Math.max(.05, Math.min(1, +P.shr0)) : G.shr / (G.shrMax / sm));
  G.wallMax = Math.round(G.wallMax * modeMul('wallHp')); const hd = modeMul('heroDmg'), hh = modeMul('heroHp'); G.heroK = (G.heroK || 1) * hd; for (const h of G.heroes) { h.max *= hh; h.hp = h.max; }
  if (P.noTowers) G.noTw = 1; }
/* 낮/밤 사이 */
function modeNight() { const M = G && G.md; if (!M) return; if (M.nightGen) { let d = null; try { d = M.nightGen(G, G.night); } catch (e) { modeErr('nightGen', e); } if (d && d.length) { NIGHTS[G.night] = d; while (NIGHTS.length < G.night + 2) NIGHTS.push(d); } }
  if (M.bossOf) { try { const k = M.bossOf(G); if (k && SG.BOSS[k]) G.bossKey = k; } catch (e) { modeErr('bossOf', e); } } }
/* 매 프레임: 사당 최저·낮 시간·우두머리가 받은 피해(불사 우두머리 포함)·위쪽 띠 글 */
function modeTick(dt) { if (!G || !G.md) return; const st = G.st; st.shrMin = Math.min(st.shrMin == null ? 100 : st.shrMin, Math.max(0, G.shr / G.shrMax * 100)); if (G.phase === 'day') st.dayT = (st.dayT || 0) + dt;
  for (const e of G.en) if (!e.dead && (e.immortal || EN(e.k).boss)) { if (e.mdHp == null) e.mdHp = e.hp; if (e.hp < e.mdHp) { st.bossDmg += e.mdHp - e.hp; (st.bossBy = st.bossBy || {})[e.k] = ((st.bossBy || {})[e.k] || 0) + (e.mdHp - e.hp); } if (e.immortal && e.hp < e.max * .5) e.hp = e.max; e.mdHp = e.hp; }
  G.mdHudT = (G.mdHudT || 0) - dt; if (G.mdHudT <= 0 && G.md.hud) { G.mdHudT = .25; let s = ''; try { s = G.md.hud(G) || ''; } catch (e) { modeErr('hud', e); } let el = document.getElementById('sgMdHud'); if (!el) { el = document.createElement('div'); el.id = 'sgMdHud'; el.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 50px);transform:translateX(-50%);z-index:25;pointer-events:none;font:bold 14px KZBody,sans-serif;color:#ffe9a8;background:rgba(15,20,35,.8);border:1px solid #c9a45a;border-radius:10px;padding:2px 10px;white-space:nowrap'; document.body.appendChild(el); } el.textContent = s; el.style.display = s ? '' : 'none'; } }
function modeHudOff() { const el = document.getElementById('sgMdHud'); if (el) el.style.display = 'none'; }
/* 적이 나올 때: 체력·걸음 곱 */
function modeSpawn(e) { if (!G || !G.md || !e) return; const P = G.mdP || {}, hk = (P.hp || 1) * modeMul('enemyHp', e), sk = modeMul('enemySpd', e); if (hk !== 1) { e.hp *= hk; e.max = (e.max || e.hp / hk) * hk; } if (sk !== 1 && e.sp) e.sp *= sk; }
/* 끝: 결과에 모드 이름·열쇠·점수 */
function modeRes(res) { const cfg = G.cfg || {}; try { jinRes(res); } catch (e) {} if (G.quit) { res.quit = 1; res.why = 'quit'; if (res.sg) res.sg.quit = 1; } if (!G.md) return; res.mode = cfg.mode; if (cfg.mdk != null) res.mdk = cfg.mdk; res.bossDmg = Math.round(G.st.bossDmg || 0); res.sgm = G.md.id; res.mdWhy = G.mdWhy || ''; res.sg.leak = G.st.leak | 0; res.sg.shrMin = Math.round(G.st.shrMin == null ? 100 : G.st.shrMin); res.sg.dayT = Math.round(G.st.dayT || 0);
  try { G.md.score && G.md.score(G, res); } catch (e) { modeErr('score', e); } modeHudOff(); }
/* 규칙 손잡이(api) 더하기 */
Object.assign(SGACT.api, {
  end: (r, why) => { if (!G || G.over) return; G.over = r === 'win' ? 'win' : 'lose'; G.overT = .5; G.mdWhy = why || ''; },
  openEntr: (c, r) => { if (!ENTR.some(e => e[0] === c && e[1] === r)) { ENTR = ENTR.concat([[c, r]]); recalc(); } return ENTR.length - 1; },
  setCell: (c, r, ch) => { const i = idx(c, r), v = { '.': 0, '#': 1, W: 1, o: 2, x: 3, '~': 4, '=': 5 }[ch]; if (v == null || i == null) return false; grid[i] = v; if (v === 1) G.whp[i] = G.wallMax; if (v !== 1) delete G.tw[i]; ui.layerDirty = 1; recalc(); return true; },
  spawnBoss: (k, o) => { o = o || {}; const e = spawn('boss', o.ei | 0); if (!e) return null; if (k && SG.BOSS[k]) e.bk = k; if (o.hp) { e.hp = e.max = o.hp; } if (o.immortal) e.immortal = 1; if (o.scale) e.scale = o.scale; if (o.spr) e.spr = o.spr; e.mdHp = e.hp; return e; },
  addCard: n => { G.mdCard = (G.mdCard | 0) + (n | 0 || 1); },
  st: () => G.st, nights: () => NIGHTS, night: () => G.night, phase: () => G.phase, gold: v => { if (v != null) G.gold = v; return G.gold; }
});

/* POL1 멈춤 창 '포기하고 나가기': 패배로 끝(결과 창 '포기하고 나감', 결과 why 'quit') */
function sgQuit() { if (!G || G.over) return false; G.quit = 1; G.loseWhy = 'quit'; G.paused = 0; G.over = 'lose'; G.overT = .2; log('quit'); return true; }

/* ---------- CV3-j GD3 장수 축성술(진법) 본편 이식 ----------
   출전 장수가 그 판의 성벽 전략을 정한다(65_구조재설계\GD3_성벽\설계.md 4·5절, 시제품 D jin_block.js).
   이순신(yisunsin) 학익진: 길 양옆이 성벽인 골목 3칸+ → 골목 안 적 지속 피해(20 + 30 x 날개 탑 수)
   을지문덕(eulji) 살수 둑: 낮에 길 칸 하나에 둑(날마다 새로) → 적이 둑 앞에 멈춰 두드림, 밤에 눌러 터뜨리면 둘레 물 피해·기절
   곽재우 의병(uibyeong) 매복: 세 면이 성벽인 막다른 빈 칸(길 옆) → 옆을 지나는 적 기습·멈춤
   축성술 장수가 없으면 '성벽 투석': 길에 붙은 성벽이 옆 적에게 돌을 던짐.
   1막 합류: 1~3장 이순신, 4~6장 +을지문덕, 7~10장 +곽재우. 축성술이 켜지면 탑 피해 -30%. */
const JINH = { yisunsin: { k: 'hakik', c: '#ff9a5a' }, eulji: { k: 'dam', c: '#6fb3ff' }, uibyeong: { k: 'amb', c: '#ff6a5a' } };
function jinAllow(id) { if (!G) return false; { const M = SG.MAPS && SG.MAPS[G.ch]; if (M && M.jinHero) return M.jinHero.includes(id); } if (G.ch > 10 || G.md) return !!JINH[id]; const a = G.ch <= 3 ? ['yisunsin'] : G.ch <= 6 ? ['yisunsin', 'eulji'] : ['yisunsin', 'eulji', 'uibyeong']; return a.includes(id); }
function jinHas(id) { return !!(G && G.jinOn && G.heroes.some(h => h.id === id && !h.ally) && jinAllow(id)); }
function jinAny() { return jinHas('yisunsin') || jinHas('eulji') || jinHas('uibyeong'); }
const jinW = (c, r) => c < 0 || c >= COLS || (r >= 0 && r < ROWS && (grid[idx(c, r)] === 1 || grid[idx(c, r)] === 2));
function jinStart() { if (!G || G.jinS) return; G.jinS = 1; if (window.__jinDiag) window.__jinDiag = G; const B = BOT() || {}; const M0 = (SG.MAPS && SG.MAPS[G.ch]) || {}; G.jinOn = !!(SG.JIN || (typeof location !== 'undefined' && /[?&]jin=1/.test(location.search || ''))) && !(B.nojin || (G.cfg && G.cfg.nojin) || M0.nojin);
  if (G.jinOn) { const g0 = grid.slice(); let ch = 0; for (const [c, r] of (M0.forest || [])) if (grid[idx(c, r)] === 0) { grid[idx(c, r)] = 2; ch = 1; } for (const [c, r] of (M0.water || [])) if (grid[idx(c, r)] === 0) { grid[idx(c, r)] = 4; ch = 1; } if (ch) { if (!pathOK(bfs())) for (let i = 0; i < grid.length; i++) grid[i] = g0[i]; recalc(); } }
  if (!G.jinOn) return; G.st.corMax = 0; G.st.nicheMax = 0; G.st.amb = 0; G.st.burst = 0; G.st.burstHit = 0; G.st.damLost = 0; G.st.corHit = 0; G.st.stone = 0;
  /* 1막 1~10장: 그 장의 축성술 장수가 하나도 없으면 첫 칸을 체험 장수로 */
  if (G.jinOn && G.ch <= 10 && !(G.cfg && G.cfg.act > 1) && !G.md && G.heroes.length && !jinAny() && !B.nojinHero) { const id = G.ch <= 3 ? 'yisunsin' : G.ch <= 6 ? 'eulji' : 'uibyeong'; try { const h = mkHero(id, null); h.trial = 1; G.heroes[0] = h; } catch (e) {} }
  if (jinAny()) { G.twK = (G.twK || 1) * (SG.JINTW || .73); G.jinRg = SG.JINRG || .8; G.heroK = (G.heroK || 1) * .75; } G.jinD = 1; G.dams = {}; }
function jinCalc() { const vis = pathVis(), J = { vis, cor: new Uint8Array(COLS * ROWS), comps: [], niche: [], open: {}, corN: 0, adj: 0 }; for (let i = 0; i < grid.length; i++) { if (!vis[i]) continue; const c = i % COLS, r = (i / COLS) | 0; for (const [dx, dy] of D4) if (c + dx >= 0 && c + dx < COLS && jinW(c + dx, r + dy)) { J.adj++; break; } }
  if (jinHas('yisunsin')) { const cand = new Uint8Array(COLS * ROWS); for (let i = 0; i < grid.length; i++) { if (!vis[i]) continue; const c = i % COLS, r = (i / COLS) | 0; if ((jinW(c - 1, r) && jinW(c + 1, r)) || (jinW(c, r - 1) && jinW(c, r + 1))) cand[i] = 1; }
    const seen = new Uint8Array(COLS * ROWS); for (let i0 = 0; i0 < grid.length; i0++) { if (!cand[i0] || seen[i0]) continue; const comp = [i0]; seen[i0] = 1; for (let h = 0; h < comp.length; h++) { const i = comp[h], c = i % COLS, r = (i / COLS) | 0; for (const [dx, dy] of D4) { const nc = c + dx, nr = r + dy; if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue; const j = idx(nc, nr); if (cand[j] && !seen[j]) { seen[j] = 1; comp.push(j); } } }
      if (comp.length >= 3) { J.comps.push({ cells: comp, tw: 0 }); comp.forEach(i => J.cor[i] = J.comps.length); J.corN += comp.length; } }  J.half = 0; for (let i = 0; i < grid.length; i++) { if (!vis[i] || cand[i]) continue; const c = i % COLS, r = (i / COLS) | 0; const e0 = (x, y) => x >= 0 && y >= 1 && x < COLS && y < ROWS - 1 && grid[idx(x, y)] === 0 && !vis[idx(x, y)]; if ((jinW(c - 1, r) && e0(c + 1, r)) || (jinW(c + 1, r) && e0(c - 1, r)) || (jinW(c, r - 1) && e0(c, r + 1)) || (jinW(c, r + 1) && e0(c, r - 1))) J.half++; } }
  if (jinHas('uibyeong')) for (let i = 0; i < grid.length; i++) { if (grid[i] !== 0 || vis[i]) continue; const c = i % COLS, r = (i / COLS) | 0; if (r < 1 || r >= ROWS - 1) continue; let w = 0, open = -1; for (const [dx, dy] of D4) { const nc = c + dx, nr = r + dy; if (jinW(nc, nr)) w++; else if (passable(nc, nr) && vis[idx(nc, nr)]) open = idx(nc, nr); } if (w === 3 && open >= 0) { J.niche.push(i); J.open[i] = open; } }
  return J; }
function jinGet() { if (!G || !G.jinOn) return null; if (G.jinD || !G.jin) { G.jinD = 0; G.jin = jinCalc(); G.st.corMax = Math.max(G.st.corMax || 0, G.jin.corN); G.st.nicheMax = Math.max(G.st.nicheMax || 0, G.jin.niche.length); G.nicheCd = G.nicheCd || {}; } return G.jin; }
function jinTry(cells, c, r) { const save = cells.map(([x, y]) => grid[idx(c + x, r + y)]); cells.forEach(([x, y]) => grid[idx(c + x, r + y)] = 1); const f0 = FLOW; FLOW = bfs(); const J = jinCalc(); cells.forEach(([x, y], k) => grid[idx(c + x, r + y)] = save[k]); FLOW = f0; return J; }
function jinScore(cells, c, r) { const stone = !jinAny(); if (!stone && !jinHas('yisunsin') && !jinHas('uibyeong')) return 0; const J = jinTry(cells, c, r), J0 = jinGet() || { corN: 0, niche: [] }; const W = SG.JINW || [25, 30, 4]; G.st.jsN = (G.st.jsN || 0) + 1; if (J.corN !== J0.corN || J.niche.length !== J0.niche.length) G.st.jsNZ = (G.st.jsNZ || 0) + 1; return (J.corN - J0.corN) * W[0] + (J.niche.length - J0.niche.length) * W[1] + ((jinHas('yisunsin') || stone) ? (J.adj - (J0.adj || 0)) * (W[2] || 0) : 0) + (jinHas('yisunsin') && J.half != null && J0.half != null && ((J.half !== J0.half && (G.st.jsHalf = (G.st.jsHalf || 0) + 1)), 1) ? (J.half - J0.half) * (SG.JHALF != null ? SG.JHALF : 8) : 0); }
let JGK = '', JGV = '';
function jinGain(cells, c, r) { const k = [c, r, JSON.stringify(cells), G.st.pieces, G.st.broken].join('|'); if (k === JGK) return JGV; JGK = k; const J0 = jinGet(); if (!J0) return (JGV = ''); const J = jinTry(cells, c, r), out = [];
  if (jinHas('yisunsin') && J.corN !== J0.corN) out.push(T('jinHakN', (J.corN > J0.corN ? '+' : '') + (J.corN - J0.corN)));
  if (jinHas('uibyeong') && J.niche.length !== J0.niche.length) out.push(T('jinAmbN', (J.niche.length > J0.niche.length ? '+' : '') + (J.niche.length - J0.niche.length)));
  return (JGV = out.join(' · ')); }
/* 적 상성: EN.jinRes = { hakik, dam, amb } */
function jhurt(e, v, col, k) { const R0 = EN(e.k).jinRes; if (R0 && R0[k] != null) v *= R0[k]; if (v > 0) hurt(e, v, col); return v; }
/* 둑 */
const DAMHP = () => 600 + 160 * ((G && G.night) || 0);
function damList() { return Object.keys(G.dams || {}).map(Number); }
function damPut(i) { if (!jinHas('eulji') || G.phase !== 'day') return false; const vis = jinGet().vis; if (!vis[i] || !passable(i % COLS, (i / COLS) | 0)) { hint(T('jinDamOff'), 2); return false; } G.dams = {}; G.dams[i] = DAMHP(); G.damDay = G.night; G.st.damPut = (G.st.damPut || 0) + 1; snd('place'); burst(cx(i % COLS), cy((i / COLS) | 0), '#9fd0ff', 10); hint(T('jinDamSet'), 3); ui.layerDirty = 1; return true; }
function damBreak(i) { delete G.dams[i]; burst(cx(i % COLS), cy((i / COLS) | 0), '#6fb3ff', 12); G.st.damLost++; snd('crash'); for (const e of G.en) e.dHold = 0; hint(T('jinDamLost'), 3); log('damLost'); }
function burstDam() { const L = damList(); if (!L.length || G.phase !== 'night') return false; const near = e => L.some(i => Math.hypot(e.x - cx(i % COLS), e.y - cy((i / COLS) | 0)) < 130); const hit = G.en.filter(e => !e.dead && groundEn(e) && (e.dHold > 0 || near(e))); const n = hit.length, s0 = SRC, lv = jinLv('eulji');
  const J1 = jinGet(), ys = jinHas('yisunsin') && J1 && J1.comps.length; if (ys) { const S = new Set(hit); for (const e of G.en) if (!e.dead && groundEn(e) && !S.has(e) && J1.cor[idx(e.c, e.r)]) { S.add(e); e.jFlow = 1; } hit.length = 0; S.forEach(e => hit.push(e)); }
  SRC = 'jin'; for (const e of hit) { const fk = e.jFlow ? .6 : 1; e.jFlow = 0; jhurt(e, fk * 1600 * (SG.DAMK || 1) * lv * (1 + .3 * G.night) * (1 + .08 * Math.min(25, n)), '#9fd0ff', 'dam'); if (!EN(e.k).boss) e.stun = 1.6; e.dHold = 0; } SRC = s0;
  for (const i of L) { const x = cx(i % COLS), y = cy((i / COLS) | 0); burst(x, y, '#9fd0ff', 18); fx({ k: 'pillar', x, y, t: 0, life: .6 }); } G.dams = {}; G.shake = .35; snd('boom'); G.st.burst++; G.st.burstHit += hit.length; if (ys) { G.st.inyeon = (G.st.inyeon || 0) + 1; for (const cp of J1.comps) cp.hit = .8; } log('damBurst', n); emit('skill', { id: 'dam', x: cx(L[0] % COLS), y: cy((L[0] / COLS) | 0), n }); hint(T('jinBurst', hit.length) + (ys ? ' · ' + T('jinInyeon') : ''), 2.5); return true; }
function jinLv(id) { const h = G.heroes.find(q => q.id === id); return (SG.JINK || 1.6) * (h ? Math.min(1.8, h.k || 1) : 1); }
/* 밤 효과 */
function jinTick(dt) { if (!G || !G.jinOn || G.phase !== 'night') return; const J = jinGet(); if (!J) return; const s0 = SRC; SRC = 'jin';
  if (!jinAny()) { G.stoneT = (G.stoneT || 0) - dt; if (G.stoneT <= 0) { G.stoneT = .5; for (const e of G.en) { if (e.dead || !groundEn(e)) continue; let w = 0; for (const [dx, dy] of D4) if (grid[idx(e.c + dx, e.r + dy)] === 1 && e.c + dx >= 0 && e.c + dx < COLS) w++; if (w) { const v = 3 * w * (1 + .15 * G.night) * .5; hurt(e, v, '#c9b28a'); G.st.stone += v; } } } }
  const lv = jinLv('yisunsin');
  for (let ci = 0; ci < J.comps.length; ci++) { const cp = J.comps[ci]; if (!cp.twT || G.t - cp.twT > 1) { cp.twT = G.t; const S = new Set(); for (const i of cp.cells) { const c = i % COLS, r = (i / COLS) | 0; for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) { const cc = c + xx, r2 = r + yy; if (cc < 0 || cc >= COLS || r2 < 0 || r2 >= ROWS) continue; const j = idx(cc, r2); if (G.tw[j] && !G.tw[j].plan) S.add(j); if (G.heroes.some(h => h.id === 'yisunsin' && h.cell === j && !(h.dead > 0))) S.add('ys'); } } cp.tw = S.size; }
    const dps = (100 + 90 * Math.min(7, cp.tw)) * lv * (1 + .12 * G.night); cp.hit = Math.max(0, (cp.hit || 0) - dt);
    for (const e of G.en) { if (e.dead || !groundEn(e)) continue; if (J.cor[idx(e.c, e.r)] === ci + 1) { G.st.corHit += jhurt(e, dps * dt * (e.dHold > 0 ? 1.5 : 1), '#ff9a5a', 'hakik'); cp.hit = .3; } } }
  const la = jinLv('uibyeong');
  for (const n of J.niche) { G.nicheCd[n] = (G.nicheCd[n] || 0) - dt; if (G.nicheCd[n] > 0) continue; const o = J.open[n]; if (o == null) continue; const ox = cx(o % COLS), oy = cy((o / COLS) | 0);
    const e = G.en.find(e => !e.dead && groundEn(e) && Math.hypot(e.x - ox, e.y - oy) < 38); if (!e) continue;
    jhurt(e, 480 * la * (1 + .3 * G.night), '#ff5a5a', 'amb'); if (!EN(e.k).boss) e.stun = Math.max(e.stun || 0, 1.2); G.nicheCd[n] = .9; G.st.amb++; burst(e.x, e.y - 30, '#ff6a5a', 6); (G.ambT = G.ambT || {})[n] = .4; snd('hit'); }
  if (G.ambT) for (const k in G.ambT) G.ambT[k] -= dt;
  /* 둑: 위에 선 적은 멈춰 두드림 */
  for (const i of damList()) { let dmg = 0; for (const e of G.en) { if (e.dead || !groundEn(e)) continue; if (idx(e.c, e.r) === i || (Math.hypot(e.x - cx(i % COLS), e.y - cy((i / COLS) | 0)) < CS * .55)) { e.dHold = .15; dmg += (EN(e.k).siege ? 2 : 1) * (10 + 3 * G.night) * (e.horde || 1); } } G.dams[i] -= dmg * dt; if (G.dams[i] <= 0) damBreak(i); }
  SRC = s0;
  if (BOT() && jinHas('eulji') && damList().length) { const held = G.en.filter(e => !e.dead && e.dHold > 0).length, i0 = damList()[0]; if (held >= (SG.JINBH || 3) || (held >= 2 && G.dams[i0] < DAMHP() * .5)) burstDam(); } }
/* 봇: 낮에 둑 자리 — 길 칸 중 탑 가깝고 입구에서 먼 곳 */
function botDam() { if (!jinHas('eulji') || G.phase !== 'day' || (damList().length && G.damDay === G.night)) return; const B = BOT() || {}; if (SG.NODAMBOT && !B.wr) return; const vis = jinGet().vis; const L = []; for (let i = 0; i < grid.length; i++) if (vis[i] && passable(i % COLS, (i / COLS) | 0) && grid[i] !== 5) L.push(i); if (!L.length) return;
  if (B.wr) { damPut(L[(R() * L.length) | 0]); return; } let best = L[0], bs = -1; for (const i of L) { const c = i % COLS, r = (i / COLS) | 0; let tn = 0; for (let yy = -2; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) { const j = idx(c + xx, r + yy); if (c + xx >= 0 && c + xx < COLS && r + yy >= 0 && r + yy < ROWS && G.tw[j]) tn++; } const J2 = jinGet(), cr = J2.cor[i] ? 30 : 0, fl = FLOW[i] >= 0 ? Math.min(30, FLOW[i]) : 0, s = Math.min(vis[i], 2) * 20 + Math.min(tn, 4) * 8 + fl * 1.5 + cr + R() * 3 - ((G.fogTop || (FEAT().fog ? 3 : 0)) && r <= (G.fogTop || 3) ? 80 : 0) - (tn ? 0 : 40); if (s > bs) { bs = s; best = i; } } damPut(best); }
/* 판 누르기: 둑 고른 상태면 길 칸에 놓기 */
function jinTap(p) { if (!G || G.phase !== 'day') return false; const i = cellAt(p.x, p.y); if (G.damPlan != null && i === G.damPlan && !G.damPick) { damDragStart(null, i); return true; } if (!G.damPick) return false; G.damPick = 0; jinBtn(); if (i == null || i < 0) return true; damPlanSet(i); return true; }
/* 둑 끌어 놓기·계획·확정: 단추에서 끌어 길 칸에 놓으면 '계획'(점선), 판 위 계획 둑은 끌어 옮기거나 판 밖으로 빼기, 밤 시작 때 확정 */
function damDragStart(ev, from) { if (!G || G.phase !== 'day' || !jinHas('eulji')) return; ui.damDrag = { x0: ev ? ev.clientX : null, y0: ev ? ev.clientY : null, moved: 0, from }; addEventListener('pointermove', damDragMove); addEventListener('pointerup', damDragEnd, { once: true }); }
function damDragMove(ev) { const d = ui.damDrag; if (!d) return; if (d.x0 == null) { d.x0 = ev.clientX; d.y0 = ev.clientY; } if (Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) > 8) d.moved = 1; d.p = wpos(ev); }
function damDragEnd(ev) { removeEventListener('pointermove', damDragMove); const d = ui.damDrag; ui.damDrag = null; if (!d || !G || G.phase !== 'day') return; if (!d.moved) { if (d.from == null) { G.damPick = !G.damPick; if (G.damPick) hint(T('jinDamPick'), 3); jinBtn(); } return; }
  const r = ui.cv.getBoundingClientRect(), out = ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom, p = wpos(ev), i = cellAt(p.x, p.y); if (out || i == null || i < 0) { if (d.from != null) { G.damPlan = null; hint(T('jinDamOut'), 2); snd('fix'); } return; } if (!damPlanSet(i) && d.from != null) G.damPlan = d.from; }
function damPlanSet(i) { if (!jinHas('eulji') || G.phase !== 'day') return false; const vis = jinGet().vis; if (!vis[i] || !passable(i % COLS, (i / COLS) | 0)) { hint(T('jinDamOff'), 2); return false; } G.damPlan = i; snd('place'); hint(T('jinDamPlan'), 3); ui.layerDirty = 1; return true; }
function damCommit() { if (G && G.damPlan != null && G.phase === 'day') { const i = G.damPlan; G.damPlan = null; damPut(i); } }
function jinBtn() { let b = document.getElementById('sgJinB'); const on = G && !G.over && jinHas('eulji') && (G.phase === 'day' || (G.phase === 'night' && damList().length)); if (!b) { if (!on) return; b = document.createElement('div'); b.id = 'sgJinB'; b.className = 'sgB s'; b.style.cssText = 'position:fixed;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 214px);z-index:22;height:44px;min-width:84px;font-size:14px;background:linear-gradient(180deg,#bfe3ff,#5aa8ef);color:#062a4a'; b.onclick = ev => { ev.stopPropagation(); if (!G) return; if (G.phase === 'night') { burstDam(); jinBtn(); } }; b.onpointerdown = ev => { ev.stopPropagation(); if (G && G.phase === 'day') damDragStart(ev, null); }; b.style.touchAction = 'none'; document.body.appendChild(b); }
  b.style.display = on ? '' : 'none'; if (!on) return; const t = G.phase === 'night' ? T('jinBurstB') : (G.damPick ? '… ' : '') + T('jinDamB'); if (b.textContent !== t) b.textContent = t; b.style.outline = G.damPick ? '3px solid #fff' : ''; }
/* 그리기 */
function jinDraw(day) { if (!G || !G.jinOn) { const b = document.getElementById('sgJinB'); if (b) b.style.display = 'none'; return; } const J = jinGet(); jinBtn(); if (!J) return;
  for (const cp of J.comps) { const a = .14 + .08 * Math.sin(G.t * 4) + (cp.hit > 0 ? .15 : 0); ctx.fillStyle = 'rgba(255,140,70,' + a + ')'; for (const i of cp.cells) ctx.fillRect((i % COLS) * CS + 3, GY + ((i / COLS) | 0) * CS + 3, CS - 6, CS - 6); const i0 = cp.cells[0]; txt(T('jinHakT', cp.cells.length, cp.tw | 0), Math.max(62, Math.min(W - 62, cx(i0 % COLS))), cy((i0 / COLS) | 0) - 6, '#ffd2a8', 13); }
  for (const n of J.niche) { const c = n % COLS, r = (n / COLS) | 0, hit = G.ambT && G.ambT[n] > 0; ctx.fillStyle = hit ? 'rgba(255,90,70,.55)' : 'rgba(60,90,40,.55)'; ctx.beginPath(); ctx.ellipse(cx(c), cy(r) + 8, 22, 10, 0, 0, 7); ctx.fill(); txt(T('jinAmbT'), cx(c), cy(r) - 4, '#ffb0a0', 12);
    if ((G.nicheCd[n] || 0) > 0 && !day) { ctx.strokeStyle = 'rgba(255,90,90,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx(c), cy(r) - 22, 7, -Math.PI / 2, -Math.PI / 2 + 6.28 * (1 - G.nicheCd[n] / 1.5)); ctx.stroke(); } }
  for (const i of damList()) { const c = i % COLS, r = (i / COLS) | 0, x = c * CS, y = GY + r * CS; ctx.fillStyle = 'rgba(70,130,200,.5)'; ctx.fillRect(x, y + 6, CS, CS - 6); ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.fillRect(x + 4 + k * CS / 4.3, y - 4, CS / 6, CS - 6); ctx.strokeRect(x + 4 + k * CS / 4.3, y - 4, CS / 6, CS - 6); }
    const p = Math.max(0, G.dams[i] / DAMHP()); ctx.fillStyle = '#3A2418'; ctx.fillRect(x + 6, y - 14, CS - 12, 7); ctx.fillStyle = p < .35 ? '#E0482F' : '#6fb3ff'; ctx.fillRect(x + 7, y - 13, (CS - 14) * p, 5); if (!day) txt(T('jinTapBurst'), cx(c), y - 22, '#cfe8ff', 12); }
  /* 둑 계획(점선)·끄는 중 */
  if (day && G.damPlan != null && !(ui.damDrag && ui.damDrag.from === G.damPlan && ui.damDrag.moved)) { const c = G.damPlan % COLS, r = (G.damPlan / COLS) | 0; ctx.save(); ctx.setLineDash([6, 5]); ctx.lineDashOffset = -(performance.now() / 60) % 11; ctx.strokeStyle = '#9fd0ff'; ctx.lineWidth = 3; ctx.strokeRect(c * CS + 3, GY + r * CS + 3, CS - 6, CS - 6); ctx.restore(); ctx.fillStyle = 'rgba(70,130,200,.3)'; ctx.fillRect(c * CS + 4, GY + r * CS + 4, CS - 8, CS - 8); txt(T('jinPlanT'), cx(c), cy(r) - CS * .55, '#cfe8ff', 12); }
  if (day && ui.damDrag && ui.damDrag.moved && ui.damDrag.p) { const p = ui.damDrag.p, i = cellAt(p.x, p.y), okc = i != null && i >= 0 && jinGet().vis[i] && passable(i % COLS, (i / COLS) | 0); if (i != null && i >= 0) { ctx.fillStyle = okc ? 'rgba(110,180,255,.45)' : 'rgba(224,72,47,.45)'; ctx.fillRect((i % COLS) * CS + 2, GY + ((i / COLS) | 0) * CS + 2, CS - 4, CS - 4); } ctx.fillStyle = '#8a5a2b'; ctx.fillRect(p.x - 18, p.y - 30, 36, 22); txt(T('jinDamB'), p.x, p.y - 38, '#fff', 12); }
  /* 조각 미리보기 한 줄 */
  if (day && G.ghost && G.pieces.length && G.cur >= 0 && (jinHas('yisunsin') || jinHas('uibyeong'))) { const cells = rot(SHAPES[G.pieces[G.cur]], G.rotN); if (canPlace(cells, G.ghost.c, G.ghost.r) !== false) { const s = jinGain(cells, G.ghost.c, G.ghost.r); if (s) txt(s, cx(G.ghost.c + 1), cy(G.ghost.r) - CS * .9, '#ffe7a0', 16); } } }
function jinRes(res) { if (!G || !G.jinOn) return; const st = G.st; res.sg.jin = { hak: jinHas('yisunsin') ? st.corMax | 0 : null, amb: jinHas('uibyeong') ? st.amb | 0 : null, niche: st.nicheMax | 0, burst: st.burst | 0, burstHit: st.burstHit | 0, damLost: st.damLost | 0, corHit: Math.round(st.corHit || 0), stone: Math.round(st.stone || 0), jinDmg: Math.round(G.dmg.jin || 0) };
  if (window.SG_RESULT) window.SG_RESULT.jin = res.sg.jin; }
function jinLine() { if (!G || !G.jinOn) return ''; const st = G.st, L = []; if (jinHas('yisunsin')) L.push(T('jinEndHak', st.corMax | 0)); if (jinHas('uibyeong')) L.push(T('jinEndAmb', st.amb | 0)); if (jinHas('eulji')) L.push(T('jinEndDam', st.burst | 0, st.burstHit | 0)); return L.join(' · '); }

/* 봇 조각 자리: 길이 점수가 높은 후보만 축성술 점수(비용 줄이기) */
function jinScoreQ(cells, c, r, L) { if (G) G.st.jq0 = (G.st.jq0 || 0) + 1; if (!G || !G.jinOn || !BOT() || (jinAny() && !jinHas('yisunsin') && !jinHas('uibyeong'))) return 0; const pk = G.st.pieces + ':' + G.night; if (G.jqK !== pk) { G.jqK = pk; G.jqL = 0; } if (L < (G.jqL || 0) - 12) return 0; G.jqL = Math.max(G.jqL || 0, L); G.st.jqLmax = Math.max(G.st.jqLmax || 0, L); G.st.jqLmin = Math.min(G.st.jqLmin == null ? 1e9 : G.st.jqLmin, L); return jinScore(cells, c, r); }

/* ---------- CV3-k FEEL3 R1 큰 물결 · R2 기술 범위/연쇄/불장판 ----------
   R1: 둘째 밤부터 밤마다 가장 약한 땅 무리 하나를 40~80마리 '큰 물결'로 — 한 마리 체력 25~35%, 무리 총 체력은 그대로. 엽전·처용무도 같은 비율.
   R2: 기술 범위 x1.35(SG.SKR), 벼락은 맞은 적마다 3번(진화 4번) 튐, 화륜은 넓은 불장판을 남김. 끄기: SG.NOHORDE / SG.NOSKR / SG.NOCHAIN / SG.NOFIRE */
function hordePrep() { G.hordeN = 0; if (!G || SG.NOHORDE || G.night < (SG.HORDE0 != null ? SG.HORDE0 : Math.max(1, (NIGHTS.length || 5) - 1)) || !G.spawns) return; let best = null;
  for (const s of G.spawns) { const d = EN(s.k); if (s.k === 'boss' || d.boss || d.fly || d.ghost || d.siege || d.summon || d.shoot || s.n < 6) continue; if (!best || d.hp < EN(best.k).hp || (d.hp === EN(best.k).hp && s.n > best.n)) best = s; }
  if (!best) return; const n0 = best.n, N = Math.max(40, Math.min(80, Math.round(n0 / .3))), m = Math.max(.25, Math.min(.35, n0 / N));
  best.n = N; best.horde = m; best.b = Math.max(best.b || 1, SG.HRDB || 8); best.gap = SG.HRDG || .35; best.t = (best.t || 0) + 2.5; G.hordeN = N; }
function hordeEmit(s) { const E0 = ENTR[s.ei] || ENTR[0] || [0, 0]; const x = cx(E0[0]), y = GY; emit('horde', { n: G.hordeN, ei: s.ei, x, y, k: s.k }); hint(T('feelHorde', G.hordeN), 2.5); G.shake = Math.max(G.shake, .25); snd('boss'); G.st.horde = (G.st.horde || 0) + 1; }
function skA(s) { const A0 = SG.ARCH[s.arch]; if (SG.NOSKR) return A0; const A = Object.assign({}, A0); if (A.r) A.r *= (SG.SKR || 1.15); const dk = SG.SKD || 1; if (A.dmg) A.dmg *= dk; if (A.dps) A.dps *= dk; return A; }
function boltChain(e0, dmg, n, gm) { if (!e0) return; let cur = e0, v = dmg * (SG.CHK || .1); const hit = new Set([e0]);
  for (let i = 0; i < n; i++) { let o = null, bd = 120; for (const q of G.en) { if (q.dead || hit.has(q)) continue; const dd = Math.hypot(q.x - cur.x, q.y - cur.y); if (dd < bd) { bd = dd; o = q; } } if (!o) break;
    hurt(o, v * (EN(o.k).ghost ? (gm || 1) : 1), '#ffe27a'); o.slow = Math.max(o.slow || 0, 1); fx({ k: 'beam', x: cur.x, y: cur.y - 30, x2: o.x, y2: o.y - 30, t: 0, life: .22, col: '255,230,120', w: 3 }); hit.add(o); cur = o; v *= .8; } }
/* POL1 요청: 탑 강화 단계 겉모습(새 그림 없이) — 받침 띠 동·은·금, 3단계 금 깃발·빛 */
const TIERC = ['#b0703c', '#d9e0e8', '#f5c542'];
function twTierBase(x, y, lv) { if (SG.NOTIER) return; const c = TIERC[Math.min(3, lv) - 1]; ctx.save(); ctx.globalAlpha = .9; ctx.fillStyle = c; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + 12, 26 + 3 * lv, 9 + lv, 0, 0, 7); ctx.fill(); ctx.stroke();
  if (lv >= 2) { ctx.globalAlpha = .55; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x - 8, y + 9, 8, 2.5, 0, 0, 7); ctx.fill(); } ctx.restore(); }
function twTierTop(x, y, h, lv, s) { if (SG.NOTIER || lv < 3) return; gimg(glowImg('255,214,90', 40), x - 34, y - h * .95 - 20, 68, 44, .45 + .2 * Math.sin(G.t * 3)); ctx.save(); ctx.fillStyle = '#F5B731'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 1.5; const fx0 = x - 18 * s, fy0 = y - h * .9; ctx.fillRect(fx0 - 2.5, fy0, 2.5, 26); ctx.beginPath(); ctx.moveTo(fx0 - 2.5, fy0); ctx.lineTo(fx0 - 20 - Math.sin(G.t * 6 + 1) * 2, fy0 + 6); ctx.lineTo(fx0 - 2.5, fy0 + 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
/* 부모 지시: 시원함을 성벽 전략과 묶기 — 축성술 모양 칸(학익진 골목·매복 입구·둑에 막힌 적) 안 적에게 기술 피해 x1.5(SG.JSK) */
function jinSkK(e) { const J = G && G.jinOn && G.jin; if (!J) return 1; if (e.dHold > 0) return SG.JSK || 1.5; const i = idx(e.c, e.r); if (J.cor[i]) return SG.JSK || 1.5; if (!J.os) J.os = new Set(Object.values(J.open)); return J.os.has(i) ? (SG.JSK || 1.5) : 1; }
/* 지표: 0.6초 안에 10마리 이상 쓰러짐(한꺼번에) 횟수 — st.mk10, 마지막 밤 st.mk10L */
function mkTick() { if (!G) return; const t = G.t; (G.kbL = G.kbL || []).push(t); while (G.kbL.length && t - G.kbL[0] > .6) G.kbL.shift(); if (G.night >= (NIGHTS.length || 5) - 1 && G.kbL.length > (G.st.mkMax || 0)) G.st.mkMax = G.kbL.length; if (G.kbL.length >= 10 && !G.kbOn) { G.kbOn = 1; G.st.mk10 = (G.st.mk10 || 0) + 1; if (G.night >= (NIGHTS.length || 5) - 1) G.st.mk10L = (G.st.mk10L || 0) + 1; emit('multiKill', { n: G.kbL.length }); } if (G.kbL.length < 5) G.kbOn = 0; }


/* ---------- 그림(기존 그림만 다시 씀). 바닥·성벽 층 캐시, 자동 품질(q 0~2), 작은 그림판(_s) 먼저 → 판 시작 뒤 큰 그림(원본)으로 바꿔 끼움(SHARP1 방식) ---------- */
const IM = {}, MAN = {};
function im(src, st) { if (IM[src]) return IM[src]; const i = new Image(); i.decoding = 'async'; IM[src] = i;
  i.onload = () => { const done = () => { i._ok = 1; if (!/_(walk|atk|idle|die|run|hit|cast)/.test(src)) (ui.warm || (ui.warm = [])).push(i); /* 큰 캐릭터 그림판은 데우지 않음(모음 그림이 다른 줄에서 풂) */ if (st) { GROUND = null; ui.layerDirty = 1; } }; if (i.decode) i.decode().then(done, done); else done(); };
  i.onerror = () => { i._bad = 1; };
  try { if (window.__ld2 && window.__ld2.boost) window.__ld2.boost([src], 0); } catch (e) {} i.src = src; return i; }
const ok = i => i && i._ok && i.naturalWidth > 0;
function loadMan() { if (ui.manOk) return; const P = window.__kzManP || fetch('sprites/manifest.json').then(r => r.json()); Promise.resolve(P).then(m => { if (m && typeof m === 'object') { Object.assign(MAN, m); let m4on = true; try { m4on = localStorage.getItem('kz_nomot4') !== '1' && !/[?&]nomot4=1/.test(location.search); } catch (e) {} if (m4on && window.__kzCQ !== false) for (const k in m) if (m[k] && m[k].cq) { const o = Object.assign({}, m[k], m[k].cq); delete o.cq; MAN[k] = o; } /* MOT4-cq */ ui.manOk = 1; preload(ui.pch, ui.phs); } }).catch(() => {}); }
const PICS = ['sprites/shrine.png', 'sprites/gate.png', 'sprites/props/jangseung.png', 'sprites/guard_phoenix.png', 'sprites/props/lantern.png', 'img/fx/proj_fan.webp', 'img/fx/proj_arrow.webp', 'img/fx/vfx_explode.webp', 'img/fx/vfx_dust.webp', 'img/fx/vfx_holy.webp', 'img/fx/vfx_soul.webp', 'img/fx/vfx_zap.webp', 'img/fx/vfx_fire.webp'];
const twPic = k => { const D = SG.TW[k]; return D.pic || 'sprites/' + ((MAN[D.spr] && MAN[D.spr].src) || D.spr + '.png'); };
/* 미리 받기: 판 시작 전(준비 창·타이틀 뒤)부터. ch 장의 바닥·탑·적·우두머리·장수·처용 그림 */
function preload(ch, heroSprs) { ch = ch || (G && G.ch) || 1; const th = SG.THEME[SG.themeOf(ch)] || SG.THEME.village; PICS.forEach(s => im(s, 1)); im('img/ground/ui5_' + SG.themeOf(ch) + '.webp?v=1', 1);
  th.top.concat(th.bot, [th.rock]).forEach(n => im('sprites/props/' + n + '.png', 1));
  if (!ui.manOk) return; for (const k of SG.TWO) if ((SG.TW[k].ch || 1) <= Math.max(ch, (G && G.twMax) || 0)) { im(twPic(k)); if (SG.TW[k].barrel) im('sprites/' + SG.TW[k].barrel + '.png'); }
  const NN = SG.NIGHTS[ch] || [], ks = new Set(); NN.forEach(n => n.forEach(s => { if (s[1] !== 'boss') { const E0 = SG.EN[s[1]]; ks.add(((E0 && E0.spr) || s[1]) + (E0 && E0.tint ? '#' + E0.tint : '')); if (E0 && E0.nest) ks.add(E0.nest[0]); } })); ['yangban'].forEach(k => ks.add(k)); { const BS = SG.BOSS[SG.BOSSOF[ch]]; if (BS && BS.summon) ks.add(BS.summon[0]); if ((SG.BOSSX[ch] || {}).three) ks.add('zplague'); }
  const C = (window.JZD && JZD.CHAPTERS && JZD.CHAPTERS[ch - 1]) || {}; const keys = ['player', SG.BOSSOF[ch] || C.boss || 'mujang', 's_archer', 's_spear'].concat([...ks], heroSprs || (G ? G.heroes.map(h => h.spr) : []));
  const bigK = new Set(['player', bossSpr(SG.BOSSOF[ch] || C.boss || 'mujang')].concat(heroSprs || (G ? G.heroes.map(h => h.spr) : []))); for (const k of keys) needChar(k, bigK.has(k), /^s_/.test(k) ? ['idle', 'atk', 'walk'] : bigK.has(k) && k !== 'player' && !(SG.BOSS[k]) ? ['idle', 'atk', 'walk'] : ANIMS); }
/* 판 시작 뒤 3초부터 큰 그림(원본) 차례로 받기: 처용·장수·우두머리 먼저(메모리 적은 폰·낮은 품질은 안 함) */
function bigLoad() { return; /* CV2: 큰 원본 그림은 안 씀(모음 그림으로 대신) */ if (!ui.manOk || !G || ui.q < 2 || (navigator.deviceMemory && navigator.deviceMemory < 4) || BOT()) return; const keys = ['player', G.bossKey].concat(G.heroes.map(h => h.spr)); const L = [];
  for (const k of keys) { const s = MAN[k]; if (!s || !s.anims) continue; for (const a of ['idle', 'walk', 'atk']) if (s.anims[a] && s.anims[a].s) L.push('sprites/' + s.anims[a].src); }
  let n = 0; const go = () => { if (!G || n >= L.length) return; im(L[n++]); setTimeout(go, 350); }; setTimeout(go, 3000); }
let ctx = null;
/* 캐릭터 그리기(그리기 호출을 모은 곳 — WebGL 묶음 그리기로 바꾸는 자리) */
/* 캐릭터 모음 그림(아틀라스): 큰 그림판(걷기 25MB 등)을 그대로 쓰면 GPU 그림 기억이 넘쳐 밤마다 다시 올리며 멈춤(CV2 측정 659MB).
   → 장에 나오는 캐릭터·동작마다 4방향(아래·왼·위·오른)·프레임 절반·칸 150(장수·우두머리 190)으로 한 번 줄여 담고 원본은 놓아줌 */
const ATL = {}, AQ = []; let atlMB = 0;
const ANIMS = ['walk', 'atk', 'idle', 'die'];
function atlasId(key, an) { return key + '|' + an; }
function needAtlas(key, an, big) { const s = MAN[key.split('#')[0]]; if (!s) return; const A = s.anims && s.anims[an] ? s.anims[an] : (an === 'walk' || !s.anims ? (s.anims && s.anims.walk) || s : null); if (!A) return; const id = atlasId(key, an); if (ATL[id]) return; const path = 'sprites/' + (A.s || A.src); const o = ATL[id] = { path, A, s, big, tint: key.split('#')[1] }; AQ.push(id);
  /* 큰 그림판은 Image 로 받지 않고 blob → createImageBitmap(다른 줄에서 풀기) */
  const same = Object.values(ATL).find(q => q !== o && q.path === path && q.bmP); if (same) { o.bmP = same.bmP; o.bmP.then(b => { o.bm = b; }); return; }
  if (!window.createImageBitmap) { o.img = im(path); return; }
  o.bmP = fetch(path).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(bl => createImageBitmap(bl)).then(b => { o.bm = b; return b; }, () => { o.fail = 1; }); }
function buildAtlas(id) { const o = ATL[id]; if (!o || o.c) return true; if (o.fail) return true; const src = o.bm || (o.img && ok(o.img) ? o.img : null); if (!src) return false;
  const nW = src.width || src.naturalWidth, nH = src.height || src.naturalHeight, s = o.s, A = o.A, FR = A.frames || s.frames || 1, cs = nW / FR, rowsN = Math.max(1, Math.floor(nH / cs)), step = FR >= 8 && !(M4.on && o.big && FR <= 8) ? 2 : 1, /* MOT4-atk8 */ nf = Math.ceil(FR / step), CA = o.big ? 190 : 150, dirs = (s.dirs || 1) > 1 ? [0, 2, 4, 6] : [0];
  const c = document.createElement('canvas'); c.width = nf * CA; c.height = dirs.length * CA; const g = c.getContext('2d'); o.frames = []; dirs.forEach((rw, d) => { for (let j = 0; j < nf; j++) { g.drawImage(src, j * step * cs, (rw < rowsN ? rw : 0) * cs, cs, cs, j * CA, d * CA, CA, CA); o.frames[d * nf + j] = { c, sx: j * CA, sy: d * CA }; } });
  if (M4.on && o.big && FR <= 8 && nf > 2) try { o.hl = m4Head(g, CA, nf, dirs.length); (M4.hl || (M4.hl = {}))[o.path] = o.hl; } catch (e) { M4.hlErr = String(e); } /* MOT4-hl */ if (o.tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(' + o.tint + ',.42)'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; } o.c = c; o.CA = CA; o.nf = nf; o.step = step; o.FR = FR; o.nd = dirs.length; atlMB += c.width * c.height * 4 / 1e6; (ui.warm || (ui.warm = [])).push(c); /* 만들자마자 한 번 올려 둠 */
  /* 같은 그림판을 기다리는 다른 동작이 없으면 닫기 */ if (o.bm && !Object.values(ATL).some(q => q !== o && q.bmP === o.bmP && !q.c)) o.bm = null; return true; }
function atlasTick(n) { let k = 0, tries = 0; while (AQ.length && k < (n || 1) && tries++ < AQ.length) { const id = AQ[0]; if (buildAtlas(id)) { AQ.shift(); k++; } else AQ.push(AQ.shift()); } }
function needChar(key, big, anims) { for (const an of (anims || ANIMS)) needAtlas(key, an, big); }
function charImg(key, o) { const s = ui.manOk ? MAN[key.split('#')[0]] : null; if (!s) return null; let an = o.anim && s.anims && s.anims[o.anim] ? o.anim : 'walk', A = ATL[atlasId(key, an)];
  if (!A || !A.c) { if (!A) needChar(key, o.big); if (an !== 'walk') { A = ATL[atlasId(key, 'walk')]; an = 'walk'; } } return { s, A: A && A.c ? A : null }; }
/* MOT4 도리도리 막기(사용자: 처용·영웅이 머리·어깨를 흔듦): ① 보이는 방향 끈기 — 30도 넘게 달라야, 마지막으로 바꾼 뒤 0.5초 지나야 바꿈(90도 넘는 공격 시작은 바로), 공격 중엔 공격 시작 때 방향 그대로 ② 목표 끈기 — 지금 목표가 사거리 안이면 계속 그 적 ③ 싸우는 동안(공격 간격+0.35초) 공격 사이엔 대기 대신 공격 준비 칸(0번) — 대기↔공격 칸 오갈 때 머리가 15~40px 튀던 것 ④ 대기는 0번 칸 고정 + 발 기준 숨쉬기(머리 1px 안팎) ⑤ 처용·장수 공격 칸 8칸 다(4칸 건너뛰기로 머리 크게 튀던 것). 끄기 ?nomot4=1 (다시 켜기 ?nomot4=0) */
const M4 = (() => { let on = true; try { const q = location.search; if (/[?&]nomot4=1/.test(q)) localStorage.setItem('kz_nomot4', '1'); else if (/[?&]nomot4=0/.test(q)) localStorage.removeItem('kz_nomot4'); on = localStorage.getItem('kz_nomot4') !== '1'; } catch (e) {} return { on, HOLD: .5, DEG: 30 * Math.PI / 180, BIG: Math.PI / 2, RDY: .35, BR: .012 }; })(); window.__kzM4sg = M4;
function m4Face(o, a, start, mv) { if (!M4.on || a == null) return a; const t = G ? G.t : 0; if (o.fa == null) { o.fa = a; o.faT = t; return a; } const df = Math.abs(Math.atan2(Math.sin(a - o.fa), Math.cos(a - o.fa))); if (df <= M4.DEG) return o.fa; if (mv || (start && df > M4.BIG) || t - o.faT >= M4.HOLD) { o.fa = a; o.faT = t; } return o.fa; } /* MOT4-face */
function m4Rdy(o) { return M4.on && o.atT != null && G && G.t - o.atT < (o.rate || .6) + M4.RDY; } /* MOT4-rdy 싸우는 중 */
function m4At(h) { if (!M4.on || h.atT == null) return h.at; const sp = Math.max(.5, (h.rate || .6) * .9), u = (G.t - h.atT) / sp; return u < 1 ? Math.max(0, u) : m4Rdy(h) ? 0 : h.at; } /* MOT4-at 장수 공격 동작을 공격 간격에 맞춰 천천히(8칸) — 머리 움직임이 덜 급하게 */
function m4Head(g, CA, nf, nd) { const W = nf * CA, D = g.getImageData(0, 0, W, nd * CA).data, T = CA * .05, L = []; for (let d = 0; d < nd; d++) { let h0 = null, last = nf - 1; for (let j = 0; j < nf; j++) { let top = -1; for (let y = 0; y < CA && top < 0; y++) for (let x = 0; x < CA; x++) if (D[((d * CA + y) * W + j * CA + x) * 4 + 3] > 128) { top = y; break; } if (top < 0) continue; let sx = 0, n = 0; for (let y = top; y < Math.min(CA, top + CA * .12); y++) for (let x = 0; x < CA; x++) if (D[((d * CA + y) * W + j * CA + x) * 4 + 3] > 128) { sx += x; n++; } const hx = n ? sx / n : 0; if (!h0) { h0 = [hx, top]; continue; } if (Math.abs(hx - h0[0]) > T || Math.abs(top - h0[1]) > T) { last = j - 1; break; } } L.push(last >= 2 ? last : nf - 1); } return L; } /* MOT4-head 공격 칸 머리 위치 */
function m4Tg(o, rng, ok) { const k = o.tk; return M4.on && k && !k.dead && (!ok || ok(k)) && Math.hypot(k.x - o.x, k.y - o.y) < rng ? k : null; } /* MOT4-tg 목표 끈기 */
function drawChar(key, x, y, o) { const ci = charImg(key, o); if (!ci) { ctx.fillStyle = 'rgba(40,30,20,.8)'; ctx.beginPath(); ctx.arc(x, y - 20, 14, 0, 7); ctx.fill(); return; }
  const { s, A } = ci; if (!A) { const r0 = (o.h || s.height || 60) * (o.sc || 1) * .28; ctx.fillStyle = 'rgba(40,30,20,.35)'; ctx.beginPath(); ctx.ellipse(x, y - r0 * 1.3, r0 * .6, r0 * 1.3, 0, 0, 7); ctx.fill(); return; }
  const FR = A.FR, st4 = M4.on && o.still && o.at == null && o.anim === 'idle', f0 = o.at != null ? Math.min(FR - 1, Math.floor(o.at * FR)) : st4 ? 0 : Math.floor((o.t || 0) * 9) % FR, f = Math.min(A.nf - 1, Math.floor(f0 / A.step)), br4 = st4 ? 1 + M4.BR * Math.sin((o.t || 0) * 2.6 + (o.ph4 || 0)) : 1; /* MOT4-idle 대기 0번 칸 + 숨쉬기 */
  const row8 = (s.dirs || 1) > 1 ? ((Math.round(((o.ang == null ? Math.PI / 2 : o.ang) * 180 / Math.PI - 90) / 45) % 8) + 8) % 8 : 0, d = A.nd > 1 ? Math.round(row8 / 2) % 4 : 0, fq = M4.on && o.m4c && A.hl && o.at != null && A.hl[d] != null ? Math.min(A.hl[d], Math.floor(Math.min(.999, o.at) * (A.hl[d] + 1))) : f; /* MOT4-hl */
  const hh = (o.h || s.height || 60) * (o.sc || 1), w = hh / (s.ch || .62), CA = A.CA;
  if (ui.gl && ui.gl.on && ui.inU && !o.noGl && A.frames[d * A.nf + fq]) { const fr = A.frames[d * A.nf + fq]; ui.gl.quad(fr.c || fr, fr.c ? fr.sx : 0, fr.c ? fr.sy : 0, CA, CA, x - w * (s.anchorX || .5), y - w * br4 * (s.anchorY || .9), w, w * br4, o.alpha == null ? 1 : o.alpha, o.tint || 0); return; } /* MOT4-br */
  const fr = A.frames[d * A.nf + fq]; if (!fr) return; const X = x - w * (s.anchorX || .5), Y = y - w * br4 * (s.anchorY || .9), dr = () => fr.c ? ctx.drawImage(fr.c, fr.sx, fr.sy, CA, CA, X, Y, w, w * br4) : ctx.drawImage(fr, X, Y, w, w * br4); /* MOT4-br */
  if (o.alpha != null) ctx.globalAlpha = o.alpha; dr(); if (o.alpha != null) ctx.globalAlpha = 1;
  if (o.tint && ui.q > 0) { ctx.globalAlpha = o.tint; ctx.globalCompositeOperation = 'lighter'; dr(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; } }
function drawPic(src, x, y, h, ay, g) { const i = IM[src] || im(src); if (!ok(i)) return false; const w = i.naturalWidth * h / i.naturalHeight, d0 = performance.now(); if (!g && ui.gl && ui.gl.on && ui.inU) ui.gl.quad(i, 0, 0, i.naturalWidth, i.naturalHeight, x - w / 2, y - h * (ay || .95), w, h, ctx.globalAlpha, 0); else (g || ctx).drawImage(i, x - w / 2, y - h * (ay || .95), w, h); const d1 = performance.now() - d0; if (d1 > 15) (perf.slow || (perf.slow = [])).push(Math.round(d1) + ':' + src.split('/').pop() + ':' + i.naturalWidth + 'x' + i.naturalHeight); return true; }
/* 글자·그림자는 한 번 그린 캔버스를 다시 씀 */
const TXC = new Map();
function txtImg(s, col, sz) { const k = s + '|' + col + '|' + sz; let c = TXC.get(k); if (c) return c; perf.txn = (perf.txn || 0) + 1; if (TXC.size > 300) TXC.clear(); const sc = Math.max(1, SC * DPR); c = document.createElement('canvas'); const g = c.getContext('2d'), f = '400 ' + sz + 'px KZTitle,' + (window.KZ_FONT || 'sans-serif'); g.font = f; const w = Math.ceil(g.measureText(s).width + 10); c.width = Math.ceil(w * sc); c.height = Math.ceil((sz + 12) * sc); g.scale(sc, sc); g.font = f; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = 4; g.strokeStyle = '#3A2418'; g.lineJoin = 'round'; g.strokeText(s, w / 2, sz + 3); g.fillStyle = col; g.fillText(s, w / 2, sz + 3); c._w = w; c._h = sz + 12; c._b = sz + 3; TXC.set(k, c); return c; }
function txt(s, x, y, col, sz, g) { g = g || ctx; sz = sz || 16; col = col || '#fff'; let al = 1; const m = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(col); if (m) { al = +m[4]; if (al <= .01) return; const q = v => Math.min(255, Math.round(v / 16) * 16); col = 'rgb(' + q(+m[1]) + ',' + q(+m[2]) + ',' + q(+m[3]) + ')'; } const c = txtImg(String(s), col, Math.round(sz)); if (al < 1) { const o = g.globalAlpha; g.globalAlpha = o * al; g.drawImage(c, x - c._w / 2, y - c._b, c._w, c._h); g.globalAlpha = o; } else g.drawImage(c, x - c._w / 2, y - c._b, c._w, c._h); }
const SHC = {};
function shadowImg(rx, ry, col) { const k = col + rx + ',' + ry; let c = SHC[k]; if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(rx * 2 + 2); c.height = Math.ceil(ry * 2 + 2); const g = c.getContext('2d'); g.fillStyle = col; g.beginPath(); g.ellipse(rx + 1, ry + 1, rx, ry, 0, 0, 7); g.fill(); SHC[k] = c; } return c; }
function shadow(x, y, rx, ry, col) { const c = shadowImg(rx, ry, col); if (ui.gl && ui.gl.on && ui.inU) { ui.gl.quad(c, 0, 0, c.width, c.height, x - rx - 1, y - ry - 1, c.width, c.height, 1, 0); return; } ctx.drawImage(c, x - rx - 1, y - ry - 1); }
/* 둥근 빛(밤 불빛·결계 빛) */
const GLC = {};
function glowImg(col, r) { const k = col + r; let c = GLC[k]; if (!c) { c = document.createElement('canvas'); c.width = c.height = r * 2; const g = c.getContext('2d'), gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, 'rgba(' + col + ',1)'); gr.addColorStop(.45, 'rgba(' + col + ',.45)'); gr.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2); GLC[k] = c; } return c; }


/* ---------- 바닥(UI5 바닥 타일·사당 마당·위아래 소품·작은 소품) 캐시: 판 시작·화면 크기 바뀔 때만 ---------- */
let GROUND = null, LAYER = null, NIGHTC = null, VIGC = null, GRIDC = null; const PROPS = [];
const TH = () => SG.THEME[(G && G.theme) || 'village'] || SG.THEME.village;
function mkProps() { PROPS.length = 0; let s0 = 23 + ((G && G.ch) | 0) * 7; const r0 = () => { s0 = (s0 * 16807) % 2147483647; return (s0 - 1) / 2147483646; }; const th = TH();
  /* 위(입구 뒤): 문 사이사이와 그 뒤 */
  for (let i = 0; i < 16; i++) { const x = 15 + r0() * 570, y = GY - 18 - r0() * (GY + OY - 10); if (ENTR.some(([c]) => Math.abs(cx(c) - x) < 50)) continue; const k = th.top[(r0() * th.top.length) | 0]; PROPS.push({ x, y, k, h: /pine|willow|tree|snowpine/.test(k) ? 70 + r0() * 30 : 44 + r0() * 14 }); }
  /* 아래(사당 둘레): 양옆 큰 소품 + 더 아래 */
  const BY = GB + 10, bot = th.bot; [[50, BY + 60], [550, BY + 66], [120, BY + 120], [480, BY + 124], [30, BY + 170], [570, BY + 176]].forEach(([x, y], i) => { if (y > VH - OY - 10 + 120) return; const k = bot[i % bot.length]; PROPS.push({ x, y, k, h: /house|stall|palacewall|ruin|tilewall/.test(k) ? 96 : 62 }); });
  PROPS.push({ x: SHR.x - 150, y: SHR.y + 6, k: 'lantern', h: 54, light: 1 }, { x: SHR.x + 150, y: SHR.y + 6, k: 'lantern', h: 54, light: 1 }); PROPS.sort((a, b) => a.y - b.y); }
function ell(g, x, y, rx, ry, col, a) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, a || 0, 0, 7); g.fill(); }
function deco(g, k, x, y, r0, th) { const OL = 'rgba(58,36,24,.8)';
  if (k === 'stone') { ell(g, x + 1, y + 2, 5, 2.4, 'rgba(20,14,8,.2)'); g.fillStyle = /snow|frozen/.test(G.theme) ? '#d8e2ec' : G.theme === 'burning' ? '#5a5048' : '#aaa392'; g.strokeStyle = OL; g.lineWidth = 1.3; g.beginPath(); g.ellipse(x, y, 4 + r0() * 3, 3 + r0() * 2, 0, 0, 7); g.fill(); g.stroke(); }
  else if (k === 'tuft' || k === 'drytuft') { const c1 = k === 'drytuft' ? '#b89a4e' : 'rgb(' + th.lo + ')', c2 = k === 'drytuft' ? '#d8bf6a' : 'rgb(' + th.hi + ')'; for (let j = -2; j <= 2; j++) { g.fillStyle = j % 2 ? c2 : c1; g.strokeStyle = OL; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x + j * 2.6 - 2, y); g.quadraticCurveTo(x + j * 2.6, y - 6, x + j * 4.5, y - 10 + Math.abs(j) * 2); g.quadraticCurveTo(x + j * 2.6 + 1, y - 5, x + j * 2.6 + 2, y); g.closePath(); g.fill(); g.stroke(); } }
  else if (k === 'flower') { const c = ['#fff', '#f5d76e', '#f6a8c0'][(r0() * 3) | 0]; for (let j = 0; j < 5; j++) { const a = j / 5 * 6.28; ell(g, x + Math.cos(a) * 2.6, y + Math.sin(a) * 2, 2.2, 1.8, c); } ell(g, x, y, 1.3, 1.1, '#F5B731'); }
  else if (k === 'straw') { g.strokeStyle = '#d9b860'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y + r0() * 6 - 3); g.stroke(); }
  else if (k === 'snowmound') { ell(g, x + 1, y + 3, 11, 4, 'rgba(90,110,140,.22)'); g.fillStyle = '#f4f8ff'; g.strokeStyle = 'rgba(120,140,170,.7)'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(x, y, 10, 5, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); }
  else if (k === 'ash') { ell(g, x, y, 12, 6, 'rgba(30,22,18,.45)'); ell(g, x + 2, y, 6, 3, 'rgba(20,14,12,.35)'); }
  else if (k === 'leaf') { g.save(); g.translate(x, y); g.rotate(r0() * 6); g.fillStyle = r0() < .7 ? '#E9B93A' : '#c98a2e'; g.strokeStyle = OL; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 4); g.arc(0, 0, 5, -2.4, -.7); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  else if (k === 'shard') { g.fillStyle = 'rgba(214,238,255,.95)'; g.strokeStyle = 'rgba(70,110,150,.8)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 3, y); g.lineTo(x, y + 2); g.lineTo(x - 3, y); g.closePath(); g.fill(); g.stroke(); }
  else if (k === 'bone') { g.save(); g.translate(x, y); g.rotate(r0() * 6); g.fillStyle = '#efe6d2'; g.strokeStyle = OL; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 6, 1.8, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  else if (k === 'petal') ell(g, x, y, 3, 1.5, '#c8283c', r0() * 6); }
function mkGround() { const sc = SC * DPR, c = document.createElement('canvas'); c.width = Math.ceil(W * sc); c.height = Math.ceil(VH * sc); const g = c.getContext('2d'); g.setTransform(sc, 0, 0, sc, 0, 0); const th = TH();
  const t = IM['img/ground/ui5_' + G.theme + '.webp?v=1']; if (ok(t)) { const ts = th.ts; for (let y = 0; y < VH; y += ts) for (let x = 0; x < W; x += ts) g.drawImage(t, x, y, ts, ts); } else { g.fillStyle = 'rgb(' + th.lo + ')'; g.fillRect(0, 0, W, VH); }
  g.translate(0, OY); let s0 = 91 + G.ch * 13; const r0 = () => { s0 = (s0 * 16807) % 2147483647; return (s0 - 1) / 2147483646; };
  /* 아주 옅은 큰 밝기 변화 */ for (let i = 0; i < 8; i++) { const x = r0() * W, y = -OY + r0() * VH, r = 160 + r0() * 200, gr = g.createRadialGradient(x, y, r * .2, x, y, r); gr.addColorStop(0, 'rgba(10,14,30,.08)'); gr.addColorStop(1, 'rgba(10,14,30,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  /* 판: 칸 체크 무늬(아주 옅게)와 테두리 */ for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) if ((r + q) % 2) { g.fillStyle = 'rgba(0,0,0,.035)'; g.fillRect(q * CS, GY + r * CS, CS, CS); }
  /* 작은 소품 */ for (let i = 0; i < 70; i++) { const x = 8 + r0() * (W - 16), y = GY + 6 + r0() * (ROWS * CS - 12); const k = th.deco[(r0() * th.deco.length) | 0], n = 1 + ((r0() * 3) | 0); for (let j = 0; j < n; j++) deco(g, k, x + r0() * 20 - 10, y + r0() * 10 - 5, r0, th); }
  /* 사당 마당 */ const dk = th.dk, dirt = 'rgb(' + th.dirt + ')', PZ = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28, k = 1 + Math.sin(a * 3 + 1.3) * .035 + Math.sin(a * 7 + .4) * .02; PZ.push([Math.cos(a) * k, Math.sin(a) * k]); }
  const plaza = (grow, st, dy) => { g.fillStyle = st; g.beginPath(); PZ.forEach((q, i) => { const x = SHR.x + q[0] * (230 + grow), y = SHR.y - 26 + (dy || 0) + q[1] * (84 + grow * .5); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); };
  plaza(10, 'rgba(20,14,8,.12)', 6); plaza(5, 'rgba(' + dk + ',.6)'); plaza(0, dirt); plaza(-40, 'rgba(255,255,255,.08)');
  for (let i = 0, got = 0; i < 160 && got < 18; i++) { const an = r0() * 6.28, d = .35 + .6 * Math.sqrt(r0()), x = SHR.x + Math.cos(an) * d * 220, y = SHR.y - 26 + Math.sin(an) * d * 78; if (Math.abs(x - SHR.x) < 90 && y < SHR.y + 10) continue; got++; const w = 20 + r0() * 14, h = w * .6; g.save(); g.translate(x, y); g.rotate(r0() * .5 - .25); g.fillStyle = 'rgba(20,14,8,.16)'; g.fillRect(-w / 2 + 1.5, -h / 2 + 2.5, w, h); g.fillStyle = 'rgba(255,255,255,.22)'; g.strokeStyle = 'rgba(58,36,24,.6)'; g.lineWidth = 1.4; g.fillRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2, -h / 2, w, h); g.restore(); }
  /* 위·아래 소품 */ for (const p of PROPS) { if (p.y > GY - 6 && p.y < GB + 30) continue; ell(g, p.x + 4, p.y + 2, p.h * .32, p.h * .1, 'rgba(20,14,8,.22)'); drawPic('sprites/props/' + p.k + '.png', p.x, p.y, p.h, .95, g); }
  ENTR.forEach(([c0], ei) => { ell(g, cx(c0), GY + 4, 36, 10, 'rgba(20,14,8,.25)'); drawPic('sprites/gate.png', cx(c0), GY + 8, 86, .95, g); });
  drawPic('sprites/shrine.png', SHR.x, SHR.y + 4, 150, .95, g); if (EXIT2.length) { const S2 = SHR2(); drawPic('sprites/shrine.png', S2.x, S2.y + 10, 84, .95, g); }
  /* 판 테두리 */ g.strokeStyle = 'rgba(58,36,24,.35)'; g.lineWidth = 2; g.strokeRect(1, GY, W - 2, ROWS * CS);
  GROUND = ok(t) && ok(IM['sprites/shrine.png']) && ok(IM['sprites/gate.png']) ? c : null; return c; }
/* 비네트(가장자리 어둡게)·밤 덮개·낮 격자선: 화면 크기마다 한 번 */
function mkOver() { const sc = SC * DPR, mk = () => { const c = document.createElement('canvas'); c.width = Math.ceil(W * sc); c.height = Math.ceil(VH * sc); const g = c.getContext('2d'); g.setTransform(sc, 0, 0, sc, 0, 0); return [c, g]; };
  { const [c, g] = mk(); const gr = g.createRadialGradient(W / 2, VH * .5, Math.min(W, VH) * .42, W / 2, VH * .5, VH * .78); gr.addColorStop(0, 'rgba(10,6,4,0)'); gr.addColorStop(1, 'rgba(10,6,4,.5)'); g.fillStyle = gr; g.fillRect(0, 0, W, VH); VIGC = c; }
  { const [c, g] = mk(); g.translate(0, OY); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1; g.beginPath(); for (let x = 1; x < COLS; x++) { g.moveTo(x * CS, GY); g.lineTo(x * CS, GB); } for (let y = 1; y < ROWS; y++) { g.moveTo(0, GY + y * CS); g.lineTo(W, GY + y * CS); } g.stroke(); GRIDC = c; } NIGHTC = null; }
/* 밤 덮개: 푸르스름한 톤 + 사당·탑·등불·처용 둘레만 따뜻한 불빛(탑이 바뀌면 다시) */
function mkNight() { const sc = SC * DPR; if (!NIGHTC) NIGHTC = document.createElement('canvas'); const c = NIGHTC; c.width = Math.ceil(W * sc / 2); c.height = Math.ceil(VH * sc / 2); const g = c.getContext('2d'); g.setTransform(sc / 2, 0, 0, sc / 2, 0, OY * sc / 2);
  g.fillStyle = 'rgba(10,18,56,.52)'; g.fillRect(0, -OY, W, VH); g.globalCompositeOperation = 'destination-out'; const hole = (x, y, r, a) => { g.globalAlpha = a; g.drawImage(glowImg('0,0,0', 64), x - r, y - r, r * 2, r * 2); };
  hole(SHR.x, SHR.y - 40, 200, .7); for (const i in G.tw) { const P = cellXY(+i); hole(P.x, P.y - 30, 95, .6); } for (const p of PROPS) if (p.light) hole(p.x, p.y - 40, 90, .7); for (const i in G.sk) { const P = stakeXY(+i); hole(P.x, P.y - 40, 70, .5); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; const warm = (x, y, r, a) => { g.globalAlpha = a; g.drawImage(glowImg('255,170,80', 64), x - r, y - r, r * 2, r * 2); };
  warm(SHR.x, SHR.y - 50, 170, .32); for (const i in G.tw) { const P = cellXY(+i); warm(P.x, P.y - 40, 70, .22); } for (const p of PROPS) if (p.light) warm(p.x, p.y - 44, 60, .35);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; ui.nightDirty = 0; }

/* ---------- 성벽·땅·흙길·결계 층(바뀔 때만 다시) ---------- */
function routes(F) { const L = []; for (const [c0, r0] of ENTR) { const pts = [[cx(c0), GY - 14]]; let c = c0, r = r0, n = 0; pts.push([cx(c), cy(r)]); while (n++ < 200) { const nx = nextCell({ c, r }, F); if (!nx) break; c = nx[0]; r = nx[1]; pts.push([cx(c), cy(r)]); } pts.push([SHR.x + (c - 4.5) * 20, SHR.y - 40]); L.push(pts); } return L; }
function mkLayer() { const sc = SC * DPR; if (!LAYER) LAYER = document.createElement('canvas'); LAYER.width = Math.ceil(W * sc); LAYER.height = Math.ceil(VH * sc); const g = LAYER.getContext('2d'); g.setTransform(sc, 0, 0, sc, 0, OY * sc); const th = TH();
  /* 흙길: 적이 실제로 가는 길(성벽을 놓으면 같이 바뀜) */ const RT = routes(); const lane = (w, st, dy) => { g.strokeStyle = st; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; for (const pts of RT) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y + (dy || 0)) : g.moveTo(x, y + (dy || 0))); g.stroke(); } };
  lane(46, 'rgba(20,14,8,.10)', 4); lane(40, 'rgba(' + th.dk + ',.55)'); lane(34, 'rgb(' + th.dirt + ')'); lane(14, 'rgba(255,255,255,.10)');
  g.strokeStyle = 'rgba(' + th.dk + ',.22)'; g.lineWidth = 2; for (const pts of RT) for (const o of [-8, 8]) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + o, y) : g.moveTo(x + o, y)); g.stroke(); }
  /* 못 지나는 땅·여울 */ for (let i = 0; i < grid.length; i++) if (grid[i] === 4 || grid[i] === 5) terrG(g, i, th); for (let i = 0; i < grid.length; i++) if (grid[i] >= 6 || isPit(i)) cellG3(g, i, th);
  /* 결계 칸: 은은한 금빛 */ if (BAR) for (let i = 0; i < BAR.length; i++) if (BAR[i]) { const x = (i % COLS) * CS, y = GY + ((i / COLS) | 0) * CS; g.globalAlpha = .55; g.drawImage(glowImg('255,226,122', 48), x - 14, y - 14, CS + 28, CS + 28); g.globalAlpha = 1; g.fillStyle = 'rgba(255,236,160,.16)'; g.fillRect(x + 2, y + 2, CS - 4, CS - 4); }
  for (let i = 0; i < grid.length; i++) { const v = grid[i], c = i % COLS, r = (i / COLS) | 0; if (v === 2) { ell(g, cx(c) + 3, cy(r) + 20, 24, 7, 'rgba(20,14,8,.25)'); drawPic('sprites/props/' + th.rock + '.png', cx(c), cy(r) + 24, 52, .95, g); } else if (v === 3) brokenG(g, i); }
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[idx(c, r)] === 1) wallG(g, idx(c, r)); for (const i of G.gates || []) if (grid[i] === 1) gateG(g, i);
  ui.layerDirty = 0; ui.roadDirty = 0; ui.nightDirty = 1; }
const isW = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS && grid[idx(c, r)] === 1;
function wallG(g, i) { const c = i % COLS, r = (i / COLS) | 0, x = c * CS, y = GY + r * CS, H = 18, up = isW(c, r - 1), dn = isW(c, r + 1), lf = isW(c - 1, r), rt = isW(c + 1, r), top = y - 10, fy = y + CS - H, pal = G.theme === 'palace';
  if (!dn) { g.fillStyle = 'rgba(20,14,8,.28)'; g.fillRect(x + 5, y + CS - 3, CS, 9); } if (!rt) { g.fillStyle = 'rgba(20,14,8,.18)'; g.fillRect(x + CS, top + 8, 6, CS + 2); }
  /* 윗면(돌판) */ g.fillStyle = pal ? '#c9b99a' : '#b2a183'; g.fillRect(x, up ? y : top, CS, (dn ? CS : CS - H) + (up ? 0 : 10)); g.strokeStyle = 'rgba(58,36,24,.35)'; g.lineWidth = 1.2;
  for (let k = 0; k < 3; k++) { const yy = (up ? y : top) + 6 + k * 13; if (yy > (dn ? y + CS : fy) - 3) break; g.beginPath(); g.moveTo(x + 3, yy); g.lineTo(x + CS - 3, yy); g.stroke(); const o = (k + c) % 2 ? 18 : 36; g.beginPath(); g.moveTo(x + o, yy); g.lineTo(x + o, Math.min(dn ? y + CS : fy, yy + 13)); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 2, (up ? y : top) + 1, CS - 4, 3);
  /* 앞면(벽돌) */ if (!dn) { g.fillStyle = pal ? '#a0412e' : '#7a6850'; g.fillRect(x, fy, CS, H); g.strokeStyle = 'rgba(40,26,16,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, fy + H / 2); g.lineTo(x + CS, fy + H / 2); for (let b = 0; b < 4; b++) { const bx = x + 7 + b * 15 + (c % 2) * 7; g.moveTo(bx, fy); g.lineTo(bx, fy + H / 2); g.moveTo(bx + 7, fy + H / 2); g.lineTo(bx + 7, fy + H); } g.stroke(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, fy, CS, 3); }
  /* 바깥 테두리만 */ g.strokeStyle = '#3A2418'; g.lineWidth = 2.2; g.beginPath(); if (!up) { g.moveTo(x, top); g.lineTo(x + CS, top); } if (!lf) { g.moveTo(x + 1, up ? y : top); g.lineTo(x + 1, y + CS); } if (!rt) { g.moveTo(x + CS - 1, up ? y : top); g.lineTo(x + CS - 1, y + CS); } if (!dn) { g.moveTo(x, y + CS - 1); g.lineTo(x + CS, y + CS - 1); g.moveTo(x, fy); g.lineTo(x + CS, fy); } g.stroke();
  /* 여장(위 가장자리 톱니) */ if (!up) { g.fillStyle = pal ? '#7a2a20' : '#c4b393'; g.strokeStyle = '#3A2418'; g.lineWidth = 1.6; for (let k = 0; k < 3; k++) { g.fillRect(x + 4 + k * 19, top - 8, 14, 9); g.strokeRect(x + 4 + k * 19, top - 8, 14, 9); } } }
function brokenG(g, i) { const x = (i % COLS) * CS, y = GY + ((i / COLS) | 0) * CS; g.fillStyle = 'rgba(80,60,40,.35)'; g.fillRect(x + 4, y + 16, CS - 8, CS - 18); for (let k = 0; k < 6; k++) { const a = (i * 7 + k * 13) % 40; ell(g, x + 10 + a, y + 26 + (k * 9) % 24, 7, 5, k % 2 ? '#8a7a62' : '#9d8d72'); g.strokeStyle = 'rgba(58,36,24,.6)'; g.lineWidth = 1; g.stroke(); } }
function terrG(g, i, th) { const c = i % COLS, r = (i / COLS) | 0, x = c * CS, y = GY + r * CS, v = grid[i], w = th.wat || 'water', same = (q, s) => q >= 0 && s >= 0 && q < COLS && s < ROWS && (grid[idx(q, s)] === 4 || grid[idx(q, s)] === 5);
  const base = { water: '#3f83bd', ember: '#2b1e19', ice: '#bfe1f3', soul: '#3a2650' }[w] || '#3f83bd', hi = { water: '#7cc0ea', ember: '#ff7a2a', ice: '#ffffff', soul: '#b89ae0' }[w] || '#7cc0ea';
  g.fillStyle = base; g.fillRect(x, y, CS, CS); g.strokeStyle = hi; g.globalAlpha = w === 'ember' ? .8 : .45; g.lineWidth = w === 'ember' ? 2.4 : 2;
  for (let k = 0; k < 3; k++) { const yy = y + 12 + k * 17 + (c % 2) * 4; g.beginPath(); if (w === 'ember' || w === 'ice') { g.moveTo(x + 6 + k * 9, yy); g.lineTo(x + 22 + k * 7, yy + 9); g.lineTo(x + 34 + k * 5, yy + 2); } else { g.moveTo(x + 8, yy); g.quadraticCurveTo(x + 22, yy - 5, x + 34, yy); g.quadraticCurveTo(x + 44, yy + 5, x + 54, yy); } g.stroke(); } g.globalAlpha = 1;
  if (w === 'ember') { for (let k = 0; k < 2; k++) { g.save(); g.translate(x + 18 + k * 24, y + 30 + k * 8); g.rotate(.5 - k); g.fillStyle = '#4a3326'; g.strokeStyle = '#1a0f0a'; g.lineWidth = 1.4; g.fillRect(-16, -4, 32, 8); g.strokeRect(-16, -4, 32, 8); g.restore(); } }
  g.strokeStyle = 'rgba(' + th.dk + ',.85)'; g.lineWidth = 3; g.beginPath(); if (!same(c, r - 1)) { g.moveTo(x, y); g.lineTo(x + CS, y); } if (!same(c, r + 1)) { g.moveTo(x, y + CS); g.lineTo(x + CS, y + CS); } if (!same(c - 1, r)) { g.moveTo(x, y); g.lineTo(x, y + CS); } if (!same(c + 1, r)) { g.moveTo(x + CS, y); g.lineTo(x + CS, y + CS); } g.stroke();
  if (v === 5) { if (G.theme === 'hwangcheon' || G.theme === 'palace') { g.fillStyle = '#8a5a34'; g.strokeStyle = '#3A2418'; g.lineWidth = 1.6; for (let k = 0; k < 6; k++) { g.fillRect(x + 2, y + 2 + k * 10, CS - 4, 8); g.strokeRect(x + 2, y + 2 + k * 10, CS - 4, 8); } g.fillStyle = '#c0392b'; g.fillRect(x, y, 4, CS); g.fillRect(x + CS - 4, y, 4, CS); }
    else for (let k = 0; k < 4; k++) { ell(g, x + 14 + (k % 2) * 30, y + 14 + ((k / 2) | 0) * 30, 11, 8, '#a9a392'); g.strokeStyle = 'rgba(58,36,24,.8)'; g.lineWidth = 1.4; g.stroke(); } }
  else if (w === 'water' && (c + r) % 3 === 0) drawPic('sprites/props/reeds.png', x + 10, y + 18, 26, .95, g); }


/* ---------- 탑: 성벽보다 크고 높게. 1레벨 기본 → 2레벨 금빛 테·깃발 → 3레벨 TD1 그림. 망루는 병사가 쏨 ---------- */
function drawTower(i) { const T0 = G.tw[i]; if (!T0) return; const D = SG.TW[T0.k], x = cx(i % COLS), y = cy((i / COLS) | 0) - 4, s = 1 + .08 * (T0.lv - 1), h = D.h * s;
  if (T0.bar || T0.yk || T0.sup) gimg(glowImg(T0.yk ? '255,120,90' : T0.sup ? '140,255,170' : '255,226,122', 48), x - 40, y - 30, 80, 60, .7);
  shadow(x + 6, y + 8, 30, 10, 'rgba(0,0,0,.28)'); twTierBase(x, y, T0.lv);
  if (T0.dark && G.phase === 'night') ctx.globalAlpha = .45; const B = brOf(T0); let drawn = false; if (B) drawn = drawPic('sprites/' + B.pic + '.webp', x, y + 8, h * 1.08, .95); if (!drawn && T0.lv >= 3 && D.lv3) drawn = drawPic('sprites/' + D.lv3 + '.webp', x, y + 8, h * 1.04, .95); if (!drawn) drawPic(twPic(T0.k), x, y + 8, h, .95);
  if (D.barrel) { const bs = B && B.bar ? 'sprites/' + B.bar + '.webp' : 'sprites/' + D.barrel + '.png', b = IM[bs] || im(bs); if (ok(b)) { ctx.save(); ctx.translate(x, y - h * .38); ctx.rotate(T0.ang); const kick = T0.fire > .2 ? -6 : 0, bw = 46 * s, bh = bw * b.naturalHeight / b.naturalWidth; ctx.drawImage(b, -bw * .3 + kick, -bh / 2, bw, bh); ctx.restore(); } }
  if (D.crew && D.kind === 'shot') drawChar(D.crew[Math.min(2, T0.lv - 1)], x + 2, y - h * .62, { t: G.t, anim: T0.fire > 0 ? 'atk' : 'idle', at: T0.fire > 0 ? 1 - T0.fire / .35 : null, ang: T0.ang, h: 40 });
  if (T0.lv >= 2) { ctx.fillStyle = '#E0482F'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 1.5; const fx0 = x + 16 * s, fy0 = y - h * .86; ctx.fillRect(fx0, fy0, 2.5, 22); ctx.beginPath(); ctx.moveTo(fx0 + 2.5, fy0); ctx.lineTo(fx0 + 16 + Math.sin(G.t * 6) * 2, fy0 + 5); ctx.lineTo(fx0 + 2.5, fy0 + 10); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  if (T0.fire > 0 && D.kind === 'aura') { ctx.strokeStyle = 'rgba(150,210,255,' + (.25 + .2 * Math.sin(G.t * 8)) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 10, D.rng, D.rng * .55, 0, 0, 7); ctx.stroke(); }
  twTierTop(x, y, h, T0.lv, s); txt('★★★★'.slice(0, T0.lv), x, y + 30, T0.br ? '#ff9a3a' : '#F5B731', 13); ctx.globalAlpha = 1;
  if (G.sel === i) { const rg = D.rng * (1 + .1 * (T0.lv - 1)) * (G.jinRg || 1); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, rg, 0, 7); ctx.fill(); ctx.stroke(); } }
function drawStake(i) { const s = G.sk[i], P = stakeXY(i); if (s.down) return; const rise = s.rise > 0 ? s.rise / .3 : 0, X = P.x, Y = P.y + 6, k = 1 - rise * .3; shadow(X + 4, Y + 2, 16, 6, 'rgba(0,0,0,.25)');
  if (s.k === 'sot') { const pole = shadowImg(4, 45, '#7a5530'); gimg(pole, X - 4, Y - 90 * k, 8, 90 * k); drawPic('sprites/guard_phoenix.png', X, Y - 82 * k, 48, .9); } else drawPic(SG.STK.jang.pic, X, Y, SG.STK.jang.h * k); }
/* 금줄: 늘어짐 + 바람에 흔들림, 결계를 이루면 금빛, 끊기면 점선 깜빡 */
function drawRope(r) { const A = stakeXY(r.a), B = stakeXY(r.b), hg = r.high ? 84 : 50, ax = A.x, ay = A.y - hg, bx = B.x, by = B.y - hg;
  if (r.broken) { ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 4; for (const [x, y, s] of [[ax, ay, 1], [bx, by, -1]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (bx - ax) * .12 * s, y + 20, x + (bx - ax) * .18 * s, y + 38); ctx.stroke(); }
    const pul = .5 + .5 * Math.sin(G.t * 8); ctx.strokeStyle = 'rgba(255,240,180,' + (.35 + .5 * pul) + ')'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,240,180,' + (.5 + .4 * pul) + ')'; ctx.beginPath(); ctx.arc((ax + bx) / 2, (ay + by) / 2 + 30, 14 + pul * 4, 0, 7); ctx.fill(); return; }
  const L = Math.hypot(bx - ax, by - ay), sw = Math.sin(G.t * 1.7 + (r.ph || 0)) * 4, sag = Math.min(24, L * .08) + sw, mx = (ax + bx) / 2 + sw * .6, my = (ay + by) / 2 + sag, sh = r.glow > 0 ? Math.sin(G.t * 60) * 3 : 0, gold = G.barN > 0 && (BAR && (BAR[r.a] || BAR[r.b] || true));
  ctx.lineCap = 'round'; if (ui.q > 0) { ctx.strokeStyle = r.high ? 'rgba(200,160,255,.32)' : 'rgba(255,226,122,' + (.18 + .1 * Math.sin(G.t * 3 + (r.ph || 0))) + ')'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); }
  ctx.strokeStyle = '#6b4a22'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my + sh, bx, by); ctx.stroke(); ctx.strokeStyle = '#e2c27a'; ctx.lineWidth = 4.5; ctx.stroke();
  if (ui.q > 0) { const q = t => ({ x: (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * bx, y: (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * (my + sh) + t * t * by }), n = Math.max(2, Math.floor(L / 28));
    for (let i = 1; i < n; i++) { const p = q(i / n), k = i % 3, a = Math.sin(G.t * 2.4 + i) * .25; ctx.save(); ctx.translate(p.x, p.y + 2); ctx.rotate(a); ctx.fillStyle = k === 0 ? '#2a211c' : k === 1 ? '#fffaf0' : '#d8301c'; ctx.strokeStyle = 'rgba(58,36,24,.6)'; ctx.lineWidth = 1; ctx.fillRect(-3, 0, 6, k === 1 ? 15 : 11); ctx.strokeRect(-3, 0, 6, k === 1 ? 15 : 11); ctx.restore(); } }
  if (r.hp < r.max * .7) { const w = 40, x = mx - w / 2, y = my - 18; ctx.fillStyle = '#3A2418'; ctx.fillRect(x - 1, y - 1, w + 2, 7); ctx.fillStyle = r.hp < r.max * .35 ? '#E0482F' : '#F5B731'; ctx.fillRect(x, y, w * Math.max(0, r.hp / r.max), 5); } }
/* 적: 그림을 옛 확대 판 크기로(배율 1.6) */
const ESC = 1.6;
function drawEnemy(e) { const d = EN(e.k), key = sprOf(e.k, d), alpha = e.dead ? Math.max(0, 1 - (e.dt || 0) * 3) : d.ghost ? .74 : d.shade && !e.lit ? .28 : d.ph3 ? .8 : 1;
  shadow(e.x, e.y + (d.fly ? 44 : 0), Math.round(d.r * 1.5), Math.round(d.r * .6), d.ghost ? 'rgba(110,220,255,.35)' : 'rgba(0,0,0,.24)');
  const act = e.smash != null || e.blk || e.chop || e.held || e.atShr; drawChar(key, e.x, e.y, { t: e.t, anim: act ? 'atk' : null, at: act ? e.at : null, ang: act ? Math.PI / 2 : e.ang, alpha, h: d.boss ? d.h : null, sc: d.boss ? 1 : ESC * (d.sc || 1), tint: e.hitT > 0 ? .55 : d.ph2 ? .25 : 0 });
  if (e.stun > 0) gimg(glowImg('255,240,150', 24), e.x - 18, e.y - (d.boss ? d.h : 80) - 6, 36, 20, .6);
  if (!e.dead && e.hp < e.max) { const w = d.boss ? 100 : d.elite ? 44 : 32, y = e.y - (d.boss ? d.h + 10 : d.fly ? 70 : 82); ctx.fillStyle = '#3A2418'; ctx.fillRect(e.x - w / 2 - 1, y - 1, w + 2, 6); ctx.fillStyle = d.boss ? '#c83cff' : '#E0482F'; ctx.fillRect(e.x - w / 2, y, w * Math.max(0, e.hp) / e.max, 4); } }
function drawCorpse(c) { const a = c.t < 1 ? 1 : Math.max(0, 1 - (c.t - 1) / .6); drawChar(c.k, c.x, c.y, { t: 0, anim: 'die', at: Math.min(.99, c.t / .6), ang: c.ang, alpha: a, h: c.h, sc: c.h ? 1 : ESC }); }
function drawHero(h) { if (h.dead > 0) ctx.globalAlpha = .35; const rc = h.sol ? '255,226,122' : h.role === 'block' ? '120,200,255' : h.role === 'range' ? '255,90,70' : '120,255,150';
  gimg(shadowImg(26, 9, 'rgba(' + rc + ',.45)'), h.x - 27, h.y - 10, 54, 20); shadow(h.x, h.y, 20, 7, 'rgba(0,0,0,.3)');
  if (h.role === 'support' && h.dead <= 0 && G.phase === 'night') { const rad = (h.cell == null ? 110 : 150) * (supInBar(h) ? SYN().bar : 1); ctx.strokeStyle = 'rgba(140,255,170,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(h.x, h.y, rad, rad * .55, 0, 0, 7); ctx.stroke(); }
  drawChar(h.spr, h.x, h.y - (h.role === 'range' ? 12 : 0), { t: G.t, anim: h.at != null || m4Rdy(h) ? 'atk' : 'idle', at: m4At(h), /* MOT4-hat */ ang: M4.on && h.fa != null ? h.fa : h.ang, still: 1, ph4: (h.x || 0) * .07, m4c: 1, /* MOT4-hdraw */ h: h.ally ? 82 : 104, alpha: h.ally && h.ttl < 2 ? h.ttl / 2 : null }); ctx.globalAlpha = 1;
  if (h.dead > 0) { txt(Math.ceil(h.dead) + '', h.x, h.y - 56, '#fff', 22); return; }
  if (h.role === 'block') { const w = 44, y = h.y - (h.ally ? 96 : 118); ctx.fillStyle = '#3A2418'; ctx.fillRect(h.x - w / 2 - 1, y - 1, w + 2, 7); ctx.fillStyle = h.ally ? '#F5B731' : '#3FB89A'; ctx.fillRect(h.x - w / 2, y, w * Math.max(0, h.hp / h.max), 5); if (!h.ally) for (let k = 0; k < h.hold; k++) { ctx.fillStyle = k < h.held.length ? '#E0482F' : 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(h.x - 18 + k * 12, y - 8, 4, 0, 7); ctx.fill(); } }
  if (h.bond) txt('♥', h.x + 26, h.y - 84, '#ff8ab0', 18); if (!h.ally && h.cell != null && G.phase === 'day' && h.role !== 'support') { const k0 = posKAt(h, h.cell); txt('×' + k0.toFixed(1), h.x - 24, h.y - 84, k0 >= 2 ? '#7CFF9A' : k0 > 1 ? '#ffe27a' : '#ff9a7a', 15); } }
/* 인연 짝 표시: 두 장수 사이 분홍 실(2칸 안이면 밝게), 낮에는 2칸 범위 */
function drawBond() { const bp = bondPair(); if (!bp || bp[0].cell == null || bp[1].cell == null) return; const [a, b] = bp, on = near2(a, b), pul = .5 + .5 * Math.sin(G.t * 4);
  ctx.strokeStyle = on ? 'rgba(255,138,176,' + (.55 + .35 * pul) + ')' : 'rgba(255,138,176,.28)'; ctx.lineWidth = on ? 4 : 2; ctx.setLineDash(on ? [] : [6, 8]); ctx.beginPath(); ctx.moveTo(a.x, a.y - 30); ctx.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.y, b.y) - 90, b.x, b.y - 30); ctx.stroke(); ctx.setLineDash([]);
  if (on) txt('♥', (a.x + b.x) / 2, Math.min(a.y, b.y) - 66, '#ff8ab0', 22);
  if (G.phase === 'day') for (const h of bp) { ctx.strokeStyle = 'rgba(255,138,176,.35)'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.strokeRect(((h.cell % COLS) - 2) * CS + 3, GY + (((h.cell / COLS) | 0) - 2) * CS + 3, CS * 5 - 6, CS * 5 - 6); ctx.setLineDash([]); } }
/* 첫 판 추천 자리 */
function drawRec() { if (!G.rec || G.phase !== 'day') return; const pul = .5 + .5 * Math.sin(G.t * 5); G.rec.forEach((i, n) => { if (i == null) return; const h = G.heroes[n]; if (!h || h.cell != null) return; const P = cellXY(i);
  ctx.strokeStyle = 'rgba(255,214,90,' + (.55 + .4 * pul) + ')'; ctx.lineWidth = 4; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(P.x, P.y, 24 + pul * 4, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  const f = IM[heroIcon(h.id)] || im(heroIcon(h.id)); if (ok(f)) { ctx.save(); ctx.beginPath(); ctx.arc(P.x, P.y, 19, 0, 7); ctx.clip(); ctx.globalAlpha = .9; ctx.drawImage(f, P.x - 19, P.y - 19, 38, 38); ctx.restore(); ctx.globalAlpha = 1; } txt(T('rec'), P.x, P.y - 30, '#ffe27a', 16); }); }
function drawP() { const p = G.p; shadow(p.x, p.y, 22, 8, 'rgba(0,0,0,.28)');
  if (p.job && p.jt > 0) { ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(p.x, p.y - 124, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, p.jt / jobT())); ctx.stroke(); }
  drawChar(G.cfg.skin && MAN['player_' + G.cfg.skin] ? 'player_' + G.cfg.skin : 'player', p.x, p.y, { t: G.t, anim: p.at != null || (!p.moving && m4Rdy(p)) ? 'atk' : p.moving ? null : 'idle', at: p.at != null ? p.at : !p.moving && m4Rdy(p) ? 0 : null, ang: M4.on && p.fa != null ? p.fa : p.ang, still: 1, sc: 1.12 } /* MOT4-pdraw */); }
function drawZone(z) { const i = IM['img/fx/vfx_fire.webp']; ctx.fillStyle = 'rgba(' + z.col + ',' + (.2 + .08 * Math.sin(G.t * 12)) + ')'; ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r, z.r * .55, 0, 0, 7); ctx.fill();
  if (z.col[0] === '2' && ok(i) && ui.q > 0) for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + G.t; addImg(i, z.x + Math.cos(a) * z.r * .6 - 18, z.y + Math.sin(a) * z.r * .33 - 44, 36, 48); } }
function jag(x, y, x2, y2) { ctx.beginPath(); ctx.moveTo(x, y); const n = 5; for (let k = 1; k < n; k++) ctx.lineTo(x + (x2 - x) * k / n + (Math.random() - .5) * 14, y + (y2 - y) * k / n + (Math.random() - .5) * 14); ctx.lineTo(x2, y2); ctx.stroke(); }
function drawFx() { for (const f of G.fx) { const k = f.k, al = Math.max(0, 1 - f.t / (f.life || .6));
  if (k === 'p') { ctx.globalAlpha = al; ctx.fillStyle = f.col; ctx.fillRect(f.x - 3, f.y - 3, 6, 6); ctx.globalAlpha = 1; }
  else if (k === 'hit' || k === 'dust') { f.life = k === 'dust' ? .6 : .3; if (k === 'hit' && ui.q === 0) continue; const i = IM['img/fx/vfx_dust.webp'], s = k === 'dust' ? 90 : 36; ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); if (ok(i)) ctx.drawImage(i, f.x - s / 2, f.y - s / 2, s, s); ctx.globalAlpha = 1; }
  else if (k === 'boom') { f.life = .4; const i = IM['img/fx/vfx_explode.webp'], s = 100 * (f.s || 1); ctx.globalAlpha = Math.max(0, 1 - f.t / .4); if (ok(i)) addImg(i, f.x - s / 2, f.y - s * .6, s, s); ctx.globalAlpha = 1; }
  else if (k === 'flame') { const i = IM['img/fx/vfx_fire.webp']; ctx.globalAlpha = al; if (ok(i)) addImg(i, f.x - 16, f.y - 40, 32, 44); ctx.globalAlpha = 1; }
  else if (k === 'zap') { f.life = .35; const i = IM['img/fx/vfx_zap.webp']; ctx.globalAlpha = Math.max(0, 1 - f.t / .35); if (ok(i)) addImg(i, f.x - 30, f.y - 50, 60, 80); ctx.globalAlpha = 1; }
  else if (k === 'zapL') { ctx.strokeStyle = 'rgba(190,225,255,' + al + ')'; ctx.lineWidth = 3; jag(f.x, f.y, f.x2, f.y2); ctx.strokeStyle = 'rgba(255,255,255,' + al + ')'; ctx.lineWidth = 1.2; jag(f.x, f.y, f.x2, f.y2); }
  else if (k === 'farrow') { const q = Math.min(1, f.t / f.life), x = f.x + (f.x2 - f.x) * q, y = f.y + (f.y2 - f.y) * q - Math.sin(q * Math.PI) * 40; ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,160,60,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (f.x2 - f.x) * .08, y - (f.y2 - f.y) * .08); ctx.stroke(); }
  else if (k === 'slash') { f.life = .6; const i = IM['img/fx/vfx_soul.webp']; ctx.globalAlpha = Math.max(0, 1 - f.t / .6); if (ok(i)) ctx.drawImage(i, f.x - 90, f.y - 90, 180, 180); ctx.globalAlpha = 1; }
  else if (k === 'ring2') { const q = f.t / .3; ctx.strokeStyle = 'rgba(160,230,255,' + Math.max(0, 1 - q) + ')'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(f.x, f.y + 20, 90 * q + 1, 40 * q + 1, 0, 0, 7); ctx.stroke(); }
  else if (k === 'beam') { ctx.strokeStyle = 'rgba(' + f.col + ',' + al + ')'; ctx.lineWidth = f.w || 6; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2); ctx.stroke(); }
  else if (k === 'shrHit') { ctx.globalAlpha = al; ctx.drawImage(glowImg('255,60,40', 48), f.x - 70, f.y - 50, 140, 100); txt('!', f.x, f.y - 10 - f.t * 30, '#ff6a50', 34); ctx.globalAlpha = 1; }
  else if (k === 'pillar') { ctx.fillStyle = 'rgba(255,230,140,' + al * .6 + ')'; ctx.fillRect(f.x - 14, f.y - 160, 28, 160); }
  else if (k === 'fall') { const q = f.t / f.life; ctx.fillStyle = 'rgba(255,140,60,.9)'; ctx.beginPath(); ctx.arc(f.x + 120 * (1 - q), f.y - 400 * (1 - q), 18, 0, 7); ctx.fill(); }
  else if (k === 'wave') { const q = f.t / f.life; ctx.fillStyle = 'rgba(' + f.col + ',' + (.45 * (1 - q)) + ')'; ctx.fillRect(0, f.y - 300 + q * 200, W, 120); }
  else if (k === 'ring') { const q = f.t / (f.life || .9), R0 = f.R || (f.life && f.life < .8 ? 160 : 340); ctx.strokeStyle = 'rgba(' + (f.col || '255,226,122') + ',' + Math.max(0, 1 - q) + ')'; ctx.lineWidth = 14 * (1 - q) + 2; ctx.beginPath(); ctx.ellipse(f.x, f.y, R0 * q + 1, R0 * q * .5 + 1, 0, 0, 7); ctx.stroke(); }
  else if (k === 'coin') { if (ui.q === 0) continue; ctx.globalAlpha = Math.max(0, 1 - f.t / .6); ctx.fillStyle = '#F5B731'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y - f.t * 50, 7, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; } } }
function drawProj() { for (const q of G.pr) { if (q.k === 'cannon') { shadow(q.x, q.y + 30, 7, 3, 'rgba(0,0,0,.25)'); ctx.fillStyle = '#2a211c'; ctx.beginPath(); ctx.arc(q.x, q.y, 8, 0, 7); ctx.fill(); continue; } if (q.k === 'soul') { ctx.fillStyle = 'rgba(200,150,255,.9)'; ctx.beginPath(); ctx.arc(q.x, q.y, 8, 0, 7); ctx.fill(); continue; }
  if (q.k === 'rocket') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.fillStyle = 'rgba(200,200,200,.5)'; ctx.fillRect(-18, -2, 12, 4); ctx.fillStyle = '#c0392b'; ctx.fillRect(-6, -2.5, 14, 5); ctx.fillStyle = '#ffcf5a'; ctx.fillRect(-9, -1.5, 4, 3); ctx.restore(); continue; }
  const i = IM[q.k === 'fan' ? 'img/fx/proj_fan.webp' : 'img/fx/proj_arrow.webp']; if (ok(i)) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r + (q.k === 'fan' ? G.t * 14 : 0)); ctx.drawImage(i, -16, -16, 32, 32); ctx.restore(); } } }


/* ---------- 한 화면 그리기 ---------- */
const SNOW = []; for (let i = 0; i < 40; i++) SNOW.push([Math.random() * 600, Math.random() * 1400, .5 + Math.random()]);
function render() {
  const cv = ui.cv; if (!cv || !G) return; ctx = ui.ctx; const sc = SC * DPR, t0 = performance.now(); const SG0 = []; const mk = n => SG0.push([n, performance.now()]);
  atlasTick(G.phase === 'night' ? 1 : 3);
  const GLon = !!(ui.gl && ui.gl.on); if (GLon) { ui.tctx.setTransform(1, 0, 0, 1, 0, 0); ui.tctx.clearRect(0, 0, ui.top.width, ui.top.height); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (ui.warm && ui.warm.length) { ctx.globalAlpha = .01; for (let k = 0; k < 3 && ui.warm.length; k++) { const wi = ui.warm.shift(); try { ctx.drawImage(wi, 0, 0, 2, 2); } catch (e) {} } ctx.globalAlpha = 1; }
  if (!GROUND && (!ui.g0 || performance.now() - ui.g0t > 500)) { const g1 = performance.now(); ui.g0 = mkGround(); ui.g0t = performance.now(); perf.gr = Math.max(perf.gr || 0, ui.g0t - g1); } ctx.drawImage(GROUND || ui.g0, 0, 0);
  mk('gr'); if (!VIGC) mkOver();
  if (ui.layerDirty || !LAYER) { const l0 = performance.now(); mkLayer(); perf.lay = Math.max(perf.lay || 0, performance.now() - l0); } ctx.drawImage(LAYER, 0, 0);
  mk('lay'); if (G.phase === 'day' && GRIDC) ctx.drawImage(GRIDC, 0, 0);
  ctx.setTransform(sc, 0, 0, sc, 0, OY * sc); const sh = G.shake > 0 && ui.q > 0 ? G.shake * 12 : 0; if (sh) ctx.translate((Math.random() - .5) * sh * 2, (Math.random() - .5) * sh * 2);
  const day = G.phase === 'day', nx = NIGHTS[G.night] || [];
  /* 낮: 흐르는 길 표시·혼/하늘 길·입구마다 다음 밤 적 */
  if (day && FLOW) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.setLineDash([8, 12]); ctx.lineDashOffset = -G.t * 30; for (const pts of (ui.RT || (ui.RT = routes()))) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
    const gl = new Set(); for (const [ei, k] of nx) { const d = EN(k); if (!d.ghost && !d.fly) continue; const key = ei + (d.ghost ? 'g' : 'f'); if (gl.has(key)) continue; gl.add(key); const A = { x: cx(ENTR[ei][0]), y: GY - 10 }, S0 = shrTgtOf(ei), B = { x: S0.x, y: S0.y - 60 }; let cut = null;
      if (d.ghost) for (const r of G.ropes) { if (r.broken) continue; const P1 = stakeXY(r.a), P2 = stakeXY(r.b); if (segX(A, B, P1, P2)) { const t = ((P1.x - A.x) * (P2.y - P1.y) - (P1.y - A.y) * (P2.x - P1.x)) / ((B.x - A.x) * (P2.y - P1.y) - (B.y - A.y) * (P2.x - P1.x)); if (!cut || t < cut) cut = t; } }
      ctx.strokeStyle = d.ghost ? 'rgba(110,220,255,.85)' : 'rgba(180,120,255,.85)'; ctx.lineWidth = 4; ctx.setLineDash([4, 12]); ctx.beginPath(); ctx.moveTo(A.x, A.y); const ex = cut ? A.x + (B.x - A.x) * cut : B.x, ey = cut ? A.y + (B.y - A.y) * cut : B.y; ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]); txt((d.ghost ? T('lbl_ghost') : T('lbl_fly')) + ' · ' + enName(k), A.x + (A.x > W / 2 ? -46 : 46), A.y + 46, d.ghost ? '#6ee0ff' : '#c08aff', 17); if (cut) txt('✕', ex, ey + 10, '#7CFF9A', 28); else if (d.ghost) txt('!', B.x + 30, B.y - 20, '#6ee0ff', 26); }
    ctx.setLineDash([]);
    ENTR.forEach(([c0], ei) => { const items = nx.filter(s => s[0] === ei); if (!items.length) { if (FEAT().gates) { ctx.fillStyle = 'rgba(20,14,8,.55)'; ctx.fillRect(cx(c0) - 26, GY - 4, 52, 52); txt('✕', cx(c0), GY + 32, '#ff8a7a', 30); } return; }
      let x = cx(c0) - (items.length - 1) * 21; if (FEAT().gates) { ctx.globalAlpha = .5 + .3 * Math.sin(G.t * 5); ctx.drawImage(glowImg('255,226,122', 48), cx(c0) - 48, GY - 40, 96, 96); ctx.globalAlpha = 1; }
      for (const [, k, n] of items) { const d = EN(k); x = Math.max(22, Math.min(W - 22, x)); const y0 = GY + 30;
        ctx.fillStyle = 'rgba(27,34,56,.9)'; ctx.strokeStyle = d.boss ? '#E0482F' : d.ghost ? '#6ee0ff' : d.fly ? '#c08aff' : d.ram || d.shoot || d.summon || d.axe ? '#ff9a3a' : '#F5B731'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y0, 20, 0, 7); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(x, y0, 18, 0, 7); ctx.clip(); drawChar(sprOf(k, d), x, y0 + (d.boss ? 30 : 16), { t: 0, h: d.boss ? 56 : 34, alpha: d.ghost ? .8 : null, noGl: 1 }); ctx.restore(); if (k !== 'boss') txt('' + Math.round(n * nKof() * (G.night ? 1.5 : 1.2)), x + 13, y0 + 22, '#fff', 14); x += 42; } }); }
  /* 무너진 터 깜빡임·성벽 체력 */
  const pul = .5 + .5 * Math.sin(G.t * 7); ctx.strokeStyle = 'rgba(255,240,180,' + (.4 + .5 * pul) + ')'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); if (!G.fixC) { G.fixC = []; for (let i = 0; i < grid.length; i++) if (grid[i] === 3 && fixOK(i)) G.fixC.push(i); } for (const i of G.fixC) ctx.strokeRect((i % COLS) * CS + 3, GY + ((i / COLS) | 0) * CS + 3, CS - 6, CS - 6); ctx.setLineDash([]); for (const i of G.fixC) txt('+', (i % COLS) * CS + CS / 2, GY + ((i / COLS) | 0) * CS + CS / 2 + 12 + Math.sin(G.t * 8 + i) * 4, 'rgba(255,240,180,' + (.6 + .4 * pul) + ')', 34);
  if (!day) for (let i = 0; i < grid.length; i++) if (grid[i] === 1 && G.whp[i] < G.wallMax * .7) { const x = (i % COLS) * CS, y = GY + ((i / COLS) | 0) * CS; ctx.strokeStyle = 'rgba(30,18,10,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 14, y + 4); ctx.lineTo(x + 26, y + 20); ctx.lineTo(x + 20, y + 34); if (G.whp[i] < G.wallMax * .35) { ctx.moveTo(x + 40, y); ctx.lineTo(x + 34, y + 18); ctx.lineTo(x + 46, y + 30); } ctx.stroke();
    ctx.fillStyle = '#3A2418'; ctx.fillRect(x + 8, y - 22, CS - 16, 6); ctx.fillStyle = G.whp[i] < G.wallMax * .35 ? '#E0482F' : '#F5B731'; ctx.fillRect(x + 9, y - 21, (CS - 18) * Math.max(0, G.whp[i] / G.wallMax), 4); }
  /* 낮: 탑 지을 수 있는 성벽 칸에 '+' (첫 탑 두 개 전이나 탑 카드를 끌 때) */
  if (day && (G.st.towers < 2 || ui.dragTw)) { const a = .45 + .4 * pul; for (let i = 0; i < grid.length; i++) if (grid[i] === 1 && !G.tw[i] && !G.sk[i] && !G.heroes.some(h => h.cell === i)) { const P = cellXY(i); ctx.fillStyle = 'rgba(27,34,56,' + a * .8 + ')'; ctx.beginPath(); ctx.arc(P.x, P.y - 14, 13, 0, 7); ctx.fill(); txt('+', P.x, P.y - 5, 'rgba(255,226,122,' + a + ')', 24); } }
  mk('pre'); if (GLon) { ctx = ui.tctx; ctx.setTransform(sc, 0, 0, sc, 0, OY * sc); ui.gl.begin(sc, OY, sh); ui.inU = 1; }  /* 시체(땅 위) */ for (const c of G.corpse) drawCorpse(c); for (const u of G.under || []) drawMound(u);
  /* 깊이 순서로 */
  const L = ui.L || (ui.L = []); L.length = 0;
  for (const i in G.tw) L.push([cy((i / COLS) | 0) + 26, 1, +i]);
  for (const i in G.sk) L.push([cy((+i / COLS) | 0) + 27, 2, +i]);
  for (const e of G.en) L.push([e.y + (EN(e.k).fly ? 200 : 0), 3, e]);
  L.push([G.p.y, 4, null]); for (const h of G.heroes) if (h.cell != null || h.role === 'support') L.push([h.y + (h.role === 'range' ? 28 : 0), 5, h]); for (const a of G.allies) L.push([a.y, 5, a]);
  for (const z of G.zones) L.push([z.y - 60, 6, z]); for (const i in G.posts || {}) L.push([cy((+i / COLS) | 0) + 24, 7, +i]); if (G.gob) L.push([G.gob.y, 8, null]);
  L.sort((a, b) => a[0] - b[0]);
  if (ui.gl && ui.gl.on) ui.gl.begin(sc, OY, sh);
  const KT = [0, 0, 0, 0, 0, 0, 0, 0, 0], KN = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (const it of L) { const k = it[1], o = it[2], q0 = performance.now(); if (k === 1) { glFlush(); drawTower(o); } else if (k === 2) { glFlush(); drawStake(o); } else if (k === 3) drawEnemy(o); else if (k === 4) drawP(); else if (k === 5) drawHero(o); else if (k === 6) { glFlush(); drawZone(o); } else if (k === 7) { glFlush(); drawPost(o); } else if (k === 8) { glFlush(); drawGob(); } KT[k] += performance.now() - q0; KN[k]++; } SG0.push(['k:' + KT.map((v, i) => i + '=' + Math.round(v) + '/' + KN[i]).join(','), performance.now()]);
  if (GLon) { ui.gl.flush(); ui.inU = 0; } mk('units');
  for (const r of G.ropes) drawRope(r);
  drawBond(); drawRec(); if (!window.__noF2) { cv3Draw(day, nx); fun2Draw(day); }
  /* 고르는 중 표시 */
  const ph = G.pickHero; if (ph) { ctx.strokeStyle = 'rgba(124,255,154,.8)'; ctx.lineWidth = 3; for (let i = 0; i < grid.length; i++) if (heroOK(ph, i)) ctx.strokeRect((i % COLS) * CS + 6, GY + ((i / COLS) | 0) * CS + 6, CS - 12, CS - 12);
    if (ui.drag && ui.drag.hero && ui.drag.cell != null) { const P = cellXY(ui.drag.cell), okk = heroOK(ph, ui.drag.cell); ctx.fillStyle = okk ? 'rgba(124,255,154,.45)' : 'rgba(224,72,47,.4)'; ctx.fillRect(P.x - CS / 2 + 2, P.y - CS / 2 + 2, CS - 4, CS - 4); drawChar(ph.spr, P.x, P.y + 10, { t: G.t, anim: 'idle', h: 104, alpha: .7, noGl: 1 }); if (okk && ph.role !== 'support') { const k0 = posKAt(ph, ui.drag.cell); txt(T('posK', k0.toFixed(1)), P.x, P.y - 80, k0 >= 2 ? '#7CFF9A' : k0 > 1 ? '#ffe27a' : '#ff9a7a', 20); } } }
  const dt0 = null; if (dt0 && dt0.cell != null) { const P = cellXY(dt0.cell), okk = grid[dt0.cell] === 1 && !G.tw[dt0.cell] && !G.sk[dt0.cell]; ctx.fillStyle = okk ? 'rgba(124,255,154,.35)' : 'rgba(224,72,47,.35)'; ctx.fillRect(P.x - CS / 2, P.y - CS / 2, CS, CS); ctx.globalAlpha = .75; drawPic(twPic(dt0.k), P.x, P.y + 4, SG.TW[dt0.k].h, .95); ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(P.x, P.y, SG.TW[dt0.k].rng || 60, 0, 7); ctx.stroke(); }
  if (G.aim != null) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.strokeRect(4, GY, W - 8, ROWS * CS); ctx.setLineDash([]); }
  if (day && G.pieces.length && G.ghost) { const cells = rot(SHAPES[G.pieces[G.cur]], G.rotN); for (const [x, y] of cells) { const c = G.ghost.c + x, r = G.ghost.r + y; ctx.fillStyle = 'rgba(124,255,154,.45)'; ctx.fillRect(c * CS + 2, GY + r * CS + 2, CS - 4, CS - 4); ctx.strokeStyle = '#7CFF9A'; ctx.lineWidth = 3; ctx.strokeRect(c * CS + 2, GY + r * CS + 2, CS - 4, CS - 4); }
    if (G.ghost.L == null) { G.ghost.L = canPlace(cells, G.ghost.c, G.ghost.r); if (G.ghost.L !== false) { const sv0 = cells.map(([x, y]) => grid[idx(G.ghost.c + x, G.ghost.r + y)]); cells.forEach(([x, y]) => grid[idx(G.ghost.c + x, G.ghost.r + y)] = 1); const F2 = bfs(); G.ghost.rt = routes(F2); cells.forEach(([x, y], i) => grid[idx(G.ghost.c + x, G.ghost.r + y)] = sv0[i]); } }
    const L2 = G.ghost.L, L0 = pathLenSum(FLOW); if (L2 !== false) { if (G.ghost.rt) { ctx.strokeStyle = L2 > L0 ? 'rgba(124,255,154,.9)' : 'rgba(255,240,180,.85)'; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -G.t * 40; for (const pts of G.ghost.rt) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } ctx.setLineDash([]); }
      const n0 = Math.round(L0 / ENTR.length), n1 = Math.round(L2 / ENTR.length); txt(T('pathAB', n0, n1) + (n1 - n0 ? ' (' + (n1 > n0 ? '+' : '') + (n1 - n0) + ')' : ''), Math.min(W - 80, Math.max(80, cx(G.ghost.c) + 30)), GY + G.ghost.r * CS - 14, n1 > n0 ? '#7CFF9A' : '#fff', 22); } }
  const pd = ui.pd; if (pd && pd.s != null && pd.moved) { const P = stakeXY(pd.s); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.arc(P.x, P.y, ROPE_MAX, 0, 7); ctx.fill(); const t = ui.stakeNear(pd.x, pd.y, 80, pd.s), okk = t != null && ropeLen(pd.s, t) <= Math.min(ROPE_MAX, G.rope), T2 = t != null ? stakeXY(t) : null;
    ctx.strokeStyle = okk ? '#7CFF9A' : '#fff3c0'; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(P.x, P.y - 50); ctx.lineTo(okk ? T2.x : pd.x, okk ? T2.y - 50 : pd.y); ctx.stroke(); ctx.setLineDash([]); if (okk) txt(T('rope') + ' ' + Math.round(ropeLen(pd.s, t)) + ' · ' + T('ropeLeft', Math.max(0, Math.round(G.rope - ropeLen(pd.s, t)))), pd.x, pd.y - 76, '#fff', 18); else txt(T('ropeMax', ROPE_MAX, Math.floor(G.rope)), pd.x, pd.y - 70, '#ffb0a0', 16); }
  mk('ui'); drawProj(); drawFx(); mk('fx');
  /* 밤: 푸른 톤 + 따뜻한 불빛 / 안개 / 눈·불티 */
  if (!day) { if (ui.nightDirty || !NIGHTC) mkNight(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(NIGHTC, 0, 0, cv.width, cv.height); ctx.setTransform(sc, 0, 0, sc, 0, OY * sc);
    if (FEAT().fog && ui.q > 0) { for (let k = 0; k < 6; k++) { const y = GY + 60 + k * 160 + Math.sin(G.t * .3 + k) * 30, x = ((G.t * 14 + k * 170) % 900) - 150; ctx.globalAlpha = .45; ctx.drawImage(glowImg('225,232,240', 64), x - 220, y - 70, 440, 140); } ctx.globalAlpha = 1; } }
  if (G.theme === 'burning' && ui.q > 0) for (let i = 0; i < grid.length; i += 1) if (grid[i] === 4 && (i + Math.floor(G.t * 2)) % 3 === 0) { const P = cellXY(i); ctx.globalAlpha = .35 + .25 * Math.sin(G.t * 6 + i); ctx.drawImage(glowImg('255,120,40', 32), P.x - 26, P.y - 26, 52, 52); ctx.globalAlpha = 1; }
  if ((FEAT().snow || G.theme === 'snow') && ui.q > 0) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (const f of SNOW) { const y = ((f[1] + G.t * 40 * f[2]) % (VH + 40)) - OY - 20, x = (f[0] + Math.sin(G.t + f[1]) * 12) % W; ctx.fillRect(x, y, 2.5 * f[2], 2.5 * f[2]); } }
  mk('night'); ctx.setTransform(1, 0, 0, 1, 0, 0); if (VIGC) ctx.drawImage(VIGC, 0, 0); ctx.setTransform(sc, 0, 0, sc, 0, OY * sc);
  if (!window.__noF2) shrBar();
  perf.rd = performance.now() - t0; if (perf.rd > 40) { let p0 = t0; (perf.seg || (perf.seg = [])).push(G.phase + ' ' + Math.round(perf.rd) + ': ' + SG0.map(([n, t]) => { const d = Math.round(t - p0); p0 = t; return n + d; }).join(' ') + ' end' + Math.round(performance.now() - p0)); if (perf.seg.length > 20) perf.seg.shift(); }
}
function glFlush() {}

/* ---------- 틀 돌리기 + 자동 품질(밤 중앙값 틀 시간으로 q 내리고 올림) ---------- */
const QD = [1.1, 1.5, 2]; ui.q = 2; let lastT = 0, raf = 0; const perf = { n: 0, sum: 0, t0: 0, good: 0, fr: [] };
function fit() { const r = ui.root; if (!r) return; const vw = r.clientWidth || innerWidth, vh = r.clientHeight || innerHeight; VH = Math.max(1240, Math.min(1480, Math.round(W * vh / vw))); OY = Math.round((VH - 1240) * .35); SC = Math.min(vw / W, vh / VH);
  DPR = Math.min(window.devicePixelRatio || 1, QD[ui.q]); const cv = ui.cv; cv.style.width = Math.round(W * SC) + 'px'; cv.style.height = Math.round(VH * SC) + 'px'; cv.width = Math.round(W * SC * DPR); cv.height = Math.round(VH * SC * DPR); sideFill(); GROUND = null; VIGC = null; ui.layerDirty = 1; ui.nightDirty = 1; TXC.clear(); if (G) mkProps(); if (ui.gl) ui.gl.resize(cv.width, cv.height); }

function setQ(q) { if (q === ui.q) return; ui.q = q; fit(); if (G) preload(); }
function loop(now) { if (!active.on) { raf = 0; return; } raf = requestAnimationFrame(loop); const real = Math.min(.05, (now - (lastT || now)) / 1000); lastT = now;
  const fast = (window.__sgBot && window.__sgBot.fast) || ((G && G.phase === 'night' && !G.over && window.__sgSpd) | 0) || 1; try { const a0 = performance.now(); for (let i = 0; i < fast; i++) update(real); if (ui.roadDirty) ui.RT = null; const a1 = performance.now(); render(); const a2 = performance.now(); if (ui.hud) ui.hud(); const a3 = performance.now(); perf.u = (perf.u || 0) * .95 + (a1 - a0) * .05; perf.r = (perf.r || 0) * .95 + (a2 - a1) * .05; perf.h = (perf.h || 0) * .95 + (a3 - a2) * .05; perf.um = Math.max((perf.um || 0) * .995, a1 - a0); perf.rm = Math.max((perf.rm || 0) * .995, a2 - a1); } catch (e) { if (!ui.err) { ui.err = 1; console.error('SG', e); } }
  const ms = now - (perf.last || now); perf.last = now; const bb = ui.botBusy; ui.botBusy = 0; if (ms > 0 && ms < 2000 && !(bb && ms > 34)) { perf.sum += ms; perf.n++; perf.fr.push(ms); if (perf.fr.length > 600) perf.fr.shift(); if (ms > 120 && G) (perf.big || (perf.big = [])).push([Math.round(ms), G.phase, Math.round((G.t - (G.nightT0 || 0)) * 10) / 10]); }
  if (now - perf.t0 > 2000) { const rec = perf.fr.slice(-Math.max(1, perf.n)).sort((a, b) => a - b), av = rec.length ? Math.max(rec[rec.length >> 1], rec.reduce((x, y) => x + y, 0) / rec.length) : 16; perf.t0 = now; perf.sum = 0; perf.n = 0; if (!G || G.phase !== 'night' || G.t - (G.nightT0 || 0) < 3) { perf.good = 0; return; } if (window.__sgQ != null) setQ(window.__sgQ); else if (av > 20 && ui.q > 0) { setQ(ui.q - 1); perf.good = 0; perf.down = (perf.down || 0) + 1; } else if (av < 14) { if (++perf.good >= 4 + 3 * (perf.down || 0) && ui.q < 2) { setQ(ui.q + 1); perf.good = 0; } } else perf.good = 0; } }


/* ---------- WebGL 묶음 그리기(시험, ?sggl=1 또는 기기 값 sg_gl=1): 캔버스 3겹 = 바닥 2D(#sgCv) · 캐릭터·그림자·시체·탑·말뚝 WebGL(#sgGl) · 위 2D(#sgTop: 금줄·체력 막대·글자·효과·밤 덮개)
   깊이 순서는 WebGL 안에서 그대로, 같은 그림이 이어지면 한 번에 그림. WebGL 이 없으면 2D 그대로 ---------- */
const glWant = () => { try { return /[?&]sggl=1/.test(location.search) || localStorage.getItem('sg_gl') === '1'; } catch (e) { return false; } };
function mkGL() { if (ui.gl !== undefined) return ui.gl; ui.gl = null; if (!glWant() || !ui.cv) return null;
  const st = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none';
  const c = document.createElement('canvas'); c.id = 'sgGl'; c.style.cssText = st; const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false }); if (!gl) return null;
  const t = document.createElement('canvas'); t.id = 'sgTop'; t.style.cssText = st; ui.cv.after(c); c.after(t); ui.top = t; ui.tctx = t.getContext('2d');
  const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); return s; }, pg = gl.createProgram();
  gl.attachShader(pg, sh(gl.VERTEX_SHADER, 'attribute vec2 p;attribute vec2 u;attribute vec2 a;uniform vec2 rs;varying vec2 vu;varying vec2 va;void main(){vu=u;va=a;gl_Position=vec4(p.x/rs.x*2.0-1.0,1.0-p.y/rs.y*2.0,0.0,1.0);}'));
  gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D tx;varying vec2 vu;varying vec2 va;void main(){vec4 c=texture2D(tx,vu);c.rgb+=c.rgb*va.y+vec3(va.y*0.6)*c.a;gl_FragColor=c*va.x;}'));
  gl.linkProgram(pg); if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) { c.remove(); t.remove(); return null; } gl.useProgram(pg);
  const MAXQ = 600, buf = new Float32Array(MAXQ * 6 * 6), vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
  const L = n => gl.getAttribLocation(pg, n), lp = L('p'), lu = L('u'), la = L('a'); [lp, lu, la].forEach(l => gl.enableVertexAttribArray(l)); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 24, 8); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 24, 16);
  const urs = gl.getUniformLocation(pg, 'rs'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const TX = new Map(); let cur = null, n = 0, K = 1, OYp = 0, SX = 0, SY = 0, draws = 0;
  const texOf = src => { let o = TX.get(src); if (o) return o; const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); } catch (e) {} o = { tx, w: src.width || src.naturalWidth, h: src.height || src.naturalHeight }; TX.set(src, o); if (TX.size > 400) { for (const [k, v] of TX) { gl.deleteTexture(v.tx); TX.delete(k); if (TX.size < 300) break; } } return o; };
  const G0 = { on: true, c, gl,
    resize(w, h) { c.width = w; c.height = h; t.width = w; t.height = h; c.style.width = t.style.width = ui.cv.style.width; c.style.height = t.style.height = ui.cv.style.height; gl.viewport(0, 0, w, h); gl.uniform2f(urs, w, h); },
    begin(sc, oy, shk) { K = sc; OYp = oy * sc; SX = shk ? (Math.random() - .5) * shk * 2 * sc : 0; SY = shk ? (Math.random() - .5) * shk * 2 * sc : 0; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); n = 0; cur = null; draws = 0; },
    quad(src, sx, sy, sw, sh0, dx, dy, dw, dh, al, tint) { const o = texOf(src); if (o !== cur) { G0.flush(); cur = o; gl.bindTexture(gl.TEXTURE_2D, o.tx); } if (n >= MAXQ) G0.flush();
      const x0 = dx * K + SX, y0 = dy * K + OYp + SY, x1 = x0 + dw * K, y1 = y0 + dh * K, u0 = sx / o.w, v0 = sy / o.h, u1 = (sx + sw) / o.w, v1 = (sy + sh0) / o.h, A = al == null ? 1 : al, Tn = tint || 0; let i = n * 36;
      for (const [x, y, u, v] of [[x0, y0, u0, v0], [x1, y0, u1, v0], [x0, y1, u0, v1], [x0, y1, u0, v1], [x1, y0, u1, v0], [x1, y1, u1, v1]]) { buf[i++] = x; buf[i++] = y; buf[i++] = u; buf[i++] = v; buf[i++] = A; buf[i++] = Tn; } n++; },
    flush() { if (!n) return; gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(0, n * 36)); gl.drawArrays(gl.TRIANGLES, 0, n * 6); n = 0; draws++; },
    get draws() { return draws; } };
  ui.gl = G0; return G0; }
/* 그림 한 장(캔버스·그림)을 지금 겹에 맞게: WebGL 그리는 중이면 WebGL 로 */
function gimg(src, dx, dy, dw, dh, al) { if (ui.gl && ui.gl.on && ui.inU) { ui.gl.quad(src, 0, 0, src.width || src.naturalWidth, src.height || src.naturalHeight, dx, dy, dw, dh, al == null ? 1 : al, 0); return; } if (al != null) ctx.globalAlpha = al; ctx.drawImage(src, dx, dy, dw, dh); if (al != null) ctx.globalAlpha = 1; }


/* ---------- CV3 그리기: 새 칸(바닥 층)·지킬 것·두더지·도깨비·배·작은 사당·눈보라·우두머리 시간. 그림은 기존 것(props·sur)만, 나머지는 코드로 ---------- */
function cellG3(g, i, th) { const v = grid[i], c = i % COLS, r = (i / COLS) | 0, x = c * CS, y = GY + r * CS, OL = '#3A2418';
  if (isPit(i) && v === 0) { ell(g, x + 30, y + 34, 22, 12, 'rgba(40,26,16,.75)'); ell(g, x + 30, y + 32, 16, 8, '#1a100a'); g.strokeStyle = '#8a6a40'; g.lineWidth = 2; g.beginPath(); g.ellipse(x + 30, y + 34, 24, 13, 0, 0, 7); g.stroke(); return; }
  if (v === 6) { /* 열린 성문: 양쪽 기둥 + 열린 문짝 */ g.fillStyle = 'rgba(' + th.dk + ',.25)'; g.fillRect(x, y, CS, CS); for (const s of [0, 1]) { const px = x + (s ? CS - 9 : 1); g.fillStyle = '#6b4a22'; g.fillRect(px, y - 6, 8, CS + 4); g.strokeStyle = OL; g.lineWidth = 1.6; g.strokeRect(px, y - 6, 8, CS + 4); g.save(); g.translate(s ? x + CS - 9 : x + 9, y + 4); g.transform(1, 0, s ? -.6 : .6, 1, 0, 0); g.fillStyle = '#8a5a2c'; g.fillRect(s ? -16 : 0, 0, 16, CS - 10); g.strokeRect(s ? -16 : 0, 0, 16, CS - 10); g.restore(); } return; }
  if (v === 7) { /* 대나무 */ g.fillStyle = 'rgba(40,80,30,.35)'; g.fillRect(x, y, CS, CS); for (let k = 0; k < 5; k++) { const bx = x + 7 + k * 11 + ((r + k) % 2) * 3, h0 = 52 + ((c * 7 + k * 5) % 14); g.fillStyle = k % 2 ? '#5f9a3e' : '#76b04c'; g.fillRect(bx, y + CS - h0, 6, h0); g.strokeStyle = 'rgba(30,50,20,.8)'; g.lineWidth = 1; g.strokeRect(bx, y + CS - h0, 6, h0); for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(bx, y + CS - j * 15); g.lineTo(bx + 6, y + CS - j * 15); g.stroke(); } g.fillStyle = '#8fcf5a'; g.beginPath(); g.ellipse(bx + 9, y + CS - h0 + 6, 8, 2.5, -.5, 0, 7); g.fill(); } return; }
  if (v === 8) { /* 빙판 */ g.fillStyle = 'rgba(200,235,255,.85)'; g.fillRect(x + 1, y + 1, CS - 2, CS - 2); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 10, y + 40); g.lineTo(x + 26, y + 18); g.moveTo(x + 30, y + 50); g.lineTo(x + 50, y + 26); g.stroke(); g.strokeStyle = 'rgba(90,140,190,.6)'; g.lineWidth = 1; g.strokeRect(x + 1, y + 1, CS - 2, CS - 2); return; }
  if (v === 9) { /* 늪 */ g.fillStyle = 'rgba(60,70,40,.92)'; g.fillRect(x, y, CS, CS); for (let k = 0; k < 4; k++) ell(g, x + 12 + (k * 17) % 40, y + 14 + (k * 23) % 36, 5 + k % 3, 3, 'rgba(140,160,80,.7)'); g.strokeStyle = 'rgba(30,30,20,.6)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, CS - 2, CS - 2); return; }
  if (v === 10) { /* 독 칸 */ g.fillStyle = 'rgba(110,60,140,.55)'; g.fillRect(x, y, CS, CS); for (let k = 0; k < 3; k++) { g.globalAlpha = .6; g.drawImage(glowImg('150,255,90', 24), x + 4 + k * 16, y + 10 + (k % 2) * 20, 26, 26); } g.globalAlpha = 1; return; }
  if (v === 11) { /* 배 닿는 곳(나루 판자) */ g.fillStyle = '#8a5a34'; g.strokeStyle = OL; g.lineWidth = 1.4; for (let k = 0; k < 5; k++) { g.fillRect(x + 3, y + 4 + k * 11, CS - 6, 9); g.strokeRect(x + 3, y + 4 + k * 11, CS - 6, 9); } return; }
  if (v === 12) { ell(g, x + 30, y + 44, 24, 9, 'rgba(20,14,8,.3)'); g.fillStyle = '#9d8d72'; g.fillRect(x + 8, y + 30, CS - 16, 20); g.strokeStyle = OL; g.lineWidth = 1.6; g.strokeRect(x + 8, y + 30, CS - 16, 20); } }
/* 닫힌 성문(성벽 위 나무 문) */
function gateG(g, i) { const x = (i % COLS) * CS, y = GY + ((i / COLS) | 0) * CS; g.fillStyle = '#7a4a22'; g.fillRect(x + 8, y + 8, CS - 16, CS - 12); g.strokeStyle = '#3A2418'; g.lineWidth = 2; g.strokeRect(x + 8, y + 8, CS - 16, CS - 12); g.beginPath(); g.moveTo(x + 30, y + 8); g.lineTo(x + 30, y + CS - 4); g.stroke(); g.fillStyle = '#d8b04a'; for (const yy of [18, 36]) for (const xx of [16, 40]) { g.beginPath(); g.arc(x + xx, y + yy, 2.6, 0, 7); g.fill(); } g.fillStyle = '#c0392b'; g.fillRect(x + 4, y + 2, CS - 8, 5); }
/* 지킬 것: 집(기존 집 그림)·봉화대(불·연기)·등불 */
function drawPost(i) { const o = G.posts[i]; if (!o) return; const P = cellXY(i), x = P.x, y = P.y + 18, down = o.hp <= 0;
  if (o.k === 'house') { ctx.globalAlpha = down ? .45 : 1; drawPic('sprites/props/house_a.png', x, y, 70, .95); ctx.globalAlpha = 1; if (down) { gimg(glowImg('255,120,40', 32), x - 30, y - 60, 60, 60, .6); } }
  else if (o.k === 'beacon') { shadow(x, y - 4, 20, 7, 'rgba(0,0,0,.3)'); ctx.fillStyle = '#8a7a62'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x - 12, y - 46); ctx.lineTo(x + 12, y - 46); ctx.lineTo(x + 20, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a4a3a'; ctx.fillRect(x - 15, y - 52, 30, 8);
    if (!down) { const f = .7 + .3 * Math.sin(G.t * 9 + i); gimg(glowImg('255,170,60', 48), x - 34, y - 96, 68, 68, .85 * f); addImg(IM['img/fx/vfx_fire.webp'] && ok(IM['img/fx/vfx_fire.webp']) ? IM['img/fx/vfx_fire.webp'] : glowImg('255,120,40', 24), x - 14, y - 90, 28, 40); } else { ctx.fillStyle = 'rgba(80,80,80,.5)'; ctx.beginPath(); ctx.arc(x + Math.sin(G.t) * 4, y - 70 - (G.t * 20) % 30, 9, 0, 7); ctx.fill(); } }
  else { /* 등불 */ ctx.fillStyle = '#3A2418'; ctx.fillRect(x - 2, y - 56, 4, 56); if (!drawPic('sprites/props/lantern.png', x, y - 30, 42, .95)) { ctx.fillStyle = o.lit ? '#ffb84a' : '#555'; ctx.fillRect(x - 9, y - 62, 18, 22); } if (o.lit) gimg(glowImg('255,200,90', 48), x - 60, y - 100, 120, 120, .45 + .1 * Math.sin(G.t * 5 + i)); else { txt('!', x, y - 72, '#6ee0ff', 26); ctx.strokeStyle = 'rgba(255,226,122,' + (.4 + .4 * Math.sin(G.t * 6)) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 40, 26, 0, 7); ctx.stroke(); } }
  if (o.k !== 'lamp' && !down && o.hp < o.max) { const w = 44, yy = y - 78; ctx.fillStyle = '#3A2418'; ctx.fillRect(x - w / 2 - 1, yy - 1, w + 2, 7); ctx.fillStyle = o.hp < o.max * .4 ? '#E0482F' : '#F5B731'; ctx.fillRect(x - w / 2, yy, w * o.hp / o.max, 5); } }
function drawMound(u) { const a = .5 + .3 * Math.sin(u.t * 10); ctx.fillStyle = 'rgba(110,80,50,' + a + ')'; ctx.beginPath(); ctx.ellipse(u.x, u.y + 6, 16, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(70,50,30,.8)'; ctx.beginPath(); ctx.arc(u.x + Math.sin(u.t * 14) * 5, u.y + 2, 4, 0, 7); ctx.fill(); }
function drawGob() { const g = G.gob; if (!g) return; shadow(g.x, g.y + 2, 18, 6, 'rgba(0,0,0,.3)'); const ring = Math.max(0, g.t / 10); ctx.strokeStyle = 'rgba(245,183,49,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(g.x, g.y, 30, -Math.PI / 2, -Math.PI / 2 + ring * 6.28); ctx.stroke();
  if (!drawPic(SG.EVT.pics.gob, g.x, g.y + 6, 74, .95)) { ctx.fillStyle = '#F5B731'; ctx.beginPath(); ctx.arc(g.x, g.y - 24, 16, 0, 7); ctx.fill(); } }
/* 그 밖(유닛 다음에): 배·작은 사당 체력·눈보라·우두머리 시간·낮 배 예고 */
function cv3Draw(day, nx) {
  if (LAND.length) LAND.forEach(([c, r], li) => { const has = nx.some(s => s[0] === 10 + li); if (!has) return; const x = cx(c), y = cy(r) - 44; drawPic('sprites/props/boat.png', x + (c ? -8 : 8), y + 10, 46, .95);
    if (day) { let xx = x + (c ? -34 : 34); for (const [ei, k, n] of nx) { if (ei !== 10 + li) continue; const d = EN(k); ctx.fillStyle = 'rgba(27,34,56,.9)'; ctx.strokeStyle = '#ff9a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(xx, y + 4, 18, 0, 7); ctx.fill(); ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.arc(xx, y + 4, 16, 0, 7); ctx.clip(); drawChar(sprOf(k, d), xx, y + 18, { t: 0, h: 30, noGl: 1 }); ctx.restore(); txt('' + Math.round(n * 1.5), xx + 12, y + 24, '#fff', 13); xx += c ? -38 : 38; } } });
  if (G.shr2Max) { const S = SHR2(), w = 70; ctx.fillStyle = '#3A2418'; ctx.fillRect(S.x - 4, S.y - 112, w + 4, 12); ctx.fillStyle = G.shr2 < G.shr2Max * .35 ? '#E0482F' : '#3FB89A'; ctx.fillRect(S.x - 2, S.y - 110, w * Math.max(0, G.shr2) / G.shr2Max, 8); }
  if (G.storm && ui.q > 0) { ctx.fillStyle = 'rgba(230,240,255,.22)'; ctx.fillRect(0, GY - 40, W, ROWS * CS + 80); ctx.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 40; k++) { const x = ((k * 97 + G.t * 520) % (W + 100)) - 50, y = GY + ((k * 151 + G.t * 260) % (ROWS * CS)); ctx.fillRect(x, y, 10, 2); } }
  if (G.bossTL > 0) txt(T('bossTL', Math.ceil(G.bossTL)), W / 2, GY - 34, G.bossTL < 20 ? '#ff6a50' : '#ffe27a', 26);
  if (FEAT().lamp && day) for (const i in G.tw) if (!lampOK(cellXY(+i).x, cellXY(+i).y)) { const P = cellXY(+i); txt('✕', P.x, P.y - 40, '#ff8a7a', 22); } }
/* CV3-hf2 넓은 화면(폴드 펼침 등): 판 양옆 검은 띠 대신 같은 지역 바닥 그림으로 채우고 판 가장자리를 부드럽게 */
function sideFill() { try { if (!ui.root || !ui.cv) return; const vw = ui.root.clientWidth || innerWidth, cw = W * SC; const pad = vw - cw >= 8 ? Math.floor((vw - cw) / 2) + 'px' : ''; for (const id of ['sgBot', 'sgCtx']) { const el = document.getElementById(id); if (el) { el.style.left = pad; el.style.right = pad; } } if (vw - cw < 8 || !G) { ui.root.style.background = ''; ui.cv.style.boxShadow = ''; return; } const th = SG.THEME[G.theme] || SG.THEME.village;
  const side = (vw - cw) / 2, vh = ui.root.clientHeight || innerHeight, pr = th.top.concat(th.bot), L = []; let s0 = 7 + (G.ch | 0) * 3; const r0 = () => { s0 = (s0 * 16807) % 2147483647; return (s0 - 1) / 2147483646; };
  if (side > 60) for (let k = 0; k < 6; k++) { const left = k % 2 === 0, sz = Math.round(Math.min(side * .45, 86 * SC)), x = left ? side * (.1 + .4 * r0()) : vw - side * (.1 + .4 * r0()) - sz, y = vh * (.08 + k * .14 + .04 * r0()); L.push('url(sprites/props/' + pr[(r0() * pr.length) | 0] + '.png) ' + Math.round(x) + 'px ' + Math.round(y) + 'px/' + sz + 'px auto no-repeat'); }
  ui.root.style.background = L.concat(['linear-gradient(rgba(10,8,6,.12),rgba(10,8,6,.12))', 'url(img/ground/ui5_' + G.theme + '.webp?v=1) center top/' + Math.round(th.ts * SC) + 'px repeat', '#14100c']).join(','); ui.cv.style.boxShadow = '0 0 70px 30px rgba(0,0,0,.18)'; } catch (e) {} }




/* 검은 바탕 효과 그림(폭발·불·번개)은 더해 그리기(검은 네모 없애기) */
function addImg(i, x, y, w, h) { const o = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(i, x, y, w, h); ctx.globalCompositeOperation = o; }


/* ---------- 화면 틀(DOM): UI1 글꼴(KZTitle·KZBody)·색(먹남색·황금·단청 주홍)·단추·창 토큰, UI2 위 정보(알림 한 번에 하나) ---------- */
const CSS = '#sgRoot{position:fixed;inset:0;z-index:8500;background:#16120e;display:none;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:KZBody,var(--kz-font,sans-serif);color:#fff}' +
 '#sgRoot.on{display:block}#sgCv{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);touch-action:none}' +
 '#sgHud{position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top,0px) + 6px) 8px 0;display:flex;gap:5px;flex-wrap:wrap;justify-content:center;pointer-events:none}' +
 '.sgP{background:rgba(27,34,56,.86);border:2px solid rgba(245,183,49,.55);border-radius:99px;padding:2px 10px;font-weight:800;font-size:14px;line-height:20px;display:flex;align-items:center;gap:5px;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.35)}' +
 '.sgBarO{width:64px;height:9px;border-radius:5px;background:#3A2418;overflow:hidden;display:inline-block}.sgBarO i{display:block;height:100%;background:#3FB89A}.sgNb{width:46px;height:6px;border-radius:3px;background:#3A2418;overflow:hidden;display:inline-block}.sgNb i{display:block;height:100%;background:#F5B731}' +
 '#sgHint{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 36px);max-width:92%;text-align:center;pointer-events:none;font-family:KZTitle,KZBody,sans-serif;font-size:15px;line-height:1.3;color:#fff0d0;background:rgba(14,18,34,.82);border-top:2px solid #F5B731;border-bottom:2px solid #F5B731;padding:4px 14px;border-radius:10px;opacity:0;transition:opacity .25s}#sgHint.on{opacity:1}#sgHint.p3{border-color:#E0482F;color:#ffd8c8}#sgHint.warn{background:rgba(150,22,14,.93);border-color:#FFD34A;color:#fff;font-weight:900;box-shadow:0 0 14px rgba(224,72,47,.75);animation:sgWarnP .9s ease-in-out 3}@keyframes sgWarnP{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.06)}}' +
 '#sgBand{position:absolute;left:0;right:0;top:34%;text-align:center;pointer-events:none;font-family:KZTitle,sans-serif;font-size:34px;color:#ffe070;text-shadow:0 3px 0 #3A2418,0 0 14px #000;opacity:0;transition:opacity .4s}#sgBand.on{opacity:1}' +
 '#sgCut{position:absolute;left:-10px;top:40%;display:flex;align-items:center;gap:8px;pointer-events:none;opacity:0;transform:translateX(-40px);transition:opacity .2s,transform .2s;background:linear-gradient(90deg,rgba(14,18,34,.92),rgba(14,18,34,0));padding:6px 40px 6px 18px;border-top:3px solid var(--cc,#F5B731);border-bottom:3px solid var(--cc,#F5B731)}#sgCut.on{opacity:1;transform:none}#sgCut img{width:64px;height:64px;border-radius:50%;border:3px solid var(--cc,#F5B731)}#sgCut b{font-family:KZTitle,sans-serif;font-size:24px;color:#fff3c0;text-shadow:0 2px 0 #3A2418}' +
 '#sgBot{position:absolute;left:0;right:0;bottom:0;padding:4px 6px calc(env(safe-area-inset-bottom,0px) + 5px);display:flex;flex-direction:column;gap:4px;background:linear-gradient(rgba(16,12,10,0),rgba(16,12,10,.9) 26%)}' +
 '.sgRow{display:flex;align-items:center;gap:5px;min-width:0}#sgTws{overflow-x:auto;scrollbar-width:none}#sgTws::-webkit-scrollbar,#sgTals::-webkit-scrollbar{display:none}#sgTals{flex:1;display:flex;gap:5px;align-items:center;overflow-x:auto;min-width:0;scrollbar-width:none}' +
 '.sgTw{flex:none;width:60px;height:72px;border-radius:12px;border:3px solid #d8b56a;background:linear-gradient(#2b3350,#1B2238);position:relative;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:2px;box-shadow:0 3px 0 #000}' +
 '.sgTw img{position:absolute;left:50%;top:2px;transform:translateX(-50%);height:44px;max-width:56px;object-fit:contain}.sgTw .n{font-size:10px;font-weight:800;line-height:11px;max-width:56px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#f4e9d2}.sgTw .c{font-size:12px;font-weight:900;color:#F5B731;line-height:13px}' +
 '.sgTw.sel{border-color:#7CFF9A;box-shadow:0 0 0 3px rgba(124,255,154,.45)}.sgTw.no{filter:grayscale(.8) brightness(.7)}.sgTw.lock{opacity:.5;border-style:dashed}.sgTw.new::after{content:"NEW";position:absolute;right:-4px;top:-6px;background:#E0482F;color:#fff;font-size:9px;font-weight:900;border-radius:6px;padding:0 3px}' +
 '.sgT{flex:none;width:54px;height:54px;border-radius:12px;border:3px solid #6b4a22;background:#2a1e14 center/cover no-repeat;position:relative;display:flex;align-items:center;justify-content:center;box-sizing:border-box;box-shadow:0 3px 0 #000}' +
 '.sgT.sel{border-color:#7CFF9A;box-shadow:0 0 0 3px rgba(124,255,154,.4)}.sgT .c{position:absolute;inset:0;border-radius:9px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;text-shadow:0 1px 2px #000}' +
 '.sgT .r{position:absolute;left:-2px;right:-2px;bottom:-3px;font-size:10px;font-weight:900;text-align:center;background:rgba(0,0,0,.72);border-radius:6px;line-height:13px}.sgT .bd{position:absolute;right:-4px;top:-6px;color:#ff8ab0;font-size:14px;text-shadow:0 1px 0 #000}' +
 '.sgT.ult{border-color:#ffd25a;box-shadow:0 0 10px #ffd25a}' +
 '.sgB{flex:none;min-width:64px;padding:0 10px;height:52px;border-radius:14px;border:3px solid #3A2418;background:linear-gradient(180deg,#ffe066 0%,#ffb020 55%,#f08a00 100%);box-shadow:0 4px 0 #8a4a00,inset 0 2px 0 rgba(255,255,255,.6);color:#5a2500;font-family:KZTitle,KZBody,sans-serif;font-size:17px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-sizing:border-box;text-align:center;line-height:1.1}' +
 '.sgB.full{animation:sgShake .6s ease-in-out infinite;box-shadow:0 0 14px #ffd25a,0 4px 0 #8a4a00}@keyframes sgShake{0%,100%{transform:rotate(0)}25%{transform:rotate(-4deg) scale(1.05)}75%{transform:rotate(4deg) scale(1.05)}}.sgB:active{transform:scale(.94)}.sgB.s{background:#1B2238;color:#f4e9d2;border:2px solid #F5B731;box-shadow:0 3px 0 #000;font-size:14px;height:42px;min-width:0;padding:0 9px}.sgB.dis{opacity:.45;filter:grayscale(.6)}' +
 '#sgCtx{position:absolute;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 150px);display:none;gap:8px;justify-content:center}#sgCtx .sgB{flex:1 1 0;max-width:33%;height:46px}' +
 '#sgOv{position:absolute;inset:0;background:rgba(6,4,2,.66);display:none;align-items:center;justify-content:center;z-index:5}#sgOv.on{display:flex}' +
 '#sgBox{width:min(94vw,480px);max-height:92vh;overflow:auto;background:#1B2238;border:4px solid #F5B731;border-radius:18px;padding:14px;box-sizing:border-box;text-align:center;box-shadow:0 6px 0 rgba(0,0,0,.35),0 0 0 3px #3A2418,0 18px 44px rgba(0,0,0,.55);animation:sgPop .25s cubic-bezier(.2,1.4,.4,1)}@keyframes sgPop{from{transform:scale(.85);opacity:0}to{transform:none;opacity:1}}' +
 '#sgBox h2{margin:2px 0 6px;font-family:KZTitle,sans-serif;font-weight:400;font-size:24px;color:#ffe3a3}#sgBox p{margin:4px 0 8px;font-size:14px;color:#dfe6ff;line-height:1.45}' +
 '.sgCards{display:flex;gap:8px;justify-content:center}.sgCard{flex:1;min-width:0;background:#F4E9D2;color:#3A2418;border:3px solid #6b4a22;border-radius:14px;padding:8px 4px;cursor:pointer;font-size:13px;box-shadow:0 4px 0 #3A2418}.sgCard b{display:block;margin:4px 0;font-family:KZTitle,sans-serif;font-weight:400;font-size:15px}.sgCard small{font-size:12px;font-weight:800;color:#7a3300}.sgCard.evo{background:linear-gradient(#fff1c0,#f5d77a);border-color:#E0482F}' +
 '.sgSk{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0}.sgSkI{background:#2a3150;border:2px solid #4a5070;border-radius:10px;padding:3px;font-size:11px;line-height:1.2;cursor:pointer}.sgSkI img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;display:block}.sgSkI.on{border-color:#7CFF9A}' +
 '.sgSlots{display:flex;gap:6px;justify-content:center;margin:6px 0;flex-wrap:wrap}.sgSlot{width:68px;border:3px solid #d8b56a;border-radius:12px;padding:3px;font-size:11px;background:#2a3150;cursor:pointer;position:relative}.sgSlot img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;display:block}.sgSlot.sel{border-color:#7CFF9A}.sgSlot.newS{animation:sgNew 1s ease-in-out 3}@keyframes sgNew{50%{box-shadow:0 0 0 6px rgba(245,183,49,.7)}}' +
 '.sgHg{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:4px 0}.sgHg div{position:relative;cursor:pointer;border:2px solid #4a5070;border-radius:9px;overflow:hidden;font-size:9px;line-height:11px;background:#2a3150}.sgHg img{width:100%;aspect-ratio:1;object-fit:cover;display:block}.sgHg .on{border-color:#7CFF9A;opacity:.55}';
const $ = id => document.getElementById(id);
function skIcon(id) { return ((window.KZSK3 && window.KZSK3[id]) ? 'img/sk3/' : 'img/skills/') + id + '.webp'; }
function heroIcon(id) { return 'img/ui/hero_' + id + '.webp?v=4'; }
const twName = k => k === 'drum' ? T('drum') : NM(((window.JZD && JZD.TUR && JZD.TUR[k]) || {}).name || T(k));
function mkDom() { if (ui.root) return; const st = document.createElement('style'); st.id = 'sgCss'; st.textContent = CSS; document.head.appendChild(st);
  const r = document.createElement('div'); r.id = 'sgRoot'; r.innerHTML = '<canvas id="sgCv"></canvas><div id="sgHud"></div><div id="sgHint"></div><div id="sgBand"></div><div id="sgCut"><img alt=""><b></b></div><div id="sgCtx"></div><div id="sgBot"><div class="sgRow" id="sgTws"></div><div class="sgRow"><div id="sgTals"></div><div class="sgB" id="sgGo"></div></div></div><div id="sgOv"><div id="sgBox"></div></div>';
  document.body.appendChild(r); ui.root = r; ui.cv = $('sgCv'); ui.ctx = ui.cv.getContext('2d', { alpha: false }); ui.cv.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('resize', () => { if (active.on) fit(); }); bindInput();
  $('sgGo').addEventListener('click', () => { if (!G) return; if (G.phase === 'day' && G.dayAt && performance.now() - G.dayAt < (SG.GOWAIT || 2500)) return; if (G.phase === 'day') { const ps = planList().length ? planSum() : null; if (ps && ps.over) hint(T('planShort', ps.over), 2); else startNight(); } else if (G.phase === 'night') { if (!useDance()) hint(T('dance') + ' ' + Math.floor(G.dance * 100) + '%', 1.2); } closeCtx(); }); }
/* 알림: 한 번에 하나(UI2 규칙). 순위 높은 것이 보이는 동안 낮은 것은 기다렸다가 4초 넘으면 버림 */
let hintT = 0, hintP = 0; const HQ = [];
ui.hint = (s, t, pr) => { const h = $('sgHint'); if (!h) return; pr = pr || 0; if (!s) { if (hintP <= 0) { h.classList.remove('on'); hintT = 0; } return; }
  if (hintT && performance.now() < hintT && pr < hintP) { if (pr >= 1 || HQ.length < 2) HQ.push([s, t, pr, performance.now()]); return; } h.textContent = s; h.className = 'on' + (pr >= 3 ? ' p3' : '') + (/^⚠/.test(s) ? ' warn' : ''); /* CV3-e: ⚠ 경고는 위쪽 같은 자리 빨간 띠 */ hintT = performance.now() + (t || 6) * 1000; hintP = pr; };
function hintTick() { if (hintT && performance.now() > hintT) { hintT = 0; hintP = 0; $('sgHint').classList.remove('on'); while (HQ.length) { const q = HQ.shift(); if (performance.now() - q[3] < 4000 || q[2] >= 2) { ui.hint(q[0], q[1], q[2]); break; } } } }
ui.nightBand = (n, boss) => { const b = $('sgBand'); if (!b || BOT()) return; b.textContent = T('nightN', n) + (boss ? ' — ' + T('bossCome') : ''); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 1600); };
ui.cutin = h => { const c = $('sgCut'); if (!c || BOT()) return; c.style.setProperty('--cc', 'rgb(' + h.ucol + ')'); c.querySelector('img').src = heroIcon(h.id); c.querySelector('b').textContent = h.un; c.classList.add('on'); clearTimeout(ui.cutT); ui.cutT = setTimeout(() => c.classList.remove('on'), 1100); };
const MUS = {}; let musCur = '';
ui.music = k => { if (BOT() || k === musCur) return; musCur = k; for (const n in MUS) if (n !== k && !MUS[n].paused) MUS[n].pause(); if (!k) return; let on = true; try { const S = window.JZMeta && JZMeta.save && JZMeta.save(); if (S && S.music === false) on = false; } catch (e) {} if (!on || window.__kzBgmOff === true) return;
  let a = MUS[k]; const mu = 'audio/' + (window.KZMUSF ? KZMUSF(k) : k) + '.mp3'; /*MUS1-sg 새 곡 이름(옛 음악 선택 따름)*/ if (!a) { a = MUS[k] = document.createElement('audio'); a.src = mu; a.loop = true; a.preload = 'auto'; } else if (a.src.indexOf(mu) < 0) a.src = mu; let v = 1; try { v = +(localStorage.getItem('kz_bgmv') || 1); } catch (e) {} a.volume = Math.max(0, Math.min(1, .45 * v)); try { a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} };
ui.loseTip = go => { const k = topHit(G.shrAll), d = SG.EN[k] || {}, isB = k === G.bossKey, tip = d.dig ? 'tip_dig' : d.climb ? 'tip_climb' : d.shade ? 'tip_shade' : d.hunt ? 'tip_hunt' : d.bomb || d.jump ? 'tip_bomb' : k === 'house' || k === 'beacon' ? 'tip_house' : d.ghost ? 'tip_rope' : d.fly ? 'tip_air' : isB || d.elite ? 'tip_boss' : d.ram || d.siege ? 'tip_wall' : d.shoot ? 'tip_shoot' : d.summon ? 'tip_summon' : 'tip_long';
  const nm = k ? enName(k) : ''; ui.root.classList.add('on');
  openOv('<h2>' + T(G.quit ? 'loseQuit' : G.shr2Max && G.shr2 <= 0 && G.shr > 0 ? 'loseT2' : 'loseT') + '</h2>' + (k ? '<p>' + T('loseBy', nm, Math.round(G.shrAll[k])) + '</p>' : '') + '<p style="color:#ffe27a;font-weight:900">' + T('tipT') + '</p><p style="font-size:16px">' + T(tip) + '</p><div style="display:flex;justify-content:center;margin-top:10px"><div class="sgB" id="sgSeeRes" style="min-width:150px">' + T('seeRes') + '</div></div>');
  setTimeout(() => { const b = $('sgSeeRes'); if (b) b.onclick = () => { closeOv(); ui.root.classList.remove('on'); go(); }; }, 600); };
ui.hide = () => { if (ui.music) ui.music(''); try { if (G && !G.shown && !BOT() && window.kzStep) window.kzStep('sg_quit', G.ch, G.night); } catch (e) {} active.on = false; if (ui.root) ui.root.classList.remove('on'); closeOv(); G = null; };
ui.snapImg = () => { const c = document.createElement('canvas'); c.width = 180; c.height = Math.round(180 * VH / W); const g = c.getContext('2d'); g.drawImage(ui.cv, 0, 0, c.width, c.height); if (ui.gl && ui.gl.on) { try { g.drawImage(ui.gl.c, 0, 0, c.width, c.height); g.drawImage(ui.top, 0, 0, c.width, c.height); } catch (e) {} } return c.toDataURL('image/jpeg', .72); };
function closeOv() { const o = $('sgOv'); if (o) { o.classList.remove('on'); o.classList.remove('prep'); } }
function openOv(html) { if (!$('sgBox')) return; $('sgBox').innerHTML = html; $('sgOv').classList.add('on'); }

/* ---------- 위 막대·아래 칸 ---------- */
let hudK = '';
ui.hud = () => { if (!G) return; hintTick(); tutTick();
  const nt = G.phase === 'night' ? T('nightN', G.night + 1) : G.phase === 'day' ? T('dayN', G.night + 1) : T('dawn');
  const left = G.phase === 'night' ? G.spawns.reduce((a, s) => a + s.n, 0) + G.en.filter(e => !e.dead).length : 0, tot = G.phase === 'night' ? (G.nTot || (G.nTot = left)) : 0; if (G.phase !== 'night') G.nTot = 0;
  /* 위 정보: 칸은 한 번만 만들고 글자·막대만 바꿈(DOM 다시 만들기 = 밤 중 멈칫) */
  const hb = ui.hudEl || (ui.hudEl = (() => { const h = $('sgHud'); h.innerHTML = '<div class="sgP"><span class="sgBarO"><i></i></span></div><div class="sgP" style="color:#F5B731"></div><div class="sgP" style="color:#f2dc9a"></div><div class="sgP"><span></span> <span class="sgNb"><i></i></span></div><div class="sgP" style="color:#ffe27a"></div>'; const d = h.children; return { shr: d[0].querySelector('i'), gold: d[1], rope: d[2], nt: d[3].firstChild, nb: d[3].querySelector('.sgNb'), nbi: d[3].querySelector('.sgNb i'), bar: d[4] }; })());
  const k = [Math.round(G.shr), Math.floor(G.gold) + '/' + planSum().s + '/' + planSum().over + '/' + planSum().n, Math.floor(G.rope), nt, G.barN, G.freeSot, tot ? Math.round(10 - left / tot * 10) : -1].join();
  if (k !== hudK) { hudK = k; hb.shr.style.width = Math.max(0, G.shr / G.shrMax * 100) + '%'; setTx(hb.gold, planGoldTxt(hb.gold)); hb.rope.style.display = G.ropeCap || G.rope ? '' : 'none'; setTx(hb.rope, T('rope') + ' ' + Math.floor(G.rope)); setTx(hb.nt, nt + '/' + NIGHTS.length); hb.nb.style.display = tot ? '' : 'none'; if (tot) hb.nbi.style.width = Math.round(100 - left / tot * 100) + '%'; hb.bar.style.display = G.barN ? '' : 'none'; setTx(hb.bar, T('bar') + ' ' + G.barN); }
  if (false) { $('sgHud').innerHTML = '<div class="sgP"><span class="sgBarO"><i style="width:' + Math.max(0, G.shr / G.shrMax * 100) + '%"></i></span></div><div class="sgP" style="color:#F5B731">' + T('gold') + ' ' + Math.floor(G.gold) + '</div>' +
    (G.ropeCap || G.rope ? '<div class="sgP" style="color:#f2dc9a">' + T('rope') + ' ' + Math.floor(G.rope) + '</div>' : '') + '<div class="sgP">' + nt + '/' + NIGHTS.length + (tot ? ' <span class="sgNb"><i style="width:' + Math.round(100 - left / tot * 100) + '%"></i></span>' : '') + '</div>' + (G.barN ? '<div class="sgP" style="color:#ffe27a">' + T('bar') + ' ' + G.barN + '</div>' : ''); }
  if (ui.undoB) ui.undoB.classList.toggle('dis', !G.undo || G.undoLeft <= 0);
  for (const el of document.querySelectorAll('#sgTws [data-tw]')) el.classList.toggle('no', G.gold < twCost(el.dataset.tw));
  for (const el of document.querySelectorAll('#sgTals [data-s]')) { const s = G.skl[+el.dataset.s], c = el.firstChild; if (!s || !c) continue; const v = s.cd > 0 ? Math.ceil(s.cd) + '' : ''; if (c.textContent !== v) { c.textContent = v; c.style.background = s.cd > 0 ? 'rgba(0,0,0,.6)' : 'transparent'; } }
  for (const el of document.querySelectorAll('#sgBot [data-h]')) { const h = G.heroes[+el.dataset.h], c = el.firstChild; if (!h || !c) continue; const dn = h.dead > 0, fl = G.phase === 'night' && G.flagCd > 0;
    const v = dn ? Math.ceil(h.dead) + '' : h.cell == null && h.role !== 'support' ? T('place2') : (G.phase === 'night' && h.ult >= 1) ? T('ultReady') : fl ? Math.ceil(G.flagCd) + '' : ''; if (c.textContent !== v) c.textContent = v;
    c.style.background = dn ? 'rgba(0,0,0,.6)' : h.cell == null && h.role !== 'support' ? 'rgba(224,72,47,.4)' : 'transparent'; c.style.fontSize = v.length > 3 ? '11px' : '16px'; el.classList.toggle('ult', G.phase === 'night' && h.ult >= 1 && !dn); }
  const go = $('sgGo'); go.style.order = G.phase === 'night' && SG.GOSPLIT !== 0 ? '-1' : ''; if (G.phase === 'day') { setTx(go, T('night')); go.classList.toggle('dis', SG.KEEPP === 0 && G.pieces.length > 0); planGoUpd(go); } else if (G.phase === 'night') { setTx(go, T('dance') + ' ' + Math.floor(G.dance * 100) + '%'); go.classList.toggle('dis', G.dance < 1); go.classList.toggle('full', G.dance >= 1); if (G.dance >= 1 && !G.danceRing) { G.danceRing = 1; snd('ring'); } if (G.dance < 1) G.danceRing = 0; } else go.classList.add('dis'); };
const setTx = (el, s) => { if (el.textContent !== s) el.textContent = s; };
function tutTick() { if (!G.tut) return; if (G.tut === 1 && G.phase === 'day' && !G.pieces.length) { G.tut = 2; hint(T('h_tower'), 8, 1); }
  else if (G.tut === 2 && G.phase === 'day' && G.st.towers > 0 && G.heroes.every(h => h.cell != null || h.role === 'support')) { G.tut = 2.5; hint(T('h_ready'), 7, 1); } }
/* 아래: (낮) 큰 탑 카드 줄 / 조각·장수·되돌리기 / (밤) 장수 궁극기·기술 */
ui.upd = () => { const t = $('sgTals'), tw = $('sgTws'); if (!t || !G) return; t.innerHTML = ''; tw.innerHTML = ''; ui.undoB = null; const day = G.phase === 'day';
  tw.style.display = day ? 'flex' : 'none';
  if (day) { const sv = loadSv(), seen = sv.twSeen || {}; let lockShown = 0; for (const k of SG.TWO) { const D = SG.TW[k]; if (!twOpen(k)) { if (lockShown++) continue; const b = document.createElement('div'); b.className = 'sgTw lock'; b.innerHTML = '<img src="' + twPic(k) + '" alt=""><span class="n">' + twName(k) + '</span><span class="c">' + T('chN', D.ch) + '</span>'; tw.appendChild(b); continue; }
      const b = document.createElement('div'); b.className = 'sgTw' + (G.twSel === k ? ' sel' : '') + (G.gold < twCost(k) ? ' no' : '') + (!seen[k] && (D.ch || 1) > 1 && (D.ch || 1) === G.ch ? ' new' : ''); b.dataset.tw = k; b.innerHTML = '<img src="' + twPic(k) + '" alt=""><span class="n">' + twName(k) + '</span><span class="c">' + twCost(k) + '</span>';
      b.addEventListener('pointerdown', ev => twDown(ev, k)); tw.appendChild(b); } }
  if (day) for (let i = G.pieces.length; i < 2; i++) { const b = document.createElement('div'); b.className = 'sgT'; b.style.opacity = '.25'; t.appendChild(b); }
  if (day) G.pieces.forEach((k, i) => { if (SG.PGROUP !== 0 && G.pieces.indexOf(k) !== i) return; const nk = G.pieces.filter(q => q === k).length; const b = document.createElement('div'); b.className = 'sgT' + (i === G.cur || (SG.PGROUP !== 0 && G.cur >= 0 && G.pieces[G.cur] === k) ? ' sel' : ''); b.style.background = '#F4E9D2'; b.style.position = 'relative'; b.innerHTML = shapeSvg(k) + (SG.PGROUP !== 0 && nk > 1 ? '<span style="position:absolute;right:2px;bottom:0;font:900 13px sans-serif;color:#7a3b00">×' + nk + '</span>' : ''); b.title = T('sh_' + k); b.onclick = () => { G.cur = i; G.curPickAt = performance.now(); G.rotN = 0; G.ghost = null; G.twSel = null; closeCtx(); ui.upd(); }; t.appendChild(b); });
  const bp = bondPair(); G.heroes.forEach((h, i) => { const b = document.createElement('div'); b.className = 'sgT'; b.dataset.h = i; b.style.backgroundImage = 'url(' + heroIcon(h.id) + ')'; b.innerHTML = '<span class="c"></span><span class="r">' + T('r_' + h.role) + '</span>' + (bp && bp.includes(h) ? '<span class="bd">♥</span>' : ''); b.addEventListener('pointerdown', ev => heroDown(ev, h)); t.appendChild(b); });
  if (G.phase === 'night') G.skl.forEach((s, i) => { const b = document.createElement('div'); b.className = 'sgT' + (G.aim === i ? ' sel' : ''); b.dataset.s = i; b.style.backgroundColor = SG.ARCH[s.arch].c; b.style.backgroundImage = 'url(' + skIcon(s.id) + ')'; b.innerHTML = '<span class="c"></span>' + (s.evo ? '<span class="bd" style="color:#ffd25a">★</span>' : '');
    b.onclick = e => { e.stopPropagation(); if (s.cd > 0) return; G.aim = G.aim === i ? null : i; G.pickHero = null; hint(G.aim != null ? T('h_aim', skName(s.id), T('a_' + s.arch)) : '', 3); ui.upd(); }; t.appendChild(b); });
  if (day && G.undoLeft > 0) { const u = document.createElement('div'); u.className = 'sgB s' + (G.undo ? '' : ' dis'); u.textContent = T('undo'); u.onclick = () => doUndo(); t.appendChild(u); ui.undoB = u; } hudK = ''; };
function shapeSvg(k) { const c = SHAPES[k], w = Math.max(...c.map(p => p[0])) + 1, h = Math.max(...c.map(p => p[1])) + 1, s = 11; return '<svg width="' + (w * s + 4) + '" height="' + (h * s + 4) + '" style="display:block;margin:0 auto">' + c.map(([x, y]) => '<rect x="' + (x * s + 2) + '" y="' + (y * s + 2) + '" width="' + (s - 1) + '" height="' + (s - 1) + '" rx="2" fill="#8a7a62" stroke="#3A2418" stroke-width="1.5"/>').join('') + '</svg>'; }
function closeCtx() { const c = $('sgCtx'); if (c) { c.style.display = 'none'; c.innerHTML = ''; } if (G) G.sel = null; }
function ctxBtns(list) { const c = $('sgCtx'); c.innerHTML = ''; c.style.display = 'flex'; while (list.length < 3) list.splice(list.length - 1, 0, ['', () => {}, 1]); for (const [t, f, dis] of list) { const b = document.createElement('div'); b.className = 'sgB s' + (dis ? ' dis' : ''); b.textContent = t; b.addEventListener('pointerdown', e => { b._pd = performance.now(); }, true); b.addEventListener('pointerup', e => { if (SG.CTXUP === 0 || dis || !b._pd || performance.now() - b._pd > 5000) return; e.stopPropagation(); b._pd = 0; b._done = performance.now(); f(); if (ui.upd) ui.upd(); }, true); /* 터치에서 click 이 안 오는 기기 대비: 같은 단추에서 누르고 뗀 것 바로 처리 */ b.onclick = e => { e.stopPropagation(); if (b._done && performance.now() - b._done < 800) return; if (!dis) { f(); if (ui.upd) ui.upd(); } }; c.appendChild(b); } }
function openWall(i) { if (G.phase !== 'day') return; G.sel = i; const T0 = G.tw[i], S = G.sk[i]; if (T0 && T0.plan && SG.PLANMENU !== 0) { planMenu(i); return; } /* CV3-y: 예정 탑(이번 낮에 놓은 탑)은 어느 길로 눌러도 바꾸기·빼기(낸 값 그대로 돌려받음)만 — 팔기 70%·값 안 낸 탑 팔기 공짜 엽전 막음 */
  if (isGate(i) && grid[i] === 1 && !T0 && !S) { ctxBtns([['', () => {}, 1], [T('gateOpen'), () => { gateToggle(i); closeCtx(); }], [T('close'), closeCtx]]); hint(T('h_gateMenu'), 2); return; }
  if (T0 && T0.lv === 3 && brOpen(T0)) { const c = upCost(T0), B = SG.BR[T0.k]; ctxBtns([[T(B.a.n) + ' ' + c, () => { upBr(i, 'a'); closeCtx(); }, G.gold < c], [T(B.b.n) + ' ' + c, () => { upBr(i, 'b'); closeCtx(); }, G.gold < c], [T('close'), closeCtx]]); hint(T('h_br'), 4); return; }
  /* 단추는 언제나 3칸(같은 자리): 말뚝 = 치우기·(빈칸)·닫기 / 탑 = 강화·팔기·닫기 / 빈 성벽 = 장승·솟대·닫기(탑은 아래 카드로) */
  if (S) { const back = S.day === G.night ? (S.free ? 0 : S.paid | 0) : 15; ctxBtns([[T('remove') + (back ? ' +' + back : ''), () => { snap(); if (S.day === G.night && S.free) G.freeSot++; removeStake(i); G.gold += back; calcBarrier(); log('unstake'); closeCtx(); }], ['', () => {}, 1], [T('close'), closeCtx]]); return; }
  if (T0) { const c = upCost(T0); ctxBtns([[T0.lv >= 3 ? T('maxed') : T('upg', c), () => { upTw(i); closeCtx(); }, T0.lv >= 3 || G.gold < c], [T('planMvB', PLAN_MV), () => planMove(i), G.gold < PLAN_MV], [T('sell') + ' +' + Math.round(SG.TW[T0.k].cost * .7), () => { snap(); G.gold += Math.round(SG.TW[T0.k].cost * .7); delete G.tw[i]; ui.layerDirty = 1; ui.nightDirty = 1; log('sell'); closeCtx(); }], [T('close'), closeCtx]]); return; }
  if (G.twSel && grid[i] === 1) { if (buildTw(i, G.twSel)) { G.twSel = null; twUndo(i); } closeCtx(); ui.upd(); return; }
  if (grid[i] === 1 && !stakesOn()) { hint(T('h_tower'), 3); G.sel = null; return; }
  ctxBtns([[T('jang') + ' ' + SG.STK.jang.cost, () => { if (buildStake(i, 'jang') !== false && G.sk[i]) jangUndo(i); else hint(T(G.gold < SG.STK.jang.cost ? 'h_noGold' : 'h_noStake'), 2); closeCtx(); }, !stakesOn() || G.gold < SG.STK.jang.cost], [G.freeSot ? T('sot') + ' ' + T('free') : T('sot') + ' ' + SG.STK.sot.cost, () => { if (G.freeSot) { if (buildStake(i, 'sot', true)) G.freeSot--; } else buildStake(i, 'sot'); closeCtx(); }, !stakesOn() || (!G.freeSot && G.gold < SG.STK.sot.cost)], [T('close'), closeCtx]]); }
function openRope(r) { ctxBtns([[T('remove'), () => { snap(); G.ropes = G.ropes.filter(x => x !== r); G.rope += r.L; calcBarrier(); log('unrope'); closeCtx(); }], [T('close'), closeCtx]]); }


/* ---------- CV3 화면: 밤 사건 창(보부상·부적)·별 창·새 칸 누르기·준비 창 별 조건 ---------- */
ui.evt = (kind, items) => { const pic = kind === 'shop' ? SG.EVT.pics.shop : null;
  openOv('<h2>' + T(kind === 'shop' ? 'ev_shopT' : 'ev_charmT') + '</h2>' + (pic ? '<img src="' + pic + '" alt="" style="height:96px;display:block;margin:0 auto 4px">' : '') + '<p>' + T(kind === 'shop' ? 'ev_shopP' : 'ev_charmP') + '</p><div class="sgCards">' +
    items.map((o, i) => '<div class="sgCard' + (o.dis ? ' dis' : '') + '" data-e="' + i + '" style="' + (o.dis ? 'opacity:.45' : '') + '">' + (o.pic ? '<img src="' + o.pic + '" alt="" style="width:64px;height:64px;object-fit:contain">' : '') + '<b style="font-size:14px">' + o.t + '</b>' + (o.c != null ? '<small style="color:#F5B731">' + T('gold') + ' ' + o.c + '</small>' : '') + '</div>').join('') + '</div>' +
    (kind === 'shop' ? '<div style="display:flex;justify-content:center;margin-top:8px"><div class="sgB s" id="sgEvPass">' + T('ev_pass') + '</div></div>' : ''));
  const bx = $('sgBox'); if (!bx) return; bx.querySelectorAll('[data-e]').forEach(el => el.onclick = () => { const o = items[+el.dataset.e]; if (o.dis) { hint(T('h_noGold'), 1.5); return; } o.f(); closeOv(); if (ui.upd) ui.upd(); });
  const p = $('sgEvPass'); if (p) p.onclick = () => { closeOv(); if (ui.upd) ui.upd(); }; };
/* 이긴 뒤 별 창: 이번 판 조건 3개와 지금까지 모은 별 */
ui.starTip = (sb, go) => { const best = ((loadSv().st3 || {})[G.ch] | 0), row = (b, s) => '<p style="font-size:15px;margin:4px 0;color:' + ((sb & b) ? '#7CFF9A' : '#ff9a7a') + '">' + ((sb & b) ? '★ ' : '☆ ') + s + ((best & b) && !(sb & b) ? ' <small style="color:#ffe27a">(' + T('st_had') + ')</small>' : '') + '</p>';
  ui.root.classList.add('on'); const n = ((sb & 1) ? 1 : 0) + ((sb & 2) ? 1 : 0) + ((sb & 4) ? 1 : 0);
  openOv('<h2>' + T('st_t') + ' ' + '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n) + '</h2>' + row(1, T('st1')) + row(2, T('st2')) + row(4, c3Text(G.ch)) + (n < 3 ? '<p style="color:#ffe27a;font-weight:800;margin-top:8px">' + T('st_again') + '</p>' : '') + '<div style="display:flex;justify-content:center;margin-top:10px"><div class="sgB" id="sgSeeRes" style="min-width:150px">' + T('seeRes') + '</div></div>');
  setTimeout(() => { const b = $('sgSeeRes'); if (b) b.onclick = () => { closeOv(); ui.root.classList.remove('on'); go(); }; }, 600); };
/* 준비 창 위 별 조건 한 줄 */
function starLine(ch) { if (ch < 11 || !SG.CH3[ch]) return roleRec(ch); const b = (loadSv().st3 || {})[ch] | 0, s = (k, t) => '<span style="color:' + ((b & k) ? '#7CFF9A' : '#cfc6b0') + '">' + ((b & k) ? '★' : '☆') + ' ' + t + '</span>';
  return '<p style="font-size:12px;margin:2px 0 4px;line-height:1.5">' + s(1, T('st1')) + ' · ' + s(2, T('st2')) + ' · ' + s(4, c3Text(ch)) + '</p>'; }
/* 새 칸 누르기: 열린 성문·대나무·지킬 것 */
function tap3(i) { const v = grid[i];
  if (v === 6 && isGate(i)) { if (G.phase !== 'day') return true; G.sel = i; ctxBtns([[T('gateClose'), () => { gateToggle(i); closeCtx(); }], ['', () => {}, 1], [T('close'), closeCtx]]); return true; }
  if (v === 7) { if (cutJob(i)) { hint(T('h_cut'), 2); closeCtx(); } return true; }
  if (v === 12 && G.posts[i]) { const o = G.posts[i]; if (o.k === 'lamp') { if (!o.lit) { postJob(i); closeCtx(); } else hint(T('h_lamp'), 3); return true; }
    if (G.phase === 'day' && o.hp < o.max && !(o.k === 'house' && o.hp <= 0)) { const c = o.hp > 0 ? 15 : 30; G.sel = i; ctxBtns([[T(o.hp > 0 ? 'repair' : 'relight') + ' ' + c, () => { postJob(i); closeCtx(); }, G.gold < c], ['', () => {}, 1], [T('close'), closeCtx]]); return true; }
    hint(T(o.k === 'house' ? 'h_house0' : 'h_beacon'), 3); return true; }
  return false; }
/* 아래 칸이 많을 때(장수 5~6 + 기술 2) 한 줄에 다 보이게 칸 크기 줄이기(가로 밀림으로 기술이 숨던 것) */
{ const upd0 = ui.upd; ui.upd = () => { upd0(); try { const t = $('sgTals'); if (!t) return; const L = [...t.children], n = L.length, go = sgGo; if (!n) return; if (go) { const tight = n >= 7; go.style.maxWidth = tight ? '86px' : ''; go.style.whiteSpace = tight ? 'normal' : ''; go.style.fontSize = tight ? '13px' : ''; go.style.lineHeight = tight ? '1.1' : ''; go.style.padding = tight ? '4px 6px' : ''; } const w = t.clientWidth; if (!w) return; const s = Math.max(34, Math.min(54, Math.floor((w - 5 * (n - 1)) / n))); for (const el of L) if (el.classList.contains('sgT') && el.style.width !== s + 'px') { el.style.width = el.style.height = s + 'px'; } } catch (e) {} }; }

/* 패배 창(FUN2): 사당을 가장 많이 다치게 한 '장면'(벽 뚫림·원귀·하늘·빈 길·우두머리) 조언, 같은 조언 두 번째면 다른 방법, '같은 배치로 다시' */
ui.loseTip = go => { const cat = topHit(G.shrCat || {}), k = topHit(G.shrAll), sv = loadSv(); let tip = 'tip_long', arg = '';
  if (cat === 'breach') tip = 'tip_breach'; else if (cat === 'ghost') tip = 'tip_rope'; else if (cat === 'fly') { tip = 'tip_air2'; arg = SG.TWO.filter(q => twOpen(q) && SG.TW[q].air && /shot|chain|rocket|beam/.test(SG.TW[q].kind)).slice(0, 2).map(twName).join('·'); } else if (cat === 'boss') tip = 'tip_boss'; else if (cat === 'dig') tip = 'tip_dig'; else if (cat === 'climb') tip = 'tip_climb'; else if (/^lane/.test(cat)) { tip = 'tip_lane'; arg = entrName(+cat.slice(4)); }
  else { const d = SG.EN[k] || {}; tip = d.shade ? 'tip_shade' : d.hunt ? 'tip_hunt' : d.bomb || d.jump ? 'tip_bomb' : d.shoot ? 'tip_shoot' : d.summon ? 'tip_summon' : 'tip_long'; }
  if (sv.lastTip === tip + G.ch && T(tip + '2') !== tip + '2') tip = tip + '2'; saveSv(o => { o.lastTip = tip.replace(/2$/, '') + G.ch; });
  const nm = k ? enName(k) : '', hasLay = !!(sv.lay && sv.lay[G.ch]); ui.root.classList.add('on');
  openOv('<h2>' + T(G.quit ? 'loseQuit' : G.shr2Max && G.shr2 <= 0 && G.shr > 0 ? 'loseT2' : 'loseT') + '</h2>' + (k ? '<p>' + T('loseBy', nm, Math.round(G.shrAll[k])) + '</p>' : '') + '<p style="color:#ffe27a;font-weight:900">' + T('tipT') + '</p><p style="font-size:16px">' + T(tip, arg) + '</p>' + (G.airIn || (G.brk && G.brk.size) ? '<canvas id="sgMini" width="160" height="240" style="display:block;margin:4px auto;border:2px solid #3A2418;border-radius:8px"></canvas>' : '') +
    '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:10px">' + (hasLay ? '<div class="sgB" id="sgRelay" style="min-width:220px">' + T('relayBtn') + '</div>' : '') + '<div class="sgB s" id="sgSeeRes" style="min-width:150px">' + T('seeRes') + '</div></div>');
  try { miniMap(); } catch (e) {} setTimeout(() => { const b = $('sgSeeRes'); if (b) b.onclick = () => { closeOv(); ui.root.classList.remove('on'); go(); }; const r = $('sgRelay'); if (r) r.onclick = () => { saveSv(o => { o.relay = G.ch; }); closeOv(); ui.root.classList.remove('on'); hint(T('relayNote'), 4); go(); }; }, 700); };
/* 탑 카드 줄: 칸이 많으면 줄이고, 그래도 넘치면 오른쪽에 '›' */
{ const upd1 = ui.upd; ui.upd = () => { upd1(); try { const t = $('sgTws'); { const a0 = $('sgTwArr'); if (a0 && (!t || t.style.display === 'none')) a0.style.opacity = '0'; } if (!t || t.style.display === 'none') return; const L = [...t.children], n = L.length, w = t.clientWidth; if (!n || !w) return; const nw = L.find(el => el.classList.contains('new')); if (0 && nw && t.firstChild !== nw) { t.insertBefore(nw, t.firstChild); t.scrollLeft = 0; } for (const el of L) if (el.style.width !== '66px') { el.style.width = '66px'; el.style.height = '80px'; }
  let a = $('sgTwArr'); if (!a) { a = document.createElement('div'); a.id = 'sgTwArr'; a.style.cssText = 'position:absolute;right:2px;width:22px;height:40px;border-radius:8px;background:rgba(27,34,56,.85);color:#ffe27a;font:900 22px sans-serif;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:3'; t.parentNode.appendChild(a); a.textContent = '›'; t.addEventListener('scroll', () => { a.style.opacity = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4 ? '0' : '1'; }); }
  a.style.top = (t.offsetTop + 14) + 'px'; a.style.opacity = t.scrollWidth > t.clientWidth + 4 && t.scrollLeft + t.clientWidth < t.scrollWidth - 4 ? '1' : '0'; } catch (e) {} }; }
/* 준비 창: 이 장 추천 역할(하늘 적 → 성벽 위, 원귀 → 돕기) */
function roleRec(ch) { const NN = SG.NIGHTS[ch] || [], ks = new Set(); NN.forEach(n => n.forEach(s => ks.add(s[1]))); let air = 0, gh = 0; for (const k of ks) { const d = SG.EN[k] || {}; if (d.fly) air = 1; if (d.ghost || d.summon) gh = 1; }
  return '<p style="font-size:12px;color:#cfe8ff;margin:2px 0">' + T('recRole', [T('r_block')].concat(air ? [T('r_range')] : [], gh ? [T('r_support')] : []).join(' · ')) + '</p>'; }


/* 탑 카드 그림이 이름을 가리던 것·고른 새벽 카드 표시 */
try { const st = document.createElement('style'); st.textContent = '.sgTw img{height:36px!important;top:3px!important}.sgCard.sel{outline:3px solid #7CFF9A;transform:translateY(-4px)}'; document.head.appendChild(st); } catch (e) {}

/* CV3-hf2 새벽 카드: 한 번 누르면 그 카드가 커지고 아래 큰 '이걸로 할래요' 단추. 두 번째 누름은 같은 카드 아무 곳·단추 모두 확정(0.8초 오입력 막기 유지) */
function cardsWire(bx) { const t0 = performance.now(), cards = [...bx.querySelectorAll('.sgCard')]; let pick = -1; const wrap = bx.querySelector('.sgCards');
  const go = document.createElement('div'); go.className = 'sgB'; go.id = 'sgCardGo'; go.style.cssText = 'display:none;margin:12px auto 2px;min-width:220px;font-size:20px;padding:12px 0;line-height:1.2'; go.textContent = T('cardGo'); if (wrap) wrap.before(go); else bx.prepend(go);
  const sel = el => { pick = +el.dataset.i; cards.forEach(q => { q.classList.toggle('sel', q === el); const t = q.querySelector('.sgAgain'); if (t) t.remove(); }); const t = document.createElement('small'); t.className = 'sgAgain'; t.style.cssText = 'display:block;color:#7CFF9A;font-weight:900;margin-top:4px'; t.textContent = T('cardAgain'); el.appendChild(t); go.style.display = 'none'; clearTimeout(go._t); go._t = setTimeout(() => { go.style.display = 'block'; go._ok = performance.now(); }, 500); snd('card'); };
  let lastPd = 0; const mark = el => { const nw = performance.now(); el._mash = nw - lastPd < 350; lastPd = nw; el._pd = nw; }; bx.addEventListener('pointerdown', () => { const nw = performance.now(); if (nw - lastPd < 350) lastPd = nw; }, true); cards.forEach(el => el.addEventListener('pointerdown', () => mark(el))); go.addEventListener('pointerdown', () => mark(go)); cards.forEach(el => el.onclick = () => { if (performance.now() - t0 < 1500) return; if (SG.FRESH !== 0 && el._pd && performance.now() - el._pd < 1000 && (el._pd - t0 < 1500 || el._mash)) return; /* 키보드·화면 읽기(pointerdown 없는 click)는 1.5초 뒤 받음 */ if (pick === +el.dataset.i) return; sel(el); });
  go.onclick = () => { if (pick < 0 || !go._ok || performance.now() - go._ok < 300) return; if (SG.FRESH !== 0 && go._pd && performance.now() - go._pd < 1000 && (go._pd < go._ok || go._mash)) return; const nm = ((cards[pick] || {}).innerText || '').split('\n')[0]; ui.inBlock = performance.now() + 600; pickCard(pick); if (nm && !BOT() && !(window.SGF && !SGF.off)) G.bigT = { s: T('cardPicked', nm), t: 2 }; }; }
try { const st2 = document.createElement('style'); st2.textContent = '.sgCard.sel{outline:4px solid #7CFF9A!important;transform:scale(1.08)!important;z-index:2;position:relative}'; document.head.appendChild(st2); } catch (e) {}

/* 위 막대 알약이 5개일 때 두 줄로 넘어가던 것: 조금 작게, 오른쪽 언어 단추 자리 비움 */
try { const st3 = document.createElement('style'); st3.textContent = '#sgHud{gap:4px!important;padding-right:56px!important;padding-left:6px!important}#sgHud .sgP{padding:2px 7px!important;font-size:13px!important}#sgHud .sgNb{width:34px!important}#sgHud .sgBarO{width:64px!important}'; document.head.appendChild(st3); } catch (e) {}
/* CV3-f3: 무너진 칸이 2개 넘으면 '모두 다시 쌓기 N칸 · 엽전 10N' 단추(위 막대 아래), 준비 창 바탕 불투명 */
{ const hud0 = ui.hud; ui.hud = () => { hud0(); try { if (!G) return; let n = 0; for (let i = 0; i < grid.length; i++) if (grid[i] === 3 && !(G.builds || []).some(q => q.i === i)) n++; const k = n >= 2 && G.phase === 'day' ? n + ':' + (G.gold >= 10 ? 1 : 0) : ''; if (k === ui.hudK3) return; ui.hudK3 = k; let b = $('sgFixAll'); if (!b) { b = document.createElement('div'); b.id = 'sgFixAll'; b.className = 'sgB s'; b.style.cssText = 'position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 262px);left:50%;transform:translateX(-50%);z-index:4;font-size:15px;padding:8px 14px;display:none;box-shadow:0 0 14px rgba(255,226,122,.6)'; b.onclick = e => { e.stopPropagation(); fixAll(); }; ui.root.appendChild(b); }
  if (!k) { b.style.display = 'none'; return; } const fixable = []; for (let i = 0; i < grid.length; i++) if (grid[i] === 3 && fixOK(i) && !(G.builds || []).some(q => q.i === i)) fixable.push(i); if (fixable.length < 2) { b.style.display = 'none'; return; } b.textContent = T('fixAll', fixable.length, fixable.length * 10); b.classList.toggle('dis', G.gold < 10); b.style.display = 'block'; } catch (e) {} }; }
try { const st4 = document.createElement('style'); st4.textContent = '#sgOv.prep{background:#120e0a!important}'; document.head.appendChild(st4); } catch (e) {}

/* CV3-f3b 장수는 따로 한 줄(#sgHeroRow): 아래 줄에 장수+조각/기술+처용무가 몰려 단추가 작아지고 가려지던 것. 모든 칸 최소 44px */
{ const upd2 = ui.upd; ui.upd = () => { upd2(); try { const t = $('sgTals'); if (!t || !G) return; let hr = $('sgHeroRow'); if (!hr) { hr = document.createElement('div'); hr.id = 'sgHeroRow'; hr.className = 'sgRow'; hr.style.cssText = 'display:flex;gap:6px;align-items:center;justify-content:flex-start;overflow-x:auto;scrollbar-width:none'; const row = t.parentNode; row.parentNode.insertBefore(hr, row); }
  hr.innerHTML = ''; const hs = [...t.querySelectorAll('[data-h]')]; for (const el of hs) { hr.appendChild(el); el.style.width = el.style.height = '50px'; } hr.style.display = hs.length ? 'flex' : 'none';
  { const bot = $('sgBot'), c2 = $('sgCtx'), fa = $('sgFixAll'); if (bot) { const hb = bot.offsetHeight; if (c2) c2.style.bottom = (hb + 8) + 'px'; if (fa) fa.style.bottom = (hb + 66) + 'px'; } } const L = [...t.children], n = L.length, w = t.clientWidth; if (n && w) { const s2 = Math.max(44, Math.min(56, Math.floor((w - 5 * (n - 1)) / n))); for (const el of L) if (el.classList.contains('sgT')) el.style.width = el.style.height = s2 + 'px'; } } catch (e) {} }; }

try { const st5 = document.createElement('style'); st5.textContent = '.sgTw img{height:34px!important;top:3px!important}.sgTw .n{white-space:normal!important;font-size:10.5px!important;line-height:11px!important;max-width:62px!important;text-align:center;word-break:keep-all;max-height:23px;overflow:hidden}.sgTw.new::after{content:\'NEW\';position:absolute;top:-7px;right:-4px;background:#E0482F;color:#fff;font:900 10px sans-serif;padding:1px 4px;border-radius:6px}'; document.head.appendChild(st5); } catch (e) {}

/* 패배 창 작은 지도: 성벽·금줄, 원귀·하늘 적이 들어온 길(빨간 화살표), 밤에 뚫린 벽(빨간 X) */
function miniMap() { const c = $('sgMini'); if (!c || !G) return; const g = c.getContext('2d'), k = 16; g.fillStyle = '#2c3a22'; g.fillRect(0, 0, 160, 240);
  for (let i = 0; i < grid.length; i++) { const x = (i % COLS) * k, y = ((i / COLS) | 0) * k, v = grid[i]; if (v === 1) { g.fillStyle = '#c4b393'; g.fillRect(x + 1, y + 1, k - 2, k - 2); } else if (v === 2) { g.fillStyle = '#888'; g.fillRect(x + 3, y + 3, k - 6, k - 6); } else if (v === 4) { g.fillStyle = '#3f83bd'; g.fillRect(x, y, k, k); } else if (v === 3) { g.fillStyle = '#6b5a40'; g.fillRect(x + 2, y + 2, k - 4, k - 4); } }
  g.strokeStyle = '#ffe27a'; g.lineWidth = 2; for (const r of G.ropes) { if (r.broken) continue; const A = stakeXY(r.a), B = stakeXY(r.b); g.beginPath(); g.moveTo(A.x / CS * k, (A.y - GY) / CS * k); g.lineTo(B.x / CS * k, (B.y - GY) / CS * k); g.stroke(); }
  g.fillStyle = '#c0392b'; g.fillRect(64, 228, 32, 12);
  const arrow = (x0, y0, x1, y1) => { g.strokeStyle = '#ff3b2f'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - 9 * Math.cos(a - .5), y1 - 9 * Math.sin(a - .5)); g.lineTo(x1 - 9 * Math.cos(a + .5), y1 - 9 * Math.sin(a + .5)); g.closePath(); g.fillStyle = '#ff3b2f'; g.fill(); };
  Object.entries(G.airIn || {}).sort((a, b) => b[1] - a[1]).slice(0, 2).forEach(([ei]) => { const E = ENTR[+ei]; if (E) arrow(cx(E[0]) / CS * k, 2, 80, 226); });
  g.strokeStyle = '#ff3b2f'; g.lineWidth = 3; for (const i of G.brk || []) { const x = (i % COLS) * k, y = ((i / COLS) | 0) * k; g.beginPath(); g.moveTo(x + 2, y + 2); g.lineTo(x + k - 2, y + k - 2); g.moveTo(x + k - 2, y + 2); g.lineTo(x + 2, y + k - 2); g.stroke(); } }





/* CV3-f7 낮 시작 1.5초 동안 '밤 맞이' 숨김(밤 처용무 단추 자리 연타가 밤 맞이로 가던 것) */
{ const u7 = ui.upd; ui.upd = () => { u7(); try { const go = $('sgGo'); if (!go || !G) return; const hide = G.phase === 'day' && G.dayT0 && performance.now() - G.dayT0 < (SG.GOWAIT || 2500) && G.night > 0; go.style.visibility = hide ? 'hidden' : ''; if (hide && !ui.goT) ui.goT = setTimeout(() => { ui.goT = 0; ui.upd(); }, (SG.GOWAIT || 2500) + 100); const tl = $('sgTals'); if (tl) tl.style.visibility = G.phase === 'card' ? 'hidden' : ''; } catch (e) {} }; }


/* ---------- 터치: 긋기(말뚝→말뚝 금줄), 조각 끌어 놓기, 탑 카드 끌어 성벽에 놓기, 큰 판정 ---------- */
function wpos(ev) { const r = ui.cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * VH - OY }; }
const cellAt = (x, y) => { const c = Math.floor(x / CS), r = Math.floor((y - GY) / CS); return c >= 0 && r >= 0 && c < COLS && r < ROWS ? idx(c, r) : null; };
ui.stakeNear = (x, y, rad, not) => { let b = null, bd = rad; for (const i in G.sk) { if (G.sk[i].down || +i === not) continue; const P = stakeXY(+i); const d = Math.min(Math.hypot(P.x - x, P.y - 30 - y), Math.hypot(P.x - x, P.y - y), Math.hypot(P.x - x, P.y - 60 - y), Math.hypot(P.x - x, P.y - 85 - y)); if (d < bd) { bd = d; b = +i; } } return b; };
function ropeNear(x, y) { let b = null, bd = 44; for (const r of G.ropes) { const A = stakeXY(r.a), B = stakeXY(r.b); const d = Math.min(distSeg(x, y + 40, A.x, A.y, B.x, B.y), distSeg(x, y, A.x, A.y - 50, B.x, B.y - 50)); if (d < bd) { bd = d; b = r; } } return b; }
function heroCellNear(h, x, y) { const i0 = cellAt(x, y); if (i0 != null && heroOK(h, i0)) return i0; let b = null, bd = 1e9; for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const i = cellAt(x + dc * CS, y + dr * CS); if (i == null || !heroOK(h, i)) continue; const P = cellXY(i), d = Math.hypot(P.x - x, P.y - y); if (d < bd) { bd = d; b = i; } } return b != null ? b : i0; }
/* 탑 칸 판정: 손가락 칸이 성벽이 아니면 둘레 8칸 중 가까운 빈 성벽 */
const twFree = i => i != null && grid[i] === 1 && !G.tw[i] && !G.sk[i] && !G.heroes.some(h => h.cell === i);
function twCellNear(x, y) { const i0 = cellAt(x, y); if (twFree(i0)) return i0; let b = null, bd = 1e9; for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const i = cellAt(x + dc * CS, y + dr * CS); if (!twFree(i)) continue; const P = cellXY(i), d = Math.hypot(P.x - x, P.y - y); if (d < bd) { bd = d; b = i; } } return b; }
function bindInput() { const cv = ui.cv;
  cv.addEventListener('pointerdown', ev => { ui.pdAt = performance.now(); if (G && G.phase === 'night') { const nw = performance.now(), gp = nw - (G.lastIn || nw); if (gp > 5000) G.idle += gp / 1000; G.lastIn = nw; } if (!G || G.over || G.phase === 'card' || G.phase === 'prep') return; const p = wpos(ev); try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
    if (jinTap(p) || planGrab(ev, p)) return; const s = G.phase === 'day' || G.phase === 'night' ? ui.stakeNear(p.x, p.y, 60) : null; ui.pd = { x0: p.x, y0: p.y, x: p.x, y: p.y, s, moved: false, piece: G.phase === 'day' && G.pieces.length > 0 && G.cur >= 0 && s == null && G.aim == null && !G.pickHero && !G.twSel }; });
  cv.addEventListener('pointermove', ev => { const pd = ui.pd; if (!pd || !G) return; const p = wpos(ev); pd.x = p.x; pd.y = p.y; if (Math.hypot(p.x - pd.x0, p.y - pd.y0) > 22) pd.moved = true;
    if (pd.piece && pd.moved && G.phase === 'day' && G.pieces.length) { const sp = snapPlace(rot(SHAPES[G.pieces[G.cur]], G.rotN), p.x, p.y - 50); G.ghost = sp ? { c: sp.c, r: sp.r, ok: true } : null; } });
  cv.addEventListener('pointerup', ev => { const pd = ui.pd; ui.pd = null; if (!pd || !G) return; const p = wpos(ev); tap(p, pd, pd.moved); });
  cv.addEventListener('pointercancel', () => { ui.pd = null; });
  document.addEventListener('pointermove', ev => { const d = ui.drag; if (d && G) { if (Math.hypot(ev.clientX - d.cx0, ev.clientY - d.cy0) > 12) { d.moved = true; G.pickHero = d.hero; } if (d.moved) { const p = wpos(ev); d.cell = heroCellNear(d.hero, p.x, p.y - 40); } }
    const t = ui.dragTw; if (t && G) { if (Math.hypot(ev.clientX - t.cx0, ev.clientY - t.cy0) > 12) t.moved = true; if (t.moved) { const p = wpos(ev); t.px = p.x; t.py = p.y; t.ccx = ev.clientX; t.ccy = ev.clientY; t.cell = twCellNear(p.x, p.y - planLift()); } } });
  document.addEventListener('pointerup', ev => { const t = ui.dragTw; if (t) { ui.dragTw = null; if (!G) return; if (t.from != null) { planDrop(t, ev); ui.upd(); return; } if (t.moved) { if (t.cell != null && buildTw(t.cell, t.k)) { G.twSel = null; closeCtx(); } else if (t.cell == null) hint(T('h_twWall'), 2); } else { G.twSel = G.twSel === t.k ? null : t.k; G.pieces.length && (G.ghost = null); if (G.twSel) hint(T('h_twPick', twName(t.k)), 3); } ui.upd(); return; }
    const d = ui.drag; if (!d) return; ui.drag = null; if (!G) return; const h = d.hero;
    if (d.moved) { G.pickHero = null; const r = ui.cv.getBoundingClientRect(); if (ev.clientY > r.bottom - 10 || d.cell == null) { ui.upd(); return; } heroTo(h, d.cell); ui.upd(); return; }
    const longP = performance.now() - d.t0 > 300;
    if (G.phase === 'night' && !longP) { if (h.ult >= 1 && h.dead <= 0) heroUlt(h); else hint(T('ultPct', h.un, Math.floor(h.ult * 100)) + ' · ' + T('holdMove'), 2.2); ui.upd(); return; }
    if (G.phase === 'night' && G.flagCd > 0) { hint(T('h_flag'), 1.5); return; }
    G.pickHero = G.pickHero === h ? null : h; G.aim = null; G.twSel = null; hint(G.pickHero ? T(h.role === 'block' ? 'h_pBlock' : h.role === 'range' ? 'h_pRange' : 'h_pSup', h.n) : '', 3); ui.upd(); }); }
function twDown(ev, k) { ev.preventDefault(); if (!G || G.phase !== 'day') return; ui.dragTw = { k, cx0: ev.clientX, cy0: ev.clientY, moved: false, cell: null }; }
function heroDown(ev, h) { ev.preventDefault(); if (!G || G.phase === 'card' || h.dead > 0) return; ui.drag = { hero: h, cx0: ev.clientX, cy0: ev.clientY, moved: false, cell: null, t0: performance.now() }; }
function heroTo(h, i) { if (G.phase === 'night') { if (G.flagCd > 0) { hint(T('h_flag'), 1.5); return false; } if (putHero(h, i, 'flag')) { G.flagCd = 20; G.st.flag++; snd('tie'); return true; } return false; } snap(); const ok2 = putHero(h, i); if (!ok2) G.undo = null; return ok2; }
function tap(p, d, moved) { if (ui.inBlock && (performance.now() < ui.inBlock || (SG.FRESH !== 0 && (ui.pdAt || 0) < ui.inBlock))) return; if (SGACT.hasRules && !moved && rulesTap(p)) return;
  if (G.aim != null && !moved) { const k = G.aim; G.aim = null; castSkill(k, p.x, p.y); ui.upd(); return; }
  if (G.pickHero && !moved) { const h = G.pickHero; G.pickHero = null; const i = heroCellNear(h, p.x, p.y + 10); if (i != null) heroTo(h, i); ui.upd(); return; }
  if (G.twSel && !moved && G.phase === 'day') { const i = twCellNear(p.x, p.y + 10); if (i != null) { if (buildTw(i, G.twSel)) { G.twSel = null; closeCtx(); twUndo(i); ui.upd(); } } else hint(T('h_twWall'), 2); return; }
  if (d.s != null && moved) { const t = ui.stakeNear(p.x, p.y, 80, d.s); if (t != null) addRope(d.s, t); else hint(T('h_drop'), 2); return; }
  if (!moved) pieceTapCancel(p);
  if (d.piece && moved) { if (G.ghost) pieceBtns(); else hint(T('h_noPlace'), 1.5); return; }
  if (moved) return;
  if (G.phase === 'day' && G.pieces.length && G.cur >= 0) { const cells = rot(SHAPES[G.pieces[G.cur]], G.rotN);
    if (G.ghost && G.ghost.ok && cells.some(([x, y]) => { const c = G.ghost.c + x, r = G.ghost.r + y; return Math.abs(cx(c) - p.x) < 64 && (Math.abs(cy(r) - p.y) < 64 || Math.abs(cy(r) - p.y - 10) < 64); })) { confirmPlace(); return; }
    const sp = snapPlace(cells, p.x, p.y); if (sp && G.ghost && G.ghost.ok && sp.c === G.ghost.c && sp.r === G.ghost.r) { confirmPlace(); return; } if (sp) { G.ghost = { c: sp.c, r: sp.r, ok: true }; if (SG.TAP1 !== 0 && (performance.now() - (G.dayAt || 0) > 2000 || (G.curPickAt || 0) > (G.dayAt || 0))) { place1(); return; } pieceBtns(); } else { G.ghost = null; hint(T('h_noPlace'), 1.5); } return; }
  const r = ropeNear(p.x, p.y); if (r && r.broken) { if (G.phase === 'night') quickRetie(r); else sendRetie(r); closeCtx(); return; }
  if (SG.TWTAP !== 0 && twRoofTap(p)) return; /* CV3-n: 낮에 탑 그림(지붕) 누르면 처용 이동 대신 탑 메뉴 */ if (SG.ROPESUGTAP !== 0 && ropeSugTap(p)) return; /* CV3-k: 금줄 추천(동그라미·점선·'금줄 여기') 눌러도 메뉴 안 뜨던 것 */
  const i = cellAt(p.x, p.y + 10); if (i == null) { movP(p); return; }
  if (tap3(i)) return;
  if (grid[i] === 1 || (grid[i] === 2 && stakesOn())) { if (G.phase === 'day') { openWall(i); return; } }
  if (grid[i] === 3) { sendFix(i); closeCtx(); return; }
  if (r && G.phase === 'day') { openRope(r); return; }
  movP(p); }
function confirmPlace() { if (!G.ghost || !G.ghost.ok) return; const k = G.pieces[G.cur]; snap(); if (place(rot(SHAPES[k], G.rotN), G.ghost.c, G.ghost.r)) { log('piece', k); G.pieces.splice(G.cur, 1); G.cur = -1; G.rotN = 0; G.ghost = null; closeCtx(); calcRec(); ui.upd(); } else G.undo = null; }
/* 조각 한 번 누름으로 놓기: 놓은 뒤 「돌리기」「취소」(되돌리기 횟수 안 씀) */
function place1() { if (!G.ghost || !G.ghost.ok) return; const k = G.pieces[G.cur], rn = G.rotN, c = G.ghost.c, r = G.ghost.r; confirmPlace(); if (G.ghost) return; G.last1 = { k, rn, c, r, prev: G.undo };
  ctxBtns([[T('rotate'), () => { const L = G.last1; if (!takeBack1()) return; G.cur = G.pieces.indexOf(L.k); if (G.cur < 0) { G.cur = -1; return; } G.rotN = (L.rn + 1) % 4; const sp = snapPlace(rot(SHAPES[L.k], G.rotN), cx(L.c) + 30, cy(L.r) + 30); if (sp) { G.ghost = { c: sp.c, r: sp.r, ok: true }; place1(); } else { G.ghost = null; pieceBtns(); } ui.upd(); }], [T('cancel'), () => { takeBack1(); G.cur = -1; G.ghost = null; closeCtx(); ui.upd(); }]]); }
function takeBack1() { const L = G.last1; if (!L || !L.prev || G.phase !== 'day') return false; const ul = G.undoLeft, us = G.st.undo; G.undo = L.prev; G.undoLeft = 1; doUndo(); G.undoLeft = ul; G.st.undo = us; G.last1 = null; return true; }
function rotPiece() { G.rotN = (G.rotN + 1) % 4; if (G.ghost) { const sp = snapPlace(rot(SHAPES[G.pieces[G.cur]], G.rotN), cx(G.ghost.c) + 30, cy(G.ghost.r) + 30); G.ghost = sp ? { c: sp.c, r: sp.r, ok: true } : null; } }
function movP(p) { G.p.tx = Math.max(25, Math.min(W - 25, p.x)); G.p.ty = Math.max(GY, Math.min(GB + 20, p.y)); G.p.job = null; closeCtx(); }

/* ---------- 출전 준비: 기술 2칸(처용무 고정) + 이 장 장수 칸 N(가진 영웅에서 고름) ---------- */
function ownedHeroes(cfg) { const L = []; try { const S = window.JZMeta && JZMeta.save && JZMeta.save(); const C = S && S.comps || {}; for (const id in C) if (C[id] && C[id].own && compC(id).n) L.push({ id, lv: C[id].lv || 1, star: C[id].star || 1 }); } catch (e) {}
  for (const id of cfg.companions || []) if (!L.some(o => o.id === id)) L.push({ id, lv: ((cfg.heroLS || {})[id] || [1])[0], star: ((cfg.heroLS || {})[id] || [1, 1])[1] }); return L.sort((a, b) => b.lv * 10 + b.star - a.lv * 10 - a.star); }
function prep(cfg, go, old) { try { $('sgOv').classList.add('prep'); } catch (e) {} const owned = ownedOf(cfg), sv = loadSv(), ch = sgKey(cfg) || (cfg.chapter | 0), N = SG.HN[ch] || 2, /* CV3: 3막 이후·악몽도 막 장 번호(K)로 장수 칸·저장 팀 읽기(ACT-B) */ OH = ownedHeroes(cfg); let slots = (sv.slots || []).filter(id => owned.some(o => o.id === id)); for (const o of owned.slice().sort((a, b) => b.star - a.star)) if (slots.length < 2 && slots.indexOf(o.id) < 0) slots.push(o.id); let sel = 0, hsel = -1;
  let team = []; for (const id of ((sv.team || {})[ch] || []).concat(cfg.companions || [], OH.map(o => o.id), trialOrder(cfg))) if (team.length < N && team.indexOf(id) < 0 && compC(id).n) team.push(id);
  const newSlot = N > (sv.hn | 0) && (sv.plays | 0) > 0;
  const draw = () => { const so = id => owned.find(o => o.id === id) || { id, n: skName(id), star: 1, arch: SG.archOf(id) }; const isOwn = id => OH.some(o => o.id === id);
    const bp = team.length >= 2 ? SG.BONDS.find(p => team.includes(p[0]) && team.includes(p[1])) || (() => { for (const a of team) for (const b of team) if (a < b && SG.bonded(a, b)) return [a, b]; return null; })() : null;
    openOv('<h2>' + (() => { const an = (cfg.act | 0) >= 2 ? (cfg.act | 0) : cfg.nightmare ? 2 : 0, k = an ? 'act' + an + '_t' : ''; return k && window.SGTX && SGTX[k] ? T(k) : T('title'); })() + ' · ' + T('chN', cfg.chapter | 0 || ch) + '</h2><p>' + T('sub') + '</p>' + starLine(ch) +
      '<p style="color:#ffe27a;font-weight:900;margin:6px 0 2px">' + T('heroSlots', N) + (newSlot ? ' <span style="color:#E0482F">' + T('slotUp') + '</span>' : '') + '</p>' +
      '<div class="sgSlots">' + team.map((id, i) => '<div class="sgSlot' + (hsel === i ? ' sel' : '') + (newSlot && i === N - 1 ? ' newS' : '') + '" data-hs="' + i + '"><img src="' + heroIcon(id) + '" onerror="this.style.visibility=\'hidden\'"><b>' + compN(id) + '</b><br><small>' + T('r_' + SG.roleOf(id)) + (isOwn(id) ? '' : ' · ' + T('trial')) + '</small></div>').join('') + '</div>' +
      (bp ? '<p style="color:#ff8ab0;font-size:13px">♥ ' + T('bondInfo', compN(bp[0]), compN(bp[1])) + '</p>' : '') +
      (hsel >= 0 ? '<div class="sgHg">' + OH.map(o => '<div class="' + (team.includes(o.id) ? 'on' : '') + '" data-hp="' + o.id + '"><img src="' + heroIcon(o.id) + '" onerror="this.style.visibility=\'hidden\'">' + compN(o.id) + '</div>').join('') + '</div>' : '<p style="font-size:12px">' + T('heroPick') + '</p>') +
      '<p style="color:#ffe27a;font-weight:900;margin:8px 0 2px">' + T('slots') + '</p>' +
      '<div class="sgSlots"><div class="sgSlot"><img src="' + skIcon('dance') + '" onerror="this.style.visibility=\'hidden\'"><b>' + T('dance') + '</b><br><small>' + T('fixed') + '</small></div>' +
      [0, 1].map(i => { const s = slots[i] ? so(slots[i]) : null; return '<div class="sgSlot' + (sel === i && hsel < 0 ? ' sel' : '') + '" data-slot="' + i + '">' + (s ? '<img src="' + skIcon(s.id) + '" onerror="this.style.visibility=\'hidden\'"><b>' + NM(s.n) + '</b><br><small>' + T('lv', s.star) + '</small>' : '+') + '</div>'; }).join('') + '</div>' +
      (slots[sel] ? '<p style="font-size:12px;color:#cfe8ff">' + T('a_' + SG.archOf(slots[sel])) + ' · ' + T('cd', SG.ARCH[SG.archOf(slots[sel])].cd) + '</p>' : '') +
      '<div class="sgSk">' + owned.map(o => '<div class="sgSkI' + (slots.indexOf(o.id) >= 0 ? ' on' : '') + '" data-sk="' + o.id + '"><img src="' + skIcon(o.id) + '" onerror="this.style.visibility=\'hidden\'">' + NM(o.n) + ' ' + T('lv', o.star) + '</div>').join('') + '</div><p style="font-size:12px">' + T('passive') + '</p>' +
      '<div style="display:flex;gap:8px;justify-content:center;margin-top:10px;position:sticky;bottom:-14px;background:#1B2238;padding:8px 0;z-index:2"><div class="sgB" id="sgPrepGo" style="min-width:140px">' + T('go') + '</div><div class="sgB s" id="sgPrepOld" style="display:none">' + T('oldWay') + '</div></div>');
    const B = $('sgBox'); B.querySelectorAll('[data-hs]').forEach(el => el.onclick = () => { hsel = hsel === +el.dataset.hs ? -1 : +el.dataset.hs; draw(); });
    B.querySelectorAll('[data-hp]').forEach(el => el.onclick = () => { const id = el.dataset.hp, j = team.indexOf(id); if (j >= 0) { if (j !== hsel) { team[j] = team[hsel]; team[hsel] = id; } } else team[hsel] = id; hsel = -1; draw(); });
    B.querySelectorAll('[data-slot]').forEach(el => el.onclick = () => { sel = +el.dataset.slot; hsel = -1; draw(); });
    B.querySelectorAll('[data-sk]').forEach(el => el.onclick = () => { const id = el.dataset.sk, j = slots.indexOf(id); if (j >= 0) { sel = j; draw(); return; } slots[sel] = id; sel = sel ? 0 : 1; draw(); });
    $('sgPrepGo').onclick = () => { closeOv(); saveSv(o => { o.slots = slots.slice(); o.team = o.team || {}; o.team[ch] = team.slice(); }); const LS = {}; OH.forEach(o => LS[o.id] = [o.lv, o.star]); go({ slots: slots.slice(), team: team.slice(), owned: OH.map(o => o.id), ownLS: LS }); }; $('sgPrepOld').onclick = () => { closeOv(); old(); }; };
  draw(); }
/* ---------- 새벽 카드 ---------- */
ui.cards = offer => { const gift = G.ghostGift ? '<br><b style="color:#F5B731">' + T('cardGhost', SG.rope0(G.ch), SG.sot0(G.ch)) + '</b>' : '';
  let mineInc = 0; for (const i in G.tw) if (G.tw[i].k === 'mine') mineInc += SG.TW.mine.inc * G.tw[i].lv;
  const by = Object.entries(G.shrBy || {}).sort((a, b) => b[1] - a[1]), tot = Math.max(0, Math.round((G.shr0N != null ? G.shr0N : G.shrMax) - Math.max(0, G.shrEnd != null ? G.shrEnd : G.shr))), enN = k => enName(k);
  const sum = tot ? '<p style="color:#ff9a7a;font-weight:800">' + T('shrLoss', tot, by.slice(0, 3).map(([k, v]) => enN(k) + ' ' + Math.round(v)).join(' · ')) + '</p>' : (shr2Sum() ? '' : '<p style="color:#7CFF9A;font-weight:800">' + T('shrSafe') + '</p>');
  openOv('<h2>' + T('cardT', G.night) + '</h2>' + sum + (G.shrHeal ? '<p style="color:#7CFF9A">' + T('shrHeal', Math.round(G.shrHeal / G.shrMax * 100)) + '</p>' : '') + '<p style="font-size:13px;color:#dfe6ff">' + T('shrNow', Math.round(Math.max(0, G.shr) / G.shrMax * 100)) + '</p>' + leakSum() + '<p>' + T('cardP', dawnInc() + mineInc) + gift + '</p><div class="sgCards">' + offer.map((o, i) => '<div class="sgCard' + (o.b.evo ? ' evo' : '') + '" data-i="' + i + '">' + shapeSvg(o.s) + '<b>' + T('sh_' + o.s) + '</b><small>+ ' + o.b.n + '</small></div>').join('') + '</div>');
  const bx = $('sgBox'); if (bx) cardsWire(bx); };
ui.cardsClose = () => closeOv();


/* ---------- 시험 봇: window.__sgBot = { dumb, hrand, fast, noMeta } ---------- */
let botT = 0;
function bestPlace(k) { let best = null, bl = -1; const dumb = DUMB(); for (let n = 0; n < 4; n++) { const cells = rot(SHAPES[k], n); for (let r = 1; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) { const L = canPlace(cells, c, r); if (L === false) continue; const sc = (BOT() && BOT().wr) ? R() : L + R() * (dumb ? 4 : .5) + (dumb ? 0 : jinScoreQ(cells, c, r, L)); if (sc > bl) { bl = sc; best = [cells, c, r, n]; } } } return best; }
function ghostLine(ei) { const S = shrTgtOf(ei); return [{ x: cx(ENTR[ei][0]), y: GY - 20 }, { x: S.x, y: S.y - 60 }]; }
function bestRopeFor(ei, prefer) { const [a, b] = ghostLine(ei); let best = null, bs = -1e9; const cand = []; for (let i = 0; i < grid.length; i++) if ((grid[i] === 1 || grid[i] === 2) && !G.tw[i] && !(G.sk[i] && G.sk[i].down) && !G.heroes.some(h => h.cell === i)) cand.push(i);
  for (const i of cand) for (const j of cand) { if (i >= j) continue; const L = ropeLen(i, j); if (L > ROPE_MAX || L < 70 || L > G.rope) continue; if (!segX(a, b, stakeXY(i), stakeXY(j))) continue; if (G.ropes.some(r => (r.a === i && r.b === j) || (r.a === j && r.b === i))) continue;
    const have = (G.sk[i] ? 1 : 0) + (G.sk[j] ? 1 : 0), y = (stakeXY(i).y + stakeXY(j).y) / 2, s = have * 120 - L * .3 + (prefer ? -Math.abs(y - prefer) * .3 : 0); if (s > bs) { bs = s; best = [i, j]; } } return best; }
function botHeroes() { const B = BOT() || {}; if (B.nohero) return; const vis = pathVis();
  for (const h of G.heroes) { if (B.hrand || B.dumb) { if (h.cell != null && heroOK(h, h.cell) && G.night > 0) continue; const L = []; const o = h.cell; h.cell = null; for (let i = 0; i < grid.length; i++) if (heroOK(h, i)) L.push(i); h.cell = o; if (L.length) putHero(h, L[(R() * L.length) | 0]); continue; }
    const bi = bestHeroCell(h, vis); if (bi >= 0 && bi !== h.cell) putHero(h, bi); } }
/* 탑 자리 점수: 사거리 안 적 길 칸(갈래 겹침) + 원거리 장수 옆 + 결계 옆 */
function twScore(i, k, vis) { const c = i % COLS, r = (i / COLS) | 0, D = SG.TW[k], rg = D.rng || 60, P = cellXY(i); let n = 0;
  if (D.kind === 'drum') { for (const j in G.tw) if (Math.hypot(cellXY(+j).x - P.x, cellXY(+j).y - P.y) < rg) n += 3; return n; }
  if (D.kind === 'mine') return 10 - r * .1;
  const spr = (LAND.length || FEAT().dig) ? twCov() : null; for (let j = 0; j < grid.length; j++) if (vis[j]) { const Q = cellXY(j), q = Math.hypot(Q.x - P.x, Q.y - P.y); if (q < rg) n += (spr ? Math.min(vis[j], 2) / (1 + spr[j] * 1.5) : vis[j]) * (D.kind === 'flame' ? 2 : 1); }
  if (!(BOT() || {}).hrand && G.heroes.some(h => h.role === 'range' && h.cell != null && Math.abs((h.cell % COLS) - c) <= 1 && Math.abs(((h.cell / COLS) | 0) - r) <= 1)) n += 4;
  if (BAR && D4.some(([a, b]) => { const q = c + a, s = r + b; return q >= 0 && s >= 0 && q < COLS && s < ROWS && BAR[idx(q, s)]; })) n += 3; return lampOK(P.x, P.y) ? n : n * .1; }
function botTowers() { const dumb = DUMB(), nx = NIGHTS[G.night] || [], vis = pathVis(), open = SG.TWO.filter(twOpen), has = k => Object.values(G.tw).filter(t => t.k === k).length;
  const air = nx.filter(s => EN(s[1]).fly || EN(s[1]).ghost).length, ghosts = nx.some(s => EN(s[1]).ghost); let guard = 0;
  const reserve = stakesOn() && !dumb ? 20 : 0;
  while (guard++ < 24) { let want;
    if (dumb) want = open[(R() * open.length) | 0];
    else { const tw = Object.values(G.tw), nAir = tw.filter(t => SG.TW[t.k].air && SG.TW[t.k].kind !== 'aura').length;
      if (open.includes('mine') && !has('mine') && G.night <= 1) want = 'mine';
      else if (air && nAir < 2 + air) want = ghosts && open.includes('talisman') && has('talisman') < 2 ? 'talisman' : open.includes('hwacha') && has('hwacha') < 2 ? 'hwacha' : 'arrow';
      else if (open.includes('barracks') && !has('barracks')) want = 'barracks';
      else if (open.includes('fire') && has('fire') < 2) want = 'fire';
      else if (open.includes('well') && !has('well') && G.night >= 1) want = 'well';
      else if (open.includes('drum') && !has('drum') && tw.length >= 6) want = 'drum';
      else if (open.includes('lady') && !has('lady') && tw.length >= 4) want = 'lady';
      else { const cyc = ['arrow', 'cannon', 'hwacha', 'general', 'talisman'].filter(k => open.includes(k)); want = cyc[tw.length % cyc.length]; }
      const up = tw.length >= 4 ? Object.keys(G.tw).filter(i => G.tw[i].lv < twMaxLv(G.tw[i]) && !/mine|drum|well/.test(G.tw[i].k)).sort((a, b) => twScore(+b, G.tw[b].k, vis) - twScore(+a, G.tw[a].k, vis))[0] : null;
      if (up && G.gold >= upCost(G.tw[up]) + reserve && R() < .45) { if (!(G.tw[up].lv === 3 ? upBr(+up, R() < .5 ? 'a' : 'b') : upTw(+up))) break; continue; } }
    if (!want || G.gold < SG.TW[want].cost + reserve) break;
    let bi = -1, bs = -1e9; for (let i = 0; i < grid.length; i++) { if (!twFree(i)) continue; const s = (dumb || (BOT() || {}).hrand) ? R() * 10 + twScore(i, want, vis) * .2 : twScore(i, want, vis); if (s > bs) { bs = s; bi = i; } } if (bi < 0) break; if (!buildTw(bi, want)) break; } }
function botDay() { botDay3(); try { botDam(); } catch (e) {} const dumb = DUMB(), keep = G.heroes.map(h => h.cell); if (!dumb) G.heroes.forEach(h => { if (h.role !== 'range') h.cell = null; });
  while (G.pieces.length) { const b = bestPlace(G.pieces[0]); if (b) place(b[0], b[1], b[2]); G.pieces.shift(); }
  G.heroes.forEach((h, i) => { if (h.cell == null && keep[i] != null && heroOK(h, keep[i])) h.cell = keep[i]; });
  const nx = NIGHTS[G.night] || [];
  if (stakesOn()) { const lanes = [...new Set(nx.filter(s => s[0] < 10 && (EN(s[1]).ghost || EN(s[1]).fly || EN(s[1]).climb || s[1] === 'boss' || s[1] === 'zmonk')).map(s => s[0]))], axes = nx.some(s => EN(s[1]).axe);
    for (const ei of lanes) { const want = dumb ? 1 : (axes ? 2 : 1); for (let w = 0; w < want; w++) { const L0 = ghostLine(ei), have = G.ropes.filter(r => !r.broken && segX(L0[0], L0[1], stakeXY(r.a), stakeXY(r.b))).length; if (have > w) continue; const pr = bestRopeFor(ei, w ? 900 : 650); if (!pr) break;
      for (const i of pr) if (!G.sk[i]) { const k = G.freeSot ? 'sot' : (dumb ? 'jang' : (G.gold > 120 ? 'sot' : 'jang')); if (k === 'sot' && G.freeSot) { if (buildStake(i, 'sot', true)) G.freeSot--; } else buildStake(i, k); } if (G.sk[pr[0]] && G.sk[pr[1]]) addRope(pr[0], pr[1]); } }
    if (!dumb && G.rope > 150) { for (let tries = 0; tries < 20 && G.rope > 100; tries++) { let done = false; const cand = Object.keys(G.sk).map(Number).filter(i => !G.sk[i].down);
      for (const i of cand) { for (let j = 0; j < grid.length && !done; j++) { if (grid[j] !== 1 || G.tw[j] || G.sk[j] || G.heroes.some(h => h.cell === j) || ropeLen(i, j) > 200 || ropeLen(i, j) > G.rope) continue; const b0 = G.barN; G.sk[j] = { k: 'jang', cd: 0 }; G.ropes.push({ a: i, b: j, L: ropeLen(i, j), hp: 200, max: 200, high: false }); calcBarrier(); const gain = G.barN - b0; G.ropes.pop(); delete G.sk[j]; calcBarrier(); if (gain >= 3 && G.gold >= SG.STK.jang.cost) { buildStake(j, 'jang'); addRope(i, j); done = true; } } if (done) break; } if (!done) break; } } }
  botHeroes(); botTowers(); if (!(BOT() || {}).hrand) botHeroes();
  G.p.tx = SHR.x; G.p.ty = GB - 40; startNight(); }
function botNight() { const dumb = DUMB(), live = G.en.filter(e => !e.dead);
  if (!dumb) { G.skl.forEach((s, i) => { if (s.cd > 0) return; const sp = ['bolt', 'holy', 'chain'].indexOf(s.arch) >= 0; const C = sp ? crowd(150, e => EN(e.k).ghost || EN(e.k).boss || e.y > GB - 260) : crowd(120, e => groundEn(e) && e.y > GY + 400); if (C.n >= (sp ? 3 : 4)) castSkill(i, C.x, C.y); });
    for (const h of G.heroes) if (h.ult >= 1 && h.dead <= 0) { const broken = G.ropes.some(r => r.broken) || grid.some(v => v === 3); if (live.length >= 8 || (/cure|wall/.test(h.ut) && broken) || live.some(e => EN(e.k).boss && e.y > GY + 500)) heroUlt(h); }
    const eu = G.heroes.find(h => h.role === 'block'); if (eu && !(BOT() || {}).hrand && G.flagCd <= 0 && eu.cell != null && eu.dead <= 0 && !eu.held.length) { const nr = live.filter(e => groundEn(e) && e.r >= 9 && Math.hypot(e.x - eu.x, e.y - eu.y) > 150); if (nr.length >= 3) { const e = nr.sort((a, b) => b.r - a.r)[0], n2 = nextCell(e); if (n2 && heroOK(eu, idx(n2[0], n2[1]))) { putHero(eu, idx(n2[0], n2[1]), 'flag'); G.flagCd = 20; G.st.flag++; } } } }
  if (G.dance >= 1 && (grid.filter(v => v === 3).length >= 3 || G.ropes.filter(r => r.broken).length >= 2 || G.shr < 40)) { useDance(); return; }
  if (!dumb && !G.p.job && !G.gobChase) { const lo = Object.keys(G.posts || {}).find(i => G.posts[i].k === 'lamp' && !G.posts[i].lit); if (lo != null) { postJob(+lo); return; } }
  if (!dumb && !G.p.job && !G.gobChase) { const br = G.ropes.filter(r => r.broken && G.sk[r.a] && G.sk[r.b] && !G.sk[r.a].down && !G.sk[r.b].down); if (br.length) { sendRetie(br[0]); return; }
    if (G.gold >= 10) { let bi = -1, bs = -1; for (let i = 0; i < grid.length; i++) if (grid[i] === 3 && fixOK(i)) { const s = ((i / COLS) | 0) + (G.sk[i] ? 20 : 0) + (G.tw[i] ? 10 : 0); if (s > bs) { bs = s; bi = i; } } if (bi >= 0) sendFix(bi); } } }
function botTick(dt) { if (BOT() && BOT().human) { humanTick(dt); return; } botT -= dt; if (botT > 0) return; botT = .4; ui.botBusy = 1;
  if (G.phase === 'card') { if (G.offer) { let i = 0; if (!DUMB()) { let bl = -1; G.offer.forEach((o, j) => { const b = bestPlace(o.s); const L = b ? canPlace(b[0], b[1], b[2]) : 0; const bonus = o.b.evo ? 9 : /rope|sot/.test(o.b.id) && G.night >= G.stakeN ? 6 : /tw|hero/.test(o.b.id) ? 4 : 0; if (L + bonus > bl) { bl = L + bonus; i = j; } }); } pickCard(i); } return; }
  if (G.phase === 'day') { if (window.__sgHold) return; botDay(); return; } if (G.phase === 'night') botNight(); }


/* ---------- CV3 봇: 성문·대나무·지킬 것(낮에 바로) ---------- */
function botDay3() { const dumb = DUMB(), B = BOT() || {};
  if (G.gates && G.gates.size) { for (const i of G.gates) { if (dumb) { if (R() < .5 && (grid[i] === 1 || grid[i] === 6)) gateToggle(i); continue; } if (grid[i] === 6) gateToggle(i); } }
  if (!dumb && grid.some(v => v === 7)) { const vis = pathVis(); let n = 0; for (let i = 0; i < grid.length && n < 4; i++) if (grid[i] === 7 && vis[i] && !B.hrand) { cutNow(i); n++; } }
  if (!dumb) for (const i in G.posts || {}) { const o = G.posts[i]; if (o.k === 'lamp') { if (!o.lit) { o.lit = 1; ui.nightDirty = 1; } continue; } if (o.hp > 0 && o.hp < o.max * .6 && G.gold > 80) { G.gold -= 15; o.hp = o.max; } else if (o.k === 'beacon' && o.hp <= 0 && G.gold > 120) { G.gold -= 30; o.hp = o.max; o.lit = 1; } } }


/* ---------- 사람 같은 봇(__sgBot.human=1): 난이도 기준. 낮엔 생각 시간 뒤 '그럴듯한 후보 중 무작위' 배치, 할 일 수 상한. 밤엔 1.5~3초마다 한 가지만, 기술은 늦고 가끔 빗나감 ---------- */
let hT = 0, hDay = -1, hAct = 0;
const pickTop = (L, n) => { L.sort((a, b) => b[0] - a[0]); const top = L.slice(0, Math.max(1, n)); return top.length ? top[(R() * top.length) | 0][1] : null; };
function humanPlacePiece(k) { const L = []; for (let n = 0; n < 4; n++) { const cells = rot(SHAPES[k], n); for (let r = 1; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) { const v = canPlace(cells, c, r); if (v === false) continue; L.push([(BOT() && BOT().wr) ? R() * 99 : v + jinScoreQ(cells, c, r, v), [cells, c, r]]); } } const b = pickTop(L, 6); if (b) place(b[0], b[1], b[2]); }
function humanTowers(maxN) { const vis = pathVis(), open = SG.TWO.filter(twOpen), nx = NIGHTS[G.night] || [], air = nx.some(s => EN(s[1]).fly), gh = nx.some(s => EN(s[1]).ghost); let n = 0;
  while (n < maxN) { const tw = Object.values(G.tw); let want;
    if (air && !tw.some(t => SG.TW[t.k].air && SG.TW[t.k].kind !== 'aura') && open.includes('arrow')) want = 'arrow'; else if (gh && open.includes('talisman') && !tw.some(t => t.k === 'talisman') && R() < .6) want = 'talisman';
    else { const ok = open.filter(k => !/mine|drum|well|lady/.test(k) || R() < .3); want = ok[(R() * ok.length) | 0]; }
    if (tw.length >= 3 && R() < .3) { const up = Object.keys(G.tw).filter(i => G.tw[i].lv < 3 && G.gold >= upCost(G.tw[i])); if (up.length) { upTw(+up[(R() * up.length) | 0]); n++; continue; } }
    if (!want || G.gold < SG.TW[want].cost) break; const L = []; for (let i = 0; i < grid.length; i++) if (twFree(i)) L.push([twScore(i, want, vis) + R() * 2, i]); const i = ((BOT() || {}).hrand && (BOT() || {}).hrand !== 'h') ? (L.length ? L[(R() * L.length) | 0][1] : null) : pickTop(L, 5); if (i == null || !buildTw(i, want)) break; n++; } }
function humanHeroes() { const vis = pathVis(); for (const h of G.heroes) { if (h.cell != null && R() < .7) continue; const keep = h.cell; h.cell = null; const L = []; for (let i = 0; i < grid.length; i++) if (heroOK(h, i)) L.push([heroScore(h, i, vis) + R() * 3, i]); h.cell = keep; const i = ((BOT() || {}).hrand && (BOT() || {}).hrand !== 't') ? (L.length ? L[(R() * L.length) | 0][1] : null) : pickTop(L, 5); if (i != null) putHero(h, i); } }
/* 금줄 처음 배우는 낮: 원귀 길 하나에 금줄을 대신 쳐서 보여 주기(설명 한 장 + 바로 해 보기) */
function ropeDemo() { if (BOT() || SG.ROPEDEMO === 0 || !stakesOn()) return false; try { if (localStorage.getItem('sg_ropeDemo')) return false; } catch (e) {} const nx = NIGHTS[G.night] || []; const lanes = [...new Set(nx.filter(s => s[0] < 10 && EN(s[1]).ghost).map(s => s[0]))]; if (!lanes.length) return false; const pr = bestRopeFor(lanes[0], 650); if (!pr) return false; const u = G.undo; for (const i of pr) if (!G.sk[i]) buildStake(i, 'sot', true); if (!(G.sk[pr[0]] && G.sk[pr[1]])) return false; if (ropeLen(pr[0], pr[1]) > G.rope) G.rope = ropeLen(pr[0], pr[1]) + 1; addRope(pr[0], pr[1]); G.undo = u; try { localStorage.setItem('sg_ropeDemo', '1'); } catch (e) {} if (G.tut) G.tut = 5; hint(T(lanes.length > 1 ? 'h_ropeDemo2' : 'h_ropeDemo'), 9, 2); return true; }
/* 새 원귀·사다리·소환 길이 처음 열리는 낮: 솟대 무료 2개 + 금줄 길이(엽전 모자라 못 막는 일 없게) */
function yangWarn() { if (SG.YANGWARN === 0 || G.ch > 30) return; const n = (NIGHTS[G.night] || []).filter(s => s[1] === 'yangban').reduce((a, s) => a + (s[2] | 0), 0); if (n < 8 || BOT() || G.yangW) return; G.yangW = 1; /* 장마다 처음 한 번만 */ const f = () => { if (G && G.phase === 'day') hint(T('h_yangWarn', n), 7, 2); }; if (G.lgDay === G.night) { G.q.push({ t: 6.2, fn: f }); G.q.push({ t: 14, fn: f }); } else { f(); G.q.push({ t: 8, fn: f }); } } /* 새 길 안내(6초)와 겹치면 그 뒤에 */ /* CV3-b: 1막 양반 무리 밤 앞 낮에 대비 안내(10장 3밤 등) — 끄기 SG.YANGWARN=0 */
function newLaneGift() { if (SG.LANEGIFT === 0 || G.night < 1 || !stakesOn()) return; const lz = n => new Set((NIGHTS[n] || []).filter(s => s[0] < 10 && (EN(s[1]).ghost || EN(s[1]).climb || EN(s[1]).summon)).map(s => s[0])); const prev = new Set(); for (let n = 0; n < G.night; n++) lz(n).forEach(x => prev.add(x)); const nw = [...lz(G.night)].filter(x => !prev.has(x)); if (!nw.length) return; G.freeSot = (G.freeSot | 0) + 2 * nw.length; G.rope = (G.rope || 0) + 650 * nw.length; if (G.ropeCap != null) G.ropeCap = Math.max(G.ropeCap, G.rope); log('laneGift', nw.join('+')); G.lgDay = G.night; if (!BOT()) hint(T('h_laneGift', nw.map(laneName).join('·')), 6, 2); }
function humanRopes() { if (!stakesOn()) return; const nx = NIGHTS[G.night] || []; const lanes = [...new Set(nx.filter(s => s[0] < 10 && (EN(s[1]).ghost || EN(s[1]).climb || EN(s[1]).summon || s[1] === 'boss')).map(s => s[0]))];
  for (const ei of lanes) { if (R() < .25) continue; const L0 = ghostLine(ei); if (G.ropes.some(r => !r.broken && segX(L0[0], L0[1], stakeXY(r.a), stakeXY(r.b)))) continue; const pr = bestRopeFor(ei, 650 + rr(-150, 150)); if (!pr) continue;
    for (const i of pr) if (!G.sk[i]) { if (G.freeSot) { if (buildStake(i, 'sot', true)) G.freeSot--; } else buildStake(i, 'jang'); } if (G.sk[pr[0]] && G.sk[pr[1]]) addRope(pr[0], pr[1]); } }
function humanDay() { hAct = 0; botDay3(); while (G.pieces.length) { humanPlacePiece(G.pieces[0]); G.pieces.shift(); } humanRopes(); humanHeroes(); humanTowers(7 + ((R() * 4) | 0)); if (R() < .85) try { botDam(); } catch (e) {} if (R() < .5) humanHeroes(); G.p.tx = SHR.x; G.p.ty = GB - 40; startNight(); }
function humanNight() { const live = G.en.filter(e => !e.dead); if (!live.length) return;
  const br = []; for (let i = 0; i < grid.length; i++) if (grid[i] === 3 && fixOK(i) && !G.builds.some(b => b.i === i)) br.push(i);
  if (br.length && G.gold >= 10 && R() < .55) { sendFix(br[(R() * br.length) | 0]); return; }
  const rb = G.ropes.filter(r => r.broken && G.sk[r.a] && G.sk[r.b] && !G.sk[r.a].down && !G.sk[r.b].down); if (rb.length && !G.p.job && R() < .35) { sendRetie(rb[0]); return; }
  const si = G.skl.findIndex(s => s.cd <= 0); if (si >= 0 && R() < .5) { const C = crowd(130); if (C.n >= 5) { castSkill(si, C.x + rr(-70, 70), C.y + rr(-70, 70)); return; } }
  const h = G.heroes.find(q => q.ult >= 1 && q.dead <= 0); if (h && R() < .45 && live.length >= 6) { heroUlt(h); return; }
  if (G.dance >= 1 && (G.shr < G.shrMax * .5 || br.length >= 2) && R() < .6) { useDance(); return; }
  if (G.gob && R() < .5) { G.p.tx = G.gob.x; G.p.ty = G.gob.y; } }
function humanTick(dt) { ui.botBusy = 1; if (G.phase === 'card') { if (G.offer) { hT -= dt; if (hT > 0) return; hT = 0; let i = (R() * G.offer.length) | 0; const ev = G.offer.findIndex(o => o.b.evo); if (ev >= 0 && R() < .6) i = ev; const cb = G.offer.findIndex(o => /^cb_/.test(o.b.id)); if (cb >= 0 && R() < .8) i = cb; pickCard(i); hDay = -1; } return; }
  if (G.phase === 'day') { if (window.__sgHold) return; if (hDay !== G.night) { hDay = G.night; hT = rr(4, 8); } hT -= dt; if (hT > 0) return; humanDay(); hT = rr(1.5, 3); return; }
  if (G.phase === 'night') { hT -= dt; if (hT > 0) return; hT = rr(1.5, 3); humanNight(); } }






/* ---------- 시작·감싸기 ---------- */
const sgOn = () => { try { if (/[?&]sgoff=1/.test(location.search)) localStorage.setItem('sg_off', '1'); else if (/[?&]sgoff=0/.test(location.search)) localStorage.removeItem('sg_off'); return localStorage.getItem('sg_off') !== '1'; } catch (e) { return true; } }; /* CV3-z: 1막은 기본 새 전투, 긴급 되돌리기는 숨은 주소 ?sgoff=1 */
/* CV2-hf 진행한 계정은 1막도 act 1 이 올 수 있음 → act 0·1 은 1막. 지도(SG.MAPS)가 있는 장만 새 전투. 옛 전투로 간 까닭은 기기에 sg_last 로 남김(SGB.why) */
function sgWhy(cfg) { if (!sgOn()) return 'off'; if (!cfg) return 'nocfg'; if (cfg.__old) return 'old'; if ((cfg.mode || 'adventure') !== 'adventure') return modeOf(cfg) ? '' : 'mode:' + cfg.mode; if (((cfg.act | 0) > 1 || cfg.nightmare) && !SGACT.live(sgKey(cfg))) return cfg.nightmare ? 'nightmare' : 'act:' + cfg.act; if (cfg.wbBoss || cfg.arena || cfg.mdk || cfg.dgKind) return 'special'; { const K0 = sgKey(cfg); if (!SG.MAPS[K0] || (K0 <= 30 && K0 > liveMax())) return 'ch:' + cfg.chapter; } return ''; }
function shouldSg(cfg) { const w = sgWhy(cfg); try { if (sgOn() && cfg && !cfg.__old) localStorage.setItem('sg_last', JSON.stringify({ t: Date.now(), ch: cfg.chapter | 0, act: cfg.act | 0, nm: !!cfg.nightmare, mode: cfg.mode || '', why: w || 'sg' })); } catch (e) {} return !w; }
/* 시험용: 기기 값 sg_live 로 열린 장 늘리기 */
const liveMax = () => { let v = 0; try { v = +(localStorage.getItem('sg_live') || 0); } catch (e) {} return Math.max(SG.LIVE || 3, v | 0); };
let oldStart = null;
function begin(cfg) { newGame(cfg); try { mkGL(); } catch (e) { ui.gl = null; } if (ui.music) ui.music('kz2_day'); mkProps(); fit(); preload(G.ch); active.on = true; ui.upd(); closeCtx(); lastT = 0; perf.big = []; if (!raf) raf = requestAnimationFrame(loop); bigLoad(); }
function start(cfg, onEnd) { cfg = modePrep(cfg); mkDom(); ui.pch = sgKey(cfg); ui.phs = (cfg.companions || []).slice(0, 5).map(compSpr); loadMan(); if (ui.manOk) preload(ui.pch, ui.phs); active.onEnd = onEnd || null; active.on = false; G = null; ui.root.classList.add('on'); ui.err = 0; ui.hint('', .1);
  try { const st = document.getElementById('stage'); if (st) st.style.display = 'none'; } catch (e) {}
  if (window.__sgBot || cfg.noPrep || (cfg.firstPlay && (cfg.chapter | 0) === 1 && !cfg.act && !cfg.nightmare)) { begin(cfg); return; } /* CV3-z 아주 첫 판은 준비 창 없이 바로 */
  const go = () => prep(cfg, o => begin(Object.assign({}, cfg, o)), () => { ui.hide(); try { (oldStart || window.JZB.start)(Object.assign({}, cfg, { __old: 1 })); } catch (e) { console.error(e); } });
  /* 장 이야기 창(#kzdlg)이 떠 있으면 닫힐 때까지 준비 창을 미룸(겹쳐 뜨던 것) */ if (document.getElementById('kzdlg')) { ui.root.classList.remove('on'); const iv = setInterval(() => { if (!document.getElementById('kzdlg')) { clearInterval(iv); ui.root.classList.add('on'); go(); } }, 200); } else go(); }
function wrap() { const J = window.JZB; if (!J) return false; if (J.__sg) return true; J.__sg = 1; const o = J.start, oh = J.hide, op = J.pause; oldStart = cfg => o.call(J, cfg);
  J.start = cfg => { if (shouldSg(cfg)) { try { start(cfg, J.onEnd); return; } catch (e) { console.error('SG start', e); ui.hide(); } } return o.call(J, cfg); };
  J.hide = () => { if (ui.root && ui.root.classList.contains('on')) ui.hide(); return oh.call(J); };
  if (typeof op === 'function') J.pause = on => { if (G && active.on) { G.paused = !!on; return; } return op.call(J, on); };
  return true; }
/* 순수 시뮬레이션(화면 없이): 봇 균형 맞추기용 */
function sim(cfg, bo, dt) { window.__sgBot = Object.assign({ noMeta: 1 }, bo || {}); let res = null; window.__sgBot.done = r => { res = r; }; newGame(Object.assign({ noPrep: 1 }, cfg)); active.on = false; dt = dt || 1 / 30; let n = 0;
  try { while (!res && n++ < 30 * 60 * 50) update(dt); } finally { window.__sgBot = null; } const out = res || { timeout: 1, night: G && G.night, ch: cfg.chapter, ph: G && G.phase, en: G ? G.en.filter(e => !e.dead).slice(0, 8).map(e => [e.k, Math.round(e.x), Math.round(e.y), e.c, e.r, e.blk ? 'blk' : '', e.held ? 'held' : '', e.chop ? 'chop' : '', e.smash, e.atShr ? 'shr' : '', e.tgt]) : [], sp: G ? G.spawns.map(s => s.n) : [] }; G = null; return out; }
window.SGB = { plan: planApi, quit: () => sgQuit(), on: (n, f) => { (EVL[n] = EVL[n] || []).push(f); return () => { EVL[n] = EVL[n].filter(q => q !== f); }; }, _emit: emit, state: sgState, cam: () => ({ CS, GY, OY, SC, DPR, W, VH, COLS, ROWS, cv: ui.cv, toCell: (cx0, cy0) => { const r = ui.cv.getBoundingClientRect(), x = (cx0 - r.left) / r.width * W, y = (cy0 - r.top) / r.height * VH - OY; return { c: Math.floor(x / CS), r: Math.floor((y - GY) / CS), x, y }; } }), get timeScale() { return TSC; }, set timeScale(v) { TSC = Math.max(0, Math.min(1, +v || 0)) || (v === 0 ? 0 : 1); }, start, wrap, sim, shouldSg, why: sgWhy, sgOn, get G() { return G; }, get q() { return ui.q; }, setQ: q => { window.__sgQ = q; }, fps: () => { const f = perf.fr.slice(-300); if (!f.length) return null; const av = f.reduce((a, b) => a + b, 0) / f.length, mx = Math.max(...f), so = f.slice().sort((a, b) => b - a); return { avg: Math.round(1000 / av), min: Math.round(1000 / mx), p1: Math.round(1000 / so[Math.floor(so.length * .01)]), p5: Math.round(1000 / so[Math.floor(so.length * .05)]), q: ui.q, n: f.length, u: +(perf.u || 0).toFixed(1), r: +(perf.r || 0).toFixed(1), h: +(perf.h || 0).toFixed(1), um: Math.round(perf.um || 0), rm: Math.round(perf.rm || 0), lay: Math.round(perf.lay || 0), gr: Math.round(perf.gr || 0), big: (perf.big || []).slice(-8), seg: (perf.seg || []).slice(-10), slow: (perf.slow || []).slice(-30), txn: perf.txn | 0, shn: Object.keys(SHC).length, gl: !!(ui.gl && ui.gl.on) }; },
  scr: (x, y) => { const r = ui.cv.getBoundingClientRect(); return { x: r.left + x / W * r.width, y: r.top + (y + OY) / VH * r.height }; }, stakeXY, cellXY, cx, cy, COLS, ROWS, GY, pickCard, startNight, useDance, castSkill, heroUlt, putHero, place, bestPlace, buildTw, doUndo, hide: () => ui.hide(), get grid() { return grid; }, ui, imStat: () => { let n = 0, px = 0; const L = []; for (const k in IM) { const i = IM[k]; if (!ok(i)) continue; n++; px += i.naturalWidth * i.naturalHeight; L.push([Math.round(i.naturalWidth * i.naturalHeight * 4 / 1e6), k.split('/').pop()]); } L.sort((a, b) => b[0] - a[0]); return { n, mb: Math.round(px * 4 / 1e6), atl: Math.round(atlMB), atn: Object.keys(ATL).length, aq: AQ.length, top: L.slice(0, 8) }; } };
/* 켜져 있으면 타이틀 뒤 4초에 1장 그림부터 미리 받기 */
if (sgOn()) setTimeout(() => { try { ui.pch = ui.pch || 1; loadMan(); } catch (e) {} }, 4000);
if (!wrap()) { let n = 0; const iv = setInterval(() => { if (wrap() || ++n > 200) clearInterval(iv); }, 100); }
})();
