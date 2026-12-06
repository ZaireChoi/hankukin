/* CV1 새 전투(성벽과 금줄) 자료: 지도·밤 표·적 역할·기술 변환 표·장수 역할·난이도 값. 옛 전투 자료(JZD)는 읽기만 */
(function () {
'use strict';
const SG = window.SGD = {};
/* 난이도 값(봇으로 맞춤): 장별 적 체력 곱·수 곱·우두머리 체력 */
SG.K = { hp: { 1: 1.05, 2: 1.05, 3: 1.1 }, n: { 1: 1, 2: 1.05, 3: 1.1 }, boss: { 1: 1400, 2: 1800, 3: 2300 }, nightHp: 0.26, gold0: 140, sd: 2 };
/* 장수 역할 기본 값(봇으로 맞춤, 12-07): 막기·원거리·지원 */
SG.HB = { block: { hp: 800, dmg: 80, rate: 1, rng: 95, hold: 4 }, range: { hp: 320, dmg: 45, rate: .8, rng: 150, hold: 0 }, support: { hp: 420, dmg: 24, rate: 1.2, rng: 160, hold: 0, heal: 22 } };
/* 자리 효과: 원거리 옆 탑, 막기 장수가 붙잡은 적에 탑 피해, 지원 장수 결계 안, 인연, 지원 둘레 탑 */
SG.SYN = { tw: 1.7, held: 1.6, bar: 2, bond: 1.4, sup: .25 };
/* 적 역할 틀(옛 EN 키 → 새 전투 능력). body 몸 / fly 하늘 / ghost 혼 / siege 공성 / axe 줄 끊기 / boss */
SG.EN = {
  peasant: { hp: 52, sp: 46, sd: 5, g: 1, r: 13 },
  zdog: { hp: 30, sp: 100, sd: 3, g: 1, r: 11 },
  zrat: { hp: 34, sp: 78, sd: 3, g: 1, r: 11 },
  archer: { hp: 58, sp: 42, sd: 6, g: 2, r: 12 },
  zboar: { hp: 120, sp: 66, sd: 8, g: 3, r: 14, siege: 1 },
  zsiege: { hp: 170, sp: 34, sd: 10, g: 5, r: 15, siege: 1 },
  mujang: { hp: 520, sp: 34, sd: 18, g: 12, r: 18, siege: 1, elite: 1 },
  zcrow: { hp: 26, sp: 80, sd: 4, g: 1, r: 10, fly: 1 },
  mob_kkachi_a1: { hp: 26, sp: 80, sd: 4, g: 1, r: 10, fly: 1, spr: 'zcrow' },
  yangban: { hp: 95, sp: 36, sd: 10, g: 3, r: 13, ghost: 1, rd: 12 },
  zsword: { hp: 150, sp: 48, sd: 8, g: 4, r: 13, axe: 1, rd: 45 },
  zbear: { hp: 420, sp: 30, sd: 20, g: 10, r: 20, siege: 1, elite: 1 },
  ztiger: { hp: 300, sp: 60, sd: 16, g: 10, r: 18, elite: 1 }
};
/* 지도 3개(12x15 격자, 위 입구 → 아래 사당). rocks = 바위(말뚝 자리 가능), walls = 시작 성벽 */
SG.MAPS = {
  1: { entr: [[2, 0], [9, 0]], rocks: [[4, 5], [8, 8], [3, 10]], walls: [[4, 3], [5, 3], [6, 3], [7, 3]], pieces: ['I4', 'L'] },
  2: { entr: [[1, 0], [6, 0], [10, 0]], rocks: [[3, 4], [8, 7], [2, 10], [9, 11]], walls: [[4, 3], [5, 3], [6, 3]], pieces: ['I4', 'T'] },
  3: { entr: [[1, 0], [5, 0], [10, 0]], rocks: [[2, 4], [6, 6], [9, 5], [4, 10], [8, 11]], walls: [[5, 4], [6, 4], [7, 4]], pieces: ['I4', 'L'] }
};
/* 밤 표 [입구, 적, 수, 간격]. 'boss' 는 그 장 우두머리(옛 CHAPTERS.boss). 1장: 1~3밤 몸 좀비(성벽 배우기) → 4밤 원귀(금줄 배우기)+우두머리 */
SG.NIGHTS = {
  1: [
    [[0, 'peasant', 12, 1.5], [1, 'peasant', 8, 1.9]],
    [[0, 'peasant', 12, 1.2], [1, 'zdog', 10, .9], [1, 'peasant', 8, 1.4]],
    [[0, 'peasant', 15, 1], [1, 'zdog', 12, .7], [1, 'zboar', 3, 4.5], [0, 'mujang', 1, 1]],
    [[0, 'yangban', 6, 2.8], [1, 'yangban', 5, 3], [0, 'peasant', 16, 1], [1, 'zdog', 12, .7], [1, 'boss', 1, 1]]
  ],
  2: [
    [[0, 'peasant', 12, 1.2], [1, 'zrat', 10, 1], [2, 'peasant', 10, 1.3], [1, 'mob_kkachi_a1', 6, 1.6]],
    [[0, 'yangban', 6, 2.6], [2, 'peasant', 14, 1], [1, 'zdog', 12, .7], [0, 'zboar', 4, 3.5]],
    [[1, 'yangban', 7, 2.4], [2, 'mob_kkachi_a1', 10, 1.1], [0, 'peasant', 16, .9], [1, 'zrat', 12, .8], [2, 'zsiege', 3, 5]],
    [[1, 'boss', 1, 1], [0, 'yangban', 8, 2.2], [2, 'mob_kkachi_a1', 10, 1.2], [1, 'peasant', 16, 1], [0, 'zboar', 5, 2.5], [2, 'zrat', 12, .9]]
  ],
  3: [
    [[0, 'peasant', 14, 1.1], [2, 'zdog', 12, .8], [1, 'yangban', 5, 2.8], [1, 'mob_kkachi_a1', 6, 1.5]],
    [[1, 'zsword', 4, 4], [0, 'yangban', 7, 2.4], [2, 'zrat', 14, .8], [1, 'peasant', 14, 1], [0, 'zsiege', 3, 5]],
    [[2, 'zsword', 4, 4], [1, 'yangban', 8, 2.2], [0, 'mob_kkachi_a1', 10, 1.1], [2, 'peasant', 16, .9], [1, 'zbear', 1, 1], [0, 'zdog', 12, .7]],
    [[1, 'boss', 1, 1], [0, 'yangban', 8, 2.2], [2, 'zsword', 4, 4], [1, 'peasant', 18, 1], [0, 'mob_kkachi_a1', 10, 1.2], [2, 'zboar', 6, 2], [0, 'zsiege', 3, 5]]
  ]
};
/* 금줄이 열리는 밤(그 밤 앞 새벽에 새끼줄·솟대), 첫 새끼줄 */
SG.STAKE_N = { 1: 3, 2: 0, 3: 0 }; SG.ROPE0 = { 1: 520, 2: 380, 3: 420 }; SG.SOT0 = { 1: 2, 2: 1, 3: 1 };
/* 탑(성벽 위 시설). 그림은 옛 탑 그림 그대로 */
SG.TW = {
  arrow: { cost: 45, rng: 150, rate: .55, dmg: 13, air: 1, spr: 'tower_arrow', h: 96 },
  cannon: { cost: 75, rng: 165, rate: 2.0, dmg: 32, splash: 70, air: 0, spr: 'tower_cannon', h: 60 }
};
SG.STK = { jang: { cost: 30, spr: 'tur_general', h: 74 }, sot: { cost: 45, h: 80 } };
/* 장수 역할: 옛 COMP.role 글자 → 자리 */
const RB = ['수문장', '의병장', '근거리', '권법', '포도대장', '나무꾼', '아기 호랑이', '진돗개', '수호', '도술 검객', '암살', '날쌘 공격'];
const RR = ['원거리', '화원', '포수', '번개', '마법', '화약 장인', '까치', '비행', '발명가'];
SG.roleOf = id => { const C = window.JZD && JZD.COMP && JZD.COMP[id]; const r = C && C.role || ''; return RB.indexOf(r) >= 0 ? 'block' : RR.indexOf(r) >= 0 ? 'range' : r ? 'support' : 'block'; };
/* 인연(짝): 옛 PAIRS 의 영웅끼리 + 같은 계열 */
SG.BONDS = [['yisunsin', 'eulji'], ['dokkaebi', 'honggildong'], ['heojun', 'daejanggeum'], ['jeonwoochi', 'gumiho'], ['wonhyo', 'samyeong'], ['gangamchan', 'eulji'], ['bari', 'dongja'], ['posu', 'uibyeong'], ['sumunjang', 'podol'], ['kimchungseon', 'sadaham']];
SG.bonded = (a, b) => SG.BONDS.some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a)) || (() => { const C = window.JZD && JZD.COMP; return !!(C && C[a] && C[b] && C[a].el && C[a].el === C[b].el); })();
/* 기술 변환 표: 공격 기술 42개 → 누르는 기술 틀. arch: zone 불바다 / bolt 벼락 / frost 얼음 / holy 빛기둥 / blade 칼바람 / gust 밀어내기 / chain 사슬 / vine 덩굴 / meteor / beam / homing */
const ARCH_EL = { fire: 'zone', thunder: 'bolt', ice: 'frost', qi: 'holy', metal: 'blade', wind: 'gust', dark: 'chain', nature: 'vine' };
SG.SKA = { ghost: 'homing', meteor: 'meteor', beam: 'beam', vortex: 'zone', thunder: 'bolt', ice: 'frost', talisman: 'holy', k_hwaryun: 'zone', geobuk: 'meteor', byeoljari: 'meteor', eunha: 'beam', hwalsi: 'beam', yongam: 'zone', honbul: 'homing', geurimja: 'homing', k_bukchae: 'bolt', k_noeseong: 'bolt', beonbuk: 'bolt', k_jilpung: 'gust', k_hoeori: 'gust', morae: 'gust', k_jeoseung: 'chain', myeongbu: 'chain', gawi: 'chain', k_deonggul: 'vine', k_kkotbi: 'vine', yakbyeong: 'vine', nabi: 'vine', k_kalchum: 'blade', k_geomgi: 'blade', topni: 'blade', yukdo: 'blade', k_byeoksa: 'holy', k_jeonghwa: 'holy', geoul: 'holy', taecho: 'holy', k_bulbuchae: 'zone', k_bingbuchae: 'frost', k_seoli: 'frost', mulgi: 'frost', k_gwisin: 'homing' };
SG.archOf = id => { if (SG.SKA[id]) return SG.SKA[id]; const s = (window.JZD && JZD.SKILLS || []).find(o => o.id === id); return (s && ARCH_EL[s.el]) || 'bolt'; };
/* 틀별 기본 값: cd 재사용(초), 그 밖 위력 */
SG.ARCH = { zone: { cd: 16, r: 110, dps: 60, t: 4, c: '#E0482F' }, bolt: { cd: 13, r: 160, dmg: 120, n: 5, ghost: 2.2, c: '#F5B731' }, frost: { cd: 14, r: 140, dmg: 55, slow: 4, c: '#7fd8ff' }, holy: { cd: 15, r: 120, dmg: 95, ghost: 2.5, c: '#fff2a8' }, blade: { cd: 11, r: 150, dmg: 42, hits: 3, c: '#c8d0e0' }, gust: { cd: 14, r: 150, dmg: 30, push: 3, c: '#a8f0c8' }, chain: { cd: 15, r: 130, dmg: 40, stun: 3, ghost: 1.5, c: '#b066ff' }, vine: { cd: 15, r: 140, dps: 22, stun: 2.5, t: 4, c: '#6fd06a' }, meteor: { cd: 18, r: 125, dmg: 230, c: '#ff8a3a' }, beam: { cd: 12, w: 40, dmg: 150, c: '#9ef0ff' }, homing: { cd: 12, n: 8, dmg: 48, c: '#c08aff' } };
/* 쓸 수 있는 공격 기술: 1막 기술(act 없음 또는 1) 중 진행 장에서 열린 것 */
SG.ownedSkills = (pch, stars) => { const D = window.JZD; if (!D || !D.SKILLS) return []; return D.SKILLS.filter(s => s.kind === 'atk' && !s.hero && s.id !== 'dance' && (s.act || 1) <= 1 && (!D.skUnlocked || D.skUnlocked(s.id, pch))).map(s => ({ id: s.id, n: s.n, el: s.el, star: Math.max(1, (stars || {})[s.id] | 0 || 1), arch: SG.archOf(s.id) })); };
/* 강화형 기술 → 자동 작은 보너스(별마다) */
SG.PASSIVE = { rapid: ['twRate', .04], power: ['all', .03], crit: ['hero', .03], heal: ['shrReg', .05], repair: ['fix', .06], bless: ['stake', .05], multi: ['splash', .05], pierce: ['arrow', .03], swift: ['move', .04], magnet: ['coin', .03], bond: ['heroHp', .04] };
/* 우두머리 별 체력 그림 높이 */
SG.BOSSH = { mujang: 150, zbear: 160, ztiger: 150 };
})();
