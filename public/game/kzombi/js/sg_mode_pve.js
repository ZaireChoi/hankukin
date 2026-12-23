/* MODE 성장 모드: 역병 굴(dungeon) · 월드/문파 보스·우두머리 토벌(boss) · 장 화면 '다른 방식'(challenge·gold·xp). 표지 MODE. sg_mode_core.js 다음에 읽음. */
(function () {
  'use strict';
  const W = window, M = W.SGMODE; if (!M) return;
  const D = () => W.SGD || {}, A = () => (W.SGACT && W.SGACT.api) || {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v | 0));
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const cp = o => JSON.parse(JSON.stringify(o));
  const nightsOf = k => cp((D().NIGHTS || {})[k] || []);
  const isBossNight = n => (n || []).some(g => g && g[1] === 'boss');
  const noBoss = n => (n || []).filter(g => g && g[1] !== 'boss');
  const shrP = G => Math.max(0, Math.min(100, Math.round(100 * Math.max(0, G.shr || 0) / Math.max(1, G.shrMax || 1))));

  /* ---------- 역병 굴: 방마다 작은 방어전(밤 2, 정예 방은 2밤째 정예, 굴 주인 방은 밤 3+우두머리). 사당 체력이 방을 넘어 이어짐, 유물 = 탑·금줄·성벽·장수 강화 ---------- */
  M.reg({ id: 'dungeon', match: cfg => cfg && cfg.mode === 'dungeon',
    prep(cfg) { const ch = clamp(cfg.chapter, 1, 30), B = nightsOf(ch), nb = B.filter(x => !isBossNight(x)), last = B[B.length - 1] || [], k = cfg.dgKind || 'fight';
      let nights;
      if (k === 'boss') nights = [nb[0] || [], nb[Math.min(2, nb.length - 1)] || [], last];
      else if (k === 'elite') { const n2 = cp(nb[Math.min(2, nb.length - 1)] || []); n2.push([0, 'mujangS', 2, 6]); nights = [nb[1] || nb[0] || [], n2]; }
      else nights = [nb[0] || [], nb[1] || nb[0] || []];
      return { key: ch, nights: cp(nights), shr0: Math.max(0.2, Math.min(1, cfg.dgHpF != null ? +cfg.dgHpF : 1)) }; },
    init(G) { G.dgMul = M.relicMul(G.cfg && G.cfg.dgRel); },
    mul(G, name) { if (name === 'enemyHp') return (G.cfg && +G.cfg.dgHpK) || 1; return (G.dgMul && G.dgMul[name]) || 1; },
    hud(G) { return M.T('m_floor', (G.cfg && G.cfg.dgFloor) || 1) + ' · ' + M.T('m_night', (G.night | 0) + 1); },
    score(G, res) { res.php = Math.max(0, G.shr || 0) / Math.max(1, G.shrMax || 1); res.mdSt = { shr: shrP(G), leak: (G.st && G.st.leak) | 0 }; }
  });

  /* ---------- 거신·우두머리 토벌: 쓰러지지 않는 우두머리 1마리가 성으로, 150초(사당이 무너지면 그때까지) 준 피해 ---------- */
  const WB = { wb_stone: { key: 7, base: 'bulgasari', smash: 2, every: 15, sum: 0 }, wb_fire: { key: 4, base: 'bdokryong', smash: 1, every: 14, sum: 1, sk: 'zbomb' }, wb_plague: { key: 9, base: 'mujang', smash: 1, every: 14, sum: 2, sk: 'yangban' } };
  const DUR = 150;
  function smash(G, n) { const api = A(); if (!api.setCell || !api.grid || !G.boss) return 0; const g = api.grid(), C = api.COLS ? api.COLS() : 10, R0 = api.ROWS ? api.ROWS() : 15, b = api.cellAt ? api.cellAt(G.boss.x, G.boss.y) : null; if (!b) return 0;
    const cand = []; for (let r = 0; r < R0; r++) for (let c = 0; c < C; c++) { if (g[r * C + c] !== 1) continue; const d = Math.abs(c - b.c) + Math.abs(r - b.r); if (d <= 3) cand.push([d, c, r]); }
    cand.sort((a, b2) => a[0] - b2[0]); let k = 0; for (const [, c, r] of cand.slice(0, n)) { try { if (api.setCell(c, r, 'x')) k++; } catch (e) {} } if (k) { try { api.hint(M.T('m_giant'), 2); api.snd && api.snd('crash'); } catch (e) {} } return k; }
  function bxSpawn(G, i) { const api = A(), n = Math.max(1, (G.entr || [0]).length); try { G.boss = api.spawnBoss ? api.spawnBoss(G.bxK, { immortal: true, scale: G.bxSc, spr: G.bxSpr, ei: i % n }) : null; } catch (e) { G.boss = null; } }
  M.reg({ id: 'boss', match: cfg => cfg && cfg.mode === 'boss',
    prep(cfg) { const W0 = WB[cfg.wbBoss], ch = W0 ? W0.key : clamp(cfg.chapter, 1, 30), B = nightsOf(ch), nb = B.filter(x => !isBossNight(x)), n1 = noBoss(nb[Math.min(2, nb.length - 1)] || []);
      return { key: ch, nights: [n1.map(g => { const h = g.slice(); h[2] = Math.max(2, Math.round(h[2] * (W0 ? 1 : 1.4))); return h; })], bossWin: false, mul: { shrineMax: W0 ? 2 : 1.5 } }; },
    mul(G, name, e) { if (name === 'enemySpd' && e && (e.k === 'boss' || e.immortal)) return 0.6; return 1; },
    nightStart(G) { const cfg = G.cfg || {}, W0 = WB[cfg.wbBoss], api = A(); G.bxT0 = G.t; G.bxN = 0; G.bxW = W0 || { smash: 2, every: 14, sum: 0 };
      const bk = W0 ? W0.base : ((D().BOSSOF || {})[G.ch] || 'mujang');
      G.bxK = bk; G.bxSpr = W0 ? cfg.wbBoss : null; G.bxSc = W0 ? 1.7 : 1.3; bxSpawn(G, 0); },
    /* 거신이 성에 닿으면 엔진은 '새어 듦'으로 없앰 → 사당 피해는 받고, 거신은 입구에서 다시 걸어옴(150초 동안 판이 끝나지 않게) */
    leak(G, e) { if (e && e.immortal && G.bxT0 != null && !G.over) { G.bxR = (G.bxR | 0) + 1; bxSpawn(G, G.bxR); } },
    tick(G, dt) { if (G.phase !== 'night' || G.bxT0 == null) return; const el = G.t - G.bxT0, w = G.bxW, api = A();
      if (el >= DUR) { G.bxT0 = null; try { api.end && api.end('win', 'time'); } catch (e) {} return; }
      const k = Math.floor(el / w.every); if (k > G.bxN) { G.bxN = k; smash(G, w.smash); if (w.sum && api.spawn) for (let i = 0; i < w.sum; i++) try { api.spawn(w.sk || 'peasant', i % Math.max(1, (G.entr || [0]).length)); } catch (e) {} }
      if (k % 2 === 1 && Math.floor((el - dt) / 20) < Math.floor(el / 20) && api.spawn) for (let i = 0; i < 4; i++) try { api.spawn('peasant', i % Math.max(1, (G.entr || [0]).length)); } catch (e) {} },
    hud(G) { const d = (G.st && G.st.bossDmg) || 0, left = G.bxT0 != null ? Math.max(0, Math.ceil(DUR - (G.t - G.bxT0))) : DUR; return M.T('m_dmg') + ' ' + fmt(d) + ' · ' + M.T('m_left', left); },
    score(G, res) { res.bossDmg = Math.round((G.st && G.st.bossDmg) || 0); res.mdSt = { shr: shrP(G), leak: (G.st && G.st.leak) | 0 }; }
  });

  /* ---------- 장 화면 '다른 방식': 극한 도전(임무 3 = 별) · 엽전 던전(밤 3, 엽전 ×3) · 경험치 던전(밤 3, 경험치 ×3 — meta 보상) ---------- */
  M.reg({ id: 'challenge', match: cfg => cfg && cfg.mode === 'challenge',
    prep(cfg) { return { key: clamp(cfg.chapter, 1, 30) }; },
    hud() { return M.T('m_mis'); },
    score(G, res) { const s = shrP(G), lk = (G.st && G.st.leak) | 0; res.stars = (res.win ? 1 : 0) + (s >= 50 ? 1 : 0) + (lk <= 80 ? 1 : 0); res.mdSt = { shr: s, leak: lk }; }
  });
  function short3(cfg) { const ch = clamp(cfg.chapter, 1, 30), nb = nightsOf(ch).filter(x => !isBossNight(x)), n3 = [nb[0] || [], cp(nb[1] || nb[0] || []), cp(nb[2] || nb[1] || [])]; n3[1].push([0, 'mujangS', 1, 6]); n3[2].push([0, 'mujangS', 2, 6]); return { key: ch, nights: n3 }; }
  M.reg({ id: 'gold', match: cfg => cfg && cfg.mode === 'gold', prep: short3, mul(G, name) { return name === 'goldK' ? 3 : 1; }, score(G, res) { res.mdSt = { shr: shrP(G), leak: (G.st && G.st.leak) | 0 }; } });
  M.reg({ id: 'xp', match: cfg => cfg && cfg.mode === 'xp', prep: short3, score(G, res) { res.xpK = 3; res.mdSt = { shr: shrP(G), leak: (G.st && G.st.leak) | 0 }; } });
})();
