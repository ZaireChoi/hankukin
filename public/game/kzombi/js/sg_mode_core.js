/* MODE 새 전투 모드 공통 (표지 MODE). 엔진(sg_battle.js, CV3)은 SGMODEQ 대기열로 모드를 받음.
   이 파일: SGMODE(켜짐 판정·방어 점수·씨앗 난수·유물 효과·글 12개 언어) + 대기열 넣기 도우미.
   meta.js 는 SGMODE.live(k) 로 '새 전투 모드가 이 기기에서 도는지' 묻고 새 보드(-s2-)·새 글을 씀. */
(function () {
  'use strict';
  const W = window;
  const LI = { ko: 0, en: 1, zh: 2, 'zh-CN': 2, 'zh-TW': 3, ja: 4, vi: 5, fr: 6, es: 7, pt: 8, id: 9, th: 10, ar: 11 };
  const TXT = {
    m_score: ['점수', 'Score', '得分', '得分', 'スコア', 'Điểm', 'Score', 'Puntos', 'Pontos', 'Skor', 'คะแนน', 'النقاط'],
    m_night: ['{n}번째 밤', 'Night {n}', '第{n}夜', '第{n}夜', '{n}夜目', 'Đêm {n}', 'Nuit {n}', 'Noche {n}', 'Noite {n}', 'Malam {n}', 'คืนที่ {n}', 'الليلة {n}'],
    m_bossIn: ['{n}밤 뒤 우두머리', 'Boss in {n}', '{n}夜后首领', '{n}夜後首領', 'ボスまで{n}夜', 'Trùm sau {n} đêm', 'Boss dans {n}', 'Jefe en {n}', 'Chefe em {n}', 'Bos dalam {n}', 'บอสอีก {n} คืน', 'الزعيم بعد {n}'],
    m_gateIn: ['{n}밤 뒤 입구 +1', 'New gate in {n}', '{n}夜后入口+1', '{n}夜後入口+1', '入口+1まで{n}夜', 'Thêm cổng sau {n} đêm', 'Porte +1 dans {n}', 'Entrada +1 en {n}', 'Entrada +1 em {n}', 'Gerbang +1 dalam {n}', 'ทางเข้า +1 อีก {n} คืน', 'بوابة +1 بعد {n}'],
    m_gateNew: ['새 입구가 열렸어요!', 'A new gate opened!', '新的入口打开了！', '新的入口打開了！', '新しい入口が開いた！', 'Một cổng mới đã mở!', 'Une nouvelle porte s’ouvre !', '¡Se abrió una nueva entrada!', 'Uma nova entrada abriu!', 'Gerbang baru terbuka!', 'ทางเข้าใหม่เปิดแล้ว!', 'فُتحت بوابة جديدة!'],
    m_dmg: ['준 피해', 'Damage', '造成伤害', '造成傷害', '与ダメージ', 'Sát thương', 'Dégâts', 'Daño', 'Dano', 'Damage', 'ความเสียหาย', 'الضرر'],
    m_left: ['남은 시간 {n}초', '{n}s left', '剩余{n}秒', '剩餘{n}秒', '残り{n}秒', 'Còn {n}s', '{n} s restantes', 'Quedan {n} s', 'Restam {n} s', 'Sisa {n} dtk', 'เหลือ {n} วิ', 'متبقٍ {n} ث'],
    m_tgt: ['넘길 점수 {n}', 'Beat {n}', '目标 {n}', '目標 {n}', '目標 {n}', 'Vượt {n}', 'À battre {n}', 'Supera {n}', 'Supere {n}', 'Kalahkan {n}', 'ต้องเกิน {n}', 'تجاوز {n}'],
    m_floor: ['굴 {n}층', 'Floor {n}', '第{n}层', '第{n}層', '{n}階', 'Tầng {n}', 'Étage {n}', 'Piso {n}', 'Andar {n}', 'Lantai {n}', 'ชั้น {n}', 'الطابق {n}'],
    m_giant: ['거신이 성벽을 부숴요!', 'The giant smashes the wall!', '巨神砸碎了城墙！', '巨神砸碎了城牆！', '巨神が城壁を砕く！', 'Gã khổng lồ đập tường!', 'Le géant brise le rempart !', '¡El gigante rompe la muralla!', 'O gigante quebra a muralha!', 'Raksasa menghancurkan tembok!', 'ยักษ์ทุบกำแพง!', 'العملاق يحطم السور!'],
    m_star: ['임무 ★{n}', 'Missions ★{n}', '任务 ★{n}', '任務 ★{n}', 'ミッション ★{n}', 'Nhiệm vụ ★{n}', 'Missions ★{n}', 'Misiones ★{n}', 'Missões ★{n}', 'Misi ★{n}', 'ภารกิจ ★{n}', 'المهام ★{n}'],
    m_mis: ['이기기 · 사당 50% · 새어 듦 80 이하', 'Win · shrine 50% · ≤80 leaks', '胜利 · 祠堂50% · 漏进≤80', '勝利 · 祠堂50% · 漏進≤80', '勝利 · 祠50% · 侵入80以下', 'Thắng · miếu 50% · lọt ≤80', 'Victoire · sanctuaire 50 % · ≤80 fuites', 'Ganar · santuario 50% · ≤80 fugas', 'Vencer · santuário 50% · ≤80 vazamentos', 'Menang · kuil 50% · lolos ≤80', 'ชนะ · ศาล 50% · หลุด ≤80', 'فوز · المزار 50% · تسلل ≤80']
  };
  function lang() { const l = W.JZL || (W.IS_EN ? 'en' : 'ko'); return LI[l] != null ? LI[l] : 1; }
  function T(k, n) { const r = TXT[k]; let s = r ? (r[lang()] || r[1]) : k; if (n != null) s = s.replace('{n}', n); return s; }

  /* 씨앗 난수(오늘의 도전·아레나: 같은 날·같은 주 = 같은 판) */
  function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* 운영 끔: 운영 설정 config.modes.sgm === false 면 모드 판은 옛 전투(옛 전투가 남아 있는 동안) */
  function opOff() { try { const c = JSON.parse(localStorage.getItem('kz_live_cache') || 'null'); const m = c && (c.config || c).modes; return !!(m && m.sgm === false); } catch (e) { return false; } }
  const KM = { dc: 'daily', en: 'endless', dg: 'dungeon', wb: 'boss', gb: 'boss', ar: 'arena' };
  const defs = {};
  function engineOk() { const B = W.SGB, A = W.SGACT; return !!(B && B.sgOn && B.sgOn() && A && (A.modeVer | 0) >= 1); }

  /* 방어 점수(오늘의 도전·아레나): 승리 5,000 + 버틴 밤×2,000 + 사당 남은 %×100 + 시간 보너스(승리 때 0~5,000) − 새어 든 적×40 */
  function defScore(G, res) {
    const st = (G && G.st) || {}, win = !!res.win, waves = res.waves | 0, sv = win ? waves : Math.max(0, (res.wave | 0) - 1);
    const shrP = Math.max(0, Math.min(100, Math.round(100 * Math.max(0, G.shr || 0) / Math.max(1, G.shrMax || 1))));
    const leak = (st.leak | 0), dayT = st.dayT != null ? +st.dayT : null, par = 40 * waves;
    const tb = win ? Math.round(5000 * Math.max(0, Math.min(1, dayT != null ? (par - dayT) / Math.max(1, par) : (par + 60 * waves - (res.time | 0)) / Math.max(1, par + 60 * waves)))) : 0;
    const sc = Math.max(0, (win ? 5000 : 0) + sv * 2000 + shrP * 100 + tb - leak * 40);
    return { sc: Math.min(300000, sc), sv, shrP, leak, tb };
  }

  /* 역병 굴 유물 → 새 전투 곱(불 탑 피해·물 금줄·번개 탑 속도·빛 장수 공격·쇠 성벽·바람 사거리·어둠 기술·자연 장수 체력, h = 사당 최대) */
  const RELM = { fire: 'towerDmg', water: 'ropeHp', thunder: 'towerRate', light: 'heroDmg', metal: 'wallHp', wind: 'towerRange', dark: 'skillDmg', nature: 'heroHp' };
  function relicMul(list) { const m = {}; let h = 0; for (const r of (list || [])) { const k = +r.k || 1; if (r.a && RELM[r.el]) m[RELM[r.el]] = (m[RELM[r.el]] || 1) + r.a * k; h += (+r.h || 0) * k; } m.shrineMax = Math.max(0.5, 1 + h); return m; }

  W.SGMODE = {
    ver: 1, defs, T, hash, rng, defScore, relicMul, RELM,
    live(k) { try { if (opOff() || !engineOk()) return false; const id = KM[k] || k; return !!defs[id]; } catch (e) { return false; } },
    reg(def) { defs[def.id] = def; (W.SGMODEQ = W.SGMODEQ || []).push(def); }
  };
})();
