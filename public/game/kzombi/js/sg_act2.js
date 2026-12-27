/* ACT-A 2막 '악몽의 조선'(31~60장) — 새 전투 데이터. 표지 ACT-A
   1막 새 지도를 바탕(base)으로 좌우 뒤집고(mirror) 몇 칸 바꿈(edit) + 꿈 규칙 4개:
   rift 꿈의 틈(R 칸에서 밤 중 적이 나옴, 낮에 예고) · mut 역병 변이(분열·질주·재생·역병 구름·혼화·폭주·흡혈) ·
   fake 허깨비(몽마의 가짜 적, 방울탑/무녀탑 둘레에서 사라짐) · gawi 가위눌림(가위귀가 장수를 재움).
   그림은 모두 옛 그림 재사용(nb_wolf·xwisp·nb_cwolf·nb_goblin·yeoksin 색 덧칠). */
(function () {
'use strict';
const W = window, SGACT = W.SGACT = W.SGACT || {}; SGACT.rules = SGACT.rules || {};
const RU = SGACT.rules, api = () => SGACT.api, SG = () => W.SGD;
const T12 = (ko, en, zh, tw, ja, vi, fr, es, pt, id, th, ar) => [ko, en, zh, tw, ja, vi, fr, es, pt, id, th, ar];
const dist = (a, b, x, y) => Math.hypot(a - x, b - y);
const BOT = () => !!W.__sgBot, SMART = () => !!(W.__sgBot && !W.__sgBot.dumb);
/* 꿈의 틈 칸 'R'(지나감, 못 지음 = 여울처럼) */
function glyphs() { const S = SG(); if (!S || !S.GLYPH) return false; if (!S.GLYPH.R) S.GLYPH.R = (M, c, r) => { (M.ford = M.ford || []).push([c, r]); (M.rift = M.rift || []).push([c, r]); }; return true; }
/* 방울탑(엔진에 bell 이 생기면 그것, 없으면 무녀탑 lady 가 대신) */
const bellK = () => (SG() && SG().TW && SG().TW.bell) ? 'bell' : 'lady';
function bells(G) { const a = api(), L = []; for (const i in (G.tw || {})) { const t = G.tw[i]; if (t && t.k === bellK()) { const c = i % a.COLS(), r = (i / a.COLS()) | 0; L.push({ x: a.cx(c), y: a.cy(r), R: 130 * (1 + .1 * ((t.lv || 1) - 1)) }); } } return L; }
const inBell = (G, x, y) => bells(G).some(b => dist(b.x, b.y, x, y) < b.R);
function spawnX(G, k, tag) { G.__tag = tag || 1; let e = null; try { e = api().spawn(k, 0); } finally { G.__tag = 0; } return e; }
function moveTo(e, c, r) { const a = api(); e.c = c; e.r = r; e.x = a.cx(c) + (Math.random() * 10 - 5); e.y = a.cy(r); }
function noGold(G, e) { const S = SG(), d = S.EN[e.k] || {}; G.gold -= (d.g || 1) / ((S.K.n && S.K.n[G.ch]) || 1); }
function vanish(G, e, col) { e.dead = 1; e.hp = 0; const a = api(); a.fx({ k: 'ring', x: e.x, y: e.y - 30, t: 0, life: .5, col: col || '200,150,255', R: 40 }); }
const dbg = k => { const D0 = W.__a2dbg; if (D0) D0[k] = (D0[k] || 0) + 1; };
const chData = G => { const K = G.ch, act = K <= 30 ? 1 : K <= 60 ? 2 : Math.floor((K - 1) / 30) + 1, n = act === 2 ? K - 30 : K - 30 * (act - 1), A = SGACT.acts && SGACT.acts[act]; return (A && A.chapters && A.chapters[n]) || {}; };

/* ---------- 꿈 밤 덮개(모든 2막 장) ---------- */
RU.a2_dream = {
  draw(ctx, G, day) { if (day) return; const a = api(); ctx.save(); ctx.fillStyle = 'rgba(120,60,200,.10)'; ctx.fillRect(0, a.GY(), a.W(), a.ROWS() * a.CS()); ctx.restore(); }
};

/* ---------- 꿈의 틈 ---------- */
RU.a2_rift = {
  init(G, M) { G.rift = { cells: (M && M.rift) || [], q: [], t: 0, warned: {} }; },
  nightStart(G, n) { const R = G.rift; if (!R) return; R.q = []; R.t = 0; const W0 = (chData(G).rift || {})[n + 1] || [];
    for (const w of W0) { const [ri, k, cnt, gap] = w; const N = Math.max(1, Math.round(cnt * ((SG().K.n && SG().K.n[G.ch]) || 1))); for (let j = 0; j < N; j++) R.q.push({ at: 4 + j * gap, ri, k }); }
    R.q.sort((a, b) => a.at - b.at); if (R.q.length && !BOT()) { api().hint(api().T('a2_h_rift'), 3); api().snd('boss'); } },
  dayStart(G, n) { const R = G.rift; if (R) R.q = []; },
  tick(G, dt) { const R = G.rift; if (!R || G.phase !== 'night' || !R.q.length) return; R.t += dt;
    while (R.q.length && R.q[0].at <= R.t) { const s = R.q.shift(), cell = R.cells[s.ri % Math.max(1, R.cells.length)]; if (!cell) continue; const e = api().spawn(s.k, 0); if (e) { moveTo(e, cell[0], cell[1]); e.rift = 1; dbg('rift'); } } },
  draw(ctx, G, day) { const R = G.rift; if (!R || !R.cells.length) return; const a = api(), CS = a.CS(); const nxt = day ? ((chData(G).rift || {})[G.night + 1] || []) : null; const act = new Set(day ? nxt.map(w => w[0] % R.cells.length) : []);
    R.cells.forEach(([c, r], i) => { const x = a.cx(c), y = a.cy(r), on = !day || act.has(i), pul = .5 + .5 * Math.sin(G.t * 4 + i);
      ctx.save(); ctx.globalAlpha = on ? .55 + .3 * pul : .22; const g = ctx.createRadialGradient ? ctx.createRadialGradient(x, y, 4, x, y, CS * .5) : null; if (g) { g.addColorStop(0, 'rgba(230,180,255,.95)'); g.addColorStop(1, 'rgba(90,30,160,0)'); ctx.fillStyle = g; } else ctx.fillStyle = 'rgba(160,90,240,.6)';
      ctx.beginPath(); ctx.ellipse ? ctx.ellipse(x, y, CS * .42, CS * .22, 0, 0, Math.PI * 2) : ctx.arc(x, y, CS * .3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      if (day && on) a.txt('👁', x, y - CS * .45, '#e8c8ff', 20); }); }
};

/* ---------- 역병 변이 ---------- */
const MUTS = { split: '#7fe08a', dash: '#ffd84a', regen: '#5fe0c0', cloud: '#9be05a', soul: '#b48cff', rage: '#ff5a4a', leech: '#ff4a9a' };
function soulKey(k) { const S = SG(), d = S.EN[k]; if (!d) return k; const nk = k + '__soul'; if (!S.EN[nk]) S.EN[nk] = Object.assign({}, d, { ghost: 1, siege: 0, ram: 0, rd: d.rd || 12, spr: d.spr || k, tint: '180,150,255', n: d.n }); return nk; }
RU.a2_mut = {
  init(G) { G.mut = { list: (chData(G).mut || []).slice(), leech: 0, clouds: [] }; },
  nightStart(G, n) { const M = G.mut; if (!M) return; M.leech = 0; M.clouds = []; if (M.list.length && !BOT()) api().hint(api().T('a2_h_mut') + ' ' + M.list.map(k => api().T('a2_m_' + k)).join(' · '), 3.5); },
  dayStart(G) { const M = G.mut; if (M && M.list.length && !BOT()) api().hint(api().T('a2_h_mutNext') + ' ' + M.list.map(k => api().T('a2_m_' + k)).join(' · '), 4); },
  spawn(G, e, d) { const M = G.mut; if (!M || G.__tag) return; if (M.leech > 0 && !d.boss) { e.hp *= 1 + M.leech; e.max *= 1 + M.leech; }
    if (!M.list.length || d.boss || d.fly || d.elite || d.summon || e.k === 'gawi' || Math.random() > .28) return; const m = M.list[(Math.random() * M.list.length) | 0]; e.mut = m;
    if (m === 'dash') { e.sp *= 1.5; e.hp *= .8; e.max *= .8; } else if (m === 'soul') { e.k = soulKey(e.k); } },
  enemyTick(G, e, dt) { if (!e.mut || e.dead) return;
    if (e.mut === 'regen') { if (e.hitT > 0) e.calm = 0; else { e.calm = (e.calm || 0) + dt; if (e.calm > 4 && e.hp < e.max) e.hp = Math.min(e.max, e.hp + e.max * .05 * dt); } }
    else if (e.mut === 'rage' && !e.raged && e.hp < e.max * .5) { e.raged = 1; e.sp *= 1.7; api().fx({ k: 'ring', x: e.x, y: e.y - 30, t: 0, life: .4, col: '255,90,70', R: 30 }); } },
  onKill(G, e) { const M = G.mut; if (!M || !e.mut) return; const a = api();
    if (e.mut === 'split') for (let j = 0; j < 2; j++) { const k2 = e.k.replace('__soul', ''), c = spawnX(G, k2, 'kid'); if (c) { c.kid = 1; c.c = e.c; c.r = e.r; c.x = e.x + (j ? 10 : -10); c.y = e.y; c.hp = c.max = Math.max(1, e.max * .3); c.sc = .75; } }
    else if (e.mut === 'cloud') M.clouds.push({ x: e.x, y: e.y, t: 3 }); },
  leak(G, e, d) { if (G.mut && e.mut === 'leech') G.mut.leech += .1; },
  tick(G, dt) { const M = G.mut; if (!M || !M.clouds.length) return; for (const c of M.clouds) { c.t -= dt; for (const h of G.heroes) if (h.dead <= 0 && dist(h.x, h.y, c.x, c.y) < 55) h.hp -= h.max * .05 * dt; } M.clouds = M.clouds.filter(c => c.t > 0); },
  draw(ctx, G, day) { const M = G.mut; if (!M || day) return; ctx.save(); for (const c of M.clouds) { ctx.globalAlpha = .35 * Math.min(1, c.t); ctx.fillStyle = '#7ad04a'; ctx.beginPath(); ctx.arc(c.x, c.y, 50, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = .9; for (const e of G.en) if (e.mut && !e.dead) { ctx.fillStyle = MUTS[e.mut] || '#fff'; ctx.beginPath(); ctx.arc(e.x, e.y - 58, 5, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
};

/* ---------- 허깨비 ---------- */
RU.a2_fake = {
  init(G) { G.fakeT = 6; },
  tick(G, dt) { if (G.phase !== 'night') return; const F = chData(G).fake; if (!F) return; G.fakeT -= dt;
    if (G.fakeT <= 0) { G.fakeT = F.every || 7; const real = G.en.filter(e => !e.dead && !e.fake && !(SG().EN[e.k] || {}).boss && e.k !== 'boss' && e.k !== 'boss2' && e.k !== 'boss3' && e.r >= 0 && e.r < 11); for (let j = 0; j < (F.n || 2) && real.length; j++) { const s = real[(Math.random() * real.length) | 0], f = spawnX(G, s.k, 'fake'); if (!f) continue; f.c = s.c; f.r = s.r; f.x = s.x + (Math.random() * 30 - 15); f.y = s.y - 6; f.hp = f.max = 1; f.fake = 1; f.mut = s.mut; if (!G.fakeHint && !BOT()) { G.fakeHint = 1; api().hint(api().T('a2_h_fake'), 4); } } }
    for (const e of G.en) if (e.fake && !e.dead) { if (e.r >= 12 || inBell(G, e.x, e.y)) { vanish(G, e); dbg(e.r >= 12 ? 'fakeEnd' : 'fakeBell'); } } },
  onKill(G, e) { if (e.fake) noGold(G, e); },
  draw(ctx, G, day) { if (day) return; ctx.save(); for (const e of G.en) if (e.fake && !e.dead) { ctx.globalAlpha = .18 + .12 * Math.sin(G.t * 9 + e.x); ctx.strokeStyle = '#d8b0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(e.x, e.y - 30, 22, 0, Math.PI * 2); ctx.stroke(); } ctx.restore();
    if (bells(G).length) { ctx.save(); ctx.globalAlpha = .12; ctx.strokeStyle = '#e0c0ff'; ctx.setLineDash && ctx.setLineDash([6, 6]); for (const b of bells(G)) { ctx.beginPath(); ctx.arc(b.x, b.y, b.R, 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); } }
};

/* ---------- 가위눌림 ---------- */
SG() && (SG().ABIL = SG().ABIL || {});
function abilReg() { const S = SG(); if (!S) return false; S.ABIL = S.ABIL || {};
  S.ABIL.a2_gawi = { tick(G, e, dt) { if (e.dead) return; if (e.sp0 == null) e.sp0 = e.sp; const hs = G.heroes.filter(h => h.dead <= 0 && h.cell != null && !(h.stun > 0)); let b = null, bd = 1e9; for (const h of hs) { const d0 = dist(h.x, h.y, e.x, e.y); if (d0 < bd) { bd = d0; b = h; } }
    if (!b) { e.sp = e.sp0; return; } e.sp = 0; const v = e.sp0 * dt * (e.slow > 0 ? .55 : 1); e.x += (b.x - e.x) / Math.max(1, bd) * v; e.y += (b.y - 20 - e.y) / Math.max(1, bd) * v; const a = api(); const cc = a.cellAt(e.x, e.y); if (cc) { e.c = cc.c != null ? cc.c : e.c; e.r = cc.r != null ? cc.r : e.r; }
    if (bd < 28) { if (inBell(G, b.x, b.y)) { vanish(G, e, '255,230,150'); return; } b.stun = Math.max(b.stun || 0, 6); b.zzz = 6; vanish(G, e); dbg('gawiHit'); if (!G.gawiHint && !BOT()) { G.gawiHint = 1; a.hint(a.T('a2_h_gawi'), 4); } } } };
  return true; }
RU.a2_gawi = {
  heroTick(G, h, dt) { if (!(h.zzz > 0)) return; h.zzz -= dt; if (!(h.stun > 0)) { h.zzz = 0; return; } if (SMART() && h.zzz < 3.5 && Math.random() < dt * .25) { h.stun = 0; h.zzz = 0; return; } /* 사람 같은 봇: 2~3초 뒤 가끔 눌러 깨움 */
    const S = SG(); for (const o of G.heroes) { if (o === h || o.dead > 0 || o.cell == null || o.stun > 0) continue; if (dist(o.x, o.y, h.x, h.y) < 125) { if (S.bonded && S.bonded(o.id, h.id)) { h.stun = 0; h.zzz = 0; return; } h.stun -= dt; } } },
  tap(G, x, y) { if (G.phase !== 'night') return false; for (const h of G.heroes) if (h.zzz > 0 && h.stun > 0 && dist(h.x, h.y - 20, x, y) < 40) { h.stun = 0; h.zzz = 0; api().fx({ k: 'ring', x: h.x, y: h.y - 30, t: 0, life: .4, col: '255,240,180', R: 36 }); api().snd('hit'); return true; } return false; },
  draw(ctx, G, day) { for (const h of G.heroes) if (h.zzz > 0 && h.stun > 0) api().txt('Zzz', h.x + 14, h.y - 70 - 6 * Math.sin(G.t * 3), '#d8c0ff', 18); }
};

/* ---------- 몽마(숙적): 우두머리 밤에 허깨비를 자주 섞음 ---------- */
RU.a2_mongma = {
  tick(G, dt) { if (G.phase !== 'night') return; const b = G.en.find(e => !e.dead && (e.k === 'boss' || e.k === 'boss2' || e.k === 'boss3')); if (!b) return; G.mmT = (G.mmT == null ? 5 : G.mmT) - dt; if (G.mmT > 0) return; G.mmT = 9;
    const pool = G.en.filter(e => !e.dead && !e.fake && e.k !== 'boss' && e.k !== 'boss2' && e.k !== 'boss3'); const a = api(); for (let j = 0; j < 3; j++) { const s = pool.length ? pool[(Math.random() * pool.length) | 0] : null, k = s ? s.k : 'nm_wolf', f = spawnX(G, k, 'fake'); if (!f) continue; f.c = b.c; f.r = b.r; f.x = b.x + (j - 1) * 40; f.y = b.y; f.hp = f.max = 1; f.fake = 1; } a.fx({ k: 'ring', x: b.x, y: b.y - 50, t: 0, life: .7, col: '200,120,255', R: 90 }); }
};

/* ---------- 적·우두머리 ---------- */
const ENEMIES = {
  nm_wolf: { hp: 70, sp: 112, sd: 4, g: 2, r: 12, spr: 'nb_wolf', n: 'en_nm_wolf' },
  gawi: { hp: 55, sp: 78, sd: 3, g: 3, r: 11, fly: 1, spr: 'xwisp', tint: '200,140,255', abil: 'a2_gawi', n: 'en_gawi' }
};
const MONGMA = 'mongma';
const BOSSES = { nm_cwolf: { sp: 34, h: 150, howl: 9, summon: ['nm_wolf', 3, 8], spr: 'nb_cwolf', n: 'en_nm_cwolf' }, nm_goblin: { sp: 28, h: 130, summon: ['nm_wolf', 2, 8], smash: 5, spr: 'nb_goblin', tint: '200,150,255', n: 'en_nm_goblin' }, mongma: { sp: 26, h: 170, cut: 5, two: 1, spr: 'yeoksin', tint: '190,120,255', n: 'en_mongma' } };

/* ---------- 장 30개 ---------- */
/* rift: {밤: [[틈 번호, 적, 수, 간격]]}, mut: 변이, fake: {every 초, n 마리}, add: {밤: [밤 표 한 줄 더]} */
const R2 = ['a2_dream', 'a2_rift', 'a2_mut'], R3 = R2.concat(['a2_fake']), R4 = R3.concat(['a2_gawi']);
const C = {
  1: { base: 1, edit: [[0, 12, 'R'], [4, 7, '#'], [5, 7, '#'], [1, 7, '.'], [2, 7, '.'], [7, 7, '.'], [8, 7, '.']], mut: ['split'], rift: { 3: [[0, 'peasant', 5, 1.6]], 4: [[0, 'zdog', 6, 1.2]] }, boss: 'mujang', rules: R2, star3: ['leak', 4] },
  2: { base: 2, edit: [[2, 3, '.'], [3, 4, 'o']], mut: ['dash'], add: { 2: [[0, 'nm_wolf', 6, 1]], 3: [[1, 'nm_wolf', 8, .9]], 4: [[2, 'nm_wolf', 10, .8]] }, boss: 'zbear', rules: R2, star3: ['towers', 6] },
  3: { base: 3, edit: [[3, 5, 'x'], [4, 5, 'x']], mut: ['split'], fake: { every: 9, n: 2 }, boss: 'ztiger', rules: R3, star3: ['leak', 4] },
  4: { base: 4, edit: [[9, 11, 'R']], mut: ['regen'], fake: { every: 9, n: 2 }, add: { 2: [[0, 'gawi', 2, 4]], 3: [[1, 'gawi', 3, 3]], 4: [[2, 'gawi', 4, 3]] }, rift: { 4: [[0, 'peasant', 6, 1.4]], 5: [[0, 'zrat', 8, 1]] }, boss: 'zgrand', rules: R4, star3: ['leak', 5] },
  5: { base: 5, edit: [[0, 12, 'R'], [9, 12, 'R']], mut: ['dash'], fake: { every: 9, n: 2 }, rift: { 3: [[0, 'peasant', 5, 1.4], [1, 'peasant', 5, 1.4]], 5: [[0, 'nm_wolf', 5, 1], [1, 'nm_wolf', 5, 1]] }, boss: 'nm_goblin', rules: R3, star3: ['leak', 5] },
  6: { base: 6, edit: [[3, 6, 'x'], [6, 6, 'x']], mut: ['cloud'], fake: { every: 9, n: 2 }, add: { 3: [[1, 'gawi', 2, 4]] }, boss: 'zsamurai', rules: R4, star3: ['leak', 5] },
  7: { base: 7, edit: [[4, 6, '.'], [3, 6, 'o'], [6, 6, 'o']], mut: ['regen'], fake: { every: 6, n: 3 }, boss: 'mudang', rules: R3, star3: ['leak', 5] },
  8: { base: 8, edit: [[9, 13, 'R']], mut: ['soul'], fake: { every: 8, n: 2 }, add: { 3: [[1, 'gawi', 3, 3]], 4: [[0, 'gawi', 3, 3]] }, rift: { 4: [[0, 'zdog', 6, 1]], 5: [[0, 'spear', 6, 1.2]] }, boss: 'zqueen2', rules: R4, star3: ['leak', 5] },
  9: { base: 9, edit: [[0, 11, 'R'], [9, 11, 'R'], [0, 6, 'R']], mut: ['split'], fake: { every: 8, n: 2 }, rift: { 2: [[0, 'peasant', 6, 1.3]], 3: [[1, 'zdog', 6, 1]], 4: [[2, 'spear', 6, 1.2]], 5: [[0, 'nm_wolf', 6, 1], [1, 'nm_wolf', 6, 1]] }, boss: 'byeomra', rules: R3, star3: ['leak', 5] },
  10: { base: 10, edit: [[0, 9, 'x'], [1, 9, 'x']], mut: ['dash'], fake: { every: 7, n: 3 }, add: { 2: [[0, 'nm_wolf', 8, .9]], 4: [[1, 'nm_wolf', 10, .8]] }, boss: 'nm_cwolf', bossHp: 4800, rules: R3, star3: ['bossT', 45] },
  11: { base: 11, edit: [[7, 5, 'g'], [2, 9, 'g'], [5, 7, '.'], [3, 7, 'o']], mut: ['rage', 'split'], fake: { every: 8, n: 2 }, add: { 3: [[0, 'gawi', 3, 3]] }, boss: 'zgrand', rules: R4, star3: ['gate', 0] },
  12: { base: 12, edit: [[0, 12, 'R'], [3, 2, '.'], [2, 2, 'o'], [6, 9, '.'], [7, 9, 'o']], mut: ['dash', 'regen'], fake: { every: 8, n: 2 }, rift: { 3: [[0, 'zsamurai', 3, 2.4]], 5: [[0, 'nm_wolf', 6, 1]] }, boss: 'bdokryong', rules: R3, star3: ['leak', 5] },
  13: { base: 13, edit: [[5, 7, '.'], [4, 7, 'P'], [2, 8, '.'], [3, 8, 'P']], mut: ['cloud', 'split'], fake: { every: 8, n: 2 }, add: { 3: [[1, 'gawi', 3, 3]] }, boss: 'mudang', rules: R4, star3: ['leak', 5] },
  14: { base: 14, edit: [[1, 6, '.'], [4, 4, 'b'], [5, 4, 'b']], mut: ['leech', 'regen'], fake: { every: 7, n: 3 }, add: { 4: [[1, 'gawi', 3, 3]] }, boss: 'zbear', rules: R4.concat(['a2_mongma']), star3: ['leak', 4] },
  15: { base: 15, edit: [[3, 5, 'i'], [4, 5, 'i'], [5, 5, 'i'], [6, 5, 'i']], mut: ['soul', 'dash'], fake: { every: 8, n: 2 }, boss: 'nm_goblin', bossHp: 5400, rules: R3, star3: ['bossT', 45] },
  16: { base: 16, edit: [[2, 2, '#'], [3, 2, 'x'], [7, 6, 'x'], [8, 6, '#']], mut: ['rage', 'split'], fake: { every: 8, n: 2 }, add: { 2: [[0, 'gawi', 2, 4]] }, boss: 'bulgasari', rules: R4, star3: ['twLost', 1] },
  17: { base: 17, edit: [[4, 8, '.'], [5, 8, '.'], [3, 8, '~'], [6, 8, '~']], mut: ['regen', 'cloud'], fake: { every: 8, n: 2 }, add: { 2: [[1, 'gawi', 3, 3]], 3: [[0, 'gawi', 4, 2.5]], 4: [[2, 'gawi', 5, 2.4]] }, boss: 'ztiger', rules: R4, star3: ['leak', 5] },
  18: { base: 18, edit: [[0, 12, 'R'], [9, 12, 'R'], [1, 2, '.'], [2, 3, 'o']], mut: ['leech', 'split'], fake: { every: 8, n: 2 }, rift: { 3: [[0, 'yangban', 4, 2], [1, 'spear', 5, 1.4]], 5: [[0, 'zsword', 3, 2], [1, 'yangban', 5, 1.6]] }, boss: 'byeomra', rules: R3, star3: ['leak', 5] },
  19: { base: 19, edit: [[2, 4, '.'], [3, 4, 'h'], [7, 4, '.'], [6, 4, 'h']], mut: ['dash', 'rage'], fake: { every: 8, n: 2 }, add: { 2: [[0, 'nm_wolf', 8, .9]], 3: [[1, 'nm_wolf', 10, .8]] }, boss: 'jangsanbeom', rules: R3, star3: ['house', 0] },
  20: { base: 20, edit: [[3, 3, '#'], [4, 3, 'G'], [1, 8, '#'], [2, 8, 'G']], mut: ['soul', 'regen'], fake: { every: 7, n: 3 }, add: { 3: [[1, 'nm_wolf', 10, .8]] }, boss: 'nm_cwolf', bossX: { two: 1 }, bossHp: 5600, rules: R3, star3: ['bossT', 50] },
  21: { base: 21, edit: [[0, 13, 'R'], [2, 5, '.'], [3, 5, '1'], [7, 5, '.'], [6, 5, '1']], mut: ['split', 'dash', 'regen'], fake: { every: 7, n: 3 }, rift: { 3: [[0, 'zsword', 3, 2]], 4: [[0, 'nm_wolf', 6, 1]] }, boss: 'bheukryong', rules: R3, star3: ['leak', 5] },
  22: { base: 22, edit: [[0, 13, 'R'], [1, 4, '.'], [1, 5, '.'], [3, 4, 's'], [3, 5, 's']], mut: ['leech', 'soul', 'rage'], fake: { every: 7, n: 3 }, add: { 2: [[0, 'gawi', 3, 3]], 4: [[1, 'gawi', 4, 2.5]] }, rift: { 3: [[0, 'red_sword', 2, 3]], 5: [[0, 'nm_wolf', 6, 1]] }, boss: 'bulgasari', rules: R4.concat(['a2_mongma']), star3: ['down', 0] },
  23: { base: 23, edit: [[4, 4, '.'], [5, 4, '.'], [3, 9, '~'], [6, 9, '~']], mut: ['cloud', 'dash', 'split'], fake: { every: 7, n: 3 }, boss: 'bdukkeobi', rules: R3, star3: ['leak', 5] },
  24: { base: 24, edit: [[0, 11, 'R'], [9, 11, 'R'], [3, 2, '.'], [4, 2, 'o']], mut: ['regen', 'leech', 'dash'], fake: { every: 7, n: 3 }, rift: { 2: [[0, 'blood_dog', 4, 1.4]], 4: [[1, 'iron_spear', 2, 4]], 5: [[0, 'nm_wolf', 6, 1], [1, 'nm_wolf', 6, 1]] }, boss: 'bdokryong', rules: R3, star3: ['leak', 5] },
  25: { base: 25, edit: [[0, 4, 'x'], [1, 4, 'x'], [2, 4, 'x']], mut: ['soul', 'split', 'rage'], fake: { every: 7, n: 3 }, add: { 3: [[1, 'gawi', 4, 2.5]] }, boss: 'nm_goblin', bossHp: 7000, rules: R4, star3: ['leak', 5] },
  26: { base: 26, edit: [[2, 2, '.'], [3, 2, '.'], [2, 5, 'i'], [3, 5, 'i'], [6, 5, 'i'], [7, 5, 'i']], mut: ['dash', 'regen', 'cloud'], fake: { every: 7, n: 3 }, boss: 'bdukkeobi', rules: R3, star3: ['towers', 8] },
  27: { base: 27, edit: [[4, 5, 'p'], [5, 5, 'p']], mut: ['leech', 'rage', 'split'], fake: { every: 7, n: 3 }, add: { 2: [[0, 'gawi', 3, 3]], 4: [[1, 'gawi', 4, 2.5]] }, boss: 'king', rules: R4, star3: ['leak', 5] },
  28: { base: 28, edit: [[4, 9, '~'], [5, 9, '~']], mut: ['soul', 'dash', 'regen'], fake: { every: 6, n: 4 }, boss: 'mujang', rules: R3, star3: ['leak', 4] },
  29: { base: 29, edit: [[2, 2, '.'], [3, 2, 'l'], [7, 8, '.'], [6, 8, 'l']], mut: ['cloud', 'leech', 'rage'], fake: { every: 7, n: 3 }, add: { 3: [[1, 'gawi', 4, 2.5]] }, boss: 'bheukryong', rules: R4, star3: ['lampOut', 6] },
  30: { base: 30, edit: [[0, 5, 'R'], [9, 5, 'R'], [5, 10, '.'], [4, 7, 'B']], mut: ['split', 'dash', 'regen', 'cloud', 'soul', 'rage', 'leech'], fake: { every: 6, n: 3 }, add: { 3: [[0, 'gawi', 3, 3]], 5: [[1, 'gawi', 4, 2.5]] }, rift: { 3: [[0, 'red_sword', 2, 3], [1, 'red_sword', 2, 3]], 5: [[0, 'nm_wolf', 6, 1], [1, 'nm_wolf', 6, 1]] }, boss: MONGMA, bossX: { three: 1, blink: 11 }, bossHp: 5800, rules: R4.concat(['a2_mongma']), star3: ['beacon', 0] }
};
/* 30장: 변이 7개 중 밤마다 3개만(무작위) */
RU.a2_mut.__n30 = 3;

/* ---------- 글(12개 언어) ---------- */
const TX = {
  act2_t: T12('악몽의 조선', 'Nightmare Joseon', '噩梦朝鲜', '噩夢朝鮮', '悪夢の朝鮮', 'Joseon Ác Mộng', 'Joseon des Cauchemars', 'Joseon de Pesadilla', 'Joseon dos Pesadelos', 'Joseon Mimpi Buruk', 'โชซอนฝันร้าย', 'جوسون الكوابيس'),
  a2_h_rift: T12('꿈의 틈이 열렸다! 사당 가까이에서 적이 나와요', 'A dream rift opened! Enemies appear near the shrine', '梦之裂缝开启！敌人从祠堂附近出现', '夢之裂縫開啟！敵人從祠堂附近出現', '夢の裂け目が開いた！祠の近くから敵が出る', 'Khe mộng mở ra! Địch xuất hiện gần miếu', 'Une faille onirique s\'ouvre ! Des ennemis près du sanctuaire', '¡Se abrió una grieta onírica! Enemigos cerca del santuario', 'Uma fenda onírica abriu! Inimigos perto do santuário', 'Celah mimpi terbuka! Musuh muncul dekat kuil', 'รอยแยกแห่งฝันเปิด! ศัตรูโผล่ใกล้ศาล', 'انفتح صدع الحلم! أعداء قرب المزار'),
  a2_h_mut: T12('이 밤 변이:', 'Tonight\'s mutation:', '今夜变异：', '今夜變異：', '今夜の変異：', 'Biến dị đêm nay:', 'Mutation de la nuit :', 'Mutación de esta noche:', 'Mutação desta noite:', 'Mutasi malam ini:', 'การกลายพันธุ์คืนนี้:', 'طفرة الليلة:'),
  a2_h_mutNext: T12('다음 밤 변이(점 색):', 'Next night\'s mutation (dot color):', '下一夜变异（点颜色）：', '下一夜變異（點顏色）：', '次の夜の変異（点の色）：', 'Biến dị đêm tới (màu chấm):', 'Mutation de la nuit prochaine (couleur) :', 'Mutación de la próxima noche (color):', 'Mutação da próxima noite (cor):', 'Mutasi malam berikutnya (warna titik):', 'การกลายพันธุ์คืนถัดไป (สีจุด):', 'طفرة الليلة القادمة (لون النقطة):'),
  a2_m_split: T12('분열 — 범위 탑으로', 'Split — use splash towers', '分裂——用范围塔', '分裂——用範圍塔', '分裂——範囲塔で', 'Phân tách — dùng tháp diện rộng', 'Scission — tours de zone', 'División — torres de área', 'Divisão — torres de área', 'Membelah — menara area', 'แยกร่าง — ใช้หอโจมตีวงกว้าง', 'انقسام — أبراج المنطقة'),
  a2_m_dash: T12('질주 — 긴 미로·막기 장수', 'Dash — long maze, blockers', '疾跑——长迷宫·阻挡武将', '疾跑——長迷宮·阻擋武將', '疾走——長い迷路・足止め武将', 'Lao nhanh — mê cung dài, tướng chặn', 'Ruée — long labyrinthe, bloqueurs', 'Carrera — laberinto largo, bloqueadores', 'Disparada — labirinto longo, bloqueadores', 'Lari — labirin panjang, penghadang', 'วิ่งเร็ว — เขาวงกตยาว ขุนพลขวาง', 'اندفاع — متاهة طويلة وحاجزون'),
  a2_m_regen: T12('재생 — 쉬지 않고 쏘기', 'Regen — keep the fire steady', '再生——持续火力', '再生——持續火力', '再生——途切れない火力', 'Hồi phục — bắn liên tục', 'Régénération — tir continu', 'Regeneración — fuego continuo', 'Regeneração — fogo contínuo', 'Regenerasi — tembak terus', 'ฟื้นฟู — ยิงต่อเนื่อง', 'تجدد — نيران متواصلة'),
  a2_m_cloud: T12('역병 구름 — 장수 앞 말고 길 가운데서', 'Plague cloud — kill mid-path, not at heroes', '瘟疫云——在路中间击杀', '瘟疫雲——在路中間擊殺', '疫病の雲——武将の前でなく道の途中で', 'Mây dịch — giết giữa đường', 'Nuage pestilentiel — tuer en chemin', 'Nube de plaga — mata a mitad de camino', 'Nuvem da praga — mate no meio do caminho', 'Awan wabah — bunuh di tengah jalan', 'เมฆโรคระบาด — ฆ่ากลางทาง', 'سحابة الوباء — اقتل في منتصف الطريق'),
  a2_m_soul: T12('혼화 — 성벽을 넘음, 금줄로', 'Soulbound — passes walls, use the rope', '魂化——穿墙，用禁绳', '魂化——穿牆，用禁繩', '魂化——壁を越える、禁縄で', 'Hóa hồn — xuyên tường, dùng dây thiêng', 'Âme — traverse les murs, la corde sacrée', 'Alma — atraviesa muros, usa la cuerda', 'Alma — atravessa muros, use a corda', 'Arwah — tembus tembok, pakai tali', 'วิญญาณ — ทะลุกำแพง ใช้เชือกศักดิ์สิทธิ์', 'روح — تعبر الأسوار، استخدم الحبل'),
  a2_m_rage: T12('폭주 — 반피에서 빨라짐, 한 방 큰 탑', 'Rage — faster at half HP, big-hit towers', '暴走——半血加速，用高伤塔', '暴走——半血加速，用高傷塔', '暴走——半分で加速、一撃の大きい塔', 'Cuồng nộ — nửa máu chạy nhanh, tháp sát thương lớn', 'Rage — accélère à mi-vie, grosses tours', 'Furia — acelera a media vida, torres potentes', 'Fúria — acelera na metade, torres fortes', 'Mengamuk — cepat saat setengah darah', 'คลั่ง — เลือดครึ่งวิ่งเร็ว ใช้หอแรง', 'هيجان — يسرع عند النصف، أبراج قوية'),
  a2_m_leech: T12('흡혈 — 하나라도 새면 다음 적이 세짐', 'Leech — each leak makes the rest tougher', '吸血——漏一个后面更强', '吸血——漏一個後面更強', '吸血——一体漏れると次が強くなる', 'Hút máu — lọt một con, địch sau mạnh hơn', 'Sangsue — chaque fuite renforce les suivants', 'Sanguijuela — cada fuga fortalece al resto', 'Sanguessuga — cada vazamento fortalece o resto', 'Lintah — tiap bocor musuh berikut lebih kuat', 'ดูดเลือด — หลุดหนึ่งตัว ตัวต่อไปแกร่งขึ้น', 'علقة — كل تسرب يقوي الباقين'),
  a2_h_fake: T12('허깨비가 섞였다! 방울탑(무녀탑) 둘레에서 사라져요', 'Phantoms mixed in! They vanish near Bell (Shaman) towers', '混入了幻影！在铃塔（巫女塔）周围消失', '混入了幻影！在鈴塔（巫女塔）周圍消失', '幻影が混じった！鈴の塔（巫女塔）の周りで消える', 'Ảo ảnh trà trộn! Biến mất gần tháp chuông (pháp sư)', 'Des fantômes se mêlent ! Ils s\'effacent près des tours à clochettes', '¡Fantasmas mezclados! Desaparecen cerca de torres de campana', 'Fantasmas misturados! Somem perto das torres de sino', 'Hantu palsu bercampur! Lenyap dekat menara lonceng', 'ภาพลวงปะปน! หายไปใกล้หอระฆัง', 'أشباح مختلطة! تختفي قرب أبراج الجرس'),
  a2_h_gawi: T12('가위귀가 장수를 재웠다! 장수를 누르거나 둘을 붙여 두면 깨요', 'A sleep wraith put a hero to sleep! Tap the hero or keep two heroes close', '梦魇鬼让武将睡着了！点武将或让两人靠近', '夢魘鬼讓武將睡著了！點武將或讓兩人靠近', '金縛り鬼が武将を眠らせた！武将をタップか二人を近くに', 'Ma đè làm tướng ngủ! Chạm tướng hoặc để hai tướng gần nhau', 'Un spectre endort un héros ! Touchez-le ou gardez deux héros proches', '¡Un espectro durmió a un héroe! Tócalo o junta dos héroes', 'Um espectro adormeceu um herói! Toque nele ou junte dois heróis', 'Hantu tindih menidurkan pahlawan! Ketuk atau dekatkan dua pahlawan', 'ผีอำทำให้ขุนพลหลับ! แตะขุนพลหรือวางสองคนใกล้กัน', 'شبح النوم أنام بطلاً! المسه أو قرّب بطلين'),
  en_nm_wolf: T12('악몽 늑대', 'Nightmare Wolf', '噩梦狼', '噩夢狼', '悪夢の狼', 'Sói ác mộng', 'Loup cauchemar', 'Lobo pesadilla', 'Lobo pesadelo', 'Serigala mimpi buruk', 'หมาป่าฝันร้าย', 'ذئب الكابوس'),
  en_nm_cwolf: T12('악몽 늑대 왕', 'Nightmare Wolf King', '噩梦狼王', '噩夢狼王', '悪夢の狼王', 'Vua sói ác mộng', 'Roi-loup cauchemar', 'Rey lobo pesadilla', 'Rei lobo pesadelo', 'Raja serigala mimpi buruk', 'ราชาหมาป่าฝันร้าย', 'ملك ذئاب الكابوس'),
  en_nm_goblin: T12('꿈 도깨비 두목', 'Dream Goblin Chief', '梦之鬼怪头目', '夢之鬼怪頭目', '夢のトッケビ頭領', 'Thủ lĩnh yêu tinh mộng', 'Chef gobelin onirique', 'Jefe duende onírico', 'Chefe goblin onírico', 'Kepala goblin mimpi', 'หัวหน้าก็อบลินฝัน', 'زعيم عفاريت الحلم'),
  en_mongma: T12('몽마', 'Lord of Nightmares', '梦魔', '夢魔', '夢魔', 'Mộng Ma', 'Seigneur des cauchemars', 'Señor de las pesadillas', 'Senhor dos Pesadelos', 'Penguasa Mimpi Buruk', 'จอมฝันร้าย', 'سيد الكوابيس'),
  en_gawi: T12('가위귀', 'Sleep Wraith', '梦魇鬼', '夢魘鬼', '金縛り鬼', 'Ma đè', 'Spectre du sommeil', 'Espectro del sueño', 'Espectro do sono', 'Hantu tindih', 'ผีอำ', 'شبح النوم')
};
/* 장 이름·첫 판 안내(장마다 새 것 하나) */
const TTL = [
  ['꿈속 역병 마을', 'Plague Village of Dreams', '梦中瘟疫村', '夢中瘟疫村', '夢の疫病村', 'Làng dịch trong mơ', 'Village pestiféré onirique', 'Aldea apestada del sueño', 'Vila da praga no sonho', 'Desa wabah dalam mimpi', 'หมู่บ้านโรคระบาดในฝัน', 'قرية الوباء في الحلم'],
  ['꿈속 장터', 'Dream Market', '梦中集市', '夢中集市', '夢の市場', 'Chợ trong mơ', 'Marché onirique', 'Mercado del sueño', 'Mercado do sonho', 'Pasar mimpi', 'ตลาดในฝัน', 'سوق الحلم'],
  ['꿈속 눈 고개', 'Snow Pass of Dreams', '梦中雪岭', '夢中雪嶺', '夢の雪峠', 'Đèo tuyết trong mơ', 'Col enneigé onirique', 'Paso nevado del sueño', 'Passo nevado do sonho', 'Celah salju mimpi', 'ช่องเขาหิมะในฝัน', 'ممر الثلج في الحلم'],
  ['꿈속 불타는 관아', 'Burning Office of Dreams', '梦中燃烧官衙', '夢中燃燒官衙', '夢の燃える役所', 'Nha môn cháy trong mơ', 'Préfecture en flammes onirique', 'Oficina en llamas del sueño', 'Repartição em chamas do sonho', 'Kantor terbakar mimpi', 'ที่ว่าการลุกไหม้ในฝัน', 'الديوان المحترق في الحلم'],
  ['꿈속 안개 나루', 'Misty Ferry of Dreams', '梦中雾渡口', '夢中霧渡口', '夢の霧の渡し', 'Bến sương trong mơ', 'Bac brumeux onirique', 'Embarcadero brumoso', 'Balsa nebulosa do sonho', 'Penyeberangan kabut mimpi', 'ท่าเรือหมอกในฝัน', 'معبر الضباب في الحلم'],
  ['꿈속 무너진 산성', 'Ruined Fort of Dreams', '梦中废山城', '夢中廢山城', '夢の崩れた山城', 'Sơn thành đổ nát trong mơ', 'Fort en ruine onirique', 'Fuerte en ruinas del sueño', 'Forte em ruínas do sonho', 'Benteng runtuh mimpi', 'ป้อมพังในฝัน', 'الحصن المنهار في الحلم'],
  ['꿈속 귀신 서원', 'Haunted Academy of Dreams', '梦中鬼书院', '夢中鬼書院', '夢の幽霊書院', 'Thư viện ma trong mơ', 'Académie hantée onirique', 'Academia embrujada del sueño', 'Academia assombrada do sonho', 'Akademi hantu mimpi', 'สำนักผีในฝัน', 'الأكاديمية المسكونة في الحلم'],
  ['꿈속 얼어붙은 뒤뜰', 'Frozen Garden of Dreams', '梦中冰封后院', '夢中冰封後院', '夢の凍った裏庭', 'Hậu viện băng giá trong mơ', 'Jardin gelé onirique', 'Jardín helado del sueño', 'Jardim congelado do sonho', 'Taman beku mimpi', 'สวนหลังเยือกแข็งในฝัน', 'الحديقة المتجمدة في الحلم'],
  ['꿈속 황천 다리', 'Underworld Bridge of Dreams', '梦中黄泉桥', '夢中黃泉橋', '夢の黄泉の橋', 'Cầu hoàng tuyền trong mơ', 'Pont des enfers onirique', 'Puente del inframundo', 'Ponte do submundo do sonho', 'Jembatan alam baka mimpi', 'สะพานยมโลกในฝัน', 'جسر العالم السفلي في الحلم'],
  ['꿈속 역병 궁궐', 'Plague Palace of Dreams', '梦中瘟疫宫', '夢中瘟疫宮', '夢の疫病宮殿', 'Cung điện dịch trong mơ', 'Palais pestiféré onirique', 'Palacio apestado del sueño', 'Palácio da praga do sonho', 'Istana wabah mimpi', 'วังโรคระบาดในฝัน', 'قصر الوباء في الحلم'],
  ['꿈속 성곽길', 'Rampart Road of Dreams', '梦中城郭路', '夢中城郭路', '夢の城郭道', 'Đường thành trong mơ', 'Chemin de rempart onirique', 'Camino de murallas', 'Caminho das muralhas', 'Jalan benteng mimpi', 'ทางกำแพงเมืองในฝัน', 'طريق الأسوار في الحلم'],
  ['꿈속 포구', 'Dream Harbor', '梦中港口', '夢中港口', '夢の港', 'Bến cảng trong mơ', 'Port onirique', 'Puerto del sueño', 'Porto do sonho', 'Pelabuhan mimpi', 'ท่าเรือในฝัน', 'ميناء الحلم'],
  ['꿈속 광산', 'Dream Mine', '梦中矿山', '夢中礦山', '夢の鉱山', 'Mỏ trong mơ', 'Mine onirique', 'Mina del sueño', 'Mina do sonho', 'Tambang mimpi', 'เหมืองในฝัน', 'منجم الحلم'],
  ['꿈속 대숲', 'Bamboo Grove of Dreams', '梦中竹林', '夢中竹林', '夢の竹林', 'Rừng tre trong mơ', 'Bambouseraie onirique', 'Bambú del sueño', 'Bambuzal do sonho', 'Hutan bambu mimpi', 'ป่าไผ่ในฝัน', 'غابة الخيزران في الحلم'],
  ['꿈속 얼음 동굴', 'Ice Cave of Dreams', '梦中冰洞', '夢中冰洞', '夢の氷の洞窟', 'Hang băng trong mơ', 'Grotte de glace onirique', 'Cueva de hielo del sueño', 'Caverna de gelo do sonho', 'Gua es mimpi', 'ถ้ำน้ำแข็งในฝัน', 'كهف الجليد في الحلم'],
  ['꿈속 탑골', 'Pagoda Ruins of Dreams', '梦中塔谷', '夢中塔谷', '夢の塔谷', 'Thung tháp trong mơ', 'Pagode en ruine onirique', 'Ruinas de pagoda', 'Ruínas do pagode', 'Reruntuhan pagoda mimpi', 'ซากเจดีย์ในฝัน', 'أطلال المعبد في الحلم'],
  ['꿈속 단풍 산사', 'Maple Temple of Dreams', '梦中枫叶山寺', '夢中楓葉山寺', '夢の紅葉の山寺', 'Chùa lá phong trong mơ', 'Temple des érables onirique', 'Templo de arces', 'Templo dos bordos', 'Kuil maple mimpi', 'วัดใบเมเปิลในฝัน', 'معبد القيقب في الحلم'],
  ['꿈속 왕릉', 'Royal Tombs of Dreams', '梦中王陵', '夢中王陵', '夢の王陵', 'Lăng vua trong mơ', 'Tombeaux royaux oniriques', 'Tumbas reales del sueño', 'Tumbas reais do sonho', 'Makam raja mimpi', 'สุสานกษัตริย์ในฝัน', 'المقابر الملكية في الحلم'],
  ['꿈속 저잣거리', 'Dream Market Street', '梦中街市', '夢中街市', '夢の市街', 'Phố chợ trong mơ', 'Rue marchande onirique', 'Calle del mercado', 'Rua do mercado', 'Jalan pasar mimpi', 'ถนนตลาดในฝัน', 'شارع السوق في الحلم'],
  ['꿈속 역병 군영', 'Plague Camp of Dreams', '梦中瘟疫军营', '夢中瘟疫軍營', '夢の疫病陣営', 'Doanh trại dịch trong mơ', 'Camp pestiféré onirique', 'Campamento apestado', 'Acampamento da praga', 'Barak wabah mimpi', 'ค่ายโรคระบาดในฝัน', 'معسكر الوباء في الحلم'],
  ['꿈속 안개 섬', 'Misty Isle of Dreams', '梦中雾岛', '夢中霧島', '夢の霧の島', 'Đảo sương trong mơ', 'Île brumeuse onirique', 'Isla brumosa del sueño', 'Ilha nebulosa do sonho', 'Pulau kabut mimpi', 'เกาะหมอกในฝัน', 'جزيرة الضباب في الحلم'],
  ['꿈속 검은 늪', 'Black Swamp of Dreams', '梦中黑沼', '夢中黑沼', '夢の黒い沼', 'Đầm đen trong mơ', 'Marais noir onirique', 'Pantano negro del sueño', 'Pântano negro do sonho', 'Rawa hitam mimpi', 'บึงดำในฝัน', 'المستنقع الأسود في الحلم'],
  ['꿈속 잿빛 고개', 'Ashen Pass of Dreams', '梦中灰岭', '夢中灰嶺', '夢の灰色の峠', 'Đèo tro trong mơ', 'Col de cendre onirique', 'Paso ceniciento', 'Passo cinzento', 'Celah abu mimpi', 'ช่องเขาเถ้าในฝัน', 'الممر الرمادي في الحلم'],
  ['꿈속 저승 문턱', 'Threshold of the Dead (Dream)', '梦中阴间门槛', '夢中陰間門檻', '夢のあの世の敷居', 'Ngưỡng âm phủ trong mơ', 'Seuil des morts onirique', 'Umbral de los muertos', 'Limiar dos mortos', 'Ambang alam baka mimpi', 'ธรณีประตูยมโลกในฝัน', 'عتبة الموتى في الحلم'],
  ['꿈속 해골 성채', 'Skull Citadel of Dreams', '梦中骷髅城寨', '夢中骷髏城寨', '夢の髑髏城塞', 'Thành đầu lâu trong mơ', 'Citadelle des crânes onirique', 'Ciudadela de calaveras', 'Cidadela das caveiras', 'Benteng tengkorak mimpi', 'ป้อมหัวกะโหลกในฝัน', 'قلعة الجماجم في الحلم'],
  ['꿈속 백두', 'Baekdu of Dreams', '梦中白头山', '夢中白頭山', '夢の白頭山', 'Bạch Đầu trong mơ', 'Baekdu onirique', 'Baekdu del sueño', 'Baekdu do sonho', 'Baekdu mimpi', 'แพ็กดูในฝัน', 'بايكدو في الحلم'],
  ['꿈속 궁궐 지하', 'Palace Depths of Dreams', '梦中宫殿地下', '夢中宮殿地下', '夢の宮殿地下', 'Hầm cung điện trong mơ', 'Souterrains du palais', 'Subsuelo del palacio', 'Subterrâneo do palácio', 'Ruang bawah istana mimpi', 'ใต้ดินวังในฝัน', 'أعماق القصر في الحلم'],
  ['꿈속 하늘 다리', 'Sky Bridge of Dreams', '梦中天桥', '夢中天橋', '夢の天の橋', 'Cầu trời trong mơ', 'Pont céleste onirique', 'Puente celestial', 'Ponte celeste', 'Jembatan langit mimpi', 'สะพานฟ้าในฝัน', 'جسر السماء في الحلم'],
  ['꿈속 종묘', 'Royal Shrine of Dreams', '梦中宗庙', '夢中宗廟', '夢の宗廟', 'Tông miếu trong mơ', 'Sanctuaire royal onirique', 'Santuario real del sueño', 'Santuário real do sonho', 'Kuil leluhur mimpi', 'ศาลบรรพบุรุษในฝัน', 'الضريح الملكي في الحلم'],
  ['몽마의 옥좌', 'Throne of the Nightmare Lord', '梦魔的王座', '夢魔的王座', '夢魔の玉座', 'Ngai vàng của Mộng Ma', 'Trône du Seigneur des cauchemars', 'Trono del Señor de las pesadillas', 'Trono do Senhor dos Pesadelos', 'Takhta Penguasa Mimpi Buruk', 'บัลลังก์จอมฝันร้าย', 'عرش سيد الكوابيس']
];
const NEW = {
  1: T12('꿈의 틈: 3밤부터 사당 왼쪽 아래 보라 틈에서 적이 나와요. 사당 둘레를 성벽으로 감싸요', 'Dream rift: from night 3 enemies come out of the purple rift near the shrine. Wall around the shrine', '梦之裂缝：第3夜起敌人从祠堂旁紫色裂缝出现，用城墙围住祠堂', '夢之裂縫：第3夜起敵人從祠堂旁紫色裂縫出現，用城牆圍住祠堂', '夢の裂け目：3夜目から祠近くの紫の裂け目から敵。祠を壁で囲もう', 'Khe mộng: từ đêm 3 địch ra từ khe tím gần miếu. Xây tường quanh miếu', 'Faille : dès la nuit 3, des ennemis sortent près du sanctuaire. Entourez-le de murs', 'Grieta: desde la noche 3 salen enemigos cerca del santuario. Amurállalo', 'Fenda: a partir da noite 3 inimigos saem perto do santuário. Cerque-o', 'Celah: mulai malam 3 musuh keluar dekat kuil. Kelilingi kuil dengan tembok', 'รอยแยก: ตั้งแต่คืนที่ 3 ศัตรูออกใกล้ศาล ล้อมศาลด้วยกำแพง', 'الصدع: من الليلة 3 يخرج أعداء قرب المزار. أحطه بالأسوار'),
  2: T12('악몽 늑대: 아주 빠른 무리. 화포·화차로 한꺼번에', 'Nightmare wolves: very fast packs. Hit them together with cannons and hwacha', '噩梦狼：极快的狼群，用火炮·火车一起打', '噩夢狼：極快的狼群，用火砲·火車一起打', '悪夢の狼：とても速い群れ。火砲・火車でまとめて', 'Sói ác mộng: bầy rất nhanh. Dùng pháo và hỏa xa', 'Loups cauchemar : meutes rapides. Canons et hwacha', 'Lobos: manadas veloces. Cañones y hwacha', 'Lobos: matilhas rápidas. Canhões e hwacha', 'Serigala: kawanan cepat. Pakai meriam dan hwacha', 'หมาป่าฝันร้าย: ฝูงเร็วมาก ใช้ปืนใหญ่และฮวาชา', 'ذئاب الكابوس: قطعان سريعة. المدافع والهواتشا'),
  3: T12('허깨비 + 무녀탑: 가짜 적이 섞여요. 무녀탑 둘레에선 사라져요', 'Phantoms + Shaman tower: fakes mix in and vanish near Shaman towers', '幻影+巫女塔：假敌混入，在巫女塔周围消失', '幻影+巫女塔：假敵混入，在巫女塔周圍消失', '幻影＋巫女塔：偽物が混じる。巫女塔の周りで消える', 'Ảo ảnh + tháp pháp sư: địch giả biến mất gần tháp', 'Fantômes + tour chamane : ils s\'effacent près d\'elle', 'Fantasmas + torre chamán: desaparecen cerca', 'Fantasmas + torre xamã: somem perto dela', 'Hantu palsu + menara dukun: lenyap di dekatnya', 'ภาพลวง + หอหมอผี: หายไปใกล้หอ', 'أشباح + برج الكاهنة: تختفي قربه'),
  4: T12('가위귀: 장수를 재워요. 장수 둘을 2칸 안에, 자는 장수는 눌러서 깨워요', 'Sleep wraiths put heroes to sleep. Keep heroes within 2 tiles; tap to wake', '梦魇鬼让武将睡着，武将相距2格内，点击叫醒', '夢魘鬼讓武將睡著，武將相距2格內，點擊叫醒', '金縛り鬼が武将を眠らせる。2マス以内に置き、タップで起こす', 'Ma đè ru tướng ngủ. Đặt tướng cách 2 ô, chạm để đánh thức', 'Spectres : gardez les héros à 2 cases, touchez pour réveiller', 'Espectros: héroes a 2 casillas, toca para despertar', 'Espectros: heróis a 2 casas, toque para acordar', 'Hantu tindih: pahlawan dalam 2 petak, ketuk untuk bangun', 'ผีอำ: วางขุนพลห่าง 2 ช่อง แตะเพื่อปลุก', 'أشباح النوم: أبطال ضمن خانتين، المس للإيقاظ'),
  5: T12('틈 둘: 양옆에서 나와요. 장수를 양쪽에 나눠요', 'Two rifts on both sides. Split your heroes', '两道裂缝在两侧，分开武将', '兩道裂縫在兩側，分開武將', '裂け目が両側に。武将を分けよう', 'Hai khe hai bên. Chia tướng ra', 'Deux failles sur les côtés. Répartissez les héros', 'Dos grietas a los lados. Divide héroes', 'Duas fendas nos lados. Divida heróis', 'Dua celah di kedua sisi. Bagi pahlawan', 'สองรอยแยกสองข้าง แบ่งขุนพล', 'صدعان على الجانبين. وزّع الأبطال'),
  6: T12('역병 구름 변이: 죽은 자리에 독. 장수 앞이 아니라 길 가운데서 잡아요', 'Plague cloud: poison where they die. Kill mid-path, not at your heroes', '瘟疫云：死处有毒，在路中间击杀', '瘟疫雲：死處有毒，在路中間擊殺', '疫病の雲：倒れた所に毒。道の途中で倒そう', 'Mây dịch: chết để lại độc. Giết giữa đường', 'Nuage : poison au sol. Tuez en chemin', 'Nube: veneno al morir. Mata a mitad de camino', 'Nuvem: veneno ao morrer. Mate no caminho', 'Awan: racun saat mati. Bunuh di tengah jalan', 'เมฆ: ตายแล้วทิ้งพิษ ฆ่ากลางทาง', 'سحابة: سم عند الموت. اقتل في الطريق'),
  7: T12('몽마가 웃는다: 허깨비가 많아요. 무녀탑 두 개', 'The Nightmare Lord laughs: many phantoms. Build two Shaman towers', '梦魔在笑：幻影很多，建两座巫女塔', '夢魔在笑：幻影很多，建兩座巫女塔', '夢魔が笑う：幻影が多い。巫女塔を二つ', 'Mộng Ma cười: nhiều ảo ảnh. Xây hai tháp', 'Le seigneur rit : beaucoup de fantômes. Deux tours chamanes', 'Ríe el señor: muchos fantasmas. Dos torres chamán', 'O senhor ri: muitos fantasmas. Duas torres', 'Penguasa tertawa: banyak hantu palsu. Dua menara', 'จอมฝันร้ายหัวเราะ: ภาพลวงเยอะ สร้างสองหอ', 'السيد يضحك: أشباح كثيرة. برجان'),
  8: T12('혼화 변이: 몸 좀비가 성벽을 넘어요. 금줄로 막아요', 'Soulbound: body zombies pass walls. Stop them with the sacred rope', '魂化：僵尸穿墙，用禁绳挡', '魂化：殭屍穿牆，用禁繩擋', '魂化：ゾンビが壁を越える。禁縄で止めよう', 'Hóa hồn: zombie xuyên tường. Chặn bằng dây thiêng', 'Âme : traverse les murs. La corde sacrée', 'Alma: atraviesan muros. La cuerda sagrada', 'Alma: atravessam muros. A corda sagrada', 'Arwah: tembus tembok. Tahan dengan tali', 'วิญญาณ: ทะลุกำแพง กันด้วยเชือก', 'روح: تعبر الأسوار. أوقفها بالحبل'),
  9: T12('틈이 밤마다 바뀜: 낮에 눈 표시를 보고 장수를 옮겨요', 'Rifts change each night: check the eye mark by day and move heroes', '裂缝每夜变化：白天看眼睛标记移动武将', '裂縫每夜變化：白天看眼睛標記移動武將', '裂け目は毎夜変わる：昼の目印を見て武将を動かす', 'Khe đổi mỗi đêm: xem dấu mắt ban ngày', 'Les failles changent : voyez l\'œil de jour', 'Grietas cambian: mira el ojo de día', 'Fendas mudam: veja o olho de dia', 'Celah berganti: lihat tanda mata siang', 'รอยแยกเปลี่ยนทุกคืน: ดูเครื่องหมายตา', 'الصدوع تتغير: انظر علامة العين نهاراً'),
  10: T12('악몽 늑대 왕: 울부짖으면 장수가 잠깐 멈춰요. 막기 장수 둘', 'Nightmare Wolf King: his howl stuns heroes. Use two blockers', '噩梦狼王：嚎叫让武将停顿，用两名阻挡武将', '噩夢狼王：嚎叫讓武將停頓，用兩名阻擋武將', '悪夢の狼王：遠吠えで武将が止まる。足止め二人', 'Vua sói: tiếng hú làm tướng choáng. Hai tướng chặn', 'Roi-loup : son hurlement étourdit. Deux bloqueurs', 'Rey lobo: su aullido aturde. Dos bloqueadores', 'Rei lobo: o uivo atordoa. Dois bloqueadores', 'Raja serigala: lolongan membuat pingsan. Dua penghadang', 'ราชาหมาป่า: เสียงหอนทำให้มึน ขุนพลขวางสองคน', 'ملك الذئاب: عواؤه يصعق. حاجزان'),
  11: T12('폭주 변이: 반피에서 빨라져요. 한 방 큰 탑과 기술로', 'Rage: they speed up at half HP. Use big-hit towers and skills', '暴走：半血加速，用高伤塔和技能', '暴走：半血加速，用高傷塔和技能', '暴走：半分で加速。一撃の大きい塔と技で', 'Cuồng nộ: nửa máu tăng tốc. Tháp mạnh và kỹ năng', 'Rage : grosses tours et compétences', 'Furia: torres potentes y habilidades', 'Fúria: torres fortes e habilidades', 'Mengamuk: menara kuat dan skill', 'คลั่ง: หอแรงและสกิล', 'هيجان: أبراج قوية ومهارات'),
  12: T12('배 + 틈: 세 곳에서 와요. 나눠 막아요', 'Boats and a rift: three fronts. Split your defense', '船与裂缝：三个方向，分开防守', '船與裂縫：三個方向，分開防守', '船と裂け目：三方向。分けて守る', 'Thuyền và khe: ba mặt. Chia phòng thủ', 'Bateaux et faille : trois fronts', 'Barcos y grieta: tres frentes', 'Barcos e fenda: três frentes', 'Kapal dan celah: tiga arah', 'เรือและรอยแยก: สามทาง', 'قوارب وصدع: ثلاث جبهات'),
  13: T12('땅속 + 구름: 두더지 자리 둘레엔 장수를 두지 마요', 'Tunnels and clouds: keep heroes away from mole holes', '地下+毒云：鼹鼠洞旁别放武将', '地下+毒雲：鼴鼠洞旁別放武將', '地中＋雲：モグラ穴の近くに武将を置かない', 'Đường ngầm và mây: tránh đặt tướng gần hang', 'Tunnels et nuages : héros loin des trous', 'Túneles y nubes: héroes lejos de agujeros', 'Túneis e nuvens: heróis longe dos buracos', 'Terowongan & awan: jauhkan pahlawan dari lubang', 'อุโมงค์และเมฆ: อย่าวางขุนพลใกล้รู', 'أنفاق وسحب: أبعد الأبطال عن الجحور'),
  14: T12('흡혈 + 몽마 난입: 한 마리도 새지 않게 사당 앞 마지막 탑', 'Leech + the Nightmare Lord: let none leak — last tower before the shrine', '吸血+梦魔闯入：别漏一个，祠堂前放最后一座塔', '吸血+夢魔闖入：別漏一個，祠堂前放最後一座塔', '吸血＋夢魔乱入：一体も漏らさない。祠の前に最後の塔', 'Hút máu + Mộng Ma: đừng để lọt, tháp cuối trước miếu', 'Sangsue + seigneur : aucune fuite, dernière tour', 'Sanguijuela + señor: ninguna fuga, última torre', 'Sanguessuga + senhor: nenhum vazamento', 'Lintah + penguasa: jangan bocor, menara terakhir', 'ดูดเลือด + จอม: ห้ามหลุด หอสุดท้ายหน้าศาล', 'علقة + السيد: لا تسرب، برج أخير'),
  15: T12('빙판 + 혼화: 미끄러운 길 끝에 금줄', 'Ice and soulbound: rope at the end of the icy path', '冰面+魂化：冰路尽头放禁绳', '冰面+魂化：冰路盡頭放禁繩', '氷＋魂化：氷の道の先に禁縄', 'Băng + hóa hồn: dây cuối đường băng', 'Glace + âme : corde au bout de la glace', 'Hielo + alma: cuerda al final', 'Gelo + alma: corda no fim', 'Es + arwah: tali di ujung es', 'น้ำแข็ง + วิญญาณ: เชือกปลายทาง', 'جليد + روح: الحبل في النهاية'),
  16: T12('탑 사냥 + 폭주: 탑 앞에 막기 장수', 'Tower hunters + rage: put a blocker in front of towers', '猎塔+暴走：塔前放阻挡武将', '獵塔+暴走：塔前放阻擋武將', '塔狩り＋暴走：塔の前に足止め武将', 'Săn tháp + cuồng nộ: tướng chặn trước tháp', 'Chasseurs de tours : bloqueur devant', 'Cazadores de torres: bloqueador delante', 'Caçadores de torres: bloqueador na frente', 'Pemburu menara: penghadang di depan', 'ล่าหอ: ขุนพลขวางหน้าหอ', 'صيادو الأبراج: حاجز أمامها'),
  17: T12('가위귀 무리: 장수 셋을 서로 가까이', 'Sleep wraith swarms: keep three heroes close together', '梦魇鬼群：三名武将互相靠近', '夢魘鬼群：三名武將互相靠近', '金縛り鬼の群れ：武将三人を近くに', 'Bầy ma đè: ba tướng đứng gần nhau', 'Nuées de spectres : trois héros proches', 'Enjambre de espectros: tres héroes juntos', 'Enxame de espectros: três heróis juntos', 'Kawanan hantu: tiga pahlawan berdekatan', 'ฝูงผีอำ: ขุนพลสามคนอยู่ใกล้กัน', 'أسراب الأشباح: ثلاثة أبطال متقاربون'),
  18: T12('되살아남 + 틈 둘: 사당 둘레 두 겹', 'Risers and two rifts: double ring around the shrine', '复活+两道裂缝：祠堂周围两层', '復活+兩道裂縫：祠堂周圍兩層', '蘇り＋裂け目二つ：祠の周りを二重に', 'Hồi sinh + hai khe: hai vòng quanh miếu', 'Revenants + 2 failles : double anneau', 'Resucitados + 2 grietas: doble anillo', 'Ressurgidos + 2 fendas: anel duplo', 'Bangkit + 2 celah: cincin ganda', 'คืนชีพ + สองรอยแยก: สองชั้นรอบศาล', 'قائمون + صدعان: حلقة مزدوجة'),
  19: T12('늑대 + 집: 집으로 가는 길을 길게', 'Wolves and houses: make the road to the houses long', '狼+房屋：让通往房屋的路变长', '狼+房屋：讓通往房屋的路變長', '狼＋家：家への道を長く', 'Sói + nhà: kéo dài đường tới nhà', 'Loups + maisons : rallongez la route', 'Lobos + casas: alarga el camino', 'Lobos + casas: alongue o caminho', 'Serigala + rumah: panjangkan jalan', 'หมาป่า + บ้าน: ทำทางให้ยาว', 'ذئاب + بيوت: أطل الطريق'),
  20: T12('늑대 왕 2단계: 몸이 쓰러지면 혼이 되어 다시 와요', 'Wolf King phase 2: he returns as a spirit', '狼王第二阶段：倒下后化魂再来', '狼王第二階段：倒下後化魂再來', '狼王第二段階：倒れると魂になって戻る', 'Vua sói giai đoạn 2: trở lại thành hồn', 'Roi-loup phase 2 : revient en esprit', 'Rey lobo fase 2: vuelve como espíritu', 'Rei lobo fase 2: volta como espírito', 'Raja serigala fase 2: kembali sebagai roh', 'ราชาหมาป่าขั้น 2: กลับมาเป็นวิญญาณ', 'ملك الذئاب المرحلة 2: يعود روحاً'),
  21: T12('물 차오름 + 틈: 섬마다 무녀탑', 'Rising water and a rift: a Shaman tower on each island', '涨水+裂缝：每个岛一座巫女塔', '漲水+裂縫：每個島一座巫女塔', '満ち潮＋裂け目：島ごとに巫女塔', 'Nước dâng + khe: mỗi đảo một tháp', 'Marée + faille : une tour par île', 'Marea + grieta: una torre por isla', 'Maré + fenda: uma torre por ilha', 'Air naik + celah: menara tiap pulau', 'น้ำขึ้น + รอยแยก: หอทุกเกาะ', 'مد + صدع: برج لكل جزيرة'),
  22: T12('관문 — 검은 늪: 몽마 난입·틈·가위귀·허깨비 모두', 'Gate — Black Swamp: the Lord, rifts, wraiths and phantoms together', '关卡——黑沼：梦魔、裂缝、梦魇鬼、幻影齐至', '關卡——黑沼：夢魔、裂縫、夢魘鬼、幻影齊至', '関門——黒い沼：夢魔・裂け目・金縛り鬼・幻影すべて', 'Cửa ải — Đầm đen: tất cả cùng lúc', 'Porte — Marais noir : tout à la fois', 'Puerta — Pantano negro: todo a la vez', 'Portão — Pântano negro: tudo junto', 'Gerbang — Rawa hitam: semuanya', 'ด่าน — บึงดำ: ทุกอย่างพร้อมกัน', 'البوابة — المستنقع الأسود: كل شيء معاً'),
  23: T12('그림자 + 구름: 빛 탑 둘레에서 잡아요', 'Shadows and clouds: kill them inside the light', '阴影+毒云：在光塔范围内击杀', '陰影+毒雲：在光塔範圍內擊殺', '影＋雲：光の塔の範囲で倒す', 'Bóng + mây: giết trong vùng sáng', 'Ombres + nuages : tuez dans la lumière', 'Sombras + nubes: mata en la luz', 'Sombras + nuvens: mate na luz', 'Bayangan + awan: bunuh dalam cahaya', 'เงา + เมฆ: ฆ่าในแสง', 'ظلال + سحب: اقتل في الضوء'),
  24: T12('입구 여섯 + 틈 둘: 사당 가까이 모아서', 'Six gates and two rifts: gather the defense near the shrine', '六个入口+两道裂缝：在祠堂附近集中', '六個入口+兩道裂縫：在祠堂附近集中', '入口六つ＋裂け目二つ：祠の近くに集める', 'Sáu cổng + hai khe: tập trung gần miếu', 'Six entrées + 2 failles : regroupez', 'Seis entradas + 2 grietas: agrupa', 'Seis entradas + 2 fendas: agrupe', 'Enam gerbang + 2 celah: kumpulkan', 'หกทาง + สองรอยแยก: รวมใกล้ศาล', 'ست بوابات + صدعان: اجمع الدفاع'),
  25: T12('오르기 + 혼화: 금줄을 높게, 솟대', 'Climbers and soulbound: high ropes and sotdae', '攀爬+魂化：高禁绳、竖鸟杆', '攀爬+魂化：高禁繩、竪鳥竿', '登り＋魂化：高い禁縄とソッテ', 'Leo tường + hóa hồn: dây cao, cột chim', 'Grimpeurs + âme : cordes hautes', 'Escaladores + alma: cuerdas altas', 'Escaladores + alma: cordas altas', 'Pemanjat + arwah: tali tinggi', 'ปีน + วิญญาณ: เชือกสูง', 'متسلقون + روح: حبال عالية'),
  26: T12('눈보라 + 질주: 처용이 덜 걷게 배치', 'Blizzard and dash: place so Cheoyong walks less', '暴风雪+疾跑：让处容少走路', '暴風雪+疾跑：讓處容少走路', '吹雪＋疾走：処容が歩かずに済む配置', 'Bão tuyết + lao nhanh: bố trí để Cheoyong ít đi', 'Blizzard + ruée : Cheoyong marche moins', 'Ventisca + carrera: Cheoyong camina menos', 'Nevasca + disparada: Cheoyong anda menos', 'Badai + lari: Cheoyong sedikit berjalan', 'พายุหิมะ + วิ่ง: ให้ชออยงเดินน้อย', 'عاصفة + اندفاع: تشويونغ يمشي أقل'),
  27: T12('독 칸 + 가위귀: 지원 장수 둘레에 모아요', 'Poison tiles and wraiths: gather near your support hero', '毒格+梦魇鬼：在支援武将周围集中', '毒格+夢魘鬼：在支援武將周圍集中', '毒マス＋金縛り鬼：支援武将の周りに', 'Ô độc + ma đè: tập trung quanh tướng hỗ trợ', 'Poison + spectres : autour du soutien', 'Veneno + espectros: junto al apoyo', 'Veneno + espectros: perto do suporte', 'Racun + hantu: dekat pendukung', 'พิษ + ผีอำ: รวมรอบขุนพลสนับสนุน', 'سم + أشباح: حول الداعم'),
  28: T12('다리 + 허깨비 많음: 금줄과 무녀탑', 'Bridges and many phantoms: ropes and Shaman towers', '桥+大量幻影：禁绳和巫女塔', '橋+大量幻影：禁繩和巫女塔', '橋＋幻影多数：禁縄と巫女塔', 'Cầu + nhiều ảo ảnh: dây và tháp', 'Ponts + fantômes : cordes et tours', 'Puentes + fantasmas: cuerdas y torres', 'Pontes + fantasmas: cordas e torres', 'Jembatan + hantu: tali dan menara', 'สะพาน + ภาพลวง: เชือกและหอ', 'جسور + أشباح: حبال وأبراج'),
  29: T12('등불 + 가위귀: 등불 둘레 장수를 붙여 두기', 'Lamps and wraiths: keep heroes paired near the lamps', '灯火+梦魇鬼：灯旁武将成对', '燈火+夢魘鬼：燈旁武將成對', '灯籠＋金縛り鬼：灯の近くで武将を二人一組に', 'Đèn + ma đè: tướng đi cặp gần đèn', 'Lampes + spectres : héros par paires', 'Lámparas + espectros: héroes en pareja', 'Lâmpadas + espectros: heróis em pares', 'Lentera + hantu: pahlawan berpasangan', 'ตะเกียง + ผีอำ: ขุนพลเป็นคู่', 'مصابيح + أشباح: أبطال أزواجاً'),
  30: T12('결전 — 몽마: 몸 → 혼 → 꿈 구름. 처용무를 아껴 두세요', 'Final — Nightmare Lord: body → spirit → dream cloud. Save the Cheoyong dance', '决战——梦魔：肉身→魂→梦云，留着处容舞', '決戰——夢魔：肉身→魂→夢雲，留著處容舞', '決戦——夢魔：体→魂→夢の雲。処容舞を取っておこう', 'Quyết chiến — Mộng Ma: thân → hồn → mây mộng. Giữ điệu múa', 'Final — corps → esprit → nuée. Gardez la danse', 'Final — cuerpo → espíritu → nube. Guarda la danza', 'Final — corpo → espírito → nuvem. Guarde a dança', 'Final — tubuh → roh → awan. Simpan tarian', 'ศึกสุดท้าย — กาย → วิญญาณ → เมฆฝัน เก็บระบำไว้', 'النهائي — جسد ← روح ← سحابة. احتفظ بالرقصة')
};

/* ---------- 밤 표 만들기(바탕 장 밤 + add) ---------- */
function nightsOf(n, c) { const S = SG(); if (!S || !S.NIGHTS || !S.NIGHTS[c.base]) return null; const N = JSON.parse(JSON.stringify(S.NIGHTS[c.base])); for (const k in (c.add || {})) { const i = (+k) - 1; if (N[i]) N[i] = N[i].concat(c.add[k]); }
  if (n === 30) N.push(JSON.parse(JSON.stringify(N[N.length - 1])).map(g => g[1] === 'boss' ? g : [g[0], g[1], Math.round(g[2] * 1.2), g[3]])); /* 결전: 밤 6 */
  /* 바탕 1막 4밤 장(1~3)은 2막에서 밤 5 — 마지막 밤 앞에 한 밤 더(3밤 복사 x1.15) */
  if (N.length === 4) { const mid = JSON.parse(JSON.stringify(N[2])).map(g => [g[0], g[1], Math.round(g[2] * 1.15), g[3]]); N.splice(3, 0, mid); }
  /* 강한 적 조금 섞기(기본 .5, 12-26 부모 지시 비교 뒤 켬): W.SG_ACT2_UPG = 비율(0 이면 끔). 3밤부터 각 무리의 그 비율만큼을 강한 종류로(수는 절반) */
  const UP = +(W.SG_ACT2_UPG != null ? W.SG_ACT2_UPG : .75); if (UP > 0) { const U2 = { peasant: 'spear', zrat: 'zdog', spear: 'iron_spear', zsword: 'red_sword', archer: 'black_archer', harcher: 'black_archer', zdog: 'blood_dog', zmonk: 'skull_monk', rider: 'plague_rider', yangban: 'ghost_yangban', zsamurai: 'shadow_samurai', zox: 'war_ox' };
    for (let i = 2; i < N.length; i++) { const L = []; for (const g of N[i]) { const u = U2[g[1]]; if (!u || g[1] === 'boss' || g[2] < 3) { L.push(g); continue; } const m = Math.max(1, Math.round(g[2] * UP * Math.min(1, (i - 1) / 3))); L.push([g[0], g[1], g[2] - m, g[3]]); L.push([g[0], u, Math.max(1, Math.round(m * .5)), (g[3] || 1) * 2]); } N[i] = L; } }
  return N; }
const CH = {};

for (let n = 1; n <= 30; n++) { const c = C[n]; const o = { base: c.base, mirror: c.mirror !== false, edit: c.edit || [], title: TTL[n - 1], newRule: NEW[n], boss: c.boss, rules: c.rules, star3: c.star3, heroN: 6, gold0: 300 + Math.round((n - 1) * 1.4), hp: 3.5, n: 1.3 + n * .02, live: n <= (W.SG_ACT2_LIVE || 30) };
  if (c.bossX) o.bossX = c.bossX; if (c.bossHp) o.bossHp = c.bossHp; else o.bossHp = 5200 + n * 110;
  o.mut = c.mut || []; if (c.rift) o.rift = c.rift; if (c.fake) o.fake = c.fake;
  Object.defineProperty(o, 'nights', { get() { return nightsOf(n, c); }, set(v) {}, enumerable: true, configurable: true }); CH[n] = o; }

/* 튜닝 값(sg_tune 결과를 여기 옮김) */
const TUNE = {1:{hp:3.5,n:1.699},2:{hp:3.5,n:1.895},3:{hp:3.5,n:1.908},4:{hp:3.5,n:1.61},5:{hp:3.5,n:1.352},6:{hp:3.5,n:1.526},7:{hp:3.5,n:1.231},8:{hp:3.5,n:1.376},9:{hp:3.5,n:1.483},10:{hp:3.5,n:1.243},11:{hp:3.5,n:1},12:{hp:3.5,n:1.567},13:{hp:3.5,n:1.73},14:{hp:3.5,n:1.425},15:{hp:3.5,n:2.62},16:{hp:3.5,n:1.533},17:{hp:3.5,n:2.039},18:{hp:2.92,n:1},19:{hp:3.5,n:1.367},20:{hp:3.5,n:1},21:{hp:3.5,n:1.207},22:{hp:3.5,n:1.317},23:{hp:3.5,n:1.681},24:{hp:3.5,n:1.166},25:{hp:3.5,n:2.144},26:{hp:3.5,n:1.424},27:{hp:2.75,n:1},28:{hp:3.5,n:1.59},29:{hp:3.5,n:1.584},30:{hp:1.63,n:1}};
for (const n in TUNE) if (CH[n]) Object.assign(CH[n], TUNE[n]);

function boot() { if (!glyphs() || !abilReg()) return false;
  /* 1막 바탕 장의 장 규칙(성문·배·두더지·대나무…)을 2막 장 열쇠에도 */
  const S = SG(); for (let n = 1; n <= 30; n++) { const K = 30 + n, b = C[n].base; if (S.FEAT && S.FEAT[b] && !S.FEAT[K]) S.FEAT[K] = Object.assign({}, S.FEAT[b]); if (S.BOSSX && S.BOSSX[b] && !C[n].bossX && !S.BOSSX[K]) S.BOSSX[K] = Object.assign({}, S.BOSSX[b]); }
  (W.SGACTQ = W.SGACTQ || []).push({ act: 2, theme: 'hwangcheon', live: true, text: TX, enemies: ENEMIES, bosses: BOSSES, chapters: CH });
  return true; }
if (!boot()) { let tries = 0; const iv = setInterval(() => { if (boot() || ++tries > 200) clearInterval(iv); }, 100); }
})();





