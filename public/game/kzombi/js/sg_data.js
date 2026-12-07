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
  yangban: { hp: 95, sp: 36, sd: 10, g: 3, r: 13, ghost: 1, rd: 12 },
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
