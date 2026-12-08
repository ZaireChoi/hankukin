/* 성금(성벽+금줄) — 시제품 C (GD2). 본 게임과 분리. 저장 키 kzproto_sg_v1
   성벽은 몸을 막고, 금줄은 혼을 막는다. */
(() => {
'use strict';
const W = 720, H = 1280, AS = '../../'; let VH = 1280, OY = 0;
const Q = new URLSearchParams(location.search);
const BOT = Q.has('bot'), DUMB = Q.get('bot') === '2', WR = Q.get('wr') === '1', NOJIN = Q.get('jin') === '0', TEAMQ = (Q.get('h') || '').split(',').filter(Boolean), HPM = +(Q.get('hpm') || 1.3), NOSK = Q.get('sk') === '0', HRAND = Q.get('hp') === 'r' || DUMB, FAST = +(Q.get('fast') || 1), SEED0 = +(Q.get('seed') || 7);
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = id => document.getElementById(id);
let SC = 1, DPR = Math.min(2, window.devicePixelRatio || 1), GROUND = null;
function fit() { const vw = innerWidth, vh = innerHeight; VH = Math.max(H, Math.min(1700, Math.round(W * vh / vw))); OY = VH - H; SC = Math.min(vw / W, vh / VH); GROUND = null;
  cv.style.width = Math.round(W * SC) + 'px'; cv.style.height = Math.round(VH * SC) + 'px'; cv.width = Math.round(W * SC * DPR); cv.height = Math.round(VH * SC * DPR); }
addEventListener('resize', () => fit()); fit();
let seed = SEED0; const R = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; const rr = (a, b) => a + R() * (b - a);

/* ---------- 그림 ---------- */
const IM = {}, MAN = {};
function im(src) { if (IM[src]) return IM[src]; const i = new Image(); i.src = AS + src; IM[src] = i; return i; }
const ok = i => i && i.complete && i.naturalWidth > 0;
const SPK = { uibyeong: 'h_uibyeong', soldier: 's_spear', eulji: 'eulji', yisunsin: 'yisunsin', player: 'player', peasant: 'peasant', zdog: 'zdog', siege: 'zsiege', crow: 'zcrow', boar: 'zboar', ox: 'zox', boss: 'yeoksin', ghost: 'yangban', axe: 'zsword' };
fetch(AS + 'sprites/manifest.json').then(r => r.json()).then(m => { Object.assign(MAN, m); for (const k in SPK) { const s = MAN[SPK[k]]; if (!s) continue; im('sprites/' + s.src); if (s.anims) for (const a of ['atk', 'idle']) if (s.anims[a]) im('sprites/' + s.anims[a].src); } }).catch(() => {});
['sprites/tower_arrow.png', 'sprites/tower_cannon.png', 'sprites/tower_cannon_barrel.png', 'sprites/tur_general.png', 'sprites/tur_lady.png', 'sprites/guard_phoenix.png', 'sprites/shrine.png', 'sprites/gate.png', 'sprites/props/pine.png', 'sprites/props/grass_a.png', 'sprites/props/rock_b.png', 'sprites/props/rock_a.png', 'sprites/props/house_a.png', 'sprites/props/house_b.png', 'sprites/props/lantern.png', 'img/ground/ui5_village.webp', 'img/fx/proj_fan.webp', 'img/fx/proj_arrow.webp', 'img/fx/vfx_explode.webp', 'img/fx/vfx_dust.webp', 'img/fx/vfx_holy.webp', 'img/fx/vfx_soul.webp', 'img/fx/vfx_zap.webp', 'img/fx/vfx_fire.webp'].forEach(im);
const TINT = {};
function tinted(src, col) { const k = src + col; if (TINT[k]) return TINT[k]; const i = IM[src]; if (!ok(i)) return null; const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); TINT[k] = c; return c; }
function drawChar(key, x, y, o) {
  const s = MAN[SPK[key]]; if (!s) { ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(x, y - 20, 14, 0, 7); ctx.fill(); return; }
  const an = o.anim && s.anims && s.anims[o.anim] ? s.anims[o.anim] : (s.anims && s.anims.walk) || s;
  const src = 'sprites/' + an.src; let img = o.tint ? tinted(src, o.tint) : IM[src];
  if (!img || (img instanceof Image && !ok(img))) { img = IM['sprites/' + s.src]; if (!ok(img)) return; }
  const FR = an.frames || s.frames || 1, cell = s.cell, iw = img.width || img.naturalWidth, cs = iw / FR;
  const f = o.at != null ? Math.min(FR - 1, Math.floor(o.at * FR)) : Math.floor((o.t || 0) * 9) % FR;
  const row = (s.dirs || 1) > 1 ? ((Math.round(((o.ang == null ? Math.PI / 2 : o.ang) * 180 / Math.PI - 90) / 45) % 8) + 8) % 8 : 0;
  const hh = (o.h || s.height) * (o.sc || 1), k = hh / (cell * (s.ch || .62)), w = cell * k;
  const ga = ctx.globalAlpha; if (o.alpha != null) ctx.globalAlpha = ga * o.alpha; ctx.drawImage(img, f * cs, row * cs, cs, cs, x - w * s.anchorX, y - w * s.anchorY, w, w); ctx.globalAlpha = ga;
}
function drawPic(src, x, y, h, ay) { const i = IM[src]; if (!ok(i)) return; const w = i.naturalWidth * h / i.naturalHeight; ctx.drawImage(i, x - w / 2, y - h * (ay || .95), w, h); }
let AC = null; const mute = Q.has('mute');
let VOX = 0; function snd(type) { if (mute || BOT || VOX >= 10) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
  const P = { place: [160, 80, .18, 'square', .22], crash: [120, 40, .3, 'sawtooth', .2], hit: [300, 120, .05, 'square', .04], boom: [90, 30, .3, 'sawtooth', .18], boss: [90, 40, .8, 'sawtooth', .25], win: [523, 1046, .6, 'triangle', .25], card: [660, 990, .12, 'triangle', .15], fix: [400, 700, .15, 'triangle', .18], tie: [520, 260, .18, 'triangle', .22], snap: [180, 60, .22, 'sawtooth', .18], ring: [700, 1400, .5, 'sine', .2] }[type] || [440, 440, .1, 'sine', .1];
  o.type = P[3]; o.frequency.setValueAtTime(P[0], t); o.frequency.exponentialRampToValueAtTime(P[1], t + P[2]); g.gain.setValueAtTime(P[4], t); g.gain.exponentialRampToValueAtTime(.001, t + P[2]); o.start(t); o.stop(t + P[2] + .02); VOX++; o.onended = () => { VOX--; try { g.disconnect(); } catch (e) {} }; }

/* ---------- 격자 ---------- */
const CS = 60, COLS = 12, ROWS = 15, GY = 150;
const cx = c => c * CS + CS / 2, cy = r => GY + r * CS + CS / 2;
const SHR = { x: 360, y: 1130 };
const ENTR = [[1, 0], [6, 0], [10, 0]];
const EXIT = [[5, ROWS - 1], [6, ROWS - 1]];
const idx = (c, r) => r * COLS + c;
const ROCKS = [[3, 4], [8, 7], [2, 10], [9, 11]];
let grid; /* 0 빈 땅, 1 성벽, 2 바위, 3 무너진 터 */
function passable(c, r) { if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return false; const v = grid[idx(c, r)]; return v === 0 || v === 3 || v === 8; }
let FLOW = null, BAR = null;
function bfs() { const d = new Int16Array(COLS * ROWS).fill(-1), q = []; for (const [c, r] of EXIT) if (passable(c, r)) { d[idx(c, r)] = 0; q.push([c, r]); }
  for (let h = 0; h < q.length; h++) { const [c, r] = q[h]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dx, nr = r + dy; if (!passable(nc, nr) || d[idx(nc, nr)] >= 0) continue; d[idx(nc, nr)] = d[idx(c, r)] + 1; q.push([nc, nr]); } } return d; }
const pathOK = d => ENTR.every(([c, r]) => d[idx(c, r)] > 0);
const pathLenSum = d => ENTR.reduce((a, [c, r]) => a + d[idx(c, r)], 0);
function segX(a, b, c, d) { const cr = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); const d1 = cr(c, d, a), d2 = cr(c, d, b), d3 = cr(a, b, c), d4 = cr(a, b, d); return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)); }
function distSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1; let t = ((px - ax) * dx + (py - ay) * dy) / L; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - dx * t, py - ay - dy * t); }
function stakeXY(i) { return { x: cx(i % COLS), y: cy((i / COLS) | 0) }; }
function liveRopes() { return G.ropes.filter(r => !r.broken); }
function edgeRope(a, b) { /* 두 칸 사이를 금줄이 가로지르나 */ const A = { x: cx(a % COLS), y: cy((a / COLS) | 0) }, B = { x: cx(b % COLS), y: cy((b / COLS) | 0) }; for (const r of G.ropes) { if (r.broken) continue; if (segX(A, B, stakeXY(r.a), stakeXY(r.b))) return r; } return null; }
/* 결계: 성벽과 (끊기지 않은) 금줄로 둘러싸여, 입구에서도 사당 쪽 출구에서도 줄을 넘지 않고는 닿을 수 없는 빈 칸 */
function calcBarrier() {
  const seen = new Uint8Array(COLS * ROWS), q = [];
  const start = ENTR.concat(EXIT); for (const [c, r] of start) if (passable(c, r)) { seen[idx(c, r)] = 1; q.push(idx(c, r)); }
  for (let h = 0; h < q.length; h++) { const i = q[h], c = i % COLS, r = (i / COLS) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dx, nr = r + dy; if (!passable(nc, nr)) continue; const j = idx(nc, nr); if (seen[j]) continue; if (edgeRope(i, j)) continue; seen[j] = 1; q.push(j); } }
  BAR = new Uint8Array(COLS * ROWS); let n = 0; const vis = new Uint8Array(COLS * ROWS);
  /* 닫힌 구역 하나가 14칸 넘게 크면 결계가 아님(성 하나를 통째로 감싸는 꼼수 막기) */
  for (let i0 = 0; i0 < grid.length; i0++) { if (vis[i0] || seen[i0] || !passable(i0 % COLS, (i0 / COLS) | 0) || !(FLOW && FLOW[i0] >= 0)) continue; const comp = [i0]; vis[i0] = 1; for (let h = 0; h < comp.length; h++) { const i = comp[h], c = i % COLS, r = (i / COLS) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dx, nr = r + dy; if (!passable(nc, nr)) continue; const j = idx(nc, nr); if (vis[j] || seen[j] || edgeRope(i, j)) continue; vis[j] = 1; comp.push(j); } } if (comp.length <= 14) for (const i of comp) { BAR[i] = 1; n++; } }
  G.barN = n;
}
function recalc() { FLOW = bfs(); if (G) { calcBarrier(); calcJin(); } }

/* ---------- 조각 ---------- */
const SHAPES = { I2: [[0, 0], [1, 0]], I3: [[0, 0], [1, 0], [2, 0]], I4: [[0, 0], [1, 0], [2, 0], [3, 0]], L: [[0, 0], [0, 1], [0, 2], [1, 2]], J: [[1, 0], [1, 1], [1, 2], [0, 2]], T: [[0, 0], [1, 0], [2, 0], [1, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], O: [[0, 0], [1, 0], [0, 1], [1, 1]], ONG: [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1]], DAM: [[0, 0], [1, 0], [2, 0]] };
const SHN = { I2: '짧은 담', I3: '담 세 칸', I4: '긴 성벽', L: 'ㄱ자 성벽', J: 'ㄴ자 성벽', T: 'ㅗ자 성벽', S: '어긋난 담', O: '네모 돌담', ONG: '옹성', DAM: '살수 둑' };
function rot(cells, n) { let c = cells; for (let i = 0; i < n; i++) c = c.map(([x, y]) => [-y, x]); const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); return c.map(([x, y]) => [x - mx, y - my]); }
function canPlace(cells, c0, r0, val) { val = val || 1; for (const [x, y] of cells) { const c = c0 + x, r = r0 + y; if (c < 0 || r < 1 || c >= COLS || r >= ROWS - 1) return false; const v = grid[idx(c, r)]; if (v === 1 || v === 2 || v === 8) return false; if (G.en.some(e => !e.dead && !EN[e.k].fly && !EN[e.k].ghost && e.c === c && e.r === r)) return false; if (G.heroes && G.heroes.some(h => h.role === 'block' && h.cell === idx(c, r))) return false; }
  const save = cells.map(([x, y]) => grid[idx(c0 + x, r0 + y)]); cells.forEach(([x, y]) => grid[idx(c0 + x, r0 + y)] = val); const d = bfs(); const okk = pathOK(d); const L = okk ? pathLenSum(d) : 0; cells.forEach(([x, y], i) => grid[idx(c0 + x, r0 + y)] = save[i]); return okk ? L : false; }
function place(cells, c0, r0, val) { val = val || 1; if (val === 8) for (let i = 0; i < grid.length; i++) if (grid[i] === 8) { grid[i] = 0; G.whp[i] = 0; } const L = canPlace(cells, c0, r0, val); if (L === false) { hint('길을 완전히 막을 수는 없어요', 2); return false; } if (val === 8) G.dam0 = cells.map(([x, y]) => idx(c0 + x, r0 + y)); cells.forEach(([x, y]) => { const i = idx(c0 + x, r0 + y); grid[i] = val; G.whp[i] = val === 8 ? DAMHP() : G.wallMax; burst(cx(c0 + x), cy(r0 + y), '#c9b28a', 6); }); recalc(); snd('place'); G.st.pieces++; G.shake = .12; return true; }
/* 탭한 곳 둘레에서 가장 가까운 놓을 수 있는 자리 (자동 맞춤) */
function snapPlace(cells, px, py) { const w = Math.max(...cells.map(q => q[0])) + 1, h = Math.max(...cells.map(q => q[1])) + 1; const c0 = Math.round(px / CS - w / 2), r0 = Math.round((py - GY) / CS - h / 2); let best = null, bd = 1e9;
  for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const c = c0 + dc, r = r0 + dr; if (canPlace(cells, c, r, curVal()) === false) continue; const d = dc * dc + dr * dr; if (d < bd) { bd = d; best = { c, r }; } } return best; }

/* ---------- 데이터 ---------- */
const TW = {
  arrow: { n: '망루', cost: 45, rng: 120, rate: .55, dmg: 11, air: 1, src: 'sprites/tower_arrow.png', h: 96 },
  cannon: { n: '화포', cost: 75, rng: 135, rate: 2.0, dmg: 28, splash: 70, air: 0, src: 'sprites/tower_cannon.png', h: 60 }
};
const STK = { jang: { n: '장승', cost: 30, src: 'sprites/tur_general.png', h: 74 }, sot: { n: '솟대', cost: 45, h: 80 } };
const ROPE_MAX = 280;
const EN = {
  peasant: { n: '역병 백성', hp: 52, sp: 46, sd: 5, g: 1, r: 13 },
  zdog: { n: '좀비 들개', hp: 30, sp: 104, sd: 3, g: 1, r: 11 },
  siege: { n: '공성 좀비', hp: 170, sp: 34, sd: 10, g: 5, r: 15, siege: 1 },
  crow: { n: '좀비 까마귀', hp: 26, sp: 80, sd: 4, g: 1, r: 10, fly: 1 },
  boar: { n: '좀비 멧돼지', hp: 120, sp: 70, sd: 8, g: 3, r: 14 },
  ox: { n: '좀비 황소', hp: 560, sp: 28, sd: 25, g: 14, r: 20, siege: 1 },
  ghost: { n: '원귀', hp: 95, sp: 36, sd: 10, g: 3, r: 13, ghost: 1, rd: 12 },
  axe: { n: '도끼 좀비', hp: 150, sp: 48, sd: 8, g: 4, r: 13, axe: 1, rd: 45 },
  boss: { n: '역신', hp: 2600, sp: 26, sd: 999, g: 0, r: 24, boss: 1, siege: 1 }
};
/* [입구, 종류, 수, 간격] — 처음 세 밤은 몸 좀비만(축성 배우기), 넷째 밤 원귀(금줄 배우기) */
const NIGHTS = [
  [[1, 'peasant', 12, 1.3], [0, 'peasant', 6, 1.8]],
  [[0, 'peasant', 10, 1.1], [2, 'zdog', 10, .7], [1, 'peasant', 10, 1.2]],
  [[1, 'peasant', 14, .9], [1, 'siege', 3, 5], [2, 'zdog', 12, .6], [0, 'peasant', 12, 1]],
  [[0, 'ghost', 7, 2.4], [2, 'ghost', 5, 2.8], [1, 'peasant', 14, .9], [0, 'boar', 5, 2.2], [0, 'siege', 3, 5]],
  [[0, 'peasant', 14, .8], [1, 'peasant', 14, .8], [2, 'peasant', 14, .8], [1, 'axe', 4, 4], [1, 'ghost', 7, 2.4], [2, 'crow', 10, 1.1], [1, 'ox', 2, 8], [0, 'zdog', 10, .6], [2, 'siege', 3, 5]],
  [[1, 'boss', 1, 1], [0, 'ghost', 8, 2.2], [2, 'axe', 4, 4], [1, 'peasant', 16, 1.1], [0, 'crow', 10, 1.2], [2, 'boar', 6, 2], [0, 'siege', 3, 5], [2, 'peasant', 12, 1]]
];
let G;
function newGame() {
  seed = SEED0; HERO.eulji.dmg = 34; HERO.yisunsin.dmg = 19; HERO.uibyeong.dmg = 30; grid = new Uint8Array(COLS * ROWS); ROCKS.forEach(([c, r]) => grid[idx(c, r)] = 2);
  G = { t: 0, phase: 'day', night: 0, gold: 120, rope: 0, ropeCap: 0, shr: 100, shrMax: 100, en: [], tw: {}, sk: {}, ropes: [], whp: new Float32Array(COLS * ROWS), wallMax: 160, fx: [], pr: [], spawns: [], dec: [], barN: 0,
    st: { pieces: 0, towers: 0, ups: 0, fixes: 0, cards: 0, kills: 0, leak: 0, broken: 0, dance: 0, stakes: 0, ropes: 0, reties: 0, cut: 0, undo: 0, barMax: 0 },
    p: { x: 360, y: 1020, tx: 360, ty: 1020, ang: Math.PI / 2, cd: 0, dmg: 8, rate: .6, range: 190, at: null, job: null, jt: 0, moving: 0 }, dance: 0, pieces: [], cur: 0, rotN: 0, ghost: null, sel: null, shake: 0, twK: 1, undo: null, undoLeft: 1, freeSot: 0, zones: [], aim: null, flagCd: 0, pickHero: null,
    skl: { hwa: { cd: 0, max: 16, k: 1 }, byeok: { cd: 0, max: 13, k: 1 } },
    heroes: (TEAM.length ? TEAM : ['yisunsin', 'eulji']).map(mkHero), jin: null, dam0: null };
  if (NOSK) G.skl = {};
  G.pieces = ['I4', 'L'].concat(hasH('eulji') ? ['DAM'] : []); hint('조각을 누르고 땅을 누르면 놓을 자리가 보여요. 한 번 더 누르면 놓기', 7); G.tut = 1;
  [[4, 3], [5, 3], [6, 3]].forEach(([c, r]) => { grid[idx(c, r)] = 1; G.whp[idx(c, r)] = G.wallMax; });
  recalc(); updBar();
}
/* ---------- 영웅(장수) — 직접 자리에 배치 ---------- */
const HERO = {
  eulji: { n: '을지문덕', role: 'block', d: '길 위에 서서 좀비 3마리를 붙잡고 회전 베기', hp: 640, dmg: 48, rate: 1.0, rng: 80, hold: 4, ic: 'img/ui/hero_eulji.webp?v=4' },
  uibyeong: { n: '곽재우', role: 'block', d: '붉은 옷 의병장 — 길 위에서 셋을 붙잡고 벤다', hp: 560, dmg: 40, rate: .9, rng: 80, hold: 3, ic: 'img/ui/hero_uibyeong.webp?v=4' },
  yisunsin: { n: '이순신', role: 'range', d: '성벽 위에서 화살 부채꼴 · 옆 망루 +30%', hp: 300, dmg: 26, rate: .8, rng: 260, ic: 'img/ui/hero_yisunsin.webp?v=4' }
};
function mkHero(id) { const D = HERO[id]; return { id, role: D.role, cell: null, x: 0, y: 0, hp: D.hp, max: D.hp, cd: 0, held: [], dead: 0, at: null, ang: Math.PI / 2 }; }
function heroOK(h, i) { const c = i % COLS, r = (i / COLS) | 0; if (G.heroes.some(o => o !== h && o.cell === i)) return false; if (h.role === 'block') return grid[i] !== 8 && passable(c, r) && r >= 1 && r < ROWS - 1 && FLOW && FLOW[i] >= 0; return grid[i] === 1 && !G.tw[i] && !G.sk[i]; }
function putHero(h, i, why) { if (!heroOK(h, i)) { hint(h.role === 'block' ? '을지문덕은 좀비가 걷는 길 위에' : '이순신은 성벽 위 빈 칸에', 2); return false; } h.cell = i; h.x = cx(i % COLS); h.y = cy((i / COLS) | 0) + (h.role === 'range' ? 0 : 10); h.held.forEach(e => e.held = null); h.held = []; burst(h.x, h.y - 30, '#ffe7a0', 10); snd('place'); log(why || '영웅 배치', h.id); return true; }
function log(k, v) { G.dec.push([Math.round(G.t * 10) / 10, k, v || '']); }
function hint(s, t) { $('hint').textContent = s; G && (G.hintT = t || 6); }
let LOWQ = 0, FT = 16, slowT = 0, fastT = 0; function burst(x, y, col, n) { n = LOWQ ? Math.ceil(n / 3) : n; for (let i = 0; i < n; i++) G.fx.push({ k: 'p', x, y, vx: rr(-90, 90), vy: rr(-140, -20), t: 0, life: rr(.35, .7), col }); }
const stakesOn = () => G.night >= 3;
/* ---------- 되돌리기 (하루 1회) ---------- */
function snap() { G.undo = JSON.stringify({ grid: Array.from(grid), whp: Array.from(G.whp), tw: G.tw, sk: G.sk, ropes: G.ropes, gold: G.gold, rope: G.rope, pieces: G.pieces, freeSot: G.freeSot }); }
function doUndo() { if (!G.undo || G.undoLeft <= 0 || G.phase !== 'day') return; const o = JSON.parse(G.undo); grid = Uint8Array.from(o.grid); G.whp = Float32Array.from(o.whp); G.tw = o.tw; G.sk = o.sk; G.ropes = o.ropes; G.gold = o.gold; G.rope = o.rope; G.pieces = o.pieces; G.freeSot = o.freeSot; G.undo = null; G.undoLeft--; G.st.undo++; G.cur = 0; G.rotN = 0; G.ghost = null; recalc(); log('되돌리기'); snd('card'); updBar(); }

/* ---------- 말뚝·금줄 ---------- */
function buildStake(i, k, free) { if (G.tw[i] || G.sk[i] || grid[i] === 3 || G.heroes.some(h => h.cell === i)) return false; if (grid[i] !== 1 && grid[i] !== 2) return false; const c = free ? 0 : STK[k].cost; if (G.gold < c) { hint('엽전이 모자랍니다', 2); return false; } snap(); G.gold -= c; G.sk[i] = { k, cd: 0, rise: .3 }; G.st.stakes++; log('말뚝', k); snd('place'); const p = stakeXY(i); burst(p.x, p.y - 30, '#ffe7a0', 10);
  if (G.tut === 3) { G.tut = 4; hint('말뚝에서 다른 말뚝으로 손가락을 끌면 금줄 (새끼줄이 줄어요)', 7); } return true; }
function ropeLen(a, b) { const A = stakeXY(a), B = stakeXY(b); return Math.hypot(A.x - B.x, A.y - B.y); }
function addRope(a, b) { if (a === b || !G.sk[a] || !G.sk[b]) return false; if (G.ropes.some(r => (r.a === a && r.b === b) || (r.a === b && r.b === a))) return false; const L = ropeLen(a, b); if (L > ROPE_MAX) { hint('줄이 너무 깁니다', 2); return false; } if (L > G.rope) { hint('새끼줄이 모자랍니다', 2); return false; }
  snap(); G.rope -= L; const high = G.sk[a].k === 'sot' || G.sk[b].k === 'sot'; G.ropes.push({ a, b, L, hp: 200, max: 200, broken: false, high, glow: 0 }); G.st.ropes++; log('금줄', a + '-' + b); snd('tie');
  const A = stakeXY(a), B = stakeXY(b); for (let k = 0; k <= 6; k++) burst(A.x + (B.x - A.x) * k / 6, A.y + (B.y - A.y) * k / 6 - 40, '#fff3c0', 2); calcBarrier(); G.st.barMax = Math.max(G.st.barMax, G.barN);
  if (G.barN && !G.barHint) { G.barHint = 1; hint('결계! 성벽과 금줄로 둘러싼 칸 안의 좀비는 약해지고, 둘레 탑은 세진다', 6); } else if (G.tut === 4) { G.tut = 5; hint('원귀는 성벽을 뚫고 오지만 금줄은 못 넘어요', 5); } return true; }
function breakRope(r, why) { if (r.broken) return; r.broken = true; r.hp = 0; G.st.cut++; snd('snap'); const A = stakeXY(r.a), B = stakeXY(r.b); burst((A.x + B.x) / 2, (A.y + B.y) / 2 - 40, '#d9b57a', 14); calcBarrier(); if (!G.cutHint) { G.cutHint = 1; hint('금줄이 끊겼다! 끊긴 줄을 누르면 처용이 달려가 다시 묶어요', 5); } }
function removeStake(i) { delete G.sk[i]; G.ropes = G.ropes.filter(r => r.a !== i && r.b !== i); }

/* ---------- 밤 ---------- */
function startNight() { if (G.phase !== 'day') return; if (G.pieces.length && !BOT && !window.__sgBot) { hint('남은 조각을 먼저 놓으세요', 2); return; } G.pieces = []; G.phase = 'night'; G.undo = null; log('밤 맞이', G.night + 1);
  G.spawns = NIGHTS[G.night].map(([ei, k, n, gap]) => ({ ei, k, n: k === 'boss' ? 1 : Math.round(n * (G.night ? 1.5 : 1.2)), gap: gap * 1.3, t: k === 'boss' ? 5 : rr(0, 1.5) })); snd(G.night === 5 ? 'boss' : 'place'); if (G.night === 5) hint('역신이 온다! 성벽을 부수고 금줄을 끊는다', 5); else hint('', .1); closeCtx(); updBar(); }
function spawn(k, ei) { const d = EN[k], hpK = d.boss ? 1.5 : (1.15 + G.night * .3) * HPM, [c, r] = ENTR[ei]; const e = { k, c, r, x: cx(c) + rr(-8, 8), y: GY - 30, hp: d.hp * hpK, max: d.hp * hpK, sp: d.sp * rr(.92, 1.08), t: R() * 9, at: null, slow: 0, hitT: 0, dead: 0, ang: Math.PI / 2, tgt: null, smash: null, blk: null, zapped: [] };
  if (d.ghost || d.fly) e.x0 = e.x; if (d.boss) { e.smT = 4; e.cutT = 6; snd('boss'); } G.en.push(e); }
let SRC = 'etc'; function hurt(e, v, col) { if (e.dead) return; G.st.dm = G.st.dm || {}; G.st.dm[SRC] = (G.st.dm[SRC] || 0) + Math.min(v, Math.max(0, e.hp)); e.hp -= v; e.hitT = .1; if (e.hp <= 0) { const d = EN[e.k]; e.dead = 1; G.st.kills++; G.gold += d.g; G.dance = Math.min(1, G.dance + .025); burst(e.x, e.y - 20, col || '#e8e0c8', 8); if (d.g) G.fx.push({ k: 'coin', x: e.x, y: e.y - 30, t: 0 }); if (d.boss) G.over = 'win'; } }
function breakWall(i) { if (grid[i] !== 1) return; grid[i] = 3; G.whp[i] = 0; G.st.broken++; const c = i % COLS, r = (i / COLS) | 0; delete G.tw[i]; if (G.sk[i]) { G.sk[i].down = 1; G.ropes.forEach(rp => { if (rp.a === i || rp.b === i) breakRope(rp); }); }
  burst(cx(c), cy(r), '#a08a60', 16); G.fx.push({ k: 'dust', x: cx(c), y: cy(r), t: 0 }); snd('crash'); G.shake = .2; recalc(); if (!G.bh) { G.bh = 1; hint('성벽이 무너졌다! 무너진 터를 누르면 처용이 다시 쌓아요 (엽전 10)', 5); } }
function nextCell(e) { let best = null, bd = FLOW[idx(e.c, e.r)]; if (bd < 0) bd = 9999;
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const nc = e.c + dx, nr = e.r + dy; if (!passable(nc, nr)) continue; const v = FLOW[idx(nc, nr)]; if (v >= 0 && v < bd) { bd = v; best = [nc, nr]; } } return best; }
function sendP(job, x, y) { G.p.job = job; G.p.jt = 0; G.p.tx = x; G.p.ty = y; }
function update(dt) {
  if (G.over) { if (!G.shown) { G.shown = 1; if (G.over === 'win') snd('win'); log('끝', G.over); showEnd(); } return; }
  G.t += dt; if (G.hintT > 0) { G.hintT -= dt; if (G.hintT <= 0) $('hint').textContent = ''; }
  const p = G.p, dx = p.tx - p.x, dy = p.ty - p.y, dd = Math.hypot(dx, dy); p.moving = dd > 4; if (p.moving) { const s = Math.min(dd, 250 * dt); p.x += dx / dd * s; p.y += dy / dd * s; p.ang = Math.atan2(dy, dx); }
  /* 처용 일: 성벽 다시 쌓기 / 금줄 다시 묶기 */
  if (p.job) { const j = p.job; if (Math.hypot(p.x - p.tx, p.y - p.ty) < 30) { p.jt += dt; if (p.jt > .8) { p.jt = 0; p.job = null;
        if (j.k === 'wall' && grid[j.i] === 3) { const c = j.i % COLS, r = (j.i / COLS) | 0; if (G.en.some(e => !e.dead && !EN[e.k].fly && !EN[e.k].ghost && e.c === c && e.r === r)) { p.job = j; p.jt = .5; } else { grid[j.i] = 1; G.whp[j.i] = G.wallMax * .8; FLOW = bfs(); if (!pathOK(FLOW)) { grid[j.i] = 3; recalc(); hint('여기를 막으면 길이 없어져요', 2); } else { if (G.sk[j.i]) G.sk[j.i].down = 0; recalc(); G.st.fixes++; log('다시 쌓기'); snd('fix'); burst(cx(c), cy(r), '#fff3c0', 10); } } }
        else if (j.k === 'rope' && j.r.broken && G.sk[j.r.a] && G.sk[j.r.b] && !G.sk[j.r.a].down && !G.sk[j.r.b].down) { j.r.broken = false; j.r.hp = j.r.max * .7; G.st.reties++; log('다시 묶기'); snd('tie'); calcBarrier(); const A = stakeXY(j.r.a), B = stakeXY(j.r.b); burst((A.x + B.x) / 2, (A.y + B.y) / 2 - 40, '#fff3c0', 12); } } } }
  if (G.phase === 'night') {
    for (const s of G.spawns) { if (s.n <= 0) continue; s.t -= dt; if (s.t <= 0) { spawn(s.k, s.ei); s.n--; s.t = s.gap; } }
    for (const e of G.en) {
      if (e.dead) continue; const d = EN[e.k]; e.t += dt; if (e.hitT > 0) e.hitT -= dt; e.slow -= dt;
      SRC = 'env'; const inBar = BAR && !d.fly && !d.ghost && e.r >= 0 && BAR[idx(e.c, e.r)];
      if (inBar) { hurt(e, 16 * dt, '#ffe27a'); e.slow = .2; }
      const sp = e.sp * (e.slow > 0 ? .55 : 1);
      if (d.fly || d.ghost) { /* 하늘·혼: 성벽을 넘어 곧장 사당으로 */
        if (e.blk) { const r = e.blk; if (r.broken) { e.blk = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.2) % 1; r.hp -= d.rd * dt; r.glow = .2; hurt(e, (r.high ? 22 : 12) * dt, '#ffe27a'); if (r.hp <= 0) breakRope(r); continue; } }
        const a = Math.atan2(SHR.y - 60 - e.y, SHR.x - e.x); const nx = e.x + Math.cos(a) * sp * dt, ny = e.y + Math.sin(a) * sp * dt;
        let hit = null; for (const r of G.ropes) { if (r.broken) continue; const A = stakeXY(r.a), B = stakeXY(r.b); if (!segX({ x: e.x, y: e.y }, { x: nx, y: ny }, A, B)) continue; if (d.ghost) { hit = r; break; } if (d.fly && r.high && !e.zapped.includes(r)) { e.zapped.push(r); hurt(e, 45, '#ffe27a'); G.fx.push({ k: 'zap', x: e.x, y: e.y - 40, t: 0 }); } }
        if (hit) { e.blk = hit; e.at = 0; snd('hit'); continue; }
        e.x = nx; e.y = ny; e.ang = a; e.c = Math.max(0, Math.min(COLS - 1, Math.floor(e.x / CS))); e.r = Math.floor((e.y - GY) / CS);
        if (Math.hypot(SHR.x - e.x, SHR.y - 60 - e.y) < 30) { G.shr -= d.sd; G.st.leak++; e.dead = 2; burst(SHR.x, SHR.y - 80, '#a060ff', 10); } continue; }
      if (e.atShr) { e.at = ((e.at || 0) + dt) % 1; G.shr -= 7 * dt; G.shake = Math.max(G.shake, .05); continue; }
      if (d.boss) { e.smT -= dt; if (e.smT <= 0) { e.smT = 7; for (let xx = -1; xx <= 1; xx++) { const c = e.c + xx, r = e.r + 1; if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue; if (grid[idx(c, r)] === 1) breakWall(idx(c, r)); } G.fx.push({ k: 'slash', x: e.x, y: e.y - 60, t: 0 }); }
        e.cutT -= dt; if (e.cutT <= 0) { e.cutT = 8; let best = null, bd = 1e9; for (const r of liveRopes()) { const A = stakeXY(r.a), B = stakeXY(r.b); const q = distSeg(e.x, e.y, A.x, A.y, B.x, B.y); if (q < bd) { bd = q; best = r; } } if (best && bd < 400) { breakRope(best); G.fx.push({ k: 'slash', x: e.x, y: e.y - 60, t: 0 }); } } }
      if (e.stun > 0 && !d.boss) { e.stun -= dt; e.at = null; continue; }
      if (e.dam != null) { if (grid[e.dam] !== 8) { e.dam = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.2) % 1; G.whp[e.dam] -= (d.boss ? 160 : e.k === 'ox' ? 40 : 9) * dt; if (G.whp[e.dam] <= 0) damBreak(); continue; } }
      if (e.smash != null) { if (grid[e.smash] !== 1) { e.smash = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.2) % 1; G.whp[e.smash] -= (d.boss ? 200 : e.k === 'ox' ? 60 : 32) * dt; if (G.whp[e.smash] <= 0) breakWall(e.smash); continue; } }
      if (e.held) { const h = e.held; if (h.dead > 0 || h.cell == null || !h.held.includes(e)) { e.held = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.2) % 1; e.ang = Math.atan2(h.y - e.y, h.x - e.x); continue; } }
      if (e.chop) { const r = e.chop; if (r.broken) { e.chop = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.4) % 1; r.hp -= d.rd * dt; r.glow = .2; if (r.hp <= 0) { breakRope(r); e.chop = null; } continue; } }
      if (!e.tgt) { if (e.y < GY + 10) { e.tgt = [e.c, e.r]; } else { const nx = nextCell(e); e.tgt = nx || [e.c, Math.min(ROWS - 1, e.r + 1)]; if (grid[idx(e.tgt[0], e.tgt[1])] === 8) { e.dam = idx(e.tgt[0], e.tgt[1]); e.tgt = null; continue; }
          if (d.siege && !d.boss && e.r >= 1) { const down = idx(e.c, e.r + 1); if (e.r + 1 < ROWS && grid[down] === 1 && FLOW[idx(e.c, e.r)] > 6) { e.smash = down; e.tgt = null; continue; } }
          { const hh = G.heroes.find(h => h.role === 'block' && h.cell === idx(e.tgt[0], e.tgt[1]) && h.dead <= 0 && h.held.length < HERO[h.id].hold); if (hh && !d.boss) { e.held = hh; hh.held.push(e); e.tgt = null; continue; } }
          const rp = edgeRope(idx(e.c, e.r), idx(e.tgt[0], e.tgt[1])); if (rp) { if (d.axe) { e.chop = rp; e.tgt = null; continue; } hurt(e, 18 + 4 * G.night, '#ff9a5a'); e.burn = 1.2; rp.glow = .2; } } }
      if (e.burn > 0) { e.burn -= dt; hurt(e, 8 * dt, '#ff8a3a'); }
      const tx = cx(e.tgt[0]), ty = cy(e.tgt[1]), ex = tx - e.x, ey = ty - e.y, ed = Math.hypot(ex, ey);
      if (ed < sp * dt + 1) { e.x = tx; e.y = ty; e.c = e.tgt[0]; e.r = e.tgt[1]; e.tgt = null; if (EXIT.some(([c, r]) => c === e.c && r === e.r)) { if (d.boss) { e.atShr = 1; e.y = SHR.y - 70; G.shake = .4; snd('boss'); hint('역신이 사당을 친다! 모든 힘을 모아라', 4); } else { G.shr -= d.sd; G.st.leak++; e.dead = 2; burst(SHR.x, SHR.y - 60, '#a060ff', 12); snd('crash'); G.shake = .25; } } }
      else { e.x += ex / ed * sp * dt; e.y += ey / ed * sp * dt; e.ang = Math.atan2(ey, ex); }
    }
    /* 탑: 결계 옆이면 세짐. 원귀에겐 반만 */
    for (const i in G.tw) { const T = G.tw[i], D = TW[T.k]; const c0 = i % COLS, r0 = (i / COLS) | 0, tx = cx(c0), ty = cy(r0); T.cd -= dt; if (T.cd > 0) continue; const rg = D.rng * (1 + .1 * (T.lv - 1));
      const bk = BAR && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const c = c0 + a, r = r0 + b; return c >= 0 && r >= 0 && c < COLS && r < ROWS && BAR[idx(c, r)]; }) ? 1.4 : 1; T.bar = bk > 1;
      let tg = null, bd = 1e9; for (const e of G.en) { if (e.dead || (EN[e.k].fly && !D.air) || (EN[e.k].ghost && !D.air)) continue; const dd2 = Math.hypot(e.x - tx, e.y - ty); if (dd2 > rg) continue; const prog = (EN[e.k].fly || EN[e.k].ghost) ? 1000 - e.y : (FLOW[idx(e.c, e.r)] || 0); if (prog < bd) { bd = prog; tg = e; } }
      const yk = T.k === 'arrow' && G.heroes.some(h => h.id === 'yisunsin' && h.cell != null && h.dead <= 0 && Math.abs((h.cell % COLS) - c0) <= 1 && Math.abs(((h.cell / COLS) | 0) - r0) <= 1) ? 1.3 : 1; T.yk = yk > 1;
      if (tg) { T.cd = D.rate; T.ang = Math.atan2(tg.y - ty, tg.x - tx); G.pr.push({ x: tx, y: ty - (T.k === 'arrow' ? 80 : 40), tg, sp: T.k === 'cannon' ? 420 : 700, dmg: D.dmg * G.twK * bk * yk * (1 + .6 * (T.lv - 1)) * (EN[tg.k].ghost ? .5 : 1), k: T.k, splash: D.splash, r: 0 }); } }
    /* 영웅 */
    G.flagCd = Math.max(0, G.flagCd - dt);
    for (const h of G.heroes) { if (h.cell == null) continue; const D = HERO[h.id]; if (h.role === 'range' && grid[h.cell] !== 1) continue; if (h.dead > 0) { h.dead -= dt; if (h.dead <= 0) { h.hp = h.max; burst(h.x, h.y - 30, '#fff3c0', 12); } continue; }
      h.held = h.held.filter(e => !e.dead && e.held === h);
      if (h.role === 'block') { for (const e of h.held) h.hp -= EN[e.k].sd * 2.2 * dt; if (!h.held.length) h.hp = Math.min(h.max, h.hp + 12 * dt); if (h.hp <= 0) { h.dead = 20; h.held.forEach(e => e.held = null); h.held = []; burst(h.x, h.y - 30, '#a08a60', 14); snd('crash'); if (!G.hdh) { G.hdh = 1; hint('을지문덕이 쓰러졌다 — 20초 뒤 그 자리에서 일어난다', 4); } continue; } }
      h.cd -= dt; if (h.at != null) { h.at += dt * 2; if (h.at >= 1) h.at = null; } if (h.cd > 0) continue;
      let tg = null, bd = D.rng; for (const e of G.en) { if (e.dead) continue; const q = Math.hypot(e.x - h.x, e.y - h.y); if (q < bd) { bd = q; tg = e; } } if (!tg) continue; h.cd = D.rate; h.at = 0; h.ang = Math.atan2(tg.y - h.y, tg.x - h.x);
      SRC = 'hero'; if (h.role === 'block') { for (const e of G.en) if (!e.dead && !EN[e.k].fly && Math.hypot(e.x - h.x, e.y - h.y) < 90) hurt(e, D.dmg * G.twK, '#9ff0ff'); G.fx.push({ k: 'ring2', x: h.x, y: h.y - 20, t: 0, life: .3 }); }
      else { const a0 = h.ang; for (let k = -1; k <= 1; k++) { const a = a0 + k * .25; let t2 = null, b2 = 1e9; for (const e of G.en) { if (e.dead) continue; const q = Math.hypot(e.x - h.x, e.y - h.y); if (q > D.rng) continue; const da = Math.abs(((Math.atan2(e.y - h.y, e.x - h.x) - a + 9.42) % 6.28) - 3.14); if (da < .35 && q < b2) { b2 = q; t2 = e; } } if (t2) G.pr.push({ x: h.x, y: h.y - 70, tg: t2, sp: 760, dmg: D.dmg * G.twK, k: 'arrow', r: 0, src: 'hero' }); } } }
    SRC = 'skill'; /* 처용 기술 불바다 */
    for (const z of G.zones) { z.t -= dt; for (const e of G.en) if (!e.dead && !EN[e.k].fly && Math.hypot(e.x - z.x, e.y - z.y) < z.r) hurt(e, z.dps * (EN[e.k].ghost ? .5 : 1) * dt, '#ff8a3a'); } G.zones = G.zones.filter(z => z.t > 0);
    for (const k in G.skl) G.skl[k].cd = Math.max(0, G.skl[k].cd - dt);
    SRC = 'jin'; jinTick(dt);
    SRC = 'stake'; /* 말뚝: 장승은 자기 줄에 막힌 혼·줄 둘레 몸 좀비, 솟대는 하늘·혼 */
    for (const i in G.sk) { const s = G.sk[i]; if (s.down) continue; s.cd -= dt; if (s.cd > 0) continue; const P = stakeXY(+i), mine = G.ropes.filter(r => !r.broken && (r.a == i || r.b == i)); let tg = null, bd = s.k === 'sot' ? 230 : 200;
      for (const e of G.en) { if (e.dead) continue; const d = EN[e.k]; let okT; if (s.k === 'sot') okT = d.fly || d.ghost; else okT = (e.blk && mine.includes(e.blk)) || (e.chop && mine.includes(e.chop)) || mine.some(r => { const A = stakeXY(r.a), B = stakeXY(r.b); return distSeg(e.x, e.y, A.x, A.y, B.x, B.y) < 50; }); if (!okT) continue; const q = Math.hypot(e.x - P.x, e.y - P.y); if (q < bd) { bd = q; tg = e; } }
      if (tg) { s.cd = .6; hurt(tg, (s.k === 'sot' ? 16 : 18) * G.twK, s.k === 'sot' ? '#d0b0ff' : '#ff9a7a'); G.fx.push({ k: 'beam', x: P.x, y: P.y - 62, x2: tg.x, y2: tg.y - 30, t: 0, col: s.k === 'sot' ? '200,160,255' : '255,90,60' }); } }
    p.cd -= dt; if (p.cd <= 0) { let tg = null, bd = p.range; for (const e of G.en) { if (e.dead) continue; const dd2 = Math.hypot(e.x - p.x, e.y - p.y); if (dd2 < bd) { bd = dd2; tg = e; } } if (tg) { p.cd = p.rate; G.pr.push({ x: p.x, y: p.y - 60, tg, sp: 620, dmg: p.dmg, k: 'fan', r: 0 }); p.at = 0; if (!p.moving) p.ang = Math.atan2(tg.y - p.y, tg.x - p.x); } }
    if (p.at != null) { p.at += dt * 2.2; if (p.at >= 1) p.at = null; }
    G.en = G.en.filter(e => !(e.dead && (e.dead === 2 || (e.dt = (e.dt || 0) + dt) > .5)));
    if (G.shr <= 0) { G.shr = 0; G.over = 'lose'; const b = G.en.find(e => EN[e.k].boss); log('보스', b ? Math.round(b.hp) + '/' + Math.round(b.max) : '-'); return; }
    if (!G.over && G.spawns.every(s => s.n <= 0) && !G.en.some(e => !e.dead)) endNight();
  }
  for (const q of G.pr) { SRC = q.src || (q.k === 'fan' ? 'cheo' : 'tower'); const t = q.tg, tx = t.x, ty = t.y - 25, a = Math.atan2(ty - q.y, tx - q.x), s = q.sp * dt; q.r = a; if (Math.hypot(tx - q.x, ty - q.y) < s + 8 || t.dead) { if (!t.dead || q.splash) { if (q.splash) { for (const e of G.en) if (!e.dead && !EN[e.k].fly && !EN[e.k].ghost && Math.hypot(e.x - tx, e.y - ty) < q.splash) hurt(e, q.dmg, '#ffb070'); G.fx.push({ k: 'boom', x: tx, y: ty, t: 0 }); snd('boom'); } else { hurt(t, q.dmg); G.fx.push({ k: 'hit', x: tx, y: ty, t: 0 }); } } q.done = 1; } else { q.x += Math.cos(a) * s; q.y += Math.sin(a) * s; } }
  G.pr = G.pr.filter(q => !q.done);
  for (const f of G.fx) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; } } G.fx = G.fx.filter(f => f.t < (f.life || .6));
  for (const r of G.ropes) if (r.glow > 0) r.glow -= dt; for (const i in G.sk) if (G.sk[i].rise > 0) G.sk[i].rise -= dt;
  if (G.shake > 0) G.shake -= dt;
  if (BOT || window.__sgBot) botTick(dt);
}
function endNight() { G.phase = 'card'; G.night++; const inc = 55 + G.night * 15; G.gold += inc; log('새벽', 'shr' + Math.round(G.shr) + ' +' + inc);
  for (let i = 0; i < grid.length; i++) if (grid[i] === 1) G.whp[i] = G.wallMax; else if (grid[i] === 8) G.whp[i] = DAMHP(); for (const r of G.ropes) if (!r.broken) r.hp = r.max;
  if (G.night >= NIGHTS.length) { G.over = 'win'; return; }
  if (G.night === 3) { G.rope += 520; G.ropeCap += 520; G.freeSot += 2; }
  else if (G.night > 3) { G.rope += 220; G.ropeCap += 220; }
  if (hasH('eulji')) G.damGive = 1;
  showCards(); }
function useDance() { if (G.dance < 1 || G.phase !== 'night') return; G.dance = 0; G.st.dance++; log('처용무'); snd('ring');
  for (let i = 0; i < grid.length; i++) if (grid[i] === 3) { grid[i] = 1; G.whp[i] = G.wallMax; if (G.sk[i]) G.sk[i].down = 0; } FLOW = bfs(); if (!pathOK(FLOW)) { for (let i = 0; i < grid.length && !pathOK(FLOW); i++) if (grid[i] === 1 && !G.tw[i] && !G.sk[i]) { grid[i] = 3; FLOW = bfs(); } }
  for (const r of G.ropes) if (G.sk[r.a] && G.sk[r.b]) { r.broken = false; r.hp = r.max; } recalc();
  for (const e of G.en) if (!e.dead && Math.hypot(e.x - G.p.x, e.y - G.p.y) < 340) { hurt(e, EN[e.k].boss ? 150 : 60, '#ffe27a'); e.slow = 2.5; } G.fx.push({ k: 'ring', x: G.p.x, y: G.p.y - 30, t: 0, life: .9 }); G.shake = .3; }

/* ---------- 카드 ---------- */
const BONUS = [
  { id: 'gold', n: '엽전 +60', f: () => G.gold += 60 }, { id: 'wall', n: '성벽 튼튼 +40%', f: () => { G.wallMax *= 1.4; } }, { id: 'tw', n: '탑·말뚝 위력 +25%', f: () => { G.twK *= 1.25; } },
  { id: 'rope', n: '새끼줄 +200', f: () => { G.rope += 200; G.ropeCap += 200; }, late: 1 }, { id: 'sot', n: '솟대 하나 공짜', f: () => { G.freeSot++; }, late: 1 }, { id: 'hwa', n: '화륜 강화 +40%', f: () => { if (G.skl.hwa) { G.skl.hwa.k *= 1.4; G.skl.hwa.max *= .9; } else G.gold += 40; } }, { id: 'byeok', n: '벼락 강화 +40%', f: () => { if (G.skl.byeok) { G.skl.byeok.k *= 1.4; G.skl.byeok.max *= .9; } else G.gold += 40; } },
  { id: 'hero', n: '장수 힘 +35%', f: () => { G.heroes.forEach(h => { h.max *= 1.35; h.hp = h.max; }); for (const k in HERO) HERO[k].dmg *= 1.35; } }
];
function showCards() {
  const keys = Object.keys(SHAPES), pool = BONUS.filter(b => !b.late || G.night >= 3); const offer = []; while (offer.length < 3) { const k = keys[(R() * keys.length) | 0]; if (!offer.some(o => o.s === k)) offer.push({ s: k, b: pool[(R() * pool.length) | 0] }); }
  G.offer = offer; const b = $('ovbox'); const extra = G.night === 3 ? '<br><b style="color:#F5B731">원귀가 온다! 새끼줄 520·솟대 2개를 받았다</b>' : G.night > 3 ? ' · 새끼줄 +220' : '';
  b.innerHTML = '<h2>' + G.night + '번째 밤을 넘겼다</h2><p>성벽 조각 하나를 고르세요 (덤 하나) · 엽전 +' + (55 + G.night * 15) + extra + '</p><div class="cards">' + offer.map((o, i) => '<div class="card" data-i="' + i + '">' + shapeSvg(o.s) + '<b>' + SHN[o.s] + '</b><small>+ ' + o.b.n + '</small></div>').join('') + '</div>';
  $('ov').classList.add('on'); b.querySelectorAll('.card').forEach(el => el.onclick = () => pickCard(+el.dataset.i));
}
function shapeSvg(k) { const c = SHAPES[k], w = Math.max(...c.map(p => p[0])) + 1, h = Math.max(...c.map(p => p[1])) + 1, s = 12, fc = k === 'DAM' ? '#4f86c6' : '#8a7a62'; return '<svg width="' + (w * s + 4) + '" height="' + (h * s + 4) + '" style="display:block;margin:0 auto">' + c.map(([x, y]) => '<rect x="' + (x * s + 2) + '" y="' + (y * s + 2) + '" width="' + (s - 1) + '" height="' + (s - 1) + '" rx="2" fill="' + fc + '" stroke="#3A2418" stroke-width="1.5"/>').join('') + '</svg>'; }
function pickCard(i) { const o = G.offer[i]; o.b.f(); G.pieces = [o.s, ['I2', 'I3'][(R() * 2) | 0]].concat(G.damGive ? ['DAM'] : []); G.damGive = 0; G.cur = 0; G.rotN = 0; G.st.cards++; G.undoLeft = 1; G.undo = null; log('조각', o.s + '+' + o.b.id); snd('card'); $('ov').classList.remove('on'); G.phase = 'day'; G.offer = null; updBar(); prevHint(); if (G.night === 3) { G.tut = 3; } }
function prevHint() { const nx = NIGHTS[G.night]; if (!nx) return; const names = ['왼쪽', '가운데', '오른쪽']; const s = {}; nx.forEach(([ei, k, n]) => { (s[names[ei]] = s[names[ei]] || []).push(EN[k].n + ' ' + n); }); let t = '다음 밤 — ' + Object.entries(s).map(([k, v]) => k + ': ' + v.join(', ')).join(' / '); if (G.night === 3) t = '원귀는 성벽을 뚫고 곧장 온다! 성벽을 누르고 솟대·장승을 세운 뒤 말뚝끼리 끌어 금줄을 쳐라'; hint(t, 9); }
function showEnd() { const w = G.over === 'win', st = G.st, sec = Math.round(G.t); const dn = G.dec.filter(d => d[1] !== '새벽' && d[1] !== '끝' && d[1] !== '보스').length;
  try { const k = 'kzproto_jb_v1', o = JSON.parse(localStorage.getItem(k) || '{}'); o.plays = (o.plays || 0) + 1; if (w) o.wins = (o.wins || 0) + 1; localStorage.setItem(k, JSON.stringify(o)); } catch (e) {}
  $('ovbox').innerHTML = '<h2>' + (w ? '역신을 물리쳤다!' : '사당이 무너졌다') + '</h2><p>' + G.night + '번째 밤 · ' + Math.floor(sec / 60) + '분 ' + (sec % 60) + '초<br>조각 ' + st.pieces + ' · 탑 ' + st.towers + ' · 말뚝 ' + st.stakes + ' · 금줄 ' + st.ropes + '<br>무너진 칸 ' + st.broken + '·다시 쌓기 ' + st.fixes + ' · 끊긴 줄 ' + st.cut + '·다시 묶기 ' + st.reties + ' · 가장 큰 결계 ' + st.barMax + '칸<br>축성술: ' + jinEnd() + '<br>내린 결정 ' + dn + '번 · 처치 ' + st.kills + ' · 사당에 닿음 ' + st.leak + '</p><button class="btn" id="again" style="width:100%">다시 하기</button>';
  $('ov').classList.add('on'); $('again').onclick = () => { $('ov').classList.remove('on'); newGame(); };
  window.SG_RESULT = { win: w, night: G.night, sec, st, dec: G.dec, shr: G.shr }; }

/* ---------- 입력 ---------- */
function wpos(ev) { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * VH - OY }; }
const cellAt = (x, y) => { const c = Math.floor(x / CS), r = Math.floor((y - GY) / CS); return c >= 0 && r >= 0 && c < COLS && r < ROWS ? [c, r] : null; };
function stakeNear(x, y, rad) { let b = null, bd = rad; for (const i in G.sk) { if (G.sk[i].down) continue; const P = stakeXY(+i); const d = Math.hypot(P.x - x, P.y - 30 - y); if (d < bd) { bd = d; b = +i; } } return b; }
function ropeNear(x, y) { let b = null, bd = 34; for (const r of G.ropes) { const A = stakeXY(r.a), B = stakeXY(r.b); const d = distSeg(x, y + 40, A.x, A.y, B.x, B.y); if (d < bd) { bd = d; b = r; } } return b; }
let pd = null;
cv.addEventListener('pointerdown', ev => { if (!G || G.over || G.phase === 'card') return; const p = wpos(ev); cv.setPointerCapture(ev.pointerId); const s = stakeNear(p.x, p.y, 55); pd = { x0: p.x, y0: p.y, x: p.x, y: p.y, s }; });
cv.addEventListener('pointermove', ev => { if (!pd) return; const p = wpos(ev); pd.x = p.x; pd.y = p.y; });
cv.addEventListener('pointerup', ev => { if (!pd) return; const p = wpos(ev), d = pd; pd = null; const moved = Math.hypot(p.x - d.x0, p.y - d.y0) > 22; tap(p, d, moved); });
function curCells() { return rot(SHAPES[G.pieces[G.cur]], G.rotN); }
let TEAM = TEAMQ.slice(0, 2);
const curVal = () => G.pieces[G.cur] === 'DAM' ? 8 : 1;
function tap(p, d, moved) {
  if (G.aim && !moved) { const k = G.aim; G.aim = null; castSkill(k, p.x, p.y); return; }
  if (G.pickHero && !moved) { const h = G.pickHero; G.pickHero = null; const cl = cellAt(p.x, p.y + 10); if (cl) { const i = idx(cl[0], cl[1]); if (G.phase === 'night') { if (G.flagCd <= 0 && putHero(h, i, '지휘 깃발')) { G.flagCd = 20; snd('tie'); } } else { snap(); putHero(h, i); if (G.tut === 2 && G.heroes.every(o => o.cell != null)) hint('다 됐으면 밤 맞이. 밤에는 영웅 얼굴로 한 명을 옮길 수 있어요(20초에 한 번)', 6); } } updBar(); return; }
  if (d.s != null && moved) { const t = stakeNear(p.x, p.y, 75); if (t != null && t !== d.s) addRope(d.s, t); else hint('다른 말뚝 위에서 손을 떼세요', 2); return; }
  if (moved) return;
  if (G.phase === 'day' && G.pieces.length) { const cells = curCells();
    if (G.ghost && G.ghost.ok && cells.some(([x, y]) => { const c = G.ghost.c + x, r = G.ghost.r + y; return Math.abs(cx(c) - p.x) < 50 && Math.abs(cy(r) - p.y) < 50; })) { confirmPlace(); return; }
    const sp = snapPlace(cells, p.x, p.y); if (sp) { G.ghost = { c: sp.c, r: sp.r, ok: true }; ctxBtns([['놓기', confirmPlace], ['돌리기', rotPiece]]); } else { G.ghost = null; hint('여기엔 놓을 수 없어요', 1.5); } return; }
  const r = ropeNear(p.x, p.y); if (r && r.broken) { sendRetie(r); return; }
  const cl = cellAt(p.x, p.y + 10); if (!cl) { movP(p); return; } const i = idx(cl[0], cl[1]);
  if (grid[i] === 8) { if (G.phase === 'night') burstDam(); else hint('살수 둑: 밤에 눌러 터뜨리면 둑 앞에 몰린 적을 쓸어 간다', 3); return; }
  if (grid[i] === 1 || (grid[i] === 2 && stakesOn())) { openWall(i); return; }
  if (grid[i] === 3) { sendFix(i); return; }
  if (r && G.phase === 'day') { openRope(r); return; }
  movP(p);
}
/* ---------- 처용 기술 (눌러서 쓰고, 땅을 눌러 자리 지정) ---------- */
const SKD = {
  hwa: { n: '화륜', el: '불', d: '누른 곳에 4초 불바다 (몸 좀비에 강함)', ic: 'img/skills/k_hwaryun.webp', c: '#E0482F' },
  byeok: { n: '벼락', el: '빛', d: '누른 곳 둘레 다섯에 벼락 (원귀에 2배)', ic: 'img/skills/thunder.webp', c: '#F5B731' }
};
function castSkill(k, x, y) { SRC = 'skill'; const s = G.skl[k]; if (!s || s.cd > 0 || G.phase !== 'night') return false; s.cd = s.max; G.st.skill = (G.st.skill || 0) + 1; log('기술', k);
  if (k === 'hwa') { G.zones.push({ x, y, r: 110, t: 4, dps: 60 * s.k }); for (let i = 0; i < 10; i++) G.fx.push({ k: 'flame', x: x + rr(-90, 90), y: y + rr(-45, 45), t: 0, life: 4 }); snd('boom'); }
  else { let n = 0; const L = G.en.filter(e => !e.dead && Math.hypot(e.x - x, e.y - y) < 160).sort((a, b) => b.hp - a.hp); for (const e of L) { if (n++ >= 5) break; hurt(e, 120 * s.k * (EN[e.k].ghost ? 2.2 : 1), '#ffe27a'); e.slow = 1.5; G.fx.push({ k: 'zap', x: e.x, y: e.y - 30, t: 0 }); } G.fx.push({ k: 'ring', x, y, t: 0, life: .5 }); snd('ring'); }
  G.shake = .15; return true; }
function sendFix(i) { if (G.gold < 10) { hint('엽전이 모자랍니다', 2); return; } G.gold -= 10; sendP({ k: 'wall', i }, cx(i % COLS), cy((i / COLS) | 0) + 20); log('처용 보냄', '쌓기'); closeCtx(); }
function sendRetie(r) { if (!G.sk[r.a] || !G.sk[r.b] || G.sk[r.a].down || G.sk[r.b].down) { hint('말뚝이 선 성벽부터 다시 쌓아야 해요', 2); return; } const A = stakeXY(r.a), B = stakeXY(r.b); sendP({ k: 'rope', r }, (A.x + B.x) / 2, (A.y + B.y) / 2 + 10); log('처용 보냄', '묶기'); closeCtx(); }
function confirmPlace() { if (!G.ghost || !G.ghost.ok) return; const k = G.pieces[G.cur]; snap(); if (place(curCells(), G.ghost.c, G.ghost.r, curVal())) { log('조각 놓기', k); G.pieces.splice(G.cur, 1); G.cur = 0; G.rotN = 0; G.ghost = null; closeCtx(); updBar(); if (G.tut === 1 && !G.pieces.length) { G.tut = 2; hint('성벽을 누르면 그 위에 망루·화포. 다 되면 밤 맞이', 6); } } else G.undo = null; }
function rotPiece() { G.rotN = (G.rotN + 1) % 4; if (G.ghost) { const cells = curCells(); const sp = snapPlace(cells, cx(G.ghost.c) + 30, cy(G.ghost.r) + 30); G.ghost = sp ? { c: sp.c, r: sp.r, ok: true } : null; } }
function movP(p) { G.p.tx = Math.max(30, Math.min(690, p.x)); G.p.ty = Math.max(150, Math.min(1200, p.y)); G.p.job = null; if (G.phase === 'night' && (G.t - (G.lastMv || -9)) > 2) { log('처용 이동'); G.lastMv = G.t; } closeCtx(); }
function closeCtx() { const c = $('ctx'); c.style.display = 'none'; c.innerHTML = ''; G && (G.sel = null); }
function ctxBtns(list) { const c = $('ctx'); c.innerHTML = ''; c.style.display = 'flex'; for (const [t, f, dis] of list) { const b = document.createElement('button'); b.className = 'btn sub' + (dis ? ' dis' : ''); b.textContent = t; b.onclick = e => { e.stopPropagation(); if (!dis) f(); }; c.appendChild(b); } }
function buildTw(i, k) { if (G.tw[i] || G.sk[i] || grid[i] !== 1 || G.heroes.some(h => h.cell === i) || G.gold < TW[k].cost) return false; snap(); G.gold -= TW[k].cost; G.tw[i] = { k, lv: 1, cd: 0, ang: Math.PI / 2 }; G.st.towers++; log('탑', k); snd('place'); burst(cx(i % COLS), cy((i / COLS) | 0) - 30, '#ffe7a0', 10); return true; }
function upTw(i) { const T = G.tw[i]; if (!T || T.lv >= 3) return false; const c = Math.round(TW[T.k].cost * (.7 + T.lv * .5)); if (G.gold < c) return false; snap(); G.gold -= c; T.lv++; G.st.ups++; log('강화', T.k + T.lv); snd('fix'); G.fx.push({ k: 'pillar', x: cx(i % COLS), y: cy((i / COLS) | 0), t: 0, life: .5 }); return true; }
function openWall(i) { if (G.phase !== 'day' && !(G.sk[i] || G.tw[i])) return; G.sel = i; const T = G.tw[i], S = G.sk[i];
  if (S) { ctxBtns([[STK[S.k].n + ': 끌어서 금줄', closeCtx], ['거두기', () => { snap(); removeStake(i); G.gold += 15; calcBarrier(); log('말뚝 거두기'); closeCtx(); }, G.phase !== 'day'], ['닫기', closeCtx]]); return; }
  if (T) { const c = Math.round(TW[T.k].cost * (.7 + T.lv * .5)); ctxBtns([[T.lv >= 3 ? TW[T.k].n + ' 최고' : '강화 ' + c, () => { upTw(i); closeCtx(); }, T.lv >= 3 || G.gold < c || G.phase !== 'day'], ['닫기', closeCtx]]); return; }
  const L = []; if (grid[i] === 1) for (const k in TW) L.push([TW[k].n + ' ' + TW[k].cost, () => { buildTw(i, k); closeCtx(); }, G.gold < TW[k].cost]);
  if (stakesOn()) { L.push(['장승 ' + STK.jang.cost, () => { buildStake(i, 'jang'); closeCtx(); }, G.gold < STK.jang.cost]); L.push([G.freeSot ? '솟대 공짜' : '솟대 ' + STK.sot.cost, () => { if (G.freeSot) { if (buildStake(i, 'sot', true)) G.freeSot--; } else buildStake(i, 'sot'); closeCtx(); }, !G.freeSot && G.gold < STK.sot.cost]); }
  L.push(['닫기', closeCtx]); ctxBtns(L); }
function openRope(r) { ctxBtns([['줄 거두기', () => { snap(); G.ropes = G.ropes.filter(x => x !== r); G.rope += r.L; calcBarrier(); log('줄 거두기'); closeCtx(); }], ['닫기', closeCtx]]); }
function heroBtns(t) { for (const h of G.heroes) { const b = document.createElement('div'); b.className = 'tal' + (G.pickHero === h ? ' sel' : ''); b.style.cssText += ';width:50px;height:50px;background:#2a1e14 url(' + AS + HERO[h.id].ic + ') center/cover;position:relative'; b.dataset.h = h.id; b.innerHTML = '<span class="hc" style="position:absolute;inset:0;border-radius:10px;font-size:12px;display:flex;align-items:flex-end;justify-content:center"></span>'; b.onclick = e => { e.stopPropagation(); if (G.phase === 'night' && G.flagCd > 0) { hint('지휘 깃발 준비 중', 1.5); return; } G.pickHero = G.pickHero === h ? null : h; G.aim = null; hint(G.pickHero ? HERO[h.id].n + ': ' + (h.role === 'block' ? '좀비가 걷는 길 위 칸' : '성벽 위 빈 칸') + '을 누르세요' : '', 3); updBar(); }; t.appendChild(b); } }
function skillBtns(t) { for (const k in G.skl) { const b = document.createElement('div'); b.className = 'tal' + (G.aim === k ? ' sel' : ''); b.style.cssText += ';width:54px;height:54px;background:' + SKD[k].c + ' url(' + AS + SKD[k].ic + ') center/cover;position:relative'; b.dataset.s = k; b.innerHTML = '<span class="sc" style="position:absolute;inset:0;border-radius:10px;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font-size:16px"></span>'; b.onclick = e => { e.stopPropagation(); if (G.skl[k].cd > 0) return; G.aim = G.aim === k ? null : k; G.pickHero = null; hint(G.aim ? SKD[k].n + '(' + SKD[k].el + '): ' + SKD[k].d + ' — 땅을 누르세요' : '', 3); updBar(); }; t.appendChild(b); } }
function updBar() { const t = $('tals'); t.innerHTML = ''; if (!G) return; if (G.phase === 'night') { heroBtns(t); skillBtns(t); return; } if (G.phase !== 'day') return; G.pieces.forEach((k, i) => { const b = document.createElement('div'); b.className = 'tal' + (i === G.cur ? ' sel' : ''); b.style.background = '#F4E9D2'; b.style.width = '54px'; b.style.height = '54px'; b.innerHTML = shapeSvg(k); b.onclick = () => { G.cur = i; G.rotN = 0; G.ghost = null; closeCtx(); updBar(); }; t.appendChild(b); });
  heroBtns(t);
  if (G.undoLeft > 0) { const u = document.createElement('button'); u.className = 'btn sub' + (G.undo ? '' : ' dis'); u.textContent = '되돌리기'; u.onclick = () => doUndo(); t.appendChild(u); G.__ub = u; } }
$('go').onclick = () => { if (!G) return; if (G.phase === 'day') startNight(); else if (G.phase === 'night') useDance(); };
$('start').onclick = () => { $('title').style.display = 'none'; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (TEAMQ.length) { TEAM = TEAMQ.slice(0, 2); newGame(); } else pickTeam(); };

/* ---------- 그리기 ---------- */
const PROPS = []; (function () { seed = 23; for (let i = 0; i < 26; i++) { const x = rr(10, 710), y = rr(1100, 1270); if (Math.hypot(x - SHR.x, y - SHR.y) < 170) continue; PROPS.push({ x, y, k: R() < .5 ? 'grass_a' : 'pine', h: 0 }); } PROPS.forEach(p => p.h = p.k === 'pine' ? 100 : 26); PROPS.push({ x: 120, y: 1235, k: 'house_a', h: 110 }, { x: 600, y: 1240, k: 'house_b', h: 110 }, { x: 250, y: 1150, k: 'lantern', h: 50 }, { x: 470, y: 1150, k: 'lantern', h: 50 }); seed = SEED0; })();
function mkGround() { const c = document.createElement('canvas'); c.width = W; c.height = VH; const g = c.getContext('2d'); const t = IM['img/ground/ui5_village.webp']; if (ok(t)) { for (let y = 0; y < VH; y += 256) for (let x = 0; x < W; x += 256) g.drawImage(t, x, y, 256, 256); } else { g.fillStyle = '#6a9a43'; g.fillRect(0, 0, W, VH); }
  g.translate(0, OY); g.fillStyle = 'rgba(217,181,122,.45)'; g.fillRect(0, GY, W, ROWS * CS); g.strokeStyle = 'rgba(90,60,30,.12)'; g.lineWidth = 1; for (let c = 0; c <= COLS; c++) { g.beginPath(); g.moveTo(c * CS, GY); g.lineTo(c * CS, GY + ROWS * CS); g.stroke(); } for (let r = 0; r <= ROWS; r++) { g.beginPath(); g.moveTo(0, GY + r * CS); g.lineTo(W, GY + r * CS); g.stroke(); }
  g.fillStyle = '#d9b57a'; g.beginPath(); g.ellipse(SHR.x, SHR.y + 10, 150, 80, 0, 0, 7); g.fill(); GROUND = c; }
function drawWall(i, broken) { const c = i % COLS, r = (i / COLS) | 0, x = c * CS, y = GY + r * CS;
  if (broken) { ctx.fillStyle = 'rgba(80,60,40,.35)'; ctx.fillRect(x + 4, y + 20, CS - 8, CS - 20); ctx.fillStyle = '#8a7a62'; for (let k = 0; k < 5; k++) { const a = (i * 7 + k * 13) % 40; ctx.beginPath(); ctx.arc(x + 10 + a, y + 30 + (k * 9) % 22, 6, 0, 7); ctx.fill(); } const pul = .5 + .5 * Math.sin(G.t * 7); ctx.strokeStyle = 'rgba(255,240,180,' + (.4 + .5 * pul) + ')'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.strokeRect(x + 3, y + 3, CS - 6, CS - 6); ctx.setLineDash([]); return; }
  const up = (r > 0 && grid[idx(c, r - 1)] === 1);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + 2, y + CS - 6, CS - 2, 8);
  ctx.fillStyle = '#7d6c55'; ctx.fillRect(x, y + (up ? 0 : 14), CS, CS - (up ? 0 : 14)); ctx.fillStyle = '#a8977a'; ctx.fillRect(x, y + (up ? 0 : 14) - 14, CS, 16);
  ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + (up ? 0 : 14) - 14, CS - 2, CS - (up ? 0 : 14) + 12);
  ctx.strokeStyle = 'rgba(58,36,24,.45)'; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { const yy = y + 24 + k * 13; ctx.beginPath(); ctx.moveTo(x + 2, yy); ctx.lineTo(x + CS - 2, yy); ctx.stroke(); const off = k % 2 ? 15 : 30; ctx.beginPath(); ctx.moveTo(x + off, yy); ctx.lineTo(x + off, yy + 13); ctx.stroke(); }
  if (!up) { ctx.fillStyle = '#b9a888'; for (let k = 0; k < 3; k++) { ctx.fillRect(x + 4 + k * 19, y - 2, 14, 10); ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 4 + k * 19, y - 2, 14, 10); } }
  if (G.whp[i] < G.wallMax * .7 && G.phase === 'night') { ctx.fillStyle = '#3A2418'; ctx.fillRect(x + 8, y - 10, CS - 16, 6); ctx.fillStyle = G.whp[i] < G.wallMax * .35 ? '#E0482F' : '#F5B731'; ctx.fillRect(x + 9, y - 9, (CS - 18) * Math.max(0, G.whp[i] / G.wallMax), 4); } }
function drawStake(i) { const s = G.sk[i], P = stakeXY(i); if (s.down) return; const rise = s.rise > 0 ? s.rise / .3 : 0; ctx.save(); ctx.translate(P.x, P.y + 4); ctx.scale(1 + rise * .3, 1 - rise * .3);
  if (s.k === 'sot') { ctx.fillStyle = '#7a5530'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.fillRect(-4, -80, 8, 80); ctx.strokeRect(-4, -80, 8, 80); drawPic('sprites/guard_phoenix.png', 0, -72, 44, .9); } else drawPic(STK.jang.src, 0, 0, STK.jang.h);
  ctx.restore(); }
function drawRope(r) { const A = stakeXY(r.a), B = stakeXY(r.b), hg = r.high ? 76 : 46; const ax = A.x, ay = A.y - hg, bx = B.x, by = B.y - hg;
  if (r.broken) { ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 4; for (const [x, y, s] of [[ax, ay, 1], [bx, by, -1]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (bx - ax) * .12 * s, y + 20, x + (bx - ax) * .18 * s, y + 38); ctx.stroke(); }
    const pul = .5 + .5 * Math.sin(G.t * 8); ctx.strokeStyle = 'rgba(255,240,180,' + (.35 + .5 * pul) + ')'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = 'rgba(255,240,180,' + (.5 + .4 * pul) + ')'; ctx.beginPath(); ctx.arc((ax + bx) / 2, (ay + by) / 2 + 30, 13 + pul * 4, 0, 7); ctx.fill(); return; }
  const L = Math.hypot(bx - ax, by - ay), sag = Math.min(22, L * .08), mx = (ax + bx) / 2, my = (ay + by) / 2 + sag, sh = r.glow > 0 ? Math.sin(G.t * 60) * 3 : 0;
  const q = t => ({ x: (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * bx, y: (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * (my + sh) + t * t * by });
  ctx.lineCap = 'round'; if (r.high) { ctx.strokeStyle = 'rgba(200,160,255,.35)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); }
  ctx.strokeStyle = '#6b4a22'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my + sh, bx, by); ctx.stroke(); ctx.strokeStyle = '#d8b56a'; ctx.lineWidth = 4.5; ctx.stroke(); ctx.strokeStyle = '#f2dc9a'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.stroke(); ctx.setLineDash([]);
  const n = Math.max(2, Math.floor(L / 30)); for (let i = 1; i < n; i++) { const p = q(i / n), k = i % 3, sw = Math.sin(G.t * 3 + i) * 2;
    if (k === 0) { ctx.fillStyle = '#2a211c'; ctx.beginPath(); ctx.ellipse(p.x + sw, p.y + 8, 4, 6, 0, 0, 7); ctx.fill(); } else if (k === 1) { ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p.x - 4, p.y); ctx.lineTo(p.x + 4 + sw, p.y + 6); ctx.lineTo(p.x - 3 + sw, p.y + 11); ctx.lineTo(p.x + 3 + sw, p.y + 17); ctx.lineTo(p.x - 4 + sw, p.y + 17); ctx.closePath(); ctx.fill(); ctx.stroke(); } else { ctx.fillStyle = '#d8301c'; ctx.beginPath(); ctx.ellipse(p.x + sw, p.y + 9, 3, 8, .2, 0, 7); ctx.fill(); } }
  if (r.hp < r.max * .7) { const w = 40, x = mx - w / 2, y = my - 16; ctx.fillStyle = '#3A2418'; ctx.fillRect(x - 1, y - 1, w + 2, 7); ctx.fillStyle = r.hp < r.max * .35 ? '#E0482F' : '#F5B731'; ctx.fillRect(x, y, w * Math.max(0, r.hp / r.max), 5); } }
let FONT0 = ''; function txt(s, x, y, col, sz) { const f = '900 ' + (sz || 16) + 'px sans-serif'; if (FONT0 !== f || ctx.font !== f) { ctx.font = f; FONT0 = f; } ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#3A2418'; ctx.strokeText(s, x, y); ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y); }
function render() {
  ctx.setTransform(SC * DPR, 0, 0, SC * DPR, 0, 0); if (!GROUND && ok(IM['img/ground/ui5_village.webp'])) mkGround(); if (GROUND) ctx.drawImage(GROUND, 0, 0); else { ctx.fillStyle = '#6a9a43'; ctx.fillRect(0, 0, W, VH); }
  ctx.translate(0, OY); const sh = G && G.shake > 0 ? G.shake * 14 : 0; if (sh) ctx.translate(rr(-sh, sh), rr(-sh, sh)); if (!G) return;
  drawJinUnder();
  /* 결계 칸 */
  if (BAR) { const a = .22 + .08 * Math.sin(G.t * 4); for (let i = 0; i < BAR.length; i++) if (BAR[i]) { const c = i % COLS, r = (i / COLS) | 0; ctx.fillStyle = 'rgba(255,226,122,' + a + ')'; ctx.fillRect(c * CS + 1, GY + r * CS + 1, CS - 2, CS - 2); } }
  if (FLOW) { for (const [c0, r0] of ENTR) { let c = c0, r = r0, n = 0; ctx.strokeStyle = G.phase === 'day' ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.22)'; ctx.lineWidth = 4; ctx.setLineDash([10, 10]); ctx.lineDashOffset = -G.t * 30; ctx.beginPath(); ctx.moveTo(cx(c), GY - 40); ctx.lineTo(cx(c), cy(r)); while (n++ < 200) { const nx = nextCell({ c, r }); if (!nx) break; c = nx[0]; r = nx[1]; ctx.lineTo(cx(c), cy(r)); } ctx.stroke(); ctx.setLineDash([]); } }
  /* 원귀 오는 길(낮): 성벽을 무시하고 곧장 */
  if (G.phase === 'day' && (NIGHTS[G.night] || []).some(s => EN[s[1]].ghost || EN[s[1]].fly)) { for (const [ei, k] of NIGHTS[G.night]) { if (!EN[k].ghost && !EN[k].fly) continue; const x0 = cx(ENTR[ei][0]); ctx.strokeStyle = EN[k].ghost ? 'rgba(110,220,255,.8)' : 'rgba(180,120,255,.8)'; ctx.lineWidth = 5; ctx.setLineDash([4, 12]); ctx.lineDashOffset = -G.t * 40; ctx.beginPath(); ctx.moveTo(x0, GY - 20); ctx.lineTo(SHR.x, SHR.y - 60); ctx.stroke(); ctx.setLineDash([]); } }
  ENTR.forEach(([c], ei) => { drawPic('sprites/gate.png', cx(c), GY + 6, 80); if (G.phase === 'day') { const items = (NIGHTS[G.night] || []).filter(s => s[0] === ei); let x = cx(c) - (items.length - 1) * 22; for (const [, k, n] of items) { ctx.fillStyle = 'rgba(27,34,56,.88)'; ctx.strokeStyle = EN[k].boss ? '#E0482F' : EN[k].ghost ? '#6ee0ff' : '#F5B731'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, 40, 20, 0, 7); ctx.fill(); ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.arc(x, 40, 18, 0, 7); ctx.clip(); drawChar(k, x, 40 + (k === 'boss' ? 34 : 18), { t: 0, h: k === 'boss' ? 64 : 36, tint: k === 'ghost' ? 'rgba(110,220,255,.45)' : null }); ctx.restore(); txt('' + n, x + 13, 62, '#fff', 14); x += 44; } } });
  const L = [];
  for (let i = 0; i < grid.length; i++) { const v = grid[i], r = (i / COLS) | 0; if (v === 1) L.push([cy(r) + 25, () => drawWall(i)]); else if (v === 3) L.push([cy(r) - 30, () => drawWall(i, 1)]); else if (v === 2) L.push([cy(r) + 20, () => drawPic('sprites/props/rock_b.png', cx(i % COLS), cy(r) + 22, 46)]); else if (v === 8) L.push([cy(r) + 20, () => drawDam(i)]); }
  for (const n of (G.jin ? G.jin.niche : [])) L.push([cy((n / COLS) | 0) + 10, () => drawNiche(n)]);
  for (const i in G.tw) { const T = G.tw[i], D = TW[T.k], x = cx(i % COLS), y = cy((i / COLS) | 0); L.push([y + 26, () => { const s = 1 + .12 * (T.lv - 1); if (T.bar) { ctx.fillStyle = 'rgba(255,226,122,.35)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 30, 12, 0, 0, 7); ctx.fill(); } drawPic(D.src, x, y + 6, D.h * s); if (T.k === 'cannon') { const b = IM['sprites/tower_cannon_barrel.png']; if (ok(b)) { ctx.save(); ctx.translate(x, y - 28 * s); ctx.rotate(T.ang); const bw = 44 * s, bh = bw * b.naturalHeight / b.naturalWidth; ctx.drawImage(b, -bw * .3, -bh / 2, bw, bh); ctx.restore(); } } for (let k = 0; k < T.lv; k++) txt('★', x - (T.lv - 1) * 7 + k * 14, y + 26, '#F5B731', 13); if (G.sel == i) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, D.rng, D.rng * .5, 0, 0, 7); ctx.stroke(); } }]); }
  for (const i in G.sk) L.push([cy((+i / COLS) | 0) + 27, () => drawStake(+i)]);
  for (const pr of PROPS) L.push([pr.y, () => drawPic('sprites/props/' + pr.k + '.png', pr.x, pr.y, pr.h)]);
  L.push([SHR.y, () => drawPic('sprites/shrine.png', SHR.x, SHR.y, 180)]);
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); for (const e of G.en) { const d = EN[e.k], yy = e.y + (d.fly ? 40 : 0); ctx.moveTo(e.x + d.r * 1.2, yy); ctx.ellipse(e.x, yy, d.r * 1.2, d.r * .5, 0, 0, 7); } ctx.fill();
  for (const e of G.en) L.push([e.y + (EN[e.k].fly ? 200 : 0), () => drawEnemy(e)]);
  L.push([G.p.y, () => drawP()]);
  for (const h of G.heroes) if (h.cell != null) L.push([h.y + (h.role === 'range' ? 28 : 0), () => drawHero(h)]);
  for (const z of G.zones) L.push([z.y - 60, () => { const i = IM['img/fx/vfx_fire.webp']; ctx.fillStyle = 'rgba(255,110,40,' + (.18 + .08 * Math.sin(G.t * 12)) + ')'; ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r, z.r * .55, 0, 0, 7); ctx.fill(); if (ok(i)) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + G.t; ctx.drawImage(i, z.x + Math.cos(a) * z.r * .6 - 18, z.y + Math.sin(a) * z.r * .33 - 44, 36, 48); } }]);
  L.sort((a, b) => a[0] - b[0]); for (const [, f] of L) f();
  for (const r of G.ropes) drawRope(r);
  if (G.pickHero) { const h = G.pickHero; for (let i = 0; i < grid.length; i++) if (heroOK(h, i)) { ctx.strokeStyle = 'rgba(124,255,154,.7)'; ctx.lineWidth = 2; ctx.strokeRect((i % COLS) * CS + 6, GY + ((i / COLS) | 0) * CS + 6, CS - 12, CS - 12); } }
  if (G.aim) { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.strokeRect(4, GY, W - 8, ROWS * CS); ctx.setLineDash([]); }
  if (G.phase === 'day' && G.pieces.length && G.ghost) { const cells = curCells(); for (const [x, y] of cells) { const c = G.ghost.c + x, r = G.ghost.r + y; ctx.fillStyle = 'rgba(124,255,154,.45)'; ctx.fillRect(c * CS + 2, GY + r * CS + 2, CS - 4, CS - 4); ctx.strokeStyle = '#7CFF9A'; ctx.lineWidth = 3; ctx.strokeRect(c * CS + 2, GY + r * CS + 2, CS - 4, CS - 4); }
    const L2 = canPlace(cells, G.ghost.c, G.ghost.r, curVal()), L0 = pathLenSum(FLOW); { const jg = jinGain(cells, G.ghost.c, G.ghost.r, curVal()); if (jg) txt(jg, cx(G.ghost.c) + 30, GY + G.ghost.r * CS - 36, '#ffe27a', 18); } if (L2 !== false && curVal() === 1) txt('길 ' + (L2 - L0 >= 0 ? '+' : '') + (L2 - L0) + '칸', cx(G.ghost.c) + 30, GY + G.ghost.r * CS - 12, L2 > L0 ? '#7CFF9A' : '#fff', 20); }
  if (pd && pd.s != null) { const P = stakeXY(pd.s); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.arc(P.x, P.y, ROPE_MAX, 0, 7); ctx.fill(); const t = stakeNear(pd.x, pd.y, 75); const okk = t != null && t !== pd.s && ropeLen(pd.s, t) <= Math.min(ROPE_MAX, G.rope); const T2 = okk ? stakeXY(t) : null; ctx.strokeStyle = okk ? '#7CFF9A' : '#fff3c0'; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(P.x, P.y - 46); ctx.lineTo(okk ? T2.x : pd.x, okk ? T2.y - 46 : pd.y); ctx.stroke(); ctx.setLineDash([]); if (okk) txt('새끼줄 ' + Math.round(ropeLen(pd.s, t)), (P.x + T2.x) / 2, (P.y + T2.y) / 2 - 60, '#fff', 18); }
  for (const q of G.pr) { const i = IM[q.k === 'fan' ? 'img/fx/proj_fan.webp' : 'img/fx/proj_arrow.webp']; if (q.k === 'cannon') { ctx.fillStyle = '#2a211c'; ctx.beginPath(); ctx.arc(q.x, q.y, 8, 0, 7); ctx.fill(); } else if (ok(i)) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r + (q.k === 'fan' ? G.t * 14 : 0)); ctx.drawImage(i, -16, -16, 32, 32); ctx.restore(); } }
  for (const f of G.fx) {
    if (f.k === 'p') { ctx.globalAlpha = 1 - f.t / f.life; ctx.fillStyle = f.col; ctx.fillRect(f.x - 3, f.y - 3, 6, 6); ctx.globalAlpha = 1; }
    else if (f.k === 'hit' || f.k === 'dust') { f.life = f.k === 'dust' ? .6 : .3; const i = IM['img/fx/vfx_dust.webp'], s = f.k === 'dust' ? 90 : 36; ctx.globalAlpha = 1 - f.t / f.life; if (ok(i)) ctx.drawImage(i, f.x - s / 2, f.y - s / 2, s, s); ctx.globalAlpha = 1; }
    else if (f.k === 'boom') { f.life = .4; const i = IM['img/fx/vfx_explode.webp']; ctx.globalAlpha = 1 - f.t / .4; if (ok(i)) ctx.drawImage(i, f.x - 50, f.y - 60, 100, 100); ctx.globalAlpha = 1; }
    else if (f.k === 'zap') { f.life = .35; const i = IM['img/fx/vfx_zap.webp']; ctx.globalAlpha = 1 - f.t / .35; if (ok(i)) ctx.drawImage(i, f.x - 30, f.y - 50, 60, 80); ctx.globalAlpha = 1; }
    else if (f.k === 'slash') { f.life = .6; const i = IM['img/fx/vfx_soul.webp']; ctx.globalAlpha = 1 - f.t / .6; if (ok(i)) ctx.drawImage(i, f.x - 90, f.y - 90, 180, 180); ctx.globalAlpha = 1; }
    else if (f.k === 'ring2') { const k = f.t / .3; ctx.strokeStyle = 'rgba(160,230,255,' + (1 - k) + ')'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(f.x, f.y + 20, 90 * k, 40 * k, 0, 0, 7); ctx.stroke(); }
    else if (f.k === 'flame') { const i = IM['img/fx/vfx_fire.webp']; if (ok(i)) { ctx.globalAlpha = Math.min(1, (4 - f.t)); ctx.drawImage(i, f.x - 16, f.y - 44 - Math.sin(G.t * 9 + f.x) * 4, 32, 44); ctx.globalAlpha = 1; } }
    else if (f.k === 'wave') { const k = f.t / .9; ctx.globalAlpha = 1 - k; ctx.fillStyle = '#7fbfff'; ctx.beginPath(); ctx.ellipse(f.x, f.y + k * 70, 34 + k * 40, 16 + k * 10, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#e8f6ff'; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 1; }
    else if (f.k === 'beam') { f.life = .18; ctx.strokeStyle = 'rgba(' + f.col + ',' + (1 - f.t / .18) + ')'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2); ctx.stroke(); }
    else if (f.k === 'pillar') { ctx.fillStyle = 'rgba(255,230,140,' + (1 - f.t / .5) * .6 + ')'; ctx.fillRect(f.x - 14, f.y - 160, 28, 160); }
    else if (f.k === 'ring') { const k = f.t / .9; ctx.strokeStyle = 'rgba(255,226,122,' + (1 - k) + ')'; ctx.lineWidth = 14 * (1 - k) + 2; ctx.beginPath(); ctx.ellipse(f.x, f.y, 340 * k, 170 * k, 0, 0, 7); ctx.stroke(); }
    else if (f.k === 'coin') { ctx.globalAlpha = 1 - f.t / .6; ctx.fillStyle = '#F5B731'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y - f.t * 50, 7, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; } }
  if (G.phase === 'night') { ctx.fillStyle = 'rgba(20,20,60,.16)'; ctx.fillRect(0, -OY, W, VH); }
  const sw = 150; ctx.fillStyle = '#3A2418'; ctx.fillRect(SHR.x - sw / 2 - 2, SHR.y - 204, sw + 4, 14); ctx.fillStyle = G.shr < 35 ? '#E0482F' : '#3FB89A'; ctx.fillRect(SHR.x - sw / 2, SHR.y - 202, sw * G.shr / G.shrMax, 10);
}
function drawEnemy(e) { const d = EN[e.k], alpha = e.dead ? Math.max(0, 1 - (e.dt || 0) * 2) : d.ghost ? .78 : 1;
  const tint = e.hitT > 0 ? 'rgba(255,255,255,.7)' : d.ghost ? 'rgba(110,220,255,.45)' : d.axe ? 'rgba(255,120,40,.25)' : e.burn > 0 ? 'rgba(255,120,40,.35)' : e.slow > 0 ? 'rgba(255,226,122,.3)' : null;
  const act = e.smash != null || e.blk || e.chop || e.held || e.atShr; drawChar(e.k, e.x, e.y, { t: e.t, anim: act ? 'atk' : null, at: act ? e.at : null, ang: act ? Math.PI / 2 : e.ang, alpha, tint, h: d.boss ? 170 : null, sc: d.boss ? 1 : 1.3 });
  if (!e.dead && e.hp < e.max) { const w = d.boss ? 90 : 30, y = e.y - (d.boss ? 170 : d.fly ? 60 : 70); ctx.fillStyle = '#3A2418'; ctx.fillRect(e.x - w / 2 - 1, y - 1, w + 2, 6); ctx.fillStyle = '#E0482F'; ctx.fillRect(e.x - w / 2, y, w * e.hp / e.max, 4); } }
function drawHero(h) { const D = HERO[h.id]; if (h.dead > 0) { ctx.globalAlpha = .35; } ctx.fillStyle = h.role === 'block' ? 'rgba(120,200,255,.25)' : 'rgba(255,90,70,.2)'; ctx.beginPath(); ctx.ellipse(h.x, h.y, 26, 10, 0, 0, 7); ctx.fill();
  drawChar(h.id, h.x, h.y - (h.role === 'range' ? 10 : 0), { t: G.t, anim: h.at != null ? 'atk' : 'idle', at: h.at, ang: h.ang, h: 92 }); ctx.globalAlpha = 1;
  if (h.role === 'block' && h.dead <= 0) { const w = 44, y = h.y - 108; ctx.fillStyle = '#3A2418'; ctx.fillRect(h.x - w / 2 - 1, y - 1, w + 2, 7); ctx.fillStyle = '#3FB89A'; ctx.fillRect(h.x - w / 2, y, w * Math.max(0, h.hp / h.max), 5); for (let k = 0; k < D.hold; k++) { ctx.fillStyle = k < h.held.length ? '#E0482F' : 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(h.x - 12 + k * 12, y - 8, 4, 0, 7); ctx.fill(); } } }
function drawP() { const p = G.p; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 20, 8, 0, 0, 7); ctx.fill(); if (p.job && p.jt > 0) { ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(p.x, p.y - 140, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, p.jt / .8)); ctx.stroke(); }
  drawChar('player', p.x, p.y, { t: G.t, anim: p.at != null ? 'atk' : p.moving ? null : 'idle', at: p.at, ang: p.ang }); }
let hudK = '';
function hud() { if (!G) return; const nt = G.phase === 'night' ? (G.night + 1) + '밤' : G.phase === 'day' ? (G.night + 1) + '낮' : '새벽';
  const k = [Math.round(G.shr), Math.floor(G.gold), Math.floor(G.rope), nt, G.barN, jinPill()].join(); if (k !== hudK) { hudK = k; $('hud').innerHTML = '<div class="pill"><span class="bar" style="width:60px"><i style="width:' + Math.max(0, G.shr / G.shrMax * 100) + '%"></i></span></div><div class="pill" style="color:#F5B731">엽전 ' + Math.floor(G.gold) + '</div>' + (G.ropeCap ? '<div class="pill" style="color:#f2dc9a">새끼줄 ' + Math.floor(G.rope) + '</div>' : '') + '<div class="pill">' + nt + '/' + NIGHTS.length + '</div>' + (G.barN ? '<div class="pill" style="color:#ffe27a">결계 ' + G.barN + '</div>' : '') + jinPill(); }
  if (G.__ub) G.__ub.classList.toggle('dis', !G.undo || G.undoLeft <= 0);
  for (const el of document.querySelectorAll('#tals [data-s]')) { const s = G.skl[el.dataset.s]; const sc = el.querySelector('.sc'); if (s && sc) { sc.textContent = s.cd > 0 ? Math.ceil(s.cd) : ''; sc.style.background = s.cd > 0 ? 'rgba(0,0,0,.55)' : 'transparent'; } }
  for (const el of document.querySelectorAll('#tals [data-h]')) { const h = G.heroes.find(o => o.id === el.dataset.h); const sc = el.querySelector('.hc'); if (!h || !sc) continue; const dn = h.dead > 0, fl = G.phase === 'night' && G.flagCd > 0; sc.style.background = dn || fl ? 'rgba(0,0,0,.55)' : h.cell == null && G.phase === 'day' ? 'rgba(224,72,47,.35)' : 'transparent'; sc.style.alignItems = dn || fl ? 'center' : 'flex-end'; sc.textContent = dn ? Math.ceil(h.dead) : fl ? Math.ceil(G.flagCd) : h.cell == null ? '배치' : ''; }
  const go = $('go'); if (G.phase === 'day') { go.textContent = '밤 맞이'; go.classList.toggle('dis', G.pieces.length > 0); } else if (G.phase === 'night') { go.textContent = '처용무 ' + Math.floor(G.dance * 100) + '%'; go.classList.toggle('dis', G.dance < 1); } else go.classList.add('dis'); }

/* ---------- 시험 봇 (?bot=1 똑똑 / ?bot=2 단순) ---------- */
let botT = 0;
function bestPlace(k) { if (k === 'DAM') return bestDam(); if (WR) return randPlace(k); let best = null, bl = -1; for (let n = 0; n < 4; n++) { const cells = rot(SHAPES[k], n); for (let r = 1; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) { const L = canPlace(cells, c, r); if (L === false) continue; const sc = DUMB ? R() : L + (NOJIN ? 0 : jinScore(cells, c, r)) + R() * .5; if (sc > bl) { bl = sc; best = [cells, c, r, n]; } } } return best; }
/* 원귀 줄: 원귀가 지나갈 직선을 가로지르는 두 성벽 칸 (말뚝 자리) */
function ghostLine(ei) { const a = { x: cx(ENTR[ei][0]), y: GY - 20 }, b = { x: SHR.x, y: SHR.y - 60 }; return [a, b]; }
function bestRopeFor(ei, prefer) { const [a, b] = ghostLine(ei); let best = null, bs = -1e9; const cand = []; for (let i = 0; i < grid.length; i++) if ((grid[i] === 1 || grid[i] === 2) && !G.tw[i] && !(G.sk[i] && G.sk[i].down)) cand.push(i);
  for (const i of cand) for (const j of cand) { if (i >= j) continue; const L = ropeLen(i, j); if (L > ROPE_MAX || L < 70 || L > G.rope) continue; if (!segX(a, b, stakeXY(i), stakeXY(j))) continue; if (G.ropes.some(r => (r.a === i && r.b === j) || (r.a === j && r.b === i))) continue;
    const have = (G.sk[i] ? 1 : 0) + (G.sk[j] ? 1 : 0); const y = (stakeXY(i).y + stakeXY(j).y) / 2; const s = DUMB ? R() : have * 120 - L * .3 + (prefer ? -Math.abs(y - prefer) * .3 : 0); if (s > bs) { bs = s; best = [i, j]; } } return best; }
function botTick(dt) {
  botT -= dt; if (botT > 0) return; botT = .4;
  if (G.phase === 'card') { if (G.offer) { let i = 0; if (!DUMB) { let bl = -1; G.offer.forEach((o, j) => { const b = bestPlace(o.s); const L = b ? canPlace(b[0], b[1], b[2]) : 0; if (L > bl) { bl = L; i = j; } }); } pickCard(i); } return; }
  if (G.phase === 'day') { G.pieces.sort((a, b) => (a === 'DAM') - (b === 'DAM')); while (G.pieces.length) { const k0 = G.pieces[0], b = bestPlace(k0); if (b) { place(b[0], b[1], b[2], k0 === 'DAM' ? 8 : 1); log('조각 놓기', k0); } G.pieces.shift(); }
    const nx = NIGHTS[G.night] || [];
    /* 금줄: 원귀·까마귀 오는 입구마다 */
    if (stakesOn()) { const lanes = [...new Set(nx.filter(s => EN[s[1]].ghost || EN[s[1]].fly).map(s => s[0]))]; const axes = nx.some(s => EN[s[1]].axe);
      for (const ei of lanes) { const want = DUMB ? 1 : (axes ? 2 : 1); for (let w = 0; w < want; w++) { const have = G.ropes.filter(r => !r.broken && segX(ghostLine(ei)[0], ghostLine(ei)[1], stakeXY(r.a), stakeXY(r.b))).length; if (have > w) continue; const pr = bestRopeFor(ei, w ? 900 : 650); if (!pr) break; for (const i of pr) if (!G.sk[i]) { const k = G.freeSot ? 'sot' : (DUMB ? 'jang' : (G.gold > 120 ? 'sot' : 'jang')); if (k === 'sot' && G.freeSot) { if (buildStake(i, 'sot', true)) G.freeSot--; } else buildStake(i, k); } if (G.sk[pr[0]] && G.sk[pr[1]]) addRope(pr[0], pr[1]); } }
      /* 똑똑: 길 위 결계 만들기 — 미로 통로를 두 줄로 막아 닫기 시도 */
      if (!DUMB && G.rope > 150) { for (let tries = 0; tries < 30 && G.rope > 100; tries++) { let done = false; const cand = Object.keys(G.sk).map(Number).filter(i => !G.sk[i].down); for (const i of cand) for (let j = 0; j < grid.length; j++) { if (done) break; if (grid[j] !== 1 || G.tw[j] || G.sk[j] || ropeLen(i, j) > 200 || ropeLen(i, j) > G.rope) continue; const b0 = G.barN; G.sk[j] = { k: 'jang', cd: 0 }; G.ropes.push({ a: i, b: j, L: ropeLen(i, j), hp: 200, max: 200, high: false }); calcBarrier(); const gain = G.barN - b0; G.ropes.pop(); delete G.sk[j]; calcBarrier(); if (gain >= 3 && G.gold >= STK.jang.cost) { buildStake(j, 'jang'); addRope(i, j); done = true; } } if (!done) break; } }
    }
    botHeroes();
    const near = []; for (let i = 0; i < grid.length; i++) { if (grid[i] !== 1 || G.tw[i] || G.sk[i] || G.heroes.some(h => h.cell === i)) continue; const c = i % COLS, r = (i / COLS) | 0; let n = 0; for (let yy = -2; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) { const cc = c + xx, rr2 = r + yy; if (cc < 0 || rr2 < 0 || cc >= COLS || rr2 >= ROWS) continue; if (FLOW[idx(cc, rr2)] >= 0) n += BAR && BAR[idx(cc, rr2)] ? 2 : 1; } near.push([DUMB ? R() : n, i]); } near.sort((a, b) => b[0] - a[0]);
    const air = nx.some(s => s[1] === 'crow'); let guard = 0;
    while (guard++ < 20) { const have = Object.values(G.tw); const want = air && have.filter(t => t.k === 'arrow').length < 3 ? 'arrow' : have.length % 3 === 1 ? 'cannon' : 'arrow';
      const up = !DUMB && have.length >= 4 ? Object.keys(G.tw).find(i => G.tw[i].lv < 2) : null;
      if (up && G.gold >= TW[G.tw[up].k].cost * 1.2 + 10 && R() < .5) { if (!upTw(up)) break; continue; }
      if (!near.length || G.gold < TW[want].cost + (stakesOn() && !DUMB ? 20 : 0)) break; const [, i] = near.shift(); if (G.tw[i]) continue; buildTw(i, want); }
    G.p.tx = 360; G.p.ty = 1000; startNight(); return; }
  if (G.phase === 'night' && !DUMB && grid.some(v => v === 8)) { const dc = grid.reduce((a, v, i) => v === 8 ? a.concat([i]) : a, []); const n = G.en.filter(e => !e.dead && !EN[e.k].fly && !EN[e.k].ghost && dc.some(i => Math.hypot(e.x - cx(i % COLS), e.y - cy((i / COLS) | 0)) < 170)).length; const nd = G.en.filter(e => !e.dead && e.dam != null).length; if (n >= 8 || nd >= 5 || dc.some(i => G.whp[i] < DAMHP() * .3) || (n >= 3 && G.en.some(e => !e.dead && EN[e.k].boss && e.dam != null))) burstDam(); }
  if (G.phase === 'night' && !DUMB) { /* 기술: 몸 좀비가 몰린 곳에 화륜, 원귀·막힌 적에 벼락 */
    const live = G.en.filter(e => !e.dead); const cl = (f, R2) => { let b = null, bn = 0; for (const e of live) { if (!f(e)) continue; let n = 0; for (const o of live) if (f(o) && Math.hypot(o.x - e.x, o.y - e.y) < R2) n += o.hp; if (n > bn) { bn = n; b = e; } } return [b, bn]; };
    if (G.skl.hwa && G.skl.hwa.cd <= 0) { const [b, n] = cl(e => !EN[e.k].fly && !EN[e.k].ghost && e.y > 600, 110); if (b && n > 300) castSkill('hwa', b.x, b.y); }
    if (G.skl.byeok && G.skl.byeok.cd <= 0) { const [b, n] = cl(e => EN[e.k].ghost || EN[e.k].boss || e.y > 850, 160); if (b && n > 250) castSkill('byeok', b.x, b.y); }
    /* 지휘 깃발: 을지문덕이 쓰러지면 다른 길목으로는 안 옮김(부활 대기), 몸 좀비가 사당 가까이 있는데 을지문덕이 놀고 있으면 옮김 */
    const eu = G.heroes.find(h => h.role === 'block'); if (eu && G.flagCd <= 0 && eu.cell != null && eu.dead <= 0 && !eu.held.length) { const near = live.filter(e => !EN[e.k].fly && !EN[e.k].ghost && e.r >= 9 && Math.hypot(e.x - eu.x, e.y - eu.y) > 150); if (near.length >= 3) { const e = near.sort((a, b) => b.r - a.r)[0]; const nx = nextCell(e); if (nx && heroOK(eu, idx(nx[0], nx[1]))) { putHero(eu, idx(nx[0], nx[1]), '지휘 깃발'); G.flagCd = 20; } } } }
  if (G.phase === 'night') { if (G.dance >= 1 && (grid.filter(v => v === 3).length >= 3 || G.ropes.filter(r => r.broken).length >= 2)) { useDance(); return; }
    if (!DUMB && !G.p.job) { const br = G.ropes.filter(r => r.broken && G.sk[r.a] && G.sk[r.b] && !G.sk[r.a].down && !G.sk[r.b].down); if (br.length) { sendRetie(br[0]); return; }
      if (G.gold >= 10) { let bi = -1, bs = -1; for (let i = 0; i < grid.length; i++) if (grid[i] === 3) { const s = ((i / COLS) | 0) + (G.sk[i] ? 20 : 0); if (s > bs) { bs = s; bi = i; } } if (bi >= 0) sendFix(bi); } } }
}
/* 영웅 배치: 똑똑 = 길이 모이는 마지막 목(탑 사거리 안), 이순신은 길 칸이 가장 많이 보이는 성벽 / 아무데나 = 아무 칸 */
function botHeroes() { const blocks = G.heroes.filter(h => h.role === 'block'), ys = G.heroes.find(h => h.role === 'range');
  if (HRAND) { for (const h of G.heroes) { if (h.cell != null && heroOK(h, h.cell) && G.night > 0) continue; const L = []; for (let i = 0; i < grid.length; i++) if (heroOK(h, i)) L.push(i); if (L.length) putHero(h, L[(R() * L.length) | 0]); } return; }
  const vis = new Uint16Array(COLS * ROWS); for (const [c0, r0] of ENTR) { let c = c0, r = r0, n = 0; while (n++ < 200) { vis[idx(c, r)]++; const nx = nextCell({ c, r }); if (!nx) break; c = nx[0]; r = nx[1]; } }
  for (const eu of blocks) { let bi = -1, bs = -1; for (let i = 0; i < grid.length; i++) { if (!vis[i]) continue; const r = (i / COLS) | 0; if (r < 3 || r > 12) continue; eu.cell = null; if (!heroOK(eu, i)) continue; let tw = 0; for (let j = 0; j < grid.length; j++) if (grid[j] === 1 && Math.abs((j % COLS) - (i % COLS)) <= 2 && Math.abs(((j / COLS) | 0) - r) <= 2) tw++; const s = vis[i] * 10 + r * 2 + tw; if (s > bs) { bs = s; bi = i; } } if (bi >= 0) putHero(eu, bi); }
  if (!ys) return; let bi = -1, bs = -1; for (let i = 0; i < grid.length; i++) { ys.cell = null; if (!heroOK(ys, i)) continue; const c = i % COLS, r = (i / COLS) | 0; let n = 0; for (let j = 0; j < grid.length; j++) if (vis[j] && Math.hypot(cx(j % COLS) - cx(c), cy((j / COLS) | 0) - cy(r)) < 290) n += vis[j]; if (n > bs) { bs = n; bi = i; } } if (bi >= 0) putHero(ys, bi); }
/* ---------- GD3 장수 축성술(진법) — 출전한 장수에 따라 그 판의 성벽 전략이 달라진다 ---------- */
const JIN = {
  yisunsin: { n: '학익진', c: '#ff9a5a', d: '좀비 길 양옆을 성벽으로 감싼 골목(3칸 이상)이 학의 두 날개가 된다. 골목 안 좀비는 날개 위 탑 수만큼 십자 사격을 받는다' },
  eulji: { n: '살수 둑', c: '#6fb3ff', d: '날마다 둑 하나(3칸, 새로 놓으면 옛 둑은 거둠). 둑은 길을 막아도 된다 — 좀비가 둑 앞에 몰린다. 밤에 둑을 눌러 터뜨리면 둑 앞 좀비를 물로 쓸어 간다(늦으면 둑이 부서져 헛것)' },
  uibyeong: { n: '의병 매복', c: '#ff5a5a', d: '세 면이 성벽인 막다른 빈 칸에 의병이 숨는다. 바로 옆 길을 지나는 좀비를 기습해 베고 멈춰 세운다' }
};
const hasH = id => !NOJIN && !!(G && G.heroes && G.heroes.some(h => h.id === id));
const DAMHP = () => 420 + 120 * ((G && G.night) || 0);
const isW = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS && (grid[idx(c, r)] === 1 || grid[idx(c, r)] === 2);
function routeVis() { const vis = new Uint8Array(COLS * ROWS); if (!FLOW) return vis; for (const [c0, r0] of ENTR) { let c = c0, r = r0, n = 0; while (n++ < 300) { vis[idx(c, r)]++; const nx = nextCell({ c, r }); if (!nx) break; c = nx[0]; r = nx[1]; } } return vis; }
function jinCalc() { const J = { vis: routeVis(), cor: new Uint8Array(COLS * ROWS), comps: [], niche: [], corN: 0 };
  if (hasH('yisunsin')) { const cand = new Uint8Array(COLS * ROWS); for (let i = 0; i < grid.length; i++) { if (!J.vis[i] || grid[i] === 8) continue; const c = i % COLS, r = (i / COLS) | 0; if ((isW(c - 1, r) && isW(c + 1, r)) || (isW(c, r - 1) && isW(c, r + 1))) cand[i] = 1; }
    const seen = new Uint8Array(COLS * ROWS); for (let i0 = 0; i0 < grid.length; i0++) { if (!cand[i0] || seen[i0]) continue; const comp = [i0]; seen[i0] = 1; for (let h = 0; h < comp.length; h++) { const i = comp[h], c = i % COLS, r = (i / COLS) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dx, nr = r + dy; if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue; const j = idx(nc, nr); if (cand[j] && !seen[j]) { seen[j] = 1; comp.push(j); } } }
      if (comp.length >= 3) { J.comps.push({ cells: comp, tw: 0 }); comp.forEach(i => J.cor[i] = J.comps.length); J.corN += comp.length; } } }
  if (hasH('uibyeong')) { for (let i = 0; i < grid.length; i++) { if (grid[i] !== 0 || J.vis[i]) continue; const c = i % COLS, r = (i / COLS) | 0; if (r < 1 || r >= ROWS - 1) continue; let w = 0, open = -1; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dx, nr = r + dy; if (isW(nc, nr)) w++; else if (passable(nc, nr) && J.vis[idx(nc, nr)]) open = idx(nc, nr); } if (w === 3 && open >= 0) J.niche.push(i); J.open = J.open || {}; if (w === 3 && open >= 0) J.open[i] = open; } }
  return J; }
function calcJin() { if (!G) return; G.jin = jinCalc(); G.st.corMax = Math.max(G.st.corMax || 0, G.jin.corN); G.st.nicheMax = Math.max(G.st.nicheMax || 0, G.jin.niche.length); G.nicheCd = G.nicheCd || {}; }
function jinTry(cells, c, r, val) { const save = cells.map(([x, y]) => grid[idx(c + x, r + y)]); cells.forEach(([x, y]) => grid[idx(c + x, r + y)] = val); const f0 = FLOW; FLOW = bfs(); const J = jinCalc(); cells.forEach(([x, y], k) => grid[idx(c + x, r + y)] = save[k]); FLOW = f0; return J; }
function jinScore(cells, c, r) { if (!hasH('yisunsin') && !hasH('uibyeong')) return 0; const J = jinTry(cells, c, r, 1), J0 = G.jin || { corN: 0, niche: [] }; return (J.corN - J0.corN) * 8 + (J.niche.length - J0.niche.length) * 12; }
let JGK = '', JGV = '';
function jinGain(cells, c, r, val) { const k = [c, r, val, JSON.stringify(cells), G.st.pieces, Object.keys(G.tw).length].join('|'); if (k === JGK) return JGV; JGK = k; const J0 = G.jin || { corN: 0, niche: [], vis: routeVis() }; let out = [];
  if (val === 8) { const on = cells.some(([x, y]) => J0.vis[idx(c + x, r + y)]); out.push(on ? '둑: 좀비 길을 막음' : '둑: 길 밖(소용없음)'); }
  else { const J = jinTry(cells, c, r, 1); if (hasH('yisunsin') && J.corN !== J0.corN) out.push('학익진 ' + (J.corN > J0.corN ? '+' : '') + (J.corN - J0.corN) + '칸'); if (hasH('uibyeong') && J.niche.length !== J0.niche.length) out.push('매복 ' + (J.niche.length > J0.niche.length ? '+' : '') + (J.niche.length - J0.niche.length)); }
  JGV = out.join(' · '); return JGV; }
function jinTick(dt) { const J = G.jin; if (!J) return;
  for (let ci = 0; ci < J.comps.length; ci++) { const cp = J.comps[ci]; const T = new Set(); for (const i of cp.cells) { const c = i % COLS, r = (i / COLS) | 0; for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) { const j = idx(c + xx, r + yy); if (c + xx < 0 || c + xx >= COLS || r + yy < 0 || r + yy >= ROWS) continue; if (G.tw[j]) T.add(j); if (G.heroes.some(h => h.id === 'yisunsin' && h.cell === j && h.dead <= 0)) T.add('ys'); } } cp.tw = T.size;
    const dps = (20 + 30 * Math.min(7, cp.tw)) * (1 + .12 * G.night); cp.hit = Math.max(0, (cp.hit || 0) - dt);
    for (const e of G.en) { if (e.dead) continue; const d = EN[e.k]; if (d.fly || d.ghost) continue; if (J.cor[idx(e.c, e.r)] === ci + 1) { hurt(e, dps * dt, '#ff9a5a'); cp.hit = .3; G.st.corHit = (G.st.corHit || 0) + dps * dt; } } }
  for (const n of J.niche) { G.nicheCd[n] = (G.nicheCd[n] || 0) - dt; if (G.nicheCd[n] > 0) continue; const o = J.open && J.open[n]; if (o == null) continue; const oc = o % COLS, or = (o / COLS) | 0;
    const e = G.en.find(e => !e.dead && !EN[e.k].fly && !EN[e.k].ghost && Math.hypot(e.x - cx(oc), e.y - cy(or)) < 38); if (!e) continue;
    hurt(e, 150 * (1 + .25 * G.night), '#ff5a5a'); if (!EN[e.k].boss) e.stun = 1.2; G.nicheCd[n] = 1.5; G.st.amb = (G.st.amb || 0) + 1; G.fx.push({ k: 'slash', x: e.x, y: e.y - 40, t: 0 }); G.ambT = G.ambT || {}; G.ambT[n] = .4; snd('hit'); }
  if (G.ambT) for (const k in G.ambT) G.ambT[k] -= dt; }
function damCells() { const L = []; for (let i = 0; i < grid.length; i++) if (grid[i] === 8) L.push(i); return L; }
function damBreak() { const L = damCells(); for (const i of L) { grid[i] = 0; burst(cx(i % COLS), cy((i / COLS) | 0), '#6fb3ff', 12); } G.st.damLost = (G.st.damLost || 0) + 1; snd('crash'); recalc(); for (const e of G.en) if (e.dam != null) e.dam = null; hint('둑이 무너졌다 — 터뜨릴 때를 놓쳤다', 3); log('둑 부서짐'); }
function burstDam() { const L = damCells(); if (!L.length || G.phase !== 'night') return false; const hit = G.en.filter(e => !e.dead && !EN[e.k].fly && !EN[e.k].ghost && (e.dam != null || L.some(i => Math.hypot(e.x - cx(i % COLS), e.y - cy((i / COLS) | 0)) < 130))); const n = hit.length;
  SRC = 'jin'; for (const e of hit) { hurt(e, 500 * (1 + .25 * G.night) * (1 + .05 * Math.min(12, n)), '#9fd0ff'); if (!EN[e.k].boss) e.stun = 1.6; e.dam = null; }
  for (const i of L) { grid[i] = 0; const x = cx(i % COLS), y = cy((i / COLS) | 0); for (let k = 0; k < 4; k++) G.fx.push({ k: 'wave', x: x + rr(-60, 60), y: y + rr(-80, 40), t: 0, life: .9 }); burst(x, y, '#9fd0ff', 16); }
  for (const e of G.en) if (e.dam != null) e.dam = null; recalc(); G.shake = .35; snd('boom'); G.st.burst = (G.st.burst || 0) + 1; G.st.burstHit = (G.st.burstHit || 0) + n; log('둑 터뜨림', n); hint('살수! 둑 앞 좀비 ' + n + '마리를 쓸어 갔다', 2.5); return true; }
function drawDam(i) { const c = i % COLS, r = (i / COLS) | 0, x = c * CS, y = GY + r * CS;
  ctx.fillStyle = 'rgba(70,130,200,.55)'; ctx.fillRect(x, y + 6, CS, CS - 6); ctx.strokeStyle = 'rgba(220,240,255,' + (.4 + .3 * Math.sin(G.t * 4 + c)) + ')'; ctx.lineWidth = 2; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(x + 4, y + 20 + k * 16); ctx.quadraticCurveTo(x + 30, y + 14 + k * 16, x + 56, y + 20 + k * 16); ctx.stroke(); }
  ctx.fillStyle = '#8a5a2b'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.fillRect(x + 4 + k * 14, y - 4, 10, CS - 6); ctx.strokeRect(x + 4 + k * 14, y - 4, 10, CS - 6); } ctx.fillStyle = '#6b4a22'; ctx.fillRect(x, y + 10, CS, 6); ctx.fillRect(x, y + 36, CS, 6);
  if (G.phase === 'night' && G.whp[i] < DAMHP() * .99) { ctx.fillStyle = '#3A2418'; ctx.fillRect(x + 8, y - 12, CS - 16, 6); ctx.fillStyle = G.whp[i] < DAMHP() * .35 ? '#E0482F' : '#6fb3ff'; ctx.fillRect(x + 9, y - 11, (CS - 18) * Math.max(0, G.whp[i] / DAMHP()), 4); } }
function drawNiche(n) { const c = n % COLS, r = (n / COLS) | 0, J = G.jin, o = J.open && J.open[n]; const ang = o == null ? Math.PI / 2 : Math.atan2(cy((o / COLS) | 0) - cy(r), cx(o % COLS) - cx(c)); const hit = G.ambT && G.ambT[n] > 0;
  ctx.fillStyle = 'rgba(60,90,40,.55)'; ctx.beginPath(); ctx.ellipse(cx(c), cy(r) + 14, 24, 10, 0, 0, 7); ctx.fill(); drawChar('soldier', cx(c) + Math.cos(ang) * (hit ? 14 : 0), cy(r) + 22, { t: G.t, anim: hit ? 'atk' : 'idle', at: hit ? 1 - G.ambT[n] / .4 : null, ang, h: 62, tint: 'rgba(200,40,30,.25)' });
  if ((G.nicheCd[n] || 0) > 0 && G.phase === 'night') { ctx.strokeStyle = 'rgba(255,90,90,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx(c), cy(r) - 40, 8, -Math.PI / 2, -Math.PI / 2 + 6.28 * (1 - G.nicheCd[n] / 1.5)); ctx.stroke(); } }
function drawJinUnder() { const J = G.jin; if (!J) return; for (const cp of J.comps) { const a = .16 + .1 * Math.sin(G.t * 4) + (cp.hit > 0 ? .15 : 0); ctx.fillStyle = 'rgba(255,140,70,' + a + ')'; for (const i of cp.cells) ctx.fillRect((i % COLS) * CS + 2, GY + ((i / COLS) | 0) * CS + 2, CS - 4, CS - 4); const i0 = cp.cells[0]; txt('학익진 ' + cp.cells.length + '칸·날개 ' + cp.tw, cx(i0 % COLS), cy((i0 / COLS) | 0) - 8, '#ffd2a8', 14); } }
for (const f of []) f();
function jinPill() { if (!G || !G.jin) return ''; let s = ''; if (hasH('yisunsin')) s += '<div class="pill" style="color:#ff9a5a">학익 ' + G.jin.corN + '</div>'; if (hasH('uibyeong')) s += '<div class="pill" style="color:#ff7a7a">매복 ' + G.jin.niche.length + '</div>'; if (hasH('eulji') && damCells().length) s += '<div class="pill" style="color:#9fd0ff">둑</div>'; return s; }
function jinEnd() { const st = G.st, L = []; if (hasH('yisunsin')) L.push('학익진 최대 ' + (st.corMax || 0) + '칸'); if (hasH('uibyeong')) L.push('매복 최대 ' + (st.nicheMax || 0) + '곳·기습 ' + (st.amb || 0)); if (hasH('eulji')) L.push('둑 터뜨림 ' + (st.burst || 0) + '번(쓸어 간 좀비 ' + (st.burstHit || 0) + ')·부서짐 ' + (st.damLost || 0)); return L.join(' / ') || '없음'; }
function randPlace(k) { const L = []; for (let n = 0; n < 4; n++) { const cells = rot(SHAPES[k], n); for (let r = 1; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) if (canPlace(cells, c, r, k === 'DAM' ? 8 : 1) !== false) L.push([cells, c, r, n]); } return L.length ? L[(R() * L.length) | 0] : null; }
function bestDam() { if (WR) return randPlace('DAM'); const vis = routeVis(); let best = null, bs = -1; for (let n = 0; n < 2; n++) { const cells = rot(SHAPES.DAM, n); for (let r = 3; r < ROWS - 2; r++) for (let c = 0; c < COLS; c++) { if (canPlace(cells, c, r, 8) === false) continue; let v = 0; for (const [x, y] of cells) v = Math.max(v, vis[idx(c + x, r + y)]); if (!v) continue; let tn = 0; for (const [x, y] of cells) for (let yy = -2; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) { const cc = c + x + xx, rr2 = r + y + yy; if (cc >= 0 && rr2 >= 0 && cc < COLS && rr2 < ROWS && G.tw[idx(cc, rr2)]) tn++; } const s = Math.min(v, 2) * 20 + tn * 6 + (r >= 3 && r <= 8 ? 6 : 0) + R(); if (s > bs) { bs = s; best = [cells, c, r, n]; } } } return best; }
function pickTeam() { const sel = []; const ids = ['yisunsin', 'eulji', 'uibyeong']; const b = $('ovbox');
  const draw = () => { b.innerHTML = '<h2>장수 둘을 고르세요</h2><p>데려간 장수에 따라 이번 판의 축성술(성벽 전략)이 달라집니다</p><div class="cards">' + ids.map(id => '<div class="card" data-h="' + id + '" style="' + (sel.includes(id) ? 'outline:4px solid #F5B731;transform:translateY(-6px)' : 'opacity:.85') + '"><div class="sw" style="width:64px;height:64px;background:#2a1e14 url(' + AS + HERO[id].ic + ') center/cover"></div><b>' + HERO[id].n + '</b><small style="color:' + JIN[id].c + ';font-weight:900">' + JIN[id].n + '</small><small>' + JIN[id].d.split('.')[0] + '</small></div>').join('') + '</div><button class="btn" id="tgo" style="width:100%;margin-top:10px' + (sel.length === 2 ? '' : ';filter:grayscale(1);opacity:.5') + '">출전</button>';
    b.querySelectorAll('.card').forEach(el => el.onclick = () => { const id = el.dataset.h; const k = sel.indexOf(id); if (k >= 0) sel.splice(k, 1); else { if (sel.length >= 2) sel.shift(); sel.push(id); } draw(); });
    $('tgo').onclick = () => { if (sel.length !== 2) return; TEAM = sel.slice(); $('ov').classList.remove('on'); newGame(); hint(TEAM.map(id => JIN[id].n + ': ' + JIN[id].d).join('  /  '), 12); }; };
  draw(); $('ov').classList.add('on'); }






let last = performance.now();
function loop(now) { const real = Math.min(.05, (now - last) / 1000); last = now; FT = FT * .9 + real * 1000 * .1; if (FT > 30) { slowT += real; if (slowT > 3 && !LOWQ) LOWQ = 1; } else slowT = 0; if (LOWQ && FT < 17.5) { fastT += real; if (fastT > 8) { LOWQ = 0; fastT = 0; } } else fastT = 0; if (G) { const st = window.__sgFast || (FAST > 1 ? FAST : 1); for (let i = 0; i < st; i++) update(real); } render(); hud(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
window.SG = { jin: () => G && G.jin, bestDam, burstDam, scr: (x, y) => { const r = cv.getBoundingClientRect(); return { x: r.left + x / W * r.width, y: r.top + (y + OY) / VH * r.height }; }, get G() { return G; }, grid: () => grid, newGame, bestPlace, bestRopeFor, botHeroes, stakeXY, cx, cy, COLS };
if (BOT || Q.has('auto')) { $('title').style.display = 'none'; newGame(); }
})();









