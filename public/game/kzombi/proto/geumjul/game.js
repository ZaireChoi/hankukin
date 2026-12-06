/* 금줄 결계 — 시제품 A (GD1). 본 게임과 분리. 저장 키 kzproto_gj_v1 */
(() => {
'use strict';
const W = 720, H = 1280, AS = '../../'; let VH = 1280, OY = 0;
const Q = new URLSearchParams(location.search);
const BOT = Q.has('bot'), DUMB = Q.get('bot') === '2', FAST = +(Q.get('fast') || 1), SEED0 = +(Q.get('seed') || 7);
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = id => document.getElementById(id);
let SC = 1, DPR = Math.min(2, window.devicePixelRatio || 1);
function fit() {
  const vw = innerWidth, vh = innerHeight; VH = Math.max(H, Math.min(1700, Math.round(W * vh / vw))); OY = VH - H; SC = Math.min(vw / W, vh / VH); GROUND = null;
  cv.style.width = Math.round(W * SC) + 'px'; cv.style.height = Math.round(VH * SC) + 'px';
  cv.width = Math.round(W * SC * DPR); cv.height = Math.round(VH * SC * DPR);
}
addEventListener('resize', () => fit());

/* ---------- 난수 ---------- */
let seed = SEED0; const R = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const rr = (a, b) => a + R() * (b - a);

/* ---------- 그림 ---------- */
const IM = {}, MAN = {};
function im(src) { if (IM[src]) return IM[src]; const i = new Image(); i.src = AS + src; IM[src] = i; return i; }
const ok = i => i && i.complete && i.naturalWidth > 0;
const SPK = { player: 'player', peasant: 'peasant', zdog: 'zdog', cutter: 'zsword', ghost: 'yangban', crow: 'zcrow', ox: 'zox', boss: 'yeoksin', dok: 'dokkaebi' };
fetch(AS + 'sprites/manifest.json').then(r => r.json()).then(m => { Object.assign(MAN, m); for (const k in SPK) { const s = MAN[SPK[k]]; if (!s) continue; im('sprites/' + s.src); if (s.anims) for (const a of ['atk', 'idle', 'die']) if (s.anims[a]) im('sprites/' + s.anims[a].src); } }).catch(() => {});
['sprites/tur_general.png', 'sprites/tur_lady.png', 'sprites/guard_phoenix.png', 'sprites/shrine.png', 'sprites/props/pine.png', 'sprites/props/grass_a.png', 'sprites/props/grass_b.png', 'sprites/props/rock_a.png', 'sprites/props/rock_b.png', 'sprites/props/haystack.png', 'sprites/props/house_a.png', 'sprites/props/house_b.png', 'sprites/props/fence.png', 'sprites/props/lantern.png', 'img/ground/ui5_village.webp', 'img/fx/proj_fan.webp', 'img/fx/vfx_fire.webp', 'img/fx/vfx_zap.webp', 'img/fx/vfx_explode.webp', 'img/fx/vfx_holy.webp', 'img/fx/vfx_ice.webp', 'img/fx/vfx_soul.webp', 'img/fx/vfx_dust.webp', 'img/fx/proj_yukdo.webp'].forEach(im);
const TINT = {};
function tinted(src, col) { const k = src + col; if (TINT[k]) return TINT[k]; const i = IM[src]; if (!ok(i)) return null; const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); TINT[k] = c; return c; }
/* 8방향 걷기 그림: 열 = 칸, 줄 = 방향(아래쪽부터 45도씩) */
function drawChar(key, x, y, o) {
  const s = MAN[SPK[key]]; if (!s) { ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(x, y - 20, 14, 0, 7); ctx.fill(); return; }
  const an = o.anim && s.anims && s.anims[o.anim] ? s.anims[o.anim] : (s.anims && s.anims.walk) || s;
  const src = 'sprites/' + an.src; let img = o.tint ? tinted(src, o.tint) : IM[src];
  if (!img || (img instanceof Image && !ok(img))) { if (an !== s) { img = IM['sprites/' + s.src]; if (!ok(img)) return; } else return; }
  const FR = an.frames || s.frames || 1, cell = s.cell, iw = img.width || img.naturalWidth, cs = iw / FR;
  const f = o.at != null ? Math.min(FR - 1, Math.floor(o.at * FR)) : Math.floor((o.t || 0) * 9) % FR;
  const dirs = s.dirs || 1, row = dirs > 1 ? ((Math.round(((o.ang || Math.PI / 2) * 180 / Math.PI - 90) / 45) % 8) + 8) % 8 : 0;
  const hh = (o.h || s.height) * (o.sc || 1), k = hh / (cell * (s.ch || .62)), w = cell * k;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  ctx.drawImage(img, f * cs, row * cs, cs, cs, x - w * s.anchorX, y - w * s.anchorY, w, w); ctx.restore();
}
function drawPic(src, x, y, h, ay) { const i = IM[src]; if (!ok(i)) return; const w = i.naturalWidth * h / i.naturalHeight; ctx.drawImage(i, x - w / 2, y - h * (ay || .95), w, h); }
function drawSheet1(src, x, y, h) { const i = IM[src]; if (!ok(i)) return; const ww = i.naturalWidth * h / i.naturalHeight; ctx.drawImage(i, x - ww / 2, y - h * .92, ww, h); }

/* ---------- 소리 (파일 없이) ---------- */
let AC = null, mute = Q.has('mute');
function snd(type) {
  if (mute || BOT) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
  const P = { tie: [520, 260, .18, 'triangle', .22], snap: [180, 60, .22, 'sawtooth', .18], hit: [300, 120, .06, 'square', .05], coin: [880, 1320, .1, 'sine', .1], build: [140, 90, .15, 'square', .2], boss: [90, 40, .8, 'sawtooth', .25], win: [523, 1046, .6, 'triangle', .25], card: [660, 990, .12, 'triangle', .15], ring: [700, 1400, .5, 'sine', .2] }[type] || [440, 440, .1, 'sine', .1];
  o.type = P[3]; o.frequency.setValueAtTime(P[0], t); o.frequency.exponentialRampToValueAtTime(P[1], t + P[2]); g.gain.setValueAtTime(P[4], t); g.gain.exponentialRampToValueAtTime(.001, t + P[2]); o.start(t); o.stop(t + P[2] + .02);
}

/* ---------- 지도 ---------- */
const SHR = { x: 360, y: 1130 };
const PATHS = [
  [[110, -40], [100, 200], [150, 420], [215, 640], [270, 830], [330, 990], [360, 1090]],
  [[360, -40], [395, 220], [325, 450], [385, 680], [350, 880], [360, 1090]],
  [[615, -40], [630, 230], [560, 460], [505, 680], [440, 860], [390, 1000], [360, 1090]]
];
const ROPE_MAX = 250, ROPE_FREE = 0;
function pathLen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
const PL = PATHS.map(pathLen);
function pathAt(pi, d) { const P = PATHS[pi]; for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= L || i === P.length - 1) { const k = Math.max(0, Math.min(1, d / L)); return { x: P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, y: P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k, a: Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]) }; } d -= L; } const e = P[P.length - 1]; return { x: e[0], y: e[1], a: Math.PI / 2 }; }
function distSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1; let t = ((px - ax) * dx + (py - ay) * dy) / L; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - dx * t, py - ay - dy * t); }
function distPath(x, y) { let m = 1e9; for (const P of PATHS) for (let i = 1; i < P.length; i++) m = Math.min(m, distSeg(x, y, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1])); return m; }
function segX(a, b, c, d) { const cr = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); const d1 = cr(c, d, a), d2 = cr(c, d, b), d3 = cr(a, b, c), d4 = cr(a, b, d); return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)); }
/* 지맥 자리 */
const NODES = [];
(function mkNodes() {
  const L = [[40, 300], [245, 300], [490, 300], [690, 320], [60, 480, 1], [255, 470], [450, 485], [660, 470], [270, 575], [445, 580], [95, 660], [300, 665], [445, 690, 1], [625, 650], [160, 800], [590, 790, 1], [225, 960], [500, 950], [255, 1045], [465, 1045]];
  L.forEach((p, i) => NODES.push({ x: p[0], y: p[1], id: i, stake: null, rock: !!p[2] }));
})();const PROPS = [];
(function mkProps() {
  seed = 23;
  for (let i = 0; i < 70; i++) { const x = rr(10, 710), y = rr(120, 1270); if (distPath(x, y) < 50 || NODES.some(n => Math.hypot(n.x - x, n.y - y) < 46) || Math.hypot(x - SHR.x, y - SHR.y) < 170) continue; const r = R(); PROPS.push({ x, y, k: r < .3 ? 'pine' : r < .7 ? (R() < .5 ? 'grass_a' : 'grass_b') : r < .8 ? 'rock_b' : r < .9 ? 'haystack' : 'fence', h: r < .3 ? rr(90, 120) : r < .7 ? 26 : r < .8 ? 34 : 50 }); }
  PROPS.push({ x: 160, y: 1230, k: 'house_a', h: 120 }, { x: 570, y: 1235, k: 'house_b', h: 120 }, { x: 250, y: 1150, k: 'lantern', h: 50 }, { x: 470, y: 1150, k: 'lantern', h: 50 });
  seed = SEED0;
})();
let GROUND = null; fit();
function mkGround() {
  const c = document.createElement('canvas'); c.width = W; c.height = VH; const g = c.getContext('2d');
  const t = IM['img/ground/ui5_village.webp'];
  if (ok(t)) { const s = 256; for (let y = 0; y < VH; y += s) for (let x = 0; x < W; x += s) g.drawImage(t, x, y, s, s); } else { g.fillStyle = '#6a9a43'; g.fillRect(0, 0, W, H); }
  g.translate(0, OY); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [w, col] of [[74, 'rgba(90,60,30,.55)'], [62, '#d9b57a'], [40, '#e6c68f']]) { g.strokeStyle = col; g.lineWidth = w; for (const P of PATHS) { g.beginPath(); g.moveTo(P[0][0], -OY - 40); P.forEach(p => g.lineTo(p[0], p[1])); g.stroke(); } }
  g.fillStyle = 'rgba(120,80,40,.18)'; for (let i = 0; i < 260; i++) { const P = PATHS[i % 3], d = R() * PL[i % 3]; const p = pathAt(i % 3, d); g.beginPath(); g.arc(p.x + rr(-22, 22), p.y + rr(-22, 22), rr(2, 5), 0, 7); g.fill(); }
  /* 사당 마당 */
  g.fillStyle = '#d9b57a'; g.beginPath(); g.ellipse(SHR.x, SHR.y + 10, 150, 80, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(90,60,30,.4)'; g.lineWidth = 6; g.stroke();
  GROUND = c;
}

/* ---------- 상태 ---------- */
const TALS = {
  fire: { n: '불', c: '#E0482F', d: '줄에 닿은 좀비를 태운다' },
  water: { n: '물', c: '#3E8BEA', d: '줄 둘레 좀비가 느려지고 줄이 질겨진다' },
  dark: { n: '저승', c: '#3a2a55', d: '원귀를 막고 크게 태운다' },
  thunder: { n: '번개', c: '#F5B731', d: '줄 둘레 좀비 셋에게 벼락' }
};
const EN = {
  peasant: { n: '역병 백성', hp: 50, sp: 40, rd: 8, sd: 5, g: 1, r: 13 },
  zdog: { n: '좀비 들개', hp: 28, sp: 96, rd: 6, sd: 3, g: 1, r: 11 },
  cutter: { n: '칼잡이 좀비', hp: 120, sp: 44, rd: 34, sd: 8, g: 6, r: 13, cut: 1 },
  ghost: { n: '원귀', hp: 80, sp: 42, rd: 8, sd: 8, g: 5, r: 13, ghost: 1 },
  crow: { n: '좀비 까마귀', hp: 24, sp: 78, rd: 0, sd: 4, g: 1, r: 10, fly: 1 },
  ox: { n: '좀비 황소', hp: 520, sp: 26, rd: 24, sd: 25, g: 16, r: 20 },
  boss: { n: '역신', hp: 2450, sp: 30, rd: 60, sd: 999, g: 0, r: 24, boss: 1 }
};
/* 밤 구성: [길, 종류, 수, 간격] */
const NIGHTS = [
  [[1, 'peasant', 12, 1.2], [0, 'peasant', 7, 1.7], [1, 'zdog', 4, 1]],
  [[0, 'peasant', 12, 1], [0, 'zdog', 8, .8], [2, 'peasant', 12, 1], [1, 'peasant', 8, 1.4]],
  [[1, 'peasant', 14, .9], [1, 'cutter', 4, 3.5], [2, 'zdog', 12, .6], [0, 'peasant', 12, 1], [2, 'peasant', 8, 1.2]],
  [[0, 'ghost', 8, 2.2], [0, 'peasant', 12, .9], [2, 'crow', 12, 1.1], [2, 'peasant', 10, 1], [1, 'cutter', 4, 3.5], [1, 'peasant', 10, 1]],
  [[0, 'peasant', 16, .7], [1, 'peasant', 16, .7], [2, 'peasant', 16, .7], [1, 'ox', 2, 8], [0, 'zdog', 10, .6], [2, 'cutter', 5, 3], [1, 'ghost', 6, 2.4], [0, 'crow', 10, 1.1]],
  [[1, 'boss', 1, 1], [1, 'peasant', 16, 1.1], [0, 'zdog', 10, .8], [0, 'ghost', 6, 2.6], [2, 'cutter', 5, 3], [2, 'crow', 10, 1.2], [2, 'peasant', 12, 1], [0, 'peasant', 12, 1.1]]
];
let G;
function newGame() {
  seed = SEED0;
  G = { t: 0, phase: 'day', night: 0, gold: 140, shr: 100, shrMax: 100, stakes: [], ropes: [], en: [], fx: [], pr: [], spawns: [], tals: { fire: 0, water: 0, dark: 0, thunder: 0 }, selTal: null,
    p: { x: 360, y: 1000, tx: 360, ty: 1000, ang: Math.PI / 2, cd: 0, dmg: 16, rate: .5, range: 220, at: null, retie: null, rt: 0, moving: 0 },
    dok: { x: 0, y: 0, cd: 0, dmg: 20, home: null, ang: 0, at: null },
    dance: 0, ropeHp: 1, stK: 1, dec: [], st: { ropes: 0, stakes: 0, reties: 0, tals: 0, cards: 0, dance: 0, kills: 0, leak: 0, broken: 0 }, sel: null, hintT: 0, over: null, speed: 1, mvCd: 0 };
  NODES.forEach(n => n.stake = n.rock ? { type: 'rock', node: n } : null);
  /* 시작: 가운데 길 양쪽 장승 둘 */
  const mid = [5, 6];
  if (mid) { placeStake(mid[0], 'jang', true); placeStake(mid[1], 'jang', true); G.dok.home = mid[0]; const n = NODES[mid[0]]; G.dok.x = n.x + 30; G.dok.y = n.y + 20; }
  hint('장승에서 장승으로 손가락을 그어 금줄을 치세요');
  G.tut = 1;
}
function log(k, v) { G.dec.push([Math.round(G.t * 10) / 10, k, v || '']); }
function hint(s, t) { $('hint').textContent = s; G && (G.hintT = t || 6); }
/* 길 pi 를 y 근처에서 가로지르는 두 자리 찾기 */
function pairFor(pi, y, free) {
  let best = null, bd = 1e9;
  for (const a of NODES) for (const b of NODES) { if (a.id >= b.id) continue; const L = Math.hypot(a.x - b.x, a.y - b.y); if (L > ROPE_MAX || L < 80) continue; if (free && (a.stake || b.stake)) continue;
    if (!crossPath(a, b, pi)) continue; if (crossOther(a, b, pi)) continue; const my = (a.y + b.y) / 2, sc = Math.abs(my - y) + L * .3; if (sc < bd) { bd = sc; best = [a.id, b.id]; } }
  return best;
}
function crossPath(a, b, pi) { const P = PATHS[pi]; for (let i = 1; i < P.length; i++) if (segX(a, b, { x: P[i - 1][0], y: P[i - 1][1] }, { x: P[i][0], y: P[i][1] })) return true; return false; }
function crossOther(a, b, pi) { for (let q = 0; q < 3; q++) if (q !== pi && crossPath(a, b, q)) return true; return false; }
function placeStake(ni, type, free) {
  const n = NODES[ni]; if (n.stake) return false; const cost = free ? 0 : type === 'sot' ? 55 : 35; if (G.gold < cost) { hint('엽전이 모자랍니다', 2); return false; }
  G.gold -= cost; n.stake = { type, node: n, k: R() < .5 ? 'tur_general' : 'tur_lady', rise: .3 }; G.st.stakes++; if (!free) log('말뚝', type); snd('build'); burst(n.x, n.y, '#d9b57a', 10); return true;
}
function ropeCost(L) { return Math.round(10 + L * .1); }
function hasRope(a, b) { return G.ropes.find(r => (r.a === a && r.b === b) || (r.a === b && r.b === a)); }
function addRope(a, b) {
  const A = NODES[a], B = NODES[b]; const L = Math.hypot(A.x - B.x, A.y - B.y);
  if (a === b || !A.stake || !B.stake) return false; if (L > ROPE_MAX) { hint('줄이 너무 깁니다', 2); return false; } if (hasRope(a, b)) return false;
  if (segX(A, B, SHR, { x: SHR.x, y: SHR.y - 1 })) return false;
  const c = ropeCost(L); if (G.gold < c) { hint('엽전이 모자랍니다 (' + c + ')', 2); return false; }
  G.gold -= c; const high = A.stake.type === 'sot' || B.stake.type === 'sot';
  const r = { a, b, L, max: 220 * G.ropeHp, hp: 220 * G.ropeHp, tal: null, broken: false, high, zap: 0, glow: 0, cyc: false, born: G.t };
  G.ropes.push(r); G.st.ropes++; log('줄', a + '-' + b); snd('tie'); for (let k = 0; k <= 6; k++) burst(A.x + (B.x - A.x) * k / 6, A.y + (B.y - A.y) * k / 6 - 30, '#fff3c0', 2);
  calcCycles(); if (G.tut === 1) { G.tut = 2; hint('좋아요! 금줄이 좀비를 막아요. 밤 맞이를 누르세요', 6); }
  return true;
}
function ropeMax(r) { return 220 * G.ropeHp * (r.tal === 'water' ? 1.6 : 1) * (r.cyc ? 1.5 : 1); }
/* 세 줄이 닫히면 결계 */
function calcCycles() {
  G.ropes.forEach(r => r.cyc = false); G.tri = [];
  const live = G.ropes.filter(r => !r.broken), adj = {};
  live.forEach(r => { (adj[r.a] = adj[r.a] || new Set()).add(r.b); (adj[r.b] = adj[r.b] || new Set()).add(r.a); });
  for (const r of live) for (const c of (adj[r.a] || [])) { if (c === r.b) continue; if (adj[r.b] && adj[r.b].has(c)) { const tri = [r.a, r.b, c].sort((x, y) => x - y); if (!G.tri.some(t => t.join() === tri.join())) G.tri.push(tri); } }
  for (const t of G.tri) for (const r of live) if (t.includes(r.a) && t.includes(r.b)) { if (!r.cyc) { r.cyc = true; } }
  for (const r of G.ropes) { const m = ropeMax(r); if (r.hp > m) r.hp = m; r.max = m; }
}
function inTri(x, y, t) { const [a, b, c] = t.map(i => NODES[i]); const s = (p, q, r) => (p.x - r.x) * (q.y - r.y) - (q.x - r.x) * (p.y - r.y); const P = { x, y }; const d1 = s(P, a, b), d2 = s(P, b, c), d3 = s(P, c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); }

/* ---------- 밤 ---------- */
function startNight() {
  if (G.phase !== 'day') return; G.phase = 'night'; G.nT = 0; log('밤 맞이', G.night + 1);
  G.spawns = NIGHTS[G.night].map(([pi, k, n, gap]) => ({ pi, k, n, gap: gap * 1.3, t: k === 'boss' ? 6 : rr(0, 1.5) }));
  snd(G.night === 5 ? 'boss' : 'build'); if (G.night === 5) hint('역신이 온다! 줄을 끊으며 다가온다', 5); else hint('', .1);
  closeCtx();
}
function spawn(k, pi) {
  const d = EN[k], hpK = 1 + G.night * .2, e = { k, pi, d: 0, x: 0, y: 0, hp: d.hp * hpK, max: d.hp * hpK, sp: d.sp * rr(.92, 1.08), off: rr(-16, 16), t: R() * 9, at: null, blk: null, slow: 0, burn: 0, hitT: 0, dead: 0, ang: Math.PI / 2, zapped: new Set() };
  if (d.fly) { const s = PATHS[pi][0]; e.x = s[0] + rr(-30, 30); e.y = -30; e.fx0 = e.x; } else { const p = pathAt(pi, 0); e.x = p.x; e.y = p.y; }
  if (d.boss) { e.cutT = 5; snd('boss'); }
  G.en.push(e);
}
function blocks(r, e) { if (r.broken) return false; const d = EN[e.k]; if (d.fly) return false; if (d.ghost) return r.high || r.tal === 'dark'; return true; }
function ropePts(r) { return [NODES[r.a], NODES[r.b]]; }
function hurt(e, v, col) { if (e.dead) return; const d = EN[e.k]; e.hp -= v; e.hitT = .12; if (e.hp <= 0) { e.dead = 1; G.st.kills++; G.gold += d.g; G.dance = Math.min(1, G.dance + (d.boss ? 0 : .028)); burst(e.x, e.y - 20, col || '#e8e0c8', 8); if (d.g) G.fx.push({ k: 'coin', x: e.x, y: e.y - 30, t: 0 }); if (d.boss) { G.over = 'win'; } } }
function burst(x, y, col, n) { for (let i = 0; i < n; i++) G.fx.push({ k: 'p', x, y, vx: rr(-90, 90), vy: rr(-140, -20), t: 0, life: rr(.35, .7), col }); }
function update(dt) {
  if (G.over) { if (!G.shown) { G.shown = 1; if (G.over === 'win') snd('win'); log('끝', G.over); showEnd(); } return; } G.t += dt; if (G.hintT > 0) { G.hintT -= dt; if (G.hintT <= 0) $('hint').textContent = ''; }
  const p = G.p;
  /* 처용 움직임 */
  const dx = p.tx - p.x, dy = p.ty - p.y, dd = Math.hypot(dx, dy);
  p.moving = dd > 4; if (p.moving) { const s = Math.min(dd, 230 * dt); p.x += dx / dd * s; p.y += dy / dd * s; p.ang = Math.atan2(dy, dx); }
  /* 다시 묶기 */
  if (p.retie) { const r = p.retie; const [A, B] = ropePts(r); const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2; if (!r.broken) p.retie = null; else if (Math.hypot(p.x - mx, p.y - my) < 30) { p.rt += dt; if (p.rt > .9) { r.broken = false; r.hp = r.max * .7; p.retie = null; p.rt = 0; G.st.reties++; log('다시 묶기'); snd('tie'); calcCycles(); burst(mx, my - 30, '#fff3c0', 12); } } }
  if (G.phase === 'night') {
    G.nT += dt;
    for (const s of G.spawns) { if (s.n <= 0) continue; s.t -= dt; if (s.t <= 0) { spawn(s.k, s.pi); s.n--; s.t = s.gap; } }
    /* 적 */
    for (const e of G.en) {
      if (e.dead) continue; const d = EN[e.k]; e.t += dt; if (e.hitT > 0) e.hitT -= dt;
      let sp = e.sp * (e.slow > 0 ? .5 : 1); e.slow -= dt;
      if (e.burn > 0) { e.burn -= dt; hurt(e, 9 * dt, '#ff8a3a'); }
      for (const t of (G.tri || [])) if (inTri(e.x, e.y, t)) hurt(e, 26 * dt, '#ffe27a');
      if (d.fly) { const tx = SHR.x, ty = SHR.y - 60; const a = Math.atan2(ty - e.y, tx - e.x); const nx = e.x + Math.cos(a) * sp * dt, ny = e.y + Math.sin(a) * sp * dt;
        for (const r of G.ropes) { if (r.broken || !r.high || e.zapped.has(r)) continue; const [A, B] = ropePts(r); if (segX({ x: e.x, y: e.y }, { x: nx, y: ny }, A, B)) { e.zapped.add(r); hurt(e, 40, '#ffe27a'); G.fx.push({ k: 'zap', x: e.x, y: e.y - 40, t: 0 }); } }
        e.x = nx; e.y = ny; e.ang = a; if (Math.hypot(tx - e.x, ty - e.y) < 30) { G.shr -= d.sd; G.st.leak++; e.dead = 2; burst(SHR.x, SHR.y - 80, '#a060ff', 10); } continue; }
      if (d.boss) { e.cutT -= dt; if (e.cutT <= 0) { e.cutT = 7; const live = G.ropes.filter(r => !r.broken); let best = null, bd = 1e9; for (const r of live) { const [A, B] = ropePts(r); const dd2 = distSeg(e.x, e.y, A.x, A.y, B.x, B.y); if (dd2 < bd && ((A.y + B.y) / 2) > e.y - 40) { bd = dd2; best = r; } } if (best && bd < 420) { breakRope(best, true); G.fx.push({ k: 'slash', x: e.x, y: e.y - 60, t: 0 }); } } }
      if (e.blk) { const r = e.blk; if (!blocks(r, e)) { e.blk = null; e.at = null; } else {
          e.at = (e.at || 0) + dt * 1.2; if (e.at >= 1) e.at = 0;
          let rd = d.rd * dt; r.hp -= rd; if (r.hp <= 0) breakRope(r);
          let rp = 8; if (r.tal === 'fire') { rp = 18; e.burn = 2; } if (r.tal === 'dark') rp = d.ghost ? 30 : 9; if (r.cyc) rp *= 1.5; hurt(e, rp * dt, r.tal === 'fire' ? '#ff8a3a' : '#e8e0c8');
          continue; } }
      const nd = e.d + sp * dt, p1 = pathAt(e.pi, nd); const nx = p1.x + Math.cos(p1.a + Math.PI / 2) * e.off, ny = p1.y + Math.sin(p1.a + Math.PI / 2) * e.off;
      let hit = null; for (const r of G.ropes) { if (!blocks(r, e)) continue; const [A, B] = ropePts(r); if (segX({ x: e.x, y: e.y }, { x: nx, y: ny }, A, B)) { hit = r; break; } }
      if (hit) { e.blk = hit; e.at = 0; if (hit.glow <= 0) snd('hit'); hit.glow = .2; continue; }
      e.ang = Math.atan2(ny - e.y, nx - e.x); e.x = nx; e.y = ny; e.d = nd;
      if (nd >= PL[e.pi] - 5) { G.shr -= d.sd; G.st.leak++; e.dead = 2; burst(SHR.x, SHR.y - 60, '#a060ff', 12); snd('snap'); G.shake = .25; }
    }
    /* 줄 효과 */
    for (const r of G.ropes) {
      if (r.glow > 0) r.glow -= dt; if (r.broken) continue; if (r.cyc) r.hp = Math.min(r.max, r.hp + 5 * dt);
      const [A, B] = ropePts(r);
      if (r.tal === 'water') for (const e of G.en) if (!e.dead && distSeg(e.x, e.y, A.x, A.y, B.x, B.y) < 70) e.slow = .3;
      if (r.tal === 'thunder') { r.zap -= dt; if (r.zap <= 0) { r.zap = 1.1; let n = 0; for (const e of G.en) { if (e.dead || n >= 3) continue; if (distSeg(e.x, e.y, A.x, A.y, B.x, B.y) < 90) { hurt(e, 26 * (r.cyc ? 1.6 : 1), '#ffe27a'); G.fx.push({ k: 'zap', x: e.x, y: e.y - 30, t: 0 }); n++; } } } }
    }
    /* 말뚝 공격: 장승은 자기 줄에 걸린 적을, 솟대는 하늘 적·원귀를 */
    for (const n of NODES) { const s = n.stake; if (!s || s.type === 'rock') continue; s.cd = (s.cd || 0) - dt; if (s.cd > 0) continue; let tg = null, bd = s.type === 'sot' ? 230 : 210;
      for (const e of G.en) { if (e.dead) continue; const d = EN[e.k]; const okT = s.type === 'sot' ? (d.fly || d.ghost || (e.blk && (e.blk.a === n.id || e.blk.b === n.id))) : (e.blk && (e.blk.a === n.id || e.blk.b === n.id)); if (!okT) continue; const dd2 = Math.hypot(e.x - n.x, e.y - n.y); if (dd2 < bd) { bd = dd2; tg = e; } }
      if (tg) { s.cd = s.type === 'sot' ? .6 : .7; hurt(tg, (s.type === 'sot' ? 15 : 17) * G.stK, s.type === 'sot' ? '#d0b0ff' : '#ff9a7a'); G.fx.push({ k: 'beam', x: n.x, y: n.y - (s.type === 'sot' ? 80 : 62), x2: tg.x, y2: tg.y - 30, t: 0, col: s.type === 'sot' ? '200,160,255' : '255,90,60' }); } }
    /* 처용 공격 */
    p.cd -= dt; if (p.cd <= 0) { let tg = null, bd = p.range; for (const e of G.en) { if (e.dead) continue; const dd2 = Math.hypot(e.x - p.x, e.y - p.y); if (dd2 < bd) { bd = dd2; tg = e; } } if (tg) { p.cd = p.rate; G.pr.push({ x: p.x, y: p.y - 60, tg, sp: 620, dmg: p.dmg, k: 'fan', r: 0 }); p.at = 0; if (!p.moving) p.ang = Math.atan2(tg.y - p.y, tg.x - p.x); } }
    if (p.at != null) { p.at += dt * 2.2; if (p.at >= 1) p.at = null; }
    /* 도깨비(수호 영웅) */
    const k = G.dok; if (k.home != null) { k.cd -= dt; if (k.cd <= 0) { let tg = null, bd = 190; for (const e of G.en) { if (e.dead) continue; const dd2 = Math.hypot(e.x - k.x, e.y - k.y); if (dd2 < bd) { bd = dd2; tg = e; } } if (tg) { k.cd = 1.05; G.pr.push({ x: k.x, y: k.y - 50, tg, sp: 520, dmg: k.dmg, k: 'club', r: 0 }); k.at = 0; k.ang = Math.atan2(tg.y - k.y, tg.x - k.x); } } if (k.at != null) { k.at += dt * 2; if (k.at >= 1) k.at = null; } }
    G.en = G.en.filter(e => !(e.dead && (e.dead === 2 || (e.dt = (e.dt || 0) + dt) > .5)));
    if (G.shr <= 0) { G.shr = 0; G.over = 'lose'; return; }
    if (G.over) return;
    if (G.spawns.every(s => s.n <= 0) && !G.en.some(e => !e.dead)) endNight();
  }
  /* 투사체 */
  for (const q of G.pr) { const t = q.tg; const tx = t.x, ty = t.y - 25; const a = Math.atan2(ty - q.y, tx - q.x), s = q.sp * dt; q.r += dt * 14; if (Math.hypot(tx - q.x, ty - q.y) < s + 8 || t.dead) { if (!t.dead) { hurt(t, q.dmg); G.fx.push({ k: 'hit', x: tx, y: ty, t: 0 }); } q.done = 1; } else { q.x += Math.cos(a) * s; q.y += Math.sin(a) * s; } }
  G.pr = G.pr.filter(q => !q.done);
  for (const f of G.fx) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; } }
  G.fx = G.fx.filter(f => f.t < (f.life || .6));
  for (const n of NODES) if (n.stake && n.stake.rise > 0) n.stake.rise -= dt;
  if (G.shake > 0) G.shake -= dt;
  if (BOT || window.__gjBot) botTick(dt);
}
function breakRope(r, boss) { if (r.broken) return; r.broken = true; r.hp = 0; G.st.broken++; snd('snap'); const [A, B] = ropePts(r); burst((A.x + B.x) / 2, (A.y + B.y) / 2 - 30, '#d9b57a', 14); for (const e of G.en) if (e.blk === r) e.blk = null; calcCycles(); if (!G.bhint) { G.bhint = 1; hint('줄이 끊겼다! 끊긴 줄을 누르면 처용이 달려가 다시 묶어요', 5); } }
function endNight() {
  G.phase = 'card'; G.night++; const inc = 60 + G.night * 16; G.gold += inc; log('새벽', 'shr' + Math.round(G.shr) + ' +' + inc);
  for (const r of G.ropes) if (!r.broken) r.hp = r.max;
  if (G.night >= NIGHTS.length) { G.over = 'win'; return; }
  showCards();
}
function useDance() {
  if (G.dance < 1 || G.phase !== 'night') return; G.dance = 0; G.st.dance++; log('처용무'); snd('ring');
  for (const r of G.ropes) { r.broken = false; r.hp = r.max; } calcCycles();
  for (const e of G.en) if (!e.dead && Math.hypot(e.x - G.p.x, e.y - G.p.y) < 340) { hurt(e, EN[e.k].boss ? 160 : 70, '#ffe27a'); e.slow = 2.5; }
  G.fx.push({ k: 'ring', x: G.p.x, y: G.p.y - 30, t: 0, life: .9 }); G.shake = .3;
}

/* ---------- 카드 (부적 3장 중 1) ---------- */
const CARDS = [
  { id: 'fire', n: '불 부적', d: '줄 하나를 불 줄로: 닿은 좀비가 탄다', c: '#E0482F', f: () => G.tals.fire++ },
  { id: 'water', n: '물 부적', d: '줄 하나를 물 줄로: 둘레가 느려지고 질겨진다', c: '#3E8BEA', f: () => G.tals.water++ },
  { id: 'dark', n: '저승 부적', d: '줄 하나를 저승 줄로: 원귀를 막는다', c: '#3a2a55', f: () => G.tals.dark++ },
  { id: 'thunder', n: '번개 부적', d: '줄 하나에 벼락: 둘레 셋을 친다', c: '#F5B731', f: () => G.tals.thunder++ },
  { id: 'sot', n: '솟대 하나', d: '빈 자리에 솟대를 공짜로 (하늘·원귀 줄)', c: '#9B5BE0', f: () => { G.freeSot = (G.freeSot || 0) + 1; } },
  { id: 'gold', n: '엽전 꾸러미', d: '엽전 +70', c: '#F29A2E', f: () => { G.gold += 70; } },
  { id: 'rope', n: '질긴 새끼줄', d: '모든 줄 체력 +35%', c: '#4CBF5A', f: () => { G.ropeHp *= 1.35; calcCycles(); for (const r of G.ropes) r.hp = r.max; } },
  { id: 'fan', n: '처용 부채', d: '처용 공격 +40%', c: '#7B4BD6', f: () => { G.p.dmg *= 1.4; } },
  { id: 'dok', n: '도깨비 방망이', d: '도깨비 공격 +60%', c: '#9AA3AD', f: () => { G.dok.dmg *= 1.6; } },
  { id: 'jang', n: '장승 눈빛', d: '장승·솟대 공격 +35%', c: '#E8503A', f: () => { G.stK *= 1.35; } }
];
function pickCards() {
  const nx = NIGHTS[G.night] || [], hasGhost = nx.some(s => s[1] === 'ghost'), hasCrow = nx.some(s => s[1] === 'crow');
  let pool = CARDS.slice().sort(() => R() - .5).slice(0, 3);
  if (hasGhost && !pool.some(c => c.id === 'dark' || c.id === 'sot')) { const want = R() < .5 ? 'dark' : 'sot'; pool[2] = CARDS.find(c => c.id === want); }
  else if (hasCrow && !pool.some(c => c.id === 'sot')) pool[2] = CARDS.find(c => c.id === 'sot');
  return pool;
}
function showCards() {
  const cs = pickCards(); G.offer = cs; const ov = $('ov'), b = $('ovbox');
  b.innerHTML = '<h2>' + G.night + '번째 밤을 넘겼다</h2><p>부적 하나를 고르세요 · 엽전 +' + (40 + G.night * 12) + '</p><div class="cards">' + cs.map((c, i) => '<div class="card" data-i="' + i + '"><div class="sw" style="background:' + c.c + '"></div><b>' + c.n + '</b><small>' + c.d + '</small></div>').join('') + '</div>';
  ov.classList.add('on'); b.querySelectorAll('.card').forEach(el => el.onclick = () => pickCard(+el.dataset.i));
}
function pickCard(i) { const c = G.offer[i]; c.f(); G.st.cards++; log('부적', c.id); snd('card'); $('ov').classList.remove('on'); G.phase = 'day'; G.offer = null; prevHint(); }
function prevHint() { const nx = NIGHTS[G.night]; if (!nx) return; const names = ['왼쪽', '가운데', '오른쪽']; const s = {}; nx.forEach(([pi, k, n]) => { const key = names[pi]; s[key] = (s[key] || []).concat(EN[k].n + ' ' + n); }); hint('다음 밤 — ' + Object.entries(s).map(([k, v]) => k + ': ' + v.join(', ')).join(' / '), 7); }
function showEnd() {
  const ov = $('ov'), b = $('ovbox'), w = G.over === 'win', st = G.st;
  const sec = Math.round(G.t); const dn = G.dec.filter(d => d[1] !== '새벽' && d[1] !== '끝').length;
  try { const k = 'kzproto_gj_v1', o = JSON.parse(localStorage.getItem(k) || '{}'); o.plays = (o.plays || 0) + 1; if (w) o.wins = (o.wins || 0) + 1; o.best = Math.max(o.best || 0, G.night); localStorage.setItem(k, JSON.stringify(o)); } catch (e) {}
  b.innerHTML = '<h2>' + (w ? '역신을 물리쳤다!' : '사당이 무너졌다') + '</h2><p>' + G.night + '번째 밤 · ' + Math.floor(sec / 60) + '분 ' + (sec % 60) + '초<br>금줄 ' + st.ropes + '개 · 말뚝 ' + st.stakes + '개 · 끊긴 줄 ' + st.broken + ' · 다시 묶기 ' + st.reties + ' · 부적 ' + st.tals + '개 붙임 · 처용무 ' + st.dance + '번<br>내린 결정 ' + dn + '번 · 처치 ' + st.kills + ' · 사당에 닿음 ' + st.leak + '</p><button class="btn" id="again" style="width:100%">다시 하기</button>';
  ov.classList.add('on'); $('again').onclick = () => { $('ov').classList.remove('on'); newGame(); };
  window.GJ_RESULT = { win: w, night: G.night, sec, st, dec: G.dec, shr: G.shr };
}

/* ---------- 입력 ---------- */
let drag = null;
function wpos(ev) { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * VH - OY }; }
function nodeAt(x, y, rad) { let b = null, bd = rad || 40; for (const n of NODES) { const d = Math.hypot(n.x - x, n.y - 15 - y); if (d < bd) { bd = d; b = n; } } return b; }
function ropeAt(x, y) { let b = null, bd = 24; for (const r of G.ropes) { const [A, B] = ropePts(r); const d = distSeg(x, y + 30, A.x, A.y, B.x, B.y); if (d < bd) { bd = d; b = r; } } return b; }
cv.addEventListener('pointerdown', ev => { if (!G || G.over || G.phase === 'card') return; const p = wpos(ev); cv.setPointerCapture(ev.pointerId); const n = nodeAt(p.x, p.y); drag = { x0: p.x, y0: p.y, x: p.x, y: p.y, n: n && n.stake ? n : null, empty: n && !n.stake ? n : null }; });
cv.addEventListener('pointermove', ev => { if (!drag) return; const p = wpos(ev); drag.x = p.x; drag.y = p.y; });
cv.addEventListener('pointerup', ev => { if (!drag) return; const p = wpos(ev), d = drag; drag = null; const moved = Math.hypot(p.x - d.x0, p.y - d.y0) > 18; tapOrDrag(d, p, moved); });
function tapOrDrag(d, p, moved) {
  if (d.n && moved) { const t = nodeAt(p.x, p.y, 48); if (t && t !== d.n && t.stake) addRope(d.n.id, t.id); return; }
  if (d.empty && !moved) { openBuild(d.empty); return; }
  const r = ropeAt(p.x, p.y);
  if (r && !moved) { if (G.selTal && !r.broken) { r.tal = G.selTal; G.tals[G.selTal]--; G.st.tals++; log('부적 붙임', G.selTal); snd('card'); G.selTal = null; calcCycles(); r.hp = r.max; return; } if (r.broken) { G.p.retie = r; G.p.rt = 0; const [A, B] = ropePts(r); G.p.tx = (A.x + B.x) / 2; G.p.ty = (A.y + B.y) / 2 + 10; log('처용 보냄', '묶기'); return; } openRope(r); return; }
  if (d.n && !moved) { openStake(d.n); return; }
  if (!moved) { G.p.tx = Math.max(30, Math.min(690, p.x)); G.p.ty = Math.max(150, Math.min(1200, p.y)); G.p.retie = null; if (G.phase === 'night' && (G.t - (G.lastMv || -9)) > 2) { log('처용 이동'); G.lastMv = G.t; } closeCtx(); }
}
function closeCtx() { const c = $('ctx'); c.style.display = 'none'; c.innerHTML = ''; G && (G.sel = null); }
function ctxBtns(list) { const c = $('ctx'); c.innerHTML = ''; c.style.display = 'flex'; for (const [t, f, dis] of list) { const b = document.createElement('button'); b.className = 'btn sub' + (dis ? ' dis' : ''); b.textContent = t; b.onclick = e => { e.stopPropagation(); if (!dis) f(); }; c.appendChild(b); } }
function openBuild(n) { G.sel = { node: n }; const fs = G.freeSot > 0; ctxBtns([['장승 35', () => { if (placeStake(n.id, 'jang')) closeCtx(); }, G.gold < 35], [fs ? '솟대 공짜' : '솟대 55', () => { if (fs) { G.freeSot--; placeStake(n.id, 'sot', true); log('말뚝', 'sot'); } else placeStake(n.id, 'sot'); closeCtx(); }, !fs && G.gold < 55], ['닫기', closeCtx]]); }
function openStake(n) { G.sel = { node: n }; if (n.stake.type === 'rock') { ctxBtns([['바위: 공짜 말뚝', closeCtx]]); return; } ctxBtns([['거두기 +' + (n.stake.type === 'sot' ? 25 : 15), () => { if (G.ropes.some(r => r.a === n.id || r.b === n.id)) { G.ropes = G.ropes.filter(r => r.a !== n.id && r.b !== n.id); calcCycles(); } G.gold += n.stake.type === 'sot' ? 25 : 15; if (G.dok.home === n.id) G.dok.home = null; n.stake = null; log('거두기'); closeCtx(); }], ['닫기', closeCtx]]); }
function openRope(r) { G.sel = { rope: r }; ctxBtns([['줄 거두기 +' + Math.round(ropeCost(r.L) / 2), () => { G.ropes = G.ropes.filter(x => x !== r); G.gold += Math.round(ropeCost(r.L) / 2); calcCycles(); log('줄 거두기'); closeCtx(); }], ['닫기', closeCtx]]); }
$('go').onclick = () => { if (!G) return; if (G.phase === 'day') startNight(); else if (G.phase === 'night') useDance(); };
$('start').onclick = () => { $('title').style.display = 'none'; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} newGame(); };

/* ---------- 그리기 ---------- */
function drawRope(r) {
  const [A, B] = ropePts(r); const hgt = r.high ? 70 : 34; const ax = A.x, ay = A.y - hgt, bx = B.x, by = B.y - hgt;
  const tc = r.tal ? TALS[r.tal].c : null;
  if (r.broken) { ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 4; ctx.setLineDash([]); for (const [x, y, s] of [[ax, ay, 1], [bx, by, -1]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (bx - ax) * .12 * s, y + 20, x + (bx - ax) * .18 * s, y + 38); ctx.stroke(); }
    const mx = (ax + bx) / 2, my = (ay + by) / 2; const pul = .5 + .5 * Math.sin(G.t * 8); ctx.strokeStyle = 'rgba(255,240,180,' + (.4 + .5 * pul) + ')'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,240,180,' + (.5 + .4 * pul) + ')'; ctx.beginPath(); ctx.arc(mx, my + 30, 14 + pul * 4, 0, 7); ctx.fill(); return; }
  const L = Math.hypot(bx - ax, by - ay), sag = Math.min(22, L * .08), mx = (ax + bx) / 2, my = (ay + by) / 2 + sag;
  const q = t => ({ x: (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * bx, y: (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * my + t * t * by });
  if (r.cyc) { ctx.strokeStyle = 'rgba(255,226,122,' + (.35 + .2 * Math.sin(G.t * 5)) + ')'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); }
  if (tc) { ctx.strokeStyle = tc + '88'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); }
  const shake = r.glow > 0 ? Math.sin(G.t * 60) * 3 : 0;
  ctx.lineCap = 'round'; ctx.strokeStyle = '#6b4a22'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my + shake, bx, by); ctx.stroke();
  ctx.strokeStyle = '#d8b56a'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my + shake, bx, by); ctx.stroke();
  ctx.strokeStyle = '#f2dc9a'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my + shake, bx, by); ctx.stroke(); ctx.setLineDash([]);
  /* 매단 것: 한지(부적 색), 숯, 고추 */
  const n = Math.max(2, Math.floor(L / 30));
  for (let i = 1; i < n; i++) { const p = q(i / n); const k = i % 3; const sw = Math.sin(G.t * 3 + i) * 2;
    if (k === 0) { ctx.fillStyle = '#2a211c'; ctx.beginPath(); ctx.ellipse(p.x + sw, p.y + 8, 4, 6, 0, 0, 7); ctx.fill(); }
    else if (k === 1) { ctx.fillStyle = tc || '#fffaf0'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p.x - 4, p.y); ctx.lineTo(p.x + 4 + sw, p.y + 6); ctx.lineTo(p.x - 3 + sw, p.y + 11); ctx.lineTo(p.x + 3 + sw, p.y + 17); ctx.lineTo(p.x - 4 + sw, p.y + 17); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else { ctx.fillStyle = '#d8301c'; ctx.beginPath(); ctx.ellipse(p.x + sw, p.y + 9, 3, 8, .2, 0, 7); ctx.fill(); } }
  if (r.hp < r.max * .7 || r.glow > 0) { const w = 40, x = mx - w / 2, y = my - 16; ctx.fillStyle = '#3A2418'; ctx.fillRect(x - 1, y - 1, w + 2, 7); ctx.fillStyle = r.hp < r.max * .35 ? '#E0482F' : '#F5B731'; ctx.fillRect(x, y, w * Math.max(0, r.hp / r.max), 5); }
}
function drawStake(n) {
  const s = n.stake; const rise = s.rise > 0 ? s.rise / .3 : 0;
  if (s.type === 'rock') { drawPic('sprites/props/rock_a.png', n.x, n.y + 8, 52); return; }
  ctx.save(); ctx.translate(n.x, n.y); ctx.scale(1 + rise * .3, 1 - rise * .3);
  if (s.type === 'sot') { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 18, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#7a5530'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.fillRect(-4, -78, 8, 78); ctx.strokeRect(-4, -78, 8, 78); drawPic('sprites/guard_phoenix.png', 0, -70, 46, .9); }
  else drawPic('sprites/' + s.k + '.png', 0, 4, 80);
  ctx.restore();
}
function render() {
  ctx.setTransform(SC * DPR, 0, 0, SC * DPR, 0, 0); if (GROUND) ctx.drawImage(GROUND, 0, 0); ctx.translate(0, OY);
  const sh = G && G.shake > 0 ? G.shake * 14 : 0; if (sh) ctx.translate(rr(-sh, sh), rr(-sh, sh));
  if (!GROUND && ok(IM['img/ground/ui5_village.webp'])) mkGround();
  if (!GROUND) { ctx.fillStyle = '#6a9a43'; ctx.fillRect(0, -OY, W, VH); }
  if (!G) return;
  const night = G.phase === 'night';
  /* 길 들머리 미리보기 (낮) */
  if (G.phase === 'day') { const nx = NIGHTS[G.night] || []; for (let pi = 0; pi < 3; pi++) { const items = nx.filter(s => s[0] === pi); if (!items.length) continue; const s0 = PATHS[pi][1]; let x = s0[0] - (items.length - 1) * 23, y = 120; for (const [, k, n] of items) { ctx.fillStyle = 'rgba(27,34,56,.85)'; ctx.strokeStyle = EN[k].boss ? '#E0482F' : '#F5B731'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 21, 0, 7); ctx.fill(); ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.clip(); drawChar(k, x, y + (k === 'boss' ? 34 : 18), { t: 0, h: k === 'boss' ? 64 : 36, tint: k === 'ghost' ? 'rgba(110,220,255,.45)' : null }); ctx.restore(); ctx.fillStyle = '#fff'; ctx.font = '900 15px sans-serif'; ctx.textAlign = 'center'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 4; ctx.strokeText('' + n, x + 14, y + 22); ctx.fillText('' + n, x + 14, y + 22); x += 46; } ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 4; ctx.setLineDash([10, 10]); ctx.lineDashOffset = -G.t * 30; ctx.beginPath(); const P = PATHS[pi]; P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1] + 160)); ctx.stroke(); ctx.setLineDash([]); } }
  /* 결계 삼각형 */
  for (const t of (G.tri || [])) { const [a, b, c] = t.map(i => NODES[i]); ctx.fillStyle = 'rgba(255,226,122,' + (.12 + .05 * Math.sin(G.t * 4)) + ')'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.closePath(); ctx.fill(); }
  /* 지맥 자리 */
  for (const n of NODES) if (!n.stake) { const pul = .5 + .5 * Math.sin(G.t * 3 + n.id); ctx.fillStyle = 'rgba(255,240,170,' + (.18 + .15 * pul) + ')'; ctx.strokeStyle = 'rgba(255,240,170,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(n.x, n.y, 22, 11, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,240,170,.9)'; ctx.font = '900 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('+', n.x, n.y + 6); }
  if (G.sel && G.sel.node) { const n = G.sel.node; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(n.x, n.y, 30, 15, 0, 0, 7); ctx.stroke(); }
  /* 줄 끌기 */
  if (drag && drag.n) { const n = drag.n, L = Math.hypot(drag.x - n.x, drag.y - n.y); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.arc(n.x, n.y, ROPE_MAX, 0, 7); ctx.fill(); const t = nodeAt(drag.x, drag.y, 48); const okk = t && t.stake && t !== n && Math.hypot(t.x - n.x, t.y - n.y) <= ROPE_MAX; ctx.strokeStyle = L > ROPE_MAX ? '#E0482F' : okk ? '#7CFF9A' : '#fff3c0'; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(n.x, n.y - 34); const ex = okk ? t.x : drag.x, ey = okk ? t.y - 34 : drag.y; ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]); if (okk) { const c = ropeCost(Math.hypot(t.x - n.x, t.y - n.y)); txt('엽전 ' + c, (n.x + ex) / 2, (n.y - 34 + ey) / 2 - 14, G.gold >= c ? '#fff' : '#ff8a7a', 18); } }
  /* 깊이 순서: 소품·말뚝·사당·인물 */
  const L = [];
  for (const pr of PROPS) L.push([pr.y, () => drawPic('sprites/props/' + pr.k + '.png', pr.x, pr.y, pr.h)]);
  for (const n of NODES) if (n.stake) L.push([n.y, () => drawStake(n)]);
  L.push([SHR.y, () => { drawPic('sprites/shrine.png', SHR.x, SHR.y, 190); }]);
  for (const e of G.en) L.push([e.y, () => drawEnemy(e)]);
  L.push([G.p.y, () => drawP()]);
  if (G.dok.home != null) L.push([G.dok.y, () => drawChar('dok', G.dok.x, G.dok.y, { t: G.t, anim: G.dok.at != null ? 'atk' : 'idle', at: G.dok.at, ang: G.dok.ang || Math.PI / 2 })]);
  L.sort((a, b) => a[0] - b[0]); for (const [, f] of L) f();
  /* 줄은 말뚝 위에 */
  for (const r of G.ropes) drawRope(r);
  /* 투사체·효과 */
  for (const q of G.pr) { const i = IM[q.k === 'fan' ? 'img/fx/proj_fan.webp' : 'img/fx/proj_yukdo.webp']; if (ok(i)) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.drawImage(i, -16, -16, 32, 32); ctx.restore(); } else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q.x, q.y, 6, 0, 7); ctx.fill(); } }
  for (const f of G.fx) {
    if (f.k === 'p') { ctx.globalAlpha = 1 - f.t / f.life; ctx.fillStyle = f.col; ctx.fillRect(f.x - 3, f.y - 3, 6, 6); ctx.globalAlpha = 1; }
    else if (f.k === 'hit') { const i = IM['img/fx/vfx_dust.webp']; ctx.globalAlpha = 1 - f.t / .3; if (ok(i)) ctx.drawImage(i, f.x - 18, f.y - 18, 36, 36); ctx.globalAlpha = 1; f.life = .3; }
    else if (f.k === 'zap') { const i = IM['img/fx/vfx_zap.webp']; f.life = .35; ctx.globalAlpha = 1 - f.t / .35; if (ok(i)) ctx.drawImage(i, f.x - 30, f.y - 50, 60, 80); ctx.globalAlpha = 1; }
    else if (f.k === 'slash') { const i = IM['img/fx/vfx_soul.webp']; f.life = .6; ctx.globalAlpha = 1 - f.t / .6; if (ok(i)) ctx.drawImage(i, f.x - 60, f.y - 60, 120, 120); ctx.globalAlpha = 1; }
    else if (f.k === 'ring') { const k = f.t / .9; ctx.strokeStyle = 'rgba(255,226,122,' + (1 - k) + ')'; ctx.lineWidth = 14 * (1 - k) + 2; ctx.beginPath(); ctx.ellipse(f.x, f.y, 340 * k, 170 * k, 0, 0, 7); ctx.stroke(); const i = IM['img/fx/vfx_holy.webp']; if (ok(i)) { ctx.globalAlpha = 1 - k; ctx.drawImage(i, f.x - 90, f.y - 150, 180, 180); ctx.globalAlpha = 1; } }
    else if (f.k === 'beam') { f.life = .18; ctx.strokeStyle = 'rgba(' + f.col + ',' + (1 - f.t / .18) + ')'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,' + (1 - f.t / .18) + ')'; ctx.lineWidth = 2; ctx.stroke(); }
    else if (f.k === 'coin') { ctx.globalAlpha = 1 - f.t / .6; ctx.fillStyle = '#F5B731'; ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(f.x, f.y - f.t * 50, 7, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
  }
  if (night) { ctx.fillStyle = 'rgba(20,20,60,.18)'; ctx.fillRect(0, -OY, W, VH); }
  /* 사당 체력 */
  const sw = 150; ctx.fillStyle = '#3A2418'; ctx.fillRect(SHR.x - sw / 2 - 2, SHR.y - 214, sw + 4, 14); ctx.fillStyle = G.shr < 35 ? '#E0482F' : '#3FB89A'; ctx.fillRect(SHR.x - sw / 2, SHR.y - 212, sw * G.shr / G.shrMax, 10);
}
function txt(s, x, y, col, sz) { ctx.font = '900 ' + (sz || 16) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#3A2418'; ctx.strokeText(s, x, y); ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y); }
function drawEnemy(e) {
  const d = EN[e.k]; const alpha = e.dead ? Math.max(0, 1 - (e.dt || 0) * 2) : d.ghost ? .78 : 1;
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + (d.fly ? 40 : 0), d.r * 1.2, d.r * .5, 0, 0, 7); ctx.fill();
  const tint = e.hitT > 0 ? 'rgba(255,255,255,.7)' : d.ghost ? 'rgba(110,220,255,.45)' : e.burn > 0 ? 'rgba(255,120,40,.35)' : e.slow > 0 ? 'rgba(120,180,255,.35)' : null;
  drawChar(e.k, e.x, e.y, { t: e.t, anim: e.blk ? 'atk' : null, at: e.blk ? e.at : null, ang: e.blk ? -Math.PI / 2 : e.ang, alpha, tint, h: d.boss ? 170 : null, sc: d.boss ? 1 : 1.35 });
  if (!e.dead && e.hp < e.max) { const w = d.boss ? 90 : 30, y = e.y - (d.boss ? 170 : d.fly ? 60 : 72); ctx.fillStyle = '#3A2418'; ctx.fillRect(e.x - w / 2 - 1, y - 1, w + 2, 6); ctx.fillStyle = '#E0482F'; ctx.fillRect(e.x - w / 2, y, w * e.hp / e.max, 4); }
  if (e.burn > 0 && ok(IM['img/fx/vfx_fire.webp'])) { ctx.globalAlpha = .8; ctx.drawImage(IM['img/fx/vfx_fire.webp'], e.x - 16, e.y - 50, 32, 40); ctx.globalAlpha = 1; }
}
function drawP() {
  const p = G.p; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 20, 8, 0, 0, 7); ctx.fill();
  if (p.retie && p.rt > 0) { ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(p.x, p.y - 140, 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, p.rt / .9)); ctx.stroke(); }
  drawChar('player', p.x, p.y, { t: G.t, anim: p.at != null ? 'atk' : p.moving ? null : 'idle', at: p.at, ang: p.ang });
  if (p.moving) { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p.tx, p.ty, 16, 7, 0, 0, 7); ctx.stroke(); }
}
function hud() {
  if (!G) return;
  const nightTxt = G.phase === 'night' ? (G.night + 1) + '번째 밤' : G.phase === 'day' ? (G.night + 1) + '번째 낮' : '새벽';
  $('hud').innerHTML = '<div class="pill">사당 <span class="bar"><i style="width:' + Math.max(0, G.shr / G.shrMax * 100) + '%"></i></span></div><div class="pill" style="color:#F5B731">엽전 ' + Math.floor(G.gold) + '</div><div class="pill">' + nightTxt + ' / ' + NIGHTS.length + '</div>';
  const go = $('go'); if (G.phase === 'day') { go.textContent = '밤 맞이'; go.classList.remove('dis'); } else if (G.phase === 'night') { go.textContent = '처용무 ' + Math.floor(G.dance * 100) + '%'; go.classList.toggle('dis', G.dance < 1); } else go.classList.add('dis');
  const t = $('tals'); const key = JSON.stringify(G.tals) + G.selTal; if (t.dataset.k !== key) { t.dataset.k = key; t.innerHTML = ''; for (const k in G.tals) { if (!G.tals[k]) continue; const b = document.createElement('div'); b.className = 'tal' + (G.selTal === k ? ' sel' : ''); b.style.background = TALS[k].c; b.textContent = TALS[k].n + (G.tals[k] > 1 ? G.tals[k] : ''); b.onclick = () => { G.selTal = G.selTal === k ? null : k; if (G.selTal) hint(TALS[k].n + ' 부적: 붙일 금줄을 누르세요 — ' + TALS[k].d, 4); }; t.appendChild(b); } }
}

/* ---------- 시험 봇 (?bot=1) : 사람처럼 짓고 묶고 부적 붙이기 ---------- */
let botT = 0;
function botTick(dt) {
  botT -= dt; if (botT > 0) return; botT = .5;
  if (G.phase === 'card') { const o = G.offer; if (!o) return; const nx = NIGHTS[G.night] || []; let i = o.findIndex(c => (c.id === 'dark' && nx.some(s => s[1] === 'ghost')) || (c.id === 'sot' && nx.some(s => s[1] === 'crow' || s[1] === 'ghost'))); if (i < 0) i = o.findIndex(c => c.id === 'fire' || c.id === 'thunder' || c.id === 'rope'); pickCard(Math.max(0, i)); return; }
  if (G.phase === 'day') {
    const nx = NIGHTS[G.night]; const lanes = [...new Set(nx.map(s => s[0]))];
    const need = { 0: 0, 1: 0, 2: 0 }; nx.forEach(([pi, k, n]) => need[pi] += n * EN[k].hp);
    for (const pi of [0, 1, 2]) { const want = DUMB ? (need[pi] > 0 ? 1 : 0) : need[pi] > 1600 ? 3 : need[pi] > 600 ? 2 : need[pi] > 0 ? 1 : 0; let have = G.ropes.filter(r => crossPath(NODES[r.a], NODES[r.b], pi)).length; for (const y of [560, 760, 380, 860, 460]) { if (have >= want) break; const pr = pairFor(pi, y, false); if (!pr) continue; if (hasRope(pr[0], pr[1])) continue; const [a, b] = pr; const cost = (NODES[a].stake ? 0 : 30) + (NODES[b].stake ? 0 : 30) + ropeCost(Math.hypot(NODES[a].x - NODES[b].x, NODES[a].y - NODES[b].y)); if (G.gold < cost) break; const ghost = nx.some(s => s[0] === pi && (s[1] === 'ghost' || s[1] === 'crow')); if (!NODES[a].stake) { if (ghost && G.freeSot) { G.freeSot--; placeStake(a, 'sot', true); } else placeStake(a, ghost && G.gold > cost + 30 ? 'sot' : 'jang'); } if (!NODES[b].stake) placeStake(b, 'jang'); if (addRope(a, b)) have++; } }
    /* 삼각형 닫기 시도 */
    if (!DUMB && G.gold > 60) for (const r of G.ropes) { for (const n of NODES) { if (!n.stake || n.id === r.a || n.id === r.b) continue; const A = NODES[r.a], B = NODES[r.b]; if (Math.hypot(n.x - A.x, n.y - A.y) <= ROPE_MAX && Math.hypot(n.x - B.x, n.y - B.y) <= ROPE_MAX && !hasRope(n.id, r.a) && !hasRope(n.id, r.b)) { const c = ropeCost(Math.hypot(n.x - A.x, n.y - A.y)) + ropeCost(Math.hypot(n.x - B.x, n.y - B.y)); if (G.gold >= c + 20) { addRope(n.id, r.a); addRope(n.id, r.b); } } } }
    /* 부적 붙이기 */
    for (const k in G.tals) while (G.tals[k] > 0) { const pi = DUMB ? lanes[0] : k === 'dark' ? (nx.find(s => s[1] === 'ghost') || [0])[0] : lanes[(R() * lanes.length) | 0]; const r = G.ropes.find(r => !r.tal && crossPath(NODES[r.a], NODES[r.b], pi)) || G.ropes.find(r => !r.tal); if (!r) break; r.tal = k; G.tals[k]--; G.st.tals++; log('부적 붙임', k); calcCycles(); r.hp = r.max; }
    G.p.tx = 360; G.p.ty = 900; startNight(); return;
  }
  if (G.phase === 'night') {
    if (G.dance >= 1 && G.ropes.filter(r => r.broken).length >= 2) { useDance(); return; }
    if (!DUMB && !G.p.retie) { const br = G.ropes.filter(r => r.broken); if (br.length) { const r = br.sort((x, y) => Math.max(NODES[y.a].y, NODES[y.b].y) - Math.max(NODES[x.a].y, NODES[x.b].y))[0]; G.p.retie = r; G.p.rt = 0; const [A, B] = ropePts(r); G.p.tx = (A.x + B.x) / 2; G.p.ty = (A.y + B.y) / 2 + 10; log('처용 보냄', '묶기'); } }
  }
}

/* ---------- 고리 ---------- */
let last = performance.now();
function loop(now) {
  const real = Math.min(.05, (now - last) / 1000); last = now;
  if (G) { const steps = window.__gjFast || (FAST > 1 ? FAST : 1); for (let i = 0; i < steps; i++) update(real); }
  render(); hud(); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.GJ = { scr: (x, y) => { const r = cv.getBoundingClientRect(); return { x: r.left + x / W * r.width, y: r.top + (y + OY) / VH * r.height }; }, get G() { return G; }, newGame, startNight, addRope, placeStake, NODES, pairFor, useDance };
if (BOT || Q.has('auto')) { $('title').style.display = 'none'; newGame(); }
})();













