/* 처용야행 효과: 빛 번짐, 불꽃, 연기, 파편, 충격파, 번개, 바닥 자국, 피해 숫자 */
(function () {
'use strict';
const FX = window.JZFX = {};
/* PERF2-fx 저가폰 성능(12-07) */ const PF2 = window.__P2 || (window.__P2 = (() => { const q = location.search, off = /[?&]noperf2=1/.test(q), x = ((/[?&]p2off=([\w,]+)/.exec(q) || [])[1] || '').split(','); const f = k => !off && x.indexOf(k) < 0 && !(window.__p2x && window.__p2x[k]); f.off = off; return f; })()); FX.lean = 0;
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
let parts = [], decals = [], nums = [], bolts = [], rings = [];
let SHK0 = 0; Object.defineProperty(FX, 'shake', { configurable: true, get() { return SHK0; }, set(v) { v = +v || 0; if (v <= 0) SHK0 = 0; else if (v > SHK0) SHK0 = Math.min(0.6, v); } });   /* FEEL1-shk 흔들림은 더하지 않고 큰 것 하나(약 0.12·중 0.3·강 0.6 상한) */

/* 빛 번짐 그림을 색마다 한 번만 만들어 둔다 */
const glowCache = {};
function glowImg(c, hard) {
  const key = c + '|' + (hard || 0);
  if (glowCache[key]) return glowCache[key];
  const s = 64, cv = document.createElement('canvas'); cv.width = cv.height = s * 2;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(s, s, 0, s, s, s);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(hard ? 0.18 : 0.08, 'rgba(' + c + ',1)');
  gr.addColorStop(hard ? 0.5 : 0.35, 'rgba(' + c + ',' + (hard ? 0.7 : 0.45) + ')');
  gr.addColorStop(1, 'rgba(' + c + ',0)');
  g.fillStyle = gr; g.fillRect(0, 0, s * 2, s * 2);
  return (glowCache[key] = cv);
}
FX.glowImg = glowImg;
/* 연기 덩어리 (보통 섞기) */
const smokeCache = {};
function smokeImg(c) {
  if (smokeCache[c]) return smokeCache[c];
  const s = 48, cv = document.createElement('canvas'); cv.width = cv.height = s * 2;
  const g = cv.getContext('2d');
  for (let i = 0; i < 7; i++) {
    const x = s + rnd(-14, 14), y = s + rnd(-14, 14), r = rnd(18, 30), gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(' + c + ',.55)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, s * 2, s * 2);
  }
  return (smokeCache[c] = cv);
}
FX.glow = function (ctx, x, y, r, c, a, hard) {
  if (a <= 0 || r <= 0) return; if (FX.gb !== undefined && FX.gb-- <= 0) return; /* PERF2-gb3 */
  ctx.globalAlpha = Math.min(1, a); ctx.drawImage(glowImg(c, hard), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1;
};

FX.low = false;
const VIMG = {}; ['vfx_explode', 'vfx_fire', 'vfx_splash', 'vfx_zap', 'vfx_holy', 'vfx_leaf', 'vfx_ice', 'vfx_soul', 'vfx_ring', 'vfx_dust'].forEach(n => { const i = new Image(); i.src = 'img/fx/' + n + '.webp?v=1'; VIMG[n] = i; });   /* 그림체 통일: 그림 효과 소재(가산 합성) */
let vN = 0;
/* VFX2-img 효과 그림 조각(엽전·까치·대문·약초·염주 + 기존 부채·부적): FX.img 는 새 입자 상한(add)을 그대로 따름 */
const V2I = {}; [['coin', 'fx2_coin'], ['magpie', 'fx2_magpie'], ['gate', 'fx2_gate'], ['herb', 'fx2_herb'], ['bead', 'fx2_bead'], ['fan', 'proj_fan'], ['tal', 'proj_tal']].forEach(([k, f]) => { const i = new Image(); i.src = 'img/fx/' + f + '.webp?v=1'; V2I[k] = i; });
FX.im = function (n) { const I = V2I[n]; return I && I.complete && I.naturalWidth ? I : null; };
FX.img = function (n, o) { if (!FX.im(n)) return null; o.kind = 'pimg'; o.n = n; o.t = o.life = o.life || 0.6; o.vx = o.vx || 0; o.vy = o.vy || 0; o.rot = o.rot || 0; o.s = o.s || 10; return add(o); };
FX.vfx = function (n, x, y, r, life, rot) { const im = VIMG[n]; if (!im || !im.complete || !im.naturalWidth || vN >= (FX.low ? (FX.lean >= 1 ? 3 : 6) : 22) /* PERF2-ln */) return; vN++; add({ kind: 'vimg', n, x, y, t: life || 0.4, life: life || 0.4, s: r, rot: rot == null ? rnd(-0.4, 0.4) : rot, vx: 0, vy: 0 }); };
function add(p) { if (FX.lean >= 2 && (p.kind === 'smoke' || p.kind === 'debris' || p.kind === 'leaf' || p.kind === 'paper' || p.kind === 'ember' || (FX.lean >= 3 && p.kind === 'spark'))) return p; /* PERF2-ad 가볍게 2단계: 장식 입자(연기·파편·잎·종이·불티, 3단계 불꽃) 안 만듦 */ if (parts.length >= (FX.low ? (FX.lean >= 1 ? 140 : 240) : 700) /* PERF2-ln2 */) return p; if ((FX._nN | 0) >= (FX.low ? (FX.lean >= 1 ? 24 : 40) : 110)) return p; FX._nN = (FX._nN | 0) + 1; if (p.kind === 'slash') { if ((FX._sN | 0) >= (FX.low ? 6 : 14)) return p; FX._sN = (FX._sN | 0) + 1; } if (p.kind === 'glow' && p.hard && p.s > 60) { if ((FX._fN | 0) >= (FX.low ? 1 : 3)) return p; FX._fN = (FX._fN | 0) + 1; }   /* LAG3-budget */ if ((p.kind === 'glow' || p.kind === 'ember') && (FX._gN | 0) >= (FX.low ? (FX.lean >= 1 ? 16 : 30) : 90)) return p; if (p.kind === 'glow' || p.kind === 'ember') FX._gN = (FX._gN | 0) + 1; parts.push(p); return p; }   /* LAG1-cap 파티클·빛 상한 */
/* kind: glow(가산) spark(가산 선) smoke(연기) debris(파편) ember(가산 작은 불티) leaf(낙엽) */
FX.p = function (o) { o.t = o.life = o.life || 0.5; o.vx = o.vx || 0; o.vy = o.vy || 0; o.s = o.s || 6; o.s2 = o.s2 == null ? o.s : o.s2; return add(o); };

FX.spark = function (x, y, c, n, sp, life) {
  for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(0.35, 1) * (sp || 260); add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: life || rnd(0.15, 0.3), life: life || 0.3, s: rnd(2, 3.5), c: c || '255,220,140', drag: 4 }); }
};
FX.hit = function (x, y, c, big) {
  c = c || '255,230,170';
  if (big) { const q = c.split(',').map(Number), R = q[0], Gn = q[1], B = q[2]; const nm = R > 140 && B > 200 && Gn < 150 ? 'vfx_soul' : B > 200 && R >= 150 && Gn > 200 ? 'vfx_ice' : B > 200 && R < 200 ? (Gn > 215 && R < 150 ? 'vfx_splash' : 'vfx_zap') : R > 220 && Gn > 200 && B < 190 ? 'vfx_holy' : Gn > R + 20 && Gn > B ? 'vfx_leaf' : R > 200 && Gn < 190 ? 'vfx_explode' : null; if (nm) FX.vfx(nm, x, y, 30, 0.24); }
  add({ kind: 'glow', x, y, t: 0.12, life: 0.12, s: big ? 46 : 26, s2: big ? 10 : 6, c });
  FX.spark(x, y, c, big ? 7 : 4, big ? 380 : 260);
};
FX.ring = function (x, y, r, c, life, w, r0) { if (rings.length >= (FX.low ? 14 : 36)) rings.shift();   /* LAG3-ring */ rings.push({ x, y, r, r0: r0 || r * 0.15, c: c || '255,240,200', t: life || 0.35, life: life || 0.35, w: w || 6 }); };
FX.flash = function (x, y, r, c, life) { add({ kind: 'glow', x, y, t: life || 0.15, life: life || 0.15, s: r, s2: r * 0.6, c: c || '255,255,240', hard: 1 }); };
FX.smoke = function (x, y, n, c, sz, rise) {
  for (let i = 0; i < n; i++) add({ kind: 'smoke', x: x + rnd(-8, 8), y: y + rnd(-8, 8), vx: rnd(-30, 30), vy: -rnd(10, rise || 50), t: rnd(0.8, 1.4), life: 1.4, s: sz || rnd(14, 22), s2: (sz || 18) * 2.4, c: c || '70,64,60', rot: rnd(0, TAU), vr: rnd(-1, 1), drag: 1.5 });
};
FX.debris = function (x, y, n, c, sp) {
  for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(80, sp || 300); add({ kind: 'debris', x, y, z: 0, vz: rnd(150, 360), vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, t: rnd(0.5, 0.9), life: 0.9, s: rnd(3, 6), c: c || '#5a4a3a', rot: rnd(0, TAU), vr: rnd(-12, 12), drag: 1.2 }); }
};
FX.ember = function (x, y, c, n, rise) {
  for (let i = 0; i < n; i++) add({ kind: 'glow', x: x + rnd(-10, 10), y: y + rnd(-10, 10), vx: rnd(-30, 30), vy: -rnd(30, rise || 120), t: rnd(0.4, 0.9), life: 0.9, s: rnd(4, 8), s2: 1, c: c || '255,160,60', drag: 1 });
};
/* VFX1-fx 계열별 입자: 얼음 결정(shard)·물방울(drop)·전기 갈래(arc)·잎(leaf)·종이 조각(paper) — 한 프레임 새 입자 상한(add)을 그대로 따름 */
FX.shard = function (x, y, n, c) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(90, 220); add({ kind: 'shard', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, grav: 520, t: rnd(0.35, 0.6), life: 0.6, s: rnd(4, 7), rot: rnd(0, TAU), vr: rnd(-10, 10), c: c || '#e4f8ff', drag: 1.5 }); } };
FX.drop = function (x, y, n) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(70, 180); add({ kind: 'drop', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, grav: 700, t: rnd(0.3, 0.45), life: 0.45, s: rnd(2.5, 4), drag: 1 }); } };
FX.arc = function (x, y, r, n, c) { for (let i = 0; i < n; i++) { const pts = []; let a = rnd(0, TAU), px = x + Math.cos(a) * r * 0.2, py = y + Math.sin(a) * r * 0.2; pts.push(px, py); for (let k = 0; k < 4; k++) { a += rnd(-0.9, 0.9); px += Math.cos(a) * r * 0.32; py += Math.sin(a) * r * 0.32; pts.push(px, py); } add({ kind: 'arc', x: 0, y: 0, pts, t: 0.15, life: 0.15, s: 2.2, c: c || '215,238,255' }); } };
FX.leafs = function (x, y, n, c) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(60, 170); add({ kind: 'leaf', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, grav: 140, t: rnd(0.5, 0.8), life: 0.8, s: rnd(4, 6.5), rot: rnd(0, TAU), vr: rnd(-8, 8), c: c || '#6cc84a', drag: 2.2 }); } };
FX.paper = function (x, y, n) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(80, 200); add({ kind: 'paper', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, grav: 160, t: rnd(0.5, 0.8), life: 0.8, s: rnd(4, 6), rot: rnd(0, TAU), vr: rnd(-9, 9), drag: 2.5 }); } };
FX.trail = function (x, y, c, s, life) { if (FX.lean >= 2) return; /* PERF2-tr 가볍게 2단계: 투사체 꼬리 빛 생략 */ add({ kind: 'glow', x, y, t: life || 0.22, life: life || 0.22, s: s || 10, s2: 1, c }); };
FX.decal = function (o) { if (FX.lean >= 3 || (FX.lean >= 2 && o.kind === 'goo')) return; /* PERF2-dl */ o.t = o.life = o.life || 6; decals.push(o); if (decals.length > 120) decals.shift(); };
FX.scorch = function (x, y, r) { FX.decal({ kind: 'scorch', x, y, r, life: 7, rot: rnd(0, TAU) }); };
FX.goo = function (x, y, c, r) { FX.decal({ kind: 'goo', x, y, r: r || 16, c: c || '120,190,60', life: 5, rot: rnd(0, TAU), seed: Math.random() }); };

/* 폭발: 하얀 섬광 → 불덩이 → 충격파 → 불티와 파편 → 연기 → 그을음 */
FX.explode = function (x, y, r, pal) {
  const P = pal === 'purple' ? ['220,140,255', '160,80,255', '90,40,160'] : pal === 'blue' ? ['200,240,255', '90,180,255', '40,80,160'] : pal === 'green' ? ['230,255,170', '150,230,60', '60,110,30'] : ['255,240,190', '255,150,40', '200,60,20'];
  add({ kind: 'glow', x, y, t: 0.07, life: 0.07, s: r * 1.5, s2: r * 1.0, c: '255,255,255', hard: 1 }); /* FL1 흰 번쩍 줄임 */
  add({ kind: 'glow', x, y, t: 0.38, life: 0.38, s: r * 1.6, s2: r * 0.6, c: P[1], hard: 1 });
  for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), v = rnd(30, 110) * r / 60; add({ kind: 'glow', x: x + Math.cos(a) * r * 0.2, y: y + Math.sin(a) * r * 0.15, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 20, t: rnd(0.25, 0.5), life: 0.5, s: rnd(0.4, 0.7) * r, s2: r * 0.1, c: i % 3 ? P[1] : P[0], hard: 1, drag: 3 }); }
  FX.ring(x, y, r * 1.35, P[0], 0.32, Math.max(4, r / 9));
  FX.spark(x, y, P[0], 10 + (r / 8 | 0), r * 6, 0.35);
  FX.debris(x, y, 6 + (r / 15 | 0), '#3a2e26', r * 5);
  FX.smoke(x, y - r * 0.2, 4 + (r / 20 | 0), pal ? '60,50,70' : '70,60,55', r * 0.35, 60);
  if (pal !== 'blue') FX.scorch(x, y, r * 0.9);
  { const nm = pal === 'blue' ? 'vfx_splash' : pal === 'green' ? 'vfx_leaf' : pal === 'purple' ? null : 'vfx_explode'; if (nm) FX.vfx(nm, x, y - r * 0.1, r * 1.3, 0.42); FX.vfx('vfx_ring', x, y + r * 0.15, r * 1.5, 0.34, 0); if (pal === 'purple') FX.vfx('vfx_soul', x, y - r * 0.3, r * 1.2, 0.55, 0); if (!pal || pal === 'fire') FX.vfx('vfx_fire', x, y - r * 0.35, r * 0.8, 0.5, 0); }
  FX.shake = Math.min(0.2, r / 450);   /* FEEL1-ex 흔한 폭발은 약하게(강은 큰 순간만) */
};

/* 번개: 꺾인 선을 미리 만들어 두고 세 겹으로 그린다 */
function jag(x1, y1, x2, y2, dev, depth, out) {
  if (depth <= 0) { out.push([x2, y2]); return; }
  const mx = (x1 + x2) / 2 + rnd(-dev, dev), my = (y1 + y2) / 2 + rnd(-dev, dev) * 0.5;
  jag(x1, y1, mx, my, dev / 2, depth - 1, out); jag(mx, my, x2, y2, dev / 2, depth - 1, out);
}
FX.bolt = function (pts, c, life, w) {
  const paths = [];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y), o = [[a.x, a.y]]; jag(a.x, a.y, b.x, b.y, Math.min(60, d * 0.25), 4, o); paths.push(o); }
  /* 곁가지 */
  const br = [];
  for (const p of paths) for (let k = 0; k < 2; k++) { const s = p[(Math.random() * p.length) | 0], o = [[s[0], s[1]]], a = rnd(0, TAU), L = rnd(20, 50); jag(s[0], s[1], s[0] + Math.cos(a) * L, s[1] + Math.sin(a) * L, 12, 3, o); br.push(o); }
  bolts.push({ paths, br, c: c || '150,210,255', t: life || 0.22, life: life || 0.22, w: w || 1 });
};
FX.skyBolt = function (x, y, c, w) {
  FX.bolt([{ x: x + rnd(-80, 80), y: y - 700 }, { x, y }], c || '170,200,255', 0.3, w || 1.6);
  FX.flash(x, y, 90, c || '200,220,255', 0.2);
  FX.ring(x, y, 70, c || '200,230,255', 0.3, 5);
  FX.spark(x, y, c || '220,240,255', 12, 420);
  FX.scorch(x, y, 26);
  FX.vfx('vfx_zap', x, y, 78, 0.3);
};

/* 피해 숫자 */
FX.fmt = v => typeof v === 'string' ? v : v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e4 ? (v / 1e3).toFixed(1) + 'K' : String(Math.round(v));
const NUMC = new Map();   /* LAG2-numc */
FX.num = function (x, y, v, crit, col, sm) { if (FX.lean >= 2 && sm) return; /* PERF2-nm 가볍게 2단계: 지속 피해 작은 숫자 생략 */   /* FEEL1-num sm: 지속 피해 숫자 작게 */
  /* 같은 적 근처 0.2초 안 숫자는 하나로 합친다 */
  if (typeof v === 'number') for (let i = nums.length - 1; i >= 0 && i >= nums.length - 24; i--) { const n = nums[i]; if (typeof n.v === 'number' && !!n.crit === !!crit && n.col === col && n.life - n.t < 0.35 && Math.abs(n.ox - x) < 40 && Math.abs(n.oy - y) < 56) { n.v += v; if ((n.rf = (n.rf || 0) + 1) <= 3) n.t = Math.max(n.t, n.life - 0.1); return; } }   /* DN3 같은 자리 묶기, 갱신 3번까지 */
  { const B = window.JZB && window.JZB.G, cap = B && B.low ? 8 : 14;   /* LAG3-numcap */ while (nums.length >= cap) { let k = nums.findIndex(q => typeof q.v === 'number'); if (k < 0) k = 0; nums.splice(k, 1); } }   /* DN4 화면 숫자 상한 24(원활 12), 치명 0.6초 */
  const lf = crit && typeof v === 'number' ? 0.6 : 0.8;
  nums.push({ x: x + rnd(-8, 8), y, ox: x, oy: y, v, crit, col, sm, t: lf, life: lf, vy: crit && typeof v === 'number' ? -rnd(140, 170) : -rnd(70, 100) });   /* FEEL1-num2 치명타는 높이 튐 */
};

/* 크고 깔끔한 초승달 베기 한 번 (영웅·처용 근접 공통) */
FX.slash = function (x, y, ang, c, R, life) { add({ kind: 'slash', x, y, ang: ang || 0, c: c || '255,80,60', R: R || 70, t: life || 0.24, life: life || 0.24, s: 0, s2: 0 }); };
FX.reset = function () { parts = []; decals = []; nums = []; bolts = []; rings = []; FX.shake = 0; };
FX.count = () => parts.length;

FX.update = function (dt) {
  vN = 0; FX._gN = 0; FX._nN = 0; FX._sN = 0; FX._fN = 0; for (const p of parts) { if (p.t > dt) { if (p.kind === 'slash') FX._sN++; else if (p.kind === 'glow' && p.hard && p.s > 60) FX._fN++; } }   /* LAG3-cnt */
  for (const p of parts) {
    p.t -= dt; if (p.kind === 'vimg' && p.t > 0) vN++; if ((p.kind === 'glow' || p.kind === 'ember') && p.t > 0) FX._gN++;   /* LAG1-gn */
    if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.kind === 'debris') { p.vz -= 900 * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz *= -0.35; p.vx *= 0.6; p.vy *= 0.6; } p.rot += p.vr * dt; }
    else if (p.rot != null) p.rot += (p.vr || 0) * dt;
    if (p.grav) p.vy += p.grav * dt;
    if (p.floor != null && p.y > p.floor && p.vy > 0) { p.y = p.floor; p.vy *= -0.35; p.vx *= 0.6; if (p.vr) p.vr *= 0.5; }   /* VFX2-floor 엽전이 땅에 튕김 */
  }
  parts = parts.filter(p => p.t > 0);
  for (const d of decals) d.t -= dt; decals = decals.filter(d => d.t > 0);
  for (const n of nums) { n.t -= dt; n.y += n.vy * dt; n.vy *= Math.max(0, 1 - 3.5 * dt); } nums = nums.filter(n => n.t > 0);
  for (const b of bolts) b.t -= dt; bolts = bolts.filter(b => b.t > 0);
  for (const r of rings) r.t -= dt; rings = rings.filter(r => r.t > 0);
  if (SHK0 > 0) SHK0 = Math.max(0, SHK0 - dt);   /* FEEL1-shk2 */
};

/* 바닥 자국: 인물보다 먼저 그린다 */
/* PERF2-dec 바닥 자국: 화면 밖 안 그림, 그을음은 미리 구운 그림 한 장(그라데이션 매번 만들기 없음), 점액은 경로 하나로 채우기, save/restore 대신 행렬 직접. 가볍게 1단계 그을음 최근 16개·2단계 6개·3단계 자국 안 그림 */
let SCI = null; function scorchImg() { if (SCI) return SCI; const s = 64, cv = document.createElement('canvas'); cv.width = cv.height = s * 2; const g = cv.getContext('2d'), gr = g.createRadialGradient(s, s, 0, s, s, s); gr.addColorStop(0, 'rgba(20,14,10,0.55)'); gr.addColorStop(0.6, 'rgba(30,20,14,0.35)'); gr.addColorStop(1, 'rgba(30,20,14,0)'); g.fillStyle = gr; g.fillRect(0, 0, s * 2, s * 2); SCI = cv; return cv; }
function pf2Decals(ctx) { if (FX.lean >= 3) return; const T = ctx.getTransform(), V = FX.view, ga0 = ctx.globalAlpha; let skip = 0; if (FX.lean >= 1) { let ns = 0; for (const d of decals) if (d.kind === 'scorch') ns++; skip = Math.max(0, ns - (FX.lean >= 2 ? 6 : 16)); }
  for (const d of decals) { if (d.kind === 'scorch' && skip > 0) { skip--; continue; } const R2 = d.r * 2; if (V && (d.x + R2 < V[0] || d.x - R2 > V[2] || d.y + R2 < V[1] || d.y - R2 > V[3])) continue;
    const a = Math.min(1, d.t / 1.5), cs = Math.cos(d.rot || 0), sn = Math.sin(d.rot || 0), la = cs, lb = sn, lc = -sn * 0.62, ld = cs * 0.62;
    ctx.setTransform(T.a * la + T.c * lb, T.b * la + T.d * lb, T.a * lc + T.c * ld, T.b * lc + T.d * ld, T.a * d.x + T.c * d.y + T.e, T.b * d.x + T.d * d.y + T.f);
    if (d.kind === 'scorch') { ctx.globalAlpha = ga0 * a; ctx.drawImage(scorchImg(), -d.r, -d.r, d.r * 2, d.r * 2);
      if (d.t > d.life - 1.2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (d.t - (d.life - 1.2)) / 1.2 * 0.5; ctx.drawImage(glowImg('255,100,30'), -d.r * 0.7, -d.r * 0.7, d.r * 1.4, d.r * 1.4); ctx.globalCompositeOperation = 'source-over'; } }
    else if (d.kind === 'goo') { ctx.globalAlpha = ga0; ctx.fillStyle = 'rgba(' + d.c + ',' + 0.75 * a + ')'; let s = d.seed * 1000; const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      ctx.beginPath(); ctx.moveTo(d.r * 0.7, 0); ctx.arc(0, 0, d.r * 0.7, 0, TAU); for (let i = 0; i < 6; i++) { const an = R() * TAU, L = d.r * (0.7 + R() * 0.8), rr = d.r * (0.15 + R() * 0.22), px = Math.cos(an) * L, py = Math.sin(an) * L; ctx.moveTo(px + rr, py); ctx.arc(px, py, rr, 0, TAU); } ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,' + 0.25 * a + ')'; ctx.beginPath(); ctx.arc(-d.r * 0.25, -d.r * 0.25, d.r * 0.2, 0, TAU); ctx.fill(); } }
  ctx.setTransform(T.a, T.b, T.c, T.d, T.e, T.f); ctx.globalAlpha = ga0; ctx.globalCompositeOperation = 'source-over'; }
FX.drawDecals = function (ctx) { if (PF2('dec')) return pf2Decals(ctx); /* PERF2-dec2 */
  for (const d of decals) {
    const a = Math.min(1, d.t / 1.5);
    ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot || 0); ctx.scale(1, 0.62);
    if (d.kind === 'scorch') {
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, d.r);
      gr.addColorStop(0, 'rgba(20,14,10,' + 0.55 * a + ')'); gr.addColorStop(0.6, 'rgba(30,20,14,' + 0.35 * a + ')'); gr.addColorStop(1, 'rgba(30,20,14,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, d.r, 0, TAU); ctx.fill();
      if (d.t > d.life - 1.2) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (d.t - (d.life - 1.2)) / 1.2 * 0.5; ctx.drawImage(glowImg('255,100,30'), -d.r * 0.7, -d.r * 0.7, d.r * 1.4, d.r * 1.4); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    } else if (d.kind === 'goo') {
      ctx.fillStyle = 'rgba(' + d.c + ',' + 0.75 * a + ')';
      let s = d.seed * 1000;
      const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      ctx.beginPath(); ctx.arc(0, 0, d.r * 0.7, 0, TAU); ctx.fill();
      for (let i = 0; i < 6; i++) { const an = R() * TAU, L = d.r * (0.7 + R() * 0.8); ctx.beginPath(); ctx.arc(Math.cos(an) * L, Math.sin(an) * L, d.r * (0.15 + R() * 0.22), 0, TAU); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,' + 0.25 * a + ')'; ctx.beginPath(); ctx.arc(-d.r * 0.25, -d.r * 0.25, d.r * 0.2, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
};

/* 위에 덮는 효과 */
FX.draw = function (ctx) {
  /* 연기와 파편 (보통 섞기) */
  const V9 = PF2('fxv') ? FX.view : null; /* PERF2-fxv2 화면 밖(여유 200) 조각 안 그림 */
  for (const p of parts) {
    if (V9 && p.kind !== 'rope' && (p.x < V9[0] - 200 || p.x > V9[2] + 200 || p.y < V9[1] - 200 || p.y > V9[3] + 200)) continue;
    if (p.kind === 'smoke') {
      const k = p.t / p.life, s = p.s2 + (p.s - p.s2) * k;
      ctx.globalAlpha = Math.min(1, k * 1.6) * 0.8; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.drawImage(smokeImg(p.c), -s, -s, s * 2, s * 2); ctx.restore();
    } else if (p.kind === 'debris') {
      ctx.globalAlpha = Math.min(1, p.t * 3); ctx.save(); ctx.translate(p.x, p.y - p.z); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.7); ctx.restore();
    } else if (p.kind === 'slash') {
      const k = 1 - p.t / p.life, R = p.R * (0.75 + 0.35 * Math.min(1, k * 2.2)), sw = 2.3, a0 = p.ang - sw / 2, a1 = a0 + sw * Math.min(1, k * 3.2), th = R * 0.34 * (1 - k * 0.55);
      ctx.globalAlpha = Math.min(1, (1 - k) * 2.2); ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, 0.7);
      ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.arc(Math.cos((a0 + a1) / 2) * -th, Math.sin((a0 + a1) / 2) * -th, R * 0.92, a1, a0, true); ctx.closePath();
      ctx.fillStyle = 'rgba(' + p.c + ',0.92)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke(); ctx.restore();
    } else if (p.kind === 'leaf') {
      ctx.globalAlpha = Math.min(1, p.t * 2, 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.45, 0, 0, TAU); ctx.fill(); ctx.restore();
    } else if (p.kind === 'shard') { /* VFX1-fxd 얼음 결정 */
      ctx.globalAlpha = Math.min(1, p.t * 3); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.beginPath(); ctx.moveTo(0, -p.s * 1.4); ctx.lineTo(p.s * 0.55, 0); ctx.lineTo(0, p.s * 1.4); ctx.lineTo(-p.s * 0.55, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(80,165,230,.9)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
    } else if (p.kind === 'drop') {
      ctx.globalAlpha = Math.min(1, p.t * 3); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx)); ctx.fillStyle = 'rgba(130,205,255,.95)'; ctx.beginPath(); ctx.ellipse(0, 0, p.s * 1.7, p.s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(p.s * 0.5, -p.s * 0.3, p.s * 0.35, 0, TAU); ctx.fill(); ctx.restore();
    } else if (p.kind === 'paper') {
      ctx.globalAlpha = Math.min(1, p.t * 2); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(0.35 + 0.65 * Math.abs(Math.cos(p.rot * 2.3)), 1); ctx.fillStyle = '#fbe6a8'; ctx.fillRect(-p.s * 0.6, -p.s, p.s * 1.2, p.s * 2); ctx.fillStyle = '#c8281e'; ctx.fillRect(-p.s * 0.15, -p.s * 0.7, p.s * 0.3, p.s * 1.3); ctx.restore();
    } else if (p.kind === 'pimg') { /* VFX2-pimg 그림 조각 */
      const I = V2I[p.n], k = p.t / p.life, w = p.s * 2, h = w * I.naturalHeight / I.naturalWidth;
      ctx.globalAlpha = Math.min(1, k * (p.fo || 4)); ctx.save(); ctx.translate(p.x, p.y); if (p.rot) ctx.rotate(p.rot); if (p.flip) ctx.scale(-1, 1); if (p.spin) ctx.scale(0.3 + 0.7 * Math.abs(Math.cos(p.t * p.spin)), 1); ctx.drawImage(I, -w / 2, -h / 2, w, h); ctx.restore();
    } else if (p.kind === 'rope') { /* VFX2-rope 오랏줄·줄타기 줄(꼰 줄 + 감긴 고리, 붙은 적을 따라감) */
      if (p.en) { if (p.en.dead) { p.t = 0; continue; } p.x2 = p.en.x; p.y2 = p.en.y - p.en.hh * 0.42; }
      const k = p.t / p.life, lw = p.s || 4, mx = (p.x + p.x2) / 2, my = (p.y + p.y2) / 2 + (p.sag || 0);
      ctx.globalAlpha = Math.min(1, k * 5); ctx.lineCap = 'round';
      if (!p.coil) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(mx, my, p.x2, p.y2); ctx.strokeStyle = p.c2 || '#5a0e10'; ctx.lineWidth = lw + 2.5; ctx.stroke(); ctx.strokeStyle = p.c || '#d8343a'; ctx.lineWidth = lw; ctx.stroke(); ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(255,225,205,.7)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.setLineDash([]); }
      else for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(p.x2, p.y2 + (i - 1) * p.coil * 0.5, p.coil, p.coil * 0.3, 0, 0.15, Math.PI - 0.15); ctx.strokeStyle = p.c2 || '#5a0e10'; ctx.lineWidth = lw + 2.5; ctx.stroke(); ctx.strokeStyle = p.c || '#d8343a'; ctx.lineWidth = lw; ctx.stroke(); }
    } else if (p.kind === 'ink') { /* VFX2-ink 먹 붓 획 */
      const k = p.t / p.life, q = Math.min(1, (1 - k) * 5); ctx.globalAlpha = Math.min(1, k * 2.5) * 0.9; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, p.R * 0.6, p.R, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 0.7 * q); ctx.strokeStyle = 'rgba(20,18,30,.92)'; ctx.lineWidth = p.s; ctx.stroke(); ctx.strokeStyle = 'rgba(70,70,100,.7)'; ctx.lineWidth = p.s * 0.4; ctx.stroke(); ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'lighter';
  for (const r of rings) {
    const k = 1 - r.t / r.life, rr = r.r0 + (r.r - r.r0) * (1 - Math.pow(1 - k, 2.2));
    ctx.save(); ctx.translate(r.x, r.y); ctx.scale(1, 0.62);
    ctx.strokeStyle = 'rgba(' + r.c + ',' + (1 - k) * 0.9 + ')'; ctx.lineWidth = r.w * (1 - k * 0.6);
    ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
    if (rings.length < 18) { ctx.strokeStyle = 'rgba(255,255,255,' + (1 - k) * 0.6 + ')'; ctx.lineWidth = r.w * 0.35; ctx.stroke(); }   /* LAG3-ring2 */
    ctx.restore();
  }
  for (const p of parts) {
    if (V9 && p.kind !== 'arc' && p.kind !== 'line2' && (p.x < V9[0] - 200 || p.x > V9[2] + 200 || p.y < V9[1] - 200 || p.y > V9[3] + 200)) continue; /* PERF2-fxv3 */
    if (p.kind === 'glow') {
      const k = p.t / p.life, s = p.s2 + (p.s - p.s2) * k;
      ctx.globalAlpha = Math.min(1, k * 2.2); ctx.drawImage(glowImg(p.c, p.hard), p.x - s, p.y - s, s * 2, s * 2);
    } else if (p.kind === 'vimg') {
      const k = p.t / p.life, age = 1 - k, sc = p.s * (0.5 + 0.55 * Math.min(1, age * 5) + 0.2 * age), gc = ctx.globalCompositeOperation;
      ctx.globalAlpha = Math.min(1, k * 2.6); ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.translate(p.x, p.y); if (p.rot) ctx.rotate(p.rot); ctx.drawImage(VIMG[p.n], -sc, -sc, sc * 2, sc * 2); ctx.restore(); ctx.globalCompositeOperation = gc;
    } else if (p.kind === 'arc') { /* VFX1-fxa 전기 갈래 */
      ctx.globalAlpha = Math.min(1, p.t / p.life * 1.6); ctx.strokeStyle = 'rgb(' + p.c + ')'; ctx.lineWidth = p.s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.pts[0], p.pts[1]); for (let i = 2; i < p.pts.length; i += 2) ctx.lineTo(p.pts[i], p.pts[i + 1]); ctx.stroke();
    } else if (p.kind === 'line2') { /* VFX2-line 총알 궤적 */
      const k = p.t / p.life; ctx.globalAlpha = k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x2, p.y2); ctx.strokeStyle = 'rgba(' + p.c + ',.55)'; ctx.lineWidth = p.s * 2.2; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,235,.95)'; ctx.lineWidth = p.s * 0.6; ctx.stroke();
    } else if (p.kind === 'spark') {
      const k = p.t / p.life;
      ctx.globalAlpha = Math.min(1, k * 2); ctx.strokeStyle = 'rgb(' + p.c + ')'; ctx.lineWidth = p.s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  for (const b of bolts) {
    const k = b.t / b.life, fl = 0.6 + 0.4 * Math.sin(b.t * 90);
    const pass = (paths, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; for (const p of paths) { ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.stroke(); } };
    pass(b.paths, 16 * b.w, 'rgba(' + b.c + ',' + 0.35 * k * fl + ')');
    pass(b.paths, 7 * b.w, 'rgba(' + b.c + ',' + 0.9 * k + ')');
    pass(b.paths, 2.5 * b.w, 'rgba(255,255,255,' + k + ')');
    pass(b.br, 3 * b.w, 'rgba(' + b.c + ',' + 0.7 * k + ')');
  }
  ctx.globalCompositeOperation = 'source-over';
};

/* 피해 숫자: 화면 좌표로 그린다. toS(x,y) -> [sx, sy] */
const GLY = new Map(); let FR5 = 0, FR5t = -1e9; const fr5 = () => { if (FR5) return 1; const n5 = performance.now(); if (n5 - FR5t < 700) return 0; FR5t = n5; try { if (!window.KZ_FONT_T || (document.fonts && document.fonts.check('400 20px "KZTitle"', '0'))) FR5 = 1; } catch (e) { FR5 = 1; } return FR5; }; /* UI5-fr 글꼴이 늦게 오면 숫자 조각 다시 그림 */   /* LAG3-glyph 글자 조각 캐시 */
function glyph(ch, col, crit) { const key = ch + '|' + col + '|' + crit + '|' + fr5(); let g = GLY.get(key); if (g) return g; const bs = (crit ? 42 : 28) * 2, c3 = document.createElement('canvas'), x3 = c3.getContext('2d'), fnt = (window.KZ_FONT_T ? '400 ' : '900 ') + bs + 'px ' + (window.KZ_FONT_T || window.KZ_FONT || '"Pretendard","Malgun Gothic",sans-serif'); /* UI1-ff1 게임 글꼴 */ /* UI5-nf 피해 숫자는 제목 글꼴 KZTitle */ x3.font = fnt; const w = Math.ceil(x3.measureText(ch).width); c3.width = w + 16; c3.height = Math.ceil(bs * 1.3) + 12; x3.font = fnt; x3.textAlign = 'left'; x3.textBaseline = 'middle'; x3.lineJoin = 'round'; x3.lineWidth = bs * 0.2; x3.strokeStyle = 'rgba(46,26,16,0.96)'; /* UI5-nf2 갈색 외곽선 */ x3.strokeText(ch, 8, c3.height / 2); x3.fillStyle = col; x3.fillText(ch, 8, c3.height / 2); g = { im: c3, w, h: c3.height }; GLY.set(key, g); return g; }
const NUMW = new Map(); function numW(txt, col, cr) { /* PERF2-num2 글자 조각을 이어 붙인 숫자 한 장(같은 자리·크기) */ const key = txt + '|' + col + '|' + cr + '|' + fr5(); let o = NUMW.get(key); if (o) return o; const gs = []; let tw = 0; for (const ch of txt) { const g = glyph(ch, col, cr); gs.push(g); tw += g.w; } const h = gs.length ? gs[0].h : 1, cw = tw + 16, cv = document.createElement('canvas'); cv.width = Math.max(1, cw); cv.height = h; const x = cv.getContext('2d'); let cx = 0; for (const g of gs) { x.drawImage(g.im, cx, 0); cx += g.w; } o = { im: cv, tw, cw, h }; if (NUMW.size > 240) NUMW.delete(NUMW.keys().next().value); NUMW.set(key, o); return o; }
FX.drawNums = function (ctx, toS) {
  if (true) { for (const n of nums) { const age = n.life - n.t, pop = n.crit ? (age < 0.12 ? 1.6 - age / 0.12 * 0.5 : 1.1) : age < 0.08 ? 1.35 - age / 0.08 * 0.35 : 1 /* FEEL1-pop 치명타 크게 튀었다 조금 크게 남음 */, s = toS(n.x, n.y), txt = FX.fmt(n.v) + (n.crit ? '!' : ''), col = n.col || (n.crit ? '#ffd84a' : '#ffffff'), cr = n.crit ? 1 : 0, sc = pop * (n.sm ? 0.36 : 0.5);   /* FEEL1-sm */ ctx.globalAlpha = Math.min(1, n.t / 0.25); if (PF2('num')) { const W2 = numW(txt, col, cr); ctx.drawImage(W2.im, s[0] - W2.tw * sc / 2 - 8 * sc, s[1] - W2.h * sc / 2, W2.cw * sc, W2.h * sc); continue; } /* PERF2-num */ let tw = 0; const gs = []; for (const ch of txt) { const g = glyph(ch, col, cr); gs.push(g); tw += g.w; } let x = s[0] - tw * sc / 2; for (const g of gs) { ctx.drawImage(g.im, x - 8 * sc, s[1] - g.h * sc / 2, g.im.width * sc, g.h * sc); x += g.w * sc; } } ctx.globalAlpha = 1; return; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (const n of nums) {
    const age = n.life - n.t, pop = age < 0.08 ? 1.35 - age / 0.08 * 0.35 : 1, s = toS(n.x, n.y);
    const size = (n.crit ? 42 : 28) * pop;
    ctx.globalAlpha = Math.min(1, n.t / 0.25);
    { const txt = FX.fmt(n.v) + (n.crit ? '!' : ''), col = n.col || (n.crit ? '#ffd84a' : '#ffffff'), key = txt + '|' + col + '|' + (n.crit ? 1 : 0); let im = NUMC.get(key);   /* LAG2-num 미리 그린 숫자 */
      if (!im) { const bs = n.crit ? 42 : 28, c3 = document.createElement('canvas'), x3 = c3.getContext('2d'), fnt = '900 ' + bs * 2 + 'px ' + (window.KZ_FONT || '"Pretendard","Malgun Gothic",sans-serif'); /* UI1-ff2 */ x3.font = fnt; const tw = Math.ceil(x3.measureText(txt).width) + 24; c3.width = tw; c3.height = Math.ceil(bs * 2 * 1.3) + 12; x3.font = fnt; x3.textAlign = 'center'; x3.textBaseline = 'middle'; x3.lineJoin = 'round'; x3.lineWidth = (n.crit ? 7 : 6) * 2; x3.strokeStyle = '#1a1014'; x3.strokeText(txt, tw / 2, c3.height / 2); x3.fillStyle = col; x3.fillText(txt, tw / 2, c3.height / 2); im = c3; if (NUMC.size > 160) NUMC.delete(NUMC.keys().next().value); NUMC.set(key, im); }
      const sc = size / ((n.crit ? 42 : 28) * 2); ctx.drawImage(im, s[0] - im.width * sc / 2, s[1] - im.height * sc / 2, im.width * sc, im.height * sc); }
  }
  ctx.globalAlpha = 1;
};
})();
