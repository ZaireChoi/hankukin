/* 축성 — 시제품 B (GD1). 본 게임과 분리. 저장 키 kzproto_cs_v1 */
(() => {
'use strict';
const W = 720, H = 1280, AS = '../../'; let VH = 1280, OY = 0;
const Q = new URLSearchParams(location.search);
const BOT = Q.has('bot'), DUMB = Q.get('bot') === '2', FAST = +(Q.get('fast') || 1), SEED0 = +(Q.get('seed') || 7);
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
const SPK = { player: 'player', peasant: 'peasant', zdog: 'zdog', siege: 'zsiege', crow: 'zcrow', boar: 'zboar', ox: 'zox', boss: 'yeoksin', sol: 's_spear' };
fetch(AS + 'sprites/manifest.json').then(r => r.json()).then(m => { Object.assign(MAN, m); for (const k in SPK) { const s = MAN[SPK[k]]; if (!s) continue; im('sprites/' + s.src); if (s.anims) for (const a of ['atk', 'idle']) if (s.anims[a]) im('sprites/' + s.anims[a].src); } }).catch(() => {});
['sprites/tower_arrow.png', 'sprites/tower_cannon.png', 'sprites/tower_cannon_barrel.png', 'sprites/tur_lady.png', 'sprites/shrine.png', 'sprites/gate.png', 'sprites/props/pine.png', 'sprites/props/grass_a.png', 'sprites/props/grass_b.png', 'sprites/props/rock_b.png', 'sprites/props/house_a.png', 'sprites/props/house_b.png', 'sprites/props/lantern.png', 'sprites/props/brokenwall.png', 'img/ground/ui5_village.webp', 'img/fx/proj_fan.webp', 'img/fx/proj_arrow.webp', 'img/fx/vfx_explode.webp', 'img/fx/vfx_dust.webp', 'img/fx/vfx_holy.webp', 'img/fx/vfx_soul.webp'].forEach(im);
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
  ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha; ctx.drawImage(img, f * cs, row * cs, cs, cs, x - w * s.anchorX, y - w * s.anchorY, w, w); ctx.restore();
}
function drawPic(src, x, y, h, ay) { const i = IM[src]; if (!ok(i)) return; const w = i.naturalWidth * h / i.naturalHeight; ctx.drawImage(i, x - w / 2, y - h * (ay || .95), w, h); }
let AC = null; const mute = Q.has('mute');
function snd(type) { if (mute || BOT) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
  const P = { place: [160, 80, .18, 'square', .22], crash: [120, 40, .3, 'sawtooth', .2], hit: [300, 120, .05, 'square', .04], boom: [90, 30, .3, 'sawtooth', .18], boss: [90, 40, .8, 'sawtooth', .25], win: [523, 1046, .6, 'triangle', .25], card: [660, 990, .12, 'triangle', .15], fix: [400, 700, .15, 'triangle', .18] }[type] || [440, 440, .1, 'sine', .1];
  o.type = P[3]; o.frequency.setValueAtTime(P[0], t); o.frequency.exponentialRampToValueAtTime(P[1], t + P[2]); g.gain.setValueAtTime(P[4], t); g.gain.exponentialRampToValueAtTime(.001, t + P[2]); o.start(t); o.stop(t + P[2] + .02); }

/* ---------- 격자 ---------- */
const CS = 60, COLS = 12, ROWS = 15, GY = 150; /* 칸 중심 y = GY + 30 + r*60 */
const cx = c => c * CS + CS / 2, cy = r => GY + r * CS + CS / 2;
const SHR = { x: 360, y: 1130 };
const ENTR = [[1, 0], [6, 0], [10, 0]]; /* [열, 줄] — 위쪽 세 문 */
const EXIT = [[5, ROWS - 1], [6, ROWS - 1]];
const idx = (c, r) => r * COLS + c;
let grid; /* 0 빈 땅, 1 성벽, 2 바위(못 지음), 3 무너진 터 */
function newGrid() { grid = new Uint8Array(COLS * ROWS); [[3, 4], [8, 7], [2, 10], [9, 11]].forEach(([c, r]) => grid[idx(c, r)] = 2); }
function passable(c, r) { if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return false; const v = grid[idx(c, r)]; return v === 0 || v === 3; }
let FLOW = null;
function bfs() { const d = new Int16Array(COLS * ROWS).fill(-1), q = []; for (const [c, r] of EXIT) if (passable(c, r)) { d[idx(c, r)] = 0; q.push([c, r]); }
  for (let h = 0; h < q.length; h++) { const [c, r] = q[h]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dx, nr = r + dy; if (!passable(nc, nr) || d[idx(nc, nr)] >= 0) continue; d[idx(nc, nr)] = d[idx(c, r)] + 1; q.push([nc, nr]); } } return d; }
function pathOK(d) { return ENTR.every(([c, r]) => d[idx(c, r)] > 0); }
function pathLenSum(d) { return ENTR.reduce((a, [c, r]) => a + d[idx(c, r)], 0); }
function recalc() { FLOW = bfs(); }

/* ---------- 조각 ---------- */
const SHAPES = {
  I2: [[0, 0], [1, 0]], I3: [[0, 0], [1, 0], [2, 0]], I4: [[0, 0], [1, 0], [2, 0], [3, 0]], L: [[0, 0], [0, 1], [0, 2], [1, 2]], J: [[1, 0], [1, 1], [1, 2], [0, 2]],
  T: [[0, 0], [1, 0], [2, 0], [1, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], O: [[0, 0], [1, 0], [0, 1], [1, 1]], ONG: [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1]]
};
const SHN = { I2: '짧은 담', I3: '담 세 칸', I4: '긴 성벽', L: 'ㄱ자 성벽', J: 'ㄴ자 성벽', T: 'ㅗ자 성벽', S: '어긋난 담', O: '네모 돌담', ONG: '옹성' };
function rot(cells, n) { let c = cells; for (let i = 0; i < n; i++) c = c.map(([x, y]) => [-y, x]); const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); return c.map(([x, y]) => [x - mx, y - my]); }
function canPlace(cells, c0, r0) { for (const [x, y] of cells) { const c = c0 + x, r = r0 + y; if (c < 0 || r < 1 || c >= COLS || r >= ROWS - 1) return false; const v = grid[idx(c, r)]; if (v === 1 || v === 2) return false; if (G.en.some(e => !e.dead && !EN[e.k].fly && e.c === c && e.r === r)) return false; }
  const save = cells.map(([x, y]) => grid[idx(c0 + x, r0 + y)]); cells.forEach(([x, y]) => grid[idx(c0 + x, r0 + y)] = 1); const d = bfs(); const okk = pathOK(d); const L = okk ? pathLenSum(d) : 0; cells.forEach(([x, y], i) => grid[idx(c0 + x, r0 + y)] = save[i]); return okk ? L : false; }
function place(cells, c0, r0) { const L = canPlace(cells, c0, r0); if (L === false) { hint('길을 완전히 막을 수는 없어요', 2); return false; } cells.forEach(([x, y]) => { const i = idx(c0 + x, r0 + y); grid[i] = 1; G.whp[i] = G.wallMax; burst(cx(c0 + x), cy(r0 + y), '#c9b28a', 6); }); recalc(); snd('place'); G.st.pieces++; G.shake = .12; return true; }

/* ---------- 데이터 ---------- */
const TW = {
  arrow: { n: '망루', cost: 45, rng: 140, rate: .55, dmg: 15, air: 1, src: 'sprites/tower_arrow.png', h: 96 },
  cannon: { n: '화포', cost: 75, rng: 160, rate: 2.0, dmg: 38, splash: 70, air: 0, src: 'sprites/tower_cannon.png', h: 60 },
  lady: { n: '여장군', cost: 40, rng: 120, rate: .3, dmg: 0, slow: 1, air: 0, src: 'sprites/tur_lady.png', h: 78 }
};
const EN = {
  peasant: { n: '역병 백성', hp: 52, sp: 46, sd: 5, g: 1, r: 13 },
  zdog: { n: '좀비 들개', hp: 30, sp: 104, sd: 3, g: 1, r: 11 },
  siege: { n: '공성 좀비', hp: 170, sp: 34, sd: 10, g: 5, r: 15, siege: 1 },
  crow: { n: '좀비 까마귀', hp: 26, sp: 80, sd: 4, g: 1, r: 10, fly: 1 },
  boar: { n: '좀비 멧돼지', hp: 120, sp: 70, sd: 8, g: 3, r: 14 },
  ox: { n: '좀비 황소', hp: 560, sp: 28, sd: 25, g: 14, r: 20, siege: 1 },
  boss: { n: '역신', hp: 1450, sp: 26, sd: 999, g: 0, r: 24, boss: 1, siege: 1 }
};
const NIGHTS = [
  [[1, 'peasant', 12, 1.3], [0, 'peasant', 6, 1.8]],
  [[0, 'peasant', 10, 1.1], [2, 'zdog', 10, .7], [1, 'peasant', 10, 1.2]],
  [[1, 'peasant', 14, .9], [1, 'siege', 3, 5], [2, 'zdog', 12, .6], [0, 'peasant', 12, 1]],
  [[0, 'boar', 6, 2], [2, 'crow', 12, 1.1], [1, 'peasant', 14, .9], [0, 'siege', 3, 5], [2, 'peasant', 10, 1]],
  [[0, 'peasant', 16, .7], [1, 'peasant', 16, .7], [2, 'peasant', 16, .7], [1, 'ox', 2, 8], [0, 'zdog', 12, .6], [2, 'siege', 4, 4], [0, 'crow', 10, 1.1], [1, 'boar', 6, 2]],
  [[1, 'boss', 1, 1], [1, 'peasant', 16, 1.1], [0, 'zdog', 10, .8], [2, 'siege', 4, 4], [2, 'crow', 10, 1.2], [0, 'boar', 6, 2], [2, 'peasant', 12, 1]]
];
let G;
function newGame() {
  seed = SEED0; newGrid();
  G = { t: 0, phase: 'day', night: 0, gold: 120, shr: 100, shrMax: 100, en: [], tw: {}, whp: new Float32Array(COLS * ROWS), wallMax: 160, fx: [], pr: [], spawns: [], dec: [], st: { pieces: 0, towers: 0, ups: 0, fixes: 0, cards: 0, kills: 0, leak: 0, broken: 0, dance: 0 },
    p: { x: 360, y: 1020, tx: 360, ty: 1020, ang: Math.PI / 2, cd: 0, dmg: 15, rate: .5, range: 210, at: null, fix: null, ft: 0, moving: 0 }, dance: 0, pieces: [], cur: 0, rotN: 0, ghost: null, sel: null, shake: 0, twK: 1 };
  /* 첫 낮: 조각 2개 공짜 */
  G.pieces = ['I4', 'L']; hint('아래 조각을 땅에 놓아 좀비 길을 길게 만드세요 (두 번 눌러 놓기)', 7); G.tut = 1;
  /* 처음 깔린 짧은 담 */
  [[4, 3], [5, 3], [6, 3]].forEach(([c, r]) => { grid[idx(c, r)] = 1; G.whp[idx(c, r)] = G.wallMax; });
  recalc(); updPieceBar();
}
function log(k, v) { G.dec.push([Math.round(G.t * 10) / 10, k, v || '']); }
function hint(s, t) { $('hint').textContent = s; G && (G.hintT = t || 6); }
function burst(x, y, col, n) { for (let i = 0; i < n; i++) G.fx.push({ k: 'p', x, y, vx: rr(-90, 90), vy: rr(-140, -20), t: 0, life: rr(.35, .7), col }); }

/* ---------- 밤 ---------- */
function startNight() { if (G.phase !== 'day') return; if (G.pieces.length && !BOT && !window.__csBot) { hint('남은 조각을 먼저 놓으세요', 2); return; } G.pieces = []; G.phase = 'night'; log('밤 맞이', G.night + 1);
  G.spawns = NIGHTS[G.night].map(([ei, k, n, gap]) => ({ ei, k, n, gap: gap * 1.25, t: k === 'boss' ? 5 : rr(0, 1.5) })); snd(G.night === 5 ? 'boss' : 'place'); if (G.night === 5) hint('역신이 온다! 성벽을 부수며 곧장 내려온다', 5); else hint('', .1); closeCtx(); updPieceBar(); }
function spawn(k, ei) { const d = EN[k], hpK = 1.15 + G.night * .22, [c, r] = ENTR[ei]; const e = { k, c, r, x: cx(c) + rr(-8, 8), y: GY - 30, hp: d.hp * hpK, max: d.hp * hpK, sp: d.sp * rr(.92, 1.08), t: R() * 9, at: null, slow: 0, hitT: 0, dead: 0, ang: Math.PI / 2, tgt: null, smash: null, sm: 0 };
  if (d.boss) { e.smT = 4; snd('boss'); } G.en.push(e); }
function hurt(e, v, col) { if (e.dead) return; e.hp -= v; e.hitT = .1; if (e.hp <= 0) { const d = EN[e.k]; e.dead = 1; G.st.kills++; G.gold += d.g; G.dance = Math.min(1, G.dance + .025); burst(e.x, e.y - 20, col || '#e8e0c8', 8); if (d.g) G.fx.push({ k: 'coin', x: e.x, y: e.y - 30, t: 0 }); if (d.boss) G.over = 'win'; } }
function breakWall(i) { if (grid[i] !== 1) return; grid[i] = 3; G.whp[i] = 0; G.st.broken++; const c = i % COLS, r = (i / COLS) | 0; if (G.tw[i]) { delete G.tw[i]; } burst(cx(c), cy(r), '#a08a60', 16); G.fx.push({ k: 'dust', x: cx(c), y: cy(r), t: 0 }); snd('crash'); G.shake = .2; recalc(); if (!G.bh) { G.bh = 1; hint('성벽이 무너졌다! 무너진 터를 누르면 처용이 다시 쌓아요 (엽전 10)', 5); } }
function nextCell(e) { let best = null, bd = FLOW[idx(e.c, e.r)]; if (bd < 0) bd = 9999;
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const nc = e.c + dx, nr = e.r + dy; if (!passable(nc, nr)) continue; const v = FLOW[idx(nc, nr)]; if (v >= 0 && v < bd) { bd = v; best = [nc, nr]; } } return best; }
function update(dt) {
  if (G.over) { if (!G.shown) { G.shown = 1; if (G.over === 'win') snd('win'); log('끝', G.over); showEnd(); } return; }
  G.t += dt; if (G.hintT > 0) { G.hintT -= dt; if (G.hintT <= 0) $('hint').textContent = ''; }
  const p = G.p, dx = p.tx - p.x, dy = p.ty - p.y, dd = Math.hypot(dx, dy); p.moving = dd > 4; if (p.moving) { const s = Math.min(dd, 240 * dt); p.x += dx / dd * s; p.y += dy / dd * s; p.ang = Math.atan2(dy, dx); }
  if (p.fix != null) { const i = p.fix, c = i % COLS, r = (i / COLS) | 0; if (grid[i] !== 3) p.fix = null; else if (Math.hypot(p.x - cx(c), p.y - cy(r) - 20) < 34) { p.ft += dt; if (p.ft > .8) { if (G.en.some(e => !e.dead && e.c === c && e.r === r && !EN[e.k].fly)) { p.ft = .5; } else { grid[i] = 1; G.whp[i] = G.wallMax * .8; recalc(); if (!pathOK(FLOW)) { grid[i] = 3; recalc(); hint('여기를 막으면 길이 없어져요', 2); } else { G.st.fixes++; log('다시 쌓기'); snd('fix'); burst(cx(c), cy(r), '#fff3c0', 10); } p.fix = null; p.ft = 0; } } } }
  if (G.phase === 'night') {
    for (const s of G.spawns) { if (s.n <= 0) continue; s.t -= dt; if (s.t <= 0) { spawn(s.k, s.ei); s.n--; s.t = s.gap; } }
    for (const e of G.en) {
      if (e.dead) continue; const d = EN[e.k]; e.t += dt; if (e.hitT > 0) e.hitT -= dt; e.slow -= dt; const sp = e.sp * (e.slow > 0 ? .5 : 1);
      if (d.fly) { const a = Math.atan2(SHR.y - 60 - e.y, SHR.x - e.x); e.x += Math.cos(a) * sp * dt; e.y += Math.sin(a) * sp * dt; e.ang = a; if (Math.hypot(SHR.x - e.x, SHR.y - 60 - e.y) < 30) { G.shr -= d.sd; G.st.leak++; e.dead = 2; burst(SHR.x, SHR.y - 80, '#a060ff', 10); } continue; }
      /* 역신: 앞의 성벽을 둘레째 부숨 */
      if (d.boss) { e.smT -= dt; if (e.smT <= 0) { e.smT = 7; let hitN = 0; for (let yy = 1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) { const c = e.c + xx, r = e.r + yy; if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue; if (grid[idx(c, r)] === 1) { breakWall(idx(c, r)); hitN++; } } G.fx.push({ k: 'slash', x: e.x, y: e.y - 60, t: 0 }); } }
      /* 공성: 길이 멀면 옆 성벽을 부숨 */
      if (e.smash != null) { if (grid[e.smash] !== 1) { e.smash = null; e.at = null; } else { e.at = ((e.at || 0) + dt * 1.2) % 1; G.whp[e.smash] -= (d.boss ? 200 : e.k === 'ox' ? 60 : 32) * dt; if (G.whp[e.smash] <= 0) breakWall(e.smash); continue; } }
      if (!e.tgt) { if (e.y < GY + 10) { e.tgt = [e.c, e.r]; } else { const nx = nextCell(e); if (!nx) { e.tgt = [e.c, Math.min(ROWS - 1, e.r + 1)]; } else e.tgt = nx;
          if (d.siege && !d.boss && e.r >= 1) { const down = idx(e.c, e.r + 1); if (e.r + 1 < ROWS && grid[down] === 1 && FLOW[idx(e.c, e.r)] > 6) { e.smash = down; e.tgt = null; continue; } } } }
      const tx = cx(e.tgt[0]), ty = cy(e.tgt[1]), ex = tx - e.x, ey = ty - e.y, ed = Math.hypot(ex, ey);
      if (ed < sp * dt + 1) { e.x = tx; e.y = ty; e.c = e.tgt[0]; e.r = e.tgt[1]; e.tgt = null; if (EXIT.some(([c, r]) => c === e.c && r === e.r)) { G.shr -= d.sd; G.st.leak++; e.dead = 2; burst(SHR.x, SHR.y - 60, '#a060ff', 12); snd('crash'); G.shake = .25; if (d.boss) { G.shr = 0; } } }
      else { e.x += ex / ed * sp * dt; e.y += ey / ed * sp * dt; e.ang = Math.atan2(ey, ex); }
    }
    /* 탑 */
    for (const i in G.tw) { const T = G.tw[i], D = TW[T.k]; const tx = cx(i % COLS), ty = cy((i / COLS) | 0); T.cd -= dt; if (T.cd > 0) continue; const rg = D.rng * (1 + .1 * (T.lv - 1));
      if (D.slow) { let n = 0; for (const e of G.en) if (!e.dead && !EN[e.k].fly && Math.hypot(e.x - tx, e.y - ty) < rg) { e.slow = .5; n++; } T.cd = D.rate; if (n) T.pulse = .3; continue; }
      let tg = null, bd = 1e9; for (const e of G.en) { if (e.dead || (EN[e.k].fly && !D.air)) continue; const dd2 = Math.hypot(e.x - tx, e.y - ty); if (dd2 > rg) continue; const prog = EN[e.k].fly ? -e.y : -(FLOW[idx(e.c, e.r)] || 0); if (-prog < bd) { bd = -prog; tg = e; } }
      if (tg) { T.cd = D.rate; T.ang = Math.atan2(tg.y - ty, tg.x - tx); G.pr.push({ x: tx, y: ty - (T.k === 'arrow' ? 80 : 40), tg, sp: T.k === 'cannon' ? 420 : 700, dmg: D.dmg * G.twK * (1 + .6 * (T.lv - 1)), k: T.k, splash: D.splash, r: 0 }); } }
    /* 처용 */
    p.cd -= dt; if (p.cd <= 0) { let tg = null, bd = p.range; for (const e of G.en) { if (e.dead) continue; const dd2 = Math.hypot(e.x - p.x, e.y - p.y); if (dd2 < bd) { bd = dd2; tg = e; } } if (tg) { p.cd = p.rate; G.pr.push({ x: p.x, y: p.y - 60, tg, sp: 620, dmg: p.dmg, k: 'fan', r: 0 }); p.at = 0; if (!p.moving) p.ang = Math.atan2(tg.y - p.y, tg.x - p.x); } }
    if (p.at != null) { p.at += dt * 2.2; if (p.at >= 1) p.at = null; }
    G.en = G.en.filter(e => !(e.dead && (e.dead === 2 || (e.dt = (e.dt || 0) + dt) > .5)));
    if (G.shr <= 0) { G.shr = 0; G.over = 'lose'; const b = G.en.find(e => EN[e.k].boss); log('보스', b ? Math.round(b.hp) + '/' + Math.round(b.max) : '-'); return; }
    if (!G.over && G.spawns.every(s => s.n <= 0) && !G.en.some(e => !e.dead)) endNight();
  }
  for (const q of G.pr) { const t = q.tg, tx = t.x, ty = t.y - 25, a = Math.atan2(ty - q.y, tx - q.x), s = q.sp * dt; q.r = a; if (Math.hypot(tx - q.x, ty - q.y) < s + 8 || t.dead) { if (!t.dead || q.splash) { if (q.splash) { for (const e of G.en) if (!e.dead && !EN[e.k].fly && Math.hypot(e.x - tx, e.y - ty) < q.splash) hurt(e, q.dmg, '#ffb070'); G.fx.push({ k: 'boom', x: tx, y: ty, t: 0 }); snd('boom'); } else { hurt(t, q.dmg); G.fx.push({ k: 'hit', x: tx, y: ty, t: 0 }); } } q.done = 1; } else { q.x += Math.cos(a) * s; q.y += Math.sin(a) * s; } }
  G.pr = G.pr.filter(q => !q.done);
  for (const f of G.fx) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; } } G.fx = G.fx.filter(f => f.t < (f.life || .6));
  for (const i in G.tw) if (G.tw[i].pulse > 0) G.tw[i].pulse -= dt;
  if (G.shake > 0) G.shake -= dt;
  if (BOT || window.__csBot) botTick(dt);
}
function endNight() { G.phase = 'card'; G.night++; const inc = 55 + G.night * 15; G.gold += inc; log('새벽', 'shr' + Math.round(G.shr) + ' +' + inc);
  for (let i = 0; i < grid.length; i++) if (grid[i] === 1) G.whp[i] = G.wallMax;
  if (G.night >= NIGHTS.length) { G.over = 'win'; return; } showCards(); }
function useDance() { if (G.dance < 1 || G.phase !== 'night') return; G.dance = 0; G.st.dance++; log('처용무'); snd('fix');
  for (let i = 0; i < grid.length; i++) if (grid[i] === 3) { grid[i] = 1; G.whp[i] = G.wallMax; } recalc(); if (!pathOK(FLOW)) { /* 막히면 되돌릴 칸 하나 */ for (let i = 0; i < grid.length && !pathOK(FLOW); i++) if (grid[i] === 1 && G.whp[i] === G.wallMax && !G.tw[i]) { grid[i] = 3; recalc(); } }
  for (const e of G.en) if (!e.dead && Math.hypot(e.x - G.p.x, e.y - G.p.y) < 340) { hurt(e, EN[e.k].boss ? 150 : 60, '#ffe27a'); e.slow = 2.5; } G.fx.push({ k: 'ring', x: G.p.x, y: G.p.y - 30, t: 0, life: .9 }); G.shake = .3; }

/* ---------- 카드: 조각 고르기 ---------- */
const BONUS = [
  { id: 'gold', n: '엽전 +60', f: () => G.gold += 60 }, { id: 'wall', n: '성벽 튼튼 +40%', f: () => { G.wallMax *= 1.4; } }, { id: 'tw', n: '모든 탑 위력 +25%', f: () => { G.twK *= 1.25; } }, { id: 'fan', n: '처용 공격 +40%', f: () => { G.p.dmg *= 1.4; } }
];
function showCards() {
  const keys = Object.keys(SHAPES); const offer = []; while (offer.length < 3) { const k = keys[(R() * keys.length) | 0]; if (!offer.some(o => o.s === k)) offer.push({ s: k, b: BONUS[(R() * BONUS.length) | 0] }); }
  G.offer = offer; const b = $('ovbox');
  b.innerHTML = '<h2>' + G.night + '번째 밤을 넘겼다</h2><p>성벽 조각 하나를 고르세요 (덤 하나 따라옴) · 엽전 +' + (55 + G.night * 15) + '</p><div class="cards">' + offer.map((o, i) => '<div class="card" data-i="' + i + '">' + shapeSvg(o.s) + '<b>' + SHN[o.s] + '</b><small>+ ' + o.b.n + '</small></div>').join('') + '</div>';
  $('ov').classList.add('on'); b.querySelectorAll('.card').forEach(el => el.onclick = () => pickCard(+el.dataset.i));
}
function shapeSvg(k) { const c = SHAPES[k], w = Math.max(...c.map(p => p[0])) + 1, h = Math.max(...c.map(p => p[1])) + 1, s = 12; return '<svg width="' + (w * s + 4) + '" height="' + (h * s + 4) + '" style="display:block;margin:0 auto">' + c.map(([x, y]) => '<rect x="' + (x * s + 2) + '" y="' + (y * s + 2) + '" width="' + (s - 1) + '" height="' + (s - 1) + '" rx="2" fill="#8a7a62" stroke="#3A2418" stroke-width="1.5"/>').join('') + '</svg>'; }
function pickCard(i) { const o = G.offer[i]; o.b.f(); G.pieces = [o.s, ['I2', 'I3'][(R() * 2) | 0]]; G.cur = 0; G.rotN = 0; G.st.cards++; log('조각', o.s + '+' + o.b.id); snd('card'); $('ov').classList.remove('on'); G.phase = 'day'; G.offer = null; updPieceBar(); prevHint(); }
function prevHint() { const nx = NIGHTS[G.night]; if (!nx) return; const names = ['왼쪽 문', '가운데 문', '오른쪽 문']; const s = {}; nx.forEach(([ei, k, n]) => { (s[names[ei]] = s[names[ei]] || []).push(EN[k].n + ' ' + n); }); hint('다음 밤 — ' + Object.entries(s).map(([k, v]) => k + ': ' + v.join(', ')).join(' / '), 7); }
function showEnd() { const w = G.over === 'win', st = G.st, sec = Math.round(G.t); const dn = G.dec.filter(d => d[1] !== '새벽' && d[1] !== '끝').length;
  try { const k = 'kzproto_cs_v1', o = JSON.parse(localStorage.getItem(k) || '{}'); o.plays = (o.plays || 0) + 1; if (w) o.wins = (o.wins || 0) + 1; localStorage.setItem(k, JSON.stringify(o)); } catch (e) {}
  $('ovbox').innerHTML = '<h2>' + (w ? '역신을 물리쳤다!' : '사당이 무너졌다') + '</h2><p>' + G.night + '번째 밤 · ' + Math.floor(sec / 60) + '분 ' + (sec % 60) + '초<br>조각 ' + st.pieces + ' · 탑 ' + st.towers + ' · 강화 ' + st.ups + ' · 무너진 칸 ' + st.broken + ' · 다시 쌓기 ' + st.fixes + ' · 처용무 ' + st.dance + '<br>내린 결정 ' + dn + '번 · 처치 ' + st.kills + ' · 사당에 닿음 ' + st.leak + '</p><button class="btn" id="again" style="width:100%">다시 하기</button>';
  $('ov').classList.add('on'); $('again').onclick = () => { $('ov').classList.remove('on'); newGame(); };
  window.CS_RESULT = { win: w, night: G.night, sec, st, dec: G.dec, shr: G.shr }; }

/* ---------- 입력 ---------- */
function wpos(ev) { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * VH - OY }; }
const cellAt = (x, y) => { const c = Math.floor(x / CS), r = Math.floor((y - GY) / CS); return c >= 0 && r >= 0 && c < COLS && r < ROWS ? [c, r] : null; };
let pd = null;
cv.addEventListener('pointerdown', ev => { if (!G || G.over || G.phase === 'card') return; const p = wpos(ev); cv.setPointerCapture(ev.pointerId); pd = { x0: p.x, y0: p.y }; if (G.phase === 'day' && G.pieces.length) setGhost(p); });
cv.addEventListener('pointermove', ev => { if (!pd) return; const p = wpos(ev); if (G.phase === 'day' && G.pieces.length) setGhost(p); });
cv.addEventListener('pointerup', ev => { if (!pd) return; const p = wpos(ev), d = pd; pd = null; tap(p, d); });
function curCells() { return rot(SHAPES[G.pieces[G.cur]], G.rotN); }
function setGhost(p) { const cells = curCells(), w = Math.max(...cells.map(q => q[0])) + 1, h = Math.max(...cells.map(q => q[1])) + 1; const c = Math.round(p.x / CS - w / 2), r = Math.round((p.y - 70 - GY) / CS - h / 2); G.ghost = { c, r, ok: canPlace(cells, c, r) !== false }; }
function tap(p, d) {
  if (G.phase === 'day' && G.pieces.length) { if (G.ghost && G.ghost.ok) { const k = G.pieces[G.cur]; if (place(curCells(), G.ghost.c, G.ghost.r)) { log('조각 놓기', k); G.pieces.splice(G.cur, 1); G.cur = 0; G.rotN = 0; G.ghost = null; updPieceBar(); if (G.tut === 1 && !G.pieces.length) { G.tut = 2; hint('성벽을 누르면 그 위에 망루·화포를 세워요. 다 되면 밤 맞이', 6); } } } return; }
  const cl = cellAt(p.x, p.y + 10); if (!cl) { movP(p); return; } const i = idx(cl[0], cl[1]);
  if (grid[i] === 1) { openWall(i); return; }
  if (grid[i] === 3) { if (G.gold < 10) { hint('엽전이 모자랍니다', 2); return; } G.gold -= 10; G.p.fix = i; G.p.ft = 0; G.p.tx = cx(cl[0]); G.p.ty = cy(cl[1]) + 20; log('처용 보냄', '쌓기'); closeCtx(); return; }
  movP(p);
}
function movP(p) { G.p.tx = Math.max(30, Math.min(690, p.x)); G.p.ty = Math.max(150, Math.min(1200, p.y)); G.p.fix = null; if (G.phase === 'night' && (G.t - (G.lastMv || -9)) > 2) { log('처용 이동'); G.lastMv = G.t; } closeCtx(); }
function closeCtx() { const c = $('ctx'); c.style.display = 'none'; c.innerHTML = ''; G && (G.sel = null); }
function ctxBtns(list) { const c = $('ctx'); c.innerHTML = ''; c.style.display = 'flex'; for (const [t, f, dis] of list) { const b = document.createElement('button'); b.className = 'btn sub' + (dis ? ' dis' : ''); b.textContent = t; b.onclick = e => { e.stopPropagation(); if (!dis) f(); }; c.appendChild(b); } }
function buildTw(i, k) { if (G.tw[i] || G.gold < TW[k].cost) return false; G.gold -= TW[k].cost; G.tw[i] = { k, lv: 1, cd: 0, ang: Math.PI / 2 }; G.st.towers++; log('탑', k); snd('place'); burst(cx(i % COLS), cy((i / COLS) | 0) - 30, '#ffe7a0', 10); return true; }
function upTw(i) { const T = G.tw[i]; if (!T || T.lv >= 3) return false; const c = Math.round(TW[T.k].cost * (.7 + T.lv * .5)); if (G.gold < c) return false; G.gold -= c; T.lv++; G.st.ups++; log('강화', T.k + T.lv); snd('fix'); G.fx.push({ k: 'pillar', x: cx(i % COLS), y: cy((i / COLS) | 0), t: 0, life: .5 }); return true; }
function openWall(i) { G.sel = i; const T = G.tw[i]; if (!T) ctxBtns(Object.keys(TW).map(k => [TW[k].n + ' ' + TW[k].cost, () => { buildTw(i, k); closeCtx(); }, G.gold < TW[k].cost]).concat([['닫기', closeCtx]]));
  else { const c = Math.round(TW[T.k].cost * (.7 + T.lv * .5)); ctxBtns([[T.lv >= 3 ? TW[T.k].n + ' 최고' : '강화 ' + c, () => { upTw(i); closeCtx(); }, T.lv >= 3 || G.gold < c], ['닫기', closeCtx]]); } }
function updPieceBar() { const t = $('tals'); t.innerHTML = ''; if (!G || G.phase !== 'day') return; G.pieces.forEach((k, i) => { const b = document.createElement('div'); b.className = 'tal' + (i === G.cur ? ' sel' : ''); b.style.background = '#F4E9D2'; b.style.width = '56px'; b.style.height = '56px'; b.innerHTML = shapeSvg(k); b.onclick = () => { G.cur = i; G.rotN = 0; updPieceBar(); }; t.appendChild(b); });
  if (G.pieces.length) { const r = document.createElement('button'); r.className = 'btn sub'; r.textContent = '돌리기'; r.onclick = () => { G.rotN = (G.rotN + 1) % 4; if (G.ghost) G.ghost.ok = canPlace(curCells(), G.ghost.c, G.ghost.r) !== false; }; t.appendChild(r); } }
$('go').onclick = () => { if (!G) return; if (G.phase === 'day') startNight(); else if (G.phase === 'night') useDance(); };
$('start').onclick = () => { $('title').style.display = 'none'; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} newGame(); };

/* ---------- 그리기 ---------- */
const PROPS = []; (function () { seed = 23; for (let i = 0; i < 26; i++) { const x = rr(10, 710), y = rr(1100, 1270); if (Math.hypot(x - SHR.x, y - SHR.y) < 170) continue; PROPS.push({ x, y, k: R() < .5 ? 'grass_a' : 'pine', h: 0 }); } PROPS.forEach(p => p.h = p.k === 'pine' ? 100 : 26); PROPS.push({ x: 120, y: 1235, k: 'house_a', h: 110 }, { x: 600, y: 1240, k: 'house_b', h: 110 }, { x: 250, y: 1150, k: 'lantern', h: 50 }, { x: 470, y: 1150, k: 'lantern', h: 50 }); seed = SEED0; })();
function mkGround() { const c = document.createElement('canvas'); c.width = W; c.height = VH; const g = c.getContext('2d'); const t = IM['img/ground/ui5_village.webp']; if (ok(t)) { for (let y = 0; y < VH; y += 256) for (let x = 0; x < W; x += 256) g.drawImage(t, x, y, 256, 256); } else { g.fillStyle = '#6a9a43'; g.fillRect(0, 0, W, VH); }
  g.translate(0, OY); g.fillStyle = 'rgba(217,181,122,.45)'; g.fillRect(0, GY, W, ROWS * CS); g.strokeStyle = 'rgba(90,60,30,.12)'; g.lineWidth = 1; for (let c = 0; c <= COLS; c++) { g.beginPath(); g.moveTo(c * CS, GY); g.lineTo(c * CS, GY + ROWS * CS); g.stroke(); } for (let r = 0; r <= ROWS; r++) { g.beginPath(); g.moveTo(0, GY + r * CS); g.lineTo(W, GY + r * CS); g.stroke(); }
  g.fillStyle = '#d9b57a'; g.beginPath(); g.ellipse(SHR.x, SHR.y + 10, 150, 80, 0, 0, 7); g.fill(); GROUND = c; }
function drawWall(i, broken) { const c = i % COLS, r = (i / COLS) | 0, x = c * CS, y = GY + r * CS;
  if (broken) { ctx.fillStyle = 'rgba(80,60,40,.35)'; ctx.fillRect(x + 4, y + 20, CS - 8, CS - 20); ctx.fillStyle = '#8a7a62'; for (let k = 0; k < 5; k++) { const a = (i * 7 + k * 13) % 40; ctx.beginPath(); ctx.arc(x + 10 + a, y + 30 + (k * 9) % 22, 6, 0, 7); ctx.fill(); } const pul = .5 + .5 * Math.sin(G.t * 7); ctx.strokeStyle = 'rgba(255,240,180,' + (.4 + .5 * pul) + ')'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.strokeRect(x + 3, y + 3, CS - 6, CS - 6); ctx.setLineDash([]); return; }
  const up = (r > 0 && grid[idx(c, r - 1)] === 1); const H2 = 34;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + 2, y + CS - 6, CS - 2, 8);
  ctx.fillStyle = '#7d6c55'; ctx.fillRect(x, y + (up ? 0 : 14) - H2 + 34, CS, CS - (up ? 0 : 14)); /* 앞면 */
  ctx.fillStyle = '#a8977a'; ctx.fillRect(x, y - H2 + 34 + (up ? 0 : 14) - 14, CS, 16); /* 윗면 */
  ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + (up ? 0 : 14) - 14 + 34 - H2, CS - 2, CS - (up ? 0 : 14) + 14 - 2);
  ctx.strokeStyle = 'rgba(58,36,24,.45)'; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { const yy = y + 24 + k * 13; ctx.beginPath(); ctx.moveTo(x + 2, yy); ctx.lineTo(x + CS - 2, yy); ctx.stroke(); const off = k % 2 ? 15 : 30; ctx.beginPath(); ctx.moveTo(x + off, yy); ctx.lineTo(x + off, yy + 13); ctx.stroke(); }
  /* 여장(성가퀴) */ if (!up) { ctx.fillStyle = '#b9a888'; for (let k = 0; k < 3; k++) { ctx.fillRect(x + 4 + k * 19, y - 2, 14, 10); ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 4 + k * 19, y - 2, 14, 10); } }
  if (G.whp[i] < G.wallMax * .7 && G.phase === 'night') { ctx.fillStyle = '#3A2418'; ctx.fillRect(x + 8, y - 10, CS - 16, 6); ctx.fillStyle = G.whp[i] < G.wallMax * .35 ? '#E0482F' : '#F5B731'; ctx.fillRect(x + 9, y - 9, (CS - 18) * Math.max(0, G.whp[i] / G.wallMax), 4); }
}
function txt(s, x, y, col, sz) { ctx.font = '900 ' + (sz || 16) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#3A2418'; ctx.strokeText(s, x, y); ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y); }
function render() {
  ctx.setTransform(SC * DPR, 0, 0, SC * DPR, 0, 0); if (!GROUND && ok(IM['img/ground/ui5_village.webp'])) mkGround(); if (GROUND) ctx.drawImage(GROUND, 0, 0); else { ctx.fillStyle = '#6a9a43'; ctx.fillRect(0, 0, W, VH); }
  ctx.translate(0, OY); const sh = G && G.shake > 0 ? G.shake * 14 : 0; if (sh) ctx.translate(rr(-sh, sh), rr(-sh, sh)); if (!G) return;
  /* 좀비가 걸을 길(흐름) 표시 */
  if (FLOW) { for (const [c0, r0] of ENTR) { let c = c0, r = r0, n = 0; ctx.strokeStyle = G.phase === 'day' ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.25)'; ctx.lineWidth = 4; ctx.setLineDash([10, 10]); ctx.lineDashOffset = -G.t * 30; ctx.beginPath(); ctx.moveTo(cx(c), GY - 40); ctx.lineTo(cx(c), cy(r)); while (n++ < 200) { const nx = nextCell({ c, r }); if (!nx) break; c = nx[0]; r = nx[1]; ctx.lineTo(cx(c), cy(r)); } ctx.stroke(); ctx.setLineDash([]); } }
  /* 문 + 다음 밤 */
  ENTR.forEach(([c], ei) => { drawPic('sprites/gate.png', cx(c), GY + 6, 80); if (G.phase === 'day') { const items = (NIGHTS[G.night] || []).filter(s => s[0] === ei); let x = cx(c) - (items.length - 1) * 22; for (const [, k, n] of items) { ctx.fillStyle = 'rgba(27,34,56,.88)'; ctx.strokeStyle = EN[k].boss ? '#E0482F' : '#F5B731'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, 40, 20, 0, 7); ctx.fill(); ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.arc(x, 40, 18, 0, 7); ctx.clip(); drawChar(k, x, 40 + (k === 'boss' ? 34 : 18), { t: 0, h: k === 'boss' ? 64 : 36 }); ctx.restore(); txt('' + n, x + 13, 62, '#fff', 14); x += 44; } } });
  /* 성벽·탑·인물 깊이 순서 */
  const L = [];
  for (let i = 0; i < grid.length; i++) { const v = grid[i], r = (i / COLS) | 0; if (v === 1) L.push([cy(r) + 25, () => drawWall(i)]); else if (v === 3) L.push([cy(r) - 30, () => drawWall(i, 1)]); else if (v === 2) L.push([cy(r) + 20, () => drawPic('sprites/props/rock_b.png', cx(i % COLS), cy(r) + 22, 46)]); }
  for (const i in G.tw) { const T = G.tw[i], D = TW[T.k], x = cx(i % COLS), y = cy((i / COLS) | 0); L.push([y + 26, () => { const s = 1 + .12 * (T.lv - 1); if (T.pulse > 0) { ctx.strokeStyle = 'rgba(120,200,255,' + T.pulse * 2 + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, D.rng, D.rng * .5, 0, 0, 7); ctx.stroke(); } drawPic(D.src, x, y + 6, D.h * s); if (T.k === 'cannon') { const b = IM['sprites/tower_cannon_barrel.png']; if (ok(b)) { ctx.save(); ctx.translate(x, y - 28 * s); ctx.rotate(T.ang); const bw = 44 * s, bh = bw * b.naturalHeight / b.naturalWidth; ctx.drawImage(b, -bw * .3, -bh / 2, bw, bh); ctx.restore(); } } for (let k = 0; k < T.lv; k++) txt('★', x - (T.lv - 1) * 7 + k * 14, y + 26, '#F5B731', 13); if (G.sel == i) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, D.rng, D.rng * .5, 0, 0, 7); ctx.stroke(); } }]); }
  for (const pr of PROPS) L.push([pr.y, () => drawPic('sprites/props/' + pr.k + '.png', pr.x, pr.y, pr.h)]);
  L.push([SHR.y, () => drawPic('sprites/shrine.png', SHR.x, SHR.y, 180)]);
  for (const e of G.en) L.push([e.y + (EN[e.k].fly ? 200 : 0), () => drawEnemy(e)]);
  L.push([G.p.y, () => drawP()]);
  L.sort((a, b) => a[0] - b[0]); for (const [, f] of L) f();
  /* 놓을 조각 미리보기 */
  if (G.phase === 'day' && G.pieces.length && G.ghost) { const cells = curCells(); for (const [x, y] of cells) { const c = G.ghost.c + x, r = G.ghost.r + y; ctx.fillStyle = G.ghost.ok ? 'rgba(124,255,154,.45)' : 'rgba(224,72,47,.45)'; ctx.fillRect(c * CS + 2, GY + r * CS + 2, CS - 4, CS - 4); ctx.strokeStyle = G.ghost.ok ? '#7CFF9A' : '#E0482F'; ctx.lineWidth = 3; ctx.strokeRect(c * CS + 2, GY + r * CS + 2, CS - 4, CS - 4); }
    if (G.ghost.ok) { const L2 = canPlace(cells, G.ghost.c, G.ghost.r), L0 = pathLenSum(FLOW); txt('길 ' + (L2 - L0 >= 0 ? '+' : '') + (L2 - L0) + '칸', cx(G.ghost.c) + 30, GY + G.ghost.r * CS - 12, L2 > L0 ? '#7CFF9A' : '#fff', 20); } }
  for (const q of G.pr) { const i = IM[q.k === 'fan' ? 'img/fx/proj_fan.webp' : 'img/fx/proj_arrow.webp']; if (q.k === 'cannon') { ctx.fillStyle = '#2a211c'; ctx.beginPath(); ctx.arc(q.x, q.y, 8, 0, 7); ctx.fill(); } else if (ok(i)) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r + (q.k === 'fan' ? G.t * 14 : 0)); ctx.drawImage(i, -16, -16, 32, 32); ctx.restore(); } }
  for (const f of G.fx) {
    if (f.k === 'p') { ctx.globalAlpha = 1 - f.t / f.life; ctx.fillStyle = f.col; ctx.fillRect(f.x - 3, f.y - 3, 6, 6); ctx.globalAlpha = 1; }
    else if (f.k === 'hit' || f.k === 'dust') { f.life = f.k === 'dust' ? .6 : .3; const i = IM['img/fx/vfx_dust.webp'], s = f.k === 'dust' ? 90 : 36; ctx.globalAlpha = 1 - f.t / f.life; if (ok(i)) ctx.drawImage(i, f.x - s / 2, f.y - s / 2, s, s); ctx.globalAlpha = 1; }
    else if (f.k === 'boom') { f.life = .4; const i = IM['img/fx/vfx_explode.webp']; ctx.globalAlpha = 1 - f.t / .4; if (ok(i)) ctx.drawImage(i, f.x - 50, f.y - 60, 100, 100); ctx.globalAlpha = 1; }
    else if (f.k === 'slash') { f.life = .6; const i = IM['img/fx/vfx_soul.webp']; ctx.globalAlpha = 1 - f.t / .6; if (ok(i)) ctx.drawImage(i, f.x - 90, f.y - 90, 180, 180); ctx.globalAlpha = 1; }
    else if (f.k === 'pillar') { ctx.fillStyle = 'rgba(255,230,140,' + (1 - f.t / .5) * .6 + ')'; ctx.fillRect(f.x - 14, f.y - 160, 28, 160); }
    else if (f.k === 'ring') { const k = f.t / .9; ctx.strokeStyle = 'rgba(255,226,122,' + (1 - k) + ')'; ctx.lineWidth = 14 * (1 - k) + 2; ctx.beginPath(); ctx.ellipse(f.x, f.y, 340 * k, 170 * k, 0, 0, 7); ctx.stroke(); }
    else if (f.k === 'coin') { ctx.globalAlpha = 1 - f.t / .6; ctx.fillStyle = '#F5B731'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y - f.t * 50, 7, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; } }
  if (G.phase === 'night') { ctx.fillStyle = 'rgba(20,20,60,.16)'; ctx.fillRect(0, -OY, W, VH); }
  const sw = 150; ctx.fillStyle = '#3A2418'; ctx.fillRect(SHR.x - sw / 2 - 2, SHR.y - 204, sw + 4, 14); ctx.fillStyle = G.shr < 35 ? '#E0482F' : '#3FB89A'; ctx.fillRect(SHR.x - sw / 2, SHR.y - 202, sw * G.shr / G.shrMax, 10);
}
function drawEnemy(e) { const d = EN[e.k], alpha = e.dead ? Math.max(0, 1 - (e.dt || 0) * 2) : 1; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + (d.fly ? 40 : 0), d.r * 1.2, d.r * .5, 0, 0, 7); ctx.fill();
  const tint = e.hitT > 0 ? 'rgba(255,255,255,.7)' : e.slow > 0 ? 'rgba(120,180,255,.35)' : null;
  drawChar(e.k, e.x, e.y, { t: e.t, anim: e.smash != null ? 'atk' : null, at: e.smash != null ? e.at : null, ang: e.smash != null ? Math.PI / 2 : e.ang, alpha, tint, h: d.boss ? 170 : null, sc: d.boss ? 1 : 1.3 });
  if (!e.dead && e.hp < e.max) { const w = d.boss ? 90 : 30, y = e.y - (d.boss ? 170 : d.fly ? 60 : 70); ctx.fillStyle = '#3A2418'; ctx.fillRect(e.x - w / 2 - 1, y - 1, w + 2, 6); ctx.fillStyle = '#E0482F'; ctx.fillRect(e.x - w / 2, y, w * e.hp / e.max, 4); } }
function drawP() { const p = G.p; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 20, 8, 0, 0, 7); ctx.fill(); if (p.fix != null && p.ft > 0) { ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(p.x, p.y - 140, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, p.ft / .8)); ctx.stroke(); }
  drawChar('player', p.x, p.y, { t: G.t, anim: p.at != null ? 'atk' : p.moving ? null : 'idle', at: p.at, ang: p.ang }); }
function hud() { if (!G) return; const nt = G.phase === 'night' ? (G.night + 1) + '밤' : G.phase === 'day' ? (G.night + 1) + '낮' : '새벽'; /*hud*/
  $('hud').innerHTML = '<div class="pill"><span class="bar" style="width:64px"><i style="width:' + Math.max(0, G.shr / G.shrMax * 100) + '%"></i></span></div><div class="pill" style="color:#F5B731">엽전 ' + Math.floor(G.gold) + '</div><div class="pill">' + nt + ' / ' + NIGHTS.length + '</div><div class="pill">길 ' + (FLOW ? Math.round(pathLenSum(FLOW) / 3) : 0) + '칸</div>';
  const go = $('go'); if (G.phase === 'day') { go.textContent = '밤 맞이'; go.classList.toggle('dis', G.pieces.length > 0); } else if (G.phase === 'night') { go.textContent = '처용무 ' + Math.floor(G.dance * 100) + '%'; go.classList.toggle('dis', G.dance < 1); } else go.classList.add('dis'); }

/* ---------- 시험 봇 ---------- */
let botT = 0;
function bestPlace(k) { let best = null, bl = -1; for (let n = 0; n < 4; n++) { const cells = rot(SHAPES[k], n); for (let r = 1; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) { const L = canPlace(cells, c, r); if (L === false) continue; const sc = DUMB ? R() : L + R() * .5; if (sc > bl) { bl = sc; best = [cells, c, r, n]; } } } return best; }
function botTick(dt) {
  botT -= dt; if (botT > 0) return; botT = .4;
  if (G.phase === 'card') { if (G.offer) { let i = 0; if (!DUMB) { let bl = -1; G.offer.forEach((o, j) => { const b = bestPlace(o.s); const L = b ? canPlace(b[0], b[1], b[2]) : 0; if (L > bl) { bl = L; i = j; } }); } pickCard(i); } return; }
  if (G.phase === 'day') { while (G.pieces.length) { const b = bestPlace(G.pieces[0]); if (b) { place(b[0], b[1], b[2]); log('조각 놓기', G.pieces[0]); } G.pieces.shift(); }
    /* 탑: 길 옆 성벽에 */
    const near = []; for (let i = 0; i < grid.length; i++) { if (grid[i] !== 1 || G.tw[i]) continue; const c = i % COLS, r = (i / COLS) | 0; let n = 0; for (let yy = -2; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) { const cc = c + xx, rr2 = r + yy; if (cc < 0 || rr2 < 0 || cc >= COLS || rr2 >= ROWS) continue; if (FLOW[idx(cc, rr2)] >= 0) n++; } near.push([DUMB ? R() : n, i]); } near.sort((a, b) => b[0] - a[0]);
    const nx = NIGHTS[G.night] || [], air = nx.some(s => s[1] === 'crow'); let guard = 0;
    while (guard++ < 20) { const have = Object.values(G.tw); const want = air && have.filter(t => t.k === 'arrow').length < 3 ? 'arrow' : have.length % 3 === 1 ? 'cannon' : have.length % 5 === 4 ? 'lady' : 'arrow';
      const up = !DUMB && have.length >= 4 ? Object.keys(G.tw).find(i => G.tw[i].lv < 2) : null;
      if (up && G.gold >= TW[G.tw[up].k].cost * 1.2 + 10 && R() < .5) { if (!upTw(up)) break; continue; }
      if (!near.length || G.gold < TW[want].cost) break; const [, i] = near.shift(); if (G.tw[i]) continue; buildTw(i, want); }
    G.p.tx = 360; G.p.ty = 1000; startNight(); return; }
  if (G.phase === 'night') { if (G.dance >= 1 && grid.filter(v => v === 3).length >= 3) { useDance(); return; }
    if (!DUMB && G.p.fix == null && G.gold >= 10) { let bi = -1, bs = -1; for (let i = 0; i < grid.length; i++) if (grid[i] === 3) { const s = (i / COLS) | 0; if (s > bs) { bs = s; bi = i; } } if (bi >= 0) { G.gold -= 10; G.p.fix = bi; G.p.ft = 0; G.p.tx = cx(bi % COLS); G.p.ty = cy((bi / COLS) | 0) + 20; log('처용 보냄', '쌓기'); } } }
}
let last = performance.now();
function loop(now) { const real = Math.min(.05, (now - last) / 1000); last = now; if (G) { const st = window.__csFast || (FAST > 1 ? FAST : 1); for (let i = 0; i < st; i++) update(real); } render(); hud(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
window.CS = { scr: (x, y) => { const r = cv.getBoundingClientRect(); return { x: r.left + x / W * r.width, y: r.top + (y + OY) / VH * r.height }; }, get G() { return G; }, grid: () => grid, newGame, bestPlace, place, cx, cy, COLS };
if (BOT || Q.has('auto')) { $('title').style.display = 'none'; newGame(); }
})();








