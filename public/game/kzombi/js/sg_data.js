/* CV1·CV2 새 전투(성벽과 금줄) 자료: 지도 1~10장(10칸x15줄)·밤 표·적 역할·우두머리·지역 바닥·영웅별 궁극기·기술 변환 표·장수 역할·난이도 값. 옛 전투 자료(JZD)는 읽기만 */
(function () {
'use strict';
const SG = window.SGD = {};
/* 난이도 값(봇으로 맞춤): 장별 적 체력 곱·수 곱·우두머리 체력 */
SG.K = { hp: { 1: 1.9, 2: 2.45, 3: 2.6, 4: 3.7, 5: 4.5, 6: 2.75, 7: 3.45, 8: 3.55, 9: 3.68, 10: 2.9 }, n: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1, 10: 1 },
  boss: { 1: 1100, 2: 1500, 3: 1900, 4: 2400, 5: 2700, 6: 3000, 7: 3300, 8: 3600, 9: 3900, 10: 4400 }, gold0: 140, sd: 2, nightHp: .25 }; SG.GOLD0 = { 3: 200 };
/* 새 전투로 여는 장(배포 묶음마다 늘림: 1~3 → 7 → 10) */
SG.LIVE = 10;
/* 장수 역할 기본 값 */
SG.HB = { block: { hp: 1200, dmg: 24, rate: 1, rng: 95, hold: 6 }, range: { hp: 320, dmg: 14, rate: .8, rng: 150, hold: 0 }, support: { hp: 420, dmg: 10, rate: 1.2, rng: 160, hold: 0, heal: 26 } };
/* 자리 효과: 원거리 옆 탑, 막기 장수가 붙잡은 적에 탑 피해, 지원 장수 결계 안, 인연, 지원 둘레 탑 */
SG.SYN = { tw: 3, held: 3, bar: 2.4, bond: 1.4, sup: .4 };
/* 적 역할(옛 EN 키 → 새 전투 능력). fly 하늘 / ghost 혼 / siege 성벽 부숨 / ram 돌진(성벽 한 칸 뚫고 지나감) / axe 줄 끊기 / shoot 멀리서 성벽 쏨 / summon 불러냄 */
SG.EN = {
  peasant: { hp: 52, sp: 46, sd: 5, g: 1, r: 13 },
  zdog: { hp: 30, sp: 100, sd: 3, g: 1, r: 11 },
  zrat: { hp: 34, sp: 78, sd: 3, g: 1, r: 11 },
  spear: { hp: 110, sp: 44, sd: 7, g: 2, r: 13 },
  archer: { hp: 70, sp: 40, sd: 6, g: 3, r: 12, shoot: { rng: 170, dmg: 16, cd: 3.5 } },
  zboar: { hp: 120, sp: 66, sd: 8, g: 3, r: 14, siege: 1 },
  boarR: { hp: 140, sp: 70, sd: 8, g: 3, r: 14, ram: 1, spr: 'zboar' },
  zsiege: { hp: 170, sp: 34, sd: 10, g: 5, r: 15, siege: 1 },
  zox: { hp: 420, sp: 30, sd: 14, g: 8, r: 18, siege: 1, ram: 1, elite: 1 },
  mujang: { hp: 520, sp: 34, sd: 12, g: 12, r: 18, siege: 1, elite: 1 },
  mujangS: { hp: 260, sp: 34, sd: 8, g: 8, r: 18, siege: 1, elite: 1, spr: 'mujang', soft: 1 },
  zcrow: { hp: 26, sp: 80, sd: 4, g: 1, r: 10, fly: 1 },
  zbat: { hp: 18, sp: 105, sd: 3, g: 1, r: 9, fly: 1 },
  mob_kkachi_a1: { hp: 26, sp: 80, sd: 4, g: 1, r: 10, fly: 1, spr: 'zcrow' },
  yangban: { hp: 95, sp: 36, sd: 8, g: 3, r: 13, ghost: 1, rd: 12 },
  zmonk: { hp: 280, sp: 30, sd: 10, g: 6, r: 13, summon: ['yangban', 2, 7, 3] },
  zsword: { hp: 150, sp: 48, sd: 8, g: 4, r: 13, axe: 1, rd: 45 },
  rider: { hp: 130, sp: 92, sd: 9, g: 4, r: 16, spr: 'zrider' },
  zbear: { hp: 420, sp: 30, sd: 20, g: 10, r: 20, siege: 1, elite: 1 },
  ztiger: { hp: 300, sp: 60, sd: 16, g: 10, r: 18, elite: 1 }
};
/* 우두머리 능력: sp 걸음, h 그림 높이, smash 성벽 부수기 간격, cut 금줄 끊기 간격, summon [적, 수, 간격], ram 돌진, two 2단계(역신) */
SG.BOSS = {
  mujang: { sp: 26, h: 150 }, zbear: { sp: 24, h: 160 }, ztiger: { sp: 34, h: 150 },
  zgrand: { sp: 24, h: 170, smash: 5 }, zsamurai: { sp: 34, h: 150, ram: 1 }, zox: { sp: 26, h: 140, ram: 1, smash: 5 },
  mudang: { sp: 24, h: 175, summon: ['yangban', 2, 8] }, zqueen2: { sp: 26, h: 150, summon: ['zdog', 4, 7] }, byeomra: { sp: 24, h: 180, summon: ['yangban', 2, 7], cut: 5 },
  yeoksin: { sp: 26, h: 165, cut: 5, two: 1 }
};
/* 장 우두머리(옛 CHAPTERS.boss 대신 쓸 것) */
SG.BOSSOF = { 6: 'zox', 10: 'yeoksin' };
/* 지도(10칸x15줄, 위 입구 → 아래 사당). rocks 바위(말뚝 가능), walls 시작 성벽, broken 무너진 터, water 못 지나는 땅(물·불탄 잔해·얼음), ford 지나가지만 못 짓는 땅(여울·다리) */
SG.MAPS = {
  1: { entr: [[1, 0], [8, 0]], rocks: [[2, 4], [7, 4], [1, 11], [8, 11]], walls: [[0, 7], [1, 7], [2, 7], [3, 7], [6, 7], [7, 7], [8, 7], [9, 7]], pieces: ['I4', 'L'] },
  2: { entr: [[1, 0], [5, 0], [8, 0]], rocks: [[3, 3], [6, 3], [1, 8], [8, 8]], walls: [[0, 5], [1, 5], [2, 5], [7, 5], [8, 5], [9, 5], [0, 10], [1, 10], [2, 10], [3, 10], [6, 10], [7, 10], [8, 10], [9, 10]], pieces: ['I4', 'T'] },
  3: { entr: [[0, 0], [4, 0], [9, 0]], rocks: [[2, 3], [7, 3], [1, 9], [8, 9], [4, 12]], walls: [[3, 5], [4, 5], [5, 5], [6, 5], [0, 10], [1, 10], [2, 10], [3, 10], [6, 10], [7, 10], [8, 10], [9, 10]], pieces: ['I4', 'L'] },
  4: { entr: [[1, 0], [5, 0], [8, 0]], rocks: [[6, 3], [3, 11]], water: [[0, 5], [1, 5], [2, 5], [3, 5], [6, 9], [7, 9], [8, 9], [9, 9]], walls: [[4, 7], [5, 7], [6, 7], [1, 12], [2, 12]], pieces: ['I4', 'T'] },
  5: { entr: [[1, 0], [5, 0], [8, 0]], rocks: [[4, 3], [1, 11], [8, 11]], water: [[0, 7], [1, 7], [3, 7], [4, 7], [5, 7], [6, 7], [8, 7], [9, 7]], ford: [[2, 7], [7, 7]], walls: [[3, 4], [4, 4], [5, 4], [3, 10], [4, 10], [5, 10], [6, 10]], pieces: ['I4', 'L'] },
  6: { entr: [[0, 0], [5, 0], [9, 0]], rocks: [[4, 3], [3, 10], [6, 10]], walls: [[0, 6], [1, 6], [3, 6], [4, 6], [5, 6], [6, 6], [8, 6], [9, 6]], broken: [[2, 6], [7, 6]], pieces: ['I4', 'T'] },
  7: { entr: [[1, 0], [5, 0], [8, 0]], rocks: [[2, 4], [7, 4], [2, 9], [7, 9], [4, 6], [5, 11]], water: [[0, 12], [9, 12]], walls: [[3, 8], [4, 8], [5, 8], [6, 8], [0, 11], [1, 11], [2, 11], [3, 11], [6, 11], [7, 11], [8, 11], [9, 11]], pieces: ['I4', 'L'] },
  8: { entr: [[0, 0], [5, 0], [9, 0]], rocks: [[5, 12], [2, 11]], water: [[3, 4], [4, 4], [6, 9], [7, 9], [1, 7], [8, 6]], walls: [[2, 6], [3, 6], [4, 6], [5, 10], [6, 10], [7, 10]], pieces: ['I4', 'T'] },
  9: { entr: [[0, 0], [3, 0], [6, 0], [9, 0]], rocks: [[2, 4], [7, 4], [1, 11], [8, 11]], water: [[0, 8], [1, 8], [2, 8], [3, 8], [6, 8], [7, 8], [8, 8], [9, 8]], ford: [[4, 8], [5, 8]], walls: [[3, 5], [4, 5], [5, 5], [6, 5]], pieces: ['I4', 'L'] },
  10: { entr: [[1, 0], [5, 0], [8, 0]], rocks: [[4, 6], [5, 6], [0, 11], [9, 11]], walls: [[0, 4], [1, 4], [2, 4], [7, 4], [8, 4], [9, 4], [2, 9], [3, 9], [6, 9], [7, 9]], pieces: ['I4', 'T'] }
};
/* 장마다 새 규칙: fog 안개(밤 탑 사거리 x0.75, 솟대·사당·처용 둘레는 걷힘), snow 눈(처용 걸음·고치기 느림), gates 밤마다 열리는 입구가 바뀜 */
SG.FEAT = { 5: { fog: 1 }, 8: { snow: 1 }, 9: { gates: 1 } };
/* 밤 표 [입구, 적, 수, 간격, 한 번에(기본 1)]. 'boss' = 그 장 우두머리 */
SG.NIGHTS = {
  1: [
    [[0, 'peasant', 8, 1.7], [1, 'peasant', 6, 2]],
    [[0, 'peasant', 12, 1.2], [1, 'zdog', 8, .9], [1, 'peasant', 7, 1.4], [0, 'mujangS', 1, 1]],
    [[0, 'peasant', 18, .9], [1, 'zdog', 14, .7], [1, 'zboar', 3, 4.5], [0, 'mujang', 1, 1]],
    [[0, 'yangban', 7, 2.6], [1, 'yangban', 6, 2.8], [0, 'peasant', 18, .9], [1, 'zdog', 14, .7], [1, 'boss', 1, 1]]
  ],
  2: [
    [[0, 'peasant', 10, 1.3], [1, 'zrat', 8, 1.1], [2, 'peasant', 9, 1.3]],
    [[0, 'yangban', 7, 2.6], [2, 'peasant', 14, 1], [1, 'zdog', 12, .7], [0, 'zboar', 4, 3.5], [1, 'mob_kkachi_a1', 7, 1.6]],
    [[1, 'yangban', 8, 2.4], [2, 'mob_kkachi_a1', 12, 1.1], [0, 'peasant', 18, .9], [1, 'zrat', 14, .8], [2, 'zsiege', 3, 5]],
    [[1, 'boss', 1, 1], [0, 'yangban', 9, 2.2], [2, 'mob_kkachi_a1', 12, 1.2], [1, 'peasant', 18, 1], [0, 'zboar', 6, 2.5], [2, 'zrat', 14, .9]]
  ],
  3: [
    [[0, 'peasant', 16, 1.1], [2, 'zdog', 14, .8], [1, 'mob_kkachi_a1', 7, 1.5]],
    [[1, 'zsword', 4, 4], [0, 'yangban', 10, 2.2], [2, 'zrat', 16, .8], [1, 'peasant', 16, 1], [0, 'zsiege', 3, 5]],
    [[2, 'zsword', 4, 4], [1, 'yangban', 9, 2.2], [0, 'mob_kkachi_a1', 12, 1.1], [2, 'peasant', 18, .9], [1, 'zbear', 1, 1], [0, 'zdog', 14, .7]],
    [[1, 'boss', 1, 1], [0, 'yangban', 9, 2.2], [2, 'zsword', 4, 4], [1, 'peasant', 20, 1], [0, 'mob_kkachi_a1', 12, 1.2], [2, 'zboar', 6, 2], [0, 'zsiege', 3, 5]]
  ],
  4: [
    [[0, 'peasant', 18, 1], [1, 'spear', 6, 2.6], [2, 'zdog', 14, .8]],
    [[1, 'boarR', 4, 4], [0, 'peasant', 16, 1], [2, 'yangban', 6, 2.6], [1, 'mob_kkachi_a1', 8, 1.4]],
    [[2, 'spear', 10, 1.6], [0, 'boarR', 6, 3], [1, 'zrat', 16, .8], [2, 'yangban', 8, 2.2]],
    [[1, 'zox', 2, 8], [0, 'boarR', 6, 2.6], [2, 'peasant', 20, .9], [1, 'mob_kkachi_a1', 10, 1.2], [0, 'zsword', 3, 4]],
    [[1, 'boss', 1, 1], [2, 'boarR', 6, 2.6], [0, 'spear', 12, 1.4], [1, 'yangban', 9, 2.2], [2, 'peasant', 20, .9]]
  ],
  5: [
    [[0, 'peasant', 16, 1.1], [1, 'zbat', 12, .9], [2, 'zrat', 12, 1]],
    [[1, 'yangban', 8, 2.4], [0, 'zbat', 16, .8], [2, 'spear', 8, 1.8]],
    [[2, 'zcrow', 12, 1], [1, 'zbat', 16, .8], [0, 'boarR', 4, 3.5], [1, 'peasant', 18, .9]],
    [[0, 'yangban', 10, 2], [2, 'zbat', 20, .7], [1, 'zsword', 4, 4], [0, 'spear', 10, 1.5]],
    [[1, 'boss', 1, 1], [0, 'zbat', 20, .7], [2, 'yangban', 10, 2], [1, 'peasant', 20, .9], [0, 'spear', 8, 1.6]]
  ],
  6: [
    [[0, 'peasant', 18, 1], [1, 'archer', 6, 2.6], [2, 'zdog', 12, .8]],
    [[1, 'archer', 8, 2.2], [0, 'spear', 10, 1.5], [2, 'yangban', 6, 2.6], [1, 'mob_kkachi_a1', 8, 1.4]],
    [[2, 'archer', 10, 2], [0, 'zsiege', 3, 5], [1, 'boarR', 4, 3.5], [2, 'zrat', 16, .8]],
    [[0, 'archer', 12, 1.8], [1, 'zox', 2, 8], [2, 'yangban', 10, 2], [1, 'zbat', 14, .8], [0, 'zsword', 4, 4]],
    [[1, 'boss', 1, 1], [2, 'archer', 12, 1.8], [0, 'spear', 12, 1.4], [1, 'yangban', 10, 2], [2, 'peasant', 20, .9]]
  ],
  7: [
    [[0, 'peasant', 18, 1], [2, 'yangban', 5, 2.6], [1, 'zmonk', 1, 1], [2, 'spear', 6, 2]],
    [[1, 'zmonk', 2, 9], [0, 'yangban', 6, 2.4], [2, 'spear', 12, 1.4], [1, 'zbat', 10, .9], [0, 'peasant', 12, 1]],
    [[0, 'zmonk', 3, 8], [2, 'zsword', 4, 4], [1, 'archer', 8, 2.2], [0, 'zrat', 16, .8], [2, 'spear', 10, 1.4]],
    [[2, 'zmonk', 3, 8], [1, 'yangban', 8, 2], [0, 'zsiege', 3, 5], [2, 'mob_kkachi_a1', 10, 1.1], [1, 'spear', 14, 1.3], [0, 'zboar', 4, 3]],
    [[1, 'boss', 1, 1], [0, 'zmonk', 3, 9], [2, 'yangban', 8, 2], [1, 'zsword', 4, 4], [0, 'peasant', 20, .9], [2, 'spear', 12, 1.4]]
  ],
  8: [
    [[0, 'peasant', 18, 1], [1, 'zsword', 2, 6, 2], [2, 'zdog', 14, .8]],
    [[1, 'zsword', 4, 6, 2], [0, 'yangban', 10, 2.2], [2, 'spear', 12, 1.4]],
    [[2, 'zsword', 4, 6, 2], [0, 'boarR', 6, 3], [1, 'zbat', 16, .8], [1, 'archer', 8, 2.2]],
    [[0, 'zsword', 6, 6, 2], [1, 'yangban', 12, 1.9], [2, 'zox', 2, 8], [1, 'mob_kkachi_a1', 12, 1.1], [2, 'zmonk', 2, 9]],
    [[1, 'boss', 1, 1], [2, 'zsword', 6, 6, 2], [0, 'yangban', 12, 1.9], [1, 'spear', 14, 1.3], [0, 'archer', 8, 2.2]]
  ],
  9: [
    [[0, 'peasant', 20, .9], [1, 'zdog', 14, .8]],
    [[2, 'yangban', 10, 2.2], [3, 'spear', 12, 1.4], [2, 'zbat', 12, .9]],
    [[0, 'archer', 8, 2.2], [3, 'boarR', 6, 3], [0, 'zrat', 18, .8], [3, 'zsword', 4, 6, 2]],
    [[1, 'zmonk', 3, 8], [2, 'yangban', 12, 1.9], [1, 'zox', 2, 8], [2, 'mob_kkachi_a1', 12, 1.1]],
    [[1, 'boss', 1, 1], [0, 'peasant', 22, .9], [2, 'yangban', 12, 1.9], [3, 'spear', 12, 1.4], [0, 'zsword', 4, 6, 2]]
  ],
  10: [
    [[0, 'spear', 14, 1.3], [2, 'zdog', 14, .8], [1, 'yangban', 8, 2.4]],
    [[1, 'archer', 8, 2.2], [0, 'boarR', 6, 3], [2, 'zbat', 16, .8], [1, 'zsword', 4, 6, 2]],
    [[2, 'zmonk', 3, 8], [0, 'yangban', 12, 1.9], [1, 'zox', 2, 8], [2, 'spear', 14, 1.3]],
    [[0, 'archer', 10, 2], [2, 'zsword', 6, 6, 2], [1, 'mob_kkachi_a1', 14, 1], [0, 'zsiege', 3, 5], [2, 'rider', 8, 1.6]],
    [[1, 'boss', 1, 1], [0, 'yangban', 14, 1.7], [2, 'spear', 16, 1.2], [1, 'zsword', 4, 6, 2], [0, 'zmonk', 2, 10], [2, 'archer', 8, 2.2]]
  ]
};
/* 금줄이 열리는 밤(그 밤 앞 새벽에 새끼줄·솟대), 첫 새끼줄·솟대 */
SG.STAKE_N = { 1: 3 }; SG.ROPE0 = { 1: 520, 2: 380, 3: 420 }; SG.SOT0 = { 1: 2 };
SG.stakeN = ch => SG.STAKE_N[ch] || 0; SG.rope0 = ch => SG.ROPE0[ch] || 460; SG.sot0 = ch => SG.SOT0[ch] || 1;
/* 탑(성벽 위 칸에만). 옛 탑 10종 그림 그대로, 장 진행에 따라 하나씩 열림(ch). lv3 = TD1 3레벨 그림. kind: shot 화살(병사가 쏨) / shell 포탄 / chain 번개 옮겨붙기 / rocket 부채꼴 신기전 / flame 불길(둘레) / beam 꿰뚫는 광선 / aura 늦추기 / barracks 병사 / heal 고치기 / mine 엽전 / drum 둘레 탑 빠르게 */
SG.TW = {
  arrow: { ch: 1, kind: 'shot', cost: 45, rng: 150, rate: .55, dmg: 18, air: 1, spr: 'tower_arrow', h: 128, lv3: 'td1_arrow3', crew: ['s_archer', 's_archer', 's_gun'] },
  cannon: { ch: 1, kind: 'shell', cost: 75, rng: 170, rate: 2.0, dmg: 46, splash: 70, air: 0, spr: 'tower_cannon', h: 92, lv3: 'td1_cannon3', barrel: 'tower_cannon_barrel' },
  talisman: { ch: 2, kind: 'chain', cost: 70, rng: 150, rate: 1.4, dmg: 30, jumps: 4, ghost: 1.8, air: 1, spr: 'tower_talisman', h: 124, lv3: 'td1_talisman3' },
  hwacha: { ch: 3, kind: 'rocket', cost: 90, rng: 175, rate: 2.6, dmg: 20, n: 7, cone: .5, air: 1, spr: 'tower_hwacha', h: 92, lv3: 'td1_hwacha3', barrel: 'tower_hwacha_rack' },
  fire: { ch: 4, kind: 'flame', cost: 70, rng: 100, rate: .1, dps: 44, air: 0, spr: 'tower_fire', h: 120 },
  general: { ch: 5, kind: 'beam', cost: 60, rng: 200, rate: .9, dmg: 24, ghost: 2, air: 1, spr: 'tur_general', h: 112 },
  lady: { ch: 6, kind: 'aura', cost: 55, rng: 125, rate: .5, dps: 11, slow: .5, air: 1, spr: 'tur_lady', h: 112 },
  barracks: { ch: 7, kind: 'barracks', cost: 90, rng: 130, rate: 9, max: 2, shp: 200, sdmg: 30, air: 0, spr: 'barracks', h: 118, crew: ['s_spear', 's_spear', 's_gun'] },
  well: { ch: 8, kind: 'heal', cost: 60, rng: 150, rate: 1, heal: 7, air: 0, spr: 'well', h: 100 },
  mine: { ch: 9, kind: 'mine', cost: 50, rng: 0, rate: 99, inc: 35, air: 0, spr: 'mine', h: 86 },
  drum: { ch: 10, kind: 'drum', cost: 70, rng: 135, rate: 99, buff: .22, air: 0, spr: 'td1_drum', pic: 'sprites/td1_drum.webp', h: 100 }
};
SG.TWO = ['arrow', 'cannon', 'talisman', 'hwacha', 'fire', 'general', 'lady', 'barracks', 'well', 'mine', 'drum'];
/* 장수 칸 수(장 진행에 따라 늘어남). 가진 영웅이 모자라면 체험 영웅으로 채움 */
SG.HN = { 1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 3, 7: 4, 8: 4, 9: 4, 10: 5 };
SG.TRIAL = ['honggildong', 'sumunjang', 'hwawon', 'uibyeong', 'heojun', 'posu'];
SG.STK = { jang: { cost: 30, pic: 'sprites/props/jangseung.png', h: 84 }, sot: { cost: 45, h: 92 } };
/* 지역 바닥(UI5 타일 재사용)·소품. ts 타일 크기(논리 px), dirt 흙길 색, dk 흙길 테두리 색, deco 판 안 작은 소품, top/bot 위·아래 소품(sprites/props), rock 바위 그림, wat 못 지나는 땅 모양 */
SG.THEME = {
  village: { ts: 256, dirt: '196,160,112', dk: '92,64,38', deco: ['tuft', 'tuft', 'flower', 'stone'], top: ['pine', 'pine', 'fence', 'haystack'], bot: ['house_a', 'house_b', 'jars', 'sheaf'], rock: 'rock_b', lo: '74,140,64', hi: '120,186,88' },
  market: { ts: 280, dirt: '200,168,120', dk: '96,70,44', deco: ['stone', 'stone', 'straw', 'tuft'], top: ['stall', 'cart', 'crate', 'pine'], bot: ['stall', 'house_a', 'jars', 'crate'], rock: 'crate', lo: '96,140,70', hi: '140,180,96' },
  snow: { ts: 280, dirt: '214,220,230', dk: '92,100,122', deco: ['stone', 'snowmound', 'stone'], top: ['snowpine', 'snowpine', 'icerock'], bot: ['house_a', 'snowpine', 'firewood'], rock: 'icerock', lo: '200,210,222', hi: '240,244,250' },
  burning: { ts: 256, dirt: '110,92,80', dk: '34,22,16', deco: ['ash', 'stone', 'ash'], top: ['ruin', 'deadtree', 'brokenwall'], bot: ['ruin', 'brokenwall', 'crate'], rock: 'rock_a', wat: 'ember', lo: '70,60,52', hi: '110,90,70' },
  ferry: { ts: 256, dirt: '190,166,120', dk: '80,64,40', deco: ['tuft', 'tuft', 'stone', 'flower'], top: ['willow', 'reeds', 'pine'], bot: ['boat', 'dock', 'reeds', 'house_b'], rock: 'rock_a', wat: 'water', lo: '70,140,90', hi: '110,180,120' },
  fortress: { ts: 256, dirt: '176,150,110', dk: '80,60,40', deco: ['stone', 'stone', 'drytuft'], top: ['brokenwall', 'banner', 'pine'], bot: ['rack', 'banner', 'firewood', 'crate'], rock: 'rock_a', lo: '150,130,70', hi: '190,170,96' },
  seowon: { ts: 256, dirt: '186,170,140', dk: '76,62,52', deco: ['leaf', 'stone', 'tuft', 'flower'], top: ['tilewall', 'pine', 'lanterns'], bot: ['house_b', 'jangseung', 'lanterns'], rock: 'rock_b', wat: 'water', lo: '80,130,80', hi: '120,170,110' },
  frozen: { ts: 216, dirt: '220,228,238', dk: '92,110,140', deco: ['shard', 'stone'], top: ['snowpine', 'palacewall', 'icerock'], bot: ['palacewall', 'snowpine', 'lantern'], rock: 'icerock', wat: 'ice', lo: '200,214,230', hi: '236,244,252' },
  hwangcheon: { ts: 280, dirt: '120,96,110', dk: '44,26,44', deco: ['bone', 'petal', 'stone'], top: ['deadtree', 'jangseung', 'lanterns'], bot: ['lanterns', 'deadtree', 'jangseung'], rock: 'rock_a', wat: 'soul', lo: '90,60,90', hi: '130,90,120' },
  palace: { ts: 256, dirt: '200,184,150', dk: '90,70,50', deco: ['tuft', 'stone'], top: ['palacewall', 'pillar', 'banner'], bot: ['palacewall', 'lanterns', 'pillar'], rock: 'pillar', lo: '96,140,80', hi: '140,180,110' }
};
SG.themeOf = ch => { const C = window.JZD && JZD.CHAPTERS && JZD.CHAPTERS[ch - 1]; const t = C && C.theme; return SG.THEME[t] ? t : 'village'; };
/* 장수 역할: 옛 COMP.role 글자 → 자리 */
const RB = ['수문장', '의병장', '근거리', '권법', '포도대장', '나무꾼', '아기 호랑이', '진돗개', '수호', '도술 검객', '암살', '날쌘 공격'];
const RR = ['원거리', '화원', '포수', '번개', '마법', '화약 장인', '까치', '비행', '발명가'];
SG.roleOf = id => { const C = window.JZD && JZD.COMP && JZD.COMP[id]; const r = C && C.role || ''; return RB.indexOf(r) >= 0 ? 'block' : RR.indexOf(r) >= 0 ? 'range' : r ? 'support' : 'block'; };
/* 인연(짝): 옛 PAIRS 의 영웅끼리 + 같은 계열 */
SG.BONDS = [['yisunsin', 'eulji'], ['dokkaebi', 'honggildong'], ['heojun', 'daejanggeum'], ['jeonwoochi', 'gumiho'], ['wonhyo', 'samyeong'], ['gangamchan', 'eulji'], ['bari', 'dongja'], ['posu', 'uibyeong'], ['sumunjang', 'podol'], ['kimchungseon', 'sadaham']];
SG.bonded = (a, b) => SG.BONDS.some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a)) || (() => { const C = window.JZD && JZD.COMP; return !!(C && C[a] && C[b] && C[a].el && C[a].el === C[b].el); })();
/* 영웅별 궁극기(이름·색·설명은 옛 COMP.ult/ultD/col 그대로). 틀: wall 철벽 / army 병사 부르기 / lift 띄우기 / buff 탑 강화 / fear 겁주기 / coin 엽전 비 / snipe 큰 한 발 / whirl 회오리 / bind 묶기 / ring 고리 / cure 치유 / barrage 포탄 비 / wave 물결 / storm 벼락 / charm 홀림 / soul 혼령 / quake 지진 / fire 불바다 / dash 돌진 / blink 순간이동 베기 */
SG.ULT = { sumunjang: 'wall', hwawon: 'army', uibyeong: 'army', haenyeo: 'lift', daejang: 'buff', aegiho: 'fear', jindo: 'fear', kkachi: 'coin', posu: 'snipe', dosa: 'whirl', gwangdae: 'barrage', podol: 'bind', bobusang: 'coin', dongja: 'ring', namukkun: 'whirl', heojun: 'cure', yisunsin: 'barrage', eulji: 'wave', wonhyo: 'ring', gangamchan: 'storm', honggildong: 'army', gumiho: 'charm', bari: 'soul', jeonwoochi: 'army', samyeong: 'army', daejanggeum: 'cure', sadaham: 'dash', kimchungseon: 'blink', imugi: 'barrage', dokkaebi: 'quake', haetae: 'fire', jangyeongsil: 'buff', samjoko: 'storm' };
SG.ULTK = .4; /* 궁극기 위력 곱(탑이 주인공이 되게) */
SG.ultOf = id => SG.ULT[id] || ({ block: 'quake', range: 'barrage', support: 'cure' })[SG.roleOf(id)];
/* 기술 변환 표: 공격 기술 42개 → 누르는 기술 틀 */
const ARCH_EL = { fire: 'zone', thunder: 'bolt', ice: 'frost', qi: 'holy', metal: 'blade', wind: 'gust', dark: 'chain', nature: 'vine' };
SG.SKA = { ghost: 'homing', meteor: 'meteor', beam: 'beam', vortex: 'zone', thunder: 'bolt', ice: 'frost', talisman: 'holy', k_hwaryun: 'zone', geobuk: 'meteor', byeoljari: 'meteor', eunha: 'beam', hwalsi: 'beam', yongam: 'zone', honbul: 'homing', geurimja: 'homing', k_bukchae: 'bolt', k_noeseong: 'bolt', beonbuk: 'bolt', k_jilpung: 'gust', k_hoeori: 'gust', morae: 'gust', k_jeoseung: 'chain', myeongbu: 'chain', gawi: 'chain', k_deonggul: 'vine', k_kkotbi: 'vine', yakbyeong: 'vine', nabi: 'vine', k_kalchum: 'blade', k_geomgi: 'blade', topni: 'blade', yukdo: 'blade', k_byeoksa: 'holy', k_jeonghwa: 'holy', geoul: 'holy', taecho: 'holy', k_bulbuchae: 'zone', k_bingbuchae: 'frost', k_seoli: 'frost', mulgi: 'frost', k_gwisin: 'homing' };
SG.archOf = id => { if (SG.SKA[id]) return SG.SKA[id]; const s = (window.JZD && JZD.SKILLS || []).find(o => o.id === id); return (s && ARCH_EL[s.el]) || 'bolt'; };
/* 틀별 기본 값: cd 재사용(초), 그 밖 위력. 진화(별 3 이상 새벽 카드)는 틀마다 다른 변화(castSkill) */
SG.ARCH = { zone: { cd: 10, r: 110, dps: 22, t: 4, c: '#E0482F' }, bolt: { cd: 8, r: 160, dmg: 43, n: 5, ghost: 2.2, c: '#F5B731' }, frost: { cd: 9, r: 140, dmg: 20, slow: 4, c: '#7fd8ff' }, holy: { cd: 10, r: 120, dmg: 34, ghost: 2.5, c: '#fff2a8' }, blade: { cd: 7, r: 150, dmg: 15, hits: 3, c: '#c8d0e0' }, gust: { cd: 9, r: 150, dmg: 11, push: 3, c: '#a8f0c8' }, chain: { cd: 10, r: 130, dmg: 14, stun: 3, ghost: 1.5, c: '#b066ff' }, vine: { cd: 10, r: 140, dps: 8, stun: 2.5, t: 4, c: '#6fd06a' }, meteor: { cd: 12, r: 125, dmg: 83, c: '#ff8a3a' }, beam: { cd: 8, w: 40, dmg: 54, c: '#9ef0ff' }, homing: { cd: 8, n: 8, dmg: 18, c: '#c08aff' } };
/* 쓸 수 있는 공격 기술: 1막 기술 중 진행 장에서 열린 것 */
SG.ownedSkills = (pch, stars) => { const D = window.JZD; if (!D || !D.SKILLS) return []; return D.SKILLS.filter(s => s.kind === 'atk' && !s.hero && s.id !== 'dance' && (s.act || 1) <= 1 && (!D.skUnlocked || D.skUnlocked(s.id, pch))).map(s => ({ id: s.id, n: s.n, el: s.el, star: Math.max(1, (stars || {})[s.id] | 0 || 1), arch: SG.archOf(s.id) })); };
/* 강화형 기술 → 자동 작은 보너스(별마다) */
SG.PASSIVE = { rapid: ['twRate', .04], power: ['all', .03], crit: ['hero', .03], heal: ['shrReg', .05], repair: ['fix', .06], bless: ['stake', .05], multi: ['splash', .05], pierce: ['arrow', .03], swift: ['move', .04], magnet: ['coin', .03], bond: ['heroHp', .04] };
})();
/* CV3 1막 11~30장 자료(표지 CV3). 지도는 글자판(10칸x15줄)으로 적고 읽어서 바꿈.
   글자: . 빈 땅 / # 성벽 / o 바위 / ~ 못 지나는 땅 / = 여울·다리(지나가지만 못 지음) / x 무너진 터 / G 닫힌 성문 / g 열린 성문 / b 대나무 / i 빙판 / s 늪 / p 독 칸 /
   L 배 닿는 곳 / h 집 / B 봉화대 / l 등불 / P 두더지 굴 / E 입구(0줄) / H 작은 사당(22장) / 1~5 그 새벽에 물이 차오르는 칸 */
(function () {
'use strict';
const SG = window.SGD; if (!SG) return;
function mp(rows, pieces, o) { const M = { entr: [], rocks: [], walls: [], water: [], ford: [], broken: [], gate: [], gopen: [], bamboo: [], ice: [], swamp: [], poison: [], land: [], posts: [], pit: [], exit2: [], tide: {}, pieces: pieces || ['I4', 'T'] };
  rows.forEach((s, r) => { for (let c = 0; c < 10; c++) { const ch = s[c] || '.', P = [c, r];
    if (ch === 'E') M.entr.push(P); else if (ch === '#') M.walls.push(P); else if (ch === 'o') M.rocks.push(P); else if (ch === '~') M.water.push(P); else if (ch === '=') M.ford.push(P); else if (ch === 'x') M.broken.push(P);
    else if (ch === 'G') M.gate.push(P); else if (ch === 'g') M.gopen.push(P); else if (ch === 'b') M.bamboo.push(P); else if (ch === 'i') M.ice.push(P); else if (ch === 's') M.swamp.push(P); else if (ch === 'p') M.poison.push(P); else if (ch === 'L') M.land.push(P);
    else if (ch === 'h') M.posts.push([c, r, 'house']); else if (ch === 'B') M.posts.push([c, r, 'beacon']); else if (ch === 'l') M.posts.push([c, r, 'lamp']); else if (ch === 'P') M.pit.push(P); else if (ch === 'H') M.exit2.push(P);
    else if (ch >= '1' && ch <= '5') (M.tide[+ch] = M.tide[+ch] || []).push(P); else if (ch !== '.' && SG.GLYPH && SG.GLYPH[ch]) SG.GLYPH[ch](M, c, r); } });
  M.rows = rows; return Object.assign(M, o || {}); }
SG.mp = mp;
const MP = {
  11: mp(['.E...E..E.', '..........', '.o......o.', '..........', '..........', '##G##G##..', '..........', '....o.....', '..........', '.....##G##', '..........', '..........', '.o......o.', '..........', '..........'], ['I4', 'L']),
  12: mp(['..E....E..', '..........', '...o..o...', '..........', '##......##', '..........', '~~~=~~~~=~', 'L........L', '..........', '...o..o...', '..........', '.##....##.', '..........', '.o......o.', '..........'], ['I4', 'T']),
  13: mp(['E...E....E', '..........', '.~~....~~.', '..........', '...o..o...', '..........', '~~..~~..~~', '....P.....', '..P....P..', '..........', '.o......o.', '..........', '..........', '..........', '..........'], ['I4', 'L']),
  14: mp(['.E..E..E..', '..........', 'bb..bb..bb', 'bb..bb..bb', '..........', '..o....o..', '.bbb..bbb.', '.bbb..bbb.', '..........', '~~......~~', '..........', '..bb..bb..', '..........', '.o......o.', '..........'], ['I4', 'T']),
  15: mp(['...E..E...', '..........', '.~......~.', '.~.iiii.~.', '...iiii...', '..........', '~~~....~~~', '..........', '.iii..iii.', '.iii..iii.', '..........', '...o..o...', '..........', '..........', '..........'], ['I4', 'L']),
  16: mp(['E....E...E', '..........', '..#x#.#x#.', '..........', '....o.....', '..........', '#x#....#x#', '..........', '...o..o...', '..........', '..##..##..', '..........', '.o......o.', '..........', '..........'], ['I4', 'T']),
  17: mp(['..E..E..E.', '..........', '.o......o.', '..........', '...~..~...', '..........', '.##....##.', '..........', '....~~....', '..........', '.~......~.', '..........', '...#..#...', '..........', '..........'], ['I4', 'L']),
  18: mp(['.E...E...E', '..........', '.o.o..o.o.', '..........', '..........', '~~~~..~~~~', '..........', '.o......o.', '..........', '...o..o...', '..........', '.==....==.', '..........', '..........', '..........'], ['I4', 'T']),
  19: mp(['.E..E..E..', '..........', '..o....o..', '..........', '..h....h..', '..........', '.##....##.', '..........', '.....h....', '..........', '..##..##..', '..........', '.o......o.', '..........', '..........'], ['I4', 'L']),
  20: mp(['.E..E..E..', '..........', '.o......o.', '##G###G#..', '..........', '..........', '..o....o..', '..........', '..#G####G#', '..........', '..........', '.##....##.', '..........', '..........', '..........'], ['I4', 'T']),
  21: mp(['..E....E..', '..........', '.o......o.', '..........', '..........', '~~1....1~~', 'L........L', '..........', '1........1', '...o..o...', '..2....2..', '..........', '~2......2~', '..........', '..........'], ['I4', 'L']),
  22: mp(['.E...E..E.', '..........', '..o....o..', '..........', '.ss....ss.', '.ss....ss.', '..........', '...#..#...', '..........', 'H.........', '..........', '..ss..ss..', '..........', '.o......o.', '..........'], ['I4', 'T']),
  23: mp(['E...E...E.', '..........', '..~....~..', '..........', '.o..~~..o.', '..........', '..........', '###....###', '..........', '....o.....', '..........', '.~......~.', '..........', '..........', '..........'], ['I4', 'L']),
  24: mp(['E.E.EE.E.E', '..........', '...o..o...', '..........', '.~~....~~.', '..........', '..........', '..##..##..', '..........', 'o........o', '..........', '..~~..~~..', '..........', '..........', '..........'], ['I4', 'T']),
  25: mp(['..E..E..E.', '..........', '.o......o.', '..........', '###.##.###', '..........', '..........', '.#..##..#.', '..........', '..........', '###....###', '..........', '..........', '..........', '..........'], ['I4', 'L']),
  26: mp(['.E....E...', '..........', '..ii..ii..', '..ii..ii..', 'o........o', '..........', '...~~~~...', '..........', '.ii....ii.', '.ii....ii.', '..........', '.o..o..o..', '..........', '..........', '..........'], ['I4', 'T']),
  27: mp(['.E..E..E..', '..........', '.pp....pp.', '.pp....pp.', '..........', '..o....o..', '..........', '...pppp...', '...pppp...', '..........', '.#......#.', '..........', '..pp..pp..', '..........', '..........'], ['I4', 'L']),
  28: mp(['..E....E..', '..........', 'o=o====o=o', '==========', '~~==oo==~~', '~~======~~', 'o==o==o==o', '==========', '~~==~~==~~', '==========', 'o========o', '..........', '..........', '..........', '..........'], ['I4', 'T']),
  29: mp(['.E...E..E.', '..........', '..l....l..', '..........', '.o......o.', '..........', '...#..#...', '..........', '..l....l..', '..........', '.##....##.', '..........', '.o......o.', '..........', '..........'], ['I4', 'L']),
  30: mp(['.E..EE..E.', '..........', '..o....o..', '..........', '#G##..##G#', '..........', '.B......B.', '..........', '...#..#...', '..........', '....B.....', '..........', '.##....##.', '..........', '..........'], ['I4', 'T'])
};
Object.assign(SG.MAPS, MP);
/* 장마다 새 규칙(지도 칸으로 생기는 규칙 밖의 것) */
Object.assign(SG.FEAT, { 11: { gate: 1 }, 12: { land: 1 }, 13: { dig: 1 }, 14: { bamboo: 1 }, 15: { ice: 1 }, 16: { hunt: 1 }, 17: { spread: 2 }, 18: { rise: 1 }, 19: { house: 1 }, 20: { gate: 1 }, 21: { tide: 1, land: 1 }, 22: { swamp: 1, shr2: 1 }, 23: { spread: 1, shade: 1 }, 24: { gates: 1 }, 25: { climb: 1 }, 26: { storm: 1, snow: 1 }, 27: { poison: 1, rise: 1, bossT: 100 }, 28: { bridge: 1 }, 29: { lamp: 1 }, 30: { beacon: 1, rise: 1, gate: 1 } });
SG.GATE_CH = [22, 30];
/* 새 적(옛 그림 다시 씀, tint = 그림에 덧칠할 색). arm 탑 피해 곱, hunt 탑 사냥, bomb 자폭(성벽 지름길), jump 성벽 한 칸 뛰어넘기, dig 땅속, climb 성벽 오르기(금줄에 막힘), shade 빛 안에서만 보임, heal 둘레 치유, plague 둘레 탑 느리게, aura 둘레 적 보호, nest 죽으면 쥐 */
Object.assign(SG.EN, {
  zsamurai: { hp: 150, sp: 70, sd: 7, g: 4, r: 14 },
  znest: { hp: 220, sp: 38, sd: 8, g: 5, r: 15, nest: ['zrat', 3] },
  munsin: { hp: 60, sp: 44, sd: 6, g: 3, r: 13, shoot: { rng: 150, dmg: 12, cd: 3 } },
  zshield: { hp: 170, sp: 44, sd: 8, g: 3, r: 15, arm: .55 },
  zwaegun: { hp: 60, sp: 46, sd: 7, g: 3, r: 12, shoot: { rng: 210, dmg: 22, cd: 4.5 } },
  harcher: { hp: 70, sp: 104, sd: 6, g: 3, r: 14, spr: 'zrider', tint: '255,220,150', sc: .8, shoot: { rng: 160, dmg: 10, cd: 2.5 } },
  zplague: { hp: 140, sp: 40, sd: 9, g: 4, r: 14, plague: 140 },
  zbomb: { hp: 70, sp: 86, sd: 8, g: 2, r: 13, bomb: 1 },
  mole: { hp: 80, sp: 50, sd: 4, g: 3, r: 12, dig: 1, spr: 'zrat', tint: '150,100,60', sc: 1.2, n: 'en_mole' },
  iron_spear: { hp: 380, sp: 42, sd: 10, g: 5, r: 15, spr: 'spear', tint: '150,180,230', sc: 1.15, arm: .6, hunt: 1 },
  red_sword: { hp: 300, sp: 88, sd: 10, g: 5, r: 15, spr: 'zsword', tint: '255,40,40', sc: 1.15, axe: 1, rd: 55 },
  black_archer: { hp: 200, sp: 46, sd: 9, g: 5, r: 14, spr: 'archer', tint: '255,120,20', sc: 1.15, shoot: { rng: 220, dmg: 26, cd: 3.2 } },
  blood_dog: { hp: 110, sp: 130, sd: 4, g: 2, r: 12, spr: 'zdog', tint: '255,30,60', sc: 1.15, jump: 1 },
  skull_monk: { hp: 300, sp: 40, sd: 9, g: 6, r: 15, spr: 'zmonk', tint: '210,220,255', heal: 1 },
  plague_rider: { hp: 520, sp: 100, sd: 14, g: 7, r: 18, spr: 'zrider', tint: '120,255,60', sc: .9, elite: 1, ram: 1 },
  ghost_yangban: { hp: 300, sp: 44, sd: 12, g: 6, r: 15, spr: 'yangban', tint: '80,230,255', ghost: 1, rd: 20, aura: 1 },
  shadow_samurai: { hp: 460, sp: 72, sd: 9, g: 8, r: 16, spr: 'zsamurai', tint: '170,80,255', shade: 1, elite: 1 },
  war_ox: { hp: 1000, sp: 30, sd: 18, g: 12, r: 22, spr: 'zox', tint: '200,200,210', sc: 1.15, siege: 1, ram: 1, elite: 1, arm: .6 },
  giant_bear: { hp: 1300, sp: 34, sd: 22, g: 14, r: 24, spr: 'zbear', tint: '255,200,60', sc: 1.25, siege: 1, elite: 1 },
  climber: { hp: 140, sp: 40, sd: 9, g: 3, r: 13, spr: 'spear', tint: '235,235,235', climb: 1, rd: 16, n: 'en_climber' }
});
/* 우두머리: blink 순간이동(초), howl 장수 기절(초), hop 성벽 넘어 뛰기(초), eat 성벽 먹으며 회복, three 3단계(역병 구름) */
Object.assign(SG.BOSS, { bdokryong: { sp: 28, h: 165, smash: 5, cut: 6 }, bulgasari: { sp: 22, h: 185, smash: 3, eat: 1 }, jangsanbeom: { sp: 34, h: 160, howl: 9 }, bheukryong: { sp: 32, h: 170, ram: 1, smash: 5 }, bdukkeobi: { sp: 22, h: 160, hop: 8, smash: 6 }, king: { sp: 20, h: 160, summon: ['zplague', 2, 9] }, byeomra: { sp: 24, h: 180, summon: ['yangban', 2, 7], cut: 5 } });
Object.assign(SG.BOSSOF, { 11: 'zgrand', 12: 'bdokryong', 13: 'mudang', 14: 'zbear', 15: 'yeoksin', 16: 'bulgasari', 17: 'ztiger', 18: 'byeomra', 19: 'jangsanbeom', 20: 'yeoksin', 21: 'bheukryong', 22: 'bulgasari', 23: 'bdukkeobi', 24: 'bdokryong', 25: 'jangsanbeom', 26: 'bdukkeobi', 27: 'king', 28: 'mujang', 29: 'bheukryong', 30: 'yeoksin' });
/* 장별 우두머리 덮기: 15장 역신 그림자(한 단계, 순간이동), 20·30장 역신 3단계 */
SG.BOSSX = { 15: { two: 0, blink: 8, shadowB: 1 }, 14: { smash: 4 }, 17: { ram: 1 }, 20: { three: 1 }, 28: { smash: 4, ram: 1 }, 30: { three: 1, blink: 11 } };
/* 밤 표(입구 번호 10·11 = 배 닿는 곳 0·1) */
Object.assign(SG.NIGHTS, {
  11: [[[0, 'spear', 12, 1.4], [1, 'peasant', 18, 1], [2, 'zsamurai', 4, 3]], [[0, 'zsamurai', 6, 2.4], [1, 'munsin', 6, 2.6], [2, 'spear', 12, 1.4], [1, 'mob_kkachi_a1', 8, 1.4]], [[2, 'zboar', 5, 3], [0, 'zshield', 6, 2.4], [1, 'znest', 3, 6], [2, 'zsword', 4, 4], [0, 'peasant', 16, 1]], [[1, 'zshield', 8, 2], [0, 'zsamurai', 10, 1.6], [2, 'munsin', 8, 2.2], [1, 'zsiege', 3, 5], [0, 'mob_kkachi_a1', 10, 1.2]], [[1, 'boss', 1, 1], [0, 'zsamurai', 10, 1.6], [2, 'zshield', 8, 2], [1, 'znest', 3, 6], [0, 'spear', 14, 1.3], [2, 'yangban', 8, 2.2]]],
  12: [[[0, 'spear', 12, 1.4], [1, 'harcher', 6, 2.2], [0, 'peasant', 14, 1]], [[10, 'zwaegun', 5, 2.5], [11, 'zwaegun', 5, 2.5], [0, 'zsamurai', 6, 2.4], [1, 'zbat', 14, .8]], [[1, 'zox', 2, 8], [11, 'spear', 10, 1.5], [0, 'harcher', 8, 2], [10, 'zsamurai', 6, 2.4], [1, 'mob_kkachi_a1', 10, 1.2]], [[0, 'zsiege', 3, 5], [10, 'zwaegun', 8, 2], [11, 'zsamurai', 8, 2], [1, 'harcher', 10, 1.8], [0, 'yangban', 8, 2.2]], [[0, 'boss', 1, 1], [11, 'zwaegun', 8, 2], [10, 'zox', 2, 8], [1, 'harcher', 10, 1.8], [0, 'spear', 14, 1.3], [1, 'zbat', 16, .8]]],
  13: [[[0, 'peasant', 16, 1], [1, 'mole', 3, 5], [2, 'zsword', 3, 4]], [[0, 'mole', 3, 4], [2, 'mole', 3, 4], [1, 'zmonk', 2, 9], [1, 'yangban', 8, 2.4], [0, 'rider', 6, 2]], [[1, 'zox', 2, 8], [0, 'mole', 4, 3.5], [2, 'zplague', 3, 6], [1, 'zsamurai', 8, 2], [2, 'mob_kkachi_a1', 10, 1.2]], [[0, 'rider', 10, 1.6], [2, 'mole', 5, 3], [1, 'zmonk', 3, 8], [0, 'zsword', 4, 4], [2, 'zplague', 4, 5], [1, 'peasant', 18, .9]], [[1, 'boss', 1, 1], [0, 'mole', 5, 3], [2, 'zsamurai', 10, 1.6], [1, 'yangban', 10, 2], [0, 'zox', 2, 8], [2, 'zplague', 4, 5]]],
  14: [[[0, 'spear', 12, 1.4], [1, 'yangban', 6, 2.6], [2, 'zbomb', 4, 3]], [[1, 'munsin', 8, 2.2], [0, 'zboar', 5, 3], [2, 'zbomb', 6, 2.4], [1, 'mob_kkachi_a1', 8, 1.4]], [[2, 'zsamurai', 8, 2], [0, 'znest', 3, 6], [1, 'yangban', 10, 2], [2, 'zbomb', 6, 2.4], [0, 'zox', 2, 8]], [[0, 'zbomb', 8, 2], [1, 'zsamurai', 10, 1.6], [2, 'munsin', 8, 2.2], [1, 'znest', 3, 6], [0, 'spear', 14, 1.3]], [[1, 'boss', 1, 1], [0, 'zbomb', 8, 2], [2, 'zsamurai', 10, 1.6], [1, 'yangban', 10, 2], [0, 'zox', 2, 8], [2, 'znest', 3, 6]]],
  15: [[[0, 'zsword', 4, 4], [1, 'spear', 12, 1.4], [0, 'zwaegun', 5, 2.6]], [[1, 'harcher', 8, 2], [0, 'zshield', 6, 2.4], [1, 'zsamurai', 6, 2.4], [0, 'mob_kkachi_a1', 8, 1.4]], [[0, 'rider', 10, 1.6], [1, 'zshield', 8, 2], [0, 'zox', 2, 8], [1, 'zwaegun', 8, 2.2]], [[1, 'zsamurai', 10, 1.6], [0, 'harcher', 10, 1.8], [1, 'zsword', 6, 6, 2], [0, 'zshield', 8, 2], [1, 'zbat', 14, .8]], [[0, 'boss', 1, 1], [1, 'zsamurai', 10, 1.6], [0, 'zwaegun', 8, 2], [1, 'zshield', 8, 2], [0, 'rider', 10, 1.6]]],
  16: [[[0, 'spear', 12, 1.4], [1, 'iron_spear', 2, 6], [2, 'zsword', 4, 4]], [[1, 'iron_spear', 4, 4], [0, 'zwaegun', 6, 2.4], [2, 'zsamurai', 8, 2], [1, 'mob_kkachi_a1', 8, 1.4]], [[2, 'iron_spear', 5, 3.5], [0, 'zsiege', 3, 5], [1, 'zox', 2, 8], [2, 'spear', 14, 1.3]], [[0, 'iron_spear', 6, 3], [1, 'zsamurai', 10, 1.6], [2, 'zwaegun', 8, 2.2], [1, 'zsiege', 3, 5], [0, 'zbat', 14, .8]], [[1, 'boss', 1, 1], [0, 'iron_spear', 6, 3], [2, 'zsamurai', 10, 1.6], [1, 'zwaegun', 8, 2], [0, 'zox', 2, 8]]],
  17: [[[0, 'spear', 12, 1.4], [1, 'red_sword', 2, 6], [2, 'archer', 6, 2.6]], [[1, 'red_sword', 4, 4], [0, 'rider', 8, 2], [2, 'zplague', 2, 7], [1, 'mob_kkachi_a1', 8, 1.4]], [[2, 'red_sword', 5, 3.5], [0, 'zsamurai', 8, 2], [1, 'archer', 10, 2], [2, 'zsword', 4, 6, 2]], [[0, 'red_sword', 6, 3], [1, 'rider', 10, 1.6], [2, 'zplague', 4, 5], [0, 'zsamurai', 10, 1.6], [1, 'zbat', 14, .8]], [[1, 'boss', 1, 1], [0, 'red_sword', 6, 3], [2, 'rider', 10, 1.6], [1, 'archer', 10, 2], [0, 'zplague', 3, 6]]],
  18: [[[0, 'spear', 12, 1.4], [1, 'yangban', 8, 2.2], [2, 'zsword', 4, 4]], [[1, 'black_archer', 4, 4], [0, 'munsin', 8, 2.2], [2, 'iron_spear', 3, 5], [1, 'mob_kkachi_a1', 8, 1.4]], [[2, 'black_archer', 5, 3.5], [0, 'znest', 3, 6], [1, 'yangban', 10, 2], [2, 'zsword', 4, 6, 2]], [[0, 'iron_spear', 4, 4], [1, 'black_archer', 6, 3], [2, 'munsin', 8, 2.2], [0, 'znest', 3, 6], [1, 'zbat', 14, .8]], [[1, 'boss', 1, 1], [0, 'black_archer', 6, 3], [2, 'iron_spear', 4, 4], [1, 'yangban', 10, 2], [0, 'spear', 14, 1.3]]],
  19: [[[0, 'peasant', 16, 1], [1, 'blood_dog', 6, 2], [2, 'zdog', 12, .8]], [[1, 'blood_dog', 8, 1.6], [0, 'zsword', 4, 4], [2, 'rider', 8, 2], [1, 'mob_kkachi_a1', 8, 1.4]], [[2, 'red_sword', 4, 4], [0, 'blood_dog', 10, 1.4], [1, 'rider', 10, 1.6], [2, 'peasant', 18, .9]], [[0, 'red_sword', 6, 3], [1, 'blood_dog', 12, 1.2], [2, 'zsword', 6, 6, 2], [0, 'rider', 10, 1.6], [1, 'zcrow', 12, 1]], [[1, 'boss', 1, 1], [0, 'blood_dog', 12, 1.2], [2, 'red_sword', 6, 3], [1, 'rider', 10, 1.6], [0, 'zdog', 16, .8]]],
  20: [[[0, 'spear', 14, 1.3], [1, 'zmonk', 2, 9], [2, 'zsamurai', 6, 2.4]], [[1, 'skull_monk', 2, 8], [0, 'munsin', 8, 2.2], [2, 'black_archer', 4, 4], [1, 'zbat', 12, .9]], [[2, 'zsamurai', 5, 3], [0, 'skull_monk', 2, 8], [1, 'black_archer', 5, 3.5], [2, 'zsiege', 3, 5], [0, 'spear', 12, 1.4]], [[0, 'zsamurai', 10, 1.6], [1, 'munsin', 10, 2], [2, 'skull_monk', 3, 7], [0, 'zox', 2, 8], [1, 'mob_kkachi_a1', 12, 1.1]], [[1, 'boss', 1, 1], [0, 'zsamurai', 12, 1.4], [2, 'black_archer', 8, 2.4], [1, 'skull_monk', 3, 7], [0, 'spear', 16, 1.2]]],
  21: [[[0, 'zsword', 4, 4], [1, 'rider', 6, 2.4], [10, 'spear', 4, 3]], [[11, 'zsword', 3, 4], [0, 'harcher', 4, 3], [1, 'iron_spear', 2, 6], [10, 'spear', 5, 2]], [[10, 'zox', 2, 8], [11, 'harcher', 8, 2], [0, 'plague_rider', 2, 8], [1, 'zbomb', 6, 2.4]], [[1, 'iron_spear', 5, 3.5], [0, 'rider', 12, 1.4], [10, 'plague_rider', 2, 8], [11, 'zbomb', 8, 2], [0, 'mob_kkachi_a1', 12, 1.1]], [[0, 'boss', 1, 1], [1, 'plague_rider', 3, 6], [10, 'harcher', 10, 1.8], [11, 'iron_spear', 4, 4], [0, 'zbomb', 8, 2]]],
  22: [[[0, 'spear', 14, 1.3], [1, 'yangban', 8, 2.2], [2, 'zsamurai', 4, 3]], [[1, 'red_sword', 3, 5], [0, 'skull_monk', 2, 8], [2, 'yangban', 10, 2], [0, 'mob_kkachi_a1', 8, 1.4]], [[2, 'ghost_yangban', 2, 8], [0, 'zsamurai', 10, 1.6], [1, 'red_sword', 4, 4], [2, 'spear', 14, 1.3]], [[0, 'ghost_yangban', 3, 6], [1, 'zsamurai', 12, 1.4], [2, 'skull_monk', 3, 7], [0, 'red_sword', 4, 4], [1, 'yangban', 12, 1.8]], [[1, 'boss', 1, 1], [0, 'ghost_yangban', 3, 6], [2, 'red_sword', 6, 3], [1, 'zsamurai', 12, 1.4], [0, 'skull_monk', 3, 7], [2, 'yangban', 12, 1.8]]],
  23: [[[0, 'zsword', 4, 4], [1, 'zwaegun', 6, 2.4], [2, 'shadow_samurai', 1, 1]], [[1, 'shadow_samurai', 1, 7], [0, 'black_archer', 4, 4], [2, 'zsamurai', 8, 2], [1, 'mob_kkachi_a1', 8, 1.4]], [[2, 'plague_rider', 2, 8], [0, 'shadow_samurai', 2, 7], [1, 'zwaegun', 8, 2.2], [2, 'zsword', 4, 6, 2]], [[0, 'shadow_samurai', 3, 6], [1, 'plague_rider', 2, 8], [2, 'black_archer', 6, 3], [0, 'zsamurai', 10, 1.6], [1, 'zbat', 14, .8]], [[1, 'boss', 1, 1], [0, 'shadow_samurai', 4, 5], [2, 'plague_rider', 3, 6], [1, 'black_archer', 6, 3], [0, 'zwaegun', 8, 2.2]]],
  24: [[[0, 'spear', 14, 1.3], [3, 'iron_spear', 3, 5], [3, 'zox', 1, 1]], [[1, 'blood_dog', 10, 1.4], [4, 'ghost_yangban', 2, 8], [4, 'yangban', 10, 2], [1, 'zshield', 6, 2.4]], [[2, 'war_ox', 1, 1], [5, 'iron_spear', 4, 4], [2, 'blood_dog', 12, 1.2], [5, 'zshield', 8, 2]], [[0, 'ghost_yangban', 3, 6], [4, 'war_ox', 2, 10], [0, 'iron_spear', 5, 3.5], [4, 'blood_dog', 12, 1.2]], [[2, 'boss', 1, 1], [3, 'war_ox', 2, 10], [2, 'ghost_yangban', 3, 6], [3, 'zshield', 10, 1.8], [2, 'iron_spear', 5, 3.5]]],
  25: [[[0, 'zsword', 4, 4], [1, 'climber', 8, 2], [2, 'zsamurai', 6, 2.4]], [[1, 'climber', 12, 1.4], [0, 'red_sword', 3, 5], [2, 'skull_monk', 2, 8], [1, 'mob_kkachi_a1', 8, 1.4]], [[2, 'giant_bear', 1, 1], [0, 'climber', 12, 1.4], [1, 'shadow_samurai', 2, 7], [2, 'zsamurai', 10, 1.6]], [[0, 'climber', 14, 1.2], [1, 'giant_bear', 1, 1], [2, 'red_sword', 5, 3.5], [0, 'skull_monk', 3, 7], [1, 'zbat', 14, .8]], [[1, 'boss', 1, 1], [0, 'climber', 14, 1.2], [2, 'giant_bear', 2, 10], [1, 'shadow_samurai', 3, 6], [0, 'red_sword', 5, 3.5]]],
  26: [[[0, 'spear', 14, 1.3], [1, 'iron_spear', 3, 5], [0, 'black_archer', 3, 5]], [[1, 'blood_dog', 5, 2.2], [0, 'spear', 12, 1.4], [1, 'zsiege', 2, 6], [0, 'black_archer', 3, 5]], [[0, 'war_ox', 1, 10], [1, 'black_archer', 6, 3], [0, 'blood_dog', 10, 1.4], [1, 'iron_spear', 4, 4]], [[1, 'giant_bear', 1, 1], [0, 'plague_rider', 2, 8], [1, 'blood_dog', 10, 1.4], [0, 'black_archer', 6, 3], [1, 'mob_kkachi_a1', 12, 1.1]], [[0, 'boss', 1, 1], [1, 'war_ox', 1, 10], [0, 'giant_bear', 1, 1], [1, 'plague_rider', 2, 8], [0, 'iron_spear', 5, 3.5]]],
  27: [[[0, 'zsword', 4, 4], [1, 'ghost_yangban', 1, 1], [2, 'zplague', 2, 7], [0, 'spear', 12, 1.4]], [[1, 'red_sword', 4, 4], [0, 'skull_monk', 2, 8], [2, 'shadow_samurai', 2, 7], [1, 'zplague', 3, 6]], [[2, 'war_ox', 1, 1], [0, 'ghost_yangban', 3, 6], [1, 'red_sword', 5, 3.5], [2, 'zplague', 3, 6]], [[0, 'plague_rider', 2, 8], [1, 'shadow_samurai', 3, 6], [2, 'skull_monk', 3, 7], [0, 'red_sword', 6, 3], [1, 'mob_kkachi_a1', 12, 1.1]], [[1, 'boss', 1, 1], [0, 'ghost_yangban', 3, 6], [2, 'war_ox', 2, 10], [1, 'red_sword', 6, 3], [0, 'zplague', 4, 5]]],
  28: [[[0, 'spear', 14, 1.3], [1, 'iron_spear', 3, 5], [0, 'zbat', 10, .9]], [[1, 'blood_dog', 10, 1.4], [0, 'black_archer', 4, 4], [1, 'shadow_samurai', 1, 1], [0, 'iron_spear', 3, 5]], [[0, 'giant_bear', 1, 1], [1, 'iron_spear', 5, 3.5], [0, 'blood_dog', 12, 1.2], [1, 'mob_kkachi_a1', 10, 1.2]], [[1, 'war_ox', 2, 10], [0, 'shadow_samurai', 3, 6], [1, 'black_archer', 6, 3], [0, 'iron_spear', 5, 3.5]], [[0, 'boss', 1, 1], [1, 'giant_bear', 2, 10], [0, 'iron_spear', 6, 3], [1, 'shadow_samurai', 3, 6], [0, 'blood_dog', 12, 1.2]]],
  29: [[[0, 'zsword', 4, 4], [1, 'yangban', 8, 2.2], [2, 'shadow_samurai', 1, 1]], [[1, 'ghost_yangban', 2, 8], [0, 'red_sword', 3, 5], [2, 'shadow_samurai', 2, 7], [1, 'yangban', 10, 2]], [[2, 'plague_rider', 2, 8], [0, 'ghost_yangban', 3, 6], [1, 'shadow_samurai', 3, 6], [2, 'skull_monk', 2, 8]], [[0, 'shadow_samurai', 4, 5], [1, 'ghost_yangban', 3, 6], [2, 'giant_bear', 1, 1], [0, 'red_sword', 5, 3.5], [1, 'yangban', 12, 1.8]], [[1, 'boss', 1, 1], [0, 'shadow_samurai', 4, 5], [2, 'ghost_yangban', 3, 6], [1, 'plague_rider', 3, 6], [0, 'giant_bear', 1, 1]]],
  30: [[[0, 'spear', 14, 1.3], [1, 'iron_spear', 3, 5], [2, 'yangban', 8, 2.2], [3, 'zbomb', 4, 3]], [[1, 'red_sword', 4, 4], [2, 'shadow_samurai', 2, 7], [0, 'black_archer', 4, 4], [3, 'climber', 8, 1.6]], [[3, 'war_ox', 1, 1], [0, 'ghost_yangban', 3, 6], [1, 'blood_dog', 12, 1.2], [2, 'skull_monk', 2, 8]], [[0, 'plague_rider', 2, 8], [2, 'iron_spear', 5, 3.5], [1, 'shadow_samurai', 3, 6], [3, 'climber', 12, 1.4], [2, 'mob_kkachi_a1', 12, 1.1]], [[1, 'boss', 1, 1], [0, 'shadow_samurai', 4, 5], [3, 'plague_rider', 3, 6], [2, 'ghost_yangban', 3, 6], [1, 'iron_spear', 6, 3], [0, 'climber', 12, 1.4]]]
});
/* CV3-p3 AIR: 11·13·20장은 길이 한데 모여 탑 자리·종류가 상관없었음 → 곧장 날아오는 적(사당까지 곧은 선)과 방패 적을 섞어 탑 종류·자리를 고르게 */
{ const N = SG.NIGHTS, add = (c, n, g) => N[c] && N[c][n] && N[c][n].push(g);
  add(11, 1, [2, 'zbat', 10, .9]); add(11, 2, [0, 'mob_kkachi_a1', 10, 1.2]); add(11, 2, [1, 'zshield', 4, 2.4]); add(11, 3, [2, 'zbat', 14, .8]); add(11, 4, [2, 'mob_kkachi_a1', 12, 1.1]);
  add(13, 1, [0, 'zcrow', 10, 1]); add(13, 3, [1, 'zbat', 12, .9]); add(13, 4, [2, 'zcrow', 12, 1]);
  add(20, 0, [0, 'zcrow', 8, 1.2]); if (SG.P3B !== 0) { add(11, 1, [0, 'yangban', 6, 2.2]); add(11, 2, [1, 'zox', 2, 7]); add(11, 3, [2, 'yangban', 8, 2]); add(11, 4, [1, 'zox', 2, 8]); } add(20, 2, [1, 'zbat', 12, .9]); add(20, 4, [2, 'zbat', 14, .8]); add(20, 4, [0, 'zshield', 8, 2]); }
/* 난이도(봇으로 맞춤) */
for (let c = 11; c <= 30; c++) { SG.K.hp[c] = 2.4 + (c - 11) * .05; SG.K.n[c] = 1; SG.K.boss[c] = 4600 + (c - 11) * 260; }
Object.assign(SG.GOLD0, { 11: 220, 12: 220, 13: 220, 14: 230, 15: 230, 16: 240, 17: 240, 18: 240, 19: 250, 20: 250, 21: 260, 22: 260, 23: 260, 24: 270, 25: 270, 26: 280, 27: 280, 28: 300, 29: 280, 30: 300 });
/* 장수 칸: 11~24장 5명, 25~30장 6명 */
for (let c = 11; c <= 30; c++) SG.HN[c] = c >= 25 ? 6 : 5;
/* 탑 4레벨 갈래(11장부터, TD1 그림). a/b 마다 곱: d 피해 r 사거리 t 쏘는 간격 s 터짐 n 화살 수 더하기 j 옮겨붙기 더하기 st 기절 m 동시 표적 strong 센 적 먼저 g 혼 곱 */
SG.BR_CH = 11;
SG.BR = {
  arrow: { a: { n: 'br_ar_a', pic: 'td1_arrow_a', d: 2.3, r: 1.25, t: 1.25, strong: 1 }, b: { n: 'br_ar_b', pic: 'td1_arrow_b', d: .8, t: .42, m: 2 } },
  cannon: { a: { n: 'br_ca_a', pic: 'td1_cannon_a', bar: 'td1_barrel_a', d: 1.5, s: 1.6, st: .8 }, b: { n: 'br_ca_b', pic: 'td1_cannon_b', bar: 'td1_barrel_b', d: 2.5, r: 1.35, s: .7 } },
  hwacha: { a: { n: 'br_hw_a', pic: 'td1_hwacha3', bar: 'td1_rack_a', d: 3.2, n0: -3, s: 2 }, b: { n: 'br_hw_b', pic: 'td1_hwacha3', bar: 'td1_rack_b', n0: 6, t: .8 } },
  talisman: { a: { n: 'br_ta_a', pic: 'td1_talisman_a', d: 1.3, j: 4 }, b: { n: 'br_ta_b', pic: 'td1_talisman_b', d: 1.1, g: 1.6, st: .7 } }
};
/* 별 3 조건(11~30장): 별1 승리 · 별2 사당 체력 80% 이상(작은 사당도) · 별3 장 도전 과제 [종류, 값] */
SG.CH3 = { 11: ['bossT', 35], 12: ['landLeak', 0], 13: ['digLeak', 2], 14: ['bamboo', 4], 15: ['bossT', 45], 16: ['twLost', 1], 17: ['spread', 6], 18: ['risen', 10], 19: ['house', 0], 20: ['bossT', 50], 21: ['leak', 5], 22: ['down', 0], 23: ['down', 0], 24: ['leak', 5], 25: ['cut', 5], 26: ['towers', 8], 27: ['bossTime', 0], 28: ['leak', 3], 29: ['lampOut', 6], 30: ['beacon', 0] };
/* 밤 사건(11장부터, SUR1 그림): 보부상(낮)·운명의 부적(낮)·보물 도깨비(밤) */
SG.EVT = { from: 11, pics: { shop: 'img/sur/sur_merchant.webp', gob: 'img/sur/sur_gob.webp', horde: 'img/sur/sur_c_horde.webp', glass: 'img/sur/sur_c_glass.webp', swift: 'img/sur/sur_c_swift.webp', calm: 'img/sur/sur_c_calm.webp' } };
/* 장별 적 체력 곱(tune.js 로 맞춤) */ SG.HP3 = {"11":3.5,"12":3.5,"13":3.5,"14":3.5,"15":3.5,"16":3.2,"17":3.5,"18":3.5,"19":3.5,"20":3.5,"21":3.5,"22":3.9,"23":3.5,"24":3,"25":3.5,"26":3.5,"27":3.5,"28":3.5,"29":3.5,"30":2.5}; for (const c in SG.HP3) SG.K.hp[c] = SG.HP3[c];
/* CV3-q 12·13·20장: 아무 데나 놓아도 비슷했던 장 — 원거리 장수 옆 탑·막힌 적 곱을 키워 자리가 결과를 가르게 */ SG.SYNCH = { 12: { tw: 5, held: 5, bar: 2.6, bond: 1.4, sup: .5 }, 13: { tw: 5, held: 5, bar: 2.6, bond: 1.4, sup: .5 }, 20: { tw: 5, held: 5, bar: 2.6, bond: 1.4, sup: .5 } };
/* 11장~ 자리 효과(장수 자리가 더 중요하게) */ SG.SYN3 = { tw: 3.5, held: 3.8, bar: 2.6, bond: 1.4, sup: .5 };
SG.K.boss[20] = 4200; SG.K.boss[30] = 5400; /* 3단계 우두머리는 몸을 작게 */
SG.N3 = {"11":1.02,"12":3.08,"13":1.82,"14":2.08,"15":3,"17":2.64,"18":1.08,"19":1.41,"20":1.29,"21":1.12,"22":1.65,"23":2.16,"25":2,"26":1.21,"27":1.23,"28":1.04,"29":1.68}; for (const c in SG.N3) SG.K.n[c] = SG.N3[c]; /* CV3-p2 적 수 곱(체력 곱 상한 3.5) */
SG.LIVE = 30; /* CV3: 1막 1~30장 모두 새 전투(관문 22·30장) */
})();


/* CV3 장수 피해 곱(11장~): 탑이 주인공이 되게 */
(function () { const SG = window.SGD; if (!SG) return; SG.K.hk = {}; for (let c = 11; c <= 30; c++) SG.K.hk[c] = .65; SG.K.hk[16] = SG.K.hk[20] = .5; })();
(function () { const SG = window.SGD; if (!SG) return; SG.K.twk = {}; for (let c = 11; c <= 30; c++) SG.K.twk[c] = 1.35; SG.K.twk[16] = 1.6; SG.K.twk[20] = 1.8; })();





/* 11장~ 처용 기술 위력 곱(밤 손 실력이 결과에 남게) */
(function () { const SG = window.SGD; if (!SG) return; SG.K.skk = {}; for (let c = 11; c <= 30; c++) SG.K.skk[c] = 1.8; })();








/* FUN2 고침(1~10장, 표지 CV3-f2): 7장 무당은 2밤부터(1밤 끝 맛보기 1), 궁궐 바위 그림을 말뚝과 다르게. 사람 같은 봇 기준 장별 적 체력 곱은 SG.HP1(맞춘 뒤 채움) */
(function () { const SG = window.SGD; if (!SG) return; SG.NIGHTS[7][0] = SG.NIGHTS[7][0].filter(s => s[1] !== 'zmonk'); if (SG.THEME.palace) SG.THEME.palace.rock = 'rock_a';
  SG.HP1 = {"1":3.5,"2":3.19,"3":3.11,"4":3.25,"5":3.5,"6":3.5,"7":3.5,"8":3.95,"9":3.5,"10":3.5}; if (SG.HP1) for (const c in SG.HP1) SG.K.hp[c] = SG.HP1[c]; })();


/* FUN3: 1장 마지막 밤 우두머리전이 20초로 싱거움 → 체력 올리고 걸음 늦춰 40~60초 결전 */
(function () { const SG = window.SGD; if (!SG) return; SG.K.boss[1] = 1650; SG.BOSSX = SG.BOSSX || {}; SG.BOSSX[1] = Object.assign({}, SG.BOSSX[1] || {}, { sp: 19 }); })();


(function () { const SG = window.SGD; if (SG) SG.K.boss[3] = 1600; })();
(function () { const SG = window.SGD; if (!SG) return; /* CV3-p2 체력 곱 상한 3.5: 넘는 난이도는 적 수 곱 SG.N1 */ SG.N1 = {"1":1.14,"4":1.84,"5":1.76,"6":1.34,"7":1.22,"8":1.37,"9":1.61,"10":1.38}; for (const c in SG.N1) SG.K.n[c] = SG.N1[c]; })();
(function () { const SG = window.SGD; if (!SG || !SG.NIGHTS) return; /* CV3-r FUN6: 10장 3밤 황소 2→1, 1장 2밤 백성·들개 약 -25% */ const n10 = SG.NIGHTS[10] && SG.NIGHTS[10][2]; if (n10) n10.forEach(s => { if (s[1] === 'zox') s[2] = 1; if (s[1] === 'yangban' && s[0] === 0 && SG.NEWLANE1 !== 0) s[0] = 1; if (s[1] === 'yangban' && s[2] === 12) { s[2] = 9; s[3] = 2.6; } }); { const n5 = SG.NIGHTS[10] && SG.NIGHTS[10][4]; if (n5) n5.forEach(s => { if (s[1] === 'yangban' && s[3] < 2.4) s[3] = 2.4; }); } /* CV3-g: 10장 5밤 양반 간격 1.7→2.4(수 그대로) */ /* CV3-e: 간격 1.9→2.6(줄지어 오게) */ /* CV3-b: 10장 3밤 양반 12→9(부모 승인, 사람 손 3밤 절벽) */ /* CV3-y: 10장 3밤 새 길 둘 동시 열림 → 양반을 이미 열린 1길로, 새 길은 2길 하나만 */ const n1 = SG.NIGHTS[1] && SG.NIGHTS[1][1]; if (n1) n1.forEach(s => { if (s[1] === 'peasant' || s[1] === 'zdog') s[2] = Math.max(1, Math.round(s[2] * .75)); }); })();
(function () { const SG = window.SGD; if (!SG || !SG.NIGHTS || SG.CV3I === 0) return; /* CV3-i FUN8 g: 간격 방식 효과 없음 → 10장 양반 수 줄임(3밤 9→7, 5밤 14→10) + 5낮 탑 놓을 성벽 칸 3개 더(끄기 SG.CV3I=0) */ const N = SG.NIGHTS[10]; if (N && N[2]) N[2].forEach(s => { if (s[1] === 'yangban' && s[2] === 9) s[2] = 7; }); if (N && N[4]) N[4].forEach(s => { if (s[1] === 'yangban' && s[2] === 14) s[2] = 10; }); const M = SG.MAPS && SG.MAPS[10]; if (M && M.walls && !M.cv3i) { M.cv3i = 1; /* CV3-j: 성벽 칸 추가 취소(g 지도로 되돌림) — 가운데 길이 사당 앞 작은 벽까지 곧게 생겨 양반이 몰려 뚫음(FUN8 i) */ } })();
(function () { const SG = window.SGD; if (!SG) return; /* CV3-k 부모 승인: 10장 적 수 곱 1.38→1.2 — 이야기 판만(무한의 밤·오늘의 도전·아레나는 SG.K.n 1.38 그대로) */ SG.NSTORY = Object.assign(SG.NSTORY || {}, { 10: 1.2 }); })();
