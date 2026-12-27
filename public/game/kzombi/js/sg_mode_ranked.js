/* MODE 순위 모드: 오늘의 도전(daily) · 무한의 밤(endless) · 아레나(arena). 표지 MODE. sg_mode_core.js 다음에 읽음. */
(function () {
  'use strict';
  const W = window, M = W.SGMODE; if (!M) return;
  const D = () => W.SGD || {}, A = () => (W.SGACT && W.SGACT.api) || {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v | 0));
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const cp = o => JSON.parse(JSON.stringify(o));
  const roleOf = id => { try { return D().roleOf ? D().roleOf(id) : ''; } catch (e) { return ''; } };
  const heroPool = () => { try { return Object.keys((W.JZD && W.JZD.COMP) || {}).filter(id => W.JZD.COMP[id] && W.JZD.COMP[id].n).sort(); } catch (e) { return []; } };
  const nightsOf = k => cp((D().NIGHTS || {})[k] || []);
  const isBossNight = n => (n || []).some(g => g && g[1] === 'boss');
  const mirrorRows = k => { try { const r = W.SGACT.rows(k); return r ? r.map(s => s.split('').reverse().join('')) : null; } catch (e) { return null; } };

  /* 장수 뽑기(씨앗): 먼저 받은 장수 + 역할이 겹치지 않게 채움(막기·원거리·지원 고루) */
  function pickHeroes(R, first, n) { const out = (first || []).filter(Boolean).slice(0, n), pool = heroPool().filter(id => out.indexOf(id) < 0), want = ['block', 'range', 'support'];
    while (out.length < n && pool.length) { const have = out.map(roleOf), need = want.find(r => have.filter(x => x === r).length < Math.ceil(n / 3)); let c = pool.filter(id => !need || roleOf(id) === need); if (!c.length) c = pool; const id = c[Math.floor(R() * c.length)]; out.push(id); pool.splice(pool.indexOf(id), 1); }
    return out; }

  function putScore(G, res) { const d = M.defScore(G, res); res.mdScore = d.sc; res.mdSv = d.sv; res.mdTb = d.tb; res.mdSt = { shr: d.shrP, leak: d.leak, sc: d.sc }; return d; }

  /* ---------- 오늘의 도전: 한국 날짜 씨앗 → 같은 지도·밤·규칙·대여 장수·기술·판 안 무작위 ---------- */
  /* MODE-hp 축성술(엔진 i) 뒤 모드 적 체력 곱. 시험만 window.KZ_MDHP 로 덮어씀 */
  const HPK = { dc: 1.3, ar: 1.1, en: 1.5 }; /* 12-26 엔진 t(축성술 꺼짐·사당 피해 상한·카드 조각): 사람 봇 오늘의 도전 1.25=7/8·1.4=5/8 · 아레나 1.1=7/8 · 무한 1.5=3·7·11밤 평균 약 6만 (f 값 1·0.9·1 이면 8/8·8/8·15~27밤) */
  function hpK(k) { const o = window.KZ_MDHP; return o && o[k] != null ? +o[k] : HPK[k]; }
  M.reg({ id: 'daily', match: cfg => cfg && cfg.mode === 'daily' && /^dc:/.test(cfg.mdk || ''),
    prep(cfg) { const day = String(cfg.mdk).slice(3), R = M.rng(M.hash('kzdc2|' + day)), ch = clamp(cfg.chapter, 1, 30), rule = cfg.dcRule || '';
      const hn = Math.min(6, ((D().HN || {})[ch] || 3) + (rule === 'heroes' ? 1 : 0)), hs = pickHeroes(R, cfg.companions, hn);
      const P = { key: ch, seed: M.hash('kzdcB|' + day), fixed: true, heroes: hs.map(id => [id, 20, 3]), skills: (cfg.dcSk || []).slice(0, 2), skStar: 3, heroN: hn, hp: hpK('dc'), heroLv: 20, rules: rule ? [rule] : [] };
      if (rule === 'longnight') P.mul = { enemyHp: 1.3 };
      if (rule === 'nogold') P.gold0 = Math.round(((D().GOLD0 || {})[ch] || 260) * 0.5);
      if (rule === 'heroes') P.noTowers = true;
      if (rule === 'mirror') { const m = mirrorRows(ch); if (m) P.map = m; }
      return P; },
    mul(G, name) { const r = G && G.cfg && G.cfg.dcRule; if (r === 'sandstorm' && name === 'cySpd') return 0.7; if (r === 'sandstorm' && name === 'fixT') return 1.4; if (r === 'longnight' && name === 'goldK') return 1.2; return 1; },
    hud(G) { return M.T('m_night', (G.night | 0) + 1); },
    score(G, res) { putScore(G, res); }
  });

  /* ---------- 무한의 밤: 내 힘 그대로, 밤이 끝없이(밤마다 적 체력 ×1.12·수 +5%), 5밤마다 우두머리, 10밤마다 입구 +1, 3밤마다 새벽 카드 +1 ---------- */
  const BOSSES = ['mujang', 'zbear', 'ztiger', 'zox', 'mudang', 'zgrand', 'bulgasari', 'bdokryong', 'jangsanbeom', 'bheukryong', 'bdukkeobi', 'yeoksin', 'king'];
  const GATE_TRY = [1, 8, 4, 5, 2, 7, 0, 9, 3, 6];
  M.reg({ id: 'endless', match: cfg => cfg && cfg.mode === 'endless',
    prep(cfg) { const ch = clamp(cfg.chapter, 1, 30); return { key: ch, endless: true }; },
    nightGen(G, n) { const k = G.ch0 || G.key || G.ch, B = nightsOf(k).filter(x => !isBossNight(x)); if (!B.length) return null;
      const src = cp(B[n % B.length]), nE = Math.max(1, (G.entr && G.entr.length) || 1), grow = 1 + 0.05 * n;
      let out = src.map(g => { const h = g.slice(); h[2] = Math.max(1, Math.round(h[2] * grow)); h[0] = h[0] % nE; return h; });
      for (let e = 0; e < nE; e++) if (!out.some(g => g[0] === e)) { const g = out[Math.floor(out.length / 2)].slice(); g[0] = e; out.push(g); }   /* 새 입구에도 적 */
      { const yAt = hpK('ybAt') != null && !isNaN(hpK('ybAt')) ? hpK('ybAt') : 6, yMax = hpK('ybMax') != null && !isNaN(hpK('ybMax')) ? hpK('ybMax') : 12; if (n < yAt && n % B.length === 2 && out.some(g => g[1] !== 'yangban')) out = out.filter(g => g[1] !== 'yangban');   /* 12-26 무한만: 10장 3번째 밤 양반 무리는 6밤부터 */
        let yb = 0; out = out.filter(g => { if (g[1] !== 'yangban') return true; const left = yMax - yb; if (left <= 0) return false; g[2] = Math.min(g[2], left); yb += g[2]; g[3] = Math.max(+g[3] || 0, 2.6); return true; }); }   /* 한 밤 양반 최대 12, 간격 2.6 이상(CV3 10장 e 와 같은 방식) */
      if ((n + 1) % 5 === 0) { const bi = Math.floor((n + 1) / 5) - 1, bk = bi === 0 && (D().BOSSOF || {})[k] ? D().BOSSOF[k] : BOSSES[bi % BOSSES.length]; out.unshift([Math.floor(nE / 2), 'boss', 1, 1]); G.enBoss = bk; }
      return out; },
    bossOf(G) { return G.enBoss || 'mujang'; },
    mul(G, name) { if (name === 'enemyHp') return hpK('en') * Math.pow(1.12, G.night | 0); return 1; },
    dayStart(G, n) { if (!n) return; const api = A();
      if (n % 10 === 0 && api.openEntr) { for (const c of GATE_TRY) { try { if (api.openEntr(c, 0)) { api.hint && api.hint(M.T('m_gateNew'), 3); break; } } catch (e) {} } }
      if (n % 3 === 0 && api.addCard) try { api.addCard(1); } catch (e) {} },
    hud(G) { const n = (G.night | 0) + 1, b = 5 - (n - 1) % 5, gt = 10 - ((n - 1) % 10); return M.T('m_night', n) + ' · ' + (b === 5 && n > 1 ? M.T('m_bossIn', 5) : M.T('m_bossIn', b)) + ' · ' + M.T('m_gateIn', gt); },
    score(G, res) { const sv = Math.max(0, (res.wave | 0) - 1); res.mdSv = sv; res.mdScore = Math.min(2009999, sv * 1e4 + Math.min(9999, res.kills | 0)); res.mdSt = { shr: Math.round(100 * Math.max(0, G.shr || 0) / Math.max(1, G.shrMax || 1)), leak: (G.st && G.st.leak) | 0 }; }
  });

  /* ---------- 아레나: 주마다 같은 성(씨앗 = 주 열쇠)·같은 힘, 짧은 판 밤 3, 방어 점수로 상대의 이번 주 최고 점수와 비교 ---------- */
  M.reg({ id: 'arena', match: cfg => cfg && cfg.mode === 'arena',
    prep(cfg) { const ar = cfg.arena || {}, wk = ar.wk || 'w', R = M.rng(M.hash('kzar2|' + wk)), ch = 4 + Math.floor(R() * 9), B = nightsOf(ch);
      const nights = B.length >= 3 ? [B[0], B[Math.min(2, B.length - 2)], B[B.length - 1]] : B;
      return { key: ch, nights: cp(nights), seed: M.hash('kzarB|' + wk), fixed: true, heroLv: 20, skStar: 3, hp: hpK('ar'), bossWin: false }; },
    hud(G) { const t = G.cfg && G.cfg.arena && G.cfg.arena.tgt; return M.T('m_night', (G.night | 0) + 1) + (t != null ? ' · ' + M.T('m_tgt', fmt(t)) : ''); },
    score(G, res) { putScore(G, res); }
  });
})();
