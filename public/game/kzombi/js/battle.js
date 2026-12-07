/* 처용, 조선좀비 전투 본체. 바깥 화면과는 window.JZB 로만 이어진다(CONTRACT.md). */
(function () {
'use strict';
const D = window.JZD, FX = window.JZFX, WD = window.JZW;
/* UI3-sk 다시 그린 기술 아이콘(만화체 장난감 톤, 갈색 외곽선)은 img/sk3/ · 같은 그림 투사체는 img/fx/proj_*_u3 (카드=투사체 원칙) */ const SK3 = window.KZSK3 = {"beam":1,"byeoljari":1,"eunha":1,"gawi":1,"geurimja":1,"ghost":1,"honbul":1,"ice":1,"k_geomgi":1,"k_hoeori":1,"k_hwaryun":1,"k_jeonghwa":1,"k_jeoseung":1,"k_jilpung":1,"k_noeseong":1,"k_seoli":1,"k_kkotbi":1,"k_deonggul":1,"meteor":1,"morae":1,"mulgi":1,"thunder":1,"topni":1,"vortex":1,"yongam":1,"yukdo":1,"k_kalchum":1,"k_byeoksa":1}; window.KZSK = id => (SK3[id] ? 'img/sk3/' : 'img/skills/') + id + '.webp'; window.KZPJ3 = {"ghost":1,"icicle":1,"qi":1,"meteor":1,"yukdo":1,"kal":1,"star":1};
/* LAG6-perf 실제 폰 계측: 밤에만, 구간 ms·ctx 호출 수를 10초 창 평균으로 모아 판 기록(perf)에 보냄. 계측 비용은 performance.now 두 번/구간 */
const KZPF = window.__kzPF = { on: false, g: null, t: 0, f: 0, en: 0, ms: {}, c: { di: 0, fl: 0, st: 0, gr: 0, gc: 0, fo: 0, sv: 0, fi: 0, sb: 0 }, n: 0, sum: {}, worst: null };
/* PERF2-hd 저가폰 성능(12-07): 긴급 해제 ?noperf2=1, 하나씩 ?p2off=ovh,cull,shb,snd,aq,dec,fxv,num,tf,hud. 자세한 계측(캔버스 호출 세기)은 ?kzperf=1 또는 localStorage kz_perf=1 일 때만 */ const PF2 = window.__P2 || (window.__P2 = (() => { const q = location.search, off = /[?&]noperf2=1/.test(q), x = ((/[?&]p2off=([\w,]+)/.exec(q) || [])[1] || '').split(','); const f = k => !off && x.indexOf(k) < 0 && !(window.__p2x && window.__p2x[k]); f.off = off; return f; })()); const PF2S = window.__p2s = { cull: 0, shb: 0, bm: 0, snd: 0, sndSkip: 0, aq: [] }; const PF2D = !PF2('ovh') || /[?&]kzperf=1/.test(location.search) || (() => { try { return localStorage.getItem('kz_perf') === '1'; } catch (e) { return false; } })(); let PF2SH = false, PF2HF = 0; const PF2L = () => (G && G.low && G.pf2 ? Math.max(0, G.pf2.t - 1) : 0); window.__p2q = () => (G && G.pf2 ? 't' + G.pf2.t : 't-') + '/c' + PF2S.cull;
function pf2Aq(raw) { /* PERF2-aq 실제 프레임 시간을 보고 단계적으로: 0 보통 → 1 원활 모드(+화질 한 단계↓) → 2 화질 낮음+가볍게(효과·불빛·시체 예산↓) → 3 더 가볍게. 보통→원활은 예전과 같게 30ms 넘게 3초, 그 뒤는 24ms 넘게 2초면 한 단계↓, 8초 좋으면 2·3단계만 한 단계↑(원활 모드는 예전처럼 유지). 사용자가 원활 모드를 끄면(lowOff) 손대지 않음 */
  const T = G.pf2 || (G.pf2 = { t: G.low ? 1 : 0, bad: 0, good: 0 }); if (G.lowOff) { T.t = 0; FX.lean = 0; return; } if (G.low && T.t === 0) T.t = 1; if (!G.low && T.t > 0) T.t = 0;
  const ms = FT.avg; if (ms > (T.t ? 24 : 30)) { T.bad += raw; T.good = 0; } else { T.bad = Math.max(0, T.bad - raw * 0.5); if (ms < 17.5) T.good += raw; else T.good = Math.max(0, T.good - raw); }
  if (T.bad > (T.t ? 2 : 3) && T.t < 3) { T.bad = 0; T.t++; PF2S.aq.push(T.t + '@' + Math.round(G.t)); if (T.t === 1) { G.low = true; FX.low = true; G.lowAuto = 1; if (window.KZQ) KZQ.down(); const bl = $('btnLow'); if (bl) bl.textContent = window.IS_EN ? 'Smooth mode on' : '원활 모드 켬'; } else if (T.t === 2 && window.KZQ) KZQ.down(); }
  else if (T.good > 8 && T.t > 1) { T.good = 0; T.t--; PF2S.aq.push(T.t + '@' + Math.round(G.t)); }
  FX.lean = G.low ? Math.max(0, T.t - 1) : 0; }
const PF2G = []; function pf2Gain(now, dur) { /* PERF2-snd 효과음 소리 장치(GainNode) 14개를 만들어 두고 돌려 씀 + 동시 재생 상한 14(예전과 같음, 원활 모드 10) */ if (!PF2G.length) for (let i = 0; i < 14; i++) { const g = AC.createGain(); g.__pf2 = 1; g.__bt = 0; g.connect(SFXG); PF2G.push(g); } const lim = G && G.low ? 10 : 14; for (let i = 0; i < lim; i++) { const g = PF2G[i]; if (g.__bt <= now) { g.__bt = now + Math.min(4, dur || 1) + 0.05; return g; } } return null; }
function __kzT(k, fn, th, a) { if (!KZPF.on) return fn.apply(th, a); const s = performance.now(); try { return fn.apply(th, a); } finally { KZPF.ms[k] = (KZPF.ms[k] || 0) + performance.now() - s; } }
function __kzWrapCtx(cx) { if (!cx || cx.__kzW) return; cx.__kzW = 1; const C = KZPF.c, P = Object.getPrototypeOf(cx);
  const D10 = cx.__kzD = {}; /* LAG10-ovh0 감싸기는 만들어만 두고 표본 장면에만 씬움 */ const m = (nm, key) => { const o = P[nm]; D10[nm] = { configurable: true, writable: true, value: function () { if (KZPF.on) C[key]++; return o.apply(this, arguments); } }; };
  m('drawImage', 'di'); m('fill', 'fl'); m('fillRect', 'fl'); m('stroke', 'st'); m('createRadialGradient', 'gr'); m('createLinearGradient', 'gr'); m('save', 'sv');
  const pr = (nm, key, test) => { const d = Object.getOwnPropertyDescriptor(P, nm); if (!d || !d.set) return; D10[nm] = ({ configurable: true,   /* LAG10-ovh1 */ get() { return d.get.call(this); }, set(v) { if (KZPF.on && (!test || test(v))) C[key]++; d.set.call(this, v); } }); };
  pr('globalCompositeOperation', 'gc'); pr('font', 'fo'); pr('filter', 'fi', v => v && v !== 'none'); pr('shadowBlur', 'sb', v => v > 0);
  const F = window.JZFX; if (F && !F.__kzW) { F.__kzW = 1; for (const k of ['update', 'draw', 'drawNums', 'drawDecals']) if (typeof F[k] === 'function') { const o = F[k]; F[k] = function () { return __kzT('fx_' + k, o, this, arguments); }; } } }
function __kzOn(cx) { if (!cx || cx.__kzOn10 || !cx.__kzD) return; cx.__kzOn10 = 1; const D = cx.__kzD; for (const k in D) Object.defineProperty(cx, k, D[k]); }   /* LAG10-ovh2 */
function __kzOff(cx) { if (!cx || !cx.__kzOn10) return; cx.__kzOn10 = 0; for (const k in cx.__kzD) delete cx[k]; }
function __kzWin(raw, ne, smp) { const P = KZPF; if (P.g !== G) { P.g = G; P.sf = 0; P.t = 0; P.f = 0; P.en = 0; P.ms = {}; for (const k in P.c) P.c[k] = 0; P.n = 0; P.sum = {}; P.worst = null; }
  P.f++; if (smp) P.sf = (P.sf || 0) + 1; /* LAG10-smp */ P.t += raw; P.en += ne; if (P.t < 10) return;
  const w = { fps: P.f / P.t, en: P.en / P.f }; const sf10 = Math.max(1, P.sf || 0); for (const k in P.ms) w['s_' + k] = P.ms[k] / (k === 'upd' || k === 'drw' ? P.f : sf10); for (const k in P.c) w[k] = P.c[k] / sf10;   /* LAG10-smp2 구간·호출 수는 표본 장면 평균, 총시간은 모든 장면 */
  for (const k in w) P.sum[k] = (P.sum[k] || 0) + w[k]; P.n++; if (!P.worst || w.fps < P.worst.fps) P.worst = w;
  P.t = 0; P.f = 0; P.sf = 0; P.en = 0; P.ms = {}; for (const k in P.c) P.c[k] = 0; }   /* LAG10-smp3 */
window.__kzPerfRun = function () { const P = KZPF; if (!P.n) return {}; const o = { n: P.n }; for (const k in P.sum) o[k] = Math.round(P.sum[k] / P.n * 10) / 10; if (P.worst) { o.wfps = Math.round(P.worst.fps * 10) / 10; o.wdrw = Math.round((P.worst.s_drw || 0) * 10) / 10; o.wupd = Math.round((P.worst.s_upd || 0) * 10) / 10; } return o; };
let W = D.W, VH = D.VH; const UI4 = window.__ui4 = { dx: 0, t: 0, b: 0 }; /* UI4-wv 화면(논리) 크기는 휴대폰 비율 따라(index KZV). dx·t·b = HUD 옮김(가운데·위 안전 영역·아래) */ const { H, SHRINE, WALL_Y, GATE, EN, TUR, WEAPON, GUARD, COMP, SKILLS } = D;
const WW = D.WW || W, CX = D.CX || W / 2;   /* WIDE_MAP2: W=화면 폭, WW=판 폭 */
let PADS = D.PADS, LANE_X = D.LANE_X;   /* 판마다 layoutOf로 바뀐다 */
const TAU = Math.PI * 2;
/* 우두머리 한 줄 소개 (이야기\\세계관_스토리.md) */
const BOSS_LINE = { mujang: ['검은 배의 선봉장. 가장 먼저 마을을 덮쳤다.', 'Vanguard of the black ship, first to strike the village.'], zbear: ['역병에 물든 산의 주인. 앞발 한 번에 담장이 무너진다.', 'The plagued lord of the mountain. One swipe topples a wall.'], ztiger: ['고개를 지키던 범. 이제는 눈보라 속 사냥꾼.', 'The tiger of the pass, now a hunter in the storm.'], zgrand: ['고을을 지키던 장수. 이제 역병 군대를 이끈다.', 'Once the town\'s general, now leading the plague army.'], zsamurai: ['역병에 물든 무사. 빠른 칼놀림을 조심하라.', 'A plagued swordsman. Watch his quick blade.'], mudang: ['좀비에게 의식을 불어넣는 어둠의 무녀.', 'The dark shaman who gives zombies their will.'], zqueen2: ['얼어붙은 뒤뜰의 왕비. 차가운 숨결로 얼린다.', 'The queen of the frozen garden, freezing with her breath.'], byeomra: ['저승 다리를 거꾸로 건너온 자. 사슬로 끌어당긴다.', 'He crossed back from the underworld. Beware his chains.'], king: ['역병에 물든 임금. 되돌려야 할 가장 큰 희생자.', 'The plagued king, the greatest victim we must save.'], bdokryong: ['바다 밑에서 깨어난 독룡. 독을 뿜어 땅을 물들인다.', 'A poison dragon from the deep, staining the land.'], bulgasari: ['쇠를 먹고 자라는 괴물. 탑과 성벽을 갉아먹는다.', 'The iron-eating beast that gnaws towers and walls.'], jangsanbeom: ['아는 사람 목소리를 흉내 내는 흰 괴수.', 'The white beast that mimics voices you know.'], bheukryong: ['검은 배의 주인. 돌진하며 베어 온다.', 'Master of the black ship. He charges and slashes.'], bdukkeobi: ['고개를 막은 바위 두꺼비. 뛰어올라 내리찍는다.', 'The rock toad of the pass. It leaps and slams.'], yeoksin: ['역병의 신. 모든 어둠의 세력의 우두머리.', 'The Plague God, ruler of all dark powers.'] };
/* 숙적 역신·영웅 대사 (사용자 11-27: 긴장감, 장 사이 이야기) */
const HERO_SAY = {"sumunjang":[["이 문은 한 놈도 못 지나간다!","Not one of you passes this gate!"],["큰 놈이 온다, 방패 들어라!","A big one! Shields up!"],["성문이 흔들린다, 버텨라!","The gate shakes, hold!"],["철벽이다!","Iron wall!"]],"hwawon":[["오늘은 무엇을 그려 볼까!","What shall I paint today?"],["큰 놈이군, 크게 그려 주마!","A big one, I will paint it big!"],["사당이 번지기 전에!","Before the shrine smudges!"],["풍속화, 나와라!","Genre painting, come alive!"]],"uibyeong":[["나라를 지키는 데 신분이 어디 있소!","Anyone can defend this land!"],["큰 적이다, 물러서지 마라!","A great foe! Do not retreat!"],["사당이 위험하다, 지금이다!","The shrine is in danger, now!"],["홍의장군이 간다!","The Red-Robed General charges!"]],"haenyeo":[["숨 한 번 크게, 물질 나가요!","Deep breath, off I dive!"],["큰 놈이네, 빗창 받아라!","A big one! Take my harpoon!"],["사당이 물에 잠기기 전에!","Before the shrine sinks!"],["물질이다, 물살아 솟아라!","Deep dive! Rise, waves!"]],"daejang":[["화약 맛 좀 보여 주마!","Taste my gunpowder!"],["큰 놈이군, 망치가 근질근질하다!","A big one. My hammer is itching!"],["사당을 지켜라, 내가 고쳐 주마!","Guard the shrine, I will fix it!"],["담금질이다, 더 단단하게!","Tempering! Harder and stronger!"]],"aegiho":[["어흥! (작지만 무섭다)","Rawr! (small but fierce)"],["큰 놈이다, 어흥!","A big one! Rawr!"],["사당이 아파, 으르렁!","The shrine hurts! Grrr!"],["어흥!!!","ROAR!!!"]],"jindo":[["멍! 멍!","Woof! Woof!"],["으르르… 큰 놈이다!","Grrr... a big one!"],["멍멍! (사당 위험!)","Woof! (Shrine in danger!)"],["컹컹컹!","BARK BARK!"]],"kkachi":[["깍깍! 반가운 손님이 온대요!","Caw! Good guests are coming!"],["깍! 큰 놈이다!","Caw! A big one!"],["깍깍깍! 사당이 위험해!","Caw caw! The shrine!"],["까치 떼야, 모여라!","Magpies, gather!"]],"posu":[["범 잡던 솜씨, 좀비에게도 보여 주지!","My tiger-hunting aim works on zombies too!"],["큰 사냥감이다, 숨 죽여!","Big game. Hold your breath!"],["사당이 위험하다, 서둘러!","The shrine is in danger, hurry!"],["호랑이 사냥이다!","Tiger hunt!"]],"dosa":[["올해 운수는… 좀비가 많겠구먼!","This year's fortune... many zombies!"],["기운이 무거운 놈이 온다!","Something heavy is coming!"],["사당의 기운이 흐트러진다!","The shrine's energy is wavering!"],["회오리 부적, 급급여율령!","Whirlwind talisman, go!"]],"gwangdae":[["얼씨구, 한판 놀아 보세!","Let's put on a show!"],["큰 손님 납시오!","A big guest has arrived!"],["줄 끊어지기 전에 막아야지!","Hold before the rope snaps!"],["줄타기 시작이오!","On the tightrope!"]],"podol":[["포도대장 장붕익, 순찰 나왔소!","Police Chief Jang on patrol!"],["큰 놈이다, 오랏줄 준비!","A big one! Ready the rope!"],["사당 쪽으로 못 간다!","No one gets to the shrine!"],["꼼짝 마라, 포박이다!","Freeze! You are bound!"]],"bobusang":[["오늘 장사 좀 되겠는걸!","Business looks good today!"],["큰손님 오셨네, 비싸게 받겠소!","A big customer! Premium price!"],["가게(사당) 지켜야지!","Gotta guard the shop!"],["장날이다, 엽전 받아라!","Market day! Take the coins!"]],"dongja":[["나무아미타불, 오늘도 힘내요!","Namu Amitabha, let us do our best!"],["큰 스님… 아니, 큰 놈이 와요!","Big monk... no, a big monster!"],["사당이 아파요!","The shrine is hurting!"],["백팔 염주, 돌아라!","108 beads, spin!"]],"namukkun":[["장작 패듯 패 주마!","Like chopping firewood!"],["저 놈은 통나무만 하구나!","That one is as big as a log!"],["사당 쪽은 내가 막소!","I will guard the shrine!"],["도끼 회오리다!","Axe whirlwind!"]],"heojun":[["병은 고칠 수 있소. 역병도 마찬가지요.","Every sickness can be cured. Even the plague."],["맥이 흔들리는구나, 큰 놈이 온다.","Their pulse quickens. A big one comes."],["사당을 지켜야 백성을 살리오!","Guard the shrine, save the people!"],["동의보감의 이름으로!","In the name of Dongui Bogam!"]],"_":[["오늘 밤도 지켜 내자!","Let us hold the line tonight!"],["큰 놈이 온다, 조심하시오!","A big one comes, be careful!"],["사당이 위험하오! 막아야 하오!","The shrine is in danger! Hold them!"],["지금이다, 받아라!","Now! Take this!"]],"dokkaebi":[["방망이 준비 완료! 뚝딱!","Club ready! Bonk!"],["덩치만 크면 다냐? 덤벼라!","Big isn't everything! Come on!"],["으앗, 사당이! 더는 못 들어온다!","The shrine! No further!"],["금 나와라 뚝딱, 혼 나와라 뚝딱!","Bonk for gold, bonk for doom!"]],"honggildong":[["동에 번쩍 서에 번쩍, 오늘도 간다!","Flash east, flash west, here I go!"],["우두머리라… 내 그림자를 잡아 보시지!","A boss? Try catching my shadow!"],["사당 쪽이 위험하오! 내가 가겠소!","The shrine needs help! I'm on it!"],["분신술! 어느 게 진짜일까?","Clones! Which one is real?"]],"haetae":[["크르릉… 정의의 불꽃이 깨어났다.","Grrr… the flame of justice wakes."],["악한 기운이 짙다. 태워 주마!","Foul energy! I'll burn it away!"],["사당은 내가 지킨다, 크앙!","I guard the shrine! Roar!"],["해치의 불바다를 보아라!","Behold the sea of flames!"]],"yisunsin":[["신에게는 아직 화살이 남아 있소.","I still have arrows left."],["적장이 나섰다! 침착하게 맞서라!","The enemy leader comes! Stay calm!"],["물러서지 마라! 사당을 지켜라!","Do not retreat! Guard the shrine!"],["모두 쏴라!","All arrows, fire!"]],"eulji":[["적을 유인해 한 번에 무찌르겠소.","Lure them in, crush them at once."],["큰 적일수록 꾀가 통하는 법!","The bigger the foe, the better the trick!"],["진형을 다시 짜라, 사당을 사수하라!","Re-form ranks! Hold the shrine!"],["살수의 물결이여, 휩쓸어라!","Waters of Salsu, sweep them away!"]],"gangamchan":[["귀주의 바람이 다시 분다!","The wind of Guiju blows again!"],["적장의 목은 내가 가져가겠소!","The enemy general is mine!"],["병사들이여, 사당 앞으로!","Soldiers, to the shrine!"],["하늘의 별이 내려온다!","The stars come down!"]],"gumiho":[["후후, 오늘 밤은 사냥하기 좋겠네.","Heh, a fine night for a hunt."],["어머, 덩치 큰 손님이네?","Oh my, a big guest tonight?"],["사당이 흔들려! 여우불아, 막아!","The shrine shakes! Foxfire, block them!"],["여우불의 춤을 보여 줄게.","Watch the foxfire dance."]],"bari":[["저승길에서 돌아온 몸, 두렵지 않아요.","I returned from the underworld. I fear nothing."],["저 원혼도 저승으로 보내 줄게요.","I'll send that spirit to rest too."],["사당을 살려야 해요! 생명수를!","Save the shrine! The water of life!"],["저승꽃이여, 피어라!","Bloom, flowers of the afterlife!"]],"wonhyo":[["마음 하나에 모든 길이 있소.","All paths lie in one mind."],["큰 어둠일수록 깨달음도 크지요.","Great darkness, great awakening."],["서두르지 마시오, 사당을 지키는 게 먼저요.","Calm. First, guard the shrine."],["한마음의 빛으로 비추리라!","The light of One Mind!"]],"jeonwoochi":[["그림 속 병사들도 준비됐소.","My painted soldiers are ready."],["도술 겨루기라면 지지 않지!","I never lose a duel of magic!"],["사당이 위험! 부적을 날려라!","The shrine! Throw the talismans!"],["화중병, 그림에서 나오너라!","Painted army, step out!"]],"samyeong":[["승병들이여, 나라를 구하러 가자.","Warrior monks, let us save the land."],["큰 적이라도 물러서지 않소.","Even a great foe will not move me."],["사당을 지켜라! 염불은 나중에!","Guard the shrine! Prayers can wait!"],["승병들이여, 일어나라!","Monks, rise!"]],"daejanggeum":[["다치면 바로 말씀하세요.","Tell me the moment you are hurt."],["저 놈의 독도 약으로 다스릴게요.","I'll treat even that poison."],["사당이 위험해요, 탕약을 올릴게요!","The shrine! I'll bring the remedy!"],["어의의 탕약, 드세요!","Drink the royal remedy!"]],"sadaham":[["화랑의 칼은 물러서지 않는다!","A Hwarang blade never retreats!"],["큰 적이다! 정면으로 간다!","A big foe! Head on!"],["사당을 지켜라, 화랑의 이름으로!","For the Hwarang, guard the shrine!"],["화랑 검무, 간다!","Hwarang sword dance!"]],"kimchungseon":[["귀순한 칼, 이제 조선을 위해 쓰리라.","My blade now serves Joseon."],["적장의 뒤를 노리겠소.","I'll strike from behind their leader."],["사당 쪽 적부터 베겠소!","I'll cut the ones at the shrine first!"],["귀순의 칼을 받아라!","Taste the blade of loyalty!"]],"jangyeongsil":[["장치 점검 끝, 언제든 가동!","Gadgets checked, ready to go!"],["저 덩치도 계산 안에 있소!","Even that brute is in my plans!"],["사당 수리 장치, 가동!","Shrine repair device, start!"],["자격루의 종이 울린다!","The water clock bell rings!"]],"imugi":[["천 년을 기다린 몸, 오늘도 싸운다.","A thousand years waiting, still I fight."],["여의주의 힘을 보여 주마!","Behold the pearl's power!"],["사당이 무너지면 승천도 없다!","No ascent if the shrine falls!"],["이무기의 숨결!","Breath of the Imugi!"]],"samjoko":[["해가 뜨기 전까지 비추리라.","I will shine until the dawn."],["어둠의 우두머리라… 태양을 받아라!","A lord of darkness? Face the sun!"],["사당을 감싸라, 태양의 날개여!","Wings of the sun, shield the shrine!"],["세 발 까마귀의 빛!","Light of the three-legged crow!"]]};
function heroSay(k, id) { if (!G || !G.comps || !G.comps.length) return; const c = id || (G.comps.find(o => o.active) || G.comps[0]).id; const L = HERO_SAY[c] || HERO_SAY._, l = L[k] || HERO_SAY._[k]; G.bubble = { s: window.IS_EN ? l[1] : l[0], t: 2.6, who: c }; }
const NEM_CH = { 7: { peek: 1 }, 14: { at: 0.3, k: 0.9 }, 22: { at: 0.15, k: 1.15 } };   /* 11-28 시뮬 14장 0/8(마지막 밤 처용 쓰러짐) → 숙적 체력 낮춤 */
const NEM_SAY = {"meet":["크크크… 처용이 깨어났다고? 재미있구나.","Heh heh… Cheoyong has awoken? How amusing."],"again":["또 만났구나, 처용. 이번엔 지난번과 다를 것이다.","We meet again, Cheoyong. This time will be different."],"peek":["오늘은 인사만 하마. 곧 다시 보자, 처용.","Just a greeting today. We will meet soon, Cheoyong."],"r14":["…제법이구나, 처용. 다음엔 살려두지 않겠다!","…Not bad, Cheoyong. Next time I will not spare you!"],"r22":["큭… 또인가. 궁궐에서 기다리마. 그곳이 네 무덤이다!","Tch… again? I wait in the palace. It will be your grave!"]};
function nemA() { const D2 = window.JZD, a = G && G.cfg && G.cfg.act >= 3 ? G.cfg.act : G && G.nm ? 2 : 1; return a > 1 && D2 && D2.NEM_ACT ? D2.NEM_ACT[a] || null : null; }   /* 막마다 숙적: 2막 몽마, 3막 수귀 제독 */
function nemSay(k, t) { const A = nemA(), s = A && A.lines && A.lines[k] ? A.lines[k] : NEM_SAY[k]; if (!s) return; G.title = { s: A ? (window.IS_EN ? A.nameEn : A.name) : window.IS_EN ? 'Yeoksin' : '역신', sub: window.IS_EN ? s[1] : s[0], t: t || 3.2 }; }
function spawnNem(c) {
  const x = G.player.x + rnd(-60, 60), y = Math.max(camTop() + 380, G.player.y - 430);
  const NA = nemA(), NK = NA && NA.key && EN[NA.key] ? NA.key : 'yeoksin';   /* 막마다 숙적 그림(3막 수귀 제독 boss_sugwi) */
  const e = spawnEnemy(NK, x, y, { boss: true }); const NA0 = nemA(), d = EN[NK], sc = ((NA0 && NA0.bh) || 300) / (d.h || 124); if (NA0 && NA0.dk) e.dmgK = (e.dmgK || 1) * NA0.dk; if (NA0 && NA0.ekey && NA0.ekey !== NK && enArt(NA0.ekey)) e.artKey = NA0.ekey;   /* 막 숙적: 화면 키 300~370, 공격 막마다 x1.15, 새 그림 있으면 그것 */
  e.nem = 1; e.sc = sc; e.r = d.r * sc; e.hh = (d.h || 124) * sc; { const A = nemA(); e.nemName = c.peek || G.ch < 22 ? '???' : A ? (window.IS_EN ? A.nameEn : A.name) : (window.IS_EN ? 'Yeoksin' : '역신'); if (A && window.JZD.TINTF) e.tf = window.JZD.TINTF[A.tint]; }
  e.hp = e.max = Math.max(G.lastBossMax || 0, e.max) * (c.k || 1); G.nem = e; G.nemAt = c.at || 0; G.bossRef = e; sfx('nem_in');
  G.flash = { c: '70,0,60', t: 1.3 }; FX.shake = 0.9; FX.ring(e.x, e.y, 320, '170,60,220', 1.0, 14); FX.smoke(e.x, e.y - 40, 16, '50,20,60', 30, 80); sfx('warn'); vib([160, 80, 160]);
  G.banner = { s: (window.IS_EN ? 'NEMESIS! ' : '숙적 난입! ') + e.nemName, t: 2.8, kind: 'boss', sub: window.IS_EN ? 'The shadow behind the plague appears.' : '역병의 배후, 그림자가 모습을 드러냈다.' };
  G.queue.push({ t: 1.6, fn: () => { if (!e.leaving) nemSay(G.ch >= 22 ? 'again' : 'meet', 3); } });
  if (c.peek) { e.peek = 1; e.nemInv = 1; e.peekHold = 1; G.queue.push({ t: 4.8, fn: () => nemRetreat(e) }); }
  return e;
}
function nemRetreat(e) { if (!e || e.leaving) return; e.nemInv = 1; e.leaving = 2.4; G.nemVig = 3; sfx('nem_out'); for (let i = 0; i < 3; i++) G.queue.push({ t: 0.3 + i * 0.45, fn: () => { FX.ring(e.x, e.y - 40, 140 + i * 90, '150,60,220', 0.9, 10); FX.smoke(e.x + rnd(-40, 40), e.y - 50, 10, '60,20,80', 30, 70); } }); G.slowmo = 0.9; G.flash = { c: '30,0,25', t: 1.6 }; FX.shake = 0.6; sfx('nemOut'); nemSay(e.peek ? 'peek' : (G.ch >= 22 ? 'r22' : 'r14'), 3.6); FX.ring(e.x, e.y, 260, '120,40,160', 0.8, 12); }
function finalTick(dt) { const e = G.bossRef; if (!e || e.dead || e.nem || G.ch !== D.CHAPTERS.length) return;
  if (!e.p2 && e.hp <= e.max * 0.5) { e.p2 = 1; e.roarT = 0.8; /* MOT1d5 */ e.nemInv = 1; G.queue.push({ t: 2.2, fn: () => { e.nemInv = 0; } }); e.sc *= 1.2; e.hh *= 1.2; e.r *= 1.2; e.hp = Math.min(e.max, e.hp + e.max * 0.1); e.dmgK = (e.dmgK || 1) * 1.3; e.sp *= 1.2;
    G.slowmo = 1.0; G.flash = { c: '90,0,70', t: 1.8 }; FX.shake = 1; FX.ring(e.x, e.y, 420, '200,60,255', 1.2, 16); FX.smoke(e.x, e.y - 60, 20, '50,10,60', 36, 90); sfx('warn'); vib([200, 100, 200]);
    G.title = { s: G.C.finP2 ? G.C.finP2[window.IS_EN ? 2 : 0] : window.IS_EN ? 'Yeoksin · True Form' : '역신 · 진노의 모습', sub: G.C.finP2 ? G.C.finP2[window.IS_EN ? 3 : 1] : window.IS_EN ? 'Enough games, Cheoyong! Drown in the plague rain!' : '장난은 끝이다, 처용! 역병의 비에 잠겨라!', t: 3.2, big: 1 }; e.rainT = 3; }
  if (e.p2) { e.rainT -= dt; if (e.rainT <= 0) { e.rainT = 6; const p = G.player, sh = G.shrine; for (let i = 0; i < 6; i++) { const tx = (i < 4 ? p.x : sh.x) + rnd(-220, 220), ty = (i < 4 ? p.y : sh.y - 60) + rnd(-160, 120); G.tele.push({ x: tx, y: ty, r: 85, t: 1.1, life: 1.1, c: '150,0,160' }); G.queue.push({ t: 1.1, fn: () => { if (G.pzs) G.pzs.push({ x: tx, y: ty, r: 85, t: 4, life: 4, tick: 0 }); FX.ring(tx, ty, 85, '170,60,220', 0.4, 8); if (Math.hypot(p.x - tx, p.y - ty) < 85) p.hp -= p.max * 0.08; if (Math.hypot(sh.x - tx, sh.y - ty) < 120) sh.hp -= sh.max * 0.03; } }); } } }
}
function nemTick(dt) { const e = G.nem; if (!e) return;
  if (e.leaving) { e.leaving -= dt; e.y -= 40 * dt; if (Math.random() < dt * 20) FX.smoke(e.x + rnd(-60, 60), e.y - rnd(20, 200), 2, '40,20,50', 24, 60);
    if (e.leaving <= 0) { FX.smoke(e.x, e.y - 80, 18, '40,20,50', 34, 90); G.enemies = G.enemies.filter(o => o !== e); G.nem = null; G.nemDone = 1; if (G.bossRef === e) G.bossRef = null;
      if (!e.peek) { G.nemBox = (G.nemBox || 0) + 1; G.gold += 300; G.banner = { s: window.IS_EN ? 'The nemesis fled! +300 coins' : '숙적이 물러났다! 보상 엽전 +300', t: 2.6, kind: 'win' }; G.queue.push({ t: 2.8, fn: () => heroSay(0) }); } }
    return; }
  if (!e.peek && e.hp <= e.max * G.nemAt) { nemRetreat(e); return; }
  if (e.peek) return;
  e.nemT = (e.nemT == null ? 3.5 : e.nemT) - dt;
  if (e.nemT <= 0) { e.nemT = 6.5; e.nemK = (e.nemK || 0) + 1; const p = G.player;
    if (e.nemK % 2) { for (let i = 0; i < 4; i++) spawnEnemy('peasant', e.x + rnd(-140, 140), e.y + rnd(-30, 80), {}); FX.ring(e.x, e.y, 180, '150,40,180', 0.6, 10); }
    else { const zx = p.x, zy = p.y; G.tele.push({ x: zx, y: zy, r: 100, t: 1.1, life: 1.1, c: '130,0,130' }); G.queue.push({ t: 1.1, fn: () => { if (G.pzs) G.pzs.push({ x: zx, y: zy, r: 100, t: 3.5, life: 3.5, tick: 0 }); FX.ring(zx, zy, 100, '150,40,180', 0.5, 10); } }); } }
}
function bossLine(t) { const b = BOSS_LINE[t]; return b ? (window.IS_EN ? b[1] : b[0]) : ''; }
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const $ = id => document.getElementById(id);
const stage = $('stage'), cv = $('cv'); let ctx = cv.getContext('2d');   /* LAG8-let HUD 캐시 때 잠깐 바꿔 그림 */
let K = 1, camX = 0, camY = H - VH, zoom = 1;
const FONT = window.KZ_FONT || '"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';   /* UI1-bf 게임 글꼴(index 의 window.KZ_FONT) */

function fit() { if (window.KZV) { const V = KZV.calc(); W = V.W; VH = V.H; stage.style.width = cv.style.width = W + 'px'; stage.style.height = cv.style.height = VH + 'px'; UI4.dx = Math.round((W - 720) / 2); UI4.t = V.t; UI4.b = VH - 1280 - V.b; } /* UI4-fit */
  const s = Math.min(innerWidth / W, innerHeight / VH);
  stage.style.transform = 'scale(' + s + ')';
  stage.style.left = Math.round((innerWidth - W * s) / 2) + 'px';
  stage.style.top = Math.round((innerHeight - VH * s) / 2) + 'px';
  K = Math.max(1, Math.min((window.KZQ && KZQ.kcap) || 2.5, s * (window.devicePixelRatio || 1), 1800 / Math.max(W, VH))); if (window.KZV) K = Math.max(1, Math.min((window.KZQ && KZQ.kcap) || 2.5, s * (window.devicePixelRatio || 1), 1800 / 1280 * Math.sqrt(720 * 1280 / (W * VH)))); /* UI4-k 화소 수 예산은 예전 720x1280 과 같게 */   /* LAG3-res 긴 변 1800 상한 */   /* 화질 단계별 해상도 상한(실기기 안정성 11-30) */
  cv.width = Math.round(W * K); cv.height = Math.round(VH * K);
}
addEventListener('resize', fit); fit();

/* ---------- 그림 ---------- */
const SPR = {};
/* 크기: 처용 118 기준. 장군형 영웅은 더 크게, 나머지는 처용만큼 */
const HOV = { heojun: 118, player: 118, yisunsin: 136, eulji: 136, gangamchan: 136, kimchungseon: 134, sadaham: 132, jeonwoochi: 118, samyeong: 118, daejanggeum: 116, bari: 116, wonhyo: 118, honggildong: 118, gumiho: 112, dokkaebi: 112, haetae: 100, samjoko: 92, imugi: 125, yeoksin: 124, mudang: 116 };
/* 영웅 초상: 3D 그림이 없을 때 대신 쓴다 */
const PORT = {};
for (const id in COMP) { const im = new Image(); im.onload = () => { PORT[id] = im; }; im.src = 'img/ui/hero_' + id + '.webp?v=' + (id === 'haetae' ? 3 : id === 'jeonwoochi' ? 5 : 4); }
function drawPort(id, x, y, r, ring) { const im = PORT[id]; if (!im) return false; ctx.save(); circle(x, y, r); ctx.clip(); const s = Math.max(r * 2 / im.width, r * 2 / im.height) * 1.15; ctx.drawImage(im, x - im.width * s / 2, y - r - im.height * s * 0.04, im.width * s, im.height * s); ctx.restore(); circle(x, y, r); ctx.strokeStyle = ring || '#ffe08a'; ctx.lineWidth = 3; ctx.stroke(); return true; }
/* 캐릭터 크게(사용자 11-26: 후더덕 대비 처용·영웅이 작아 보임) */ { const CHAR_K = 1.2; for (const k of Object.keys(HOV)) HOV[k] = Math.round(HOV[k] * CHAR_K); HOV.player = Math.round(118 * 1.3); for (const k of ['player_amhaeng', 'player_jeoseung', 'player_gonryong', 'player_janggun', 'player_seonbi', 'player_podo']) HOV[k] = HOV.player; }
/* 처용·영웅 30% 더 크게(사용자 11-27: 병사와 헷갈림, 홍길동 찾기 어려움) */ { for (const k of Object.keys(HOV)) if (k !== 'yeoksin' && k !== 'mudang') HOV[k] = Math.round(HOV[k] * 1.3); }
/* 영웅 크기를 처용과 같게, 장군만 조금 크게(사용자 11-29: 장영실이 작음) */ { const P = HOV.player, GEN = { yisunsin: 1, eulji: 1, gangamchan: 1, kimchungseon: 1 }; for (const id in D.COMP) { if (D.COMP[id].hh) continue; const s = D.COMP[id].spr || id; HOV[s] = Math.round(P * (GEN[id] ? 1.12 : 1)); }   /* hh 있는 영웅(병사 그림 재사용)은 따로 키 */ }
/* 그림 안 몸 비율(ch) 차이 보정: 실제 화면 키를 처용과 맞춤(사용자 11-29: 사다함이 작음). 사다함은 화랑 장수라 1.1배 */ { const VK = { honggildong: 1.07, yisunsin: 1.03, gumiho: 0.93, gangamchan: 0.86, eulji: 1.04, bari: 1.05, jeonwoochi: 1.05, samyeong: 1.03, daejanggeum: 1.08, sadaham: 1.19 * 1.1, jangyeongsil: 1.05 }; for (const id in VK) { const s = (D.COMP[id] && D.COMP[id].spr) || id; if (HOV[s]) HOV[s] = Math.round(HOV[s] * VK[id]); } }
/* SHARP1-va 영웅의 '보이는 크기'(투구·망토·꼬리 포함 화면 속 면적, 걷기·대기 8방향 평균)가 처용보다 크지 않게: 장군 1.15배·그 밖 1.05배 상한(줄이기만, 최대 15%). 12-06 측정 이순신 1.39·을지 1.30·김충선 1.28·도깨비 1.28·전우치 1.23·이무기 1.20 등 */ { const VA = {"dongja":0.983,"yisunsin":0.91,"eulji":0.908,"gumiho":0.98,"bari":0.971,"jeonwoochi":0.925,"samyeong":0.956,"kimchungseon":0.948,"imugi":0.937,"dokkaebi":0.907,"haetae":0.85,"samjoko":0.85}; for (const id in VA) { const s = (D.COMP[id] && D.COMP[id].spr) || id; if (HOV[s] && !(D.COMP[id] && D.COMP[id].hh)) HOV[s] = Math.round(HOV[s] * VA[id]); } }
for (const k in EN) HOV[k] = EN[k].h;
/* SIZE_RATIO(11-25): 후더덕 비율(처용 키 118 = 1) — 탑 약 1.5, 사당 약 2.1, 금광·우물 약 1.2, 성벽 약 0.8 */
Object.assign(HOV, { tower_arrow: 175, tower_fire: 175, tower_talisman: 175, tower_catapult: 150, tur_general: 175, tur_lady: 175, barracks: 170, mine: 140, well: 140, tower_cannon: 100, tower_cannon_barrel: 45, tower_hwacha: 107, tower_hwacha_rack: 58, base: 312, shrine: 312, wall: 95, gate: 185, guard_turtle: 115, guard_phoenix: 120, guard_tiger: 118, guard_dragon: 120 });
function tint(img, col, a) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  return c;
}
/* 영혼 그림: 안은 옅게, 테두리는 밝게 */
function spiritTint(img, col, style) {
  /* 영혼: 몸은 비우고 윤곽선만. 신수마다 선 모양이 다르다 */
  const W0 = img.width, H0 = img.height, c = document.createElement('canvas'); c.width = W0; c.height = H0; const g = c.getContext('2d');
  const mk = fill => { const t = document.createElement('canvas'); t.width = W0; t.height = H0; const x = t.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = fill; x.fillRect(0, 0, W0, H0); return t; };
  const sil = mk('rgb(' + col + ')'), hi = mk('#ffffff');
  const ring = (src, r, n, a, dy) => { g.globalAlpha = a; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2; g.drawImage(src, Math.cos(an) * r, Math.sin(an) * r + (dy || 0)); } g.globalAlpha = 1; };
  const cut = (r) => { const t = document.createElement('canvas'); t.width = W0; t.height = H0; const x = t.getContext('2d'); for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; x.drawImage(img, Math.cos(an) * r, Math.sin(an) * r); } return t; };
  if (style === 'dragon') { /* 물결 이중선 */
    ring(sil, 7, 18, 0.9); g.globalCompositeOperation = 'destination-out'; g.drawImage(cut(4.5), 0, 0); g.globalCompositeOperation = 'source-over';
    ring(sil, 2.2, 12, 1); ring(hi, 1, 8, 0.9);
  } else if (style === 'tiger') { /* 날 선 은빛 선, 군데군데 끊김 */
    ring(hi, 1.3, 10, 1); ring(sil, 2.6, 12, 0.55);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (let y = 0; y < H0; y += 22) for (let x = (y / 22 % 2) * 11; x < W0; x += 46) { g.save(); g.translate(x, y); g.rotate(-0.7); g.fillRect(-2, -9, 4, 18); g.restore(); } g.globalCompositeOperation = 'source-over';
  } else if (style === 'phoenix') { /* 불꽃 선: 위로 일렁이는 테두리 */
    ring(sil, 3, 16, 0.55, -4); ring(sil, 5, 16, 0.3, -9); ring(sil, 2.2, 12, 1); ring(hi, 1.1, 8, 1);
  } else { /* 현무: 두꺼운 선 + 바깥 물결 테두리 */
    ring(sil, 4, 16, 1); ring(hi, 1.3, 8, 0.85);
    const o = document.createElement('canvas'); o.width = W0; o.height = H0; const ox = o.getContext('2d'); for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2; ox.drawImage(sil, Math.cos(an) * 11, Math.sin(an) * 11); } ox.globalCompositeOperation = 'destination-out'; ox.drawImage(cut(9), 0, 0);
    g.globalAlpha = 0.45; g.drawImage(o, 0, 0); g.globalAlpha = 1;
  }
  g.globalCompositeOperation = 'destination-out'; g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-over';
  return c;
}
const SMETA = {}, SLOAD = {};
/* 동작 그림은 처음 쓰일 때 받는다 */
/* LAG9-half 그림 묶음을 실제 그려지는 크기로 줄인 그림으로 바꿔 끼움: 원본(풀면 25MB)이 판마다 40장 넘게, 던전은 층마다 쌓여 폰(특히 카톡 안 브라우저)이 그림을 매 장면 다시 풀며 렉 */
const LOWMEM9 = (() => { try { const u = navigator.userAgent || ''; return /KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(inapp|; wv\)|Line\//i.test(u) || (navigator.deviceMemory && navigator.deviceMemory <= 4); } catch (e) { return false; } })();
let ENH9 = null; function sprS(k, m) { if (!m || !(m.cell >= 256) || ((m.frames || 1) * (m.dirs || 1) < 8 && !m.anims)) return 1; if (m.sh1) return sh1S(k, m); /* SHARP1-s */ if (/^(h_|player)/.test(k) || HOV[k]) return Math.min(1, 0.75 * ui2SK()); /* UI2-lag9 확대한 만큼 덜 줄임 */ if (!ENH9) { ENH9 = {}; try { for (const t in EN) { const kk = EK(t); ENH9[kk] = Math.max(ENH9[kk] || 0, EN[t].h || 0); } } catch (e) {} } const h = ENH9[k] || m.height || 0; return Math.min(1, (h >= 120 ? (LOWMEM9 ? 0.625 : 0.75) : (LOWMEM9 ? 0.5 : 0.625)) * ui2SK()); } /* UI2-lag9b */
/* SHARP1-s2 처용·영웅·보스(manifest sh1, 큰 칸 384~448로 다시 구움): 0.75 고정 줄임 대신 '밤 확대(0.82) x 캔버스 배율 K' 에서 실제로 그려지는 몸 키만큼만 풀어 둠 → 캔버스에서 1:1(늘림 없음). 보스는 몸이 커서 1.25배 늘림까지 허용(메모리). 메모리 적은 폰은 0.8배 */
let HSP1 = null; function sh1H(k) { if (!HSP1) { HSP1 = new Set(); try { for (const id in COMP) HSP1.add(COMP[id].spr || id); } catch (e) {} } if (/^player/.test(k) || HSP1.has(k)) return [HOV[k] || HOV.player || 150, 1]; let h = 0; try { for (const t in EN) { if (EK(t) !== k) continue; const d = EN[t], b = d.h || 100; h = Math.max(h, d.bh ? Math.min(3.6 * b, d.bh) : Math.min(2.9 * b, 290), b * 1.45 * (d.sc || 1)); } } catch (e) {} return [Math.max(h, 300), 1.25]; }
function sh1S(k, m) { const [h, st] = sh1H(k); let z = 1; try { z = K; } catch (e) {} return Math.max(0.3, Math.min(1, h * 0.82 * z * (LOWMEM9 ? 0.8 : 1) / st / (m.cell * (m.ch || 0.62)))); }
let FRN9 = 0, HOTB9 = 0; const HOT9 = new Set(), HOTMAX9 = (LOWMEM9 ? 360 : 600) * 1e6;   /* LAG9-hotdef 지금 그리는 묶음만 줄여 풀어 둔 그림(ImageBitmap)으로, 예산 넘으면 오래 안 쓴 것부터 놓음 */
function hot9(h, S) { const im = h.img; if (!S || !im || !im.width) return im; h.__lt = FRN9; if (h.bm) return h.bm; if (!h.__bq && typeof createImageBitmap === 'function' && LD2.bmOk()) { /* LD2-bmq 첫 판 그림 받는 동안엔 풀어 둔 그림 만들기 쉼, 그 뒤 0.12초에 1장 */ h.__bq = 1; try { const w = Math.round(im.width * S), hh = Math.round(im.height * S); (S >= 0.999 ? createImageBitmap(im) : createImageBitmap(im, { resizeWidth: w, resizeHeight: hh, resizeQuality: 'high' })) /* LD2-bm 작은 그림은 줄이기 없이 */.then(b => { if (h.img !== im || b.width !== w) { h.__bq = 2; try { b.close(); } catch (e) {} return; } h.__bq = 0; b.__s = S * (im.__s || 1); /* LD2-hots 작은 그림의 칸 배율 */ h.bm = b; h.__bb = w * hh * 4; HOTB9 += h.__bb; HOT9.add(h); trim9(); }, () => { h.__bq = 2; }); } catch (e) { h.__bq = 2; } } return im; }
function trim9() { if (HOTB9 <= HOTMAX9) return; const arr = [...HOT9].sort((a, b) => a.__lt - b.__lt); for (const h of arr) { if (HOTB9 <= HOTMAX9 * 0.85 || h.__lt >= FRN9 - 30) break; try { h.bm.close(); } catch (e) {} HOTB9 -= h.__bb; h.bm = null; HOT9.delete(h); } } window.__kzHot9 = () => [HOT9.size, Math.round(HOTB9 / 1e6)];
/* LD5-bm 로딩 5차(12-02): 받은 그림을 파일(Blob)에서 createImageBitmap 으로 화면 뒤 스레드에서 풀고 줄여 둠. 전엔 첫 그리기 때 메인 스레드가 큰 그림을 다시 풀어(CPU 4배 폰 기준 약 3~4초) 첫 판 준비가 늦고, 준비 뒤엔 그림마다 0.12초 간격으로 메인 스레드에서 만들어 렉. 타이틀 동안 받은 첫 밤 그림도 여기서 미리 풀림. 긴급: 주소 ?nold5=1 */
const LD5 = { on: typeof createImageBitmap === 'function' && typeof fetch === 'function' && !/[?&]nold5=1/.test(location.search), n: 0, ok: 0, ms: 0, L: [] }; window.__kzLd5 = () => Object.assign({}, LD5);
/* LD5-w 일꾼 스레드(Worker)에서 받기(디스크 캐시)·풀기·줄이기까지 하고 다 된 그림만 넘겨받음: CPU 가 느린 폰에서 메인 스레드가 바빠도 안 밀림. 안 되면 메인 쪽 fetch 로. 끄기 ?ld5w=0 */
const W5 = (() => { try { if (!LD5.on || typeof Worker !== 'function' || /[?&]ld5w=0/.test(location.search)) return null; const code = 'onmessage=function(e){var d=e.data;fetch(d.u,{cache:"force-cache"}).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){return createImageBitmap(b,d.w?{resizeWidth:d.w,resizeHeight:d.h,resizeQuality:"high"}:{})}).then(function(bm){postMessage({id:d.id,b:bm},[bm])},function(){postMessage({id:d.id})})}'; const wk = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))); const cb = {}; let id = 0, dead = false; wk.onmessage = e => { const f = cb[e.data.id]; delete cb[e.data.id]; if (f) f(e.data.b); }; wk.onerror = () => { dead = true; for (const k in cb) { cb[k](null); delete cb[k]; } }; return { go: (u, w, h) => dead ? Promise.reject(0) : new Promise((ok, no) => { const i = ++id; cb[i] = b => b ? ok(b) : no(0); wk.postMessage({ id: i, u, w, h }); }) }; } catch (e) { return null; } })();
function bm5(h, S, im) { if (!LD5.on || !h || !S || h.bm || h.__bq || !im || !im.naturalWidth) return; const u = im.currentSrc || im.src; if (!u || /^(data|blob):/.test(u)) return; h.__bq = 3; LD5.n++; const t0 = performance.now(), w = Math.round(im.naturalWidth * S), hh = Math.round(im.naturalHeight * S);
  h.__b5t = t0; let tf = 0; const mainP = () => fetch(u, { cache: 'force-cache' }).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(bl => { tf = performance.now(); return createImageBitmap(bl, S >= 0.999 ? {} : { resizeWidth: w, resizeHeight: hh, resizeQuality: 'high' }); }); (W5 ? W5.go(u, S >= 0.999 ? 0 : w, hh).then(b => { tf = -1; return b; }, mainP) : mainP()).then(b => { if (h.img !== im || b.width !== w || h.bm) { h.__bq = 0; try { b.close(); } catch (e) {} return; } h.__bq = 0; b.__s = S * (im.__s || 1); h.bm = b; h.__bb = w * hh * 4; h.__lt = FRN9; HOTB9 += h.__bb; HOT9.add(h); trim9(); LD5.ok++; const tn = performance.now(); LD5.ms = Math.max(LD5.ms, Math.round(tn - t0)); if (LD5.L.length < 40) LD5.L.push([u.split('/').pop().split('?')[0], Math.round(t0), Math.round(tf - t0), Math.round(tn - t0)]); }, () => { h.__bq = 0; }); }
function needAnim(sp, ak) { if (!sp.anims || !sp.anims[ak] || sp.A[ak] || sp.AL[ak]) return; sp.AL[ak] = 1; const a = sp.anims[ak]; if (sp.img && sp.img.complete && sp.img.naturalWidth && !(sp.__big && sp.img.__s) /* SHARP1-na */ && (ldS(sp) && a.s ? a.s : a.src) === (ldS(sp) ? sp.s : sp.src)) { sp.A[ak] = Object.assign({ img: sp.img }, a); bm5(sp.A[ak], sp.__S, sp.img); /* LD5-bm2 */ return; } /* LD2-same 걷기 = 기본 그림과 같은 파일이면 다시 받지·풀지 않음 */ const ai = new Image(); ai.onload = () => { const f2 = () => { sp.A[ak] = Object.assign({ img: ai }, a); bm5(sp.A[ak], sp.__S, ai); /* LD5-bm3 */ }; if (ai.decode && !(LD5.on && W5)) ai.decode().then(f2, f2); else f2(); }; /* LD5-nodec2 */ const sm = ldS(sp) && a.s; if (sm) ai.__s = sp.ss; ai.src = 'sprites/' + (sm ? a.s : a.src) + (sp.v ? '?v=' + sp.v : ''); /* LD2-srca */ }
function need(k) { if (SPR[k] || SLOAD[k] || !SMETA[k]) return; SLOAD[k] = 1; addSprite(k, SMETA[k]); }
/* LD2-q 로딩 2차(12-02): 새 이용자 첫 전투가 느린 4G 110초 → 첫 판(첫 밤)에 실제 나오는 그림만 먼저. 받기 줄은 index 머리 window.__ld2(우선순위 0 첫 판 캐릭터 → 1 시설·영웅 얼굴 → 2 동작·기술·효과 → 3 이번 판 다른 밤 적 → 4 나머지, 동시 4개, 밤 전투 중 뒷순위는 1개).
   작은 전송용 그림: manifest 의 ss(줄인 배율)·s(파일 이름) 가 있으면 _s.webp 를 받고 im.__s 로 칸 크기를 맞춤(화면 크기 같음, LAG9 가 어차피 이 크기로 줄여 쓰던 것). ?ldhi=1 이면 원본. 준비 완료 뒤 배경음 받기 */
function ldS(m) { return !!(m && m.ss && m.s && !m.__big && !/[?&]ldhi=1/.test(location.search)); } /* SHARP1-ld 큰 그림으로 바꾼 뒤엔 작은 그림 안 받음 */
const LD2 = (() => { const L = window.__ld2 || null, o = { L, miss: 0, amiss: 0, lastMiss: 0, coreSet: 0, readyAt: 0, t0: 0, mk0: new Set() };
  o.f = (k, a) => { const m = SMETA[k]; if (!m) return null; const x = a ? (m.anims && m.anims[a]) : m; if (!x) return null; return 'sprites/' + (ldS(m) && x.s ? x.s : x.src); };
  o.boost = (list, p) => { try { if (L && L.boost) L.boost(list.filter(Boolean), p); } catch (e) {} };
  o.base0 = () => { const ks = Object.keys(SMETA); o.boost(ks.filter(k => /^(player|base|shrine|build_pad|barracks|well|mine|tower_arrow)$|^guard_/.test(k)).map(k => o.f(k)), 1); o.boost(ks.filter(k => /^(wall|gate|tower_|tur_|cannon_head|hwacha_head|barricade)/.test(k)).map(k => o.f(k)), 2); };
  o.plan = (N0, cfg, PKEY) => { o.coreSet = 1; o.readyAt = 0; o.t0 = performance.now(); o.lastMiss = 0; o.mk0.clear(); if (L) { L.hold = 1; L.bg = false; L.busy = () => !!(G && G.phase === 'night'); }
    const ty = n => { const s = new Set(); if (n) [n.base, n.eliteType, n.boss, ...(n.allow || []), ...Object.keys(n.mix || {})].forEach(t => { if (t && EN[t]) s.add(EK(t)); }); return [...s]; };
    const ty0 = n => ty(n && Object.assign({}, n, { eliteType: null, boss: null })); /* 정예·우두머리는 밤 끝 무렵 → 2순위 */
    const k0 = [PKEY, ...((cfg.companions || []).map(id => COMP[id] && COMP[id].spr).filter(Boolean)), ...ty0(N0 && N0[0])];
    o.boost(ty(N0 && N0[0]).map(k => o.f(k)), 2);
    o.boost(k0.map(k => o.f(k)), 0); o.boost((cfg.companions || []).map(id => 'img/ui/hero_' + id + '.webp'), 1);
    o.A1 = [].concat(...k0.map(k => ['atk', 'idle'].map(a => o.f(k, a)))).filter(Boolean); o.A2 = [].concat(...k0.map(k => ['hit', 'die'].map(a => o.f(k, a)))).filter(Boolean); o.nA = 0; o.boost(o.A1, 2); o.boost(o.A2, 3); /* LD5-anim 동작별 받기: 첫 밤에 바로 쓰는 공격·대기는 준비 직후 맨 앞(1.5), 맞기·쓰러짐은 첫 밤 시작 뒤(1.7). 아직 없으면 걷기로, 쓰러짐은 넘어지며 흐려지는 그리기로 대신(기존) */
    (N0 || []).slice(1).forEach(n => o.boost(ty(n).map(k => o.f(k)), 3));
    setTimeout(() => { try { if (G) o.boost([...new Set((G.allies || []).map(x => x && x.type))].map(k => o.f(k)), 0); } catch (e) {} }, 0); /* 처음 서 있는 병사(병영) */
    setTimeout(() => { if (L && !o.readyAt) L.bg = true; }, 45000); };
  o.pre1 = () => { try { const sv = JSON.parse(localStorage.getItem('jz_save') || 'null'); if (sv && ((sv.plays | 0) > 0 || sv.seenOp)) return; const N = D.nightsOf(1), n = (N && N[0]) || {}; const ks = ['player', ...['honggildong', 'dokkaebi'].map(id => (COMP[id] && COMP[id].spr) || id), 's_archer', ...[n.base, ...(n.allow || []), ...Object.keys(n.mix || {})].filter(t => t && EN[t]).map(t => EK(t))].filter(k => SMETA[k]); o.boost(ks.map(k => o.f(k)), 0); ks.forEach(k => need(k)); o.boost(['img/ui/hero_honggildong.webp', 'img/ui/hero_dokkaebi.webp'], 1); /* LD3-face 첫 방문: 체험 영웅 얼굴도 타이틀 동안 */ } catch (e) {} }; /* 첫 방문(저장 없음): 1장 첫 밤 캐릭터(처용·체험 영웅 홍길동·도깨비·병영 궁수·1장 적)를 타이틀 화면 동안 미리 */
  o.mk = k => { if (!SMETA[k]) return; if (G && (G.phase === 'night' || G.phase === 'day')) { o.miss++; o.lastMiss = performance.now(); o.lastK = k; const mt = o.mt = o.mt || {}; mt[k] = mt[k] || [Math.round(o.lastMiss), 0]; mt[k][1] = Math.round(o.lastMiss); } if (!o.mk0.has(k)) { o.mk0.add(k); o.boost([o.f(k)], 0); } };
  o.ma = (k, a) => { o.amiss++; const q = k + '|' + a + (o.readyAt ? '|r' : ''); if (!o.mk0.has(q)) { o.mk0.add(q); o.boost([o.f(k, a)], o.readyAt ? 1.6 : 2); } }; /* LD5-anim3 놀이 중 필요한데 아직 없는 동작은 바로 다음 차례 */ /* 동작 그림은 걷기로 대신 그려지므로 준비 조건에서 뺌 */
  o.ph = (k, x, y, h) => { if (!SMETA[k] || !ctx) return false; const t = performance.now() / 1000; h = h || 80; ctx.save(); ctx.globalAlpha = 0.32; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y, h * 0.26, h * 0.08, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 0.2; ctx.beginPath(); ctx.ellipse(x, y - h * 0.42, h * 0.19, h * 0.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 0.8; ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = Math.max(2, h * 0.035); ctx.beginPath(); ctx.arc(x, y - h * 0.45, h * 0.1, t * 5, t * 5 + 4.2); ctx.stroke(); ctx.restore(); return true; };
  o.audio = () => setTimeout(() => { try { for (const k of ['kz2_day', 'kz3_night']) { const a = BGM[k]; if (a && a.paused && a.preload !== 'auto') { a.preload = 'auto'; if (a.readyState === 0) a.load(); } } } catch (e) {} }, 2500);
  o.bmT = 0; o.bmOk = () => { const n = performance.now(); if (o.coreSet && !o.readyAt && n - o.t0 < 30000) return false; if (n - o.bmT < 120) return false; o.bmT = n; return true; };
  o.waitBgm = () => !!(G && o.coreSet && !o.readyAt && performance.now() - o.t0 < 45000);
  setInterval(() => { if (o.readyAt || !o.coreSet || !G) return; if (L && L.left && L.left(1) > 0) return; if (performance.now() - o.lastMiss < 800) return; o.readyAt = performance.now(); if (L) L.bg = true; o.boost(o.A1 || [], 1.5); /* LD5-anim1 */ o.audio(); }, 200);
  setInterval(() => { if (!o.nA && o.readyAt && G && G.phase === 'night') { o.nA = 1; o.boost(o.A2 || [], 1.7); } }, 500); /* LD5-anim2 첫 밤 시작 뒤 맞기·쓰러짐 */
  window.__kzLd2 = () => ({ ready: !!o.readyAt, readyAt: Math.round(o.readyAt), t0: Math.round(o.t0), miss: o.miss, amiss: o.amiss, q: L ? L.Q.length : -1, left1: L && L.left ? L.left(1) : -1, run: L ? L.run : -1, fin: L ? L.fin : -1, bg: L ? !!L.bg : null, lastK: o.lastK || '', mt: o.mt || {}, mk: [...o.mk0].slice(0, 40) });
  return o; })();
/* SHARP1-up 처용·영웅·보스: 첫 판은 작은 그림(_s, 옛 파일 크기 이하)으로 먼저 → 첫 판 준비 1.5초 뒤부터 그려지는 크기에 모자라면 큰 그림을 한 장씩 받아 풀어 둔 뒤 바꿔 끼움(받는 동안 작은 그림 그대로, 깜빡임·위치 변화 없음 — 칸 비율·발 위치 같음). 끄기 ?nosh1=1 */
const SH1 = { on: !/[?&]nosh1=1/.test(location.search), busy: 0, n: 0, L: [] }; window.__kzSh1 = () => ({ n: SH1.n, busy: SH1.busy, L: SH1.L.slice(-16) });
function sh1Swap(sp, h, a, done) { const S = sp.__S, im = new Image(); let ok = 0; const end = () => { if (!ok) { ok = 1; done(); } }; setTimeout(end, 60000); im.onload = () => { const w = Math.round(im.naturalWidth * S), hh = Math.round(im.naturalHeight * S); const fin = b => { if (!b || !b.width) return end(); const old = h.img; if (h.bm) { try { h.bm.close(); } catch (e) {} HOTB9 -= h.__bb || 0; HOT9.delete(h); } b.__s = S; h.img = im; h.bm = b; h.__bb = w * hh * 4; h.__lt = FRN9; h.__S9 = S; h.__bq = 0; HOTB9 += h.__bb; HOT9.add(h); if (sp.img === old) { if (sp.bm) { try { sp.bm.close(); } catch (e) {} HOTB9 -= sp.__bb || 0; HOT9.delete(sp); sp.bm = null; } sp.img = im; sp.__S9 = 0; } trim9(); SH1.n++; end(); }; const fb = () => createImageBitmap(im, S >= 0.999 ? {} : { resizeWidth: w, resizeHeight: hh, resizeQuality: 'high' }).then(fin, end); (W5 ? W5.go(im.src, S >= 0.999 ? 0 : w, hh).then(fin, fb) : fb()); }; im.onerror = end; LD2.boost(['sprites/' + a.src], 2); /* 받기 줄 2순위(동작 그림과 같음) */ im.src = 'sprites/' + a.src + (sp.v ? '?v=' + sp.v : ''); }
setInterval(() => { if (!SH1.on || SH1.busy || !LD2.readyAt || performance.now() - LD2.readyAt < 1500) return; for (const k in SPR) { const sp = SPR[k]; if (!sp || !sp.sh1 || !sp.A || sp.__big === 2) continue; if (!sp.__big) { if (!ldS(sp)) { sp.__big = 2; continue; } const nd = sprS(k, sp); if (nd <= sp.ss * 1.05) { sp.__big = 2; continue; } for (const h of [sp, ...Object.values(sp.A)]) if (h && h.img && h.img.__s && !h.__S9) h.__S9 = sp.__S; sp.__big = 1; sp.__S = nd; } const ak = Object.keys(sp.A).find(a => { const h = sp.A[a]; return h && h.img && h.img.__s && !h.__sh1 && sp.anims[a]; }); if (!ak) continue; const h = sp.A[ak]; h.__sh1 = 1; SH1.busy = 1; if (SH1.L.length < 60) SH1.L.push(k + '|' + ak); sh1Swap(sp, h, sp.anims[ak], () => { SH1.busy = 0; }); return; } }, 400);
/* 판 시작 전(낮) 이 판 적·영웅 그림을 미리 받고 풀어 두고, 색 바꾼 그림·피격 흰 그림을 조금씩 미리 만든다(점검 11-30: 첫 등장 멈칫 줄이기) */
function warmStage(pass) { try { if (!G || !G.nights) return; const D2 = window.JZD, types = new Set(); for (const n of G.nights) [n.base, n.eliteType, n.boss, ...(n.allow || []), ...Object.keys(n.mix || {})].forEach(t => t && EN[t] && types.add(t)); const keys = new Set([...types].map(t => EK(t))); for (const id of (G.cfg && G.cfg.companions) || []) if (COMP[id] && COMP[id].spr) keys.add(COMP[id].spr); if (pass === 1) { for (const k of keys) need(k); setTimeout(() => { for (const k of keys) { const sp = SPR[k]; if (sp && sp.anims) for (const a of ['walk', 'atk', 'hit', 'die']) needAnim(sp, a); } }, 300); return; } const a = curAct(), V = D2 && D2.VARIANT ? D2.VARIANT[a] : null; const vtfs = V ? (V.chaos ? VAR_TF10.map(k => D2.VARIANT[k] && D2.VARIANT[k].tf) : [V.tf]) : []; const ctf = G.C && G.C.tint && D2.TINTF ? D2.TINTF[G.C.tint] : null; const jobs = []; for (const t of types) { const sp = SPR[EK(t)]; if (!sp) continue; const ims = [sp.img]; if (sp.A) for (const an of ['walk', 'atk', 'hit', 'die']) if (sp.A[an] && sp.A[an].img) ims.push(sp.A[an].img); const tfs = [...new Set([enTF(t), ...vtfs, (!vtfs.length && !enArt(t)) ? ctf : null].filter(Boolean))]; ims.forEach((im, j) => { jobs.push([im, 'dec']);  }); } for (const k of keys) { const sp = SPR[k]; if (sp && !types.has(k) && sp.img) jobs.push([sp.img, 'dec']); } let i = 0; const step = () => { if (!G || G.phase !== 'day') return; const t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 6) { const [im, w] = jobs[i++]; if (!im || !im.width) continue; try { if (w === 'dec') { if (im.decode && !im.__dec) { im.__dec = 1; im.decode().catch(() => {}); } } else if (w === 'white' || w === 'dark') { im.__t = im.__t || {}; if (!im.__t[w]) im.__t[w] = w === 'white' ? tint(im, '#fff', 0.85) : tint(im, '#000', 0.9); } else { im.__f = im.__f || {}; if (!im.__f[w]) { const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const c2 = cv.getContext('2d'); c2.filter = w; c2.drawImage(im, 0, 0); im.__f[w] = cv; } } } catch (e) {} } if (i < jobs.length) setTimeout(step, 40); }; step(); } catch (e) {} }
/* 칸 단위 색 바꾸기 캐시(점검 11-30): 큰 그림 전체를 바꾸지 않고 지금 그리는 한 칸만 */
const CELLC = new Map(); let CELLN = 0;
const KZP = window.__kzPerf = window.__kzPerf || { calls: 0, miss: 0, skip: 0 }; let CELLT = 0, CELLB = 0;   /* LAG5-budget */
function cellFx(src, f, row, cell, mode, tf, force, ce, ceh) {   /* CLIP1-ce ce·ceh = 그림에서 잰 실제 칸(없으면 cell) */   /* LAG9-force */ if (!src.__cid) src.__cid = ++CELLN; KZP.calls++; const k = src.__cid + '|' + f + '|' + row + '|' + (mode || '') + '|' + (tf || ''); let c = CELLC.get(k); if (c) { CELLC.delete(k); CELLC.set(k, c); return c; } { const nw = performance.now(); if (nw - CELLT > 16) { CELLT = nw; CELLB = 0; } if (CELLB >= (G && G.low ? 2 : 4) && !force) { KZP.skip++; return null; }   /* LAG9-force2 */ CELLB++; KZP.miss++; } try { c = document.createElement('canvas'); c.width = cell; c.height = cell; const g = c.getContext('2d'); if (tf) g.filter = tf; { const e9 = ce || cell, e9h = ceh || e9; g.drawImage(src, f * e9, row * e9h, e9, e9h, 0, 0, cell, cell); } g.filter = 'none'; if (mode) { const T = mode === 'stone' ? ['#7d7a74', 0.62] : mode === 'white' ? ['#fff', 0.85] : mode === 'ice' ? ['rgb(140,215,255)', 0.55] : ['#000', 0.9]; g.globalCompositeOperation = 'source-atop'; g.globalAlpha = T[1]; g.fillStyle = T[0]; g.fillRect(0, 0, cell, cell); } } catch (e) { return null; } CELLC.set(k, c); if (CELLC.size > 420) CELLC.delete(CELLC.keys().next().value); return c; }   /* LAG5-cap */
function preload(keys, anims) { for (const k of keys) { need(k); } setTimeout(() => { for (const k of keys) { const sp = SPR[k]; if (sp && sp.anims) for (const a of (anims || Object.keys(sp.anims))) needAnim(sp, a); } }, 400); }
function addSprite(k, m) {
  const im = new Image();
  if (m.anims) { m = Object.assign({}, m, { A: {}, AL: {} }); }
  { const sm = ldS(m), S9 = sprS(k, m) / (sm ? m.ss : 1); if (S9 < 1 || sm) m = Object.assign({}, m, { __S: Math.min(1, S9) }); }   /* LAG9-halfm */ /* LD2-halfs 작은 그림이면 남은 배율만 */
  const fin2 = () => { SPR[k] = Object.assign({ img: im }, m); if (k === 'wall') ART = true; if (!m.anims) bm5(SPR[k], m.__S, im); else if (m.anims.walk) needAnim(SPR[k], 'walk'); /* LD5-bm1 동작 있는 그림은 걷기(대개 같은 파일)를 바로 만들어 받자마자 뒤에서 풀기 */ }; im.onload = () => { if (im.decode && !(LD5.on && W5)) im.decode().then(fin2, fin2); else fin2(); }; /* LD5-nodec 일꾼 스레드가 풀 거라 그림 요소 풀기(두 번 풀기) 생략 */ /* LD2-dec 그림 풀기를 화면 뒤 스레드에서 끝낸 뒤 쓰기(느린 폰 첫 그리기 멈칫·받기 지연 줄임) */   /* LAG9-notint 흰/얼음/어둠 통그림 3벌은 쓰는 곳이 없어 안 만듦 */
  { const sm = ldS(m); if (sm) im.__s = m.ss; im.src = 'sprites/' + (sm ? m.s : m.src) + (m.v ? '?v=' + m.v : ''); }   /* LD2-srcs 작은 전송용 그림 */
}
let ART = false;
const CQ2 = (() => { try { const q = location.search; if (/[?&]cq=1/.test(q)) localStorage.setItem('kz_cq', '1'); else if (/[?&]cq=0/.test(q)) localStorage.setItem('kz_cq', '0'); return localStorage.getItem('kz_cq') !== '0'; } catch (e) { return !/[?&]cq=0/.test(location.search); } })(); /* MX1-on 새 그림(Mixamo 동작·툰) 기본 켬, ?cq=0 이면 옛 그림 */ /* CQ2-sw 캐릭터 품질 시험 스위치: 켜면 manifest 의 cq 칸(새로 구운 그림, 이름 뒤 _cq)을 씀. 기본은 옛 그림 */
const cq2m = m => { const o = Object.assign({}, m, m.cq); delete o.cq; return o; }; window.__kzCQ = CQ2; /* CQ2-m */
(function loadSprites() {
  const MAN = Object.assign({}, window.MANIFEST || {});
  const CORE = /^(player$|wall|gate|base|shrine|build_pad|barracks|well|mine|tower_|tur_|guard_|cannon_head|hwacha_head|barricade)/;
  const go = () => { for (const k in MAN) { SMETA[k] = CQ2 && MAN[k] && MAN[k].cq ? cq2m(MAN[k]) : MAN[k]; /* CQ2-use */ if (CORE.test(k)) need(k); }   /* LAG9-core 처용 옷은 입은 것만(판 시작 때 need(PKEY)) */ try { LD2.base0(); LD2.pre1(); } catch (e) {} /* LD2-core0 처용·시설은 1순위, 다른 시설은 2순위, 첫 방문은 1장 첫 밤 캐릭터도 미리 */ setTimeout(() => { const sp = SPR.player; if (sp) for (const a of ['walk', 'idle', 'atk', 'hit']) needAnim(sp, a); }, 300); };
  try { const fm = () => fetch('sprites/manifest.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null); (window.__kzManP ? window.__kzManP.then(m => m || fm()) : fm()).then(m => { if (m) Object.assign(MAN, m); go(); }).catch(go); } catch (e) { go(); } /* LD3-man index 머리에서 미리 받아 둔 그림 목록을 씀(그림 받기 시작이 약 1초 빨라짐), 실패면 다시 받기 */
})();
/* 화면 방향(라디안) -> 8방향 행: 0 아래 1 왼아래 2 왼 3 왼위 4 위 5 오른위 6 오른 7 오른아래 */
function dirH(m, a) { const nd = dir8(a); if (!m || !G) return nd; if (m.dq == null || G.t < (m.dqT || 0) - 1) { m.dq = nd; m.dqT = G.t; return nd; } if (nd === m.dq) { m.dqT = G.t; return nd; } const cc = (m.dq * 45 + 90) * Math.PI / 180, df = Math.atan2(Math.sin(a - cc), Math.cos(a - cc)); if (Math.abs(df) > 0.55 || G.t - m.dqT > 0.25) { m.dq = nd; m.dqT = G.t; } return m.dq; } /* IDL1b 방향 여유 */
const dir8 = a => ((Math.round((a * 180 / Math.PI - 90) / 45) % 8) + 8) % 8;
/* 동작 개편(사용자 11-30: 영웅 동작 상업 수준) — 걸음은 실제 이동 거리로, 방향은 부드럽게 돌기, 대기 숨쉬기, 공격 예비 동작 */
function mo(e, ax, ay, tgtAng, h) {
  const m = e.__mo || (e.__mo = { px: ax, py: ay, ph: Math.random() * 8, ang: tgtAng == null ? Math.PI / 2 : tgtAng, t: G.t, hurt: 0 });
  const dt = Math.min(0.1, Math.max(0, G.t - m.t)); m.t = G.t;
  const d = Math.hypot(ax - m.px, ay - m.py); m.px = ax; m.py = ay;
  { const rn = performance.now(), rdt = Math.min(0.1, Math.max(0, (rn - (m.rt || rn)) / 1000)); m.rt = rn; if (d < 60) m.ph += Math.min(d / Math.max(10, (h || 110) * 0.18), rdt * 10.4 + 0.02); }   /* MV2a 움직임 품질(11-30): 걸음 8칸 한 주기 = 키의 1.44배, 실제 시간 초당 1.3주기 상한(파닥거림 방지) */
  m.spd = d / Math.max(1e-3, dt);
  if (dt > 0) { m.vs = (m.vs || 0) * 0.82 + Math.min(600, m.spd) * 0.18; m.wk = m.wk ? m.vs > 5 : m.vs > 12; }   /* DF1-vs 실제 속도(부드럽게) + 걷기 판정 되돌림 여유 */
  if (tgtAng != null) { let df = tgtAng - m.ang; df = Math.atan2(Math.sin(df), Math.cos(df)); const st = Math.min(1, dt * 16); m.ang += Math.abs(df) > 2.6 ? df : df * st; }
  return m;
}
const IDW = {"player":"11111111","dokkaebi":"00111111","zdog":"33113311","zrat":"11111111","zcrow":"33333333","zboar":"00000000","zox":"00000000","ztiger":"21111111","haetae":"33333333","yisunsin":"00111000","eulji":"11011011","wonhyo":"11111111","gangamchan":"11111111","honggildong":"11110001","gumiho":"11111111","kimchungseon":"01110001","bari":"10010011","zsword":"33333333","sadaham":"00000000","imugi":"01000110","daejanggeum":"11011111","jeonwoochi":"11111111","yeoksin":"00000000","mudang":"30113011","sp_dragon":"00000000","sp_tiger":"10000000","sp_phoenix":"00111110","sp_turtle":"33333333","s_sword":"11111111","s_spear":"00000001","s_geuk":"11111111","s_archer":"11111111","s_monk":"01110111","s_taoist":"01110010","samyeong":"01110111","s_cavalry":"11112100","s_crossbow":"11111111","s_gun":"11111111","player_amhaeng":"11111111","player_jeoseung":"11111111","player_gonryong":"11111111","player_janggun":"11111111","bulgasari":"13333333","jangsanbeom":"12033333","jangyeongsil":"10111110","player_seonbi":"11111111","player_podo":"11111111","wb_stone":"30333333","wb_fire":"11111111","wb_plague":"11111111","zsiege":"11010000","zbomb":"11111111","zshield":"11111111","znest":"11111111","zplague":"00010101","xlooter":"11111111","byeomra":"10110111","bdokryong":"13331101","bdukkeobi":"13333330","bheukryong":"01011010","nb_stone":"30000000","nb_wolf":"33003333","nb_lich":"33333333","nb_warlock":"33333333","nb_goblin":"33333333","nb_obsidian":"33333333","nb_crystal":"33333333","nb_verdant":"30333333","nb_orc":"33333333","h_podol":"33333333","h_dongja":"33333333","h_bobusang":"33333333","nb_cwolf":"33033333","h_posu":"01111111","h_dosa":"33333333","h_gwangdae":"33333333","nb_haetae":"30333333","nb_samjoko":"40000000","nb_haetaed":"30333333","h_daejang":"11111111","h_aegiho":"33333230","h_jindo":"33333333","h_kkachi":"30333311","h_haenyeo":"33333333","h_sumunjang":"11111111","h_hwawon":"01110111","h_uibyeong":"11111111","h_heojun":"01110111"}; /* MOT1-idw 대기 칸 중 몸이 돌지 않는 범위(0번 칸 기준 ±k, 방향 8개별) — 칸 분석(겹침 0.85 이상·중심 1/64 이내) */
const MQ = { zdog: 1, zrat: 1, zcrow: 1, zboar: 1, zox: 1, ztiger: 1, zbear: 1, nb_wolf: 1, nb_cwolf: 1, jangsanbeom: 1, bulgasari: 1, sp_tiger: 1 }; /* MOT1-mq 네발 짐승: 보폭이 김 */
function motSc(e) { const t = e.sc || 1; if (e.__ds == null || Math.abs(e.__ds - t) > t * 0.5) e.__ds = t; e.__ds += (t - e.__ds) * 0.08; return e.__ds; } /* MOT1-sc 분노·2단계로 커질 때 한 번에 튀지 않고 부풀기 */
function motEn(e, x, y) { let dx = 0, dy = 0, kx = 1, ky = 1; const H = (e.hh || 80) / 100;   /* MOT1-en 몸으로 보이는 예비동작: 내려찍기·돌진·포효·등장 */
  if (e.slamT > 0) { const q = 1 - e.slamT / 0.85; if (q < 0.78) { const u = q / 0.78; ky = 1 + 0.12 * u; kx = 1 - 0.05 * u; dy = -12 * u * H; dx = Math.sin(G.t * 55) * 1.6 * u; } else { const u = (q - 0.78) / 0.22; ky = 1.12 - 0.27 * u; kx = 0.95 + 0.17 * u; dy = -12 * (1 - u) * H; } if (!G.low) glowL(x, y - e.hh * 0.5, e.hh * (0.55 + 0.25 * q), '255,70,30', 0.12 + 0.38 * q); }
  else if (e.tele > 0) { const q = 1 - e.tele / (e.teleMax || 0.7), u = Math.min(1, q * 2.2); ky = 1 - 0.08 * u; kx = 1 + 0.06 * u; dx = -Math.cos(e.ca || 0) * 9 * u + Math.sin(G.t * 60) * 1.4 * q; dy = -Math.sin(e.ca || 0) * 5 * u; if (!G.low) glowL(x, y - e.hh * 0.5, e.hh * 0.6, '255,60,40', 0.1 + 0.3 * q); }
  else if (e.chg > 0) { kx = 1.07; ky = 0.94; }
  if (e.roarT > 0) { e.roarT -= 1 / 60; const u = Math.sin(Math.max(0, 1 - e.roarT / 0.8) * Math.PI); dx += Math.sin(G.t * 70) * 2.6 * u; ky *= 1 + 0.06 * u; kx *= 1 + 0.03 * u; }
  if (e.entT > 0) { e.entT -= 1 / 60; const q = 1 - Math.max(0, e.entT) / 0.9; if (q < 0.68) { const u = q / 0.68; dy -= (1 - u) * (1 - u) * 150; ky *= 1 + 0.1 * (1 - u); kx *= 1 - 0.05 * (1 - u); } else { const u = Math.sin((q - 0.68) / 0.32 * Math.PI); ky *= 1 - 0.16 * u; kx *= 1 + 0.12 * u; } }
  return [dx, dy, kx, ky]; }
function motHam(x, y, t) { /* MOT1-ham 보수 망치질: 들어 올렸다 내려치기 3번(불꽃과 같은 박자) */ const u = t / 0.14, a = u < 0 ? 0.35 : u < 3 ? -1.15 + 1.5 * Math.abs(Math.sin(u * Math.PI)) : -1.15 + 1.5 * Math.min(1, (u - 3) * 2), al = Math.min(1, 1 - (t - 0.42) / 0.25); if (al <= 0) return; ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, al)); ctx.translate(x + 40, y - 30); ctx.scale(1.9, 1.9); ctx.rotate(a); ctx.fillStyle = '#9a6a34'; ctx.strokeStyle = '#2a1a0a'; ctx.lineWidth = 2; ctx.fillRect(-3, -34, 6, 36); ctx.strokeRect(-3, -34, 6, 36); ctx.fillStyle = '#d8dce4'; ctx.strokeStyle = '#2a2a30'; rrPath(-15, -46, 30, 14, 3); ctx.fill(); ctx.stroke(); ctx.restore(); }
const IDW2 = { yisunsin: 1, dokkaebi: 1, sadaham: 1, yeoksin: 1 }; /* MOT2-0 */ /* MOT2-idw 새로 구운 대기(엉덩이 회전 고정·숨쉬기·무게 옮김): 모든 칸을 차례로 돈다 */
function motTw(t, d, x, y, rise, D) { let k = 0; if (d.crew && t.crewA) for (const a of t.crewA) k = Math.max(k, a / 0.3); if (t.fire > 0) k = Math.max(k, Math.min(1, t.fire / 0.12)); if (!(k > 0.01) || (G && G.low) || d.spr !== 'tower_arrow') return D(); /* MOT2-tw 망루 지붕·깃대만 쏠 때 살짝 반동(아래 기둥은 그대로) */
  const sc = 1 + 0.07 * Math.min(4, (t.lv || 1) - 1), cy = y + 18 - 68 * sc * rise, u = Math.sin(k * Math.PI), sd = t.aim != null && Math.cos(t.aim) < 0 ? -1 : 1; ctx.save(); ctx.beginPath(); ctx.rect(x - 300, cy - 6, 600, 400); ctx.clip(); const ok = D(); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(x - 300, cy - 500, 600, 500); ctx.clip(); ctx.translate(x, cy); ctx.rotate(u * 0.035 * sd); ctx.scale(1 + u * 0.02, 1 - u * 0.03); ctx.translate(-x, -cy); D(); ctx.restore(); return ok; }
function motRez(p) { const T = 1.7, q = 1 - Math.max(0, p.rezT) / T, sd = p.flip ? -1 : 1; let r = 0, dy = 0, sx = 1, sy = 1, al = 1, wh = 0; /* MOT2-rez 처용 부활: 쓰러짐 → 누움 → 일어섬 → 빛 */
  if (q < 0.22) { const u = q / 0.22; r = u * u * 1.45; wh = u < 0.25 ? 1 : 0; } else if (q < 0.45) { const u = (q - 0.22) / 0.23; r = 1.45 - Math.sin(Math.min(1, u * 2.5) * Math.PI) * 0.08; al = 0.85 + 0.15 * Math.cos(u * 12); } else if (q < 0.78) { const u = (q - 0.45) / 0.33, e = 1 - Math.pow(1 - u, 3); r = 1.45 * (1 - e) - Math.sin(u * Math.PI) * 0.06; sy = 1 - 0.06 * Math.sin(u * Math.PI); } else { const u = (q - 0.78) / 0.22; sy = 1 + 0.08 * Math.sin(u * Math.PI); sx = 1 - 0.03 * Math.sin(u * Math.PI); wh = u < 0.3 ? 1 : 0; }
  if (q > 0.45 && !G.low) glowL(p.x, p.y - 40, 70 + 80 * q, '170,255,190', 0.5 * Math.sin(Math.min(1, (q - 0.45) / 0.55) * Math.PI)); if (q >= 0.78 && !p.__rzF) { p.__rzF = 1; FX.ring(p.x, p.y, 150, '200,255,210', 0.9, 16); } return [r * sd, dy, sx, sy, al, wh]; }
function moSquash(prog) {   /* 공격 진행(0~1) → 예비 움츠림 → 뻗기 → 제자리 */
  if (prog == null) return [1, 1];
  const k = prog < 0.15 ? -(prog / 0.15) : prog < 0.35 ? -1 + (prog - 0.15) / 0.2 * 2.2 : Math.max(0, 1.2 * (1 - (prog - 0.35) / 0.65));
  return [1 - k * 0.025, 1 + k * 0.035];
}
/* MOT3 처용·영웅 움직임 손맛(사용자: "움직임이 허접"): ① 빨리 가면 달리기 동작(16칸, 발 디딤 = 실제 이동 거리) ② 쏘며 움직일 때 다리 멈춘 채 미끄러지던 것 없앰 ③ 방향은 사이 방향을 차례로 거쳐 돌기(180도는 앞모습 쪽으로) ④ 동작·방향이 바뀔 때 0.11초 겹쳐 섞기 ⑤ 달릴 때 앞으로 기울고 멈출 때 뒤로 버팀 ⑥ 발 디딜 때·급히 돌 때 먼지 ⑦ 제자리 공격은 앞으로 내딛기, 근접 영웅은 무기 궤적 ⑧ 맞을 때 뒤로 밀림. 끄기 ?nomot3=1 (다시 켜기 ?nomot3=0) */
const M3 = (() => { let on = true; try { const q = location.search; if (/[?&]nomot3=1/.test(q)) localStorage.setItem('kz_nomot3', '1'); else if (/[?&]nomot3=0/.test(q)) localStorage.removeItem('kz_nomot3'); on = localStorage.getItem('kz_nomot3') !== '1'; } catch (e) {} return { on, ACC: 10, DEC: 14, RUN: 0.55, RUNC: 125, CYC: 1.2, WCYC: 1.0, CMAX: 2.6, WMAX: 1.7, TURN: 0.042, FADE: 0.11, LEAN: 0.075 }; })(); window.__kzM3 = M3; window.__kzSPR = k => SPR[k]; window.__kzHOV = k => HOV[k]; if (!window.__kzCtx) window.__kzCtx = () => ctx; /* MOT3-0 */
/* MOT4 도리도리 막기(사용자: 처용·영웅이 머리·어깨를 흔듦): ① 보이는 방향 끈기 — 30도 넘게 달라야, 마지막으로 바꾼 뒤 0.5초 지나야(90도 넘는 공격 시작·걷기는 바로), 공격 동작 중엔 시작 때 방향 그대로, 쏜 뒤 서 있으면 쏜 방향 유지(쏠 때마다 쉬는 방향↔조준 방향 왔다 갔다 하던 것) ② 방향 바뀔 때 반투명 겹쳐 섞기 없앰, 공격·맞음 동작 섞기도 없앰(두 자세 겹침) ③ 싸우는 동안 공격 사이엔 대기 대신 공격 준비 칸 ④ 대기는 0번 칸 + 숨쉬기. 끄기 ?nomot4=1 (다시 켜기 ?nomot4=0) */
const M4 = (() => { let on = true; try { const q = location.search; if (/[?&]nomot4=1/.test(q)) localStorage.setItem('kz_nomot4', '1'); else if (/[?&]nomot4=0/.test(q)) localStorage.removeItem('kz_nomot4'); on = localStorage.getItem('kz_nomot4') !== '1'; } catch (e) {} return { on, HOLD: 0.5, DEG: 30 * Math.PI / 180, BIG: Math.PI / 2, KEEP: 3 }; })(); window.__kzM4 = M4;
function m4FaceO(m, a, atk, mv) { if (!M4.on) return a; const t = G.t, was = m.atk4; m.atk4 = !!atk; if (a == null) return m.fa != null && t - (m.faU || 0) < M4.KEEP ? m.fa : null; m.faU = t; if (m.fa == null) { m.fa = a; m.faT = t; return a; } if (atk && was && !mv) return m.fa; const df = Math.abs(Math.atan2(Math.sin(a - m.fa), Math.cos(a - m.fa))); if (df <= M4.DEG) return m.fa; if (mv || (atk && !was && df > M4.BIG) || t - m.faT >= M4.HOLD) { m.fa = a; m.faT = t; } return m.fa; } /* MOT4-face */
function m3Row(m, tr, sp) { const t = G.t; if (m.r3 == null || t - (m.r3L || 0) > 0.4) { m.r3 = tr; m.r3T = t - 1; m.r3L = t; return tr; } m.r3L = t; if (m.r3 === tr) { m.r3T = t - 1; return tr; } if (t - m.r3T < (sp || M3.TURN)) return m.r3; m.r3T = t; const d = (tr - m.r3 + 8) % 8, s = d === 4 ? (m.r3 >= 4 ? 1 : -1) : d < 4 ? 1 : -1; m.r3 = (m.r3 + s + 8) % 8; return m.r3; } /* MOT3-row 방향 행을 한 칸씩 */
function m3Ph(m, v, h, run) { const t = G.t, dt = Math.min(0.1, Math.max(0, t - (m.c3T == null ? t : m.c3T))); m.c3T = t; m.c3 = (m.c3 || 0) + Math.min(v * dt / (h * (run ? M3.CYC : M3.WCYC)), (run ? M3.CMAX : M3.WMAX) * dt); return m.c3; } /* MOT3-ph 걸음 주기 = 실제 이동 거리(키의 1.2배에 한 주기, 초당 상한) */
function m3Fx(m, x, y, c, v, vx, vy, run, ang) { if (G.low || !FX.p) return; const col = WORLD.T && WORLD.T.snowy ? '240,245,255' : '190,170,130', st = Math.floor(c * 2); if (m.s3 != null && st !== m.s3) FX.p({ kind: 'smoke', x: x + rnd(-5, 5), y: y + 3, vx: -vx * 0.12 + rnd(-8, 8), vy: -6, life: 0.42, s: 5, s2: run ? 15 : 11, c: col, rot: 0, vr: 0 }); m.s3 = st;
  if (ang != null && v > 110 && G.t - (m.k3T || 0) > 0.35) { const va = Math.atan2(vy, vx), df = Math.abs(Math.atan2(Math.sin(ang - va), Math.cos(ang - va))); if (df > 1.6) { m.k3T = G.t; for (let i = 0; i < 4; i++) FX.p({ kind: 'smoke', x: x + rnd(-10, 10), y: y + 3, vx: vx * 0.25 + rnd(-20, 20), vy: -rnd(4, 16), life: 0.5, s: 6, s2: 17, c: col, rot: 0, vr: 0 }); } } } /* MOT3-dust 발 디딜 때·급히 돌 때 */
function m3Lean(m, vx, sp) { const t = G.t, dt = Math.min(0.1, Math.max(1e-3, t - (m.l3T == null ? t - 0.016 : m.l3T))); m.l3T = t; const ax = (vx - (m.l3v == null ? vx : m.l3v)) / dt; m.l3v = vx; const tg = M3.LEAN * Math.max(-1, Math.min(1, vx / (sp || 215))) + Math.max(-0.05, Math.min(0.05, ax * 0.00011)); m.l3 = (m.l3 || 0) + (tg - (m.l3 || 0)) * Math.min(1, dt * 14); return Math.abs(m.l3) < 1e-4 ? 0 : m.l3; } /* MOT3-lean 달리면 앞으로, 멈추면 뒤로 버팀 */
function m3P(p, pm, pan, pat) { const key = G.pkey || 'player', sp = SPR[key], h = HOV[key] || 118, m = pm, vx = p.vx || 0, vy = p.vy || 0, v = Math.hypot(vx, vy), mov = pan !== 'hit' && (p.moving ? v > 35 : v > 90);
  const R = { an: pan, at: pat, ph: undefined, dir: null, dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 }, run = !!(mov && v > M3.RUN * (p.sp || 215) && sp && sp.anims && sp.anims.run);
  if (mov) { R.an = run ? 'run' : 'walk'; R.at = null; const c = m3Ph(m, v, h, run); R.ph = run ? c * 16 : c * 8; if (p.atkA > 0) { const k = Math.sin(Math.min(1, 1 - p.atkA / 0.32) * Math.PI); R.sx = 1 + 0.03 * k; R.sy = 1 - 0.025 * k; } m3Fx(m, p.x, p.y + 4, c, v, vx, vy, run, p.mdir); }
  else if (pan === 'atk' && pat != null) { const k = Math.sin(Math.max(0, Math.min(1, (pat - 0.3) / 0.7)) * Math.PI); R.dx = Math.cos(p.face || 0) * 5 * k; R.dy = Math.sin(p.face || 0) * 2.5 * k; }
  else if (pan === 'hit') { const u = Math.sin(Math.max(0, Math.min(1, 1 - Math.max(0, p.hitT) / 0.12)) * Math.PI); R.dx = -Math.cos(p.face || 0) * 4 * u; R.dy = -2 * u; }
  const ta0 = mov ? Math.atan2(vy, vx) : p.aimT > 0 ? p.face : null, ta = m4FaceO(m, ta0, p.atkA > 0, mov); R.ang = ta; R.dir = m3Row(m, ta != null ? dir8(ta) : dirH(m, m.ang), ta0 != null && !mov ? 0.03 : M3.TURN); /* MOT4-pface */ R.rot = m3Lean(m, mov ? vx : 0, p.sp); return R; } /* MOT3-pp */
function m3Acc(c, tx, ty, dt) { const mv = !!(tx || ty), A = Math.min(1, dt * (mv ? 9 : 13)); c.v3x = (c.v3x || 0) + (tx - (c.v3x || 0)) * A; c.v3y = (c.v3y || 0) + (ty - (c.v3y || 0)) * A; if (!mv && Math.hypot(c.v3x, c.v3y) < 4) { c.v3x = 0; c.v3y = 0; } c.x += c.v3x * dt; c.y += c.v3y * dt; } /* MOT3-cacc2 영웅 출발·멈춤 가속 */
function m3C(c, cm, C, can, cat) { const sp = SPR[C.spr], h = HOV[C.spr] || 80, m = cm, fly = c.id === 'imugi' || c.id === 'samjoko', v = Math.min(600, m.vs || 0), hv = Math.hypot(c.v3x || 0, c.v3y || 0), vx = hv > 20 ? c.v3x : Math.cos(c.fdir || 0) * v, vy = hv > 20 ? c.v3y : Math.sin(c.fdir || 0) * v;
  const atk = can !== 'walk' && can !== 'idle', mov = !!m.wk && v > 30 && !c.dash && (!atk || v > 60); const R = { an: can, at: cat, ph: undefined, dir: null, dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 }, run = !!(mov && v > M3.RUNC && sp && sp.anims && sp.anims.run);
  if (mov) { R.an = run ? 'run' : 'walk'; R.at = null; const k = m3Ph(m, v, h, run); R.ph = run ? k * 16 : k * 8; if (!fly) m3Fx(m, c.x, c.y + 2, k, v, vx, vy, run, null); }
  else if (atk && cat != null) { const k = Math.sin(Math.max(0, Math.min(1, (cat - 0.3) / 0.7)) * Math.PI), a = c.fdir || 0; R.dx = Math.cos(a) * 5 * k; R.dy = Math.sin(a) * 2.5 * k; if (AIP[c.id] && AIP[c.id].melee) R.arc = [a, cat, C.col || '255,240,220', h]; }
  const ca0 = mov ? Math.atan2(vy, vx) : c.fire > 0 && c.fdir != null ? c.fdir : null, ca4 = m4FaceO(m, ca0, c.fire > 0, mov); R.ang = ca4; R.dir = m3Row(m, ca4 != null ? dir8(ca4) : dirH(m, m.ang), !mov && c.fire > 0 ? 0.03 : M3.TURN); /* MOT4-cface */ R.rot = fly ? 0 : m3Lean(m, mov ? vx : 0, 220); return R; } /* MOT3-cc */
function m3Arc(x, y, A) { const [a, pr, col, h] = A; if (pr < 0.3 || pr > 0.78 || G.low) return; const u = (pr - 0.3) / 0.48, cx = x + Math.cos(a) * h * 0.18, cy = y - h * 0.42 + Math.sin(a) * h * 0.1, r = h * 0.62, sd = Math.cos(a) < 0 ? -1 : 1, a0 = a - 1.25 * sd, a1 = a0 + 2.5 * sd * Math.min(1, u * 1.6); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const al = (1 - u) * (0.55 - i * 0.15); if (al <= 0) continue; ctx.strokeStyle = i ? 'rgba(' + col + ',' + al.toFixed(3) + ')' : 'rgba(255,252,240,' + al.toFixed(3) + ')'; ctx.lineWidth = h * (0.07 - i * 0.018); const tl = a1 - (a1 - a0) * (0.6 + i * 0.15); ctx.beginPath(); ctx.ellipse(cx, cy, r * (1 - i * 0.06), r * 0.6 * (1 - i * 0.06), 0, tl, a1, sd < 0); ctx.stroke(); } ctx.restore(); } /* MOT3-arc 근접 영웅 무기 궤적 */
function m3Draw(e, P, key, x, y, o) { if (!P) return drawSprite(key, x, y, o); o.anim = P.an; o.at = P.at; if (P.ph !== undefined) o.ph = P.ph; else if (P.an !== 'walk') o.ph = null; o.still = P.an === 'idle' && o.still; if (P.dir != null) o.dir = P.dir; o.rot = (o.rot || 0) + P.rot; o.sx = (o.sx || 1) * P.sx; o.sy = (o.sy || 1) * P.sy; x += P.dx; y += P.dy;
  if (window.__m3d && window.__m3d.on && window.__m3d.draw(e, key, x, y, o, P)) return true; /* MOT3-3d 실시간 3D 연결 자리(시험판 mot3\lib3\mot3d.js 를 불러온 경우만, 배포판은 안 불러옴) */
  const s = e.__m3s || (e.__m3s = {}), sig = M4.on ? o.anim : o.anim + ':' + o.dir; if (s.sig != null && s.sig !== sig && s.lo && !G.low && !(M4.on && /atk|hit/.test(s.sig + sig))) { /* MOT4-fade 방향 섞기·공격 섞기 없앰 */ s.fo = s.lo; s.ft = G.t; } s.sig = sig;
  const ok = drawSprite(key, x, y, o);
  if (ok && s.fo) { const u = (G.t - s.ft) / M3.FADE; if (u >= 0 && u < 1) drawSprite(key, x, y, Object.assign({}, s.fo, { alpha: (o.alpha == null ? 1 : o.alpha) * (1 - u) * 0.85 })); else s.fo = null; }
  s.lo = Object.assign({}, o); if (P.arc && ok) m3Arc(x, y, P.arc); return ok; } /* MOT3-draw 동작·방향 바뀔 때 겹쳐 섞기 */
const dirN = (a, n) => ((Math.round((a * 180 / Math.PI - 90) / (360 / n)) % n) + n) % n;
const WR3 = [0, 3, 6, 1, 4, 7, 2, 5], WR2 = [0, 4, 1, 5, 2, 6, 3, 7], WREMAP = { peasant: WR3, archer: WR3, spear: WR3, yangban: WR3, munsin: WR3, zwaegun: WR3, zsamurai: WR3, zmonk: WR3, mudang: WR3, mujang: WR2, king: WR2, zbear: WR2, zgrand: WR2, zqueen2: WR2, boss_sacheon: WR2 };   /* MV3a 걷기 칸 위상 순서(원본 동작이 3·2주기를 8칸에 섞어 찍음 → 파닥거림) */
const CLIP1 = !/[?&]noclip1=1/.test(location.search); /* CLIP1 긴급 해제 ?noclip1=1 */
function clipCs(sp, src, FR) { const c0 = Math.round(sp.cell * (src.__s || 1)); if (!CLIP1 || !src.width || !(FR > 0)) return [c0, c0]; const cw = src.width / FR, dr = sp.dirs > 1 ? sp.dirs : 1, chh = src.height / dr; return Math.abs(cw - chh) < 2 ? [cw, chh] : [c0, c0]; } /* CLIP1-fn 가로·세로 잰 칸이 거의 같을 때만(칸 아닌 그림은 예전대로) */
function drawSprite(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawSprite', drawSprite__k, this, [a0, a1, a2, a3]) : drawSprite__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawSprite__k(key, x, y, o) {
  const sp = SPR[key]; if (!sp) { need(key); LD2.mk(key); /* LD2-miss 없으면 맨 앞으로 */ return false; } o = o || {};
  if (o.anim && sp.anims && !sp.A[o.anim]) { needAnim(sp, o.anim); LD2.ma(key, o.anim); if (o.anim !== 'walk') { needAnim(sp, 'walk'); o = Object.assign({}, o, { anim: sp.A.walk ? 'walk' : null, at: null }); } }
  const hh = (o.h || HOV[key] || sp.height) * (o.sc || 1);
  const A = o.anim && sp.A ? (sp.A[o.anim] || (o.anim === 'run' || o.anim === 'idle' ? null : null)) : null;
  const H9 = A || (sp.A && sp.A.walk && sp.A.walk.img === sp.img ? sp.A.walk : sp), FR = A ? A.frames : sp.frames, src = hot9(H9, H9.__S9 || sp.__S);   /* LAG9-hot */ /* SHARP1-dd 동작 없이 그릴 때도 같은 그림이면 걷기의 풀어 둔 그림을 같이 씀(전엔 같은 걷기 그림이 두 번 풀려 종류마다 14~25MB 더 씀). __S9 = 그 그림 자체 배율(작은→큰 그림 바꾸는 중) */
  { const hb = H9; /* SHARP1-dd2 */ if (hb.__bq === 3 && !hb.bm && LD2.coreSet && !LD2.readyAt && (!A || A === sp.A.walk) && performance.now() - LD2.t0 < 4000 && performance.now() - (hb.__b5t || 0) < 6000) { LD2.mk(key); return false; } } /* LD5-wait 첫 판 준비 전: 뒤에서 푸는 중인 기본·걷기 그림은 메인 스레드에서 억지로 그리지 않고 자리 표시(그림자·로딩)로 — 판 시작 4초까지만(기기가 몹시 바쁠 때 준비가 끝없이 밀리지 않게), 그 뒤는 예전처럼 그냥 그림 */
  const k8 = FR > 8 && (!A || (sp.A && A === sp.A.walk)) ? FR / 8 : 1;   /* WK12 12칸 걷기 = 8칸과 같은 걸음 속도 */
  let f = o.at != null ? Math.min(FR - 1, Math.max(0, Math.floor(o.at * FR))) : o.ph != null ? ((Math.floor(o.ph * k8) % FR) + FR) % FR : Math.floor((o.t || 0) * (o.fps || sp.fps * 0.75) * k8) % FR; /* MV2c 기본 재생 0.75배 */ let fb = 0, f2 = f; if (o.at == null && FR > 1 && !(G && G.low) && !o.nb && !window.__kzMany) {   /* LAG7-many */   /* HZ2 o.nb: 떼 몹은 칸 섞기 생략 */ const fr0 = o.ph != null ? o.ph * k8 : (o.t || 0) * (o.fps || sp.fps * 0.75) * k8; /* WK12b */ fb = fr0 - Math.floor(fr0); f2 = o.rev ? (f - 1 + FR) % FR : (f + 1) % FR; }   /* 칸 사이 섞기 */   /* o.ph: 걸은 거리로 정한 걸음 단계(미끄러짐 방지, 11-30 동작 개편) */
  let brq = 0; if (o.still && FR > 1) { const rw = sp.dirs > 1 && o.dir != null ? ((o.dir + (sp.rowOff || 0)) % sp.dirs + sp.dirs) % sp.dirs : 0, kq = M4.on ? 0 : IDW2[key] ? 3 : +((IDW[key] || '')[rw] || 0); /* MOT4-idle 대기 0번 칸 + 숨쉬기 */ /* MOT2a2 */ if (kq > 0 && !(G && G.low)) { const v = IDW2[key] ? (o.t || 0) * 1.9 / 6.2832 * FR /* MOT2a 새 대기는 모든 칸을 돈다 */ : Math.sin((o.t || 0) * 1.9) * Math.min(kq, 2) * 0.92, vf = Math.floor(v); f = ((vf % FR) + FR) % FR; f2 = (f + 1) % FR; fb = v - vf; brq = 0.006; } else { f = 0; f2 = 0; fb = 0; brq = 0.012; } } /* MOT1a 대기: 몸이 돌지 않는 칸만 오가며 숨쉬기 */ /* IDL1a 대기=0번 칸 고정 */ if (o.rev) f = FR - 1 - f;
  if (FR === 8 && WREMAP[key] && (!A || (sp.A && A === sp.A.walk))) { const RM = WREMAP[key]; f = RM[f]; f2 = RM[f2]; }   /* MV3b */
  const AX9 = CLIP1 && A && A.ch ? A : sp, aX9 = AX9.anchorX != null ? AX9.anchorX : sp.anchorX, aY9 = AX9.anchorY != null ? AX9.anchorY : sp.anchorY; /* CLIP1-a 동작마다 몸 높이·발 위치가 따로 있으면 그것(달리기 그림은 칸 256 틀, 새 걷기는 384) */ const k = hh / (sp.cell * (AX9.ch || 0.62)), w = sp.cell * k;
  let kx = 1, ky = 1; if (o.flip && !(sp.dirs > 1 && o.dir != null)) kx = -1; if (o.sx && isFinite(o.sx) && isFinite(o.sy)) { kx *= o.sx; ky *= o.sy; } if (brq) { const bq = Math.sin((o.t || 0) * 1.9); ky *= 1 + bq * brq; kx *= 1 - bq * brq * 0.35; } /* MOT1a2 대기 숨쉬기(발 기준) */
  const GA10 = ctx.globalAlpha; let T10 = null, qx = 0, qy = 0, qkx = 1, qky = 1; /* PERF2-tf 회전·뒤집기 없으면 행렬을 안 바꾸고 그 자리에 바로 그림(getTransform 1번·setTransform 2번 없음, 같은 결과) */ /* LAG10-tf save/restore 대신: 지금 행렬 한 번 읽고 이동·회전·뒤집기·찌그러뜨리기를 setTransform 한 번으로, 끝나면 그 행렬로 되돌림 */
  if (PF2('tf') && !o.rot && kx > 0 && ky > 0) { qx = x; qy = y; qkx = kx; qky = ky; }
  else { T10 = ctx.getTransform(); let a = T10.a, b = T10.b, c = T10.c, d = T10.d; const e = a * x + c * y + T10.e, f = b * x + d * y + T10.f; if (o.rot) { const cs = Math.cos(o.rot), sn = Math.sin(o.rot), a1 = a * cs + c * sn, b1 = b * cs + d * sn; c = c * cs - a * sn; d = d * cs - b * sn; a = a1; b = b1; } ctx.setTransform(a * kx, b * kx, c * ky, d * ky, e, f); }
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  let img = src;
  { const row0 = sp.dirs > 1 && o.dir != null ? ((o.dir + (sp.rowOff || 0)) % sp.dirs + sp.dirs) % sp.dirs : 0, sm = o.mode && o.mode.indexOf('sp_') !== 0; if ((o.tf || sm) && src.width) { const [cw9, ch9] = clipCs(sp, src, FR), cs9 = Math.round(cw9); /* LAG9-cell */ /* CLIP1-cs9 */ const cc = cellFx(src, f, row0, cs9, sm ? o.mode : null, sm ? null : o.tf, !sm, cw9, ch9); if (cc) { ctx.drawImage(cc, 0, 0, cs9, cs9, qx - w * aX9 * qkx, qy - w * aY9 * qky, w * qkx, w * qky); if (fb > 0.12) { const cc2 = cellFx(src, f2, row0, cs9, sm ? o.mode : null, sm ? null : o.tf, !sm, cw9, ch9); if (cc2) { const ga = ctx.globalAlpha; ctx.globalAlpha = ga * fb; ctx.drawImage(cc2, 0, 0, cs9, cs9, qx - w * aX9 * qkx, qy - w * aY9 * qky, w * qkx, w * qky); ctx.globalAlpha = ga; } } /* MV2d */ if (T10) ctx.setTransform(T10.a, T10.b, T10.c, T10.d, T10.e, T10.f); ctx.globalAlpha = GA10; return true; } } }   /* LAG10-tf2 */
  if (o.tf && src.width) { src.__f = src.__f || {}; if (!src.__f[o.tf]) { try { const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; const c2 = cv.getContext('2d'); c2.filter = o.tf; c2.drawImage(src, 0, 0); src.__f[o.tf] = cv; } catch (e) { src.__f[o.tf] = src; } } img = src.__f[o.tf]; }   /* 색 바꾼 그림(3막 바다 좀비·숙적) 한 번만 만들어 둠 */
  if (o.mode && !(o.mode.indexOf('sp_') !== 0 && src.width)) { const key2 = o.mode; src.__t = src.__t || {};   /* LAG9-tintskip2 흰 번쩍임·얼음·돌은 칸 캐시로만(예산 넘친 장면은 원래 색) */ if (!src.__t[key2]) { try { src.__t[key2] = key2.indexOf('sp_') === 0 ? spiritTint(src, SPIRIT[key2.slice(3)].col, key2.slice(3)) : key2 === 'stone' ? tint(src, '#7d7a74', 0.62) : key2 === 'white' ? tint(src, '#fff', 0.85) : key2 === 'ice' ? tint(src, 'rgb(140,215,255)', 0.55) : tint(src, '#000', 0.9); } catch (e) { src.__t[key2] = src; } } img = src.__t[key2]; }
  const row = sp.dirs > 1 && o.dir != null ? ((o.dir + (sp.rowOff || 0)) % sp.dirs + sp.dirs) % sp.dirs : 0;
  const [cs, csH] = clipCs(sp, src, FR); /* CLIP1-cs 칸 크기를 그림 실제 너비/칸수로(manifest cell·반올림과 달라 그림 밖을 잘라 반쯤 잘려 보이던 것) */   /* LAG9-cs 줄인 그림이면 칸도 줄여 자름 */
  ctx.drawImage(img, f * cs, row * csH, cs, csH, qx - w * aX9 * qkx, qy - w * aY9 * qky, w * qkx, w * qky);
  if (fb > 0.12) { const ga = ctx.globalAlpha; ctx.globalAlpha = ga * fb; ctx.drawImage(img, f2 * cs, row * csH, cs, csH, qx - w * aX9 * qkx, qy - w * aY9 * qky, w * qkx, w * qky); ctx.globalAlpha = ga; } /* MV2e */
  if (T10) ctx.setTransform(T10.a, T10.b, T10.c, T10.d, T10.e, T10.f); ctx.globalAlpha = GA10; return true;   /* LAG10-tf3 */
}

/* ---------- 효과음: 파일 없이 합성 (손맛 개편 11-27: 무게감 타격·치명타·쓰러짐 3종·북·징·숙적 웃음, 겹침 제한) ---------- */
let AC = null, sfxOn = true, SFXG = null, sfxVoices = 0; const sfxLast = {}, NOISEB = {};
const SFXV = () => { try { const v = parseFloat(localStorage.getItem('kz_sfxv')); return isNaN(v) ? 1 : v; } catch (e) { return 1; } };
function acInit() { if (AC) return AC; AC = new (window.AudioContext || window.webkitAudioContext)(); const cp = AC.createDynamicsCompressor(); cp.threshold.value = -14; cp.knee.value = 10; cp.ratio.value = 6; cp.attack.value = 0.003; cp.release.value = 0.15; cp.connect(AC.destination); SFXG = AC.createGain(); SFXG.gain.value = SFXV(); SFXG.connect(cp); return AC; }
['pointerdown', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => { try { acInit(); if (AC.state === 'suspended' && !document.hidden) AC.resume(); } catch (e) {} }, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { try { if (!AC) return; if (document.hidden) AC.suspend(); else if (sfxOn) AC.resume(); } catch (e) {} });   /*BGM1-ac 소리 끈 상태면 복귀해도 효과음 다시 켜지 않음 */
addEventListener('kz:hide', () => { try { if (AC) AC.suspend(); } catch (e) {} });   /*BGM1-achide 화면 숨김·접힘 때 효과음도 즉시 멈춤 */
window.KZSFX = { play: (k, v) => sfx(k, v), vol: v => { try { localStorage.setItem('kz_sfxv', v); if (SFXG) SFXG.gain.value = +v; } catch (e) {} } };
const SFX_GAP = { sk_fire: 0.09, sk_ice: 0.08, sk_blade: 0.07, sk_dark: 0.09, sk_holy: 0.09, sk_water: 0.08, /* FEEL1-gap */ die: 0.07, thud: 0.06, hit: 0.05, crit: 0.09, shoot: 0.045, gun: 0.06, boom: 0.09, zap: 0.06, coin: 0.05, elite: 0.6, boss: 1.5, nemIn: 2, nemOut: 2, legend: 1, hurt: 0.3, card: 0.2 };
/* 실제 녹음 효과음(CC0, Kenney — 조선좀비게임\\소리_출처.md). 파일이 있으면 재생, 없으면 아래 합성 소리(사용자 11-30: 상업 수준 소리) */
const SAMP = {}, SAMP_N = { hit: 3, thud: 2, crit: 2, die: 3, shoot: 2, boom: 3, gun: 2, zap: 2, coin: 2, gem: 1, build: 2, level: 1, card: 1, legend: 1, ult: 1, elite: 1, boss: 2, nemIn: 1, hurt: 1, warn: 1 }, SAMP_V = { hit: 1.6, thud: 1.8, crit: 1.7, die: 1.3, shoot: 1.2, boom: 1.9, gun: 1.5, zap: 1.2, coin: 1.1, gem: 1, build: 1.5, level: 1.6, card: 1.3, legend: 1.8, ult: 2, elite: 1.8, boss: 2.2, nemIn: 2.2, hurt: 1.4, warn: 1.2 }; let sampReq = 0;
const SFX_EXT = (() => { try { const a = document.createElement('audio'); return a.canPlayType && a.canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3'; } catch (e) { return '.mp3'; } })();   /* IOS1: 옛 아이폰은 mp3 */
function sampLoad() { if (sampReq || !AC) return; sampReq = 1; ['sk_fire', 'sk_ice', 'sk_blade', 'sk_dark', 'sk_holy', 'sk_water'].forEach(k => fetch('audio/sfx/' + k + '_0.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(b => b && AC.decodeAudioData(b)).then(buf => { if (buf) SAMP[k] = [buf]; }).catch(() => {}));   /* FEEL1-skl 기술 계열 소리(CC0 Kenney, mp3 하나로 모든 기기) */ for (const k in SAMP_N) for (let i = 0; i < SAMP_N[k]; i++) fetch('audio/sfx/' + k + '_' + i + SFX_EXT).then(r => r.ok || SFX_EXT === '.mp3' ? r : fetch('audio/sfx/' + k + '_' + i + '.mp3') /* UG1-sfx ogg 없으면 mp3 */).then(r => r.ok ? r.arrayBuffer() : null).then(b => b && AC.decodeAudioData(b)).then(buf => { if (buf) (SAMP[k] = SAMP[k] || []).push(buf); }).catch(() => {}); }
/* KD1 킹덤 좀비 수치(물량 갈래와 공유: window.KDZ 로 덮어쓰기 가능) */
const KDZ = Object.assign({ r: 420, sp: 2.0, lunge: 2.6, rv: 0.05, rvMax: 6 }, window.KDZ || {}); window.KDZ = KDZ;
function kdRate() { const c = G.cfg || {}, ch = G.ch || 1; if (c.act >= 2 || G.nm) return 0.55; if (ch <= 2) return 0.10; return Math.min(0.5, 0.3 + (ch - 3) * 0.008); }
let kdGrT = 0;
function kdGrowl(v) { if (!sfxOn || !AC || G.t - kdGrT < 0.45) return; kdGrT = G.t; try { const t = AC.currentTime, d = 0.32, b = (PF2('snd') && kdGrowl.__b) || (() => { const b = AC.createBuffer(1, Math.floor(AC.sampleRate * d), AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length); if (PF2('snd')) kdGrowl.__b = b; return b; })(); /* PERF2-snd5 으르렁 소리 잡음 한 번만 만듦 */ const src = AC.createBufferSource(); src.buffer = b; src.playbackRate.value = 0.85 + Math.random() * 0.3; const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 4; bp.frequency.setValueAtTime(900, t); bp.frequency.exponentialRampToValueAtTime(260, t + d); const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32 * (v || 1), t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d); src.connect(bp); bp.connect(g); g.connect(AC.destination); src.start(t); src.stop(t + d + 0.02); } catch (e) {} }
const SFX_ALIAS = { nem_in: 'nemIn', nem_out: 'nemOut', boss_down: 'boss', boss_in: 'boss', arrow: 'shoot', streak: 'gem' };
const EL_SFX = { fire: ['sk_fire', 1, 0.9], ice: ['sk_ice', 1, 0.8], thunder: ['zap', 1, 1], metal: ['sk_blade', 1, 0.8], wind: ['sk_blade', 1.3, 0.7], qi: ['sk_holy', 1.5, 0.6], dark: ['sk_dark', 1, 0.8], nature: ['sk_water', 1, 0.8] };
function feelRec(k) { const R = window.__kzSfxRec; if (R) { R.push(k); if (sfxVoices > (R.max | 0)) R.max = sfxVoices; } }
function sfx(kind, vol, who, rate) {
  if (!sfxOn) return;
  if (kind.indexOf('ult_') === 0) return; kind = SFX_ALIAS[kind] || kind;   /* FEEL1-alias 이름만 있고 소리 없던 것(우두머리 등장·처치, 숙적) 연결 */
  if (G && G.__skEl && (kind === 'shoot' || kind === 'zap')) { G.__skP = 1; const ek = EL_SFX[G.__skEl]; if (ek) { kind = ek[0]; rate = (rate || 1) * ek[1]; vol = (vol || 1) * ek[2]; } }   /* FEEL1-el 기술은 계열 소리(불·얼음·번개·쇠·바람·벽사·어둠·자연) */
  try {
    acInit(); sampLoad(); if (AC.state !== 'running') return;
    const now = AC.currentTime, gap = SFX_GAP[kind] || 0.045;
    if (sfxLast[kind] && now - sfxLast[kind] < gap) return; sfxLast[kind] = now;
    const big = /boss|nem|elite|legend|ult|level|warn/.test(kind);
    if (sfxVoices > 14 && !big) return;   /* 동시에 너무 많으면 작은 소리는 건너뜀 */
    const duck = big ? 1 : 1 / (1 + Math.max(0, sfxVoices - 4) * 0.12);
    const v = Math.max(0.001, (vol || 1) * 0.24 * duck); /* PERF2-snd2 묶음 소리 장치는 합성 소리 때만 */
    let L = SAMP[kind]; if (kind === 'ult' && who && who !== 'player') { const el = (COMP[who] || {}).el || ''; if (/dark|nature|wind/.test(el)) L = SAMP.nemIn || L; rate = (rate || 1) * (/qi|ice/.test(el) ? 1.3 : /dark|nature|wind/.test(el) ? 1.1 : 0.85); }   /* FEEL1-ult 영웅 궁극기도 녹음 소리: 장수(쇠·불·번개)=낮은 징, 신수·요괴(어둠·자연·바람)=땅울림, 도사·의녀(벽사·얼음)=맑은 종 */
    if (L && L.length) { const src = AC.createBufferSource(); src.buffer = L[(Math.random() * L.length) | 0]; src.playbackRate.value = (rate || 1) * (0.94 + Math.random() * 0.12); const gv = Math.min(1.2, v * (SAMP_V[kind] || 1.4)); let g = PF2('snd') ? pf2Gain(now, src.buffer.duration / Math.max(0.1, src.playbackRate.value)) : null; if (!g && PF2('snd') && !big) { PF2S.sndSkip++; return; } if (g) { g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(gv, now); PF2S.snd++; } else { g = AC.createGain(); g.gain.value = gv; g.connect(SFXG); } const g9 = g; src.connect(g9); sfxVoices++; src.onended = () => { sfxVoices = Math.max(0, sfxVoices - 1); if (g9.__pf2) g9.__bt = 0; else try { g9.disconnect(); } catch (e) {} }; src.start(now); feelRec(kind); return; } /* PERF2-snd3 녹음 소리: 새 소리 장치 2개 대신 돌려 쓰는 1개 */
    const out = AC.createGain(); out.connect(SFXG); /* PERF2-snd4 */
    if (kind.indexOf('sk_') === 0) kind = 'shoot';   /* FEEL1-fb 기술 소리 파일이 아직 없으면 예전 소리 */
    let end = 0.1;
    const env = (g, pk, t0, a, d) => { g.gain.setValueAtTime(0.0001, now + t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, pk), now + t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, now + t0 + a + d); end = Math.max(end, t0 + a + d); };
    const nbuf = dur => { const k = Math.max(1, Math.ceil(dur * 10)); if (NOISEB[k]) return NOISEB[k]; const b = AC.createBuffer(1, Math.round(AC.sampleRate * k / 10), AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (NOISEB[k] = b); };
    const noise = (t0, dur, type, f, q, pk, a, f2) => { const s = AC.createBufferSource(); s.buffer = nbuf(dur + 0.05); const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, now + t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, now + t0 + dur); fl.Q.value = q || 1; const g = AC.createGain(); s.connect(fl); fl.connect(g); g.connect(out); env(g, pk, t0, a || 0.003, dur); s.start(now + t0); s.stop(now + t0 + dur + 0.06); };
    const tone = (t0, f1, f2, dur, type, pk, a) => { const o = AC.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f1, now + t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + t0 + dur); const g = AC.createGain(); o.connect(g); g.connect(out); env(g, pk, t0, a || 0.004, dur); o.start(now + t0); o.stop(now + t0 + dur + 0.06); };
    const drum = (t0, f, dur, pk) => { tone(t0, f * 2.3, f, dur, 'sine', pk, 0.002); noise(t0, Math.min(0.09, dur), 'lowpass', 900, 0.7, pk * 0.45); };
    const gong = (t0, f, dur, pk) => { [1, 1.48, 2.02, 2.74, 3.3].forEach((m, i) => tone(t0, f * m * 1.004, f * m * 0.996, dur * (1 - i * 0.15), 'sine', pk / (1 + i * 0.9), 0.012)); noise(t0, 0.3, 'bandpass', f * 4, 1, pk * 0.22); };
    const bell = (t0, f, dur, pk) => { [1, 2, 2.76, 5.4].forEach((m, i) => tone(t0, f * m, f * m, dur / (1 + i * 0.6), 'sine', pk / (1 + i * 1.2), 0.002)); };
    const laugh = (t0, f, n, pk) => { for (let i = 0; i < n; i++) { tone(t0 + i * 0.15, f - i * 6, f * 0.8 - i * 6, 0.11, 'triangle', pk, 0.01); noise(t0 + i * 0.15, 0.1, 'bandpass', 700, 2, pk * 0.35, 0.01); } };
    switch (kind) {
      case 'shoot': tone(0, 950, 320, 0.07, 'triangle', v * 0.45); noise(0, 0.06, 'highpass', 3200, 0.7, v * 0.3); break;
      case 'gun': noise(0, 0.03, 'highpass', 2200, 0.5, v * 1.1); noise(0, 0.22, 'lowpass', 1400, 0.7, v * 0.8, 0.003, 260); tone(0, 190, 60, 0.12, 'sine', v * 0.55); break;
      case 'boom': tone(0, 115, 34, 0.45, 'sine', v * 1.5); noise(0, 0.55, 'lowpass', 1500, 0.6, v * 1.0, 0.004, 110); noise(0, 0.05, 'highpass', 2500, 0.6, v * 0.45); break;
      case 'zap': noise(0, 0.2, 'bandpass', 3200, 0.6, v * 0.6); tone(0, 1300, 280, 0.16, 'sawtooth', v * 0.22); break;
      case 'hit': noise(0, 0.05, 'bandpass', 1400, 1.4, v * 0.4); tone(0, 210, 90, 0.05, 'sine', v * 0.3); break;
      case 'thud': tone(0, 160, 52, 0.11, 'sine', v * 0.95); noise(0, 0.07, 'lowpass', 1700, 0.8, v * 0.7, 0.002, 380); noise(0, 0.02, 'bandpass', 3000, 1, v * 0.28); break;
      case 'crit': tone(0, 170, 48, 0.14, 'sine', v * 1.1); noise(0, 0.08, 'lowpass', 2000, 0.8, v * 0.8, 0.002, 400); tone(0.01, 2650, 2450, 0.2, 'triangle', v * 0.42); tone(0.01, 3950, 3700, 0.14, 'sine', v * 0.25); noise(0, 0.08, 'highpass', 5200, 0.7, v * 0.3); break;
      case 'die': { const r = Math.random(); if (r < 0.34) { noise(0, 0.16, 'bandpass', 750, 1.2, v * 0.55, 0.004, 240); tone(0, 230, 70, 0.14, 'sine', v * 0.45); } else if (r < 0.67) { tone(0, 190, 95, 0.2, 'triangle', v * 0.32, 0.01); noise(0, 0.12, 'lowpass', 1100, 0.7, v * 0.4); } else { noise(0, 0.22, 'lowpass', 950, 0.6, v * 0.55, 0.003, 200); tone(0, 95, 45, 0.12, 'sine', v * 0.5); } break; }
      case 'coin': tone(0, 1400, 2100, 0.12, 'triangle', v * 0.4); tone(0.06, 2100, 2100, 0.1, 'sine', v * 0.2); break;
      case 'gem': tone(0, 1800, 2400, 0.08, 'sine', v * 0.28); break;
      case 'level': [523, 587, 659, 784, 880].forEach((f, i) => bell(i * 0.06, f, 0.45, v * 0.38)); break;   /* 오음 음계 */
      case 'card': [659, 784, 1046].forEach((f, i) => bell(i * 0.05, f, 0.3, v * 0.32)); break;
      case 'warn': tone(0, 230, 200, 0.16, 'triangle', v * 0.6); tone(0.22, 230, 200, 0.16, 'triangle', v * 0.6); drum(0, 80, 0.25, v * 0.6); break;
      case 'build': noise(0, 0.05, 'lowpass', 900, 0.8, v * 0.7); noise(0.11, 0.05, 'lowpass', 900, 0.8, v * 0.7); tone(0.2, 520, 780, 0.16, 'triangle', v * 0.4); break;
      case 'ult': { const r = /^(player|yisunsin|eulji|gangamchan|kimchungseon|sadaham)$/.test(who || 'player') ? 0.1 : /^(haetae|imugi|samjoko|gumiho|dokkaebi|sp)$/.test(who) ? 0.5 : 0.9;   /* 영웅마다 궁극기 소리 고정: 장수=징, 신수=북·천둥, 도사·의녀=종 */ noise(0, 0.5, 'bandpass', 300, 0.8, v * 0.7, 0.12, 2600); if (r < 0.34) gong(0.3, 175, 1.3, v * 0.8); else if (r < 0.67) { drum(0.28, 60, 0.4, v * 1.3); noise(0.3, 0.6, 'lowpass', 2200, 0.5, v * 0.8, 0.005, 150); } else [392, 523, 659, 784].forEach((f, i) => bell(0.28 + i * 0.03, f, 0.8, v * 0.35)); break; }
      case 'elite': drum(0, 72, 0.38, v * 1.7); drum(0.2, 62, 0.42, v * 1.5); break;
      case 'boss': drum(0, 55, 0.5, v * 2); drum(0.24, 55, 0.5, v * 1.8); drum(0.48, 50, 0.6, v * 2.1); gong(0.55, 130, 2.4, v * 1.0); break;
      case 'nemIn': gong(0, 68, 2.6, v * 0.9); noise(0, 1.9, 'bandpass', 380, 0.6, v * 0.45, 0.6, 950); laugh(0.5, 150, 5, v * 0.7); break;
      case 'nemOut': noise(0, 1.6, 'bandpass', 900, 0.6, v * 0.45, 0.3, 300); [0, 0.55, 1.1].forEach((t, i) => laugh(t, 160 - i * 10, 4, v * 0.7 / (1 + i * 1.1))); break;
      case 'hurt': tone(0, 330, 120, 0.13, 'triangle', v * 0.55); noise(0, 0.09, 'lowpass', 1300, 0.7, v * 0.6); tone(0, 90, 50, 0.12, 'sine', v * 0.5); break;
      case 'legend': bell(0, 1046, 1.6, v * 0.6); bell(0.12, 1568, 1.4, v * 0.5); bell(0.24, 2093, 1.2, v * 0.4); noise(0, 1.2, 'highpass', 6000, 0.5, v * 0.18, 0.3); break;
      default: return;
    }
    sfxVoices++; setTimeout(() => { sfxVoices = Math.max(0, sfxVoices - 1); }, (end + 0.1) * 1000); feelRec(kind);   /* FEEL1-rec */
  } catch (e) {}
}
/* 배경음: 낮↔밤↔우두머리 서서히 바꾸기, 장 구간마다 빠르기 조금 다르게, 음량 설정 */
const BGM = {}; let bgmCur = '', bgmOn = true;
const BGMV = () => { try { const v = parseFloat(localStorage.getItem('kz_bgmv')); return isNaN(v) ? 1 : v; } catch (e) { return 1; } };
/*MUS1-map 전투 음악 교체(12-07): 낮·밤·6장~밤·우두머리·역신을 kz4_ 새 곡으로(Pixabay, 반복 이음·-16 LUFS). 설정 '옛 음악'(kz_musold=1)이면 예전 곡*/ window.KZMUSF = k => { try { if (localStorage.getItem('kz_musold') === '1') return k; } catch (e) {} return ({ kz2_day: 'kz4_day', kz3_night: 'kz4_night', kz3_night2: 'kz4_night2', kz3_boss: 'kz4_boss', kz2_nemesis: 'kz4_nemesis' })[k] || k; };
/*GK3*/['kz2_day', 'kz3_night', 'kz3_night2', 'kz3_boss', 'kz2_nemesis', 'kz2_dungeon', 'sting_victory', 'sting_defeat'].forEach(k => { try { const a = new Audio('audio/' + KZMUSF(k) + '.mp3'); a.preload = 'none'; /* LD2-aud 음악은 첫 판 그림 준비 뒤 받기(LD2.audio) */   /* Suno Pro 국악 녹음곡(11-30), 반복 이음 처리 */ a.loop = k.indexOf('sting') !== 0; a.volume = (a.loop ? 0.45 : 0.7) * BGMV(); BGM[k] = a; } catch (e) {} });
/*MUS1-re 옛 음악 켜고 끌 때 이미 만든 곡의 주소를 바꿈(나오던 곡은 새 주소로 다시 틂)*/ window.KZMUSRE = () => { try { for (const k of ['kz2_day', 'kz3_night', 'kz3_night2', 'kz3_boss', 'kz2_nemesis']) { const a = BGM[k]; if (!a) continue; const u = 'audio/' + KZMUSF(k) + '.mp3'; if (a.src.indexOf(u) >= 0) continue; const on = !a.paused; a.src = u; if (on) { const p = a.play(); if (p && p.catch) p.catch(() => {}); } } } catch (e) {} };
window.KZBGMV = v => { try { localStorage.setItem('kz_bgmv', v); for (const n in BGM) BGM[n].volume = (BGM[n].loop ? 0.45 : 0.7) * v; } catch (e) {} };
function bgmFade(a, to, ms, done) { clearInterval(a._fd); const st = a.volume, t0 = performance.now(); a._fd = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); try { a.volume = Math.max(0, Math.min(1, st + (to - st) * k)); } catch (e) {} if (k >= 1) { clearInterval(a._fd); if (done) done(); } }, 50); }
function setBgm(k) {
  { const dg = G && G.mode === 'dungeon', late = G && G.cfg && G.cfg.act >= 6; k = ({ bgm_lobby: dg ? 'kz2_dungeon' : 'kz2_day', bgm_battle: dg ? 'kz2_dungeon' : late ? 'kz3_night2' : 'kz3_night', bgm_boss: G && G.nem && !G.nem.dead ? 'kz2_nemesis' : 'kz3_boss' })[k] || k; }   /* Suno 국악곡: 낮 건설, 밤(1~5막/6~10막), 우두머리, 숙적 결전, 역병 굴(11-30) */
  if (!bgmOn) k = '';
  if (k === bgmCur) return; bgmCur = k;
  const start = () => { if (bgmCur !== k || !k || !BGM[k]) return; if (LD2.waitBgm()) { setTimeout(start, 700); return; } /* LD2-bgm 첫 판 그림 받는 동안 음악은 기다림 */ const a = BGM[k]; try { const rk = G && G.ch > 20 ? 1.07 : G && G.ch > 10 ? 1.035 : 1; a.playbackRate = 1; a.currentTime = 0; a.volume = 0; const p = a.play(); if (p && p.catch) p.catch(() => {}); bgmFade(a, 0.45 * BGMV(), 1100); } catch (e) {} };
  const old = Object.keys(BGM).map(n => BGM[n]).filter(a => a.loop && !a.paused && a !== BGM[k]);
  if (old.length) { let left = old.length; old.forEach(a => bgmFade(a, 0, 650, () => { a.pause(); if (--left === 0) start(); })); } else start();
}
function sting(k) { const a = BGM[k]; if (!a || !bgmOn) return; try { a.currentTime = 0; a.volume = 0.7 * BGMV(); const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  /*SM1-sting 승리(22.8초)·패배 짧은 곡이 결과 화면에서 너무 김(사용자 12-01): 8초부터 2초 동안 줄이고 끝 → BGM1 관리자가 미뤄 둔 결과·로비 음악을 이어 틂 */
  clearInterval(a._smI); const tk = a._smK = (a._smK || 0) + 1, t0 = Date.now();
  a._smI = setInterval(() => { if (a._smK !== tk || a.ended || Date.now() - t0 > 40000) return clearInterval(a._smI); if (a.paused || a.currentTime < 8) return; clearInterval(a._smI); const v0 = a.volume, f0 = performance.now();
    a._smI = setInterval(() => { const q = Math.min(1, (performance.now() - f0) / 2000); try { a.volume = Math.max(0, v0 * (1 - q)); } catch (e) {} if (q >= 1 || a.paused || a._smK !== tk) { clearInterval(a._smI); if (!a.paused && a._smK === tk) a.pause(); try { a.volume = v0; } catch (e) {} } }, 50); }, 100); }

/* ---------- 상태 ---------- */
let G = null, WORLD = null;
const keys = {}, joy = { on: false, id: -1, ox: 0, oy: 0, dx: 0, dy: 0 };
const UI = {};   /* 캔버스 버튼 영역 */

/* MD1-fn 새 모드: 오늘의 도전(daily)은 규칙만 날짜로 바꾼 장, 무한의 밤(endless+cfg.en)은 끝없이 세지는 밤 */
function mdC(cfg, C) { return cfg && cfg.dcRule && C ? Object.assign({}, C, { rule: cfg.dcRule }) : C; }
function mdEnNight(i, B0, C) { const n = i + 1, boss = n % 5 === 0 && n % 10 !== 0, nem = n % 10 === 0, el = !boss && (n % 3 === 0 || nem), pool = [C && C.boss, 'mujang', 'zbear', 'ztiger', 'zox'].filter(k => k && EN[k]), g = Math.min(2, 1 + 0.035 * i);
  return Object.assign({}, B0, { name: n + '번째 밤', hp: B0.hp * Math.pow(1.14, i), rate: [B0.rate[0] * g, B0.rate[1] * g], dur: 45, kind: boss && pool.length ? 'boss' : el ? 'elite' : 'normal', boss: boss && pool.length ? pool[(Math.floor(n / 5) - 1) % pool.length] : null, elites: boss ? [0.35] : el ? [0.5] : [] }); }   /* 밤마다 체력 x1.14, 몰려오는 속도는 2배까지만(렉 예산), 5밤 우두머리·10밤 숙적·3밤 정예 */
function mdNemC() { return G && G.mode === 'endless' && G.cfg && G.cfg.en && (G.night + 1) % 10 === 0 ? { k: 1.3, at: 0 } : null; }
function mdHud(x0) { const n = G.night + 1, nb = Math.ceil(n / 5) * 5, k = nb - n, nem = nb % 10 === 0;   /* MD2-hudfn 무한의 밤: 'N번째 밤' + 다음 우두머리(5밤)·숙적(10밤)까지 남은 밤 */
  panel(x0 - 300, 102, 316, 52, 26, 'rgba(10,14,18,.75)', null);
  txt(mdTx('nightN', '{n}번째 밤').replace('{n}', n), x0 - 284, 119, 22, '#ffe9a8', 'left');
  const s = k === 0 ? mdTx(nem ? 'nemNow' : 'bossNow', nem ? '숙적의 밤!' : '우두머리의 밤!') : mdTx(nem ? 'nemIn' : 'bossIn', '{n}밤 뒤 ' + (nem ? '숙적' : '우두머리')).replace('{n}', k);
  txt(s, x0 - 284, 142, 15, k === 0 ? '#ff8a7a' : '#cfd4df', 'left'); }
function mdTx(k, d) { try { return window.KZMDT ? window.KZMDT(k) : d; } catch (e) { return d; } }
function mdScore(res) { const c = G.cfg || {};
  if (G.mode === 'daily') { const sv = res.win ? res.waves : Math.max(0, res.wave - 1), par = ((res.st3 && res.st3.durT) || 0) + 60 * res.waves, tb = res.win && par > 0 ? 1 + 0.5 * Math.max(0, Math.min(1, 1 - res.time / par)) : 1; res.mdSv = sv; res.mdTb = Math.round(tb * 100) / 100; return Math.min(300000, Math.round(Math.max(1, sv) * (res.kills | 0) * tb)); }
  if (G.mode === 'endless' && c.en) { const sv = Math.max(0, res.wave - 1); res.mdSv = sv; return Math.min(2009999, sv * 1e4 + Math.min(9999, res.kills | 0)); }
  return 0; }
function newGame(cfg) {
  cfg = Object.assign({ chapter: 1, heroLv: 1, atk: 1, hp: 1, companions: ['dokkaebi'], skillStars: {}, weapon: 'bow', items: [], mode: 'adventure', hqLv: 1 }, cfg || {});
  const ch = clamp(cfg.chapter | 0, 1, D.CHAPTERS.length), C0 = cfg.act >= 3 && D.actC && D.actC(cfg.act) ? D.actC(cfg.act)[ch - 1] : cfg.act === 3 && D.ACT3C ? D.ACT3C[ch - 1] : (cfg.nightmare && D.nmC ? D.nmC(ch) : D.CHAPTERS[ch - 1]); /*MD1-c*/ const C = mdC(cfg, C0);   /* 2막 악몽 새 얼굴 NMC1 */   /* 3~10막: 막 안 번호 1~30 */   /* 3막(61~90장): 막 안 번호 1~30 */
  /* 장비 합계 */
  const IS = window.JZI && cfg.items && cfg.items.length ? window.JZI.sum(cfg.items) : { atk: 0, hp: 0, speed: 0, fx: {}, weapon: null };
  if (IS.weapon) cfg.weapon = IS.weapon;
  if (C.rule === 'equal') { const EQ = 1 + 0.11 * ((cfg.act >= 3 ? ch + 30 * (cfg.act - 1) - 1 : ch) - 1); cfg.atk = EQ * 1.1; cfg.hp = EQ * 1.1; cfg.heroLv = 1; }   /* 7막 재판정: 모두 같은 힘 */
  if (C.rule === 'equal' && cfg.act >= 4) { const g5 = ch + 30 * (cfg.act - 1); cfg.atk = 0.45 * g5; cfg.hp = 0.24 * g5; cfg.heroLv = Math.round(0.88 * g5); IS.atk = 0; IS.hp = 0; }   /* AD5 평등 규칙: 4막부터 재판정 '모두 같은 힘'을 그 장 표준 힘으로(옛 식은 처용 레벨 1·공격 x26 이라 7막 25장 적 체력 x43 을 못 이겨 첫 밤 0/6) */
  const atk0 = cfg.itemsFxOnly ? cfg.atk : cfg.atk * (1 + IS.atk / 100), hp0 = cfg.itemsFxOnly ? cfg.hp : cfg.hp * (1 + IS.hp / 400);
  /* 판 등급: 계정이 그 장에 비해 강할수록 적도 세진다(상한 2.4배). 보상도 같은 배율로 올라간다 */
  const POW = Math.sqrt(Math.max(0.2, atk0) * Math.max(0.2, hp0)) * (1 + 0.04 * ((cfg.heroLv | 0 || 1) - 1)), EXPV = 1 + 0.11 * ((cfg.act >= 3 ? ch + 30 * (cfg.act - 1) - 1 : cfg.nightmare ? ch + 29 : ch) - 1);
  const TIERK = (cfg.mode || 'adventure') === 'adventure' ? Math.min(4, Math.max(1, 1 + 0.75 * (POW / EXPV - 1.2))) : 1;
  const LAY = D.layoutOf(ch); PADS = LAY.pads; LANE_X = LAY.lanes;
  const PKEY = cfg.skin && SMETA['player_' + cfg.skin] ? 'player_' + cfg.skin : 'player'; try { need(PKEY); } catch (e) {}
  try { const N0 = D.nightsOf(ch); const ks = new Set([...C.pool.map(k => (EN[k] && EN[k].spr) || k), (EN[C.elite] && EN[C.elite].spr) || C.elite, C.boss, ...(cfg.companions || []).map(id => COMP[id] && COMP[id].spr), 'sp_dragon', 'sp_tiger', 'sp_phoenix', 'sp_turtle', ...Object.keys(D.SOLDIER || {}), ...Object.keys(N0[0].mix || {})].filter(Boolean)); try { LD2.plan(N0, cfg, PKEY); } catch (e2) {} /* LD2-plan 첫 밤 캐릭터 먼저 */ preload([...ks], ['walk', 'atk', 'hit', 'die', 'run', 'idle']); } catch (e) {} setTimeout(() => warmStage(1), 200); for (const ms of [1000, 2200, 3400, 4600, 7000]) setTimeout(() => warmStage(2), ms);
  WD.actArt = C.act >= 4 && D.actArt ? Object.assign({}, D.actArt(C.act) || {}, { act: C.act, mirror: !!C.mirror }) : null; UI5.rb = 0; ui5Pre(C, LAY); /* UI5-pre */ WORLD = WD.build(C.theme, LAY); /* CG1 */ try { cgWorld(WORLD, C); } catch (e) {}   /* 4~10막 바닥·소품 그림 */
  FX.reset();
  const wp = WEAPON[cfg.weapon] || WEAPON.bow;
  const fx = IS.fx || {}; if (cfg.afx) for (const k in cfg.afx) fx[k] = (fx[k] || 0) + cfg.afx[k];   /* 장비 부가 옵션·고유 효과(meta afxSum) */
  const SB = cfg.sets || {};
  if ((SB.mugwan || 0) >= 4) fx.dmgCut10 = (fx.dmgCut10 || 0) + 1; if ((SB.seonbi || 0) >= 2) fx.xp15 = (fx.xp15 || 0) + 1; if ((SB.seonbi || 0) >= 4) fx.reroll1 = (fx.reroll1 || 0) + 1; if ((SB.cheoyong || 0) >= 4) fx.ultCd20 = (fx.ultCd20 || 0) + 1;
  const hpMax = Math.round(120 * hp0 * ((SB.mugwan || 0) >= 2 ? 1.1 : 1) * (1 + 0.06 * (cfg.heroLv - 1)) * (cfg.firstPlay && (cfg.chapter | 0) === 1 && !cfg.act && !cfg.nightmare ? 1.3 : 1));   /* P1 1장 첫 판 처용 체력 +30% */
  const mode = cfg.mode || 'adventure';
  let nights = cfg.act >= 3 && D.actNights && D.actC && D.actC(cfg.act) ? D.actNights(cfg.act, ch) : cfg.act === 3 && D.a3Nights ? D.a3Nights(ch) : D.nightsOf(ch);
  if (C.rule === 'longnight') nights = nights.map(x => Object.assign({}, x, { dur: Math.round((x.dur || 50) * 1.5) }));   /* 7막 재판정: 밤이 길다 */
  if ((C.rule === 'solo' || C.rule === 'towers') && cfg.companions) cfg.companions = [];   /* 7막 재판정: 처용 홀로 / 탑만 */
  /* 2막 악몽: 같은 지도·목표, 적이 훨씬 세고 많다 (장마다 곡선) */
  const NMK = mode !== 'adventure' ? null : cfg.act >= 3 && D.actK ? D.actK(cfg.act, ch) : cfg.act === 3 && D.a3K ? D.a3K(ch) : cfg.nightmare ? D.nmK(ch) : null;
  if (NMK && cfg.nightmare && !(cfg.act >= 3)) { const q = v => Array.isArray(v) ? v[0] + (v[1] - v[0]) * Math.min(1, Math.max(0, (ch - 1) / 29)) : v || 1, w = i => (TWK.nmw ? TWK.nmw[Math.min(i, TWK.nmw.length - 1)] : 1) * (TWK.nmc && TWK.nmc[ch] != null ? TWK.nmc[ch] : 1), H = q(TWK.nmh), Dm = q(TWK.nmd), d0 = NMK.dmg; NMK.rate *= q(TWK.nmr); NMK.hw = i => Math.pow(H, w(i)); Object.defineProperty(NMK, 'dmg', { get: () => d0 * Math.pow(Dm, w(G && G.nm === NMK ? G.night | 0 : 0)), configurable: true, enumerable: true }); }   /* TW3-nm 악몽 막 배율 */
  if (NMK) nights = nights.map((n, i) => Object.assign({}, n, { dhp: n.dhp != null ? n.dhp : n.hp, hp: n.hp * NMK.hp * (NMK.hw ? NMK.hw(i) : 1) /* TW3-nw 악몽 밤별 */, rate: [n.rate[0] * NMK.rate, n.rate[1] * NMK.rate], elites: n.boss ? n.elites : (n.elites.length ? n.elites.concat([0.8]) : [0.55]), kind: n.boss ? n.kind : 'elite' }));
  ad7tw(cfg.act | 0, ch); if (NMK && cfg.nightmare && !(cfg.act >= 3) && mode === 'adventure' && D.AD7 && D.AD7.nx && D.AD7.nx[ch]) { const X7 = D.AD7.nx[ch]; nights = nights.map((n, i) => X7[i] ? Object.assign({}, n, X7[i], { mix: Object.assign({}, n.mix, X7[i].mix || {}) }) : n); }   /* AD7-nx 악몽 장 밤 섞임 덮기(30장 셋째 밤 철갑 황소 떼) */
  if (mode === 'gold' || mode === 'xp') nights = nights.slice(0, 3).map((n, i) => Object.assign({}, n, { name: (i + 1) + '번째 밤', kind: i === 2 ? 'elite' : 'normal', boss: null, elites: i === 2 ? [0.5] : [], dur: 45 }));
  /* 역병 굴 탐험(던전, 11-30): 짧은 2밤 — 전투/정예/보스 방, 층이 깊을수록 단단 */
  if (mode === 'dungeon') { const K = cfg.dgHpK || 1, bossR = cfg.dgKind === 'boss', last = nights[nights.length - 1], st0 = cfg.dgKind === 'elite' ? Math.min(2, nights.length - 2) : 0; const src = bossR ? [nights[Math.max(0, nights.length - 3)], last] : nights.slice(st0, st0 + 2); nights = src.map((n, i, a) => Object.assign({}, n, { name: (i + 1) + '번째 밤', hp: n.hp * K, dur: bossR && i === a.length - 1 ? Math.max(60, n.dur || 60) : 40, boss: bossR && i === a.length - 1 ? n.boss : null, kind: bossR && i === a.length - 1 ? 'boss' : cfg.dgKind === 'elite' && i === 1 ? 'elite' : 'normal', elites: cfg.dgKind === 'elite' ? [0.4, 0.75] : bossR && i === a.length - 1 ? (n.elites || []) : [] })); }
  if (mode === 'endless' && cfg.en) { cfg.__enB = nights[0]; nights = [mdEnNight(0, nights[0], C)]; }   /* MD1-n 무한의 밤: 그 장 첫 밤에서 시작해 새벽마다 한 밤씩 늘림 */
  if (mode === 'boss') nights = [Object.assign({}, nights[nights.length - 1], { name: '우두머리 토벌', dur: 90, elites: [0.01], rate: [0.8, 1.6] })];
  /* 월드 보스·문파 보스: 정해진 거대 보스 하나와 90초 동안 피해량 겨루기 (보스는 쓰러지지 않을 만큼 단단하다) */
  if (mode === 'boss' && cfg.wbBoss && EN[cfg.wbBoss]) nights = [Object.assign({}, nights[0], { name: cfg.wbName || '월드 보스', boss: cfg.wbBoss, kind: 'boss', dur: 90, elites: [0.01], rate: [0.6, 1.2] })];
  /* 아레나: 좀비 대신 상대 처용과 상대 영웅 2명. 90초 안에 상대 처용을 쓰러뜨리면 승리 */
  if (mode === 'arena') nights = [Object.assign({}, nights[0], { name: '아레나 결투', boss: null, kind: 'boss', dur: 90, elites: [], rate: [0.0001, 0.0001], mix: {} })];
  if (mode === 'adventure' && C.objective === 'survive') nights = nights.map((n, i) => Object.assign({}, n, { rate: [n.rate[0] * (ch <= 6 ? 1.12 : 1.25), n.rate[1] * (ch <= 6 ? 1.12 : 1.25)], boss: null, elites: n.boss ? [0.3, 0.7] : n.elites, kind: n.boss ? 'elite' : n.kind }));
  const FT1 = !!(cfg.firstPlay && ch === 1 && !cfg.act && !cfg.nightmare && mode === 'adventure' && nights.length >= 4 && !(typeof location !== 'undefined' && /[?&]noft1=1/.test(location.search || ''))); if (FT1) { const NL = nights[nights.length - 1]; nights = [Object.assign({}, nights[0], { dur: 32 }), Object.assign({}, nights[1], { dur: 38 }), Object.assign({}, NL, { name: nights[2].name, dur: 40, hp: NL.hp * 0.85, elites: [0.3], ft1Boss: 1 })]; }   /* FT1-nights 첫 10분(12-03): 1장 첫 판만 3밤(32·38·40초, 마지막 밤 작은 우두머리 하나) — 예전 4밤 약 6~7분(외부 기기 3대 모두 1장 못 끝냄). 1장 재도전·2장부터는 그대로. 끄기 ?noft1=1 */
  { const FK = { 3: [0.8, 0.75, 0.6, 0.85] }[ch]; if (FK && !NMK && !cfg.act && !cfg.nightmare && mode === 'adventure') nights = nights.map((x, i) => Object.assign({}, x, { hp: x.hp * FK[Math.min(i, FK.length - 1)], rate: [x.rate[0] * (i >= 2 ? 0.8 : 1), x.rate[1] * (i >= 2 ? 0.8 : 1)] }, x.boss && i === nights.length - 1 ? { elites: [0.35] } : {})); }   /* FT1-curve 3장 절벽 완화(2장 3번째 밤 체력 1.4 → 3장 4.1 이던 것, 첫 도전 시뮬 3/8 → 목표 70%, 3·4번째 밤 물량 x0.8, 마지막 밤 우두머리(범) 둘 → 하나). 1막 모험만 */
  const shMax = Math.round((400 + (NMK ? ch + 29 : ch) * 60) * (1 + 0.2 * (fx.shrine20 || 0) + 0.15 * (fx.shrine15 || 0)));
  G = {
    cfg, ch, C, nights, chEl: D.chEl ? D.chEl(ch, !!cfg.nightmare, cfg.act >= 3 ? cfg.act : cfg.nightmare ? 2 : 1) : null, pkey: PKEY, nm: NMK, pzs: [], tierK: TIERK, night: 0, phase: 'day', t: 0, time: 0, spawnAcc: 0, dawnT: 0, slow: 1, mode, fx, atk0: atk0 * ((SB.cheoyong || 0) >= 2 ? 1.08 : 1), setBarracks: (SB.mugwan || 0) >= 6 ? 2 : 0, speed2: false, low: false,
    gold: C.rule === 'nogold' ? 0 : Math.round((170 + 14 * (ch - 1) + 60 * (fx.startGold60 || 0)) * ((cfg.retryLv | 0) >= 1 ? 1.2 : 1)),   /* RT1 재도전 응원 */ kills: 0, startT: performance.now(), hq: clamp(cfg.hqLv | 0 || 1, 1, 5), coinAcc: 0, bossDmg: 0, linkBonus: 0, killHealN: 0, lastStandUsed: false, shield: 0, shotN: 0,
    walls: D.WALLS.map(w => ({ x: w.x, gate: !!w.gate, hp: 0, max: (w.gate ? 420 : 280) * (1 + 0.35 * (ch - 1)), hitT: 0, built: false })), wallLv: 0,
    pickups: [], waves: [], clones: [], missions: null,
    shrine: { x: SHRINE.x, y: SHRINE.y, r: SHRINE.r, hp: shMax * ((cfg.retryLv | 0) >= 2 ? 1.1 : 1) * (cfg.firstPlay && ch === 1 ? 1.3 : 1), max: shMax * ((cfg.retryLv | 0) >= 2 ? 1.1 : 1) * (cfg.firstPlay && ch === 1 ? 1.3 : 1), hitT: 0 },   /* RT1b · NB2 1장 첫 판 사당 +30% */
    player: { x: CX, y: WALL_Y - 80, r: 16, hp: hpMax, max: hpMax, sp: 215 * (C.rule === 'sandstorm' ? 0.8 : 1) * (1 + IS.speed + 0.1 * (fx.speed10 || 0)) * (1 + ({ pony: 0.1, tiger: 0.15, haetae: 0.15, crane: 0.2 }[cfg.mount] || 0)), cd: 0.3, rate: wp.rate * Math.pow(0.85, fx.haste15 || 0) * Math.pow(0.9, fx.haste10 || 0), dmg: wp.dmg * (C.rule === 'towers' ? 0.35 : 1), range: wp.range,
              face: -Math.PI / 2, hitT: 0, lv: 1, xp: 0, moving: false, recoil: 0, muzzle: 0, invT: 0 },
    weapon: cfg.weapon in WEAPON ? cfg.weapon : 'bow',
    sk: {}, skT: {}, turrets: [], enemies: [], shots: [], eshots: [], orbs: [], coins: [], zones: [], vortexes: [], corpses: [], tele: [],
    guards: [], comps: [], queue: [], beams: [], marks: [],
    ult: 12, ultMax: 30 * (1 - 0.2 * Math.min(2, fx.ultCd20 || 0)), cult: 18, cultMax: 35, auto: false, banner: null, title: null, cutin: null, alertT: 0, bubble: null, bubbleCd: 0,
    dmg: { skill: 0, hero: 0, building: 0, player: 0 }, pendingLv: 0, rerolls: 1 + (fx.reroll1 || 0), padKey: '', nearPad: -1, bossRef: null, dark: 0
  };
  try { for (const id of (cfg.companions || []).slice(0, 2)) if (COMP[id]) { need(COMP[id].spr); } } catch (e) {} /*SM1-pre2*/ (cfg.companions || []).slice(0, 2).forEach((id, i) => { if (COMP[id]) G.comps.push({ id, x: CX + (i ? 60 : -60), y: WALL_Y - 40, cd: 1 + i * 0.4, face: 0, t: 0, fire: 0, active: i < D.HQ[G.hq].comps, drop: 0 }); });
  try { if (window.KZBOND && window.KZBOND.battleDuo) window.KZBOND.battleDuo(G); } catch (e) {} /*BD1-duo 두 영웅 인연 전투 대사*/
  G.ft1 = FT1 ? 1 : 0; /* FT1-g */
  const els = G.comps.map(c => COMP[c.id].el);
  G.res = els.length === 2 && els[0] === els[1] ? els[0] : null;
  if (mode === 'dungeon' && cfg.dgHpF) G.player.hp = Math.max(1, Math.round(G.player.max * Math.min(1, cfg.dgHpF)));   /* 던전: 층을 넘어 체력 이어짐 */
  if (mode === 'challenge') G.missions = [{ n: '적 ' + (150 + ch * 30) + '마리 물리치기', ok: () => G.kills >= 150 + ch * 30 }, { n: '사당 내구도 절반 넘게 지키기', ok: () => G.shrine.hp >= G.shrine.max * 0.5 }, { n: '신력 기술 하나 각성하기', ok: () => SKILLS.some(s => s.kind === 'atk' && aw(s.id)) }];
  FX.low = false;
  if ((SB.cheoyong || 0) >= 6) { G.sk.dance = 1; G.skT.dance = 0.5; }
  if ((SB.seonbi || 0) >= 6) { const at = SKILLS.filter(s => s.kind === 'atk' && !G.sk[s.id] && (!D.skUnlocked || D.skUnlocked(s.id, ch, NMK))); const s0 = at[(Math.random() * at.length) | 0]; if (s0) { G.sk[s0.id] = 1; G.skT[s0.id] = 0.5; } }
  if (cfg.dcSk) for (const id of cfg.dcSk) if (SKILLS.some(s => s.id === id)) { G.sk[id] = 1; G.skT[id] = 0.5; }   /* MD1-sk 오늘의 도전 정해진 시작 기술 3개 */
  try { if (mode !== 'arena') { const keep = new Set(['player', PKEY]); for (const n of G.nights) [n.base, n.eliteType, n.boss, ...(n.allow || []), ...Object.keys(n.mix || {})].forEach(t => { if (t && EN[t]) keep.add(EK(t)); }); for (const id of cfg.companions || []) if (COMP[id] && COMP[id].spr) keep.add(COMP[id].spr); let fr = 0; for (const k in SPR) { const sp = SPR[k]; if (keep.has(k) || !sp.__S || /^(s_|sp_|guard_|tur_)/.test(k)) continue; delete SPR[k]; SLOAD[k] = 0; fr++; } if (fr) CELLC.clear(); } } catch (e) {}   /* LAG9-gc 던전은 층마다 다른 장 적 → 안 쓰는 적 그림을 놓아줌(다시 나오면 받아 둔 줄인 그림으로 금방) */
  camX = CX - W / 1.0; camY = H - VH; zoom = 0.5;
  stage.style.display = 'block';
  for (const id of ['ovEnd', 'ovLevel', 'ovPause', 'ovTitle']) $(id).classList.remove('on');
  startDay();
}
const skLv = id => G.sk[id] || 0;
const fxN = k => (G.fx && G.fx[k]) || 0;
const aw = id => !!(G.evo && G.evo[id]);
/* 디펜스 중심(11-25): 처용 무력 0.8배, 신력 카드 +25% — 영웅은 heroK 로 되돌린다 */
const PNERF = 0.8;
const atkMul = () => PNERF * G.atk0 * (1 + 0.08 * (G.cfg.heroLv - 1)) * (1 + 0.25 * skLv('power'));
/* 시설은 적 체력에 맞춰 장별로 강해지고(위력·내구) 기술 피해는 0.72배 — 탑이 주력이 되게 */
const TWK = window.TW1K = {"tsx":0.08,"tkx":0.5,"lvg":0.55,"bld":1.15,"early":1.3,"upc":0.8,"rb":1.4,"rs":0.55,"r1":0.06,"r1c":0.008,"r1m":0.22,"r2":0.32,"rsp":1.2,"rng":1.1,"ech":5,"re":0.75,"r0":0.05,"rs2":0.3,"rsp2":1.35,"tkx2":0.2}; /* TW1-k 방어 타워 비중(12-08): 탑 화력·강화·돌진형·하늘 적 */
const tScale = () => { const N = G.nights && G.nights[Math.min(G.night, G.nights.length - 1)]; return Math.max(1, Math.pow((N && N.hp) || 1, 0.7 + TWK.tsx)) * Math.pow(Math.max(1, G.tierK || 1), (G.cfg && ((G.cfg.act | 0) >= 2 || G.nm)) ? TWK.tkx2 : TWK.tkx); };
Object.assign(TWK, {"tkx2":0.1}); /* TW2-k 탑 비중 2차(12-08): 2막 이후 계정 강도 지수 0.2->0.1 */
Object.assign(TWK, {"bldG":0.85,"rG":0.15,"nmh":[3.7,7],"nmd":[1.9,2.3],"nmw":[0.1,0.35,0.8,1.2,1.45,1.6],"nmc":{"15":0}}); /* TW3-k 탑 비중 3차(12-08): 관문·막별 돌진형·악몽 */
function ad7tw(A, ch) { const t = D.AD7 && D.AD7.tw; if (!t) return; const c = (t.c && t.c[A + ':' + ch]) || {}; TWK.rA = Object.assign({}, t.rA, c.rA); TWK.rsA = Object.assign({}, t.rsA, c.rsA); } ad7tw(0, 0); /* AD7-tw 막별 돌진형 비율(rA)·처용 피해(rsA), 장 덮기 c{'막:장'}: 값은 data_acts.js D.AD7, 판 시작마다 다시 */ function ad7nb() { return G && G.cfg && G.cfg.nightmare && !(G.cfg.act >= 3) && (G.mode || 'adventure') === 'adventure' && D.AD7 && D.AD7.nb && D.AD7.nb[G.ch] || null; }
function twGate() { return !!(G && G.cfg && (G.cfg.act | 0) >= 4 && !G.cfg.nightmare && (G.mode || 'adventure') === 'adventure' && (G.cfg.chapter === 22 || G.cfg.chapter === 30)); }   /* TW3-g 관문 장 */
function twOn() { return !!(G && G.cfg && (G.mode || 'adventure') === 'adventure' && !G.cfg.wbBoss && !G.cfg.firstPlay && ((G.cfg.act | 0) >= 2 || G.nm || G.ch >= 3)); }
function twPlan() { if (!G || G.twN === G.night) return G && G.twP; G.twN = G.night; const nL = LANE_X.length, p = G.player; let far = 0, fd = -1; for (let i = 0; i < nL; i++) { const d = Math.abs(LANE_X[i] - (p ? p.x : D.CX)) + Math.random() * 120; if (d > fd) { fd = d; far = i; } } const pool = ((G.C && G.C.pool) || []).concat(Object.keys((curN() || {}).mix || {})); G.twP = { lane: far, rush: twOn(), fly: pool.some(k => EN[k] && EN[k].fly) }; return G.twP; }
function twEarly() { return !(G.cfg.act | 0) && !G.nm && G.ch <= TWK.ech; }   /* 1막 3~5장: 셋째 밤부터 조금(5%), 덜 단단 */
function twRate() { const A = G.cfg.act | 0; if (twEarly()) return G.night < 2 ? 0 : TWK.r0; return A >= 2 || G.nm ? (twGate() && TWK.rG != null ? TWK.rG : TWK.rA && TWK.rA[A >= 3 ? A : 2] != null ? TWK.rA[A >= 3 ? A : 2] : TWK.r2) * (TWK.rn && TWK.rn[Math.min(G.night | 0, TWK.rn.length - 1)] != null ? TWK.rn[Math.min(G.night | 0, TWK.rn.length - 1)] : 1) /* TW3-r */ : Math.min(TWK.r1m, TWK.r1 + TWK.r1c * G.ch); }
function twRush(e, o) { if (!twOn() || o.boss || o.elite || o.small || o.nem || o.rise || EN[e.type].fly) return; const rr = twRate(); if (!(rr > 0) || Math.random() >= rr) return; const P = twPlan(); e.twRu = 1; /* TW3-fx1 */ e.sp *= ((G.cfg.act | 0) >= 2 || G.nm) ? TWK.rsp2 : TWK.rsp; if (LANE_X[P.lane] != null) e.x = LANE_X[P.lane] + rnd(-40, 40); }   /* 사당 돌진형: 처용을 무시하고 먼 길로 */
function twHurtK(e, src) { if (!(e.twRu /* TW3-fx2 */ || (EN[e.type] && EN[e.type].fly && twOn() && !twEarly()))) return 1; return src === 'building' ? TWK.rb : twEarly() ? TWK.re : ((G.cfg.act | 0) >= 2 || G.nm) ? (TWK.rsA && TWK.rsA[(G.cfg.act | 0) >= 3 ? G.cfg.act | 0 : 2] != null ? TWK.rsA[(G.cfg.act | 0) >= 3 ? G.cfg.act | 0 : 2] : TWK.rs2) /* TW3-s */ : TWK.rs; }
function twBld() { return (twGate() ? (TWK.bldG || 1) : 1) /* TW3-g2 */ * (((G.cfg.act | 0) >= 2 || G.nm) ? (TWK.bld2 || 1) : 1) /* TW2-b */ * TWK.bld * (G.ch <= 2 && !(G.cfg.act | 0) && !G.nm ? TWK.early : 1); }
function twTick(dt) { if (!G.enemies || FX.low) return; let k = 0; for (const e of G.enemies) if (e.twRu /* TW3-fx3 */ && !e.dead && k++ < 6 && Math.random() < dt * 2) FX.p({ kind: 'glow', x: e.x + rnd(-6, 6), y: e.y - 2, vy: -8, life: 0.3, s: 10, s2: 3, c: '255,70,40' }); }
function twDraw() { if (!G || G.phase !== 'day' || !twOn()) return; const P = twPlan(); if (!P) return; const a = 0.8 + 0.2 * Math.sin(G.t * 4); ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  LANE_X.forEach((L, i) => { const red = P.rush && i === P.lane, pts = []; for (let t = 0.08; t <= 0.86; t += 0.04) pts.push(D.lanePt(L, t, i)); ctx.globalAlpha = red ? a : 0.6; ctx.strokeStyle = red ? 'rgba(255,60,30,1)' : 'rgba(255,240,210,1)'; ctx.lineWidth = red ? 22 : 10; ctx.setLineDash(red ? [] : [22, 18]); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 6; ctx.beginPath(); pts.forEach((q, j) => j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke(); ctx.setLineDash([]);
    const ch = red ? [0.3, 0.5, 0.7, 0.84] : [0.84]; for (const t of ch) { const q = D.lanePt(L, t, i), q2 = D.lanePt(L, t + 0.02, i), an = Math.atan2(q2.y - q.y, q2.x - q.x), sz = red ? 46 : 30; ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(q.x + Math.cos(an) * sz, q.y + Math.sin(an) * sz); ctx.lineTo(q.x + Math.cos(an + 2.5) * sz, q.y + Math.sin(an + 2.5) * sz); ctx.lineTo(q.x + Math.cos(an - 2.5) * sz, q.y + Math.sin(an - 2.5) * sz); ctx.closePath(); ctx.fill(); } });
  if (P.fly && G.shrine) { const sh = G.shrine, x0 = D.CX + (P.lane % 2 ? -260 : 260), y0 = 60; ctx.globalAlpha = 0.8 + 0.2 * Math.sin(G.t * 3); ctx.strokeStyle = 'rgba(200,150,255,1)'; ctx.lineWidth = 12; ctx.setLineDash([10, 16]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + sh.x) / 2 + (P.lane % 2 ? -160 : 160), (y0 + sh.y) / 2, sh.x, sh.y - 120); ctx.stroke(); ctx.setLineDash([]);
    for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x0, y0 + 30); ctx.quadraticCurveTo(x0 + s2 * 34, y0 - 4, x0 + s2 * 70, y0 + 26); ctx.stroke(); } }
  ctx.restore(); }
/* HB3 */ const HERO_ULT = {"honggildong":1.2 /* HGD9u */, "heojun":2.04,"wonhyo":5.5,"dosa":1.25,"jangyeongsil":1.66,"kimchungseon":1.94,"uibyeong":1.5,"dongja":1.64,"daejang":2.5,"podol":2.45,"bari":1.1,"eulji":0.72}; /* HB1 */ const HERO_CAL = {"posu":1.24,"heojun":1.6,"imugi":0.6,"wonhyo":1.6,"sumunjang":1.43,"dosa":1.6,"jangyeongsil":1.6,"sadaham":1.5,"gumiho":0.85,"hwawon":0.95,"gwangdae":1.15,"kimchungseon":1.6,"samyeong":1.27,"honggildong":1.6, /* HGD9a 분신 상시 → 큰 기술 순간 분신: 평소 비수 위력 보정 */"uibyeong":1.6,"bobusang":0.77,"daejanggeum":0.6,"yisunsin":0.6,"dokkaebi":0.6,"haenyeo":0.62,"dongja":1.6,"jeonwoochi":0.67,"gangamchan":0.92,"daejang":1.6,"podol":1.6,"bari":1.6,"eulji":0.6}; const ULT_G = { 0: 45, 1: 42, 2: 40, 3: 38, 4: 35 }; const heroK = id => (0.8 / PNERF) * (1 + 0.35 * skLv('h_' + id)) * gradeK(id) * (HERO_CAL[id] || 1);
const HSK = id => (G && G.cfg && G.cfg.heroSk && G.cfg.heroSk[id]) || [1, 1];
const GRK = { 0: 0.75, 1: 0.82, 2: 0.9, 3: 1.05, 4: 1.35 }; const gradeK = id => { const g = G && G.cfg && G.cfg.heroG ? G.cfg.heroG[id] : null; return g == null ? 1 : (GRK[g] || 1); }; /* 등급이 높을수록 확실히 세게: 일반 0.75 · 희귀 0.9 · 영웅 1.05 · 전설 1.35 (사용자 11-29) */ /* 영웅 고유 기술·궁극기 강화 Lv(사용자 11-29) */
const skK = id => { const l = HSK(id)[0]; return (1 + 0.15 * (l - 1)) * (l >= 5 ? 1.2 : 1); };
const ulK = id => { const l = HSK(id)[1]; return (1 + 0.2 * (l - 1)) * (l >= 5 ? 1.25 : 1); };
/* 원소 배율: 공명 +25%, 동료 연계 +20% */
const chElK = el => 1;   /* 장 약점은 적 계열 상성(D.elVs)으로 합쳐짐 */   /* 이 장의 원소 약점 */
const TUR_EL = { fire: 'fire', hwacha: 'fire', general: 'fire', talisman: 'qi', cannon: 'metal', arrow: 'metal', lady: 'ice', well: null, mine: null, barracks: 'metal' };
const heroEls = id => { const C0 = COMP[id] || {}; return [C0.el, C0.el2].filter(Boolean); };   /* 계열 상성(사용자 11-28) */
const synN = el => el ? G.comps.filter(c => c.active && heroEls(c.id).indexOf(el) >= 0).length : 0;
const heroSyn = id => { const E = heroEls(id); let n = 0; for (const k in G.sk) { const S0 = SKILLS.find(o => o.id === k); if (S0 && S0.kind === 'atk' && E.indexOf(S0.el) >= 0) n++; } return 1 + Math.min(0.32, 0.08 * n); };
const elMul = el => (1 + (G.res && G.res === el ? 0.25 : 0) + (synN(el) >= 2 ? 0.35 : synN(el) === 1 ? 0.2 : 0)) * chElK(el);
const compMul = () => 1 + 0.3 * fxN('compDmg30') + G.linkBonus + 0.4 * skLv('bond');
const starMul = id => 1 + 0.15 * ((G.cfg.skillStars || {})[id] || 0);
const xpNeed = lv => 6 + lv * 5 + Math.floor(lv * lv * 0.1);   /* 카드 수는 줄이지 않는다(사용자 결정): 한 판 약 40장 */
const curN = () => G.nights[Math.min(G.night, G.nights.length - 1)];
const isNight = () => G.phase === 'night';

/* ===== 전투 재미 개편: 카드 위력, 진화, 시설×영웅 짝, 판 목표, 손맛 ===== */
const CARD_K = 1.6;                                   /* 공격 기술 한 장의 기본 위력 배율 */
const lvK = lv => CARD_K * (1 + 0.12 * (lv - 1));    /* 단계마다 눈에 띄게 세진다 */
function vib(p) {}   /* FEEL1-vib 예전 진동 호출은 끔 — 진동은 vibK: 처용 큰 피격·궁극기 발동·우두머리 처치·승패만 15~40ms, iOS·PC 는 없음 */
let vibLast = 0; const VIBMS = { hurt: 30, ult: 25, boss: 40, win: 35, lose: 40 };
function vibK(k) { try { if (localStorage.getItem('kz_vib') === '0' || !navigator.vibrate || !(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return; const n = performance.now(); if (n - vibLast < (k === 'hurt' ? 1200 : 300) && k !== 'win' && k !== 'lose') return; vibLast = n; navigator.vibrate(VIBMS[k] || 20); } catch (e) {} }
function hitStop(ms, force) { if (!G) return; const n = performance.now(); if (n - (G.__hsR || -9e9) < (force ? 300 : 1000)) return; G.__hsR = n; G.hsN = (G.hsN || 0) + 1; G.freezeT = Math.max(G.freezeT || 0, Math.max(0.02, ms / 1000 / (G.speed2 ? 2 : 1))); }   /* 히트스톱: 큰 한 방만, 1초에 한 번(정예·우두머리 처치는 0.3초), 2배속이면 절반 */
let SHKV = null; function feelShk() { if (SHKV == null) { try { const v = parseFloat(localStorage.getItem('kz_shake')); SHKV = isNaN(v) ? 1 : v; } catch (e) { SHKV = 1; } } return SHKV; }
window.KZSHK = v => { try { localStorage.setItem('kz_shake', v); } catch (e) {} SHKV = +v; };   /* 설정: 화면 흔들림 보통 1 / 약하게 0.5 / 끄기 0 */
/* 시설 × 영웅 짝 효과 */
const PAIRS = [
  { id: 'p_yi',   hero: 'yisunsin',     tur: 'arrow',    n: '이순신 + 망루',       d: '망루 화살이 불화살이 된다 (위력 +50%, 불태움)' },
  { id: 'p_gang', hero: 'gangamchan',   tur: 'talisman', n: '강감찬 + 부적탑',     d: '번개가 2번 더 옮겨 붙고 위력 +40%' },
  { id: 'p_dae',  hero: 'daejanggeum',  tur: 'well',     n: '대장금 + 우물',       d: '회복 2배, 처용이 쓰러지면 한 번 일어난다' },
  { id: 'p_won',  hero: 'wonhyo',       tur: null,       n: '원효대사 + 사당',     d: '20초마다 사당에 금빛 보호막' },
  { id: 'p_jeon', hero: 'jeonwoochi',   tur: 'hwacha',   n: '전우치 + 화차',       d: '신기전이 분신해 두 배로 날아간다' },
  { id: 'p_kim',  hero: 'kimchungseon', tur: 'barracks', n: '김충선 + 병영',       d: '병사의 첫 공격이 기습 치명타 (3배)' },
  { id: 'p_eul',  hero: 'eulji',        tur: 'cannon',   n: '을지문덕 + 화포',     d: '포탄이 얼음 폭발로 적을 얼린다' },
  { id: 'p_dok',  hero: 'dokkaebi',     tur: 'mine',     n: '도깨비 + 금광',       d: '금광 수입 2배, 처치 엽전 확률 +10%' },
  { id: 'p_hae',  hero: 'daejang',      tur: 'fire',     n: '최무선 + 화덕탑',       d: '불길 사거리 +40%, 위력 +50%' },
  { id: 'p_sam',  hero: 'samyeong',     tur: 'lady',     n: '사명대사 + 지하여장군', d: '기운 안의 적이 수시로 기절한다' },
  { id: 'p_jang', hero: 'jangyeongsil', tur: 'hwacha',   n: '장영실 + 화차',       d: '화포 장치가 더 오래 버티고 위력 +60%' }
];
const pairOn = id => !!(G && G.pairs && G.pairs[id]);
function pairOfTur(type) { return PAIRS.find(P => P.tur === type && pairOn(P.id)); }
function checkPairs() {
  if (!G.pairs) G.pairs = {};
  for (const P of PAIRS) {
    const ok = G.comps.some(c => c.active && c.id === P.hero) && (!P.tur || G.turrets.some(t => t.type === P.tur));
    if (ok && !G.pairs[P.id]) { G.pairs[P.id] = 1; G.banner = { s: '짝 완성! ' + P.n, t: 2.6, kind: 'win' }; G.bubble = { s: P.d, t: 3 }; sfx('level'); vib(40);
      const t = P.tur && G.turrets.find(o => o.type === P.tur); const x = t ? t.x : G.shrine.x, y = t ? t.y : G.shrine.y; FX.ring(x, y, 120, '255,215,110', 0.7, 12); FX.spark(x, y - 40, '255,230,150', 30, 340); }
    else if (!ok && G.pairs[P.id]) delete G.pairs[P.id];
  }
}
function pairTxt(type) { const P = PAIRS.find(Q => Q.tur === type); if (!P || !COMP[P.hero]) return ''; return '<p class="nx" style="color:#ffd36b">' + (pairOn(P.id) ? '<span>★ 짝 완성:</span> ' : '<span>짝:</span> <span>' + COMP[P.hero].n + '</span> <span>함께 출전 시</span> ') + '<span>' + P.d + '</span>' /* QA1-pair 조각으로 나눠 외국어 사전이 번역 */ + '</p>'; }
/* 판 목표 */
function objInit() {
  const type = (G.mode === 'adventure' && G.C.objective) || 'defend', O = D.OBJ[type] || D.OBJ.defend;
  G.obj = { type, n: O.n, d: O.d, saved: 0, lost: 0, total: 0, bt: 0, enr: false, bossKilledFast: false };
  if (type === 'annihilate') { let s = 0; for (const N of G.nights) s += N.dur * (N.rate[0] + N.rate[1]) / 2 * 1.35; G.obj.target = Math.round(s * 0.7 / 10) * 10; }
  if (type === 'escort') { G.obj.total = G.nights.length * 2; G.obj.need = Math.ceil(G.obj.total * 0.5); G.obj.refs = []; }
  if (type === 'beacon') { /* 봉화대: 탑 자리·길·석상과 140 이상 떨어진 곳(성벽 앞) */ let bx = CX - 300, yy = WALL_Y - 300, bd = -1; const laneD = (x, y) => Math.min(...LANE_X.map((L, i) => { let m = 1e9; for (let t = 0; t <= 1; t += 0.02) { const p = D.lanePt(L, t, i); if (Math.abs(p.y - y) < 40) m = Math.min(m, Math.abs(p.x - x)); } return m; }));
    for (const y of [WALL_Y - 240, WALL_Y - 330, WALL_Y - 430, WALL_Y - 530]) for (let x = 140; x <= WW - 140; x += 40) { const lp = laneD(x, y); if (lp < 90) continue; const pd = Math.min(1e9, ...PADS.map(pp => Math.hypot(pp[0] - x, pp[1] - y))), gd = Math.min(...Object.values(GUARD).map(g => Math.hypot(g.x - x, g.y - y))); if (pd < 190 || gd < 150) continue; const sc = Math.min(lp * 1.2, pd, gd) - Math.abs(y - (WALL_Y - 330)) * 0.15; if (sc > bd) { bd = sc; bx = x; yy = y; } }
    const hp = Math.round(G.shrine.max * 2.2); G.obj.beacon = { kind: 'beacon', x: bx, y: yy, r: 26, hp, max: hp, hitT: 0 }; }
  { const q7 = G.obj.beacon && ad7nb(); if (q7 && q7.h) { G.obj.beacon.max = G.obj.beacon.hp = Math.round(G.obj.beacon.max * q7.h); } }   /* AD7-bh 악몽 장 봉화대 체력 */
}
function objOk() {
  const O = G.obj, win = G.phase === 'win'; if (!O) return win;
  if (O.type === 'defend') return win && G.shrine.hp >= G.shrine.max * 0.5;
  if (O.type === 'escort') return win && O.saved >= O.need;
  if (O.type === 'bossTime') return win && !O.enr;
  if (O.type === 'annihilate') return win && G.kills >= O.target;
  return win;
}
/* 판 목표마다 유리한 빌드: 그 빌드 쪽 피해가 25% 세진다 */
const OBJ_BUILD = { beacon: ['building', '건설 위주'], bossTime: ['player', '공격 위주'], escort: ['hero', '영웅·병사 위주'], survive: ['building', '건설 위주'], annihilate: ['skill', '신력(기술) 위주'], defend: [null, '자유'] };
function objBuildK(src, e) { const B2 = G.obj && OBJ_BUILD[G.obj.type]; if (!B2 || !B2[0]) return 1; const s = src === 'skill' || src === 'player' ? (B2[0] === 'player' && src === 'skill' ? 'player' : src) : src; if (s !== B2[0]) return 1; return B2[0] === 'player' ? (e && (e.boss || e.elite) ? 1.35 : 1.15) : 1.25; }
function objText() {
  const O = G.obj; if (!O) return '';
  if (O.type === 'defend') return '목표 · 사당 ' + Math.round(G.shrine.hp / G.shrine.max * 100) + '% (50% 이상)';
  if (O.type === 'survive') return '목표 · 끝까지 버티기 ' + Math.min(G.night + 1, G.nights.length) + '/' + G.nights.length;
  if (O.type === 'escort') return '목표 · 피난민 ' + O.saved + '/' + O.need + ' 구출 (잃음 ' + O.lost + ')';
  if (O.type === 'bossTime') return O.enr ? '목표 실패 · 우두머리 분노' : (G.bossRef && !G.bossRef.dead ? '목표 · 우두머리 ' + Math.max(0, Math.ceil(75 - O.bt)) + '초 안에!' : '목표 · 우두머리 75초 안에 처치');
  if (O.type === 'beacon') return '목표 · 봉화대 ' + Math.max(0, Math.round(O.beacon.hp / O.beacon.max * 100)) + '%';
  if (O.type === 'annihilate') return '목표 · 섬멸 ' + Math.min(G.kills, O.target) + '/' + O.target;
  return '';
}
function objUpdate(dt) {
  const O = G.obj; if (!O) return;
  const N = curN(), prog = Math.min(1, G.time / N.dur);
  if (O.type === 'escort') {
    const want = prog > 0.6 ? 2 : prog > 0.2 ? 1 : 0, made = O.refs.filter(r => r.night === G.night).length + (O.doneN && O.doneN[G.night] || 0);
    if (made < want && O.refs.length < 4) { const li = (Math.random() * LANE_X.length) | 0, p0 = D.lanePt(LANE_X[li], 0.15, li); O.refs.push({ kind: 'ref', night: G.night, x: p0.x + rnd(-60, 60), y: Math.max(camTop() + 120, p0.y), hp: 60 + 8 * G.ch, max: 60 + 8 * G.ch, r: 12, hitT: 0, sp: 62 }); G.bubble = { s: '피난민이 온다! 사당까지 지켜 줘', t: 2.4 }; }
    for (const r of O.refs) { r.hitT -= dt; let tx = G.shrine.x, ty = G.shrine.y - 60; const cr = allyCross(r, ty); if (cr) { tx = cr.x; ty = cr.y; } const dx = tx - r.x, dy = ty - r.y, d = Math.hypot(dx, dy) || 1; r.x += dx / d * r.sp * dt; r.y += dy / d * r.sp * dt; r.mvT = (r.mvT || 0) + dt;
      if (Math.abs(r.y - WALL_Y) < 16 && allyBlock(r.x)) r.y = r.y < WALL_Y ? WALL_Y - 16 : WALL_Y + 16;
      if (Math.hypot(r.x - G.shrine.x, r.y - G.shrine.y) < 90) { r.done = 1; O.saved++; O.doneN = O.doneN || {}; O.doneN[r.night] = (O.doneN[r.night] || 0) + 1; FX.ring(r.x, r.y, 60, '160,255,180', 0.5, 6); FX.num(r.x, r.y - 50, '구출!', false, '#8aff9a'); sfx('coin'); }
      else if (r.hp <= 0) { r.done = 1; O.lost++; O.doneN = O.doneN || {}; O.doneN[r.night] = (O.doneN[r.night] || 0) + 1; FX.smoke(r.x, r.y, 6, '150,140,130', 16, 40); G.banner = { s: '피난민을 잃었다', t: 1.4, kind: 'elite' }; } }
    O.refs = O.refs.filter(r => !r.done);
  }
  if (O.type === 'bossTime' && G.bossRef && !G.bossRef.dead && !O.enr) { O.bt += dt; if (O.bt > 75) { O.enr = true; const b = G.bossRef; b.sp *= 1.5; b.dmgK = (b.dmgK || 1) * 1.6; G.shrine.hp -= G.shrine.max * 0.2; G.shrine.hitT = 0.3; FX.shake = 0.6; G.banner = { s: '우두머리가 분노했다!', t: 2.4, kind: 'boss' }; sfx('warn'); vib([120, 60, 200]); } }
  if (O.type === 'beacon') { const B = O.beacon; B.hitT -= dt; if (B.hp > 0) B.hp = Math.min(B.max, B.hp + B.max * 0.01 * dt); if (Math.random() < dt * 10) FX.ember(B.x + rnd(-8, 8), B.y - 70, Math.random() < 0.5 ? '255,150,40' : '255,220,110', 1, 90); if (B.hp < B.max * 0.3 && !O.bwarn) { O.bwarn = 1; G.banner = { s: '봉화대가 무너진다!', t: 2, kind: 'boss' }; sfx('warn'); vib([80, 50, 80]); } }
}
/* 판 목표 소품 그림: 피난민 3종, 봉화대 */
const OBJIMG = {}; for (const k of ['refugee_a', 'refugee_b', 'refugee_c', 'beacon']) { const im = new Image(); im.onload = () => { OBJIMG[k] = im; }; im.src = 'sprites/' + k + '.png?v=1'; }
function drawObjThing(o) {
  if (o.kind === 'beacon' && OBJIMG.beacon) { const x = o.x, y = o.y, im = OBJIMG.beacon, h = 150, w2 = im.width * h / im.height; shadowE(x, y + 10, 46);
    const shake = o.hitT > 0 ? rnd(-2, 2) : 0; ctx.drawImage(im, x - w2 / 2 + shake, y + 14 - h, w2, h); if (o.hitT > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(im, x - w2 / 2 + shake, y + 14 - h, w2, h); ctx.restore(); }
    if (o.hp < o.max * 0.5 && Math.random() < 0.2) FX.p({ kind: 'smoke', x: x + rnd(-20, 20), y: y - 40, vx: rnd(-8, 8), vy: -rnd(20, 40), life: 1.6, s: 6, s2: 20, c: '70,60,55', rot: 0, vr: 0.4 });
    if (Math.random() < 0.3) FX.p({ kind: 'smoke', x: x + rnd(-6, 6), y: y - h + 10, vx: rnd(-6, 6), vy: -rnd(30, 50), life: 2, s: 6, s2: 22, c: '110,100,95', rot: 0, vr: 0.4 });
    glowL(x, y - h + 22, 40 + Math.sin(G.t * 11) * 6, '255,140,40', 0.6);
    txt('봉화대', o.x, o.y + 30, 9, '#ffd36b', 'center', '#2a1408', 3); hpBar(o.x - 34, o.y - h - 6, 68, 7, o.hp / o.max, o.hp < o.max * 0.3 ? '#ff4a3a' : '#ffb03a'); return; }
  if (o.kind === 'beacon') { const x = o.x, y = o.y, w = o.hitT > 0; shadowE(x, y + 14, 40);
    /* 돌을 쌓은 봉수대: 아래 넓고 위 좁은 돌무더기 + 큰 횃불 */
    for (let r = 0; r < 4; r++) { const ww = 70 - r * 12, yy = y + 6 - r * 16; for (let i = 0; i < 4 - r * 0.5; i++) { const sx = x - ww / 2 + (i + 0.5) * ww / Math.max(1, 4 - r * 0.5); rrPath(sx - 10, yy - 12, 20, 15, 5); ctx.fillStyle = w ? '#fff' : (i + r) % 2 ? '#9a8f80' : '#7e7466'; ctx.fill(); ctx.strokeStyle = '#3a3026'; ctx.lineWidth = 2; ctx.stroke(); } }
    rrPath(x - 22, y - 62, 44, 10, 4); ctx.fillStyle = '#4a3020'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, x, y - 80, 52 + Math.sin(G.t * 11) * 7, '255,140,40', 0.85); FX.glow(ctx, x, y - 76, 22, '255,230,140', 0.9, 1); ctx.restore();
    if (Math.random() < 0.3) FX.p({ kind: 'smoke', x: x + rnd(-6, 6), y: y - 100, vx: rnd(-6, 6), vy: -rnd(30, 50), life: 2, s: 6, s2: 22, c: '90,80,75', rot: 0, vr: 0.4 });
    txt('봉화대', o.x, o.y + 40, 9, '#ffd36b', 'center', '#2a1408', 3); hpBar(o.x - 30, o.y - 96, 60, 7, o.hp / o.max, o.hp < o.max * 0.3 ? '#ff4a3a' : '#ffb03a'); return; }
  if (o.kind === 'ref') { if (o.v == null) o.v = (Math.random() * 3) | 0; const RI = OBJIMG[['refugee_a', 'refugee_b', 'refugee_c'][o.v]];
    if (RI) { const bob = Math.abs(Math.sin((o.mvT || 0) * 9)) * 3, h = [104, 100, 86][o.v], w2 = RI.width * h / RI.height, x = o.x, y = o.y - bob; shadowE(o.x, o.y + 2, 13, 0.3);
      const tl = Math.sin((o.mvT || 0) * 9) * 0.05; ctx.save(); ctx.translate(x, y + 2); ctx.rotate(tl); if (o.flip) ctx.scale(-1, 1); ctx.drawImage(RI, -w2 / 2, -h, w2, h); if (o.hitT > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(RI, -w2 / 2, -h, w2, h); } ctx.restore();
      if (o.hitT > 0 && Math.random() < 0.3) txt('살려줘요!', x, y - h - 22, 13, '#ffd0d0', 'center', '#2a0c0c', 3);
      txt('피난민', x, y - h - 8, 14, '#bfffd0', 'center', '#0c1a10', 3); hpBar(x - 18, y - h - 2, 36, 5, o.hp / o.max, '#7ee060'); return; }
    const bob = Math.abs(Math.sin((o.mvT || 0) * 9)) * 3, x = o.x, y = o.y - bob; shadowE(o.x, o.y + 2, 12, 0.3);
    ctx.fillStyle = o.hitT > 0 ? '#fff' : '#e8dcc4'; rrPath(x - 11, y - 34, 22, 30, 8); ctx.fill(); ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#8a5a3a'; rrPath(x + 4, y - 36, 14, 14, 4); ctx.fill(); ctx.stroke();
    circle(x, y - 44, 11); ctx.fillStyle = o.hitT > 0 ? '#fff' : '#f2c9a0'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#222'; circle(x - 4, y - 45, 1.8); ctx.fill(); circle(x + 4, y - 45, 1.8); ctx.fill(); ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(x, y - 49, 11, Math.PI, 0); ctx.fill();
    txt('피난민', x, y - 66, 14, '#bfffd0', 'center', '#0c1a10', 3); hpBar(x - 18, y - 60, 36, 5, o.hp / o.max, '#7ee060'); }
}
/* ---------- 피해 ---------- */
function hurtEnemy(e, dmg, src, o) {
  if (e.dead) return 0;
  if (e.nemInv) return 0;
  if (e.ghostT > 0) return 0;   /* 7막 저승 좀비: 맞으면 잠깐 흐려짐 */
  o = o || {};
  if (src === 'building' && G && G.comps) { if (G.forgeT > 0) dmg *= 1.6; else if (G.comps.some(c => c.id === 'daejang' && c.active && Math.hypot(c.x - e.x, c.y - e.y) < 340)) dmg *= 1.3; } /* HB4 */   /* 대장장이 단련 */
  { const ael = o.el !== undefined ? o.el : G.curEl, ek = D.elVs ? D.elVs(ael, e.el) : 1; if (ek !== 1) { dmg *= ek; if (!(e.ekT > G.t)) { e.ekT = G.t + 1.2; if (ek > 1 && (e.boss || e.nem || e.elite)) headWk(e, ael, 1); } if (ek > 1 && (e.boss || e.nem || e.elite)) headWk(e, ael, 0); o.ekCol = ek > 1 ? ((e.boss || e.nem || e.elite) && D.EL[ael] ? D.EL[ael].c : '#ffc890') : '#bdbdbd'; /* HEAD1-wk '약점!·저항' 글자 대신: 약점은 계열 색 섬광(몸 둘레)이 커지고 피해 숫자가 계열 색, 저항은 숫자 회색만 */ } else o.ekCol = null; }   /* 상성 글자는 보스만, 잡몹은 숫자 색만 은은하게(사용자 11-30) */   /* 계열 상성 ×1.5 / ×0.6 (사용자 11-28) */
  if (e.vulnUntil && G.t < e.vulnUntil) dmg *= 1.3;
  if ((e.elite || e.boss || e.nem) && src === 'hero' && G.comps && G.comps.some(c => c.id === 'haetae' && c.active)) { dmg *= 1.2; e.evilT = Math.max(e.evilT || 0, 1); } /* 해태 시비 판별: 강한 적에게 '악' 표식, 영웅 피해 +20% */ /* 구미호 홀림: 우두머리는 받는 피해 +30% */
  if (src === 'skill') dmg *= 0.22 / ((1 + 0.02 * (G.ch - 1)) * (1 + 0.02 * Math.max(0, G.ch - 14)));   /* TN2 뒤 장 기술 피해 감소 완화(30장: 원래 대비 6.5% -> 10.5%, 손맛) */   /* 뒤 장일수록 기술 비중을 낮춰 시설이 주력이 되게 */
  dmg *= objBuildK(src, e) * twHurtK(e, src); /* TW1-hk */ if (src === 'building' && G.tdK && TD1.on && TD1.K.b2) dmg *= tdVs(G.tdK, e); /* TD1-vs 갑옷·귀신 상성 */
  if (e.armor) dmg = Math.max(1, dmg - e.armor);
  if (EN[e.type] && EN[e.type].shield && src !== 'skill' && src !== 'building' /* TW1-sh */ && e.y < G.player.y - 20) { dmg *= 0.45; if (Math.random() < 0.15) FX.ring(e.x, e.y - e.hh * 0.5, e.r * 1.6, '200,170,110', 0.15, 3); }
  let crit = false;
  if (!o.nocrit && Math.random() < 0.05 + 0.12 * skLv('crit') + 0.1 * fxN('crit10') + 0.05 * fxN('crit5')) { dmg *= 2 + 0.5 * Math.min(1, skLv('crit')) + 0.3 * fxN('critDmg30'); crit = true; }
  if (e.slowT > 0 && src === 'building') dmg *= 1.1;
  if (e.elite || e.boss) dmg *= 1 + 0.25 * fxN('eliteDmg25');
  if (e.abC === 'blade' && e.ab >= 2 && src !== 'skill' && e.y < G.player.y - 20) dmg *= 0.7;   /* 방패 막기: 정면 피해 감소 */
  dmg *= surHurtK(e, src); /* SUR1-hurt */
  if (e.ward > 0) { dmg *= 0.3; if (Math.random() < 0.3) FX.ring(e.x, e.y - e.hh * 0.5, e.r * 2, '170,90,230', 0.2, 3); }
  if ((e.boss || e.nem) && !(G.cfg && G.cfg.wbBoss)) dmg = Math.min(dmg, e.max * (e.nem || e === G.nem ? 0.04 : 0.06));   /* 보스 한 방 상한: 궁극기 한 방에 안 죽게(11-30) */
  e.hp -= dmg; if (o.dot) { e.dotT = 0.15; e.dotC = o.dot; } else { e.hitT = 0.08; e.squash = 1; ui5Hit(e, src, o); /* UI5-h 0.08초 흰 번쩍 + 살짝 밀림 */ } /* VFX2-dot 지속 피해는 흰 번쩍 없이 */ hitReact(e, o.el !== undefined ? o.el : G.curEl, src, dmg); if (e.vGhost && !(e.ghCd > 0) && e.hp > 0) { e.ghostT = 0.4; e.ghCd = 3; }
  if (!src || src === 'player') { if (crit && G.t - (G.hsT || -9) > 0.25) { G.hsT = G.t; sfx('crit'); hitStop(35); /* FEEL1-hs1 치명타 35ms */ } else sfx('thud', 0.8); }   /* 처용 타격 손맛 */
  G.dmg[src || 'player'] += dmg;
  if (src === 'player' && G.fx && G.fx.ls > 0 && G.player && G.player.hp > 0) G.player.hp = Math.min(G.player.max, G.player.hp + dmg * G.fx.ls / 100);   /* 피흡 */
  if (e.boss) G.bossDmg += dmg;
  if (fxN('execute') && !e.elite && !e.boss && e.hp > 0 && e.hp < e.max * 0.1) { e.hp = 0; FX.hit(e.x, e.y - e.hh * 0.5, '255,208,74', 1); /* HEAD1-exe '처형' 글자 대신 금빛 타격 */ }
  if (src === 'player' && e.hp <= 0) e.byPlayer = true;
  if (!o.silent) {
    const dnBig = e.boss || e.nem;   /* DN1 일반 몹 작은 피해 숫자 묶기 */
    if (o.acc) { e.accD = (e.accD || 0) + dmg; if (!(e.accT > 0)) { e.accT = dnBig ? 0.3 : 0.5; } }
    else if (!dnBig && !crit && dmg < e.max * 0.05) { e.smD = (e.smD || 0) + dmg; if (!(e.smT > 0)) e.smT = 0.5; (G.dnS = G.dnS || {})[src || 'player'] = (G.dnS[src || 'player'] || 0) + 1; }
    else FX.num(e.x, e.y - e.hh * 0.9, dmg, crit, o.col || o.ekCol);
  }
  if (!o.kb && !e.boss && e.hp > 0 && (dmg > e.max * 0.06 || crit) && (e.hitCd || 0) <= G.t && e.st !== 'rise' && e.st !== 'climb' && e.st !== 'hit') { e.hitCd = G.t + 0.55; const a = Math.atan2(e.y - G.player.y, e.x - G.player.x); if (SPR[EK(e.type)] && SPR[EK(e.type)].A && SPR[EK(e.type)].A.hit) { e.st = 'hit'; e.stT = 0.18; e.kbx = Math.cos(a) * 40; e.kby = Math.sin(a) * 40; } else { e.x += Math.cos(a) * 4; e.y += Math.sin(a) * 4; } }
  if (e.boss && dmg > e.max * 0.04 && (e.hitCd || 0) <= G.t) { e.hitCd = G.t + 0.8; e.lunge = -0.1; FX.shake = 0.12; hitStop(40); /* FEEL1-hs2 우두머리 큰 피해 40ms */ }
  if (o.kb && !e.boss) { const a = Math.atan2(e.y - o.ky, e.x - o.kx); e.x += Math.cos(a) * o.kb; e.y += Math.sin(a) * o.kb; if ((o.kb >= 8 || dmg > e.max * 0.12) && e.st !== 'rise' && e.st !== 'climb' && SPR[EK(e.type)] && SPR[EK(e.type)].A && SPR[EK(e.type)].A.hit) { e.st = 'hit'; e.stT = 0.28; e.kbx = Math.cos(a) * 60; e.kby = Math.sin(a) * 60; } }
  if (e.hp <= 0) killEnemy(e);
  return dmg;
}
function hurtT(tg, dmg) {
  if (tg === G.player) {
    const p = G.player; if (p.invT > 0) return;
    if (fxN('dodge10') && Math.random() < 0.1 * fxN('dodge10')) { FX.ring(p.x, p.y - 50, 70, '159,232,255', 0.3, 5); /* HEAD1-dg '회피' 글자 대신 바람 고리 */ return; }
    sfx('hurt', 0.8); dmg *= Math.pow(0.9, fxN('dmgCut10')) * (p.moving ? Math.pow(0.8, fxN('moveCut20')) : 1);
    if (G.tonicT > 0) dmg *= 0.6;
    { const ch1 = G.cfg && !G.cfg.act && !G.nm && (G.mode || 'adventure') === 'adventure' && (G.cfg.chapter | 0) === 1; const cap = p.max * (G.nem && !G.nem.dead ? 0.15 : ch1 ? 0.06 : 0.11); if (dmg > cap) dmg = cap; if (ch1) { dmg *= 0.6; p.lastHitT = G.t; }   /* T7b */ if (G.night === 1 && typeof firstNightEase === 'function' && firstNightEase()) dmg *= 0.55; }   /* P2 1장 한 방 상한 6%, P3 숙적 장 2번째 밤 처용 피해 x0.55 */   /* BR1 한 방 상한(억울함 방지) */
    if (G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure' && G.night < 3) { const capE = p.max * 0.06; if (dmg > capE) dmg = capE; dmg *= 0.7; }   /* AD3 4~10막 앞 밤 처용 보호(첫 3밤 한 방 상한·피해 곱) — 판 기록: 빠른 계정은 한 방이 늘 상한(11%)이라 공격 수치와 상관없이 기마병·기마궁수 열 대 남짓에 첫 밤 쓰러짐. 센 계정은 앞 밤에 거의 안 맞아 영향 적음 */
    { const rk = G.__rk; G.__rk = 0; if (rk && G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure') dmg *= rk; }   /* AD4 기마 처용 피해: 기마병·기마궁수·역병기마대장 x0.55(한 방 상한 뒤) */
    if (G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure' && ((G.cfg.chapter | 0) === 22 || (G.cfg.chapter | 0) === 30)) { const cg = p.max * 0.07; if (dmg > cg) dmg = cg; }   /* AD4 관문 처용 상한: 22·30장 처용 한 방 상한 7%(11% 대신) — 빠른 계정은 검은 궁수 화살·핏빛 개 아홉 대에 쓰러짐(1~2시간 키워도 0~1/6) */
    if (G.shield > 0) { const a = Math.min(G.shield, dmg); G.shield -= a; dmg -= a; if (dmg <= 0) return; }
    if (fxN('lastStand') && !G.lastStandUsed && p.hp - dmg < p.max * 0.3) { G.lastStandUsed = true; p.invT = 2; FX.ring(p.x, p.y, 90, '255,240,160', 0.5, 8); G.banner = { s: '흑립의 가호! 잠시 무적', t: 1.6, kind: 'win' }; }
  }
  G.__rk = 0;   /* AD4 기마 표 지우기 */
  if (tg === G.shrine) { if (G.cfg && !G.cfg.act && !G.nm && (G.mode || 'adventure') === 'adventure' && (G.cfg.chapter | 0) === 1) dmg *= 0.45;   /* T8 1장 사당 피해 x0.45 */ { const capS = tg.max * (G.night === 0 ? 0.06 : 0.1); if (dmg > capS) dmg = capS; if (G.night <= 1 && firstNightEase()) dmg *= G.night === 0 ? 0.5 : 0.6; }   /* N1c 첫 밤 사당 피해 절반(상한 뒤) */   /* SF1 사당 한 방 상한(첫 밤 6%, 이후 10%) */ if (G.guards.some(g => g.id === 'turtle' && !(g.seal > 0))) dmg *= 0.7; if (G.shShield > 0) { const a = Math.min(G.shShield, dmg); G.shShield -= a; dmg -= a; if (dmg <= 0) { FX.ring(tg.x, tg.y - 40, 90, '255,215,110', 0.2, 4); return; } } G.alertT = 1.2; if (G.bubbleCd <= 0) { G.bubble = { s: '사당이 공격받고 있어!', t: 2.6 }; G.bubbleCd = 9; } }
  if ((tg === G.shrine || tg.kind === 'beacon') && G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure' && G.night < 3) dmg *= 0.7;   /* AD3 4~10막 앞 밤 사당·봉화대 피해 곱(빠른 기마병·멧돼지가 첫 밤에 사당·봉화대를 무너뜨림) */
  if (tg.kind === 'beacon' && G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure') dmg *= G.night < 2 ? 0.3 : 0.35;   /* AD4 앞 밤 봉화대: 4~10막 처음 2밤 봉화대 피해 x0.3, 그 뒤 x0.35(4막 18장 빠른 계정 첫 밤·3~5번째 밤 붕괴, 성장 계정도 5~6번째 밤 붕괴 3/6) */
  if (tg.kind === 'beacon') dmg *= (G.night === 0 ? 0.3 : 0.4) * (G.nm ? 0.55 : 0.45);   /* 1막 봉화대 x0.45(11-28 시뮬 30장: x0.7 에서도 패배 6/6 봉화대) */   /* 악몽·3막: 적 피해 배율이 커서 봉화대가 사당보다 먼저 무너짐(11-28 시뮬 90장 0/4) */
  if ((tg.kind === 'beacon' || tg.kind === 'ref') && G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure') dmg /= Math.max(1, (ACT_DMG[G.cfg.act] || 1) / ({ 4: 1.3, 5: 1.35, 6: 1.4, 7: 1.45, 8: 1.5, 9: 1.55, 10: 1.6 }[G.cfg.act] || 1) * actDsh() * gateK());   /* AD1 봉화대·피난민: 막 공격 올린 만큼 되돌림(봉화대 장 첫 밤 붕괴 방지) */
  if (tg.kind === 'beacon' && G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure') { const cb = tg.max * 0.05; if (dmg > cb) dmg = cb; }   /* AD4 봉화대 한 방 상한 5%: 성벽 부수기 배율이 봉화대에도 붙어 귀신 양반·곰 한 방에 봉화대 30~86%(시뮬 기록) */
  if (tg.kind === 'beacon') { const q7 = ad7nb(); if (q7) { dmg *= q7.k || 1; if (q7.c) { const c7 = tg.max * q7.c; if (dmg > c7) dmg = c7; } } }   /* AD7-bd 악몽 장 봉화대 피해 곱·한 방 상한(4막~ 의 AD4 상한이 악몽엔 없음) */
  if (tg.pad != null && TUR[tg.type]) dmg /= tScale() * (1 + 0.04 * G.ch + 0.03 * Math.max(0, G.ch - 14));
  if (tg.style === 'soldier' && tg.type === 's_sword' && actNum() >= 2) dmg *= 0.72;   /* 2막부터 검사 방패 막기 */
  if (tg.id === 'gwangdae' && tg.max && Math.random() < 0.3) { FX.ring(tg.x, tg.y - 50, 70, '220,180,255', 0.3, 5); /* HEAD1-dg2 */ return; }   /* 광대 회피 */
  if (tg.id === 'sumunjang' && tg.max) dmg *= 0.75;   /* 수문장 단단함 */ if (tg.__hh) return hhpHurt(tg, dmg); /* HHP1 영웅 피해 */
  tg.hp -= dmg; tg.hitT = 0.12;
  if (tg.style === 'soldier' && tg.hp <= 0) { FX.smoke(tg.x, tg.y, 5, '150,140,120', 14, 30); G.corpses.push({ type: tg.spr, x: tg.x, y: tg.y, t: 0, sc: 1, dir: 1, d8: dir8(tg.fdir), hasDie: !!(SPR[tg.spr] && SPR[tg.spr].A && SPR[tg.spr].A.die), life: 2 }); }
  if (tg === G.player) { G.hurtV = Math.min(1, Math.max(G.hurtV || 0, 0.35 + dmg / tg.max * 4)); { const kk = Math.min(6, 2 + dmg / tg.max * 40); let ne = null, nd = 300; for (const o of G.enemies) { if (o.dead) continue; const d2 = Math.abs(o.x - tg.x) + Math.abs(o.y - tg.y); if (d2 < nd) { nd = d2; ne = o; } } const a = ne ? Math.atan2(tg.y - ne.y, tg.x - ne.x) : Math.PI / 2; G.kickX = Math.cos(a) * kk; G.kickY = Math.sin(a) * kk; } FX.num(tg.x, tg.y - 70, dmg, false, '#ff6a5a'); if (dmg > tg.max * 0.06) vibK('hurt'); }   /* FEEL1-kick 처용 피격: 때린 쪽 반대로 짧게 밀림, 큰 피격(최대 체력 6% 넘게)만 진동 30ms */
}
/* 우두머리 처치: 금빛 장비 상자가 튀어나와 빛기둥 (실제 지급은 결과 화면) */
function drawLoot(L) {
  L.t += 1 / 60; const t = L.t; if (t > 6) { G.loot = null; return; }
  const up = Math.min(1, t / 0.6), hop = Math.sin(Math.min(1, t / 0.6) * Math.PI) * 120, x = L.x, y = L.y - hop + (1 - up) * 0 , open = Math.min(1, Math.max(0, (t - 0.9) / 0.4));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const a = Math.min(1, t / 0.8) * (t > 5 ? (6 - t) : 1);
  const gr = ctx.createLinearGradient(0, y - 420, 0, y); gr.addColorStop(0, 'rgba(255,220,120,0)'); gr.addColorStop(1, 'rgba(255,220,120,' + 0.55 * a + ')');
  ctx.fillStyle = gr; ctx.fillRect(x - 34 - 6 * Math.sin(t * 6), y - 420, 68 + 12 * Math.sin(t * 6), 420);
  FX.glow(ctx, x, y - 20, 90 + 10 * Math.sin(t * 8), '255,210,110', 0.7 * a);
  ctx.restore();
  if (Math.random() < 0.4) FX.p({ kind: 'glow', x: x + rnd(-30, 30), y: y - rnd(0, 40), vy: -rnd(60, 140), life: 0.9, s: 6, s2: 1, c: '255,230,150' });
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = Math.min(1, a + 0.2); const s = 1 + 0.08 * Math.sin(t * 7);
  ctx.scale(s, s); shadowE(0, 16, 40, 0.35);
  rrPath(-34, -26, 68, 42, 8); ctx.fillStyle = '#8a4a1c'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#3a1c08'; ctx.stroke();
  ctx.fillStyle = '#ffcf4a'; ctx.fillRect(-34, -8, 68, 7); ctx.fillRect(-5, -26, 10, 42);
  ctx.save(); ctx.translate(0, -26); ctx.rotate(-open * 0.9); rrPath(-34, -18, 68, 20, 8); ctx.fillStyle = '#a65a22'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffcf4a'; ctx.fillRect(-5, -18, 10, 20); ctx.restore();
  if (open > 0) { ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, 0, -30, 50 * open, '255,240,180', 0.9); }
  ctx.restore();
}
/* 자폭 좀비 폭발 (r4) */
function bombBlast(e, dmg, byFoe) {
  if (e.blasted) return; e.blasted = 1; const x = e.x, y = e.y, R = 95;
  FX.explode(x, y - 20, 90); FX.ring(x, y, R, '255,140,40', 0.35, 10); FX.debris(x, y, 10, '#4a3020', 300); FX.shake = Math.max(FX.shake || 0, 0.25); sfx('boom'); vib(35);
  if (byFoe) { for (const o of G.enemies) if (o !== e && !o.dead && Math.hypot(o.x - x, (o.y - y) / 0.62) < R) hurtEnemy(o, (40 + G.ch * 6) * atkMul(), 'player'); }
  else { for (const tt of [G.player, G.shrine, ...G.turrets, ...(G.allies || []), ...hhpL() /* HHP1 */]) if (tt && Math.hypot(tt.x - x, (tt.y - y) / 0.62) < R) hurtT(tt, dmg * 3);
    for (const w of G.walls) if (w.hp > 0 && Math.abs(w.x - x) < R && Math.abs(WALL_Y - y) < 70) { w.hp -= dmg * 4; w.hitT = 0.15; if (w.hp <= 0) wallBreak(w); } }
}
function killEnemy(e) {
  if (e.dead) return;
  if (e.nem) { e.hp = 1; nemRetreat(e); return; }
  if (!e.kdRv && !e.boss && !e.elite && !e.arena && EN[e.type] && !EN[e.type].fly && !EN[e.type].bomber && (G.kdRvN || 0) < KDZ.rvMax && Math.random() < KDZ.rv && SPR[EK(e.type)] && SPR[EK(e.type)].A && SPR[EK(e.type)].A.rise) { e.kdRv = 1; G.kdRvN = (G.kdRvN || 0) + 1; e.hp = e.max * 0.25; e.st = 'rise'; e.stT = 1.0; e.frenzy = 1; e.kdR = 1; e.screamed = true; FX.debris(e.x, e.y, 6, '#4a3a2a', 120); return; }   /* KD8 죽은 줄 알았는데 다시 일어남 */
  killReact(e);
  if (EN[e.type] && EN[e.type].bomber && !e.blasted) bombBlast(e, 0, true);
  if (G.trT && G.trT.killHeal && G.player) G.player.hp = Math.min(G.player.max, G.player.hp + G.player.max * G.trT.killHeal);
  e.dead = true; if (e.vBlast || (e.abC === 'crowd' && e.ab >= 2 && Math.random() < 0.5)) varBlast(e);
  if (e.mut === 'plague' && G.pzs) { G.pzs.push({ x: e.x, y: e.y, r: 62, t: 5, life: 5, tick: 0 }); FX.smoke(e.x, e.y, 5, '110,200,60', 16, 40); }
  G.kills++;
  { const n = performance.now(); G.ksN = n - (G.ksT || 0) < 1500 ? (G.ksN || 0) + 1 : 1; G.ksT = n; if (G.ksN >= 5 && G.ksN % 5 === 0 && n - (G.ksS || 0) > 450) { G.ksS = n; const st = Math.min(11, G.ksN / 5 - 1); sfx('streak', 0.5 + 0.03 * st, null, Math.pow(2, st / 12)); if (G.ksN % 25 === 0 && G.player) FX.num(G.player.x, G.player.y - 100, '×' + G.ksN, false, '#ffd36b', 1); } }   /* FEEL1-streak 처치 연쇄: 1.5초 안 5마리마다 맑은 소리가 반음씩 올라감, 25마리마다 작은 ×수 */
  const d = EN[e.type], big = e.elite || e.boss; sfx('die', big ? 1.1 : 0.7);
  if (!G.low && (big || Math.random() < 0.35)) { const n = big ? 6 : 1; for (let i = 0; i < n; i++) FX.p({ kind: 'glow', x: e.x + rnd(-8, 8), y: e.y - e.hh * 0.6, vx: rnd(-12, 12), vy: -rnd(70, 120), life: rnd(0.7, 1.1), s: big ? 18 : 11, s2: 2, c: big ? '255,210,120' : '150,240,200' }); }
  const xpM = (1 + 0.15 * fxN('xp15')) * (G.mode === 'xp' ? 3 : 1);
  G.orbs.push({ x: e.x, y: e.y, v: (d.xp || 1) * (big ? 4 : 1) * xpM, t: 0, vx: rnd(-60, 60), vy: rnd(-80, -20), z: 0, vz: 160 });
  const coinP = G.mode === 'gold' ? 1 : 0.38 + (pairOn('p_dok') ? 0.1 : 0) + 0.05 * skLv('h_dokkaebi');
  if (big || Math.random() < coinP) { const n = e.boss ? 18 : e.elite ? 8 : 1; for (let i = 0; i < n; i++) G.coins.push({ x: e.x, y: e.y, vx: rnd(-140, 140), vy: rnd(-90, 60), z: 0, vz: rnd(180, 320), t: 0, v: (e.boss ? 3 : 1) * (G.mode === 'gold' ? 3 : 1) * (1 + 0.3 * fxN('coin30')) }); }
  if (!big && !e.small && G.comps.some(c => c.active && c.id === 'bari' && Math.hypot(c.x - e.x, c.y - e.y) < 280) && Math.random() < 0.25) summonAlly(e.type, e.x, e.y, 'soul', 6, 14 * atkMul());
  surKill(e); /* SUR1-kill */
  if (big) G.pickups.push({ x: e.x + rnd(-20, 20), y: e.y + rnd(-10, 10), kind: pick(['magnet', 'bomb', 'yakgwa', 'pouch']), t: 0 });
  if (d.split && !e.small) for (let i = 0; i < 3; i++) { const s = spawnEnemy('zrat', e.x + rnd(-20, 20), e.y + rnd(-14, 14), { small: true }); s.cd = 0.6; }
  if (e.byPlayer && fxN('killBlast')) { FX.explode(e.x, e.y - 20, 50); for (const o of G.enemies) if (o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 60) hurtEnemy(o, G.player.dmg * atkMul() * 0.8, 'player'); }
  if (fxN('killHeal')) { G.killHealN++; if (G.killHealN >= 50) { G.killHealN = 0; G.player.hp = Math.min(G.player.max, G.player.hp + G.player.max * 0.1); FX.num(G.player.x, G.player.y - 70, G.player.max * 0.1, false, '#7eff7e'); } }
  while (G.corpses.length > (G.low ? 14 : 36)) G.corpses.shift();   /* LAG7-corpse */
  G.corpses.push({ type: e.type, x: e.x, y: e.y, flip: e.flip, t: 0, sc: e.sc, dir: e.flip ? -1 : 1, d8: e.d8 || 0, hasDie: !!(SPR[EK(e.type)] && SPR[EK(e.type)].A && SPR[EK(e.type)].A.die), life: 2.6, var: e.var });
  FX.goo(e.x, e.y + 2, d.fly ? '60,40,70' : '110,180,60', e.r * (big ? 2 : 1.1));
  FX.p({ kind: 'glow', x: e.x, y: e.y - e.hh * 0.5, life: 0.18, s: e.r * 3, s2: e.r, c: '220,255,160' }); ui5Die(e); /* UI5-die2 */
  for (let i = 0; i < (big ? 18 : 7); i++) FX.p({ kind: 'glow', x: e.x, y: e.y - e.hh * 0.4, vx: rnd(-170, 170), vy: rnd(-220, 40), grav: 500, life: rnd(0.3, 0.55), s: rnd(4, 8), s2: 2, c: i % 3 ? '150,230,80' : '240,255,200' });
  if (big) { FX.explode(e.x, e.y - 20, e.boss ? 120 : 70, 'green'); sfx('boom'); vib(e.boss ? [90, 40, 160] : 30);   /* 진동: 약 12 / 중 30 / 강 패턴 */ if (e.boss) { G.slowmo = 0.6; hitStop(70, 1); vibK('boss'); G.punch = 1; FX.shake = 0.6; /* FEEL1-boss 우두머리 처치: 멈춤 70ms·강 흔들림·카메라 펀치·진동 40ms */ sfx('boss_down'); FX.explode(e.x, e.y - 40, 200); for (let i = 0; i < 26; i++) FX.p({ kind: 'glow', x: e.x + rnd(-90, 90), y: e.y - rnd(20, 140), vy: -rnd(60, 200), life: rnd(0.8, 1.4), s: rnd(6, 11), s2: 2, c: '255,210,80' }); G.flash = { c: '255,240,200', t: 0.35 }; vib([80, 40, 160]); G.banner = { s: d.n + ' 격파!', t: 2.2, kind: 'win' }; if (G.mode === 'adventure' || !G.mode) { G.loot = { x: e.x, y: e.y, t: 0 }; G.queue.push({ t: 1.3, fn: () => { G.banner = { s: '장비를 얻었다!', t: 2.0, kind: 'win' }; vib(40); } }); } if (G.obj && G.obj.type === 'bossTime' && !G.obj.enr) G.bossKilledFast = true; } else { hitStop(50, 1); FX.shake = 0.3; /* FEEL1-elite 정예 처치: 멈춤 50ms·중 흔들림 */ } }
}

/* ---------- 적 ---------- */
function camTop() { return 0; }   /* WIDE_MAP2: 적은 판 맨 위 길 입구에서 나온다(위쪽 구간은 빨리 걸어 내려옴) */
/* 백성 좀비 변종: 움직임 동작(anim), 속도 배율, 몸 크기, 체력 배율 */
const ZVAR = {
  shamble:   { n: '비틀이', anim: 'walk', sp: 1.0, w: 30 },
  runner:    { n: '질주 좀비', anim: 'run', sp: 2.1, w: 14, frenzy: 1 },
  limp:      { n: '절뚝이', anim: 'limp', sp: 0.7, w: 14 },
  crawl:     { n: '기어오는 좀비', anim: 'crawl', sp: 0.55, w: 10, low: 1, hp: 0.8 },
  onearm:    { n: '팔 부러진 좀비', anim: 'onearm', sp: 0.95, w: 9 },
  oneleg:    { n: '외다리 좀비', anim: 'oneleg', sp: 0.8, w: 8 },
  handstand: { n: '물구나무 좀비', anim: 'handstand', sp: 1.25, w: 5 },
  backward:  { n: '뒷걸음 좀비', anim: 'backward', sp: 0.85, w: 6, back: 1 }
};
function pickVar(type) {
  if (type !== 'peasant') return Math.random() < 0.12 && SPR[type] && SPR[type].A && SPR[type].A.run ? 'runner' : 'shamble';
  const sp = SPR.peasant, ok = k => ZVAR[k].anim === 'walk' || (sp && sp.A && sp.A[ZVAR[k].anim]);
  const ks = Object.keys(ZVAR).filter(ok), tot = ks.reduce((a, k) => a + ZVAR[k].w, 0); let r = Math.random() * tot;
  for (const k of ks) { r -= ZVAR[k].w; if (r <= 0) return k; } return 'shamble';
}
/* 막 변형·좀비 능력(사용자 11-28) */
function curAct() { return G && G.cfg && G.cfg.act >= 3 ? G.cfg.act : G && G.nm ? 2 : 1; }
const VAR_TF10 = [2, 4, 6, 8];
function actVar(e) {
  const D2 = window.JZD; if (!D2 || !D2.VARIANT || e.boss || e.nem || (G.cfg && G.cfg.wbBoss) || (EN[e.type] && EN[e.type].tfLock)) return;   /* TL1 막 졸개 고유 색은 막 변형 색으로 덮지 않음 */
  const a = curAct(); if (a < 2) return; let V = D2.VARIANT[a]; if (!V) return;
  e.vt = a; let tr = V;
  if (V.chaos) { const k = VAR_TF10[(Math.random() * 4) | 0]; tr = D2.VARIANT[k]; e.vtf = tr.tf; } else e.vtf = V.tf;
  if (tr.hp) { e.hp *= tr.hp; e.max = e.hp; } if (tr.sp) e.sp *= tr.sp; if (tr.dmg) e.dmgK = (e.dmgK || 1) * tr.dmg;
  e.vScream = !!tr.scream; e.vBolt = !!tr.bolt; e.vGhost = !!tr.ghost; e.vBlast = !!tr.blast;
  const cat = D2.abCat(e.type); e.abC = cat; e.ab = EN[e.type].fly ? 0 : D2.abStage(cat, a); e.abT = rnd(1.5, 4); e.vT = rnd(2, 6);
  const AI = { arrow: ['', '🔥', '❄', '☠', '➶'], spear: ['', '➤', '➤', '➤'], blade: ['', '🌀', '🛡', '🛡'], crowd: ['', '»', '💥', '💥'], caster: ['', '✚', '👥', '👥'], charge: ['', '➤', '💫', '💫'], beast: ['', '⤴', '📢', '📢'] };
  e.abI = e.ab > 0 ? (AI[cat] || [])[e.ab] || '' : '';
}
function vName(type, e) { const D2 = window.JZD, d = EN[type]; const a = curAct(), V = D2 && D2.VARIANT && D2.VARIANT[a]; let n = d.n; if (V && a >= 2) n = (window.IS_EN ? V.preEn : V.pre) + n; if (e && e.ab > 0 && D2.ABIL[e.abC]) { const L = D2.ABIL[e.abC][e.ab]; if (L && L[0]) n += ' (' + (window.IS_EN ? L[1] : L[0]) + ')'; } return n; }
function varTick(e, dt) {
  const p = G.player; e.dashT = (e.dashT || 0) - dt; e.ghostT = (e.ghostT || 0) - dt; e.ghCd = (e.ghCd || 0) - dt; e.abT -= dt; e.vT -= dt;
  if (e.st === 'rise' || e.frzT > 0 || e.stunT > 0) return;
  const dp = Math.hypot(e.x - p.x, e.y - p.y);
  if (e.vScream && e.vT <= 0 && dp < 150) { e.vT = 7; p.slowT = Math.max(p.slowT || 0, 1.1); FX.ring(e.x, e.y - e.hh * 0.6, 150, '190,110,255', 0.35, 5); /* HEAD1-scr '비명!' 글자 뺌(보라 고리가 보여 줌) */ }
  if (e.vBolt && e.vT <= 0) { e.vT = rnd(4, 6); if (Math.random() < 0.3) { e.dashT = 0.35; FX.ring(e.x, e.y, e.r * 2.2, '180,220,255', 0.3, 3); } }
  if (e.ab <= 0 || e.abT > 0) return;
  const c = e.abC;
  if ((c === 'spear' || c === 'charge' || (c === 'beast' && e.ab === 1)) && dp < 240 && dp > 60) { e.abT = rnd(4, 6); FX.ring(e.x, e.y, e.r * 2, '255,90,70', 0.3, 3); G.queue.push({ t: 0.3, fn: () => { if (!e.dead) { e.dashT = 0.4; e.trample = c === 'charge' && e.ab >= 2; } } }); }
  else if (c === 'beast' && e.ab >= 2 && dp < 170) { e.abT = 7; FX.ring(e.x, e.y - e.hh * 0.5, 170, '255,200,90', 0.35, 5); G.queue.push({ t: 0.3, fn: () => { if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 175) p.slowT = Math.max(p.slowT || 0, 1.0); } }); }
  else if (c === 'blade' && e.ab === 1 && dp < 95) { e.abT = 4; FX.ring(e.x, e.y - e.hh * 0.3, 95, '255,150,90', 0.3, 4); G.queue.push({ t: 0.3, fn: () => { if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 100) hurtT(p, (EN[e.type].dmg || 8) * 0.8 * (e.dmgK || 1)); } }); }
  else if (c === 'crowd') { e.abT = 0.6; let n = 0; for (const o of G.enemies) if (o !== e && Math.abs(o.x - e.x) < 90 && Math.abs(o.y - e.y) < 90 && ++n >= 3) break; e.swarmK = n >= 3 ? 1.25 : 1; }
  else if (c === 'caster') { e.abT = 5; let healed = 0; for (const o of G.enemies) if (o !== e && !o.boss && !o.nem && o.hp < o.max && Math.hypot(o.x - e.x, o.y - e.y) < 140) { o.hp = Math.min(o.max, o.hp + o.max * 0.12); if (++healed >= 5) break; } if (healed) FX.ring(e.x, e.y - e.hh * 0.5, 140, '120,255,140', 0.35, 4);
    if (e.ab >= 2 && !e.cloned && e.hp < e.max * 0.5 && G.enemies.length < 48) { e.cloned = 1; const k = spawnEnemy(e.type, e.x + rnd(-40, 40), e.y + rnd(-20, 20), { small: true }); if (k) { k.cloned = 1; k.vtf = e.vtf; } FX.smoke(e.x, e.y, 4, '180,140,255', 14, 30); } }
}
function abArrow(e, s) {
  G.eshots.push(s);
  if (s.kind !== 'earrow' || !(e.ab > 0) || e.abC !== 'arrow') return;
  const EL = [null, 'fire', 'ice', 'poison']; s.el = e.ab >= 4 ? EL[1 + ((Math.random() * 3) | 0)] : EL[e.ab];
  if (e.ab >= 4) for (const da of [-0.22, 0.22]) { const c = Math.cos(da), sn = Math.sin(da); G.eshots.push(Object.assign({}, s, { vx: s.vx * c - s.vy * sn, vy: s.vx * sn + s.vy * c, dmg: s.dmg * 0.6 })); }
}
function abArrowHit(a, tg) {
  const p = G.player;
  if (a.el === 'fire') { FX.ring(a.x, a.y, 46, '255,140,60', 0.3, 4); if (Math.hypot(p.x - a.x, p.y - a.y) < 60 && tg !== p) hurtT(p, a.dmg * 0.3); }
  else if (a.el === 'ice') { if (tg === p) p.slowT = Math.max(p.slowT || 0, 1.2); FX.ring(a.x, a.y, 36, '150,220,255', 0.3, 3); }
  else if (a.el === 'poison' && G.pzs && G.pzs.length < 12) G.pzs.push({ x: a.x, y: a.y + 30, r: 40, t: 2.5, life: 2.5, tick: 0 });
}
function varBlast(e) { const p = G.player, dm = (EN[e.type].dmg || 8) * 0.7 * (e.dmgK || 1); FX.ring(e.x, e.y - 20, 80, e.vt === 8 ? '255,70,40' : '200,160,90', 0.35, 6); FX.smoke(e.x, e.y, 3, '90,40,30', 14, 30);
  if (Math.hypot(p.x - e.x, p.y - e.y) < 85) hurtT(p, dm); for (const t of G.turrets) if (Math.hypot(t.x - e.x, t.y - e.y) < 75) { hurtT(t, dm * 0.6); break; } }
const MELEE_MIX = 0.3;
const HARD_A1 = { hp: 1.9, dmg: 1.4 }, HARD_A1_LATE = { from: 25, hp: 1.75, dmg: 1.35 };   /* SF2 */
const HARD_TBL = [[3, 3.0, 1.65], [10, 1.95, 1.42], [13, 2.15, 1.46], [15, 2.3, 1.5]];   /* TN1 1막 장별 몹 체력·공격 배율 [시작 장, 체력, 공격] — 첫 도전 30~50% */
const ACT_DMG = { 3: 1.3, 4: 2.91, 5: 2.9, 6: 2.8, 7: 2.9, 8: 3.22, 9: 3.06, 10: 3.12 };   /* AD1 막 공격 */   /* TN5 막별 일반·정예 몹 공격 배율(근접 포함, dmgK) */
const ACT_DSH = {4:[1.3,1.3,1],5:[1.5,1.25,1],6:[1.25,1.1,1],7:[1,1,1],8:[1.4,1.3,1],9:[1.5,1.25,1],10:[1,1.2,1]}, ACT_GATE = {4:[1.85,1.4],5:[1.47,1.55],6:[1.45,1.65],7:[1.3,1.5],8:[1.6,1.55],9:[1.4,1.35],10:[1.4,1.4]};   /* AD1 장별 공격 곱 [1~8장, 16~24장, 25~30장] · 관문 장 체력·공격 곱 [22장, 30장] */ function actDsh() { const s = G && G.cfg && ACT_DSH[G.cfg.act], n = (G.cfg && G.cfg.chapter) || 1; return !s ? 1 : n <= 8 ? s[0] : n >= 16 && n <= 24 ? s[1] : n >= 25 ? s[2] : 1; } function gateK() { const g = G && G.cfg && (G.mode || 'adventure') === 'adventure' && ACT_GATE[G.cfg.act], n = (G.cfg && G.cfg.chapter) || 1, k = !g ? 1 : n === 22 ? g[0] : n === 30 ? g[1] : 1; if (k === 1) return 1; const N = (G.nights && G.nights.length) || 6, i = Math.min(N - 1, Math.max(0, G.night | 0)), a0 = 0.85; return a0 + (2 * k - 2 * a0) * i / Math.max(1, N - 1); }   /* AD1 관문 곱 밤마다: 첫 밤 0.85(첫 밤 붕괴 없앰) -> 마지막 밤·보스 2k-0.85(평균 k) */ function guardK() { const g = G && G.cfg && (G.mode || 'adventure') === 'adventure' ? (G.cfg.guardLv | 0) : 0; return g >= 3 ? 0.65 : g >= 2 ? 0.8 : g >= 1 ? 0.9 : 1; }   /* AD1 수호신의 가호 */
const RAMPD = {}; function actRampD() { /* AD2 막 첫 장 언덕: 4~10막 1~9장 몹 공격을 '지난 막 끝 x1.08'에서 20장 값까지 고르게 */ const c = G && G.cfg, N = c && c.act, n = (c && c.chapter) || 1, RN = 20; if (!N || N < 4 || n >= RN || (G.mode || 'adventure') !== 'adventure' || !D.actK) return 1; const k = N + ':' + n; if (RAMPD[k] != null) return RAMPD[k]; const sh = (M, m) => { const s = ACT_DSH[M]; return !s ? 1 : m <= 8 ? s[0] : m >= 16 && m <= 24 ? s[1] : m >= 25 ? s[2] : 1; }, E = (M, m) => D.actK(M, m).dmg * (ACT_DMG[M] || 1) * sh(M, m), pe = N === 4 ? D.actK(3, 30).dmg * (ACT_DMG[3] || 1) : E(N - 1, 30), t = (n - 1) / (RN - 1); return (RAMPD[k] = Math.pow(pe * 1.08, 1 - t) * Math.pow(E(N, RN), t) / Math.max(0.01, E(N, n))); }
const NIGHT2_ADMG = { 10: 0.5 };   /* T7 숙적 장 2번째 밤 막별 몹 공격(10막 30장 2번째 밤 처용 쓰러짐 3/8) */
function hardV() { const c = (G.cfg && G.cfg.chapter) || 1; let v = HARD_TBL[0]; for (const r of HARD_TBL) if (c >= r[0]) v = r; return { hp: v[1], dmg: v[2] }; }   /* MX2 1막 3~30장 일반·정예 몹 체력·공격 배율 */
function hardA1() { const a1 = G.cfg && !G.cfg.act && !G.nm && (G.mode || 'adventure') === 'adventure', c = (G.cfg && G.cfg.chapter) || 1; return a1 && c >= 3; }   /* MX1 원거리 일반 몹 중 근접으로 바꿔 내는 비율 */
function spawnEnemy(type, x, y, o) {
  o = o || {};
  if (MELEE_MIX > 0 && !o.elite && !o.boss && !o.small && !o.nem && (G.mode || 'adventure') === 'adventure' && EN[type] && (EN[type].range || EN[type].caster || EN[type].gun) && Math.random() < MELEE_MIX) { const mp = ((G.C && G.C.pool) || []).filter(k => EN[k] && !EN[k].range && !EN[k].caster && !EN[k].gun && !EN[k].fly && !EN[k].boss); const nt = mp.length ? mp[(Math.random() * mp.length) | 0] : (EN.peasant ? 'peasant' : null); if (nt) type = nt; }   /* MX1 */
  const d = EN[type], N = curN();
  let hp = d.hp * N.hp * (G.tierK || 1), sc = 1;
  const tr = TIER[type] || 2; if (!o.elite && !o.boss) hp *= (D.TIERHP && D.TIERHP[tr]) || 1; if (d.sc) sc = d.sc;
  const HK = Math.min(1, Math.max(0, ((G.tierK || 1) - 1) / 0.9, (G.ch - 8) / 30)); /* 강한 계정·뒤 장일수록 정예·우두머리 강화(사용자 11-27) */
  if (o.elite) { hp *= 5 * (1 + 0.6 * HK); sc = Math.min(2.4, 1.45 * (d.sc || 1)); /* EL1-sc */ }   /* 중간보스: 크게, 강한 판일수록 단단하게 */
  if (o.small) { hp *= 0.25; sc = 0.6; }
  if (o.boss) { hp = type === 'king' ? d.hp * (1 + 0.3 * (G.ch - 1)) : d.hp * N.hp * (type === 'mujang' ? 2.4 : 4.5); sc = type === 'king' ? 2.0 : d.bh ? Math.min(3.6, d.bh / (d.h || 100)) : Math.min(2.9, 290 / (d.h || 100)); hp *= 1.35 * (1 + 0.8 * HK); if (type !== 'king' && !(G.cfg && G.cfg.wbBoss) && !o.nem) hp *= ((G.mode || 'adventure') === 'adventure' && (!G.nm || nemA()) && NEM_CH[G.ch] ? 1.8 : (G.ch >= 18 ? 3.0 : G.ch >= 12 ? 2.4 : 2.0)); }   /* 3차 시뮬 보정(11-29) */   /* 마지막 우두머리 강화(사용자 11-29: 너무 약함) */   /* 우두머리: 화면 키 최대 약 290, 체력 1.7배 더(사용자 11-27) */   /* 우두머리 화면 키 최대 약 220 */
  if (o.boss && G.cfg && G.cfg.wbBoss) { hp *= 60; sc *= 1.15; }
  if (o.boss && !(G.cfg && G.cfg.wbBoss)) hp *= 1.25 * bossTune(type);   /* 보스 강화(11-30) */
  const e = { type, x, y, r: d.r * sc, hp, max: hp, sp: d.sp * rnd(0.92, 1.08) * (o.boss ? 0.85 : 1), cd: rnd(0.3, 1), hitT: 0, wob: rnd(0, 6.28), turn: Math.random() < 0.5 ? 1 : -1,
    gx: rnd(-46, 46), hk: (o.elite || o.boss) ? HK : 0, elite: !!o.elite, boss: !!o.boss, small: !!o.small, armor: d.armor || 0, sc, charmT: 0, burnT: 0, jumpT: 0, var: 'shamble', st: 'move', stT: 0, twT: rnd(1, 5), twA: 0, screamed: false, d8: 0, pile: 0, atkT: 0, hh: (d.h || 60) * sc, slowT: 0, frzT: 0, stunT: 0, t1: rnd(3, 5), t2: 6, chg: 0, tele: 0, squash: 0, flip: false };
  if (!o.boss && !o.elite && !d.fly && !o.small) { e.var = pickVar(type); const V = ZVAR[e.var]; e.sp *= V.sp; if (V.hp) { e.hp *= V.hp; e.max = e.hp; } if (V.low) e.hh *= 0.45; }
  if (!o.boss && G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure' && G.night < 3 && /^(rider|harcher|plague_rider)$/.test(type)) e.sp *= 0.75;   /* AD4 첫 밤 기마 속도: 처음 3밤 기마 x0.75 */
  if (!o.boss && !o.elite && !o.nem) { e.hp *= HORDE_HP * (G.night === 0 && firstNightEase() ? 0.8 : 1); e.max = e.hp; }   /* N1b */
  if (firstNightEase() && G.nights && G.night === G.nights.length - 1 && !(G.cfg && G.cfg.wbBoss)) { e.hp *= (o.boss || o.nem) ? 1.2 : 1.25; e.max = e.hp; }   /* N2 숙적 장 마지막 밤·숙적 강화(고비를 마지막으로) */
  if (!o.boss && !o.nem && G.cfg && G.cfg.act >= 3 && (G.mode || 'adventure') === 'adventure') e.dmgK = (e.dmgK || 1) * (ACT_DMG[G.cfg.act] || 1) * actDsh() * actRampD() * (G.night === 1 && firstNightEase() ? (NIGHT2_ADMG[G.cfg.act] || 1) : 1);   /* TN5 */
  if (!o.boss && !o.nem && hardA1()) { const HA = hardV();   /* TN1 */ e.hp *= HA.hp; e.max = e.hp; e.dmgK = (e.dmgK || 1) * HA.dmg; }   /* MX2 */   /* 떼 사냥: 일반 몹 한 마리는 약하게 */
  { const gk = guardK() * gateK(); if (gk !== 1) { e.hp *= gk; e.max = e.hp; e.dmgK = (e.dmgK || 1) * gk; } }   /* AD1 수호신의 가호·관문(적 생성) */
  mutate(e); actVar(e); twRush(e, o); /* TW1-sp */
  if (!o.boss && G.C && G.C.fresh && G.C.fresh.includes(type)) { G.seenNew = G.seenNew || {}; if (!G.seenNew[type]) { G.seenNew[type] = 1; G.banner = { s: '새 좀비 등장: ' + vName(type, e), t: 2.2, kind: 'boss' }; FX.ring(e.x, e.y, 120, d.tint || '255,220,120', 0.5, 6); } }
  if (o.rise) { e.st = 'rise'; e.stT = 1.0; FX.debris(e.x, e.y, 8, '#4a3a2a', 160); FX.smoke(e.x, e.y, 4, '90,80,60', 16, 30); }
  e.el = D.enemyEl ? D.enemyEl(type, actNowSk(), !!(o.boss || e.boss || e.nem || EN[type] && EN[type].boss)) : null;
  if (G.trT && !e.boss && !e.nem) { if (G.trT.eHp) { e.hp *= G.trT.eHp; e.max = e.hp; } if (G.trT.eSp) e.sp *= G.trT.eSp; }   /* 장 특성 */
  surSpawn(e, o); /* SUR1-spawn */
  G.enemies.push(e);
  return e;
}
/* 위협 단계: 챕터·몇 번째 밤·처용 레벨·밤 후반일수록 올라간다. 높을수록 약한 좀비가 강한 좀비로 바뀌고 변이체가 섞인다 */
const TIER = D.TIER || {};
const enArt = t => { const d = EN[t]; return !!(d && d.sprPref && SPR[d.sprPref]); };   /* 새 보스 그림(boss_morgan 등, 기존키_v2)이 있으면 그것, 없으면 원래 그림+색 */
const EK = t => enArt(t) ? EN[t].sprPref : (EN[t] && EN[t].spr) || t;
const enTF = t => { const d = EN[t]; return d ? (enArt(t) ? d.tfArt || null : d.tf || null) : null; };   /* 상위 종은 원래 종 그림을 쓴다 */
function threat() { const late = Math.min(1, G.time / curN().dur); return (G.ch - 1) * 0.45 + G.night * 1.0 + (Math.min(G.player.lv, 20) - 1) * 0.25 + late * 1.5; }
function upgradeType(type) {
  const th = threat(), t0 = TIER[type] || 2; if (t0 >= 4) return type;
  if (Math.random() > Math.min(0.65, th * 0.045)) return type;
  /* 이 판 무리 중 더 높은 단계, 위협이 크면 전체 목록의 한 단계 위까지 */
  const C = G.C || D.CHAPTERS[G.ch - 1]; let pool = C.pool.filter(k => (TIER[k] || 2) > t0 && EN[k]);
  /* 아직 공개되지 않은 적은 끌어오지 않는다: 이번 장까지 나온 적 중 한 단계 위만 */
  if (th > 6) { const rv = D.revealed ? D.revealed(G.ch) : new Set(); pool = pool.concat([...rv].filter(k => TIER[k] === Math.min(5, t0 + 1) && EN[k] && !EN[k].fly)); }
  { const AL = curN().allow; if (AL) pool = AL.filter(k => (TIER[k] || 2) > t0 && EN[k]); } /* 몹 사다리: 그 밤에 정해진 몹 안에서만 올린다(사용자 11-28) */
  if (G.nm && D.VAR_OF && D.VAR_OF[type] && Math.random() < 0.45) return D.VAR_OF[type];
  /* UPPER_GATE: 상위 종은 그 밤 무리에 들어 있거나 3번째 밤부터만 끌어온다 (첫 밤 사당 즉사 방지) */
  if (!G.nm && D.VAR_OF && G.night < 2) { const UP = new Set(Object.values(D.VAR_OF)), mix = curN().mix || {}; pool = pool.filter(k => !UP.has(k) || mix[k]); }
  return pool.length ? pick(pool) : type;
}
/* 변이체: 철갑(단단함), 광폭(빠르고 셈), 거대(크고 체력 많음) */
const MUT = { plague: { n: '역병 걸린', c: '130,230,60' }, armor: { n: '철갑', c: '170,190,210' }, rage: { n: '광폭', c: '255,70,40' }, giant: { n: '거대', c: '190,120,255' } };
function mutate(e) {
  if (e.boss || e.elite || e.small || EN[e.type].fly) return;
  if (G.nm && Math.random() < 0.16) { e.mut = 'plague'; e.hp *= 1.3; e.max = e.hp; return; }
  const th = threat(); if (Math.random() > Math.min(0.3, Math.max(0, th - 3) * 0.025)) return;
  const m = th > 8 && Math.random() < 0.35 ? 'giant' : Math.random() < 0.5 ? 'armor' : 'rage'; e.mut = m;
  if (m === 'armor') { e.armor = (e.armor || 0) + 4 + G.ch * 0.4; e.hp *= 1.6; }
  else if (m === 'rage') { e.sp *= 1.45; e.dmgK = 1.35; e.hp *= 1.2; }
  else { e.sc *= 1.35; e.r *= 1.35; e.hh *= 1.35; e.hp *= 3; e.sp *= 0.8; e.dmgK = 1.6; }
  e.max = e.hp;
}
/* 물량 개편(사용자 11-30: 너무 쉽다) — 한 마리는 약하고 떼로 몰려온다, 밤이 깊을수록 거세지고 끝 20초 대물결 */
const HORDE_HP = 0.55;
/* BR4 보스 배율 표 — 우두머리 체력은 여기서만 장별·종류별로 조정(첫 도전 승률 30~50% 목표, 11-29 시뮬 기준) */
const BOSS_TUNE = { ch1: { 10: 1.8, 18: 1.0 }, type: {} };
function bossTune(type) { const a1 = G && !G.nm && !(G.cfg && G.cfg.act) && (G.mode || 'adventure') === 'adventure'; return ((a1 && BOSS_TUNE.ch1[G.ch]) || 1) * (BOSS_TUNE.type[type] || 1); }
function firstNightEase() { return G && G.cfg && (G.mode || 'adventure') === 'adventure' && (G.cfg.act >= 3 || ((G.cfg.chapter || 1) >= 10 && !G.cfg.act)); }   /* N1 첫 밤에 무너지는 억울한 패배 방지(숙적 장은 마지막 밤에 승부) */
function hordeCap() { const q = window.KZQ && window.KZQ.lv, base = q === 'low' ? 60 : q === 'mid' ? 100 : 160;   /* HZ2 화질별 상한(높음 160/보통 100/낮음 60) */
  if (!window.__kzFpsOn && typeof requestAnimationFrame === 'function') { window.__kzFpsOn = 1; let l0 = performance.now(); const fr = t => { const dd = t - l0; l0 = t; if (dd > 0 && dd < 1000) window.__kzFps = window.__kzFps ? window.__kzFps * 0.9 + (1000 / dd) * 0.1 : 60; requestAnimationFrame(fr); }; requestAnimationFrame(fr); }
  const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); G.hzK = G.hzK || 1; if (!G.hzT) G.hzT = now;
  if (now - G.hzT > 2000) { G.hzT = now; const fps = window.__kzFps || 60; G.hzF = fps; if (fps < 40) G.hzK = Math.max(0.45, G.hzK * 0.8); else if (fps > 55) G.hzK = Math.min(1, G.hzK + 0.1); if (fps < 32) { G.hzLow = (G.hzLow | 0) + 1; if (G.hzLow >= 2 && window.KZQ && KZQ.auto && KZQ.lv !== 'low') { KZQ.down(); G.hzLow = 0; } } else G.hzLow = 0; }   /* LAG2-qdown 4초 넘게 32fps 미만이면 화질 한 단계 내림 */   /* HZ3 실제 화면 fps(rAF)로 2초마다: 40 미만이면 상한 -20%, 55 넘으면 되돌림 */
  return Math.round(base * G.hzK * (G.cfg && G.cfg.en && G.night >= 19 ? 0.8 : 1)); }   /* MD2-cap 무한의 밤 20밤부터 적 수 상한 0.8배(숙적 밤 렉) */   /* 밤 표의 상한 48(N.cap) 대신 화질별 상한 */
function hordeK(prog, N) { if (G.cfg && !G.cfg.act && !G.nm && (G.mode || 'adventure') === 'adventure' && (G.cfg.chapter | 0) === 1 && G.player) { const p = G.player, dtt = Math.min(0.2, Math.max(0, G.t - (G.rgT || G.t))); G.rgT = G.t; if (G.t - (p.lastHitT || -9) > 2 && p.hp > 0) p.hp = Math.min(p.max, p.hp + p.max * 0.03 * dtt); }   /* T7b 1장 처용 자동 회복 */ const nb = G.cfg && !G.cfg.act && !G.nm && (G.mode || 'adventure') === 'adventure' ? (G.cfg.chapter || 99) : 99;   /* NB1 새 이용자 1~2장 보호 */
  let k = nb === 1 ? 2.2 * 0.6 * (0.5 + 0.3 * prog) : 2.2 * (0.5 + 1.1 * prog); if (nb === 2) k *= 0.6;   /* HZ2 초반 완화 */ if (G.night <= 1 && firstNightEase()) k *= G.night === 0 ? 0.65 : 0.75;   /* N1 첫 밤·둘째 밤 완화 */ const left = N.dur - G.time; if (nb !== 1 && left <= 20 && left > 0) { k *= nb === 2 ? 1.3 : 1.7; if (G.hordeN !== G.night) { G.hordeN = G.night; G.banner = { s: window.IS_EN ? 'The great horde is coming!' : '대물결이 몰려온다!', t: 2.2, kind: 'boss' }; G.flash = { c: '255,40,30', t: 0.5 }; FX.shake = Math.max(FX.shake || 0, 0.5); sfx('boss', 0.8); /* HD1 */ if (FX.vfx && !G.low) { let dn = 0; for (const e of G.enemies) { if (dn >= 8) break; if (!e.dead && onScreen(e)) { dn++; FX.vfx('vfx_dust', e.x, e.y + 6, Math.max(50, e.r * 2.6), 0.55); } } } } } return k; }
function spawnWave() {
  const N = curN(), late = Math.min(1, G.time / N.dur);
  let type = N.base, acc = 0;
  const r = Math.random();
  for (const k in N.mix) { acc += N.mix[k] * (0.6 + late); if (r < acc) { type = k; break; } }
  type = upgradeType(type);
  if (G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure' && /^(rider|harcher|plague_rider)$/.test(type) && Math.random() < (G.night < 3 ? [0.6,0.5,0.4][G.night] : 0.3)) { const mp = ((G.C && G.C.pool) || []).concat(Object.keys(N.mix || {}), [N.base]).filter(k => EN[k] && !/^(rider|harcher|plague_rider)$/.test(k) && !EN[k].fly && !EN[k].boss); if (mp.length) type = mp[(Math.random() * mp.length) | 0]; }   /* AD4 첫 밤 기마 바꾸기: 4~10막 기마병·기마궁수·역병기마대장 일부(처음 3밤 0.6/0.5/0.4, 그 뒤 0.3)를 그 장 걷는 적으로 — 15·16장은 밤 물량이 전부 기마라 빠른 계정이 기마에 50대 넘게 맞아 쓰러짐 */
  /* 큰 적 마릿수: 무기 든·말 탄 좀비는 덩치·체력이 큰 대신 덜 나온다 */ if (EN[type] && EN[type].big && Math.random() < 0.38) return;
  const lane = (Math.random() * LANE_X.length) | 0;
  const x = LANE_X[lane] + rnd(-80, 80), y = camTop() - rnd(40, 100);
  if (type === 'zrat') { for (let i = 0; i < 2; i++) spawnEnemy('zrat', x + rnd(-30, 30), y + rnd(-20, 20)); return; }
  if (type === 'zcrow') { for (let i = 0; i < 3; i++) spawnEnemy('zcrow', x + rnd(-40, 40), y + rnd(-30, 30)); return; }
  if (EN[type] && EN[type].swarm) { for (let i = 0; i < EN[type].swarm; i++) spawnEnemy(type, x + rnd(-50, 50), y + rnd(-40, 40)); return; }
  if (Math.random() < ((G.time || 0) < 8 ? 0.7 : 0.28) && !EN[type].fly) { /* KD11 해 질 녘 깨어남 */ const gy = Math.max(camTop() + 60, Math.min(WALL_Y - 260, WALL_Y - 720 + rnd(40, 260))); spawnEnemy(type, x, gy, { rise: true }); }
  else spawnEnemy(type, x, y);
  { const tt = TIER[type] || 2; if (Math.random() < (tt <= 2 ? 0.35 : tt === 3 ? 0.15 : 0)) spawnEnemy(upgradeType(N.base), x + rnd(-40, 40), y - rnd(20, 60)); }
}
function spawnBig(type, boss) {
  const lane = (Math.random() * LANE_X.length) | 0, x = LANE_X[lane] + rnd(-30, 30), y = boss && G.cfg && G.cfg.wbBoss ? camTop() + 560 : camTop() - 90; /* 월드보스 얼굴이 체력 막대에 가리지 않게(사용자 11-28) */
  const e = spawnEnemy(type, x, y, boss ? { boss: true } : { elite: true });
  if (!boss && EN[type] && EN[type].pack) for (let i = 0; i < EN[type].pack; i++) spawnEnemy(EN[type].packType || 'zdog', x + rnd(-70, 70), y + rnd(-30, 50));   /* ANI1 무리 이끌기 */
  if (boss) { if (e.st !== 'rise') e.entT = 0.9; /* MOT1d6 우두머리 등장: 위에서 내려와 쿵 */ /* 등장: 큰 그림자가 먼저 드리우고 땅이 흔들린다 */ FX.shake = Math.max(FX.shake || 0, 0.9); G.tele.push({ x: e.x, y: Math.max(e.y, camTop() + 140), r: e.r * 4.5, t: 1.2, life: 1.2, c: '120,0,0' }); for (let i = 0; i < 3; i++) G.queue.push({ t: 0.35 * i, fn: () => { FX.shake = 0.5; FX.debris(e.x + rnd(-80, 80), e.y + rnd(-20, 40), 8, '#4a3a2a', 260); } });
    G.bossRef = e; G.lastBossMax = e.max; if (!(G.cfg && G.cfg.wbBoss)) { e.dmgK = (e.dmgK || 1) * 1.3; const nb0 = (G.nights[G.night] || {}).base; if (nb0 && EN[nb0]) for (let q = 0; q < 6; q++) G.queue.push({ t: 0.6 + q * 0.15, fn: () => { if (!e.dead && G.enemies.length < 60) spawnEnemy(nb0, e.x + rnd(-110, 110), e.y + rnd(-30, 50)); } }); }   /* 우두머리: 피해 ×1.3, 졸개 무리 동반 */ G.queue.push({ t: 3.1, fn: () => heroSay(1) }); G.bossCam = { x: e.x, y: Math.max(e.y, camTop() + 260), t: 1.7 }; G.bossDim = 1.6; sfx('boss_in'); /* 우두머리 등장 연출(사용자 11-27 계획 4) */ G.banner = { s: (G.ch === D.CHAPTERS.length ? '최후의 결전! ' : '우두머리 출현! ') + EN[type].n, t: 2.8, kind: 'boss', sub: bossLine(type) }; if (G.ch === D.CHAPTERS.length) { e.hp *= 1.2; e.max = e.hp; G.flash = { c: '150,20,40', t: 1.2 }; G.title = { s: G.C.finIn ? G.C.finIn[window.IS_EN ? 2 : 0] : '역신 강림', sub: G.C.finIn ? G.C.finIn[window.IS_EN ? 3 : 1] : '조선의 마지막 밤', t: 3, big: 1 }; FX.ring(e.x, e.y, 360, '255,60,80', 1.2, 14); } G.crisisT = 4; sfx('warn'); vib([120, 80, 120, 80, 240]); FX.shake = 0.5; }
  else G.banner = { s: '정예 출현!', t: 2.4, kind: 'elite' };
  sfx('warn');
  return e;
}

/* ---------- 낮: 사방신, 짓기 ---------- */
const ovLevel = $('ovLevel'), cards = $('cards');
function guardChoices() { return Object.keys(GUARD).filter(id => !G.guards.some(g => g.id === id)); }
/* 낮이 오면: 사방신(짝수 밤) → 진지 구축 카드(둘째 낮부터) → 낮 */
function startDay() {
  G.daySteps = [];
  const cap = G.ch >= 10 ? 4 : G.ch >= 7 ? 3 : G.ch >= 4 ? 2 : G.ch >= 2 ? 1 : 0;
  if (G.guards.length < cap && G.night >= 2 && (G.night - 2) % 2 === 0 && guardChoices().length && G.mode !== 'boss') G.daySteps.push(openGuard);
  if (G.night > 0) G.daySteps.push(openBuildCard);
  surDay(); /* SUR1-day */
  nextDayStep();
}
function nextDayStep() { const f = G.daySteps && G.daySteps.shift(); if (f) f(); else enterDay(); }
function openBuildCard() {
  const opts = [], cap = D.HQ[G.hq].max;
  const empty = PADS.map((q, i) => i).filter(i => !G.turrets.some(t => t.pad === i));
  const ups = G.turrets.filter(t => t.lv < cap && TUR[t.type].kind !== 'mine' && !tdNeedBr(t)); /* TD1-card */
  const types = Object.keys(TUR).filter(k => (!D.tUnlocked || D.tUnlocked(k, G.ch, G.nm)) && !buildBlock(k));
  const pool = [];
  for (let i = 0; i < 3 && empty.length && types.length; i++) pool.push({ k: 'build', type: pick(types) });
  for (let i = 0; i < 2 && ups.length; i++) pool.push({ k: 'up', t: pick(ups) });
  if (G.hq < 5) pool.push({ k: 'hq' });
  if (G.wallLv < 5) pool.push({ k: 'wall' });
  while (opts.length < 3 && pool.length) { const o = pool.splice((Math.random() * pool.length) | 0, 1)[0]; if (o.k === 'build' && opts.some(q => q.k === 'build' && q.type === o.type)) continue; if (o.k === 'up' && opts.some(q => q.k === 'up' && q.t === o.t)) continue; opts.push(o); }
  G.phase = 'guard';
  $('lvTitle').textContent = '진지 구축';
  $('lvSub').textContent = '하나를 골라 공짜로 짓거나 올립니다';
  cards.innerHTML = '';
  for (const o of opts) {
    const b = document.createElement('button'); b.className = 'card buff';
    let ic = '', n = '', d = '';
    if (o.k === 'build') { const T = TUR[o.type]; ic = 'sprites/' + T.spr + '.png'; n = '1레벨 ' + T.name; d = T.d; }
    else if (o.k === 'up') { const T = TUR[o.t.type]; ic = 'sprites/' + T.spr + '.png'; n = (o.t.lv + 1) + '레벨 ' + T.name; d = '이미 세운 ' + T.name + '을 강화한다 (위력 +40%)'; }
    else if (o.k === 'hq') { ic = 'sprites/base.png'; n = '본부 ' + (G.hq + 1) + '레벨'; d = '사당 내구도와 밤 보상이 오르고 시설을 더 높이 올릴 수 있다' + (G.hq === 1 && G.comps.length > 1 ? ' · 둘째 동료 합류' : '') + ' · 건설 칸 +' + (slotMax(G.hq + 1) - slotMax()); }
    else { ic = 'sprites/wall.png'; n = (G.wallLv + 1) + '레벨 성벽'; d = G.wallLv ? '성벽과 성문을 강화한다' : '성벽과 성문을 세워 지상 좀비를 막는다'; }
    b.innerHTML = '<div class="ic" style="background:#fff3d0 url(' + ic + ') center/contain no-repeat;border-radius:18px"></div><div class="tx"><div class="n">' + n + ' <em>공짜</em></div><div class="d">' + d + '</div></div>';
    b.addEventListener('click', () => {
      ovLevel.classList.remove('on');
      if (G.log) G.log.cards.push([o.k === 'build' ? o.type : o.k === 'up' ? 'up_' + o.t.type : o.k, G.night + 1]);
      if (o.k === 'build') { const pad = pick(empty); G.gold += TUR[o.type].cost; G._fb = 1; build(pad, o.type); G._fb = 0; if (G.log) G.log.spent -= TUR[o.type].cost; }
      else if (o.k === 'up') upTurret(o.t, true);
      else if (o.k === 'hq') upHQ(true);
      else buildWalls(true);
      sfx('build');
      nextDayStep();
    });
    cards.appendChild(b);
  }
  ovLevel.classList.add('on');
}
function upTurret(t, free) {
  const d = TUR[t.type], up = Math.round(d.cost * (0.8 + t.lv * 0.6) * TWK.upc /* TW1-up0 */);
  if (t.lv >= D.HQ[G.hq].max) return false;
  if (!free) { if (G.gold < up) return false; G.gold -= up; if (G.log) { G.log.spent += up; G.log.ups++; } }
  const tdBr0 = TD1.on && t.lv === 3 && !!TD1BR[t.type]; if (tdBr0 && !t.br) t.br = tdAutoBr(t); /* TD1-up 갈래 */ t.lv++; t.max = d.hp * (1 + 0.4 * (t.lv - 1)); t.hp = t.max;
  FX.ring(t.x, t.y, 70, '255,226,140', 0.5, 6); FX.spark(t.x, t.y - 30, '255,230,150', 20, 300); sfx('build'); G.padKey = ''; if (TD1.on) { tdUpFx(t, tdBr0); if (tdBr0) G.banner = { s: tdName(t, d) + '!', t: 1.6, kind: 'win' }; } /* TD1-upfx */
  return true;
}
function upHQ(free) {
  if (G.hq >= 5) return false;
  const H2 = D.HQ[G.hq + 1];
  if (!free) { if (G.gold < H2.cost) return false; G.gold -= H2.cost; if (G.log) { G.log.spent += H2.cost; G.log.ups++; } }
  G.hq++; G.shrine.max += H2.hp - D.HQ[G.hq - 1].hp; G.shrine.hp = G.shrine.max;
  FX.explode(G.shrine.x, G.shrine.y - 40, 90, null); FX.ring(G.shrine.x, G.shrine.y, 220, '255,230,160', 0.7, 10);
  G.banner = { s: '본부 ' + G.hq + '레벨!', t: 1.8, kind: 'win' };
  G.comps.forEach((c, i) => { if (!c.active && i < H2.comps) { c.active = true; c.drop = 1; c.x = G.player.x + 60; c.y = G.player.y + 30; G.queue.push({ t: 0.75, fn: () => { FX.explode(c.x, c.y - 10, 80, 'blue'); FX.ring(c.x, c.y, 140, '200,240,255', 0.5, 10); sfx('boom'); G.banner = { s: COMP[c.id].n + ' 합류!', t: 1.8, kind: 'win' }; } }); } });
  G.padKey = ''; sfx('build');
  return true;
}
function openGuard() {
  const ch = guardChoices();
  if (!ch.length) return nextDayStep();
  G.phase = 'guard';
  $('lvTitle').textContent = '사방신을 깨운다';
  $('lvSub').textContent = curN().name + ' · ' + G.C.name;
  cards.innerHTML = '';
  for (const id of ch.slice(0, 3)) {
    const Gd = GUARD[id], b = document.createElement('button');
    b.className = 'card guard';
    b.innerHTML = '<div class="ic" style="background:url(sprites/guard_' + id + '.png) center/120% no-repeat,radial-gradient(circle at 35% 30%,#fff,rgb(' + Gd.c + ') 60%,#222)"></div><div class="tx"><div class="n">' + Gd.n + ' <span class="side">' + Gd.side + '</span></div><div class="d">' + Gd.d + '</div></div>';
    b.addEventListener('click', () => { G.guards.push({ id, x: Gd.x, y: Gd.y, cd: 0.5, pulse: 0 }); G.turrets = G.turrets.filter(t => Math.hypot(t.x - Gd.x, t.y - Gd.y) >= 46); ovLevel.classList.remove('on'); FX.explode(Gd.x, Gd.y - 20, 70, id === 'dragon' || id === 'turtle' ? 'blue' : null); FX.ring(Gd.x, Gd.y, 120, Gd.c, 0.6, 8); nextDayStep(); });
    cards.appendChild(b);
  }
  ovLevel.classList.add('on');
}
function enterDay() {
  G.phase = 'day'; G.padKey = '';
  $('btnBattle').classList.add('on');
  { const k = rpFirst() ? 1 : 0.3; /* RPR2 */ for (const t of G.turrets) t.hp = Math.min(t.max, t.hp + (t.max - t.hp) * k); for (const w of G.walls) if (w.built) w.hp = w.hp > 0 || rpFirst() ? Math.min(w.max, w.hp + (w.max - w.hp) * k) : 0; }   /* RPR1-day 밤새 일꾼이 잃은 체력 절반을 고친다(첫 판은 가득). 무너진 성벽·시설은 재건 */
}
const bPanel = $('buildPanel'), bpTitle = $('bpTitle'), bpRow = $('bpRow');
/* 건설 카드: 그림 칸 줄 + 설명 상자 + 건설 단추 (후더덕식) */
let selBuild = 'arrow';
/* 장승 한 쌍: 천하대장군과 지하여장군이 함께 서면 서로 힘을 더한다 */
function jangPair() { if (!G || !G.turrets) return false; let a = 0, b = 0; for (const o of G.turrets) { if (o.type === 'general') a = 1; else if (o.type === 'lady') b = 1; } return a && b; }
function lvInfo(k, lv) {
  const d = TUR[k], m = 3.4 * (1 + 0.4 * (lv - 1)); if (k === 'drum') return td('drumI').replace('{0}', Math.round(tdDrumK(lv) * 100)); /* TD1-li */
  if (k === 'arrow') { const c = crewOf({ lv }); return (c[0] === 's_gun' ? '조총수' : c[0] === 's_crossbow' ? '연노병' : '궁수') + ' ' + c[1] + '명이 쏜다'; }
  if (k === 'barracks') return '병사 최대 ' + (2 + Math.floor(lv * 1.5)) + '명 · ' + (window.IS_EN ? 'refill 1 per ' + solPT(lv).toFixed(1) + 's' : solPT(lv).toFixed(1) + '초마다 1명 보충') /* SOL5j */ + ' · 전체 ' + (G && G.allies ? G.allies.filter(a => a.style === 'soldier').length : 0) + '/' + (G && G.hq ? soldierMax() : 9) + ' · ' + Object.keys(D.SOLDIER).filter(s => D.SOLDIER[s].unlock <= lv).map(s => D.SOLDIER[s].n).join(', ');
  if (k === 'mine') return '밤마다 엽전 +' + d.income * lv;
  if (k === 'well') return '주변 회복 ' + d.heal * lv + '/초';
  if (k === 'general') return '광선 피해 ' + Math.round(d.dmg * m) + ' · 사거리 ' + d.range + (jangPair() ? ' · 짝 효과: 피해 +40%, 옆 적에게 튐' : ' · 지하여장군과 짝이면 더 강해짐');
  if (k === 'lady') return '느려짐 50% · 초당 피해 ' + Math.round(d.dps * m) + (jangPair() ? ' · 짝 효과: 범위 +30%' : ' · 천하대장군과 짝이면 범위 확대');
  if (d.dmg) return '피해 ' + Math.round(d.dmg * m) + ' · 사거리 ' + d.range;
  if (d.dps) return '초당 피해 ' + Math.round(d.dps * m) + ' · 사거리 ' + d.range;
  return d.d;
}
function buildUI() { rpAllUI(); /* RPR1-ui */
  const p = G.player; let pad = -1, bd = 60;
  for (let i = 0; i < PADS.length; i++) { const dd = Math.hypot(PADS[i][0] - p.x, PADS[i][1] + 6 - p.y); if (dd < bd) { bd = dd; pad = i; } }
  const nearHQ = pad < 0 && Math.hypot(p.x - G.shrine.x, p.y - G.shrine.y) < 140;
  const nearWall = pad < 0 && !nearHQ && Math.abs(p.y - WALL_Y) < 70 && !(ocMine() === 0 && (G.ch === 1 && !G.nm && !(G.cfg && (G.cfg.act || (G.cfg.mode && G.cfg.mode !== 'adventure'))) && window.JZMeta && JZMeta.save && (JZMeta.save().plays | 0) <= 1)); /* OC4-wallcond */ /* OC3-wall 첫 판: 첫 시설 전엔 성벽 단추 숨김 */
  const t = pad < 0 ? null : G.turrets.find(o => o.pad === pad);
  const key = pad + '|' + nearHQ + '|' + nearWall + '|' + G.wallLv + '|' + G.hq + '|' + (t ? t.type + t.lv + '/' + Math.round(t.hp) : (G.ruins || []).some(r => r.pad === pad) ? 'R' : selBuild) + '|' + G.gold + '|' + Math.round(G.shrine.hp) + '|' + G.walls.reduce((a, w) => a + Math.round(w.hp), 0); /* RPR1-key */
  if (key === G.padKey) return; G.padKey = key; G.nearPad = pad;
  if (pad < 0 && !nearHQ && !nearWall) { bPanel.classList.remove('on'); return; }
  const btn = (label, cost, ok, fn, cls) => { const b = document.createElement('button'); b.className = 'bbtn ' + (cls || '') + (ok ? '' : ' no'); b.innerHTML = label + (cost != null ? '<small><i></i>' + cost + '</small>' : ''); b.addEventListener('click', ev => { ev.stopPropagation(); if (ok) fn(); }); return b; };
  bpRow.innerHTML = ''; bpTitle.innerHTML = '';
  const info = document.createElement('div'); info.className = 'binfo'; const acts = document.createElement('div'); acts.className = 'bacts';
  if (nearWall) {
    const cost = 80 + G.wallLv * 70;
    info.innerHTML = '<div class="bthumb" style="background-image:url(sprites/wall.png)"></div><b>' + (G.wallLv ? G.wallLv + '레벨 성벽' : '성벽 (없음)') + '</b><p>지상 좀비가 성벽부터 부숴야 들어온다. 성문 포함</p>' + (G.wallLv < 5 ? '<p class="nx">' + (G.wallLv + 1) + '레벨: 성벽 체력 ' + Math.round(100 + 45 * G.wallLv) + '%</p>' : '<p class="nx">최고 레벨</p>');
    { const rc = G.wallLv ? rpCost('walls') : 0, rr = G.wallLv ? rpCost('wallsRe') : 0; if (rc || rr) info.innerHTML += '<p class="nx" style="color:#ffb0a0">' + (window.IS_EN ? 'Wall HP ' : '성벽 체력 ') + Math.round(G.walls.reduce((a, w) => a + Math.max(0, w.hp), 0) / G.walls.reduce((a, w) => a + w.max, 0) * 100) + '%' + (rr ? (window.IS_EN ? ' · broken: ' : ' · 무너진 곳 ') + G.walls.filter(w => w.built && w.hp <= 0).length : '') + '</p>'; if (rc) acts.appendChild(btn(RPI + (window.IS_EN ? 'Repair' : '보수'), rc, G.gold >= rc, () => rpDo('walls'), 'big')); if (rr) acts.appendChild(btn(RPI + (window.IS_EN ? 'Rebuild' : '재건'), rr, G.gold >= rr, () => rpDo('wallsRe'), 'big')); }   /* RPR1-wui */
    if (G.wallLv < 5) acts.appendChild(btn(G.wallLv ? '강화' : '건설', cost, G.gold >= cost, () => buildWalls(false), rpCost('walls') || rpCost('wallsRe') ? '' : 'big'));
  } else if (nearHQ) {
    const H2 = D.HQ[G.hq + 1];
    info.innerHTML = '<b>' + G.hq + '레벨 사당(본부)</b><p>시설 최대 ' + D.HQ[G.hq].max + '레벨 · 동료 ' + D.HQ[G.hq].comps + '명</p>' + (H2 ? '<p class="nx">다음: 시설 ' + H2.max + '레벨까지' + (H2.comps > D.HQ[G.hq].comps ? ', 동료 +1' : '') + ', 밤마다 엽전 +' + H2.gold + '</p>' + '<p class="nx">' + '건설 칸 ' + slotMax() + ' → ' + slotMax(G.hq + 1) + '</p>' + (hqOpens() ? '<p class="nx">' + '상한 증가: ' + hqOpens() + '</p>' : '') : '<p class="nx">최고 레벨</p>');
    { const rc = rpCost(G.shrine); if (rc) { info.innerHTML += '<p class="nx" style="color:#ffb0a0">' + (window.IS_EN ? 'Shrine HP ' : '사당 체력 ') + Math.round(G.shrine.hp / G.shrine.max * 100) + '%' + (window.IS_EN ? ' · repair: once a day, up to +' : ' · 보수는 하루 한 번 최대 +') + Math.round(rpSh() * 100) + '%</p>'; acts.appendChild(btn(RPI + (window.IS_EN ? 'Repair' : '보수'), rc, G.gold >= rc, () => rpDo(G.shrine), 'big')); } }   /* RPR1-hui */
    if (H2) acts.appendChild(btn('강화', H2.cost, G.gold >= H2.cost, () => upHQ(false)));
  } else if (!t && (G.ruins || []).some(r => r.pad === pad)) { /* RPR1-rbui 잔해: 재건 또는 치우기 */
    const R = G.ruins.find(r => r.pad === pad), d = TUR[R.type], rc = rpCost(R);
    info.innerHTML = '<div class="bthumb" style="background-image:url(sprites/' + d.spr + '.png);filter:grayscale(1) brightness(.7)"></div><b>' + (window.IS_EN ? 'Ruined Lv' + R.lv + ' ' + d.name : '부서진 ' + R.lv + '레벨 ' + d.name) + '</b><p>' + (window.IS_EN ? 'Rebuild it at the same level, or clear the ruin.' : '재건하면 ' + R.lv + '레벨 그대로 돌아온다. 치우면 빈 자리') + '</p>' + (rpDisc() < 1 ? '<p class="nx">' + (window.IS_EN ? 'Choe Mu-seon: -30%' : '최무선 대장장이 -30%') + '</p>' : '');
    acts.appendChild(btn(RPI + (window.IS_EN ? 'Rebuild' : '재건'), rc, G.gold >= rc, () => rpDo(R), 'big'));
    acts.appendChild(btn(window.IS_EN ? 'Clear' : '치우기', null, true, () => { G.ruins = G.ruins.filter(o => o !== R); FX.smoke(R.x, R.y, 6); G.padKey = ''; }, 'sell'));
  } else if (!t) {
    for (const k in TUR) { const d = TUR[k], b = document.createElement('button'), lockCh = D.tUnlocked && !D.tUnlocked(k, G.ch, G.nm) ? D.TUR_UNLOCK[k] : 0; b.className = 'bic' + (k === selBuild ? ' sel' : '') + (G.gold < d.cost || lockCh || buildBlock(k) ? ' no' : '') + (lockCh ? ' lock' : ''); b.innerHTML = '<i style="background-image:url(sprites/' + d.spr + '.png)"></i><span>' + d.name + '</span>' + (lockCh ? '' : '<em style="position:absolute;right:2px;bottom:22px;font-style:normal;font-size:13px;font-weight:900;color:' + (G.gold >= d.cost ? '#fff' : '#ffb0a0') + ';background:rgba(30,20,10,.85);border-radius:9px;padding:1px 6px 1px 4px;display:flex;align-items:center;gap:3px"><b style="width:11px;height:11px;border-radius:50%;background:#ffcf3a;box-shadow:inset 0 0 0 2px #c08a10;display:inline-block"></b>' + d.cost + '</em>') /* PLT1c 건물마다 값 */ + (lockCh ? '' : '<em style="position:absolute;left:-4px;top:-6px;font-style:normal;font-size:12px;font-weight:900;color:#fff;background:' + (tCount(k) >= tCap(k) ? '#8a2a1a' : 'rgba(30,20,10,.85)') + ';border-radius:8px;padding:1px 6px">' + tCount(k) + '/' + tCap(k) + '</em>') + (lockCh ? '<em class="blk">🔒' + lockCh + '장</em>' : (G.chEl && TUR_EL[k] === G.chEl.el ? '<em class="bel" style="background:' + D.EL[G.chEl.el].c + '">유리</em>' : '')); b.addEventListener('click', ev => { ev.stopPropagation(); selBuild = k; G.padKey = ''; }); bpRow.appendChild(b); }
    const d = TUR[selBuild];
    const lockS = D.tUnlocked && !D.tUnlocked(selBuild, G.ch, G.nm) ? D.TUR_UNLOCK[selBuild] : 0;
    const blkS = lockS ? '' : buildBlock(selBuild);
    info.innerHTML = '<b>1레벨 ' + d.name + '</b><p>' + d.d + '</p>' + '<p class="nx" style="color:' + (G.turrets.length >= slotMax() ? '#ffb0a0' : '#ffe08a') + '">' + '건설 칸 ' + G.turrets.length + '/' + slotMax() + '</p>' + (blkS ? '<p class="nx" style="color:#ffb0a0">' + blockMsg(selBuild, blkS) + '</p>' : '') + (lockS ? '<p class="nx" style="color:#ffb0a0">🔒 ' + lockS + '장에서 열려요</p>' : '<p class="nx">' + lvInfo(selBuild, 1) + '</p>' + (G.chEl && TUR_EL[selBuild] === G.chEl.el ? '<p class="nx" style="color:' + D.EL[G.chEl.el].c + '">이 장 약점 속성 · 피해 +' + Math.round(G.chEl.k * 100) + '%</p>' : '')) + pairTxt(selBuild);
    acts.appendChild(btn(!lockS && G.gold < d.cost ? '건설 <span style="font-size:.7em;color:#ffd27a">' + (G.gold >= d.cost * 0.7 ? '곧! ' : '') + (d.cost - G.gold) + ' 더</span>' : '건설', d.cost, !lockS && !blkS && G.gold >= d.cost, () => build(pad, selBuild), 'big'));
  } else {
    const d = TUR[t.type], up = Math.round(d.cost * (0.8 + t.lv * 0.6) * TWK.upc /* TW1-up1 */), cap = D.HQ[G.hq].max;
    info.innerHTML = '<div class="bthumb" style="background-image:url(' + tdThumb(t, d) + ')"></div><b>' + t.lv + '레벨 ' + tdName(t, d) /* TD1-ui */ + '</b><p>' + lvInfo(t.type, t.lv) + '</p>' + (t.lv < 5 ? '<p class="nx">다음 ' + (t.lv + 1) + '레벨: ' + lvInfo(t.type, t.lv + 1) + (t.lv >= cap ? ' (사당 레벨 필요)' : '') + '</p>' : '<p class="nx">최고 레벨</p>') + pairTxt(t.type);
    if (t.hp < t.max - 0.5) { const rc = rpCost(t); info.innerHTML += '<p class="nx" style="color:#ffb0a0">' + (window.IS_EN ? 'HP ' : '체력 ') + Math.round(t.hp / t.max * 100) + '%' + (rpDisc() < 1 ? (window.IS_EN ? ' · Choe Mu-seon -30%' : ' · 최무선 -30%') : '') + '</p>'; acts.appendChild(btn(RPI + (window.IS_EN ? 'Repair' : '보수'), rc, G.gold >= rc, () => rpDo(t), 'big')); }   /* RPR1-tui */
    if (!tdPanel(t, d, info, acts, btn, up, cap) /* TD1-ui2 표적·갈래 */ && t.lv < 5) acts.appendChild(btn('강화', up, G.gold >= up && t.lv < cap, () => upTurret(t, false), t.hp < t.max - 0.5 ? '' : 'big'));
    acts.appendChild(btn('거두기', '+' + Math.round(d.cost * 0.7), true, () => { G.gold += Math.round(d.cost * 0.7); if (G.log) { G.log.refund += Math.round(d.cost * 0.7); G.log.sold++; } G.turrets = G.turrets.filter(o => o !== t); FX.smoke(t.x, t.y, 6); G.padKey = ''; }, 'sell'));
  }
  bpTitle.appendChild(info); bpTitle.appendChild(acts);
  bPanel.classList.add('on');
}
/* 건물 수 제한(사용자 11-27: 병영만 6개로 쉽게 깸) — 본부 레벨에 따라 건설 칸·종류별 상한이 늘어난다 */
const SLOTS = [0, 5, 6, 7, 8, 10];
function tCap(k, hq) { hq = hq || (G ? G.hq : 1); if (k === 'drum') return hq >= 4 ? 2 : 1; /* TD1-cap */ if (k === 'barracks') return hq >= 5 ? 3 : hq >= 3 ? 2 : 1; if (k === 'mine' || k === 'well') return hq >= 2 ? 2 : 1; if (k === 'general' || k === 'lady' || k === 'cannon' || k === 'hwacha') return hq >= 3 ? 2 : 1; return hq >= 5 ? 4 : hq >= 3 ? 3 : 2; }
function tCount(k) { return G.turrets.filter(t => t.type === k).length; }
function slotMax(hq) { return SLOTS[hq || G.hq] || 10; }
function buildBlock(k) { if (G.C && G.C.rule === 'heroes') return 'rule'; if (G.C && G.C.rule === 'towers' && k === 'barracks') return 'rule';   /* 7막 재판정: 영웅만 / 탑만 */ if (G.turrets.length >= slotMax()) return 'slots'; if (tCount(k) >= tCap(k)) { for (let h = G.hq + 1; h <= 5; h++) if (tCap(k, h) > tCap(k)) return 'hq' + h; return 'max'; } return ''; }
function blockMsg(k, b) { return b === 'slots' ? '건설 칸 가득 · 본부 레벨업' : b === 'max' ? TUR[k].name + ' 최대 ' + tCap(k) + '개' : '본부 ' + b.slice(2) + '레벨 필요'; }
function hqOpens() { const h = G.hq + 1, o = []; if (h > 5) return ''; for (const k in TUR) if (tCap(k, h) > tCap(k)) o.push(TUR[k].name + ' ' + tCap(k, h)); return o.join(', '); }
function actNum() { return G && G.cfg && G.cfg.act >= 3 ? G.cfg.act : G && G.nm ? 2 : 1; }
function soldierMax() { return Math.min(36, 6 + 3 * G.hq + 2 * (actNum() - 1)); }   /* 사용자 11-28: 병사 생산 증가(막마다 +2, 최대 36) */
function build(pad, k) {
  if (D.tUnlocked && !D.tUnlocked(k, G.ch, G.nm)) { G.bubble = { s: TUR[k].name + '은(는) ' + D.TUR_UNLOCK[k] + '장에서 열려요', t: 2 }; return false; }
  { const blk = buildBlock(k); if (blk) { G.bubble = { s: blockMsg(k, blk), t: 2 }; G.padKey = ''; return false; } }
  const d = TUR[k]; if (G.gold < d.cost || G.turrets.some(t => t.pad === pad) || (G.ruins || []).some(r => r.pad === pad)) return; /* RPR1-bpad */
  G.gold -= d.cost; if (G.log) { G.log.spent += d.cost; G.log.builds.push([k, G.night + 1, G._fb ? 1 : 0]); }
  const t = { type: k, lv: 1, pad, x: PADS[pad][0], y: PADS[pad][1], r: 16, hp: d.hp, max: d.hp, cd: rnd(0, 0.4), hitT: 0, pulse: 0, fire: 0, rise: 0.45 };
  G.turrets.push(t); G.tBuilt = (G.tBuilt || 0) + 1;
  FX.smoke(t.x, t.y + 10, 10, '200,190,170', 20, 40); FX.ring(t.x, t.y + 10, 60, '255,240,200', 0.4, 5); FX.debris(t.x, t.y, 8, '#8a7a60', 200); sfx('build'); t.tdHam = 0.45; /* TD1-bd 망치 */
  G.padKey = '';
}
$('btnBattle').addEventListener('click', () => startNight());
/* 밤이 끝나거나 새 밤이 시작될 때 남은 공격·효과를 모두 지운다(사용자 11-27: 이전 밤 발사체가 멈춰 남았다가 다음 밤에 이어서 날아감) */
function clearCombat() { if (!G) return; G.eshots = []; G.shots = []; G.zones = []; G.queue = []; G.tele = []; G.beams = []; G.marks = []; G.vortexes = []; G.waves = []; G.bigs = []; if (G.pzs) G.pzs = []; G.spirits = []; if (G.gadgets) G.gadgets = []; for (const c of (G.comps || [])) { c.fire = 0; c.atkK = null; } if (G.player) { G.player.fire = 0; } hgdClear(); /* HGD8a */ }
function startNight() { clearCombat(); try { if (G && G.cfg && G.cfg.en && G.phase === 'day') G.nemDone = 0; } catch (e) {} /*MD1-nem0*/
  if (!G || G.phase !== 'day') return;
  $('btnBattle').classList.remove('on'); bPanel.classList.remove('on'); rpAllHide(); /* RPR1-hide */
  if (G.log) G.log.nights.push(logSnap('dusk'));
  G.phase = 'night'; G.time = 0; G.spawnAcc = 0; G.tdRush = null; G.tdAim = null; /* TD1-sn */ G.eliteIdx = 0; G.bossOut = false; if (G.night === 0) G.queue.push({ t: 1.8, fn: () => heroSay(0) });
  if (fxN('shield')) G.shield = G.player.max * 0.25;
  if (G.pendingLv > 0) setTimeout(() => { if (G && G.phase === 'night') openLevel(); }, 2300);
  const N = curN();
  const elNote = G.night === 0 && G.chEl && G.chEl.k > 0 ? ' · 약점 ' + D.EL[G.chEl.el].n + ' +' + Math.round(G.chEl.k * 100) + '%' : '';
  G.title = { s: (G.nm && !(G.cfg && G.cfg.act) ? '악몽 ' : '') + N.name, sub: (G.night === 0 && G.obj ? (G.bubble = { s: G.obj.d + (OBJ_BUILD[G.obj.type] && OBJ_BUILD[G.obj.type][0] ? ' · 추천: ' + OBJ_BUILD[G.obj.type][1] + ' (피해 +25%)' : ''), t: 5 }, '목표 · ' + G.obj.n + ((G.tierK || 1) > 1.05 ? ' · 판 등급 ×' + (G.tierK).toFixed(1) : '')) : G.C.name + (N.kind === 'boss' ? ' · 우두머리의 밤' : '')) + elNote, t: G.night === 0 ? 3 : 2.2 };
  sfx('warn', 0.6);
}

/* ---------- 성장 카드 ---------- */
const ICON = {};
const SKICO = {};
for (const s of SKILLS) { if (/^h_/.test(s.id)) continue; const im = new Image(); im.onload = () => { SKI[s.id] = im; }; im.src = KZSK(s.id); /* UI3-sk1 */ if (!(D.EVO && D.EVO[s.id])) continue; const ie = new Image(); ie.onload = () => { SKI['ev_' + s.id] = ie; }; ie.src = 'img/skills/ev_' + s.id + '.webp'; }   /* 없는 그림 45개 요청 줄임(점검 11-29) */
function skillIcon(id, s) {
  const key = id + s; if (ICON[key]) return ICON[key];
  const sk = SKILLS.find(o => o.id === id) || { c: '#ccc', kind: 'buff' };
  const c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'), m = s / 2;
  const gr = g.createRadialGradient(m * 0.7, m * 0.6, 2, m, m, m); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, sk.c); gr.addColorStop(1, '#1a1020');
  g.fillStyle = gr; g.beginPath(); g.arc(m, m, m - 2, 0, TAU); g.fill();
  g.lineWidth = s * 0.06; g.strokeStyle = sk.kind === 'atk' ? '#ffd46a' : '#bfe9d0'; g.stroke();
  g.save(); g.translate(m, m); g.scale(s / 100, s / 100); g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 7; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 6;
  const path = { 
    ghost: () => { g.beginPath(); g.moveTo(0, -30); g.bezierCurveTo(22, -10, 26, 16, 0, 26); g.bezierCurveTo(-26, 16, -22, -10, 0, -30); g.fill(); g.fillStyle = sk.c; g.beginPath(); g.arc(-7, 6, 4, 0, TAU); g.arc(7, 6, 4, 0, TAU); g.fill(); },
    meteor: () => { g.beginPath(); g.moveTo(-30, -30); g.lineTo(4, 0); g.stroke(); g.beginPath(); g.arc(10, 10, 15, 0, TAU); g.fill(); },
    thunder: () => { g.beginPath(); g.moveTo(8, -32); g.lineTo(-14, 4); g.lineTo(2, 4); g.lineTo(-8, 32); g.lineTo(16, -6); g.lineTo(0, -6); g.closePath(); g.fill(); },
    ice: () => { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, -30); g.lineTo(0, 30); g.stroke(); g.restore(); } },
    dance: () => { g.beginPath(); g.moveTo(0, 24); g.arc(0, 24, 46, -2.4, -0.74); g.closePath(); g.fill(); g.fillStyle = sk.c; g.beginPath(); g.arc(0, 24, 6, 0, TAU); g.fill(); },
    talisman: () => { g.fillRect(-14, -28, 28, 56); g.strokeStyle = '#c01a2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(-6, -18); g.lineTo(6, -6); g.lineTo(-6, 6); g.lineTo(6, 18); g.stroke(); },
    beam: () => { g.beginPath(); g.moveTo(-30, 26); g.lineTo(28, -26); g.lineWidth = 10; g.stroke(); g.beginPath(); g.arc(28, -26, 9, 0, TAU); g.fill(); },
    vortex: () => { g.lineWidth = 6; g.beginPath(); for (let a = 0; a < 12; a += 0.2) { const r = a * 2.6; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8); } g.stroke(); },
    rapid: () => { for (const y of [-12, 12]) { g.beginPath(); g.moveTo(-20, y - 12); g.lineTo(0, y); g.lineTo(-20, y + 12); g.stroke(); g.beginPath(); g.moveTo(0, y - 12); g.lineTo(20, y); g.lineTo(0, y + 12); g.stroke(); } },
    multi: () => { for (const a of [-0.4, 0, 0.4]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, 26); g.lineTo(0, -22); g.stroke(); g.beginPath(); g.moveTo(-8, -14); g.lineTo(0, -26); g.lineTo(8, -14); g.fill(); g.restore(); } },
    pierce: () => { g.beginPath(); g.moveTo(-30, 0); g.lineTo(26, 0); g.stroke(); g.beginPath(); g.moveTo(16, -10); g.lineTo(30, 0); g.lineTo(16, 10); g.fill(); g.lineWidth = 4; g.strokeRect(-8, -16, 12, 32); },
    power: () => { g.beginPath(); g.moveTo(0, -30); g.lineTo(9, -9); g.lineTo(30, -9); g.lineTo(13, 5); g.lineTo(19, 27); g.lineTo(0, 14); g.lineTo(-19, 27); g.lineTo(-13, 5); g.lineTo(-30, -9); g.lineTo(-9, -9); g.closePath(); g.fill(); },
    crit: () => { g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.beginPath(); g.moveTo(0, -32); g.lineTo(0, -14); g.moveTo(0, 32); g.lineTo(0, 14); g.moveTo(-32, 0); g.lineTo(-14, 0); g.moveTo(32, 0); g.lineTo(14, 0); g.stroke(); },
    swift: () => { g.beginPath(); g.moveTo(-26, 20); g.quadraticCurveTo(0, 10, 10, -20); g.lineTo(26, -20); g.stroke(); g.beginPath(); g.moveTo(-30, 0); g.lineTo(-10, 0); g.moveTo(-26, -14); g.lineTo(-6, -14); g.stroke(); },
    magnet: () => { g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 20, Math.PI, 0); g.lineTo(20, 22); g.moveTo(-20, 0); g.lineTo(-20, 22); g.stroke(); },
    heal: () => { g.fillRect(-8, -26, 16, 52); g.fillRect(-26, -8, 52, 16); },
    repair: () => { g.beginPath(); g.moveTo(-28, 4); g.lineTo(0, -24); g.lineTo(28, 4); g.closePath(); g.fill(); g.fillRect(-18, 4, 36, 22); },
    bond: () => { g.lineWidth = 8; g.beginPath(); g.arc(-11, 0, 15, 0, TAU); g.stroke(); g.beginPath(); g.arc(11, 0, 15, 0, TAU); g.stroke(); },
    bless: () => { g.fillRect(-10, -28, 20, 52); g.beginPath(); g.arc(-4, -12, 3, 0, TAU); g.arc(4, -12, 3, 0, TAU); g.fillStyle = '#333'; g.fill(); }
  }[id];
  if (path) path();
  g.restore();
  return (ICON[key] = c);
}
function evoReady() { if (!G.evo) G.evo = {}; return Object.keys(D.EVO).filter(id => !G.evo[id] && skLv(id) >= (fxN('awaken') ? 4 : 5) && skLv(D.EVO[id].pair) > 0); }
function levelChoices() {
  const ev = evoReady(); if (ev.length) { const id = ev[0], S0 = SKILLS.find(s => s.id === id); return [{ id: 'ev_' + id, evo: id, n: D.EVO[id].n, kind: 'evo', max: 1, c: S0.c, d: () => D.AWAKE[id] || '진화!' }, ...levelChoicesBase().slice(0, 2)]; }
  return levelChoicesBase();
}
/* 처용 계열(사용자 11-29): 출전 영웅 주 계열 = 처용 계열, 카드·평소 공격·궁극기에 반영 */
function kiunInit() { const E = {}, E2 = {}; for (const c of G.comps) { const C0 = COMP[c.id] || {}; if (C0.el) E[C0.el] = 1; if (C0.el2) E2[C0.el2] = 1; } G.kiunEls = Object.keys(E); G.kiunEls2 = Object.keys(E2).filter(e => !E[e]); if (!G.kiunEls.length) G.kiunEls = ['fire']; G.kiunN = {}; for (const e2 of G.kiunEls) G.kiunN[e2] = Math.max(1, SKILLS.filter(s => s.kind === 'atk' && !s.hero && s.el === e2 && (!s.act || actNowSk() >= s.act) && (!D.skUnlocked || D.skUnlocked(s.id, G.ch, G.nm))).length); }
function kiunMain() { const E = G.kiunEls || ['fire']; let best = E[0], bn = -1; for (const e of E) { let n = 0; for (const k in G.sk) { const S0 = SKILLS.find(o => o.id === k); if (S0 && S0.kind === 'atk' && S0.el === e) n += G.sk[k]; } if (n > bn) { bn = n; best = e; } } return best; }
function kiunLv(el) { try { const M = window.JZMeta && JZMeta.save ? JZMeta.save() : null; return Math.min(5, Math.max(1, (M && M.kiunLv && M.kiunLv[el]) | 0 || 1)); } catch (e) { return 1; } }
function kiunW(s) { if (s.kind !== 'atk' || !s.el) return 1; if ((G.kiunEls || []).indexOf(s.el) >= 0) { const N = G.kiunN || {}, ks = Object.keys(N), avg = ks.reduce((a, k) => a + N[k], 0) / (ks.length || 1); return 3 * Math.max(0.5, Math.min(2.5, avg / (N[s.el] || avg))); } if ((G.kiunEls2 || []).indexOf(s.el) >= 0) return 1.5; return 1; }
function kiunShots(KU, KL, n, e, ox, oy, m) {
  const p = G.player, ss = G.shots.slice(-n), dk = 1 + 0.06 * (KL - 1);
  for (const s of ss) { s.dmg *= dk; if (KU === 'fire') s.burn = 1; else if (KU === 'ice' || KU === 'nature') s.slow = Math.max(s.slow || 0, KU === 'ice' ? 1.2 : 0.8); else if (KU === 'wind') s.kbx = Math.max(s.kbx || 0, 26); }
  if (KU === 'metal' && ss.length) { const s0 = ss[0], a = Math.atan2(s0.vy, s0.vx) + 0.12, sp = Math.hypot(s0.vx, s0.vy); shot(Object.assign({}, s0, { hit: [], vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: s0.dmg * 0.6 })); }
  if (KU === 'thunder' && G.shotN % 4 === 0) { const es = G.enemies.filter(o => !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 220).slice(0, 3); for (const o of es) { FX.skyBolt(o.x, o.y, '150,200,255', 0.9); hurtEnemy(o, p.dmg * m * 0.8 * dk, 'player', { el: 'thunder' }); } sfx('zap', 0.4); }
  if (KU === 'dark' && G.shotN % 3 === 0) shot({ kind: 'talisman', x: ox, y: oy, vx: 0, vy: -260, sp: 420, dmg: p.dmg * m * 0.9 * dk, R: 40, pierce: 0, life: 2, src: 'player', target: e, home: 6, r: 10, rot: 0, el: 'dark' });
  if (KU === 'nature' && Math.random() < 0.08 && !e.boss) e.stunT = Math.max(e.stunT || 0, 0.6);
}
function kiunUlt(KU, KL, m) {
  const p = G.player, Rk = KL >= 3 ? 1.25 : 1, one = () => { const T = bigTarget(220);
    if (KU === 'fire') { bigFx({ src: 'skill',  k: 'field', x: p.x, y: p.y, R: 340 * Rk, col: '255,120,50', life: 0.8, dmg: 240 * m }); for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 340 * Rk) { e.burnT = 3; e.burnD = 10 * m; } }
    else if (KU === 'ice') bigFx({ src: 'skill',  k: 'field', x: p.x, y: p.y, R: 360 * Rk, col: '170,235,255', life: 0.8, dmg: 180 * m, stun: 2.2 });
    else if (KU === 'thunder') { for (let i = 0; i < 3; i++) G.queue.push({ t: i * 0.15, el: 'thunder', fn: () => { const T2 = bigTarget(190); bigFx({ src: 'skill',  k: 'pillar', x: T2.x + rnd(-60, 60), y: T2.y + rnd(-40, 40), R: 190 * Rk, col: '150,200,255', life: 0.7, dmg: 220 * m, stun: 0.8 }); } }); }
    else if (KU === 'qi') { bigFx({ src: 'skill',  k: 'pillar', x: T.x, y: T.y, R: 260 * Rk, col: '255,235,140', life: 0.8, dmg: 320 * m }); G.shrine.hp = Math.min(G.shrine.max, G.shrine.hp + G.shrine.max * 0.08); }
    else if (KU === 'metal') { const a0 = Math.atan2(T.y - p.y, T.x - p.x); for (const da of [-0.6, 0, 0.6]) bigFx({ src: 'skill',  k: 'crescent', x: p.x, y: p.y - 30, dir: a0 + da, sp: 900, R: 120 * Rk, col: '230,230,240', life: 0.7, dmg: 260 * m }); }
    else if (KU === 'wind') { G.vortexes.push({ x: T.x, y: T.y, vx: 0, vy: 0, t: 2.4, life: 2.4, r: 200 * Rk, dps: 90 * m, tick: 0, el: 'wind' }); G.queue.push({ t: 1.2, el: 'wind', fn: () => bigFx({ src: 'skill',  k: 'field', x: T.x, y: T.y, R: 230 * Rk, col: '170,255,210', life: 0.7, dmg: 220 * m, kb: 40 }) }); }
    else if (KU === 'dark') { const vs = G.enemies.filter(e => !e.dead && onScreen(e)); for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i - 5.5) * 0.25; shot({ kind: 'talisman', x: p.x, y: p.y - 50, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, sp: 480, dmg: 70 * m, R: 60 * Rk, pierce: 0, life: 2.4, src: 'player', target: vs.length ? vs[i % vs.length] : null, home: 6, r: 14, rot: 0, el: 'dark' }); } }
    else if (KU === 'nature') { bigFx({ src: 'skill',  k: 'field', x: p.x, y: p.y, R: 340 * Rk, col: '140,220,110', life: 0.8, dmg: 170 * m, stun: 1.0 }); p.hp = Math.min(p.max, p.hp + p.max * 0.25); G.shrine.hp = Math.min(G.shrine.max, G.shrine.hp + G.shrine.max * 0.1); }
  };
  one(); if (KL >= 5) G.queue.push({ t: 0.7, el: KU, fn: one });
}
function skSetOk(s) { if (s.kind !== 'atk' || s.hero || !G.skSet) return true; return G.skSet.indexOf(s.id) >= 0 || skLv(s.id) > 0; }   /* 출전 전 기술 묶음 */
function loadSkSet() { G.skSet = null; let L = null; try { L = JSON.parse(localStorage.getItem('kz_skset') || 'null'); } catch (e) {} if (!Array.isArray(L) || !L.length) return; const av = SKILLS.filter(s => s.kind === 'atk' && !s.hero && L.indexOf(s.id) >= 0 && (!s.act || actNowSk() >= s.act) && (!D.skUnlocked || D.skUnlocked(s.id, G.ch, G.nm))); if (av.length >= 3) G.skSet = av.map(s => s.id); }
function actNowSk() { return G && G.cfg && G.cfg.act >= 3 ? G.cfg.act : G && G.nm ? 2 : 1; }   /* 막마다 새 기술(사용자 11-28: 기술이 매번 같아 지루함) */
function levelChoicesBase() {
  const ownAtk = SKILLS.filter(s => s.kind === 'atk' && skLv(s.id) > 0).length;
  const pool = SKILLS.filter(s => skLv(s.id) < s.max && (!s.need || s.need(G)) && (!s.act || actNowSk() >= s.act) && skSetOk(s) && (!s.kiun || (G.kiunEls || []).indexOf(s.kiun) >= 0) && (s.hero ? G.comps.some(c => c.active && c.id === s.hero) : (!D.skUnlocked || D.skUnlocked(s.id, G.ch, G.nm))) && !(s.kind === 'atk' && !skLv(s.id) && ownAtk >= 6));
  const w = pool.map(s => kiunW(s) * (s.kind === 'atk' ? (skLv(s.id) ? 3 : 2.2) : s.hero ? 1.6 : 1) * (s.id === 'repair' && G.shrine.hp < G.shrine.max * 0.5 ? 3 : 1));
  const out = [];
  while (out.length < 3 && pool.length) { let tot = w.reduce((a, b) => a + b, 0), r = Math.random() * tot, i = 0; while (r > w[i]) { r -= w[i]; i++; } out.push(pool.splice(i, 1)[0]); w.splice(i, 1); }
  return out;
}
function evoHint(s) {
  if (s.evo) return '';
  if (s.kind === 'atk' && D.EVO[s.id]) { const P = SKILLS.find(o => o.id === D.EVO[s.id].pair); const own = skLv(P.id) > 0, lv = skLv(s.id) + 1; return '<div class="link" style="color:' + (own && lv >= 5 ? '#ffd34a' : '#e8d6a8') + '">' + (own && lv >= 5 ? '★ 짝 완성! 다음에 진화 → ' + D.EVO[s.id].n : '진화: ' + P.n + ((((P.n.charCodeAt(P.n.length - 1) - 0xAC00) % 28) > 0) ? '과' : '와') + ' 함께 키우면 → ' + D.EVO[s.id].n + (own ? ' (' + P.n + ' 보유 중)' : '')) + '</div>'; }
  const atk = Object.keys(D.EVO).find(k => D.EVO[k].pair === s.id && skLv(k) > 0);
  if (atk) { const A0 = SKILLS.find(o => o.id === atk), ready = skLv(atk) >= (fxN('awaken') ? 4 : 5) && !skLv(s.id); return '<div class="link" style="color:' + (ready ? '#ffd34a' : '#e8d6a8') + '">' + (ready ? '★ 짝 완성! 고르면 ' + A0.n + ' 진화 → ' + D.EVO[atk].n : '진화: ' + A0.n + ' 5단계와 함께 → ' + D.EVO[atk].n + ' (지금 ' + skLv(atk) + '/5)') + '</div>'; }
  return '';
}
function rrFree() { let o = {}; try { o = JSON.parse(localStorage.getItem('kz_rr') || '{}'); } catch (e) {} return o.d === new Date().toDateString() ? Math.max(0, 3 - (o.n | 0)) : 3; }
function rrUse() { const d = new Date().toDateString(); let o = {}; try { o = JSON.parse(localStorage.getItem('kz_rr') || '{}'); } catch (e) {} if (o.d !== d) o = { d, n: 0 }; o.n++; try { localStorage.setItem('kz_rr', JSON.stringify(o)); } catch (e) {} }
function openLevel() {
  if (!document.getElementById('rarCss')) { const st = document.createElement('style'); st.id = 'rarCss'; st.textContent = '.card{position:relative}.card.rar-rare{box-shadow:0 0 0 3px #5aa8ff,0 0 18px rgba(90,168,255,.65)!important}.card.rar-legend{box-shadow:0 0 0 3px #ffcf4a,0 0 26px rgba(255,200,70,.85)!important;background:linear-gradient(160deg,#5a3a10,#2a1a08)!important;animation:rarPulse 1.2s ease-in-out infinite}@keyframes rarPulse{50%{box-shadow:0 0 0 3px #fff2b0,0 0 38px rgba(255,220,120,1)}}.rartag{position:absolute;top:-8px;left:10px;padding:2px 9px;border-radius:10px;font:900 12px sans-serif;color:#1a1208;background:#5aa8ff}.rar-legend .rartag{background:#ffcf4a}'; document.head.appendChild(st); }
  G.phase = 'level'; joy.on = false; sfx('level');
  $('lvTitle').textContent = '신력이 차올랐다!';
  $('lvSub').textContent = '하나를 고르십시오' + (G.trT ? ' · ' + (window.IS_EN ? G.trT.en : G.trT.n) : '');
  { const ft = $('lvFoot'); if (ft) { const fr = rrFree(), M = window.JZMeta && JZMeta.save ? JZMeta.save() : null, tor = M ? (M.torch | 0) : 0; let lab = '', ok = true; if (G.rerolls > 0) lab = '새로고침 · 남은 ' + G.rerolls; else if (fr > 0) lab = '새로고침 · 오늘 무료 ' + fr + '/3'; else if (tor > 0) lab = '새로고침 · 횃불 1 (' + tor + ')'; else { lab = '새로고침 · 횃불 없음'; ok = false; } ft.innerHTML = '<button id="btnReroll" class="reroll rr2' + (ok ? '' : ' off') + '">⟳ ' + lab + '</button>'; } }
  cards.innerHTML = '';
  /* 위쪽 슬롯 막대: 공격 5칸 / 보조 4칸 */
  { const sbEl = $('slotBar'); if (sbEl) { const ids = Object.keys(G.sk || {}), A = ids.filter(k => (SKILLS.find(s => s.id === k) || {}).kind === 'atk'), Bf = ids.filter(k => (SKILLS.find(s => s.id === k) || {}).kind !== 'atk'); const slot = (k) => k ? '<div class="s"><img src="' + (/^h_/.test(k) ? 'img/ui/hero_' + k.slice(2) + '.webp?v=4' /* QA1-hico 영웅 기술은 영웅 얼굴(없는 그림 404 줄임) */ : KZSK((G.evo && G.evo[k] ? 'ev_' : '') + k) /* UI3-sk2 */) + '" onerror="this.style.display=\'none\'"><b>' + G.sk[k] + '</b></div>' : '<div class="s"></div>'; let h = '<div class="grp a"><div class="ico h">⚔</div>'; for (let i = 0; i < Math.max(5, A.length); i++) h += slot(A[i]); h += '</div><div class="grp b">'; for (let i = 0; i < Math.max(4, Bf.length); i++) h += slot(Bf[i]); h += '<div class="ico h">🛡</div></div>'; sbEl.innerHTML = h; } }
  const lcAll = ft1Cards(cardRarity(levelChoices())); /* FT1-card */ if (G.log && G.log.offers.length < 60) G.log.offers.push(lcAll.map(s => s.id));
  for (const s of lcAll) {
    const lv = s.evo ? 0 : skLv(s.id), b = document.createElement('button');
    b.className = 'card ' + (s.kind === 'evo' || s.kind === 'legend' ? 'atk awk evo' : s.kind === 'atk' ? 'atk' : 'buff') + (lv || s.evo || s.kind === 'legend' ? '' : ' new');
    let stars = '';
    if (s.kind === 'legend') stars = ''; else if (s.max < 99) for (let i = 0; i < s.max; i++) stars += '<span class="' + (i < lv ? 'on' : (i === lv ? 'nx' : '')) + '">★</span>';
    else if (!s.evo) stars = '<span class="now">즉시</span>';
    const willAw = !!s.evo;
    const link = s.el ? G.comps.find(c => c.active && heroEls(c.id).indexOf(s.el) >= 0) : null;
    const elTag = s.el ? '<span class="el" style="background:' + D.EL[s.el].c + '">' + (D.EL[s.el].i || '') + D.EL[s.el].n + (G.chEl && G.chEl.el === s.el ? ' · 유리' : '') + '</span>' : '';
    b.innerHTML = '<div class="ic"></div><div class="tx"><div class="n">' + elTag + s.n + (lv || s.evo || s.kind === 'legend' ? '' : ' <em>새 기술</em>') + (willAw ? ' <em class="aw">진화</em>' : '') + '</div><div class="st">' + (s.evo ? '' : stars) + '</div><div class="d">' + (s.evo ? String(D.AWAKE[s.evo] || '').replace('각성:', '진화:') : s.d(lv + 1)) + '</div>' + ((link || s.hero) ? (() => { const hid = link ? link.id : s.hero, H = COMP[hid] || {}; return '<div class="hlink"><div class="chain"></div><img class="hf" src="img/ui/hero_' + hid + '.webp?v=' + (hid === 'haetae' ? 3 : hid === 'jeonwoochi' ? 5 : 4) + '" onerror="this.style.visibility=\'hidden\'"><div class="hn">' + (link ? '상성 ↑ ' : '전용 · ') + (H.n || '') + '</div><div class="hd">◆ ' + (link ? '같은 계열 · 이 기술 위력 +' + (synN(s.el) >= 2 ? 35 : 20) + '%, ' + (H.n || '') + ' 공격 +8%' : (H.n || '') + '와 함께일 때만 나오는 기술') + '</div></div>'; })() : '') + evoHint(s) + '</div>';
    { const ic = b.querySelector('.ic'), src = s.icon ? s.icon : s.evo ? 'img/skills/ev_' + s.evo + '.webp' : s.hero ? 'img/ui/hero_' + s.hero + '.webp?v=' + (s.hero === 'haetae' ? 3 : s.hero === 'jeonwoochi' ? 5 : 4) : KZSK(s.id) /* UI3-sk3 */; const im = document.createElement('img'); im.src = src; im.style.cssText = 'width:96px;height:' + (s.evo ? 140 : 96) + 'px;object-fit:cover;border-radius:16px;box-shadow:0 4px 10px rgba(0,0,0,.5)'; im.onerror = () => { im.remove(); ic.appendChild(skillIcon(s.id, 96)); }; ic.appendChild(im); if (s.evo) { ic.style.flexBasis = '96px'; ic.style.height = '140px'; ic.style.borderRadius = '16px'; } }
    { const tx = b.querySelector('.tx'), nn = tx && tx.querySelector('.n'), ic2 = b.querySelector('.ic'); if (nn && ic2) nn.after(ic2); }
    if (willAw) b.classList.add('awk');
    if (s.rar) { b.classList.add('rar-' + s.rar); const tg = document.createElement('div'); tg.className = 'rartag'; tg.textContent = s.rar === 'legend' ? '전설 · 한 판 한 번' : '희귀 · 한 번에 +2단계'; b.appendChild(tg); }
    b.addEventListener('click', () => pickSkill(s.id, s.rar));
    cards.appendChild(b);
  }
  const rr = $('btnReroll'); if (rr) rr.addEventListener('click', ev => { ev.stopPropagation(); if (G.rerolls > 0) G.rerolls--; else if (rrFree() > 0) rrUse(); else { const M = window.JZMeta && JZMeta.save ? JZMeta.save() : null; if (!M || !(M.torch > 0)) return; M.torch--; try { localStorage.setItem('jz_save', JSON.stringify(M)); } catch (e) {} } openLevel(); });
  ui4Cards(); /* UI4-card */
  ovLevel.classList.add('on');
  if (!G.__ocCard && (G.ch === 1 && !G.nm && !(G.cfg && (G.cfg.act || (G.cfg.mode && G.cfg.mode !== 'adventure'))) && window.JZMeta && JZMeta.save && (JZMeta.save().plays | 0) <= 1)) { /* OC2-card 첫 레벨업: 가운데 카드를 가리키는 손가락(글 없음) */ G.__ocCard = 1; try { const h = document.createElement('div'); h.id = 'ocCard'; h.style.cssText = 'position:fixed;left:50%;top:52%;z-index:99990;pointer-events:none;font-size:56px;filter:drop-shadow(0 3px 3px #000);transform:translate(-50%,0)'; h.innerHTML = '<div style="animation:occd 1s ease-in-out infinite">👆</div>'; if (!document.getElementById('occdCss')) { const st = document.createElement('style'); st.id = 'occdCss'; st.textContent = '@keyframes occd{0%,100%{transform:translateY(0)}50%{transform:translateY(-22px)}}'; document.head.appendChild(st); } document.body.appendChild(h); const t0 = Date.now(), kill = () => { if (Date.now() - t0 < 300) return; h.remove(); removeEventListener('pointerdown', kill, true); }; addEventListener('pointerdown', kill, true); setTimeout(() => h.remove(), 15000); } catch (e) {} }
}
/* 카드 등급(사용자 11-28: 기술이 매번 같아 지루함) — 희귀: 한 번에 2단계, 전설: 한 판 한 번 큰 변화 */
/* 장 특성: data.js D.TRAITS / D.traitOf (장 선택 창과 같은 규칙) */
function setTrait() {
  const c = G.cfg || {}, a = c.act >= 3 ? c.act : c.nightmare ? 2 : 1;
  G.trait = null; G.trT = null; if (c.mode && c.mode !== 'adventure') return;
  const k = D.traitOf ? D.traitOf(a, G.ch) : null; if (!k || !D.TRAITS[k]) return; const T = D.TRAITS[k]; G.trait = k; G.trT = T;
  if (T.noReroll) G.rerolls = 0;
  if (T.pSp) G.player.sp *= T.pSp;
  setTimeout(() => { if (G && G.trait === k) G.banner = { s: (window.IS_EN ? 'Chapter trait · ' + T.en : '장 특성 · ' + T.n), sub: (window.IS_EN ? T.de : T.d), t: 3.2, kind: 'elite' }; }, (G.cfg && G.cfg.storyLine ? 3600 : 1200));
}
const LG_CARDS = [
  { id: 'lg_allup', n: '천지개벽', icon: 'img/skills/power.webp', d: () => '가진 공격 기술이 모두 한 단계 오른다' },
  { id: 'lg_tower', n: '만리장성', icon: 'img/skills/bless.webp', d: () => '세운 시설이 모두 한 단계 오른다' },
  { id: 'lg_ult', n: '영웅 각성', icon: 'img/skills/bond.webp', d: () => '이번 판 영웅 큰 기술 대기 시간이 절반이 된다' },
  { id: 'lg_gold', n: '풍년 잔치', icon: 'img/skills/magnet.webp', d: () => '엽전 +600, 사당 내구도를 모두 되살린다' }
];
function cardRarity(list) {
  const out = list.map(s => { if (s.evo || s.kind === 'evo' || s.max >= 99) return s; const lv = skLv(s.id); if (lv + 2 <= s.max && Math.random() < (0.14 + 0.01 * Math.min(10, G.night | 0)) * (G.trT && G.trT.rare || 1)) return Object.assign({}, s, { rar: 'rare' }); return s; });
  const atkOwn = Object.keys(G.sk || {}).some(k => (SKILLS.find(o => o.id === k) || {}).kind === 'atk');
  if (!G.lgUsed && atkOwn && (G.lgForce || Math.random() < 0.05 * (G.trT && G.trT.legend || 1))) { G.lgForce = 0; const pool = LG_CARDS.filter(c => c.id !== 'lg_tower' || G.turrets.length > 0); const L = pool[(Math.random() * pool.length) | 0]; out[out.length - 1] = Object.assign({ kind: 'legend', max: 1, c: '#ffcf4a', rar: 'legend' }, L); }
  return out;
}
function pickLegend(id) {
  const p = G.player; G.lgUsed = 1;
  if (id === 'lg_allup') for (const k in G.sk) { const S = SKILLS.find(o => o.id === k); if (S && S.kind === 'atk' && G.sk[k] < S.max) G.sk[k]++; }
  if (id === 'lg_tower') for (const t of G.turrets) upTurret(t, true);
  if (id === 'lg_ult') { G.cultMax *= 0.5; G.cult = Math.min(G.cult, G.cultMax); for (const hc of G.comps) hc.cult = Math.min(hc.cult || 0, G.cultMax); }
  if (id === 'lg_gold') { G.gold += 600; G.shrine.hp = G.shrine.max; }
  const L = LG_CARDS.find(c => c.id === id) || {}; G.title = { s: L.n + '!', sub: L.d ? L.d() : '', t: 2.4, big: 1 }; G.flash = { c: '255,215,110', t: 0.6 }; FX.ring(p.x, p.y, 240, '255,220,120', 0.7, 14); sfx('ult'); vib([60, 40, 140]);
  ovLevel.classList.remove('on'); G.phase = 'night'; if (G.pendingLv > 0) { G.pendingLv--; setTimeout(() => { if (G && G.phase === 'night') openLevel(); }, 250); }
}
function pickSkill(id, rar) {
  if (id.indexOf('lg_') === 0) { sfx('card'); return pickLegend(id); }
  sfx('card');
  const p = G.player; if (G.log) G.log.skills.push([id, G.night + 1]);
  if (id.indexOf('ev_') === 0) { const sid = id.slice(3); if (!G.evo) G.evo = {}; G.evo[sid] = true; G.banner = { s: D.EVO[sid].n + ' 진화!', t: 2.2, kind: 'win' }; G.freezeT = 0.35; G.flash = { c: '255,215,110', t: 0.6 }; G.title = { s: D.EVO[sid].n + '!', sub: String(D.AWAKE[sid] || '').replace('진화: ', ''), t: 2.4, big: 1 }; vib([60, 40, 140]); FX.shake = 0.4; FX.explode(p.x, p.y - 40, 120, 'purple'); FX.ring(p.x, p.y, 220, '255,220,120', 0.7, 14); sfx('ult'); ovLevel.classList.remove('on'); G.phase = 'night'; G.pendingLv--; if (G.pendingLv > 0) setTimeout(() => { if (G && G.phase === 'night') openLevel(); }, 250); return; }
  G.sk[id] = skLv(id) + 1;
  { const S0 = SKILLS.find(s => s.id === id); if (rar === 'rare' && S0 && G.sk[id] < S0.max) { G.sk[id]++; G.banner = { s: '희귀 카드! ' + S0.n + ' +2단계', t: 1.6, kind: 'elite' }; } }
  if (id === 'rapid') p.rate *= 0.8;
  if (id === 'swift') p.sp *= 1.15;
  if (id === 'heal') { p.max += 20; p.hp = Math.min(p.max, p.hp + 40); }
  if (id === 'repair') G.shrine.hp = Math.min(G.shrine.max, G.shrine.hp + 100);
  if (id === 'bond') { G.cult = Math.max(0, G.cult - 8); for (const hc of G.comps) hc.cult = Math.max(0, (hc.cult || 0) - 8); }
  if (id === 'h_honggildong' || id === 'h_gumiho') G.cultMax *= 0.9;
  if (!(id in G.skT)) G.skT[id] = 0.5;
  const S = SKILLS.find(s => s.id === id);
  /* 예전 연결 보너스는 계열 상성(heroSyn)으로 바뀜 */
  if (S.kind === 'atk' && G.sk[id] === (fxN('awaken') ? 4 : 5) && D.EVO[id] && !(G.evoH = G.evoH || {})[id]) { G.evoH[id] = 1; const pn = SKILLS.find(s => s.id === D.EVO[id].pair).n; G.banner = { s: window.IS_EN ? S.n + ' MAX · evolves with ' + pn : S.n + ' MAX · ' + pn + ' 있으면 진화', t: 1.1, kind: 'elite' }; } /* BN2 */
  ovLevel.classList.remove('on');
  G.phase = 'night'; G.pendingLv--;
  FX.ring(p.x, p.y, 110, '140,255,220', 0.5, 8); FX.spark(p.x, p.y - 40, '180,255,230', 24, 320);
  if (G.pendingLv > 0) setTimeout(() => { if (G && G.phase === 'night') openLevel(); }, 250);
}
function gainXp(v) { if (G && G.ft1 && G.night === 0 && G.player && G.player.lv <= 2) v *= 2.5; /* FT1-xp 첫 판 첫 밤 레벨 1~2 경험치 x2.5: 첫 레벨업을 밤 시작 뒤 약 10초 안에 */
  const p = G.player; p.xp += v;
  const lv0 = p.lv;
  while (p.xp >= xpNeed(p.lv)) { p.xp -= xpNeed(p.lv); p.lv++; G.pendingLv++; }
  if (p.lv > lv0) { G.slowmo = Math.max(G.slowmo || 0, 0.2); FX.ring(p.x, p.y, 120, '160,255,220', 0.45, 8); }
  if (G.pendingLv > 0 && G.phase === 'night') openLevel();
}

/* ---------- 큰 기술 ---------- */
function cutinOff() { try { return localStorage.getItem('kz_cutin_off') === '1'; } catch (e) { return false; } }   /* 설정: 컷인 끄기 */
function useUlt() {
  if (!G || !isNight() || G.ult > 0 || G.cutin) return;
  G.ult = G.ultMax; sfx('ult', 1, 'player'); vibK('ult'); /* FEEL1-ult1 */
  G.cutin = { t: 0.7, life: 0.7, who: 'player', name: (D.KIUN && D.KIUN[kiunMain()] ? (window.IS_EN ? D.KIUN[kiunMain()].ulte : D.KIUN[kiunMain()].ult) : '처용 진노'), col: '255,90,60', fn: () => { G.__ultT = G.t; G.__ultWho = 'player'; G.punch = 1; /* FEEL1-pun1 */ /* BN2 */ G.player.castT = 0.55; G.player.atkA = 0.32; /* MOT1j 궁극기 몸짓 */
    const m = atkMul() * starMul('ult'); try { const KU = kiunMain(); kiunUlt(KU, kiunLv(KU), m); } catch (er) {}
    const vis = G.enemies.filter(e => onScreen(e)).sort((a, b) => b.hp - a.hp).slice(0, 28);
    vis.forEach((e, i) => G.queue.push({ t: i * 0.035, fn: () => { if (e.dead) return; FX.skyBolt(e.x, e.y, '255,200,120', 1.4); hurtEnemy(e, 90 * m, 'player'); } }));
    for (let i = 0; i < 6; i++) G.queue.push({ t: 0.1 + i * 0.12, fn: () => { const x = G.player.x + rnd(-240, 240), y = G.player.y - rnd(120, 480); FX.explode(x, y, 90); sfx('boom'); for (const e of G.enemies) if (Math.hypot(e.x - x, e.y - y) < 100) hurtEnemy(e, 50 * m, 'player'); } });
    G.flash = { c: '255,220,180', t: 0.35 };
  } };
}
/* 영웅 궁극기 '큰 한 동작'(사용자 11-27 계획 4: 큰 초승달 베기·또렷한 투사체·큰 장판 하나) */
function bigTarget(R) { const vs = G.enemies.filter(e => !e.dead && e.hp > 0 && onScreen(e)); if (!vs.length) return { x: G.player.x, y: G.player.y - 300 }; let best = vs[0], bn = -1; for (const a of vs) { let n = 0; for (const b of vs) if (Math.abs(a.x - b.x) < R && Math.abs(a.y - b.y) < R) n++; if (n > bn) { bn = n; best = a; } } return { x: best.x, y: best.y }; }
function bigFx(o) { o.t = 0; o.hit = []; o.life = o.life || o.T || 0.6; (G.bigs || (G.bigs = [])).push(o); if (o.k === 'field' || o.k === 'pillar') FX.shake = Math.max(FX.shake || 0, 0.45); }
function bigHit(b, x, y, R) { for (const e of G.enemies.slice()) { if (e.dead || b.hit.indexOf(e) >= 0) continue; if (Math.hypot(e.x - x, (e.y - y) * 1.3) < R + (e.r || 0)) { b.hit.push(e); if (b.dmg > 0) { hurtEnemy(e, b.dmg * (b.bonus ? b.bonus(e) : 1), b.src || 'hero', /* HB2 */ b.kb ? { kb: b.kb, kx: x, ky: y } : undefined); if (b.stun && !e.boss) e.stunT = Math.max(e.stunT || 0, b.stun); if (b.soul && e.dead && !e.boss) summonAlly(e.type, e.x, e.y, 'soul', 8, b.soul); } } } }
function updBig(a0, a1, a2, a3) { return KZPF.on ? __kzT('updBig', updBig__k, this, [a0, a1, a2, a3]) : updBig__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function updBig__k(dt) { if (!G.bigs || !G.bigs.length) return; for (const b of G.bigs) { b.t += dt;
  if (b.k === 'crescent') { b.x += Math.cos(b.dir) * b.sp * dt; b.y += Math.sin(b.dir) * b.sp * dt; bigHit(b, b.x, b.y, b.R); }
  else if (b.k === 'proj') { if (!b.boom && b.t >= b.T) { b.boom = 1; hitStop(FX.low ? 40 : 60); /* FEEL1-hs4 궁극기 큰 한 방 */ bigHit(b, b.tx, b.ty, b.R); FX.explode(b.tx, b.ty - 10, b.R * 0.55); FX.shake = Math.max(FX.shake || 0, 0.6); sfx('boom'); if (b.end) b.end(b); b.life = b.T + 0.4; } }
  else if (b.k === 'field') { if (!b.boom && b.t >= 0.12) { b.boom = 1; bigHit(b, b.x, b.y, b.R); } }
  else if (b.k === 'pillar') { if (!b.boom && b.t >= 0.15) { b.boom = 1; bigHit(b, b.x, b.y, b.R); FX.explode(b.x, b.y - 10, b.R * 0.45); } } }
  G.bigs = G.bigs.filter(b => b.t < b.life); }
function drawBig(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawBig', drawBig__k, this, [a0, a1, a2, a3]) : drawBig__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawBig__k() { if (!G.bigs || !G.bigs.length) return; ctx.save();
  for (const b of G.bigs) { const k = b.t / b.life, fa = Math.max(0, Math.min(1, k > 0.7 ? (1 - k) / 0.3 : 1));
    if (b.k === 'crescent') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fa; FX.glow(ctx, b.x, b.y, b.R * 1.3, b.col, 0.55); ctx.restore(); for (let j = 3; j >= 0; j--) { ctx.save(); ctx.globalAlpha = fa * (j ? 0.22 / j : 1); ctx.translate(b.x - Math.cos(b.dir) * j * 34, b.y - Math.sin(b.dir) * j * 34); ctx.rotate(b.dir); ctx.scale(1, 0.85);
        ctx.beginPath(); ctx.arc(-b.R * 0.55, 0, b.R, -1.15, 1.15); ctx.arc(-b.R * 0.95, 0, b.R * 1.05, 0.95, -0.95, true); ctx.closePath(); ctx.fillStyle = 'rgba(' + b.col + ',.92)'; ctx.fill(); if (!j) { ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(40,10,20,.55)'; ctx.stroke(); }
        if (!j) { ctx.beginPath(); ctx.arc(-b.R * 0.5, 0, b.R * 0.9, -0.95, 0.95); ctx.arc(-b.R * 0.62, 0, b.R * 0.92, 0.7, -0.7, true); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,240,.8)'; ctx.fill(); } ctx.restore(); } }
    else if (b.k === 'proj') { if (!b.boom) { const q = Math.min(1, b.t / b.T), e2 = q * q; for (let j = 4; j >= 0; j--) { const qq = Math.max(0, e2 - j * 0.06), px = b.x + (b.tx - b.x) * qq, py = b.y + (b.ty - b.y) * qq, rr = b.r * (1 - j * 0.15); ctx.globalAlpha = j ? 0.25 : 1; glowL(px, py, rr * 2.2, b.col, 0.9); if (!j) { circle(px, py, rr * 0.75); ctx.fillStyle = 'rgba(' + b.col + ',.95)'; ctx.fill(); circle(px, py, rr * 0.4); ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fill(); } } }
      else { const q = Math.min(1, (b.t - b.T) / 0.4); ctx.globalAlpha = 1 - q; ctx.save(); ctx.translate(b.tx, b.ty); ctx.scale(1, 0.5); ctx.lineWidth = 14 * (1 - q) + 2; ctx.strokeStyle = 'rgba(' + b.col + ',1)'; circle(0, 0, b.R * (0.6 + 0.4 * q)); ctx.stroke(); ctx.restore(); } }
    else if (b.k === 'field') { const rr = b.R * Math.min(1, b.t / 0.18); ctx.globalAlpha = fa; ctx.save(); ctx.translate(b.x, b.y); ctx.scale(1, 0.5); circle(0, 0, rr); ctx.fillStyle = 'rgba(' + b.col + ',.16)'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(' + b.col + ',.95)'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.9)'; circle(0, 0, rr * 0.97); ctx.stroke(); ctx.restore(); }
    else if (b.k === 'pillar') { const w = b.R * 0.5 * (1 - k * 0.6); ctx.globalAlpha = fa; const gr = ctx.createLinearGradient(b.x - w, 0, b.x + w, 0); gr.addColorStop(0, 'rgba(' + b.col + ',0)'); gr.addColorStop(0.3, 'rgba(' + b.col + ',.85)'); gr.addColorStop(0.5, 'rgba(255,255,255,.95)'); gr.addColorStop(0.7, 'rgba(' + b.col + ',.85)'); gr.addColorStop(1, 'rgba(' + b.col + ',0)'); ctx.fillStyle = gr; ctx.fillRect(b.x - w, b.y - 1000, w * 2, 1000);
      ctx.save(); ctx.translate(b.x, b.y); ctx.scale(1, 0.5); circle(0, 0, b.R); ctx.fillStyle = 'rgba(' + b.col + ',.22)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(' + b.col + ',.9)'; ctx.stroke(); ctx.restore(); } }
  ctx.restore(); ctx.globalAlpha = 1; }
/* BN2 화면 가운데 띠 정리(사용자 12-05): 중요한 것만 위쪽 얇은 띠, 정보는 위쪽 작은 알림, 궁극기 이름은 영웅 칸 옆 */
function bnCls(v) { const s = String(v.s || ''); if (v.kind === 'boss' || v.urgent || /대물결|위험|우두머리|숙적|결전|최후|NEMESIS|[Bb]oss|BOSS|[Ww]ave|WAVE|거울|조각|땅의|[Mm]irror|[Ss]hard|[Ff]ragment/.test(s)) return 'top'; if (G.__ultT != null && G.t - G.__ultT < 1.2 && !/정예|등장|출현|[Ee]lite/.test(s)) return 'ult'; return 'info'; }
function bnToast(v) { const q = G.toastQ || (G.toastQ = []), s = String(v.s || ''), cur = G.toastC; if (cur && cur.s === s) { cur.t = Math.max(cur.t, 0.9); cur.n = (cur.n || 1) + 1; return; } const o = q.find(x => x.s === s); if (o) { o.n = (o.n || 1) + 1; return; } q.push({ s, t: 1.1, n: 1, win: v.kind === 'win' }); if (q.length > 3) q.shift(); }
function bnToastUpd(dt) { if (G.toastC) { G.toastC.t -= dt; if (G.toastC.t <= 0) G.toastC = null; } if (!G.toastC && G.toastQ && G.toastQ.length) G.toastC = G.toastQ.shift(); }
function bnFit(s, fz, mw) { s = String(s); ctx.font = '900 ' + fz + 'px ' + FONT; if (ctx.measureText(s).width <= mw) return s; while (s.length > 2 && ctx.measureText(s + '…').width > mw) s = s.slice(0, -1); return s + '…'; }
function drawBnToast() { const T = G.toastC; if (!T || !ui2On('s')) return; /* UI2-s */ const a = Math.max(0, Math.min(1, T.t * 4, (1.1 - T.t) * 8 + 0.2)), y = ui2Y() /* UI2-sy */, s = bnFit(T.s + (T.n > 1 ? ' ×' + T.n : ''), 24, 520); ctx.font = '900 24px ' + FONT; /* UI2-sf */ const w = Math.min(520, ctx.measureText(s).width) + 36, x = 310 - w / 2; ctx.globalAlpha = a * 0.95; ctx.fillStyle = T.win ? 'rgba(60,40,8,.78)' : 'rgba(14,10,8,.72)'; rrPath(x, y - 19, w, 38, 19); ctx.fill(); ctx.strokeStyle = T.win ? 'rgba(255,210,110,.75)' : 'rgba(255,190,120,.55)'; ctx.lineWidth = 2; ctx.stroke(); txt(s, 310, y + 1, 24 /* UI2-sf2 */, '#fff0d0', 'center', '#1a0a00', 4); ctx.globalAlpha = 1; }
function drawUltNames() { if (!G.ultT || !G.ultT.length) return; G.ultT.forEach(u => { const k = 1 - u.t, a = Math.max(0, Math.min(1, u.t * 4)); let y; if (u.who === 'player' || !u.who) y = VH - 330; else { const ix = G.comps.findIndex(c => c.id === u.who); y = ix >= 0 ? 214 + ix * 88 : 260; } y -= k * 18; ctx.globalAlpha = a; txt(bnFit(u.s, 26, 400), 612, y, 26, '#ffe070', 'right', '#2a0e00', 6); ctx.globalAlpha = 1; }); }
function useCult(hid) {
  if (!G || !isNight() || G.cutin) return;
  const c = hid ? G.comps.find(o => o.id === hid) : G.comps.find(o => o.active && !(o.drop > 0) && !(o.cult > 0) && !(o.down > 0) /* HHP1 */); if (!c || !c.active || c.drop > 0 || c.cult > 0 || c.down > 0 /* HHP1 */) return;
  const C = COMP[c.id]; c.cult = G.cultMax * (HSK(c.id)[1] >= 3 ? 0.85 : 1) * (((G.cfg && G.cfg.heroG && ULT_G[G.cfg.heroG[c.id]]) || 35) / 35); /* HB1 등급별 궁극기 쿨 */ G.cult = Math.min(...G.comps.map(o => o.cult || 0)); sfx('ult', 1, c.id); if (!G.saidUlt) { G.saidUlt = 1; G.queue.push({ t: 1.0, fn: () => heroSay(3, c.id) }); }
  sfx('ult_' + c.id); G.cutin = { t: 0.55, life: 0.55, who: c.id, name: C.ult, col: C.col, fn: () => { G.__ultT = G.t; G.__ultWho = c.id; G.punch = Math.max(G.punch || 0, 0.6); /* FEEL1-pun2 */ /* BN2 */
    const m = atkMul() * 1.2 * compMul() * elMul(C.el) * heroK(c.id) * heroSyn(c.id) * ulK(c.id) * (HERO_ULT[c.id] || 1), p = G.player;
    const vis = () => G.enemies.filter(onScreen);
    if (c.id === 'dokkaebi') {
      /* 금 나와라 뚝딱!(사용자 11-29): 범위 일반 몹은 엽전 더미로, 정예는 큰 피해 + 엽전 비 */ { const UL = HSK('dokkaebi')[1], R = 300 + (UL >= 3 ? 50 : 0), TB = bigTarget(220), px0 = TB.x, py0 = TB.y; let nK = 0, coin = 0; c.x = px0 - 30; c.y = py0 + 40; G.banner = { s: window.IS_EN ? 'Gold, Come Out! Bonk!' : '금 나와라 뚝딱!', t: 1.5, kind: 'win' }; for (const e of G.enemies.slice()) { if (e.dead || Math.hypot(e.x - px0, e.y - py0) > R) continue; if (!e.elite && !e.boss && !e.nem && nK < 26) { nK++; coin += 3 + Math.floor(G.ch / 5); const ex = e.x, ey = e.y; killEnemy(e); for (let i = 0; i < 6; i++) FX.p({ kind: 'glow', x: ex + rnd(-12, 12), y: ey - 10, vx: rnd(-60, 60), vy: -rnd(160, 300), grav: 620, life: 0.9, s: 9, s2: 6, c: i % 2 ? '255,215,80' : '255,240,160' }); if (UL >= 5) bigFx({ k: 'field', x: ex, y: ey, R: 70, col: '255,210,90', life: 0.35, dmg: 30 * m }); } } G.gold += coin; bigFx({ k: 'field', x: px0, y: py0, R, col: '255,190,80', life: 0.7, dmg: 220 * m, stun: 1.4, kb: 60 }); for (let i = 0; i < 28; i++) FX.p({ kind: 'glow', x: px0 + rnd(-R, R), y: py0 - 500 - rnd(0, 200), vy: rnd(300, 500), life: 1.2, s: 8, s2: 6, c: '255,215,80' }); if (coin) G.queue.push({ t: 0.5, fn: () => { G.title = { s: (window.IS_EN ? '+' + coin + ' coins' : '엽전 +' + coin), t: 1.4, big: 0 }; } }); } FX.debris(c.x + 30, c.y - 40, 14, '#6a5040', 420); FX.shake = Math.max(FX.shake || 0, 0.8); G.flash = { c: '255,220,120', t: 0.3 }; sfx('boom');
    } else if (c.id === 'haetae') {
      { const T = bigTarget(200); bigFx({ k: 'proj', x: c.x, y: c.y - 40, tx: T.x, ty: T.y, T: 0.45, r: 80, R: 230, col: '255,120,40', dmg: 15 * m, end: b => G.zones.push({ x: b.tx, y: b.ty, r: 200, t: 4, life: 4, dps: 9 * m, src: 'hero', tick: 0 }) }); }
      sfx('boom');
      /* 시비를 가린다!(사용자 11-29): '악' 표식 붙은 강한 적에게 불길 집중, 일반 몹은 겁먹고 도망(공포 3초) */ { const UL = HSK('haetae')[1], ft = 3 + (UL >= 3 ? 1 : 0); G.banner = { s: window.IS_EN ? 'Judgement of the Haechi!' : '시비를 가린다!', t: 1.5, kind: 'win' }; G.flash = { c: '255,150,60', t: 0.3 }; FX.shake = Math.max(FX.shake || 0, 0.5); const strong = vis().filter(e => e.elite || e.boss || e.nem).slice(0, 4 + (UL >= 5 ? 2 : 0)); strong.forEach((e, i) => G.queue.push({ t: 0.15 + i * 0.12, fn: () => { if (e.dead) return; e.evilT = 8; bigFx({ k: 'proj', x: c.x, y: c.y - 60, tx: e.x, ty: e.y, T: 0.35, r: 46, R: 120, col: '255,90,30', dmg: 70 * m }); } })); for (const e of vis()) if (!e.elite && !e.boss && !e.nem) e.fearT = ft; }
    } else if (c.id === 'samjoko') {
      /* 해가 뜬다!(사용자 11-29): 화면이 환해지며 모든 적이 3초 눈이 멀고, 빛기둥 여러 개 */ { const UL = HSK('samjoko')[1], bt = 3 + (UL >= 3 ? 1 : 0); G.flash = { c: '255,250,210', t: 0.7 }; G.sunT = 1.2; G.banner = { s: window.IS_EN ? 'The Sun Rises!' : '해가 뜬다!', sub: window.IS_EN ? 'All enemies blinded' : '모든 적이 눈이 멀었다', t: 1.6, kind: 'win' }; for (const e of G.enemies) if (!e.dead && onScreen(e)) e.blindT = e.boss || e.nem ? bt * 0.5 : bt; const T = bigTarget(200); bigFx({ k: 'pillar', x: T.x, y: T.y, R: 210, col: '255,220,100', life: 0.75, dmg: 130 * m }); const vv = vis(); for (let i = 0; i < 3 + (UL >= 5 ? 2 : 0); i++) { const o = vv[(i * 5 + 3) % Math.max(1, vv.length)]; if (o) G.queue.push({ t: 0.15 + i * 0.12, fn: () => bigFx({ k: 'pillar', x: o.x, y: o.y, R: 130, col: '255,235,140', life: 0.6, dmg: 45 * m }) }); } sfx('zap'); }
    } else if (c.id === 'yisunsin') {
      G.ship = { t: 2.4, life: 2.4 };
      /* 학익진!(사용자 11-29): 화면 양쪽에서 거북선 두 척이 학 날개 모양으로 일제 포격 */ { const UL = HSK('yisunsin')[1], NW = 5 + (UL >= 3 ? 1 : 0), vv = vis(), ct = camTop(); G.banner = { s: window.IS_EN ? 'Crane Wing Formation!' : '학익진!', t: 1.5, kind: 'win' }; G.wingShips = { t: 2.2, life: 2.2, y: p.y - 120 }; for (const side of [-1, 1]) for (let i = 0; i < NW; i++) { const sx = side < 0 ? 30 : WW - 30, sy = p.y - 120 - i * 20; G.queue.push({ t: 0.35 + i * 0.13 + (side > 0 ? 0.06 : 0), fn: () => { const o = vv.length ? vv[(i * 2 + (side > 0 ? 1 : 0)) % vv.length] : { x: D.W / 2 + side * 120, y: ct + 300 + i * 60 } /* UI4-ww */; const tx = o.dead ? o.x + rnd(-40, 40) : o.x, ty = o.y; bigFx({ k: 'proj', x: sx, y: sy, tx, ty, T: 0.45, r: 34, R: 130, col: '255,160,60', dmg: (UL >= 5 ? 105 : 85) * m }); FX.p({ kind: 'glow', x: sx, y: sy, life: 0.15, s: 50, s2: 20, c: '255,200,100', hard: 1 }); sfx('gun', 0.6); } }); } }
    } else if (c.id === 'eulji') {
      /* 살수대첩(사용자 11-29): 화면 위에서 거대한 급류가 쏟아져 적을 뒤로 밀어 보낸다 */ G.banner = { s: window.IS_EN ? 'Battle of Salsu!' : '살수대첩!', t: 1.5, kind: 'win' }; G.torrent = { t: 1.0, life: 1.0, y0: camTop() }; for (const e of G.enemies) if (!e.dead && onScreen(e)) G.queue.push({ t: 0.25 + Math.max(0, (e.y - camTop()) / 2400), fn: () => { if (e.dead) return; const kb = e.boss || e.nem ? 60 : 200; e.y -= kb; e.stunT = Math.max(e.stunT || 0, 0.6); hurtEnemy(e, 40 * m, 'hero'); FX.p({ kind: 'glow', x: e.x, y: e.y - 20, vy: -80, life: 0.4, s: 16, s2: 4, c: '150,210,255' }); } });
      G.waves.push({ y: p.y + 40, x0: p.x - 380, x1: p.x + 380, t: 1.3, life: 1.3, dmg: 90 * m, hit: [] });
      sfx('boom'); G.flash = { c: '120,190,255', t: 0.3 }; FX.shake = Math.max(FX.shake || 0, 0.6); G.queue.push({ t: 0.35, fn: () => { G.waves.push({ y: p.y - 140, x0: p.x - 420, x1: p.x + 420, t: 1.1, life: 1.1, dmg: 30 * m, hit: [] }); FX.ring(p.x, p.y - 80, 360, '140,200,255', 0.6, 14); } }); /* 을지문덕: 두 겹 물결(11-29 개편) */
    } else if (c.id === 'wonhyo') {
      G.zones.push({ x: p.x, y: p.y, r: 270, t: 5, life: 5, dps: 22 * m, src: 'hero', tick: 0, holy: 1 });
      bigFx({ k: 'pillar', x: p.x, y: p.y, R: 300, col: '255,235,160', life: 0.8, dmg: 60 * m });
      /* 해골물의 깨달음(사용자 11-29): 범위 일반 몹을 정화 — 확률로 백성으로 돌아가 사라지고(엽전), 아군 회복 */ { const UL = HSK('wonhyo')[1], R = 340, pc = 0.35 + (UL >= 3 ? 0.1 : 0); let nP = 0; G.banner = { s: window.IS_EN ? 'Enlightenment!' : '해골물의 깨달음!', t: 1.5, kind: 'win' }; for (const e of G.enemies.slice()) { if (e.dead || e.elite || e.boss || e.nem || Math.hypot(e.x - p.x, e.y - p.y) > R || nP >= 18) continue; if (Math.random() < pc) { nP++; const ex = e.x, ey = e.y; killEnemy(e); G.gold += 2; for (let i = 0; i < 5; i++) FX.p({ kind: 'glow', x: ex + rnd(-8, 8), y: ey - rnd(0, 60), vy: -rnd(60, 140), life: 0.9, s: 10, s2: 3, c: '255,250,220' }); } } p.hp = Math.min(p.max, p.hp + p.max * 0.25); for (const a of (G.allies || [])) if (a.hp != null && a.max) a.hp = Math.min(a.max, a.hp + a.max * 0.4); if (nP) G.queue.push({ t: 0.4, fn: () => { G.title = { s: (window.IS_EN ? 'Purified ' : '정화 ') + nP, t: 1.2, big: 0 }; } }); } G.flash = { c: '255,240,190', t: 0.35 }; FX.shake = Math.max(FX.shake || 0, 0.5); FX.ring(p.x, p.y, 280, '255,230,150', 0.6, 14); /* 원효: 깨달음의 빛기둥 + 결계(11-29 개편) */
    } else if (c.id === 'jangyeongsil') {
      G.bellT = 8; G.flash = { c: '255,190,110', t: 0.35 }; FX.shake = Math.max(FX.shake || 0, 0.5); G.banner = { s: window.IS_EN ? 'Singijeon Barrage!' : '신기전 일제 발사!', sub: window.IS_EN ? 'Attack speed up' : '자격루의 종 · 공격 속도 상승', t: 1.8, kind: 'win' }; sfx('build'); /* 장영실 궁극기 개편(사용자 11-29: 폭발적이게) — 하늘을 가르는 신기전 불화살 일제 사격 */
      { const T0 = bigTarget(300), JU = HSK('jangyeongsil')[1], N = ((window.JZFX && FX.low) ? 14 : 22) + 4 * (JU - 1); /* 궁극기 강화 단계마다 불화살 +4 */ for (let i = 0; i < N; i++) { const q = i / (N - 1), ang = -Math.PI / 2 + (q - 0.5) * 1.5, tx = T0.x + Math.cos(ang + Math.PI / 2) * 0 + (q - 0.5) * 520 + rnd(-40, 40), ty = T0.y + rnd(-160, 160) - Math.abs(q - 0.5) * 120; G.queue.push({ t: 0.05 + i * 0.035, fn: () => { bigFx({ k: 'proj', x: p.x + (q - 0.5) * 140, y: p.y - 60, tx, ty, T: 0.42, r: 30, R: 125, col: i % 3 ? '255,140,50' : '255,225,130', dmg: 7 * m }); if (i % 4 === 0) sfx('arrow', 0.5); } }); } G.queue.push({ t: 0.12 + N * 0.045 + 0.45, fn: () => { G.flash = { c: '255,200,120', t: 0.3 }; FX.shake = Math.max(FX.shake || 0, 0.9); FX.ring(T0.x, T0.y, 420, '255,190,90', 0.7, 16); sfx('boom'); } }); }
    } else if (c.id === 'gangamchan') {
      /* 귀주대첩(사용자 11-29): 하늘에서 별 다섯 개, 둑이 터진 물살이 길을 쓸어낸다 */ { const UL = HSK('gangamchan')[1], NS = 5 + (UL >= 5 ? 2 : 0), vv = vis(); G.banner = { s: window.IS_EN ? 'Battle of Gwiju!' : '귀주대첩!', t: 1.5, kind: 'win' }; for (let i = 0; i < NS; i++) { const o = vv.length ? vv[(i * 3 + 1) % vv.length] : bigTarget(240); const tx = o.x + rnd(-30, 30), ty = o.y; G.queue.push({ t: i * 0.14, fn: () => bigFx({ k: 'proj', x: tx - 200, y: ty - 700, tx, ty, T: 0.45, r: 60, R: 180, col: i % 2 ? '160,200,255' : '230,240,255', dmg: 34 * m, stun: 0.6, end: b => { FX.skyBolt(b.tx, b.ty, '170,210,255', 1.1); if (FX.arc) FX.arc(b.tx, b.ty - 20, 80, 2); } /* VFX2-gang 별 벼락 */ }) }); } G.queue.push({ t: NS * 0.14 + 0.3, fn: () => { G.waves.push({ y: p.y - 60, x0: p.x - 420, x1: p.x + 420, t: 1.2, life: 1.2, dmg: 30 * m, hit: [] }); FX.shake = Math.max(FX.shake || 0, 0.7); } }); }
      G.flash = { c: '200,220,255', t: 0.3 };
    } else if (c.id === 'honggildong') {
      /* 동에 번쩍 서에 번쩍!(사용자 11-29): 분신 12명이 화면 곳곳에 나타나 동시에 베고 연기처럼 사라진다 */ { const UL = HSK('honggildong')[1], N = 12 + (UL >= 3 ? 2 : 0) + (UL >= 5 ? 4 : 0); const vs = vis(); G.banner = { s: window.IS_EN ? 'Flash East, Flash West!' : '동에 번쩍 서에 번쩍!', t: 1.4, kind: 'win' }; G.flash = { c: '255,120,150', t: 0.25 }; const ct = camTop(), cols = 4, rows = Math.ceil(N / cols); for (let i = 0; i < N; i++) { const gx0 = 70 + ((i % cols) + 0.5) * (D.W - 140) / cols /* UI4-ww2 */ + rnd(-30, 30), gy0 = ct + 200 + (Math.floor(i / cols) + 0.5) * Math.min(260, (p.y - ct - 120) / rows) + rnd(-30, 30); const near = nearestEnemy(gx0, gy0, 90); const T = near || { x: gx0, y: gy0, hh: 60 }; const sx = (near ? near.x : gx0) + rnd(-40, 40), sy = (near ? near.y : gy0) + rnd(10, 30); /* 화면 여러 곳에 퍼지게(11-29) */ G.queue.push({ t: 0.04 * i, fn: () => { FX.smoke(sx, sy - 30, 4, '60,40,70', 14, 30); G.hgGhost = G.hgGhost || []; G.hgGhost.push({ x: sx, y: sy, t: 0.55 }); G.queue.push({ t: 0.18, fn: () => { bigFx({ k: 'crescent', x: sx, y: sy - 30, dir: Math.atan2(T.y - sy, T.x - sx) || -Math.PI / 2, R: 110, sp: 600, life: 0.35, col: '255,100,140', dmg: 34 * m, kb: 20 }); sfx('hit', 0.4); } }); } }); } G.queue.push({ t: 0.04 * N + 0.3, fn: () => { FX.shake = Math.max(FX.shake || 0, 0.6); G.flash = { c: '255,150,180', t: 0.25 }; hgSummon(c); /* HGD9i 큰 기술 끝에 분신 */ } }); }
    } else if (c.id === 'bari') {
      bigFx({ k: 'field', x: p.x, y: p.y, R: 340, col: '150,210,255', life: 0.8, dmg: 70 * m, soul: 16 * m });
      G.flash = { c: '170,210,255', t: 0.3 };
      /* 저승길 인도(사용자 11-29): 넋 병사 8명이 일어나 함께 싸우고, 생명꽃이 아군 병사를 되살린다 */ { const UL = HSK('bari')[1], NN = 8 + (UL >= 5 ? 4 : 0), kinds = vis().filter(e => !e.boss && !e.nem).map(e => EK(e.type)).filter(k => SPR[k]); G.banner = { s: window.IS_EN ? 'Guide to the Afterlife!' : '저승길 인도!', t: 1.5, kind: 'win' }; for (let i = 0; i < NN; i++) { const a = -Math.PI / 2 + (i - (NN - 1) / 2) * 0.32; summonAlly(kinds.length ? kinds[i % kinds.length] : 'archer', p.x + Math.cos(a) * 160, p.y - 60 + Math.sin(a) * 90, 'soul', 10 + (UL >= 3 ? 3 : 0), 20 * m); } for (const al of (G.allies || [])) if (al.style === 'soldier' && al.hp != null && al.max) al.hp = al.max; for (let i = 0; i < 12; i++) FX.p({ kind: 'glow', x: p.x + rnd(-200, 200), y: p.y + rnd(-60, 60), vy: -rnd(40, 100), life: 1.2, s: 10, s2: 3, c: i % 2 ? '255,170,210' : '170,230,255' }); }
    } else if (c.id === 'jeonwoochi') {
      /* 그림 속 병사(사용자 11-29): 족자에서 그림 병사 부대가 튀어나와 돌격 + 도술 구름 속 적은 길을 잃는다 */ { const UL = HSK('jeonwoochi')[1], NI = 8 + (UL >= 5 ? 2 : 0); G.banner = { s: window.IS_EN ? 'Soldiers from the Scroll!' : '그림 속 병사!', t: 1.5, kind: 'win' }; for (let i = 0; i < NI; i++) { const a2 = -Math.PI / 2 + (i - (NI - 1) / 2) * 0.3; summonAlly(['s_sword', 's_spear', 's_archer'][i % 3] in SPR ? ['s_sword', 's_spear', 's_archer'][i % 3] : 'zsword', p.x + Math.cos(a2) * 130, p.y - 40 + Math.sin(a2) * 80, 'ink', 9 + (UL >= 3 ? 3 : 0), 30 * m); } const TC = bigTarget(240); G.fog = { x: TC.x, y: TC.y, R: 280, t: 3, life: 3, col: '70,60,110' }; for (const e of G.enemies) if (!e.dead && !e.boss && !e.nem && Math.hypot(e.x - TC.x, e.y - TC.y) < 280) e.blindT = Math.max(e.blindT || 0, 2.5); }
      for (let i = 0; i < 8; i++) FX.p({ kind: 'smoke', x: p.x + rnd(-150, 150), y: p.y - rnd(0, 140), vx: rnd(-20, 20), vy: -rnd(10, 40), life: 1.2, s: 14, s2: 40, c: '30,30,45', rot: 0, vr: 0.5 });
      { const T = bigTarget(220); bigFx({ k: 'proj', x: p.x, y: p.y - 80, tx: T.x, ty: T.y, T: 0.45, r: 70, R: 240, col: '90,70,140', dmg: 60 * m, stun: 0.6 }); G.flash = { c: '80,60,120', t: 0.3 }; FX.shake = Math.max(FX.shake || 0, 0.45); } /* 전우치: 먹구름 둔갑탄(11-29 개편) */
    } else if (c.id === 'samyeong') {
      /* 승병 궐기(사용자 11-29): 승병 6명 + 적 화살을 막는 금강 결계 벽 */ { const UL = HSK('samyeong')[1]; G.banner = { s: window.IS_EN ? 'Warrior Monks Rise!' : '승병 궐기!', t: 1.5, kind: 'win' }; G.kwall = { x: p.x, y: p.y - 150, w: 300 + (UL >= 3 ? 80 : 0), t: 6 + (UL >= 5 ? 3 : 0), life: 6 + (UL >= 5 ? 3 : 0) }; }
      for (let i = 0; i < 6; i++) summonAlly('s_monk' in SPR ? 's_monk' : 'zmonk' in SPR ? 'zmonk' : 'munsin', p.x + (i - 2.5) * 48, p.y - 90, 'monk', 10, 26 * m); bigFx({ k: 'field', x: p.x, y: p.y - 90, R: 280, col: '255,200,100', life: 0.8, dmg: 60 * m, kb: 50 }); G.flash = { c: '255,210,120', t: 0.3 }; FX.shake = Math.max(FX.shake || 0, 0.55); /* 사명대사: 승병 소환 + 금강 충격파(11-29 개편) */
    } else if (c.id === 'podol') {   /* 오랏줄 */
      const UL = HSK('podol')[1], NB = 6 + (UL >= 3 ? 2 : 0), T = 3 + (UL >= 5 ? 1 : 0); const list = G.enemies.filter(en => !en.dead).sort((x, y) => Math.hypot(x.x - c.x, x.y - c.y) - Math.hypot(y.x - c.x, y.y - c.y)).slice(0, NB);
      G.banner = { s: window.IS_EN ? 'Binding Rope!' : '오랏줄!', t: 1.4, kind: 'win' }; FX.shake = Math.max(FX.shake || 0, 0.25);
      list.forEach((en, i) => G.queue.push({ t: i * 0.07, fn: () => { if (en.dead) return; hurtEnemy(en, 45 * m, 'hero', {}); en.stunT = Math.max(en.stunT || 0, en.boss ? 1 : T); /* VFX2-podol 붉은 오랏줄 */ FX.p({ kind: 'rope', x: c.x, y: c.y - 40, x2: en.x, y2: en.y - en.hh * 0.42, sag: 16, life: 0.35, s: 3.5 }); FX.p({ kind: 'rope', en, coil: Math.max(12, (en.r || 14) * 1.1), x: en.x, y: en.y, x2: en.x, y2: en.y, life: en.boss ? 1 : Math.min(3, T), s: 3.5 }); FX.ring(en.x, en.y - en.hh * 0.4, 26, '230,50,50', 0.35, 3); } }));
    } else if (c.id === 'bobusang') {   /* 장날: 엽전 비 */
      const UL = HSK('bobusang')[1], NC = 12 + (UL >= 3 ? 4 : 0); G.banner = { s: window.IS_EN ? 'Market Day!' : '장날!', t: 1.4, kind: 'win' }; const tg = G.enemies.filter(en => !en.dead);
      for (let i = 0; i < NC; i++) G.queue.push({ t: 0.1 + i * 0.08, fn: () => { const en = tg.length ? tg[(Math.random() * tg.length) | 0] : null; const x = en ? en.x + rnd(-30, 30) : p.x + rnd(-200, 200), y = en ? en.y + rnd(-20, 20) : p.y - rnd(60, 300); /* VFX2-coin 엽전 비 */ FX.img('coin', { x, y: y - 130, vy: 650, life: 0.2, s: 15, spin: 14 }); G.queue.push({ t: 0.2, fn: () => { for (const e2 of G.enemies) if (!e2.dead && Math.hypot(e2.x - x, e2.y - y) < 70) hurtEnemy(e2, 40 * m, 'hero', { kb: 5, kx: x, ky: y }); FX.ring(x, y, 60, '255,215,80', 0.35, 4); if (FX.vfx) FX.vfx('vfx_ring', x, y, 90, 0.35); for (let q = 0; q < 3; q++) FX.img('coin', { x, y: y - 6, vx: rnd(-150, 150), vy: rnd(-280, -160), grav: 900, floor: y + rnd(-6, 10), life: rnd(0.5, 0.75), s: 7, rot: rnd(0, 6), vr: rnd(-10, 10), spin: 12 }); sfx('coin', 0.5); } }); } });
      G.gold = (G.gold || 0) + 30 + (UL >= 5 ? 20 : 0);
    } else if (c.id === 'dongja') {   /* 백팔 염주 */
      const UL = HSK('dongja')[1], RR = 280 + (UL >= 5 ? 60 : 0); G.banner = { s: window.IS_EN ? '108 Prayer Beads!' : '백팔 염주!', t: 1.4, kind: 'win' };
      for (let w = 0; w < 3; w++) G.queue.push({ t: w * 0.45, fn: () => { for (const en of G.enemies) if (!en.dead && Math.hypot(en.x - c.x, en.y - c.y) < RR) hurtEnemy(en, 38 * m, 'hero', { kb: 10, kx: c.x, ky: c.y }); for (let k = 0; k < 14; k++) { const an = k / 14 * 6.283 + w * 0.22; FX.img('bead', { x: c.x + Math.cos(an) * RR * 0.25, y: c.y - 20 + Math.sin(an) * RR * 0.16, vx: Math.cos(an) * RR * 2, vy: Math.sin(an) * RR * 1.3, drag: 2.2, life: 0.6, s: 8 + w * 1.5, fo: 3 }); } /* VFX2-bead 염주알 고리 */ FX.ring(c.x, c.y - 20, RR, '255,230,150', 0.6, 6); FX.shake = Math.max(FX.shake || 0, 0.15); } });
      for (const t of [G.player, ...G.comps]) if (t && t.hp != null && t.max) t.hp = Math.min(t.max, t.hp + t.max * (UL >= 3 ? 0.15 : 0.08));
    } else if (c.id === 'namukkun') {   /* 큰 도끼 회오리 */
      const UL = HSK('namukkun')[1], RR = 200 + (UL >= 5 ? 50 : 0), NT = 11 + (UL >= 3 ? 3 : 0); G.banner = { s: window.IS_EN ? 'Great Axe Whirl!' : '큰 도끼 회오리!', t: 1.4, kind: 'win' };
      for (let k = 0; k < NT; k++) G.queue.push({ t: k * 0.35, fn: () => { for (const en of G.enemies) if (!en.dead && Math.hypot(en.x - c.x, en.y - c.y) < RR) hurtEnemy(en, 26 * m, 'hero', { kb: 9, kx: c.x, ky: c.y }); for (let q = 0; q < 3; q++) FX.slash(c.x, c.y - 30, k * 0.9 + q * 2.09, '220,180,120', RR, 0.25); if (FX.vfx && k % 3 === 0) FX.vfx('vfx_dust', c.x, c.y, RR * 1.6, 0.5); /* VFX2-axe 흙먼지 그림 이름 */ } });
    } else if (c.id === 'posu') {   /* 호랑이 사냥 */
      const UL = HSK('posu')[1]; const live = G.enemies.filter(en => !en.dead); const T = live.sort((x, y) => (y.boss ? 1e6 : 0) + (y.elite ? 1e5 : 0) + y.hp - ((x.boss ? 1e6 : 0) + (x.elite ? 1e5 : 0) + x.hp))[0];
      G.banner = { s: window.IS_EN ? 'Tiger Hunt!' : '호랑이 사냥!', t: 1.4, kind: 'win' };
      if (T) for (let q = 0; q < 2; q++) G.queue.push({ t: 0.06 + q * 0.12, fn: () => { if (T.dead) return; FX.p({ kind: 'line2', x: c.x, y: c.y - 50, x2: T.x + rnd(-14, 14), y2: T.y - T.hh * 0.5 + rnd(-10, 10), life: 0.12, s: 3.5, c: '255,210,120' }); FX.smoke(c.x, c.y - 50, 1, '210,210,210', 10, 24); sfx('gun', 0.3); } }); /* VFX2-posu2 포수 연사 */
      if (T) { G.queue.push({ t: 0.35, fn: () => { if (T.dead) return; const k = (T.boss || T.elite ? 2 : 1) * (UL >= 3 ? 1.25 : 1); hurtEnemy(T, 170 * m * k, 'hero', { kb: 20, kx: c.x, ky: c.y }); /* VFX2-posu 큰 한 발 */ FX.p({ kind: 'line2', x: c.x, y: c.y - 50, x2: T.x, y2: T.y - T.hh * 0.5, life: 0.24, s: 7, c: '255,190,90' }); { const ma = Math.atan2(T.y - c.y, T.x - c.x); FX.flash(c.x + Math.cos(ma) * 26, c.y - 50 + Math.sin(ma) * 26, 36, '255,220,140', 0.12); } FX.smoke(c.x, c.y - 50, 3, '200,200,200', 14, 30); FX.debris(T.x, T.y - T.hh * 0.4, 5, '#6a5a4a', 220); FX.ring(T.x, T.y - T.hh * 0.5, 70, '255,160,60', 0.5, 7); FX.shake = Math.max(FX.shake || 0, 0.4); G.flash = { c: '255,200,120', t: 0.15 }; sfx('boom', 0.6); if (UL >= 5) for (const e2 of G.enemies) if (!e2.dead && e2 !== T && Math.hypot(e2.x - T.x, e2.y - T.y) < 120) hurtEnemy(e2, 50 * m, 'hero', { kb: 10, kx: T.x, ky: T.y }); } }); }
    } else if (c.id === 'dosa') {   /* 회오리 부적 */
      const UL = HSK('dosa')[1], NW = 3 + (UL >= 5 ? 1 : 0), DUR = 4 + (UL >= 3 ? 1 : 0); G.banner = { s: window.IS_EN ? 'Whirlwind Talisman!' : '회오리 부적!', t: 1.4, kind: 'win' };
      const ws = []; for (let i = 0; i < NW; i++) ws.push({ x: c.x + Math.cos(i * 2.1) * 40, y: c.y + Math.sin(i * 2.1) * 30 });
      for (let k = 0; k < DUR * 5; k++) G.queue.push({ t: k * 0.2, fn: () => { for (const w of ws) { const tg = nearestEnemy(w.x, w.y, 600); if (tg) { const an = Math.atan2(tg.y - w.y, tg.x - w.x); w.x += Math.cos(an) * 34; w.y += Math.sin(an) * 34; } for (const en of G.enemies) if (!en.dead && Math.hypot(en.x - w.x, en.y - w.y) < 80) hurtEnemy(en, 14 * m, 'hero', { kb: en.boss ? 2 : 14, kx: w.x, ky: w.y }); for (let q = 0; q < 3; q++) { const an = q / 3 * 6.283 + k * 1.3; FX.img('tal', { x: w.x + Math.cos(an) * (22 + q * 8), y: w.y - 24 - q * 16 + Math.sin(an) * 10, vx: -Math.sin(an) * 140, vy: Math.cos(an) * 50 - 40, life: 0.3, s: 9, rot: an, vr: 6, fo: 5 }); } FX.slash(w.x, w.y - 30, k * 1.7, '190,240,255', 46, 0.22); /* VFX2-dosa 부적 회오리 */ } } });
    } else if (c.id === 'gwangdae') {   /* 줄타기: 부채 비 */
      const UL = HSK('gwangdae')[1], NF = 14 + (UL >= 3 ? 4 : 0); G.banner = { s: window.IS_EN ? 'Tightrope Walk!' : '줄타기!', t: 1.4, kind: 'win' }; const tg = G.enemies.filter(en => !en.dead);
      FX.p({ kind: 'rope', x: p.x - 300, y: p.y - 250, x2: p.x + 300, y2: p.y - 250, sag: 40, life: 2.2, s: 3, c: '#ecd9a6', c2: '#6b4a22' }); /* VFX2-gwang 하늘에 건 줄 */
      for (let i = 0; i < NF; i++) G.queue.push({ t: 0.15 + i * 0.12, fn: () => { const en = tg.length ? tg[(Math.random() * tg.length) | 0] : null; if (!en || en.dead) return; FX.img('fan', { x: en.x, y: en.y - 150, vy: 700, life: 0.2, s: 15, rot: rnd(0, 6), vr: 18 }); /* VFX2-gfan 부채 비 */ G.queue.push({ t: 0.2, fn: () => { for (const e2 of G.enemies) if (!e2.dead && Math.hypot(e2.x - en.x, e2.y - en.y) < 70) hurtEnemy(e2, 34 * m, 'hero', { kb: 6, kx: en.x, ky: en.y - 40 }); FX.ring(en.x, en.y, 55, '220,170,255', 0.35, 4); } }); } });
      if (UL >= 5) for (const t2 of [G.player, ...G.comps]) if (t2 && t2.id === 'gwangdae') t2.invT = 2;
    } else if (c.id === 'daejang') {   /* 담금질 */
      const UL = HSK('daejang')[1]; G.forgeT = 8 + (UL >= 3 ? 2 : 0); G.banner = { s: window.IS_EN ? 'Tempering!' : '담금질!', t: 1.4, kind: 'win' }; G.flash = { c: '255,140,60', t: 0.2 }; for (let q = 0; q < 3; q++) G.queue.push({ t: 0.1 + q * 0.18, fn: () => { const fx = c.x + rnd(-110, 110), fy = c.y - 120 - rnd(0, 80); FX.spark(fx, fy, q % 2 ? '255,220,120' : '255,110,70', 12, 300, 0.55); FX.flash(fx, fy, 40, '255,200,120', 0.15); sfx('boom', 0.3); } }); /* VFX2-forge2 화약 불꽃놀이 */
      for (let k = 0; k < 16; k++) G.queue.push({ t: k * 0.5, fn: () => { for (const tu of G.turrets) if (tu && !tu.dead && Math.random() < 0.5) FX.spark(tu.x + rnd(-14, 14), tu.y - 60 - rnd(0, 30), k % 2 ? '255,200,90' : '255,120,60', 6, 230, 0.45); /* VFX2-forge 화약 불꽃 */ } });
      if (UL >= 5) for (const en of G.enemies) if (!en.dead && Math.hypot(en.x - c.x, en.y - c.y) < 220) hurtEnemy(en, 60 * m, 'hero', { kb: 12, kx: c.x, ky: c.y });
    } else if (c.id === 'aegiho') {   /* 어흥 */
      const UL = HSK('aegiho')[1]; G.banner = { s: window.IS_EN ? 'Roar!' : '어흥!', t: 1.4, kind: 'win' }; FX.ring(c.x, c.y - 30, 260, '255,190,90', 0.6, 8); FX.shake = Math.max(FX.shake || 0, 0.3);
      for (const en of G.enemies) if (!en.dead && !en.boss && !en.elite && Math.hypot(en.x - c.x, en.y - c.y) < 260) en.fearT = 2 + (UL >= 3 ? 1 : 0);
      const T = nearestEnemy(c.x, c.y, 500); if (T) G.queue.push({ t: 0.45, fn: () => { const x = T.x, y = T.y; c.x = x - 20; c.y = y + 10; for (const en of G.enemies) if (!en.dead && Math.hypot(en.x - x, en.y - y) < 150) hurtEnemy(en, 90 * m, 'hero', { kb: 16, kx: x, ky: y }); FX.ring(x, y, 150, '255,170,70', 0.5, 7); for (let q = 0; q < 3; q++) FX.slash(x - 20 + q * 20, y - 40, 1.2 + q * 0.12, '255,200,120', 70, 0.25); if (FX.vfx) FX.vfx('vfx_dust', x, y, 220, 0.5); /* VFX2-tiger 할퀸 자국 */ sfx('boom', 0.5); } });
    } else if (c.id === 'jindo') {   /* 충견 */
      const UL = HSK('jindo')[1], RR = 240 + (UL >= 5 ? 60 : 0); G.banner = { s: window.IS_EN ? 'Loyal Dog!' : '충견!', t: 1.4, kind: 'win' };
      for (let w = 0; w < 3; w++) G.queue.push({ t: w * 0.25, fn: () => FX.ring(c.x, c.y - 20, RR * (0.5 + w * 0.25), '245,245,235', 0.4, 5) });
      for (const en of G.enemies) if (!en.dead && Math.hypot(en.x - c.x, en.y - c.y) < RR) { if (!en.boss && !en.elite) en.fearT = 2 + (UL >= 3 ? 1 : 0); hurtEnemy(en, 20 * m, 'hero', { kb: 14, kx: c.x, ky: c.y }); }
    } else if (c.id === 'kkachi') {   /* 반가운 소식 */
      const UL = HSK('kkachi')[1], NB = 12 + (UL >= 3 ? 4 : 0); G.banner = { s: window.IS_EN ? 'Good News!' : '반가운 소식!', t: 1.4, kind: 'win' }; const tg = G.enemies.filter(en => !en.dead);
      for (let i = 0; i < NB; i++) G.queue.push({ t: 0.1 + i * 0.1, fn: () => { const en = tg.length ? tg[(Math.random() * tg.length) | 0] : null; if (!en || en.dead) return; { const fl = Math.random() < 0.5; FX.img('magpie', { x: en.x + (fl ? 130 : -130), y: en.y - 170, vx: fl ? -540 : 540, vy: 680, life: 0.24, s: 19, rot: fl ? -0.5 : 0.5, flip: fl, fo: 8 }); FX.leafs(en.x, en.y - en.hh * 0.5, 2, '#f2f2f2'); } /* VFX2-kkachi 까치 내리꽂기 */ hurtEnemy(en, 30 * m, 'hero', { kb: 4, kx: en.x, ky: en.y - 40 }); FX.ring(en.x, en.y - en.hh * 0.5, 30, '210,225,255', 0.3, 3); } });
      G.gold = (G.gold || 0) + 15 + (UL >= 5 ? 15 : 0);
    } else if (c.id === 'haenyeo') {   /* 물질 */
      const UL = HSK('haenyeo')[1], RR = 260 + (UL >= 5 ? 60 : 0); G.banner = { s: window.IS_EN ? 'Deep Dive!' : '물질!', t: 1.4, kind: 'win' };
      for (let w = 0; w < 2 + (UL >= 3 ? 1 : 0); w++) G.queue.push({ t: w * 0.6, fn: () => { for (const en of G.enemies) if (!en.dead && Math.hypot(en.x - c.x, en.y - c.y) < RR) { hurtEnemy(en, 40 * m, 'hero', { kb: 12, kx: c.x, ky: c.y }); if (!en.boss) en.stunT = Math.max(en.stunT || 0, 0.7); en.slowT = Math.max(en.slowT || 0, 2); } FX.ring(c.x, c.y - 10, RR, '120,200,255', 0.6, 7); FX.ring(c.x, c.y - 10, RR * 0.6, '200,240,255', 0.45, 4); for (let k = 0; k < 6; k++) { const an = k / 6 * 6.283 + w; const wx = c.x + Math.cos(an) * RR * 0.7, wy = c.y + Math.sin(an) * RR * 0.45; FX.drop(wx, wy - 10, 4); FX.vfx('vfx_splash', wx, wy - 30, 60, 0.45, 0); } /* VFX2-haenyeo 물기둥 */ FX.shake = Math.max(FX.shake || 0, 0.2); } });
    } else if (c.id === 'sumunjang') {   /* 철벽 */
      const UL = HSK('sumunjang')[1]; G.banner = { s: window.IS_EN ? 'Iron Wall!' : '철벽!', t: 1.4, kind: 'win' }; G.kwall = { gate: 1 /* VFX2-gate 대문 */, x: c.x, y: c.y - 120, w: 320 + (UL >= 3 ? 80 : 0), t: 5 + (UL >= 5 ? 2 : 0), life: 5 + (UL >= 5 ? 2 : 0) };
      for (const en of G.enemies) if (!en.dead && Math.hypot(en.x - c.x, en.y - c.y) < 230) hurtEnemy(en, 50 * m, 'hero', { kb: 26, kx: c.x, ky: c.y }); FX.ring(c.x, c.y - 20, 230, '240,200,90', 0.5, 7); FX.shake = Math.max(FX.shake || 0, 0.3);
    } else if (c.id === 'hwawon') {   /* 풍속화 */
      const UL = HSK('hwawon')[1], NS = 6 + (UL >= 5 ? 2 : 0); G.banner = { s: window.IS_EN ? 'Genre Painting!' : '풍속화!', t: 1.4, kind: 'win' }; const kinds = ['s_sword', 's_spear', 's_monk', 's_archer'].filter(k => k in SPR);
      for (let i = 0; i < NS; i++) { const an = i / NS * 6.283; summonAlly(kinds.length ? kinds[i % kinds.length] : 'archer', p.x + Math.cos(an) * 90, p.y - 60 + Math.sin(an) * 50, 'ink', 8 + (UL >= 3 ? 2 : 0), 26 * m); for (let q = 0; q < 3; q++) FX.p({ kind: 'smoke', x: p.x + Math.cos(an) * 90, y: p.y - 60 + Math.sin(an) * 50, vx: rnd(-30, 30), vy: -rnd(10, 40), life: 0.8, s: 10, s2: 26, c: '30,30,45', rot: 0, vr: 0.5 }); FX.p({ kind: 'ink', x: p.x + Math.cos(an) * 90, y: p.y - 80 + Math.sin(an) * 50, R: 34, rot: an + 1.2, s: 9, life: 0.7 }); } /* VFX2-ink 붓 획 */
    } else if (c.id === 'uibyeong') {   /* 홍의장군 */
      const UL = HSK('uibyeong')[1], NS = 6 + (UL >= 5 ? 2 : 0); G.banner = { s: window.IS_EN ? 'The Red-Robed General!' : '홍의장군!', t: 1.5, kind: 'win' }; G.flash = { c: '255,90,70', t: 0.2 };
      for (let i = 0; i < NS; i++) summonAlly('s_sword' in SPR ? 's_sword' : 'archer', c.x + (i - (NS - 1) / 2) * 40, c.y + 30, 'monk', 9 + (UL >= 3 ? 2 : 0), 24 * m);
      const T = nearestEnemy(c.x, c.y, 600); if (T) { const an = Math.atan2(T.y - c.y, T.x - c.x); for (let k = 1; k <= 6; k++) G.queue.push({ t: k * 0.06, fn: () => { const x = c.x + Math.cos(an) * k * 45, y = c.y + Math.sin(an) * k * 45; for (const en of G.enemies) if (!en.dead && Math.hypot(en.x - x, en.y - y) < 70) hurtEnemy(en, 30 * m, 'hero', { kb: 14, kx: x - Math.cos(an) * 30, ky: y - Math.sin(an) * 30 }); FX.ring(x, y, 50, '255,110,80', 0.3, 4); } }); }
    } else if (c.id === 'heojun') {   /* 동의보감: 역병 치료(사용자 11-27) */
      const UL = (typeof HSK === 'function' ? HSK('heojun')[1] : 1) || 1, RR = 360 + (UL >= 5 ? 80 : 0), PC = UL >= 3 ? 0.5 : 0.4, TP = (typeof bigTarget === 'function' ? bigTarget(RR) : p);
      G.banner = { s: window.IS_EN ? 'Dongui Bogam: Plague Cure!' : '동의보감: 역병 치료!', t: 1.8, kind: 'win' }; G.flash = { c: '255,240,190', t: 0.3 }; FX.shake = Math.max(FX.shake || 0, 0.3);
      for (let k = 0; k < 3; k++) G.queue.push({ t: k * 0.12, fn: () => FX.ring(TP.x, TP.y, RR * (0.45 + k * 0.28), '255,225,140', 0.9, 5) }); for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283; FX.p({ kind: 'glow', x: TP.x + Math.cos(an) * RR * 0.7, y: TP.y + Math.sin(an) * RR * 0.5, life: 1.2, s: 10, s2: 4, c: '255,230,150' }); } if (FX.vfx) FX.vfx('ring', TP.x, TP.y, RR * 2, 1); /* 금빛 침술 문양 */
      for (let i = 0; i < 14; i++) G.queue.push({ t: 0.15 + i * 0.05, fn: () => { const ang = rnd(0, 6.283), rr = rnd(0, RR); FX.p({ kind: 'line', x: TP.x + Math.cos(ang) * rr, y: TP.y + Math.sin(ang) * rr - 260, vy: 900, life: 0.3, s: 3, c: '255,230,150' }); } });
      let cured = 0;
      G.queue.push({ t: 0.6, fn: () => { for (const e of G.enemies) { if (e.dead || Math.hypot(e.x - TP.x, e.y - TP.y) > RR) continue; if (e.boss || e.elite || e.nem) { hurtEnemy(e, 180 * m, 'hero', {}); e.enr = 0; e.dmgK = Math.min(e.dmgK || 1, 1); } else if (cured < 20 && Math.random() < PC) { cured++; e.cured = 1.2; e.dead = true; G.gold = (G.gold || 0) + 3; FX.p({ kind: 'text', x: e.x, y: e.y - 60, s: '♡', life: 1, vy: -40, c: '255,150,180' }); FX.p({ kind: 'glow', x: e.x, y: e.y - 30, vy: -60, life: 0.9, s: 14, s2: 3, c: '255,240,200' }); } else hurtEnemy(e, 60 * m, 'hero', {}); }
        for (const t of [G.player, ...G.comps, ...(G.allies || [])]) if (t && t.hp != null && t.max) t.hp = Math.min(t.max, t.hp + t.max * 0.3);
        for (let i = 0; i < 8; i++) FX.img('herb', { x: TP.x + rnd(-RR, RR) * 0.7, y: TP.y + rnd(-RR, RR) * 0.5, vy: -rnd(40, 90), life: rnd(0.9, 1.3), s: rnd(11, 15), rot: rnd(-0.4, 0.4), vr: rnd(-1, 1), fo: 3 }); for (let i = 0; i < 4; i++) FX.leafs(TP.x + rnd(-RR, RR) * 0.6, TP.y + rnd(-RR, RR) * 0.4, 3, '#7ad860'); /* VFX2-herb 약초 빛 */
        G.banner = { s: window.IS_EN ? 'Cured ' + cured : '치료한 좀비 ' + cured, t: 1.4, kind: 'win' }; G.hjCured = (G.hjCured || 0) + cured; try { localStorage.setItem('kz_hj_cured', String((+localStorage.getItem('kz_hj_cured') || 0) + cured)); } catch (er) {} } });
    } else if (c.id === 'daejanggeum') {
      G.shrine.hp = Math.min(G.shrine.max, G.shrine.hp + G.shrine.max * 0.25); p.hp = p.max; for (const t of G.turrets) t.hp = t.max; for (const w of G.walls) if (w.hp > 0) w.hp = w.max;
      for (let i = 0; i < 10; i++) FX.p({ kind: 'glow', x: p.x + rnd(-260, 260), y: p.y + rnd(-200, 120), vy: -rnd(40, 120), life: rnd(0.8, 1.5), s: rnd(8, 16), s2: 2, c: i % 2 ? '160,255,200' : '255,230,250' });
      bigFx({ k: 'field', x: p.x, y: p.y, R: 360, col: '120,255,170', life: 0.9, dmg: 40 * m }); G.flash = { c: '170,255,200', t: 0.35 }; FX.shake = Math.max(FX.shake || 0, 0.35); G.banner = { s: window.IS_EN ? 'Royal Herbal Feast!' : '약선 잔치!', t: 1.6, kind: 'win' }; /* 약선 잔치(사용자 11-29): 아군 전원 회복·공격 속도↑, 적에게 독 안개 */ { const UL = HSK('daejanggeum')[1]; for (const a of (G.allies || [])) if (a.hp != null && a.max) a.hp = a.max; for (const cc of G.comps) if (cc.hp != null && cc.max) cc.hp = cc.max; G.bellT = Math.max(G.bellT || 0, 5 + (UL >= 3 ? 2 : 0)); const TP = bigTarget(220); G.zones.push({ x: TP.x, y: TP.y, r: 230 + (UL >= 5 ? 60 : 0), t: 5, life: 5, dps: 14 * m, src: 'hero', tick: 0 }); G.fog = { x: TP.x, y: TP.y, R: 230 + (UL >= 5 ? 60 : 0), t: 5, life: 5, col: '110,220,110' }; } p.invT = Math.max(p.invT, 0); G.tonicT = 6;
    } else if (c.id === 'sadaham') {
      const a0 = -Math.PI / 2; c.dash = { sx: c.x, sy: c.y, tx: c.x, ty: Math.max(160, c.y - 520), t: 0.5, T: 0.5, fn: () => {} }; bigFx({ k: 'crescent', x: c.x, y: c.y - 30, dir: -Math.PI / 2, R: 230, sp: 1100, life: 0.5, col: '255,200,90', dmg: 0 }); sfx('hit'); FX.shake = Math.max(FX.shake || 0, 0.45); G.flash = { c: '255,220,130', t: 0.25 };
      /* 화랑 돌격(사용자 11-29): 화랑 무리와 일직선 돌진 */ { G.banner = { s: window.IS_EN ? 'Hwarang Charge!' : '화랑 돌격!', t: 1.4, kind: 'win' }; const UL = HSK('sadaham')[1], NH = 4 + (UL >= 3 ? 2 : 0); for (let i = 0; i < NH; i++) { const ox = c.x + (i - (NH - 1) / 2) * 46; G.hgGhost = G.hgGhost || []; G.queue.push({ t: i * 0.03, fn: () => { bigFx({ k: 'crescent', x: ox, y: c.y - 30, dir: -Math.PI / 2, R: 120, sp: 1100, life: 0.5, col: '255,210,110', dmg: 0 }); } }); } }
      for (const o of G.enemies) if (Math.abs(o.x - c.x) < 130 && o.y < c.y && o.y > c.y - 560) G.queue.push({ t: (c.y - o.y) / 1040, fn: () => { if (o.dead) return; G.marks.push({ x: o.x, y: o.y - o.hh * 0.5, t: 0.25, life: 0.25, a: rnd(-0.8, 0.8) }); hurtEnemy(o, 120 * m, 'hero', { kb: 30, kx: o.x + rnd(-10, 10), ky: o.y + 20 }); } });
    } else if (c.id === 'kimchungseon') {
      const tg = vis().filter(e => { const ed = EN[e.type]; return ed.range || ed.caster || ed.gun; }).slice(0, 14);
      /* 조총대 일제 사격(사용자 11-29): 조총수 한 줄이 나타나 3연발 일제 사격 */ { const UL = HSK('kimchungseon')[1], NG = 5 + (UL >= 3 ? 1 : 0), ly = p.y + 20; G.banner = { s: window.IS_EN ? 'Musket Volley!' : '조총대 일제 사격!', t: 1.5, kind: 'win' }; for (let i = 0; i < NG; i++) summonAlly('s_gun' in SPR ? 's_gun' : 'zwaegun', p.x + (i - (NG - 1) / 2) * 60, ly, 'ink', 2.2, 0); for (let v = 0; v < 3; v++) G.queue.push({ t: 0.35 + v * 0.42, fn: () => { const vv = vis(); for (let i = 0; i < NG; i++) { const sx = p.x + (i - (NG - 1) / 2) * 60, sy = ly - 50; const pri = vv.filter(e => { const ed = EN[e.type] || {}; return ed.range || ed.caster || ed.gun; }); const o = (pri.length ? pri : vv)[(i + v * 2) % Math.max(1, (pri.length ? pri : vv).length)]; if (!o) continue; G.beams.push({ x1: sx, y1: sy, x2: o.x, y2: o.y - o.hh * 0.5, c: '255,230,170', w: 5, t: 0.12, life: 0.12 }); const ed = EN[o.type] || {}; hurtEnemy(o, (UL >= 5 ? 40 : 32) * m * (ed.range || ed.caster || ed.gun ? 1.6 : 1), 'hero', { kb: 14, kx: sx, ky: sy }); FX.smoke(sx, sy, 2, '220,220,220', 12, 24); FX.flash(sx, sy - 6, 22, '255,220,140', 0.1); /* VFX2-kcs 총구 불꽃 */ } FX.shake = Math.max(FX.shake || 0, 0.3); sfx('gun'); } }); }
      { const T = tg.length ? tg.reduce((s, e) => ({ x: s.x + e.x / tg.length, y: s.y + e.y / tg.length }), { x: 0, y: 0 }) : bigTarget(160), a = Math.atan2(T.y - (c.y - 30), T.x - c.x); bigFx({ k: 'crescent', x: c.x, y: c.y - 30, dir: a, R: 220, sp: 1100, life: 0.65, col: '230,60,60', dmg: 40 * m, bonus: e => { const ed = EN[e.type] || {}; return ed.range || ed.caster || ed.gun ? 1.6 : 1; } }); sfx('hit'); FX.shake = Math.max(FX.shake || 0, 0.45); G.flash = { c: '255,110,110', t: 0.25 }; }
    } else if (c.id === 'imugi') {
      c.soar = 1.6; c.dragonT = 6 * (HSK('imugi')[1] >= 5 ? 2 : 1); G.banner = { s: window.IS_EN ? 'Ascension! The Dragon Wakes' : '승천! 용이 되었다', t: 1.6, kind: 'win' }; { const yy = p.y - 260; G.beams.push({ x1: 40, y1: yy, x2: D.W - 40 /* UI4-ww3 */, y2: yy - 60, c: '140,240,210', w: 46, t: 0.5, life: 0.5 }); for (const o of G.enemies) if (!o.dead && Math.abs((o.y - o.hh * 0.5) - (yy - 30)) < 120) hurtEnemy(o, 60 * m, 'hero', { kb: 20, kx: o.x, ky: o.y - 50 }); FX.shake = Math.max(FX.shake || 0, 0.6); } /* 이무기 승천: 용 변신 + 화면을 가로지르는 용의 숨결(11-29) */ { const T = bigTarget(220); bigFx({ k: 'proj', x: T.x - 220, y: T.y - 680, tx: T.x, ty: T.y, T: 0.55, r: 84, R: 260, col: '120,230,200', dmg: 190 * m, end: b => G.zones.push({ x: b.tx, y: b.ty, r: 220, t: 4, life: 4, dps: 18 * m, src: 'hero', tick: 0 }) }); }
    } else if (c.id === 'gumiho') {
      const tg = vis().filter(e => !e.boss).sort((a, b) => b.hp - a.hp).slice(0, 8);
      /* 천년 여우의 홀림(사용자 11-29): 분홍 안개 안의 좀비들이 자기들끼리 싸운다 */ { const UL = HSK('gumiho')[1], R = 380 + (UL >= 5 ? 80 : 0), dur = 6 + (UL >= 3 ? 1 : 0); let nC = 0; for (const e of G.enemies) { if (e.dead || Math.hypot(e.x - p.x, e.y - (p.y - 120)) > R) continue; if (e.boss || e.nem) { e.vulnUntil = G.t + dur; FX.ring(e.x, e.y - e.hh * 0.5, 60, '255,90,170', 0.6, 8); continue; } if (nC >= 34) continue; nC++; e.charmT = e.elite ? 3 : dur; FX.ring(e.x, e.y, 40, '255,120,190', 0.5, 6); } G.fog = { x: p.x, y: p.y - 120, R, t: 1.4, life: 1.4, col: '255,130,200' }; G.banner = { s: window.IS_EN ? 'Thousand-Year Fox Charm!' : '천년 여우의 홀림!', sub: (window.IS_EN ? 'Charmed: ' : '홀린 좀비 ') + nC, t: 1.6, kind: 'win' }; }
      FX.flash(p.x, p.y - 40, 200, '255,140,200', 0.4); bigFx({ k: 'field', x: p.x, y: p.y, R: 330, col: '255,140,200', life: 0.7, dmg: 55 * m }); G.flash = { c: '255,150,210', t: 0.3 }; FX.shake = Math.max(FX.shake || 0, 0.4); for (const e of tg.slice(0, 6)) { bigFx({ k: 'proj', x: p.x + rnd(-40, 40), y: p.y - 90, tx: e.x, ty: e.y, T: 0.35, r: 22, R: 70, col: '255,120,200', dmg: 12 * m }); } /* 구미호: 여우불 + 홀림 파동(11-29 개편) */
    }
  } };
}
function onScreen(e) { /* WIDE_MAP2: 판 전체가 보여도 기술 범위는 예전 화면 크기(처용 둘레)로 */ const p = G.player; return e.x > p.x - 380 && e.x < p.x + 380 && e.y > p.y - 760 && e.y < p.y + 420; }

/* ---------- 탄 만들기 ---------- */
function shot(o) { if (o.el === undefined) o.el = G.curEl || null; if (o.tdk === undefined) o.tdk = G.tdK || 0; /* TD1-sh */ o.hit = o.hit || []; o.t = 0; o.r = o.r || 8; G.shots.push(o); return o; }
function nearestEnemy(x, y, range, skip) {
  let best = null, bd = range;
  for (const e of G.enemies) { if (e.dead || (skip && skip.indexOf(e) >= 0)) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } }
  return best;
}
function densest(x, y, range) {
  let best = null, bn = -1;
  const es = G.enemies;
  for (let i = 0; i < Math.min(es.length, 40); i++) { const e = es[(i * 7 + (G.t * 10 | 0)) % es.length]; if (Math.hypot(e.x - x, e.y - y) > range) continue; let n = 0; for (const o of es) if (Math.abs(o.x - e.x) < 80 && Math.abs(o.y - e.y) < 80) n++; if (n > bn) { bn = n; best = e; } }
  return best;
}
function chainLightning(x, y, first, dmg, n, col, src) {
  const pts = [{ x, y }], used = [];
  let cur = first;
  while (cur && used.length < n) { used.push(cur); pts.push({ x: cur.x, y: cur.y - cur.hh * 0.5 }); hurtEnemy(cur, dmg, src); FX.hit(cur.x, cur.y - cur.hh * 0.5, col, true); dmg *= 0.8; cur = nearestEnemy(cur.x, cur.y, 140, used); }
  FX.bolt(pts, col, 0.22, 1); sfx('zap', 0.6);
}

/* ---------- 갱신 ---------- */
function update(a0, a1, a2, a3) { return KZPF.on ? __kzT('update', update__k, this, [a0, a1, a2, a3]) : update__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function update__k(dtr) {
  if (G.cutin && (cutinOff() || (G.lastCut && G.lastCut.who === G.cutin.who && G.t - G.lastCut.t < 6 && G.cutin.t >= G.cutin.life - 0.001))) { const f = G.cutin.fn; G.lastCut = { who: G.cutin.who, t: G.t }; G.cutin = null; f(); }
  if (G.cutin) { if (G.cutin.t >= G.cutin.life - 0.001) G.lastCut = { who: G.cutin.who, t: G.t }; G.cutin.t -= dtr; if (G.cutin.t <= 0) { const f = G.cutin.fn; G.cutin = null; f(); } FX.update(dtr * 0.15); return; }
  if (G.freezeT > 0) { G.freezeT -= dtr; return; }
  if (!G.obj) objInit();
  G.pairT = (G.pairT || 0) - dtr; if (G.pairT <= 0) { G.pairT = 0.5; checkPairs(); }
  if (G.crisisT > 0) G.crisisT -= dtr;
  let dt = dtr * (G.speed2 ? 2 : 1);
  if (G.slowmo > 0) { G.slowmo -= dtr; dt = dtr * 0.35; }
  if (G.ship) { G.ship.t -= dt; if (G.ship.t <= 0) G.ship = null; }
  if (G.tonicT > 0) G.tonicT -= dt;
  G.t += dt;
  FX.update(dt);
  if (!G.__bqI) { /* BQ1 화면 가운데 알림 줄 세우기 */ G.__bqI = 1; let bc = G.banner || null, tc = G.title || null; const q = []; const tBusy = () => tc && tc.t > 0.25 && (tc.big || tc.sub); Object.defineProperty(G, 'banner', { configurable: true, get() { return bc; }, set(v) { if (!v) { bc = null; return; } if (v.kind === 'boss' || v.urgent) { bc = v; return; } if (!bc && !tBusy()) { bc = v; return; } if (bc && bc.s === v.s) return; if (q.length < 3 && !q.some(o => o.s === v.s)) q.push(v); } }); Object.defineProperty(G, 'title', { configurable: true, get() { return tc; }, set(v) { tc = v; if (v && (v.big || G.phase === 'win' || G.phase === 'lose')) { bc = null; q.length = 0; } } }); G.__bqN = () => { if (!bc && q.length && !tBusy()) bc = q.shift(); }; } if (!G.__bn2) { /* BN2 띠 분류 */ G.__bn2 = 1; const d0 = Object.getOwnPropertyDescriptor(G, 'banner'); if (d0 && d0.set) Object.defineProperty(G, 'banner', { configurable: true, get() { return d0.get(); }, set(v) { if (v && !v.__c) { v.__c = 1; const c = bnCls(v); if (c === 'ult') { (G.ultT = G.ultT || []).push({ s: v.s, who: G.__ultWho, t: 1.0 }); if (G.ultT.length > 3) G.ultT.shift(); return; } if (c === 'info') { bnToast(v); return; } v.t = Math.min(v.t || 1.6, v.kind === 'boss' ? 2.0 : 1.6); v.t0 = v.t; } d0.set(v); } }); }
  if (G.banner) { G.banner.t -= dtr; if (G.banner.t <= 0) G.banner = null; } if (G.__bqN) G.__bqN(); if (G.ultT) { for (const u of G.ultT) u.t -= dtr; G.ultT = G.ultT.filter(u => u.t > 0); } bnToastUpd(dtr); /* BN2 */
  if (G.forgeT > 0) G.forgeT -= dtr;   /* 담금질 */ if (G.bossCam) { G.bossCam.t -= dtr; if (G.bossCam.t <= 0) G.bossCam = null; } if (G.bossDim > 0) G.bossDim -= dtr; if (G.nemVig > 0) G.nemVig -= dtr;
  if (G.title) { G.title.t -= dtr * (G.title.big ? 1 : 1.7); if (G.title.t <= 0) G.title = null; } ui2NQ(dtr); /* UI2-nq */
  if (G.bubble) { if (G.bubble.t > 3) G.bubble.t = 3; G.bubble.t -= dtr; if (G.bubble.t <= 0) G.bubble = null; }
  if (G.u5sk > 0) G.u5sk -= dtr; /* UI5-sk */ if (G.flash) { G.flash.t -= dtr; if (G.flash.t <= 0) G.flash = null; }
  if (G.hurtV > 0) G.hurtV = Math.max(0, G.hurtV - dtr * 2.2); if (G.kickY) G.kickY = Math.abs(G.kickY) < 0.3 ? 0 : -G.kickY * Math.max(0, 1 - dtr * 14); if (G.kickX) G.kickX = Math.abs(G.kickX) < 0.3 ? 0 : -G.kickX * Math.max(0, 1 - dtr * 14); if (G.punch > 0) G.punch = Math.max(0, G.punch - dtr * 5);   /* FEEL1-kick2 */
  G.bubbleCd -= dt; G.alertT -= dt;
  for (const q of G.queue) q.t -= dt;
  const due = G.queue.filter(q => q.t <= 0); G.queue = G.queue.filter(q => q.t > 0); for (const q of due) { G.curEl = q.el || null; G.tdK = q.tdk || 0; /* TD1-q */ q.fn(); } G.curEl = null; G.tdK = 0;
  for (const c of G.corpses) c.t += dt; G.corpses = G.corpses.filter(c => c.t < (c.hasDie ? c.life : 0.75)); /* MOT1e2 */
  for (const b of G.beams) b.t -= dt; G.beams = G.beams.filter(b => b.t > 0);
  for (const t of G.turrets) { if (t.rise > 0) t.rise -= dt; if (t.crewA) for (let i = 0; i < t.crewA.length; i++) if (t.crewA[i] > 0) t.crewA[i] -= dt; }
  const vw = W / zoom, vh = VH / zoom;
  WD.ambient(WORLD.T, dt, { x0: camX, x1: camX + vw, y0: camY, y1: camY + vh });
  /* 불 소품 */
  for (const f of WORLD.fires) if (Math.random() < dt * 14 * f.s) FX.ember(f.x, f.y - 10, Math.random() < 0.5 ? '255,140,40' : '255,200,90', 1, 90);

  if (G.phase === 'dawn') {
    G.dawnT -= dt;
    collectAll(dt);
    if (G.dawnT <= 0) {
      let inc = 0; for (const t of G.turrets) if (TUR[t.type].income) inc += TUR[t.type].income * t.lv * (pairOn('p_dok') ? 2 : 1);
      if (G.log) G.log.nights.push(logSnap('dawn', { inc: 95 + G.night * 28 + inc }));
      G.gold += Math.round((95 + G.night * 28 + inc) * (G.trT && G.trT.gold || 1)); /* RPR1-dawn 새벽 수리는 enterDay 에서 절반만 */
      G.night++;
      if (G.obj && G.obj.beacon && G.obj.beacon.hp > 0) { G.obj.beacon.hp = Math.min(G.obj.beacon.max, G.obj.beacon.hp + G.obj.beacon.max * 0.5); G.obj.bwarn = 0; }
      if (G.mode === 'endless' && G.cfg && G.cfg.en && G.night >= G.nights.length) { G.nights.push(mdEnNight(G.night, G.cfg.__enB || G.nights[0], G.C)); if (G.night % 3 === 0) G.pendingLv++; }   /* MD1-dawn 다음 밤 만들기 + 3밤마다 기술 고르기 */
      if (G.mode === 'endless' && G.night >= G.nights.length) { const L = G.nights[G.nights.length - 1]; G.nights.push(Object.assign({}, L, { name: (G.night + 1) + '번째 밤', hp: L.hp * 1.22, rate: [L.rate[0] * 1.08, L.rate[1] * 1.08], kind: G.night % 3 === 2 ? 'boss' : 'elite', boss: G.night % 3 === 2 ? pick(['mujang', 'zbear', 'ztiger', 'zox']) : null, elites: [0.45] })); }
      if (G.night >= G.nights.length) return endGame(true);
      startDay();
    }
    return;
  }
  if (G.mode === 'arena' && G.phase === 'day') { startNight(); return; }
  if (G.phase === 'day') { movePlayer(dt); moveComps(dt); buildUI(); collectAll(dt); solDay(dt); /* SOL5g */ return; }
  if (G.phase === 'win' || G.phase === 'lose') { G.endT -= dtr; if (G.endT <= 0 && !G.ended) finish(); return; }
  if (!isNight()) return;

  const N = curN(), p = G.player, sh = G.shrine;
  G.time += dt * tdRushK(); /* TD1-rush 봉수 */
  G.gtT = (G.gtT || 0) + dt;   /* AD4 싸운 시간(게임 시간, x2 배속 포함) */
  if (G.bossRef && G.bossRef !== G.__bL5 && G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure') { G.__bL5 = G.bossRef; const dps5 = Object.values(G.dmg || {}).reduce((s, v) => s + (+v || 0), 0) / Math.max(1, G.gtT || 1), r = G.bossRef.max / Math.max(1, dps5); G.bossR = Math.max(G.bossR || 0, r); G.bossLim = Math.max(G.bossLim || 0, Math.min(30, Math.max(12, Math.round(1.5 * Math.pow(r, 1))))); }   /* AD5 우두머리 시간: 별 3 우두머리 처치 시간을 우두머리 체력 / 그 판 지금까지 초당 피해(r초)에 비례해 12~30초 */
  tdSkTick(dt); /* TD1-sk */ G.ult = Math.max(0, G.ult - dt); G.cult = Math.max(0, G.cult - dt); for (const hc of G.comps) { if (hc.cult == null) hc.cult = 18; hc.cult = Math.max(0, hc.cult - dt); } /* 영웅마다 궁극기 쿨타임 따로(사용자 11-29) */

  /* 등장 */
  const prog = Math.min(1, G.time / N.dur);
  const bossAlive = G.bossRef && !G.bossRef.dead;
  const rate = G.time > N.dur ? (bossAlive && !G.nem ? 1.2 : 0) :   /* 숙적과 1:1 — 숙적이 있는 동안 일반 몹 생성 멈춤(11-28) */ N.rate[0] + (N.rate[1] - N.rate[0]) * prog;
  if (N.elites && G.eliteIdx < N.elites.length && prog >= N.elites[G.eliteIdx]) { G.eliteIdx++; if (N.boss) { spawnBig(N.boss, true); G.bossOut = true; } else spawnBig(N.eliteType, false); }
  if (G.enemies.length < hordeCap()) { G.spawnAcc += rate * dt * tdRushK() /* TD1-rush2 */ * hordeK(prog, N) * (G.bossRef && !G.bossRef.dead ? 0.65 : 1);   /* 우두머리 결투 중엔 졸개를 줄여 결투에 집중, 후반 늘어짐 완화 */ while (G.spawnAcc >= 1) { G.spawnAcc -= 1; spawnWave(); } }

  movePlayer(dt); moveComps(dt);
  playerAttack(dt);
  { const preT = Object.assign({}, G.skT); skills(dt); skPost(preT); } tagEl(); tagIco(); G.curEl = null; G.curIco = null;
  turrets(dt); tagEl(); G.curEl = null;
  guards(dt);
  comps(dt); tagEl(); G.curEl = null;
  updShots(dt);
  updAllies(dt);
  updGadgets(dt);
  enemies(dt);
  updZones(dt);
  collectAll(dt);

  objUpdate(dt);
  if (pairOn('p_won')) { G.wonT = (G.wonT || 0) - dt; if (G.wonT <= 0) { G.wonT = 20; G.shShield = sh.max * 0.15; FX.ring(sh.x, sh.y - 40, 150, '255,215,110', 0.6, 10); } }
  { const k = sh.hp / sh.max; if (k < 0.3 && !G.sh30) { G.sh30 = 1; G.queue.push({ t: 0.6, fn: () => heroSay(2) }); } if (k < 0.5 && !G.sh50) { G.sh50 = 1; G.crisisT = 2.5; G.banner = { s: '사당 내구도 절반!', t: 2, kind: 'boss' }; sfx('warn'); vib([100, 60, 100]); FX.shake = 0.35; } if (k < 0.25 && !G.sh25) { G.sh25 = 1; G.crisisT = 3.5; G.banner = { s: '사당이 무너지기 직전!', t: 2.4, kind: 'boss' }; sfx('warn'); vib([150, 80, 150, 80, 250]); FX.shake = 0.6; } }
  if (p.hp <= 0 && pairOn('p_dae') && !G.daeRez) { G.daeRez = 1; p.hp = p.max * 0.5; p.invT = 2.5; p.rezT = 1.7; p.__rzF = 0; /* MOT2b 부활 몸짓 */ FX.ring(p.x, p.y, 160, '160,255,180', 0.8, 14); G.banner = { s: '대장금의 탕약! 처용이 일어섰다', t: 2.2, kind: 'win' }; vib([60, 40, 60]); }
  if (G.obj && G.obj.beacon && G.obj.beacon.hp <= 0) { G.loseWhy = '봉화대가 무너졌다'; return endGame(false); }
  if (p.max && !G.ended) { const pr = Math.max(0, p.hp) / p.max, sr = sh.max ? Math.max(0, sh.hp) / sh.max : 1; G.pMin = Math.min(G.pMin == null ? 1 : G.pMin, pr); G.sMin = Math.min(G.sMin == null ? 1 : G.sMin, sr); } if (G.bossRef) { if (G.bossRef !== G.__bR) { G.__bR = G.bossRef; G.__bA = G.gtT || 0; } if (G.bossRef.dead && G.__bR.__kt == null) { G.__bR.__kt = (G.gtT || 0) - G.__bA; G.bossKT = Math.max(G.bossKT || 0, G.__bR.__kt); } }   /* AD4 별 기록: 처용·사당 가장 낮은 체력, 우두머리 나온 뒤 쓰러뜨리기까지 걸린 시간(별 3개 도전) */
  if (sh.hp <= 0 || p.hp <= 0) { if (!G.loseWhy) G.loseWhy = sh.hp <= 0 ? (window.IS_EN ? 'The shrine fell' : '사당이 무너졌다') : (window.IS_EN ? 'Cheoyong fell' : '처용이 쓰러졌다') + (G.nem ? '·숙적' : G.bossRef && !G.bossRef.dead ? '·우두머리' : ''); return endGame(false); }
  if (G.mode === 'arena') { arenaTick(); if (G.arFoe && G.arFoe.dead) { G.title = null; G.banner = { s: '결투 승리!', t: 2, kind: 'win' }; return endGame(true); } if (G.time >= N.dur) { G.loseWhy = '시간 안에 이기지 못했다'; return endGame(false); } }
  const NEMC = (G.mode || 'adventure') === 'adventure' && (!G.nm || nemA()) && !(G.cfg && G.cfg.wbBoss) && G.night === G.nights.length - 1 ? NEM_CH[G.ch] : mdNemC(); /*MD1-nem 무한의 밤 10밤마다 숙적*/
  if (NEMC && !G.nemDone && !G.nem && G.time >= N.dur && !bossAlive && (!N.boss || G.bossOut)) spawnNem(NEMC);
  nemTick(dt); finalTick(dt); if (G.ft1) ft1Tick(); /* FT1-tick */ surTick(dt); /* SUR1-tick */
  if (G.time >= N.dur && !(N.boss && (!G.bossOut || bossAlive)) && !(NEMC && !G.nemDone)) {
    for (const e of G.enemies) { FX.p({ kind: 'glow', x: e.x, y: e.y - 20, life: 0.5, s: 40, s2: 4, c: '255,230,160' }); FX.ember(e.x, e.y - 10, '255,230,160', 4, 120); }
    G.kills += G.enemies.length; G.enemies = []; clearCombat();
    G.phase = 'dawn'; G.dawnT = 2.2; joy.on = false; G.bossRef = null;
    G.title = { s: '동이 튼다', sub: '보상 엽전 +' + (70 + G.night * 15), t: 2 };
  }
}

/* MR1·CH1 막 규칙 (12-04): 9막 거울 — 밤마다 잠깐 좌우가 뒤집힘(테두리 거울빛으로 알림). 10막 세계 조각 — 다른 막의 적이 균열에서 섞여 나옴 */
function actRuleTick(dt) {
  if (!G || !G.C) return; const night = G.phase === 'night';
  if (G.C.rule === 'mirror') { const tt = (G.time || 0) % 26, on = night && (G.time || 0) > 10 && tt > 18 && tt < 23.5; if (on && !(G.mirT > 0)) { G.banner = { s: window.IS_EN ? 'The mirror Joseon flips! Left and right are swapped' : '거울 속 조선이 뒤집힌다! 좌우가 바뀐다', t: 1.8, kind: 'boss' }; try { sfx('zap', 0.6); } catch (e) {} } G.mirWarn = night && (G.time || 0) > 10 && tt > 16.3 && tt <= 18; G.mirT = on ? 1 : 0; return; }
  G.mirT = 0; G.mirWarn = false;
  if ((G.C.act | 0) === 10 && night && !G.bossOut && (G.chN !== G.night ? G.time > 8 : G.time - G.chT > 30)) { G.chN = G.night; G.chT = G.time; try { const D2 = window.JZD, a = 3 + ((Math.random() * 7) | 0), L = D2 && D2.actC ? D2.actC(a) : null, pool = (L && L[0] && L[0].pool) || [], ks = [pool[pool.length - 1], pool[(Math.random() * pool.length) | 0]].filter(k => k && EN[k] && !EN[k].boss); if (!ks.length) return; const x = LANE_X[(Math.random() * LANE_X.length) | 0] + rnd(-60, 60), y = Math.max(camTop() + 120, WALL_Y - 640); G.banner = { s: window.IS_EN ? 'A shard of the lands you crossed drifts in: Act ' + a : '지나온 땅의 조각이 떠오른다! ' + a + '막의 적이 섞여든다', t: 1.8, kind: 'boss' }; if (FX.vfx) { FX.vfx('vfx_ring', x, y, 150, 0.7, 0); FX.vfx('vfx_soul', x, y - 20, 120, 0.6); } FX.ring(x, y, 90, '200,140,255', 0.6, 7); FX.shake = Math.max(FX.shake || 0, 0.2); const cnt = G.low ? 3 : 4; for (let i = 0; i < cnt; i++) G.queue.push({ t: 0.25 + i * 0.18, fn: () => { if (!G || G.phase !== 'night') return; const e = spawnEnemy(ks[i % ks.length], x + rnd(-50, 50), y + rnd(-30, 30), { rise: true }); if (e && D2.VARIANT && D2.VARIANT[a]) e.vtf = D2.VARIANT[a].tf; } }); } catch (e) {} }
}
function movePlayer(dt) {
  const p = G.player, sh = G.shrine; bpUpd(dt); /* BP1 */
  let mx = 0, my = 0;
  if (keys.ArrowLeft || keys.a) mx -= 1; if (keys.ArrowRight || keys.d) mx += 1;
  if (keys.ArrowUp || keys.w) my -= 1; if (keys.ArrowDown || keys.s) my += 1;
  /* MR1 */ actRuleTick(dt); if (G.mirT > 0) mx = -mx; if (joy.on) { mx = joy.dx * (G.mirT > 0 ? -1 : 1); my = joy.dy; }
  else if (G.auto && isNight()) {
    /* 자동: 가까운 적은 피하고, 무리가 많은 쪽을 향해 성벽 앞을 오간다 */
    let ax = 0, ay = 0;
    for (const e of G.enemies) { const rr = e.boss ? 230 : e.elite ? 170 : 130, d = Math.hypot(e.x - p.x, e.y - p.y) || 1; if (d < rr) { const w = (rr - d) * (e.boss || e.elite ? 1.6 : 1); ax -= (e.x - p.x) / d * w; ay -= (e.y - p.y) / d * w; } }
    /* 11-28 자동 개선: 예고 고리·장판은 피하고, 체력 30% 아래면 사당 쪽으로 물러난다(사람처럼) */
    for (const e of G.enemies) if (((e.tele > 0 && e.ca != null && !e.bpP /* BP1 */) || (e.chAim > 0 && e.ca2 != null)) && !e.dead) { const A2 = e.chAim > 0 ? e.ca2 : e.ca, cx = Math.cos(A2), cy = Math.sin(A2), rx = p.x - e.x, ry = p.y - e.y, along = rx * cx + ry * cy, side = -rx * cy + ry * cx; if (along > -30 && along < 420 && Math.abs(side) < e.r + 60) { const sg = side >= 0 ? 1 : -1; ax += -cy * sg * 900; ay += cx * sg * 900; } }   /* BF2 자동: 돌진선 피하기 */
    for (const z of (G.tele || []).concat(G.pzs || [])) { const d = Math.hypot(z.x - p.x, (z.y - p.y) / 0.62) || 1, R = (z.r || 60) + 50; if (d < R) { ax -= (z.x - p.x) / d * (R - d) * 4; ay -= (z.y - p.y) / d * (R - d) * 4; } } { const bq = bpAuto(p); ax += bq[0]; ay += bq[1]; } /* BP1 자동 회피 약 70% */
    const low = p.hp < p.max * 0.3; let near = null, nd = 360; if (!low) for (const e of G.enemies) { if (e.fly) continue; const d = Math.hypot(e.x - sh.x, e.y - sh.y); if (d < nd) { nd = d; near = e; } }   /* 사당에 붙은 적이 있으면 그쪽부터 막는다 */
    const tg = low ? null : near || densest(p.x, p.y, 600);
    const hx = low ? sh.x : tg ? clamp(tg.x, CX - 400, CX + 400) : CX, hy = low ? sh.y - 170 : near ? near.y - 70 : WALL_Y - 150;
    ax += (hx - p.x) * 0.6; ay += (hy - p.y) * 0.6;
    const l = Math.hypot(ax, ay); if (l > 20) { mx = ax / l; my = ay / l; }
  }
  const ml = Math.hypot(mx, my);
  p.moving = ml > 0.05;
  { const kk = ml > 0.05 ? Math.min(1, ml) / ml : 0, A = Math.min(1, dt * (M3.on ? (ml > 0.05 ? M3.ACC : M3.DEC) : (ml > 0.05 ? 16 : 22))); /* MOT3-acc */ p.vx = (p.vx || 0) + (mx * kk * p.sp - (p.vx || 0)) * A; p.vy = (p.vy || 0) + (my * kk * p.sp - (p.vy || 0)) * A; if (!p.moving && Math.hypot(p.vx, p.vy) > 6) { p.x += p.vx * dt; p.y += p.vy * dt; } }   /* 손맛(11-30): 출발·멈춤 가속 곡선 */
  if (p.moving) { p.x += p.vx * dt; p.y += p.vy * dt; p.mdir = Math.atan2(my, mx); if (Math.abs(mx) > 0.1 && !p.aimT) p.flip = mx < 0; if (!M3.on /* MOT3-dust0 */ && Math.random() < dt * 8) FX.p({ kind: 'smoke', x: p.x + rnd(-6, 6), y: p.y + 4, vx: rnd(-10, 10), vy: -10, life: 0.6, s: 6, s2: 14, c: WORLD.T.snowy ? '240,245,255' : '190,170,130', rot: 0, vr: 0 }); }
  p.x = clamp(p.x, 50, WW - 50); p.y = clamp(p.y, 60, H - 90);
  const ds = Math.hypot(p.x - sh.x, p.y - sh.y);
  if (ds < sh.r + p.r + 20) { const k = (sh.r + p.r + 20) / (ds || 1); p.x = sh.x + (p.x - sh.x) * k; p.y = sh.y + (p.y - sh.y) * k; }
  if (fxN('regen') && isNight()) { G.regenT = (G.regenT || 0) + dt; if (G.regenT > 5) { G.regenT = 0; p.hp = Math.min(p.max, p.hp + p.max * 0.03); } }
  p.hitT -= dt; sh.hitT -= dt; p.invT -= dt; p.recoil = Math.max(0, p.recoil - dt * 6); p.muzzle -= dt; if (p.aimT > 0) p.aimT -= dt; else p.aimT = 0;
}
/* 영웅 판단(AI): 처용 곁에 붙어 있지 않고 스스로 적을 찾아 싸운다.
   근거리는 파고들고, 원거리는 알맞은 거리를 지키며 옆으로 돌고, 너무 가까우면 물러난다.
   처용에게서 너무 멀어지면 돌아오고, 싸울 적이 없으면 처용 주변을 지킨다. */
const AIP = { bari: { want: 230 }, jeonwoochi: { want: 200 }, samyeong: { want: 45, melee: 1 }, sadaham: { want: 45, melee: 1 }, kimchungseon: { want: 40, melee: 1, assassin: 1 }, daejanggeum: { want: 230 }, imugi: { want: 190 }, eulji: { want: 50, melee: 1 }, dokkaebi: { want: 150 }, haetae: { want: 110 }, honggildong: { want: 190 }, wonhyo: { want: 210 }, gangamchan: { want: 240 }, gumiho: { want: 250 }, yisunsin: { want: 280 }, samjoko: { want: 290 } };
/* 소환 아군: soul(바리 혼령), ink(전우치 먹물 병사), monk(사명 승병) */
function summonAlly(spr, x, y, style, life, dps) { if (!G.allies) G.allies = []; if (G.allies.length > 24) return; G.allies.push({ spr, x, y, style, t: life, life, dps, cd: 0, fdir: -Math.PI / 2, mv: false }); FX.ring(x, y, 40, style === 'ink' ? '40,40,60' : style === 'monk' ? '255,200,100' : '150,210,255', 0.4, 5); }
function spawnSoldier(home, type) {
  if (!G.allies) G.allies = [];
  const S = D.SOLDIER[type], k = 1 + 0.35 * (home.lv - 1) + (home.lv >= 5 ? 0.5 : 0), atk = atkMul();
  const slot = G.allies.filter(a => a.style === 'soldier').length;
  const li = slot % LANE_X.length, row = Math.floor(slot / LANE_X.length), lp = D.lanePt(LANE_X[li], clamp((WALL_Y - 200 - row * 30 + 40) / (WALL_Y + 40), 0.3, 0.95), li);
  const rx = clamp(lp.x + ((slot * 37) % 70) - 35, 60, WW - 60), ry = lp.y + rnd(-12, 12);
  home.solN = (home.solN || 0) + 1; /* SOL5a: 문에서 걸어 나옴 */ G.allies.push({ spr: type, type, style: 'soldier', home, sid: home.solN, outT: 0.7, x: home.x, y: home.y + 8, rx, ry, hp: S.hp * k, max: S.hp * k, r: 12, k, atkM: atk, t: 1e9, life: 1e9, cd: rnd(0, 0.5), fdir: -Math.PI / 2, mv: false, elite: home.lv >= 5 });
  FX.smoke(home.x, home.y, 4, '200,190,170', 14, 30); FX.ring(home.x, home.y, 50, '255,230,160', 0.4, 5);
}
/* SOL5b(사용자 11-30): 적이 없을 때만 병영 앞(또는 처용 곁) 진형에서 대기 — 성벽 앞에 몰리지 않게 */
function solIdle(a) { const h = a.home, live = h && G.turrets.includes(h), P = G.player, i = (a.sid || 1) - 1, ang = i * 2.39996, R = 44 + 26 * Math.sqrt(i + 1); let x, y; if (live) { x = h.x + Math.cos(ang) * R * 1.25; y = h.y + 10 + Math.sin(ang) * R * 0.45; } else { x = P.x + Math.cos(ang) * (60 + R * 0.6); y = P.y + 50 + Math.sin(ang) * R * 0.4; } if (G.wallLv && Math.abs(y - WALL_Y) < 110) y = (live ? h.y : P.y) < WALL_Y ? WALL_Y - 110 - (i % 3) * 30 : WALL_Y + 110 + (i % 3) * 30; if (live && Math.abs(x - h.x) < 75 && Math.abs(y - h.y) < 70) x = h.x + (x < h.x ? -75 : 75); /* HGD8g 한 줄로 겹쳐 병영을 가리지 않게 */ return { x: clamp(x, 60, WW - 60), y }; }
/* SOL5b: 쓰러진 만큼 병영이 한 명씩 자동 보충 (낮·밤, 엽전 없음). 병영 위에 생산 막대 */
function solProd(t, d, dt) { const lv = t.lv, cap = 2 + Math.floor(lv * 1.5) + (G.setBarracks || 0), mine = (G.allies || []).filter(a => a.style === 'soldier' && a.home === t).length, all = (G.allies || []).filter(a => a.style === 'soldier').length, PT = solPT(lv); if (mine < cap && all < soldierMax()) { t.solQ = (t.solQ || 0) + dt; t.solP = Math.min(1, t.solQ / PT); if (t.solQ >= PT) { t.solQ = 0; t.solP = 0; const types = Object.keys(D.SOLDIER).filter(k => D.SOLDIER[k].unlock <= lv); spawnSoldier(t, pick(types)); FX.num(t.x, t.y - 96, '+1', false, '#bfe8ff'); } } else { t.solQ = 0; t.solP = 0; } }
function solPT(lv) { return Math.max(2, 4.2 - 0.4 * lv); }
function solDay(dt) { for (const t of G.turrets) { const d = TUR[t.type]; if (d && d.kind === 'barracks' && !(t.seal > 0)) solProd(t, d, dt); } if (G.allies) for (const a of G.allies) if (a.style === 'soldier') updSoldier(a, dt); }
function kimK(e) { if (!pairOn('p_kim') || !e || e.kimHit) return 1; e.kimHit = 1; e.slashT = 0.22; e.slashA = -0.6; FX.hit(e.x, e.y - e.hh * 0.5, '255,90,106', 1); /* HEAD1-amb '기습!' 글자 대신 베기 섬광 */ return 3; }
/* 장영실 화포 장치 + 자격루 종 */
function updGadgets(a0, a1, a2, a3) { return KZPF.on ? __kzT('updGadgets', updGadgets__k, this, [a0, a1, a2, a3]) : updGadgets__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function updGadgets__k(dt) {
  if (G.kwall) { G.kwall.t -= dt; const K = G.kwall; if (G.eshots) G.eshots = G.eshots.filter(s => !(Math.abs(s.x - K.x) < K.w / 2 && Math.abs(s.y - K.y) < 34)); if (K.t <= 0) G.kwall = null; } if (G.wingShips) { G.wingShips.t -= dt; if (G.wingShips.t <= 0) G.wingShips = null; }
  if (G.sunT > 0) G.sunT -= dt; if (G.torrent) { G.torrent.t -= dt; if (G.torrent.t <= 0) G.torrent = null; } for (const c of G.comps) { if (c.dragonT > 0) c.dragonT -= dt; if (c.id === 'honggildong' && c.active) { hgCloneAI(c, dt); for (const o of hgClones(c)) for (const e of G.enemies) { if (e.dead || e.boss || e.charmT > 0) continue; const dx = o.x - e.x, dy = o.y - e.y, dd = Math.hypot(dx, dy); if (dd < 170 && dd > 20) { e.x += dx / dd * 38 * dt; e.y += dy / dd * 20 * dt; e.slowT = Math.max(e.slowT || 0, 0.15); } } } } /* 홍길동 분신 미끼: 가까운 적을 끌어 모은다 */
  if (G.fog) { G.fog.t -= dt; if (G.fog.t <= 0) G.fog = null; } if (G.hgGhost) { for (const o of G.hgGhost) o.t -= dt; G.hgGhost = G.hgGhost.filter(o => o.t > 0); }
  if (G.bellT > 0) { G.bellT -= dt; const x = dt * 0.6; G.player.cd -= x; for (const c of G.comps) c.cd -= x; for (const t of G.turrets) t.cd -= x * 0.5; if (Math.random() < dt * 6) FX.p({ kind: 'glow', x: G.player.x + rnd(-30, 30), y: G.player.y - rnd(20, 90), vy: -40, life: 0.6, s: 6, s2: 2, c: '180,220,255' }); }
  if (!G.gadgets) return;
  for (const g of G.gadgets) { if (g.t <= 0) continue; if (g.born > 0) { g.born -= dt; if (g.born <= 0) { g.land = 0.22; FX.ring(g.x, g.y, 64, '210,185,140', 0.35, 5); FX.debris(g.x, g.y, 7, '#5a4028', 170); FX.smoke(g.x, g.y, 4, '190,170,140', 14, 18); FX.shake = Math.max(FX.shake || 0, 0.1); } continue; } if (g.land > 0) g.land -= dt; g.t -= dt; g.cd -= dt; const e = nearestEnemy(g.x, g.y, 380); if (e) g.a = Math.atan2(e.y - e.hh * 0.5 - (g.y - 26), e.x - g.x);
    if (e && g.cd <= 0) { g.cd = 0.45 / (g.rk || 1); g.fire = 0.1; { const GH = (HOV.player || 150) * 0.55 * (g.big || 1), fx0 = g.x + Math.cos(g.a) * GH * 0.32, fy0 = g.y - GH * 0.5 + Math.sin(g.a) * GH * 0.14; shot({ kind: 'tracer', x: fx0, y: fy0, vx: Math.cos(g.a) * 1000, vy: Math.sin(g.a) * 1000, dmg: g.dm, pierce: 0, life: 0.6, src: 'hero', r: 9 }); FX.p({ kind: 'glow', x: fx0, y: fy0, life: 0.1, s: 30, s2: 8, c: '255,190,90', hard: 1 }); } if (Math.random() < 0.4) sfx('gun', 0.25); }
    if (g.fire > 0) g.fire -= dt; if (g.t < 0.45 && !g.sinkFx) { g.sinkFx = 1; FX.smoke(g.x, g.y, 5, '170,150,120', 14, 22); FX.debris(g.x, g.y, 4, '#5a4028', 110); } }
  G.gadgets = G.gadgets.filter(g => g.t > 0);
}
let HGM = null; /* HGD8 분신 푸른 잔상: drawCompBody 가 이 색 모드로 그림 */ function hgdBorn(c, o) { /* HGD8 분신이 생길 때: 홍길동 곁에서 술법 자세 + 푸른 연기·부적 빛 */ if (!o) return; o.bt = G.t; FX.smoke(o.x, o.y - 30, 4, '170,200,255', 14, 30); FX.ring(o.x, o.y - 6, 46, '140,200,255', 0.35, 4); FX.p({ kind: 'glow', x: o.x, y: o.y - 50, life: 0.35, s: 30, s2: 4, c: '150,210,255' }); FX.p({ kind: 'glow', x: c.x, y: c.y - 70, life: 0.3, s: 22, s2: 3, c: '255,230,150' }); if (!(c.fire > 0)) { c.fire = 0.3; c.atkK = 'atk'; } } function hgdDraw(c, C, o, a0) { /* HGD8 분신 = 홍길동 본인 그림(같은 동작) 반투명 + 푸른 잔상 테두리 */ const b = o.bt != null ? Math.max(0, 0.4 - (G.t - o.bt)) : 0; const a = (a0 != null ? a0 : 0.55 + (o.fireT > 0 ? 0.2 : 0)) * (1 - b / 0.4 * 0.7) * (o.T != null && o.T < HGK.fade ? Math.max(0, o.T / HGK.fade) : 1); /* HGD9e */ if (o.mv) drawCompBody(c, C, o.x - Math.cos(o.fdir) * 14, o.y - Math.sin(o.fdir) * 8, 0.18); HGM = 'ice'; drawCompBody(c, C, o.x - 3, o.y - 1, a * 0.55); drawCompBody(c, C, o.x + 3, o.y - 1, a * 0.55); HGM = null; drawCompBody(c, C, o.x, o.y, a); } function hgdClear() { /* HGD8 밤이 끝나면(새벽·승리) 분신·기술 효과·소환 아군을 연기처럼 정리, 병영 병사는 사라진 적을 잊음 */ if (!G) return; for (const c of (G.comps || [])) if (c.clo && c.clo.length) { for (const o of c.clo) { FX.smoke(o.x, o.y - 30, 6, '170,200,255', 16, 34); FX.ring(o.x, o.y - 10, 50, '150,200,255', 0.4, 4); } c.clo = []; c.cl = 2; } for (const c of (G.comps || [])) c.hgLock = 0; /* HGD9f */ if (G.hgGhost && G.hgGhost.length) { for (const o of G.hgGhost) FX.smoke(o.x, o.y - 30, 4, '170,200,255', 14, 30); G.hgGhost = []; } if (G.emb && G.emb.length) { for (const e of G.emb) if (!e.seg && !e.stamp && e.x != null && !e.cast) FX.smoke(e.x, e.y - 20, 4, '255,210,150', 16, 36); G.emb = []; } G.fog = null; G.torrent = null; if (G.allies) G.allies = G.allies.filter(a => { if (a.style === 'soldier') { a.tg = null; a.atk = 0; return true; } FX.smoke(a.x, a.y - 30, 5, '200,200,220', 14, 30); return false; }); }
function hgClones(c) { if (G.phase !== 'night' && G.phase !== 'level' && G.phase !== 'guard') return (c.clo = []); /* HGD1b HGD9n 카드 고르는 동안은 분신 그대로 */ if (!c.clo) c.clo = []; return c.clo; } /* HGD9b 분신은 큰 기술(hgSummon)로만 생김 — 평소엔 0 */
const HGK = { dur: 7, gap: 24, n0: 2, nMax: 3, k0: 0.45, fade: 0.45 }; /* HGD9 분신 지속 7초·다시 부르기 24초 간격·최대 3·위력 본체의 45% */
const hgN = () => Math.min(HGK.nMax, HGK.n0 + (HSK('honggildong')[1] >= 3 ? 1 : 0)), hgK = () => HGK.k0 + (HSK('honggildong')[0] >= 3 ? 0.05 : 0) + (HSK('honggildong')[1] >= 5 ? 0.1 : 0); /* HGD9 별·기술 레벨은 수·위력으로(지속은 그대로) */
function hgSummon(c) { /* HGD9 큰 기술 때 분신 부르기: 옛 분신은 연기로 사라지고 새로(겹쳐 쌓이지 않음), 간격 안이면 안 부름 */ if (!c || !G || G.phase !== 'night' || c.down > 0) return 0; if (c.hgLock && G.t < c.hgLock) return 0; c.hgLock = G.t + HGK.gap; for (const o of (c.clo || [])) { FX.smoke(o.x, o.y - 30, 4, '170,200,255', 14, 30); } c.clo = []; const n = hgN(), a0 = rnd(0, TAU); for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n; const o = { x: c.x + Math.cos(a) * 60, y: c.y + Math.sin(a) * 36, tg: null, th: rnd(0, 0.4), off: rnd(0.05, 0.45), fdir: Math.PI / 2, mv: 0, slot: i, T: HGK.dur }; c.clo.push(o); hgdBorn(c, o); /* HGD8b */ } return n; } /* 홍길동 분신: 저마다 따로 움직이는 분신(사용자 11-29: 몰려다녀서 이상함) */
function hgCloneAI(c, dt) { if (G.phase !== 'night' && G.phase !== 'level' && G.phase !== 'guard') { /* HGD9o */ if (c.clo && c.clo.length) { for (const o of c.clo) FX.smoke(o.x, o.y - 20, 4, '200,200,220', 14, 24); c.clo = []; c.cl = 2; } return; } /* HGD1 */ if (!c.clo || !c.clo.length) return; for (const o of c.clo) { o.T = (o.T == null ? HGK.dur : o.T) - dt; if (o.T <= 0) { FX.smoke(o.x, o.y - 30, 6, '170,200,255', 16, 34); FX.ring(o.x, o.y - 10, 50, '150,200,255', 0.4, 4); } } c.clo = c.clo.filter(o => o.T > 0); if (!c.clo.length) return; /* HGD9c 분신 시간 끝 → 연기·고리로 사라짐 */ const L = hgClones(c), C = COMP[c.id], night = G.phase === 'night', taken = new Set(); for (const o of L) if (o.tg && !o.tg.dead) taken.add(o.tg);
  L.forEach((o, i) => { if (o.T < HGK.fade || (o.bt != null && G.t - o.bt < 0.25)) { o.mv = 0; if (o.fireT > 0) o.fireT -= dt; return; } /* HGD9d 나타나는·사라지는 동안 제자리(떨림 0) */ o.th -= dt; if (night && (o.th <= 0 || !o.tg || o.tg.dead || Math.hypot(o.tg.x - c.x, o.tg.y - c.y) > 660)) { o.th = 0.45 + rnd(0, 0.2); if (o.tg) taken.delete(o.tg); let best = null, bs = 1e9; for (const e of G.enemies) { if (e.dead || e.charmT > 0) continue; const dB = Math.hypot(e.x - c.x, e.y - c.y); if (dB > 620) continue; const d = Math.hypot(e.x - o.x, e.y - o.y) + (taken.has(e) ? 600 : 0) + (e.boss ? 120 : 0); if (d < bs) { bs = d; best = e; } } o.tg = best; if (best) taken.add(best); }
    let gx, gy; if (night && o.tg && !o.tg.dead) { const a = Math.atan2(c.y - o.tg.y, c.x - o.tg.x) + (o.slot - (L.length - 1) / 2) * 0.7; gx = o.tg.x + Math.cos(a) * 140; gy = o.tg.y + Math.sin(a) * 80; } else { const a = (o.slot + 0.5) * TAU / L.length + G.t * 0.25; gx = c.x + Math.cos(a) * 130; gy = c.y - 14 + Math.sin(a) * 70; }
    const dB = Math.hypot(gx - c.x, gy - c.y); if (dB > 400) { gx = c.x + (gx - c.x) / dB * 400; gy = c.y + (gy - c.y) / dB * 400; }
    let vx = gx - o.x, vy = gy - o.y; const dl = Math.hypot(vx, vy), go9 = o.go9 ? dl > 8 : dl > 18; o.go9 = go9; if (go9) { vx /= dl; vy /= dl; } else { vx = 0; vy = 0; } /* HGD9j 움직이기 시작 18px·멈춤 8px(목표 근처 왕복 없앰) */
    for (const q of L) { if (q === o) continue; const dx = o.x - q.x, dy = o.y - q.y, dd = Math.hypot(dx, dy); if (dd < 78 && dd > 0.1) { const sk = (go9 ? 0.7 : dd < 40 ? 1.2 : 0) * (dd < 40 ? 1 : (78 - dd) / 38); /* HGD2 HGD9k 서로 밀기를 거리 따라 부드럽게 */ vx += dx / dd * sk; vy += dy / dd * sk; } } { const dx = o.x - c.x, dy = o.y - c.y, dd = Math.hypot(dx, dy); if (dd < 46 && dd > 0.1) { vx += dx / dd * 0.9; vy += dy / dd * 0.9; } }
    const sp = 290 * dt; if (o.svx == null) { o.svx = 0; o.svy = 0; } o.svx += (vx - o.svx) * 0.25; o.svy += (vy - o.svy) * 0.25; const vl = Math.hypot(o.svx, o.svy), st9 = go9 ? Math.min(sp, dl - 6) : sp * 0.4; /* HGD9m 방향을 부드럽게 바꾸고 한 걸음 ≤ 남은 거리(왕복 떨림 없앰) */ o.mv = vl > 0.25 && go9 ? 1 : 0; if (vl > 0.25) { o.x += o.svx / Math.max(1, vl) * st9; o.y += o.svy / Math.max(1, vl) * st9 * 0.8; if (o.mv) o.fdir = Math.atan2(o.svy, o.svx); }
    if (o.tg && !o.tg.dead) o.fdir = Math.atan2(o.tg.y - o.y, o.tg.x - o.x); if (o.fireT > 0) o.fireT -= dt; }); }
/* 장영실 포탑: 화차 시설 그림(hwacha_head) 재사용으로 바꿈(11-29) */
function drawGadget(g) { /* 장영실 휴대용 신기전(사용자 11-29: 게임 그림체와 맞게, 작게, 땅에 박히는 느낌) — 화차 시설 그림 재사용 */
  const x = g.x, y = g.y, GH = (HOV.player || 150) * 0.55 * (g.big || 1);
  const bk = g.born > 0 ? Math.min(1, g.born / 0.25) : 0, sink = g.t < 0.45 ? Math.min(1, (0.45 - g.t) / 0.45) : 0, land = g.land > 0 ? g.land / 0.22 : 0;
  ctx.save(); ctx.globalAlpha = (1 - bk) * (1 - sink * 0.6);
  ctx.fillStyle = 'rgba(78,54,30,.5)'; ctx.beginPath(); ctx.ellipse(x, y + 2, GH * 0.5, GH * 0.19, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(42,26,12,.6)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = i * 0.9 + (g.sd || 0), r0 = GH * 0.18, r1 = GH * (0.42 + 0.08 * Math.sin(i * 2.3)); ctx.moveTo(x + Math.cos(a) * r0, y + 2 + Math.sin(a) * r0 * 0.38); ctx.lineTo(x + Math.cos(a + 0.12) * (r0 + r1) / 2, y + 2 + Math.sin(a + 0.12) * (r0 + r1) / 2 * 0.38); ctx.lineTo(x + Math.cos(a - 0.05) * r1, y + 2 + Math.sin(a - 0.05) * r1 * 0.38); } ctx.stroke();
  ctx.fillStyle = 'rgba(110,80,50,.8)'; for (let i = 0; i < 5; i++) { const a = i * 1.3 + (g.sd || 0) * 2; circle(x + Math.cos(a) * GH * 0.46, y + 2 + Math.sin(a) * GH * 0.17, 2.5 + (i % 2)); ctx.fill(); }
  ctx.restore();
  shadowE(x, y + 3, GH * 0.34 * (1 - bk * 0.45), 0.36 * (1 - bk * 0.5));
  const dy = -bk * bk * 240 + sink * GH * 0.6, sx = 1 + land * 0.1, sy = 1 - land * 0.16;
  const rc = g.fire > 0 ? g.fire / 0.1 : 0, bx = -Math.cos(g.a) * rc * 6, by = -Math.sin(g.a) * rc * 2.5;
  ctx.save(); if (sink > 0) { ctx.beginPath(); ctx.rect(x - GH * 2, y - GH * 3, GH * 4, GH * 3 + 4); ctx.clip(); }
  const hs = SPR.hwacha_head, ok = hs && drawSprite('hwacha_head', x + bx, y + dy + by + 4, { dir: dirN(g.a, hs.dirs || 16), h: GH, sx, sy });
  if (ok) { const fx = x - GH * 0.34, fy = y + dy - GH * 0.18, wv = Math.sin(G.t * 7 + (g.sd || 0)) * 3; ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - GH * 0.62); ctx.stroke(); ctx.fillStyle = '#3d7fe0'; ctx.strokeStyle = '#13284a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, fy - GH * 0.62); ctx.quadraticCurveTo(fx - GH * 0.14, fy - GH * 0.58 + wv, fx - GH * 0.26, fy - GH * 0.52 + wv); ctx.lineTo(fx, fy - GH * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke(); circle(fx, fy - GH * 0.64, 3.5); ctx.fillStyle = '#e8c060'; ctx.fill(); }
  else { ctx.fillStyle = '#6a4a2a'; rrPath(x - 14, y - 12, 28, 12, 4); ctx.fill(); ctx.save(); ctx.translate(x, y - 22); ctx.rotate(g.a); ctx.fillStyle = '#b08a3a'; rrPath(-6, -6, 30, 12, 5); ctx.fill(); ctx.restore(); }
  ctx.restore();
  if (bk <= 0 && sink <= 0) { const k = Math.max(0, Math.min(1, g.t / (g.T || 9))), bw = GH * 0.62; ctx.fillStyle = 'rgba(0,0,0,.55)'; rrPath(x - bw / 2, y + 12, bw, 5, 2.5); ctx.fill(); ctx.fillStyle = '#7ec8ff'; rrPath(x - bw / 2, y + 12, bw * k, 5, 2.5); ctx.fill(); }
}
function updSoldier(a0, a1, a2, a3) { return KZPF.on ? __kzT('updSoldier', updSoldier__k, this, [a0, a1, a2, a3]) : updSoldier__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function updSoldier__k(a, dt) {
  if (a.confT > 0 && actNum() >= 4 && (a.type === 's_taoist' || G.allies.some(o => o.type === 's_taoist' && Math.hypot(o.x - a.x, o.y - a.y) < 160))) a.confT = 0;   /* 4막부터 도사: 홀림·저주 풀기 */
  if (a.confT > 0) { a.confT -= dt; a.mv = false; a.tg = null; if (Math.random() < dt * 3) FX.p({ kind: 'glow', x: a.x + rnd(-6, 6), y: a.y - 50, life: 0.4, s: 5, s2: 1, c: '200,200,255' }); return; }
  const S = D.SOLDIER[a.type];
  if (a.hitT > 0) a.hitT -= dt;
  /* 병사는 집결지 둘레 넓게 적을 찾아 나가 싸운다. 너무 멀리(집결지에서 650 밖) 끌려가면 돌아온다 */
  /* 병사 전진(사용자 11-30): 맵 중간까지 달려 나가 싸우고, 같은 적에 몰리지 않게 나눠 맡고, 처용 쪽 적을 먼저, 다치면(30%) 집결지로 */
  /* SOL5c(사용자 11-30): 후퇴·휴식 없음 — 다쳐도 가장 가까운 적과 끝까지 싸운다 */ if (a.outT > 0) { a.outT -= dt; a.y += 70 * dt; a.mv = true; a.fdir = Math.PI / 2; return; }
  let e = (a.tg && !a.tg.dead && a.tg.hp > 0 && G.phase === 'night') ? a.tg : null; /* HGD8f 낮엔 사라진 적을 쫓지 않음(길 위에 남던 병사) */
  a.rtT = (a.rtT || 0) - dt;
  if (!e || a.rtT <= 0) { a.rtT = 0.4 + Math.random() * 0.2; const cnt = new Map(); for (const o of G.allies) if (o !== a && o.style === 'soldier' && o.tg) cnt.set(o.tg, (cnt.get(o.tg) || 0) + 1); let best = null, bs = 1e9; const pp = G.player; for (const o of G.enemies) { if (o.dead || o.hp <= 0) continue; /* SOL5d */ let sc2 = Math.hypot(o.x - a.x, o.y - a.y) + 170 * (cnt.get(o) || 0); if (pp && Math.hypot(o.x - pp.x, o.y - pp.y) < 320) sc2 -= 180; if (sc2 < bs) { bs = sc2; best = o; } } e = best || e; }
  a.tg = e;
  let tx, ty; { const ip = solIdle(a); tx = ip.x; ty = ip.y; }   /* SOL5e: 적 없을 때 대기 자리 */
  if (e) {
    const dx = e.x - a.x, dy = e.y - a.y, d = Math.hypot(dx, dy) || 1; a.fdir = Math.atan2(dy, dx);
    if (S.range) { if (d > S.range) { tx = e.x; ty = e.y; } else { tx = a.x; ty = a.y; if (a.cd <= 0) { a.cd = S.rate; a.atk = 0.42; const dm = S.dmg * a.k * a.atkM * kimK(e) * (a.type === 's_archer' && actNum() >= 2 ? 1.2 : 1);   /* 2막부터 궁수 불화살 */
      if (a.type === 's_archer' && actNum() >= 2) FX.p({ kind: 'glow', x: a.x, y: a.y - 38, life: 0.14, s: 12, s2: 3, c: '255,140,40' });
      if (S.chain) chainLightning(a.x, a.y - 40, e, dm, 3, '200,220,255', 'building');
      else shot({ kind: S.gun ? 'tracer' : 'tarrow', x: a.x, y: a.y - 36, vx: dx / d * (S.gun ? 1200 : 760), vy: (dy - 20) / d * (S.gun ? 1200 : 760), dmg: dm, pierce: S.gun ? (actNum() >= 4 ? 3 : 1) : 0, life: 0.6, src: 'building', r: 8 });
      if (S.gun) { FX.p({ kind: 'glow', x: a.x + dx / d * 18, y: a.y - 38 + dy / d * 18, life: 0.08, s: 28, s2: 8, c: '255,210,120', hard: 1 }); FX.smoke(a.x + dx / d * 20, a.y - 40, 2, '210,210,210', 8, 20); sfx('gun', 0.4); } } } }
    else { const reach = S.reach + e.r; if (d > reach) { tx = e.x; ty = e.y; } else { tx = a.x; ty = a.y; if (a.cd <= 0) { a.cd = 0.6; a.atk = 0.42; const dm = S.dps * 0.6 * a.k * a.atkM * kimK(e);
      if (S.cleave) { for (const o of G.enemies) if (Math.hypot(o.x - a.x, o.y - a.y) < reach + 20) hurtEnemy(o, dm, 'building', { kb: 8, kx: a.x, ky: a.y }); }
      else hurtEnemy(e, dm * (S.charge && a.mvT > 0.6 ? 2.5 : 1) * (a.type === 's_spear' && actNum() >= 3 && /rider|cavalry|boar|ox/.test(e.type || '') ? 1.6 : 1), 'building', { kb: S.charge ? 16 : 5, kx: a.x, ky: a.y });
      if (S.heal) for (const o of G.allies) if (o.style === 'soldier' && o.hp < o.max && Math.hypot(o.x - a.x, o.y - a.y) < 120) o.hp = Math.min(o.max, o.hp + o.max * (actNum() >= 3 ? 0.09 : 0.06));
      FX.hit(e.x, e.y - 28, '255,230,170'); } } }
  }
  { const cr = allyCross(a, ty); if (cr) { tx = cr.x; ty = cr.y; } }
  const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
  a.mv = d > 6; if (a.mv) { a.x += dx / d * S.sp * dt; a.y += dy / d * S.sp * dt; if (!e) a.fdir = Math.atan2(dy, dx); a.mvT = (a.mvT || 0) + dt; } else a.mvT = 0;
  if (Math.abs(a.y - WALL_Y) < 16 && allyBlock(a.x)) a.y = a.y < WALL_Y ? WALL_Y - 16 : WALL_Y + 16;
  a.cd -= dt; if (a.atk > 0) a.atk -= dt;
}
function updAllies(a0, a1, a2, a3) { return KZPF.on ? __kzT('updAllies', updAllies__k, this, [a0, a1, a2, a3]) : updAllies__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function updAllies__k(dt) {
  if (!G.allies) return;
  for (const a of G.allies) {
    if (a.style === 'soldier') { updSoldier(a, dt); continue; }
    a.t -= dt; a.cd -= dt;
    const e = nearestEnemy(a.x, a.y, 420);
    if (e) { const dx = e.x - a.x, dy = e.y - a.y, d = Math.hypot(dx, dy) || 1; a.fdir = Math.atan2(dy, dx); if (d > e.r + 22) { a.x += dx / d * 170 * dt; a.y += dy / d * 170 * dt; a.mv = true; } else { a.mv = false; if (a.cd <= 0) { a.cd = 0.5; a.atk = 0.42; hurtEnemy(e, a.dps * 0.5, 'hero', { kb: 6, kx: a.x, ky: a.y }); FX.hit(e.x, e.y - 30, a.style === 'ink' ? '120,120,160' : a.style === 'monk' ? '255,210,130' : '160,220,255'); if (a.style === 'monk' && Math.random() < 0.2) e.stunT = 0.6; } } }
    else a.mv = false;
    if (a.atk > 0) a.atk -= dt;
  }
  G.allies = G.allies.filter(a => a.t > 0 && (a.hp == null || a.hp > 0));
}
function drawAlly(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawAlly', drawAlly__k, this, [a0, a1, a2, a3]) : drawAlly__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawAlly__k(a) {
  if (a.style === 'soldier') {
    const S = D.SOLDIER[a.type]; shadowE(a.x, a.y + 2, 14, 0.3);
    const spS = SPR[a.spr], still = spS && spS.still, gal = still && (a.mv || a.atk > 0) ? Math.abs(Math.sin(G.t * 11 + a.rx)) * 5 : (still ? Math.sin(G.t * 2 + a.rx) * 1 : 0); /* 기마병: 정지 그림이라 코드로 달리는 흔들림 */
    const am = mo(a, a.x, a.y, a.fdir, (spS && spS.height) || 60), aan = a.hitT > 0 ? 'hit' : a.atk > 0 ? 'atk' : a.mv ? 'walk' : 'idle', aat = a.atk > 0 ? Math.min(1, 0.25 + 0.75 * (1 - a.atk / 0.42)) : null /* MV2f */, asq = aat != null ? moSquash(aat) : aan === 'idle' ? [1 - Math.sin(G.t * 1.6 + a.rx) * 0.003, 1 + Math.sin(G.t * 1.6 + a.rx) * 0.007] /* IDL1e2 */ : [1, 1];
    const ok = drawSprite(a.spr, a.x, a.y - gal, { anim: aan, at: aat, ph: aan === 'walk' && !still ? am.ph : null, dir: a.atk > 0 ? dir8(a.fdir) : dirH(am, am.ang), still: aan === 'idle' && !still, /* IDL1e */ t: G.t + a.rx, h: (spS && spS.height) || 60, mode: a.hitT > 0 ? 'white' : null, sx: asq[0], sy: asq[1], rot: still && (a.mv || a.atk > 0) ? Math.sin(G.t * 11 + a.rx + 0.8) * 0.055 : 0, /* MOT1i2 기마 흔들림 */ alpha: a.outT > 0 ? 1 - a.outT * 0.8 : 1 /* SOL5i */ });
    if (!ok) { const bob = a.mv ? Math.abs(Math.sin(G.t * 12 + a.rx)) * 3 : 0; rrPath(a.x - 11, a.y - 34 - bob, 22, 30, 8); ctx.fillStyle = 'rgb(' + S.col + ')'; ctx.fill(); ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 2.5; ctx.stroke(); circle(a.x, a.y - 44 - bob, 11); ctx.fillStyle = '#f2d2b0'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#17171a'; ctx.fillRect(a.x - 14, a.y - 56 - bob, 28, 4); ctx.fillRect(a.x - 7, a.y - 64 - bob, 14, 9); if (a.elite) { ctx.fillStyle = '#ffd34a'; ctx.fillRect(a.x - 11, a.y - 22 - bob, 22, 4); } txt(S.n[0], a.x, a.y - 20 - bob, 13, '#fff', 'center', '#1a1410', 3); }
    if (a.hp < a.max) hpBar(a.x - 14, a.y - 74, 28, 4, a.hp / a.max, '#6fdc6a');
    { const AB = { s_sword: [2, '▣', '#9fc7ff'], s_archer: [2, '▲', '#ff9a40'], s_spear: [3, '↑', '#ffe08a'], s_monk: [3, '+', '#8df08a'], s_gun: [4, '»', '#d8d8ff'], s_taoist: [4, '✦', '#f0f0ff'] }[a.type]; if (false && AB && actNum() >= AB[0]) { /* HEAD1-sol 병사 머리 위 능력 배지 끔 */ circle(a.x + 15, a.y - 70, 7); ctx.fillStyle = 'rgba(10,14,18,.8)'; ctx.fill(); ctx.font = '900 10px ' + FONT; /* UI1-bf10 */ ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = AB[2]; ctx.fillText(AB[1], a.x + 15, a.y - 69.5); ctx.textBaseline = 'alphabetic'; } }   /* 막이 오를수록 생긴 병사 능력 표시 */
    return;
  }
  const k = Math.min(1, a.t / 0.5, (a.life - a.t) / 0.3);
  shadowE(a.x, a.y + 2, 14, 0.25 * k);
  ctx.save();
  if (a.style === 'soul') { ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, a.x, a.y - 30, 34, '120,190,255', 0.5 * k); ctx.globalCompositeOperation = 'source-over'; }
  drawSprite(a.spr, a.x, a.y, { anim: a.atk > 0 ? 'atk' : 'walk', at: a.atk > 0 ? 1 - a.atk / 0.3 : null, dir: dir8(a.fdir), t: G.t + a.x, alpha: (a.style === 'soul' ? 0.65 : 0.9) * k, mode: a.style === 'soul' ? 'ice' : a.style === 'ink' ? 'dark' : null });
  ctx.restore();
}
/* 영웅 판단 v2: 위협 우선, 역할별 자리, 마무리, 목표 유지, 회피, 성문 길 찾기 */
const AOE_H = { gangamchan: 1, gumiho: 1, imugi: 1, haetae: 1, jeonwoochi: 1, samjoko: 1, dokkaebi: 1, cheokjunkyung: 1 };
function gapX(y) { /* 지나갈 수 있는 곳: 성문 또는 무너진 성벽 */ let best = CX, bd = 1e9; for (const w of G.walls) if (w.gate || w.hp <= 0) { const d = Math.abs(w.x - y); if (d < bd) { bd = d; best = w.x; } } return best; }
function inDanger(x, y) {
  for (const t of G.tele) { const dx = (x - t.x) / t.r, dy = (y - t.y) / (t.r * 0.62); if (dx * dx + dy * dy < 1.1) return { x: t.x, y: t.y }; }
  for (const e of G.enemies) if (e.tele > 0) { const px = x - e.x, py = y - e.y, al = px * Math.cos(e.ca) + py * Math.sin(e.ca), off = -px * Math.sin(e.ca) + py * Math.cos(e.ca); if (al > 0 && al < 400 && Math.abs(off) < e.r + 26) return { x: x - Math.sin(e.ca) * Math.sign(off || 1) * 50, y: y + Math.cos(e.ca) * Math.sign(off || 1) * 50, line: 1, ox: Math.sign(off || 1), ca: e.ca }; }
  return null;
}
function moveComps(dt) {
  const p = G.player, night = isNight(), sh = G.shrine;
  G.comps.forEach((c, i) => {
    if (!c.active || hhpTick(c, dt)) return; /* HHP1 쓰러짐 */
    if (c.drop > 0) { c.drop = Math.max(0, c.drop - dt / 0.75); c.t += dt; return; }
    if (c.dash) { c.dash.t -= dt; const k = 1 - Math.max(0, c.dash.t) / c.dash.T; c.x = c.dash.sx + (c.dash.tx - c.dash.sx) * k; c.y = c.dash.sy + (c.dash.ty - c.dash.sy) * k; c.fdir = Math.atan2(c.dash.ty - c.dash.sy, c.dash.tx - c.dash.sx); if (Math.random() < 0.8) FX.trail(c.x, c.y - 30, '150,210,255', 18, 0.25); if (c.dash.t <= 0) { const f = c.dash.fn; c.dash = null; if (f) f(); } return; }
    if (c.cloneT > 0) c.cloneT -= dt;
    const C = COMP[c.id], P = AIP[c.id] || { want: 200 }, healer = c.id === 'daejanggeum';
    const LEASH = P.assassin ? 900 : 400, SPD = P.melee ? 300 : 255;
    /* 지킬 기준점: 사당이 맞으면 사당, 아니면 처용과 성문 사이 */
    const shrineHit = G.alertT > 0;
    const anchor = shrineHit ? { x: sh.x, y: sh.y - 90 } : P.melee ? { x: (p.x + gapX(p.x)) / 2, y: Math.min(p.y, WALL_Y - 60) } : { x: p.x + (i ? 80 : -80), y: p.y + 50 };
    let vx = 0, vy = 0;
    /* 1) 목표 고르기 (0.3초마다, 지금 목표에 가산점) */
    c.think = (c.think || 0) - dt;
    if (night && !c.hhRet /* HHP1 물러남 */ && (c.think <= 0 || !c.tg || c.tg.dead)) {
      c.think = 0.3; let best = null, bs = -1e9; const myDmg = C.dmg * atkMul();
      for (const e of G.enemies) {
        if (e.dead || e.charmT > 0) continue;
        const ed = EN[e.type], dc = Math.hypot(e.x - c.x, e.y - c.y), da = Math.hypot(e.x - anchor.x, e.y - anchor.y);
        const isR = !!(ed.range || ed.caster || ed.gun);   /* 김충선: 원거리 적을 먼저 노리되, 없으면 가까운 적을 찾아가 벤다(사용자 11-29: 처용 뒤만 따라다님) */
        if (P.assassin && isR) { if (da > LEASH + 120) continue; }
        else if (da > (P.assassin ? 420 : LEASH) + 120) continue;
        let s = -dc * 0.6 - da * 0.25; if (P.assassin && isR) s += 500;
        if (Math.hypot(e.x - sh.x, e.y - sh.y) < 150) s += 420;
        if (Math.hypot(e.x - p.x, e.y - p.y) < 130) s += 300;
        if (!e.passed && e.y > WALL_Y - 50 && e.y < WALL_Y) s += 180;
        if (e.passed) s += 160;
        if (e.elite) s += 140; if (e.boss) s += P.melee ? 120 : 220;
        s += (1 - e.hp / e.max) * 120; if (e.hp < myDmg * 1.2) s += 150;
        if (AOE_H[c.id]) { let n = 0; for (const o of G.enemies) if (Math.abs(o.x - e.x) < 80 && Math.abs(o.y - e.y) < 80) n++; s += n * 25; }
        if (e === c.tg) s += 80;
        if (s > bs) { bs = s; best = e; }
      }
      c.tg = best; c.orbit = c.orbit || (i ? 1 : -1);
    }
    let tg = night && !c.hhRet /* HHP1 */ ? c.tg : null;
    /* 치유자: 다친 아군 곁 */
    if (healer && night) { let hurt = p, hk = p.hp / p.max; for (const a of [...(G.allies || []), ...hhpL()]) if ((a.style === 'soldier' || (a.__hh && a !== c)) /* HHP1 영웅도 치유 */ && a.hp / a.max < hk - 0.15) { hk = a.hp / a.max; hurt = a; } const hx = hurt.x + (i ? 70 : -70), hy = hurt.y + 40; const d = Math.hypot(hx - c.x, hy - c.y); if (d > 30) { vx += (hx - c.x) / d * 1.2; vy += (hy - c.y) / d * 1.2; } if (hk < 0.6 && hurt.hp != null) { hurt.hp = Math.min(hurt.max, hurt.hp + hurt.max * 0.03 * dt); if (Math.random() < dt * 4) FX.p({ kind: 'glow', x: hurt.x + rnd(-10, 10), y: hurt.y - 40, vy: -40, life: 0.6, s: 10, s2: 2, c: '150,255,190' }); } }
    if (tg && !tg.dead) {
      const dx = tg.x - c.x, dy = tg.y - c.y, d = Math.hypot(dx, dy) || 1; c.idleD = 0; /* IDL1f2 */
      c.fdir = Math.atan2(dy, dx);
      const want = healer ? Math.max(P.want, 220) : P.want;
      if (d > want * 1.05) { vx += dx / d; vy += dy / d; }
      else if (!P.melee && d < want * 0.65) { vx -= dx / d; vy -= dy / d; }
      if (!P.melee) { vx += -dy / d * 0.5 * c.orbit; vy += dx / d * 0.5 * c.orbit; if (Math.random() < dt * 0.3) c.orbit = -c.orbit; }
      /* 원거리: 둘 이상 붙으면 물러난다 */
      if (!P.melee) { let near = 0, ax = 0, ay = 0; for (const e of G.enemies) { const ex = c.x - e.x, ey = c.y - e.y, ed = Math.hypot(ex, ey); if (ed < 90 && ed > 1) { near++; ax += ex / ed; ay += ey / ed; } } if (near >= 2) { vx += ax * 1.2 + (anchor.x - c.x) / 300; vy += ay * 1.2 + (anchor.y - c.y) / 300; } else if (near === 1) { vx += ax * 0.8; vy += ay * 0.8; } }
    } else if (!healer || !night) {
      const gx = anchor.x, gy = anchor.y;   /* HGD3 낮엔 제자리 */ /* IDL1f 밤에도 적 없으면 제자리 */
      const dx = gx - c.x, dy = gy - c.y, d = Math.hypot(dx, dy), thr = c.idleD ? 46 : 14;
      if (d > thr) { c.idleD = 0; vx += dx / d * Math.min(1, d / 60); vy += dy / d * Math.min(1, d / 60); c.fdir = Math.atan2(dy, dx); } else c.idleD = 1;
    }
    /* 2) 위험 지역 회피 */
    const dg = night ? inDanger(c.x, c.y) : null;
    if (dg) { if (dg.line) { vx += -Math.sin(dg.ca) * dg.ox * 2.2; vy += Math.cos(dg.ca) * dg.ox * 2.2; } else { const ex = c.x - dg.x, ey = c.y - dg.y, el = Math.hypot(ex, ey) || 1; vx += ex / el * 2.2; vy += ey / el * 2.2; } }
    /* 3) 처용에게서 너무 멀면 돌아온다 */
    const pdx = anchor.x - c.x, pdy = anchor.y - c.y, pd = Math.hypot(pdx, pdy);
    if (pd > LEASH) { const k = Math.min(2, (pd - LEASH) / 80 + 0.6); vx += pdx / pd * k; vy += pdy / pd * k; }
    /* 4) 서로 겹치지 않게 */
    for (const o of [p, ...G.comps]) { if (o === c || (o.active === false)) continue; const ox = c.x - o.x, oy = c.y - o.y, od = Math.hypot(ox, oy); const sr = c.idleD ? 40 : 60; /* HGD4 */ /* IDL1f3 */ if (od < sr && od > 0.1) { vx += ox / od * (sr - od) / 28; vy += oy / od * (sr - od) / 28; } }
    /* 5) 성벽은 성문이나 무너진 틈으로 */
    const wantY = c.y + vy * 50;
    if ((c.y > WALL_Y + 10 && wantY < WALL_Y) || (c.y < WALL_Y - 10 && wantY > WALL_Y)) { const gx2 = gapX(c.x); if (Math.abs(gx2 - c.x) > 24) { vx = Math.sign(gx2 - c.x) * 1.2; vy *= 0.2; } }
    const vl = Math.hypot(vx, vy);
    c.moving = vl > (c.idleD ? 0.4 : 0.15); /* HGD5 */ /* IDL1f4 */
    if (M3.on) { m3Acc(c, c.moving ? vx / vl * SPD * Math.min(1, vl) * (dg ? 1.4 : 1) : 0, c.moving ? vy / vl * SPD * Math.min(1, vl) * (dg ? 1.4 : 1) : 0, dt); if (c.moving) { if (!tg) c.fdir = Math.atan2(vy, vx); c.flip = vx < 0; } } /* MOT3-cacc */ else if (c.moving) { const k = Math.min(1, vl); c.x += vx / vl * SPD * k * (dg ? 1.4 : 1) * dt; c.y += vy / vl * SPD * k * (dg ? 1.4 : 1) * dt; if (!tg) c.fdir = Math.atan2(vy, vx); c.flip = vx < 0; }
    c.x = clamp(c.x, 50, WW - 50); c.y = clamp(c.y, 120, H - 90);
    if (Math.abs(c.y - WALL_Y) < 16 && allyBlock(c.x) && c.id !== 'imugi') c.y = c.y < WALL_Y ? WALL_Y - 16 : WALL_Y + 16;
    c.t += dt * (c.moving ? 1 : 0.4); c.fire -= dt;
  });
  /* 자동 모드: 큰 기술 판단 */
  if (G.auto && night && !G.cutin) {
    const vis = G.enemies.filter(onScreen).length, boss = G.bossRef && !G.bossRef.dead;
    if ((vis >= 12 || boss || G.alertT > 0) && G.comps.some(o => o.active && !(o.cult > 0) && !(o.drop > 0) && !(o.down > 0) /* HHP1 */)) useCult();
    else if (G.ult <= 0 && (vis >= 16 || (boss && G.bossRef.hp > G.bossRef.max * 0.3))) useUlt();
  }
}

function playerAttack(dt) {
  const p = G.player, wp = WEAPON[G.weapon];
  p.cd -= dt;
  if (p.cd > 0) return;
  const e = nearestEnemy(p.x, p.y - 30, p.range);
  if (!e) return;
  p.cd = p.rate;
  const ox = p.x + (p.flip ? -14 : 14), oy = p.y - 46;
  const a = Math.atan2(e.y - e.hh * 0.45 - oy, e.x - ox); p.face = a; p.flip = Math.cos(a) < 0; p.aimT = 0.4;
  const n = wp.shots + skLv('multi') + fxN('multi1') + 2 * fxN('pellet2') + 2 * fxN('tripleArrow'), m = atkMul();
  G.shotN++;
  const KU = kiunMain(), KL = kiunLv(KU); G.curEl = KU;
  const fire5 = fxN('fireArrow') && G.shotN % 5 === 0;
  for (let i = 0; i < n; i++) {
    const aa = a + (i - (n - 1) / 2) * wp.spread + (wp.fx === 'pellet' ? rnd(-0.05, 0.05) : 0), sp = wp.sp * (wp.fx === 'pellet' ? rnd(0.85, 1.1) : 1);
    const s = shot({ kind: wp.fx, x: ox, y: oy, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, dmg: p.dmg * m, pierce: fxN('pierceAll') ? 60 : wp.pierce + skLv('pierce') + fxN('pierce1'), life: p.range / sp * 1.15, src: 'player', r: wp.fx === 'tracer' ? 10 : 9,
      slow: fxN('chillBolt') ? 1.2 : 0, bounce: 2 * fxN('bounce2'), burn: fxN('firePellet') ? 1 : 0, kbx: fxN('bigKnock') ? 26 : 0 });
    if (fire5) { s.R = 60; s.fire = 1; s.dmg *= 2; }
  }
  try { kiunShots(KU, KL, n, e, ox, oy, m); } catch (er) {} G.curEl = null;
  p.recoil = 1; p.muzzle = 0.07; p.atkA = 0.32;
  const mc = wp.fx === 'bolt' ? '140,230,255' : wp.fx === 'arrow' ? '255,230,150' : '255,200,90';
  FX.p({ kind: 'glow', x: ox + Math.cos(a) * 14, y: oy + Math.sin(a) * 14, life: 0.08, s: wp.fx === 'tracer' || wp.fx === 'pellet' ? 40 : 22, s2: 10, c: mc, hard: 1 });
  if (wp.fx === 'tracer' || wp.fx === 'pellet') { FX.smoke(ox + Math.cos(a) * 18, oy + Math.sin(a) * 18, 2, '200,200,200', 8, 30); FX.spark(ox + Math.cos(a) * 16, oy + Math.sin(a) * 16, '255,220,120', 4, 200); sfx('gun'); } else sfx('shoot');
}

function tagEl() { for (const q of G.queue) if (q.el === undefined) q.el = G.curEl || null; for (const v of G.vortexes) if (v.el === undefined) v.el = G.curEl || 'fire'; for (const t of G.tele) if (t.el === undefined) t.el = G.curEl || null; }
function skills(dt) {
  const p = G.player, m = atkMul();
  for (const id in G.sk) {
    const lv = G.sk[id], S = SKILLS.find(s => s.id === id);
    tagEl(); tagIco(); G.curEl = S && S.el || null; G.curIco = S && (S.gen || S.act || S.kiun) ? (aw(id) ? 'ev_' + id : id) : null; G.curIcoC = S ? ((S.gen && S.gen.c) || hexRgb(S.c)) : null;
    if (S.kind !== 'atk') continue;
    feelSkEnd(); G.__skEl = S.el || 'qi'; G.__skP = 0; G.__skId = id; G.__skT0 = G.skT[id] || 0;   /* FEEL1-sk */
    const A = aw(id), sm = m * starMul(id) * elMul(S.el) * lvK(lv) * (A ? 1.5 : 1) * skKf(id, S);
    if (id === 'dance') {
      const n = 1 + lv, R = A ? 140 : lv >= 5 ? 118 : 100, sp = 3.4;
      for (let i = 0; i < n; i++) {
        const a = G.t * sp + i / n * TAU, x = p.x + Math.cos(a) * R, y = p.y - 30 + Math.sin(a) * R * 0.62;
        if (Math.random() < dt * 30) FX.trail(x, y, '255,120,160', 12, 0.25);
        for (const e of G.enemies) { if (e.dead) continue; if (Math.abs(e.x - x) < e.r + 22 && Math.abs(e.y - e.hh * 0.4 - y) < e.r + 26) { e.danceCd = e.danceCd || 0; if (e.danceCd <= G.t) { e.danceCd = G.t + 0.35; hurtEnemy(e, (8 + 4 * lv) * sm * (A ? 1.4 : 1), 'skill', { kb: 10, kx: p.x, ky: p.y }); FX.hit(x, y, '255,150,190'); if (A || lv >= 3) { e.burnT = 2; e.burnD = (A ? 4 : 2) * sm; } } } }
      }
      continue;
    }
    if (id === 'beam') {
      let src = { x: p.x, y: p.y - 50 }, used = [];
      let cur = nearestEnemy(p.x, p.y, 380);
      for (let k = 0; k < lv && cur; k++) {
        used.push(cur);
        const tx = cur.x, ty = cur.y - cur.hh * 0.5;
        G.beams.push({ x1: src.x, y1: src.y, x2: tx, y2: ty, c: '255,70,60', w: (A ? 16 : 10) - k, t: dt * 1.5, life: dt * 1.5, cont: 1 });
        hurtEnemy(cur, (18 + 9 * lv) * sm * dt * (A ? 1.5 : 1), 'skill', { acc: 1, nocrit: 1 });
        if (A || lv >= 3) { cur.burnT = 1.5; cur.burnD = (A ? 6 : 3) * sm; }
        if (Math.random() < dt * 20) FX.spark(tx, ty, '255,180,140', 2, 220);
        src = { x: tx, y: ty }; cur = nearestEnemy(tx, ty, 160, used);
      }
      continue;
    }
    G.skT[id] = (G.skT[id] || 0) - dt * (G.trT && G.trT.cdK || 1) / Math.pow(0.9, fxN('skillCd10'));
    if (G.skT[id] > 0) continue;
    if (skBig(id, S) && skBusy()) { G.skT[id] = 0.2 + Math.random() * 0.12; continue; }   /* 같은 순간 큰 기술은 2개까지, 나머지는 줄 세워 차례로 */
    if (S.gen) { genSkill(id, S, lv, sm, A, p); continue; }
    if (id === 'ghost') {
      const tg = nearestEnemy(p.x, p.y, 460); if (!tg) { G.skT[id] = 0.3; continue; }
      G.skT[id] = 2.3 - 0.12 * lv;
      for (let i = 0; i < 2 + lv + (A ? 3 : 0); i++) G.queue.push({ t: i * 0.07, fn: () => { const a = -Math.PI / 2 + rnd(-1.2, 1.2), es = G.enemies.filter(e => !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 480); const T = es.length ? pick(es) : null; shot({ kind: 'ghost', x: p.x, y: p.y - 50, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, sp: 560, dmg: (12 + 5 * lv) * sm, pierce: lv >= 3 ? 1 : 0, life: 2.2, src: 'skill', target: T, home: 9, r: 12 + (lv >= 4 ? 4 : 0), R: A ? 46 : lv >= 5 ? 28 : 0, pal: 'purple' }); sfx('shoot', 0.5); } });
    } else if (id === 'meteor') {
      const tg = densest(p.x, p.y, 520); if (!tg) { G.skT[id] = 0.3; continue; }
      G.skT[id] = 5.5 - 0.3 * lv;
      for (let i = 0; i < lv; i++) { const T = i ? (pick(G.enemies.filter(e => Math.hypot(e.x - p.x, e.y - p.y) < 520)) || tg) : tg; const tx = T.x + rnd(-20, 20), ty = T.y + rnd(-20, 20); G.tele.push({ x: tx, y: ty, r: 70 + 6 * lv, t: 0.7 + i * 0.15, life: 0.7 + i * 0.15, c: '255,90,40' }); G.queue.push({ t: i * 0.15, fn: () => shot({ kind: 'meteor', x: tx - 200, y: ty - 620, tx, ty, T: 0.7, age: 0, dmg: (30 + 12 * lv) * sm, R: 70 + 8 * lv, zone: (10 + 4 * lv) * sm, zoneK: A ? 1.6 : 1, stun: lv >= 4 ? 0.7 : 0, src: 'skill', life: 9, pierce: 99, nohit: 1 }) }); }
    } else if (id === 'thunder') {
      const es = G.enemies.filter(e => !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 440); if (!es.length) { G.skT[id] = 0.3; continue; }
      G.skT[id] = 3.4 - 0.2 * lv;
      for (let i = 0; i < 1 + lv; i++) G.queue.push({ t: i * 0.09, fn: () => { const e = pick(es); if (!e || e.dead) return; FX.skyBolt(e.x, e.y, '150,200,255', 1.2); sfx('zap'); const ex = e.x, ey = e.y; hurtEnemy(e, (34 + 12 * lv) * sm, 'skill'); if (lv >= 5 && !e.boss) e.stunT = Math.max(e.stunT, 0.5); for (const o of G.enemies) if (o !== e && Math.hypot(o.x - ex, o.y - ey) < 55) hurtEnemy(o, (14 + 5 * lv) * sm, 'skill'); if (!A && lv >= 3) { const n3 = nearestEnemy(ex, ey, 150, [e]); if (n3) chainLightning(ex, ey - 30, n3, (16 + 6 * lv) * sm, 1, '150,200,255', 'skill'); } if (A) { const n2 = nearestEnemy(ex, ey, 160, [e]); if (n2) chainLightning(ex, ey - 30, n2, (20 + 8 * lv) * sm, 3, '150,200,255', 'skill'); } } });
    } else if (id === 'ice') {
      const tg = nearestEnemy(p.x, p.y, 400); if (!tg) { G.skT[id] = 0.3; continue; }
      G.skT[id] = 2.8 - 0.1 * lv;
      const a0 = Math.atan2(tg.y - p.y, tg.x - p.x), n = 3 + lv;
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.17; shot({ kind: 'ice', x: p.x, y: p.y - 40, vx: Math.cos(a) * 700, vy: Math.sin(a) * 700, dmg: (10 + 4 * lv) * sm, pierce: lv >= 3 ? 2 : 1, life: 0.65, src: 'skill', slow: 2, frz: A ? 1 : lv >= 5 ? 0.35 : lv >= 3 ? 0.12 : 0, r: 10 + (lv >= 4 ? 3 : 0) }); }
      FX.ring(p.x, p.y - 30, 50, '180,240,255', 0.25, 4); sfx('shoot', 0.7);
    } else if (id === 'talisman') {
      const tg = nearestEnemy(p.x, p.y, 460); if (!tg) { G.skT[id] = 0.3; continue; }
      G.skT[id] = 3.4 - 0.2 * lv;
      for (let i = 0; i < 1 + Math.floor(lv / 2) + (lv >= 4 ? 1 : 0); i++) { const a = -Math.PI / 2 + (i - 0.5) * 0.8; const T = i ? (densest(p.x, p.y, 460) || tg) : tg; shot({ kind: 'talisman', x: p.x, y: p.y - 50, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, sp: 460, dmg: (24 + 10 * lv) * sm, R: 70 + 8 * lv, pierce: 0, life: 2.4, src: 'skill', target: T, home: 6, r: 14, rot: 0, twice: A }); }
    } else if (id === 'gawi') {
      const tg = densest(p.x, p.y, 480); if (!tg) { G.skT[id] = 0.3; continue; }
      G.skT[id] = 5 - 0.3 * lv; const tx = tg.x, ty = tg.y, R = 90 + 8 * lv;
      G.tele.push({ x: tx, y: ty, r: R, t: 0.45, life: 0.45, c: '150,110,255' });
      G.queue.push({ t: 0.45, fn: () => { FX.ring(tx, ty, R, '170,130,255', 0.4, 6); for (const e of G.enemies) { if (e.dead || Math.hypot(e.x - tx, e.y - ty) > R) continue; hurtEnemy(e, (26 + 11 * lv) * sm, 'skill'); if (!e.boss) { e.stunT = Math.max(e.stunT || 0, (0.6 + 0.15 * lv) * (A ? 2 : 1)); e.fearT = e.stunT; } } sfx('zap', 0.6); } });
    } else if (id === 'nabi') {
      const tg = nearestEnemy(p.x, p.y, 460); if (!tg) { G.skT[id] = 0.3; continue; }
      G.skT[id] = 3.2 - 0.15 * lv;
      for (let i = 0; i < 1 + lv; i++) { const a = -Math.PI / 2 + (i - lv / 2) * 0.5; const T = i ? (densest(p.x, p.y, 460) || tg) : tg; shot({ kind: 'talisman', x: p.x, y: p.y - 50, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, sp: 420, dmg: (16 + 7 * lv) * sm, R: 55 + 5 * lv, pierce: 0, life: 2.2, src: 'skill', target: T, home: 6, r: 12, rot: 0 }); }
      sfx('shoot', 0.6);
    } else if (id === 'mulgi') {
      const es = G.enemies.filter(e => !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 460); if (!es.length) { G.skT[id] = 0.3; continue; }
      G.skT[id] = 4.2 - 0.2 * lv; const R = (60 + 5 * lv) * (A ? 2 : 1);
      for (let i = 0; i < lv; i++) { const T = pick(es), tx = T.x, ty = T.y; G.tele.push({ x: tx, y: ty, r: R, t: 0.5 + i * 0.12, life: 0.5 + i * 0.12, c: '90,200,255' }); G.queue.push({ t: 0.5 + i * 0.12, fn: () => { FX.ring(tx, ty, R, '120,220,255', 0.35, 7); FX.spark(tx, ty, '160,230,255', 8, 260); for (const e of G.enemies) { if (e.dead || Math.hypot(e.x - tx, e.y - ty) > R) continue; hurtEnemy(e, (32 + 12 * lv) * sm, 'skill', { kb: 24, kx: tx, ky: ty + 40 }); if (!e.boss) e.stunT = Math.max(e.stunT || 0, 0.35); } } }); }
    } else if (id === 'geobuk') {
      const tg = densest(p.x, p.y, 520); if (!tg) { G.skT[id] = 0.3; continue; }
      G.skT[id] = 5 - 0.25 * lv; const n = A ? 5 : 1 + Math.floor(lv / 2);
      for (let i = 0; i < n; i++) { const T = i ? (pick(G.enemies.filter(e => !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 520)) || tg) : tg; shot({ kind: 'talisman', x: p.x, y: p.y - 50, vx: 0, vy: -320, sp: 520, dmg: (40 + 14 * lv) * sm, R: 95 + 8 * lv, pierce: 0, life: 2.4, src: 'skill', target: T, home: 5, r: 18, rot: 0, twice: A }); }
      sfx('gun', 0.8);
    } else if (id === 'vortex') {
      const tg = densest(p.x, p.y, 460); if (!tg) { G.skT[id] = 0.3; continue; }
      G.skT[id] = 7 - 0.4 * lv;
      const a = Math.atan2(tg.y - p.y, tg.x - p.x);
      G.vortexes.push({ x: p.x, y: p.y - 10, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, t: 3.6 + (lv >= 5 ? 1 : 0), life: 3.6 + (lv >= 5 ? 1 : 0), r: lv >= 3 ? 115 : 90, dps: (16 + 7 * lv) * sm, tick: 0 });
      if (A) G.vortexes.push({ x: p.x, y: p.y - 10, vx: Math.cos(a + 0.9) * 110, vy: Math.sin(a + 0.9) * 110, t: 3.6, life: 3.6, r: 90, dps: (16 + 7 * lv) * sm, tick: 0 });
    }
  }
  feelSkEnd(); G.__skEl = null;   /* FEEL1-sk2 */
}
function feelSkEnd() { const id = G.__skId; if (!id) return; G.__skId = null; if (!G.__skP && G.__skT0 <= 0 && (G.skT[id] || 0) > 0.5) sfx('shoot', 0.6); }   /* 소리 없던 기술(불회오리·회오리 등)도 쏘는 순간 계열 소리 */

/* 막마다 새 기술(4~10막) 공통 실행 — 장판·투사체 재사용, 한 동작이 또렷하게 */

/* 기술별 고유 연출(사용자 11-29: 펼치는 모션·효과가 안 보임) — 화면 폭 기준 크기, 기술마다 한 동작이 또렷하게 */
const SIG = { gawi: 'fear', yakbyeong: 'flask', topni: 'gear', beonbuk: 'sonic', k_noeseong: 'sonic', myeongbu: 'scroll', yongam: 'lava', mulgi: 'water', geoul: 'mirror', taecho: 'gold', byeoljari: 'stars', k_bulbuchae: 'flame', k_hwaryun: 'wheel', k_seoli: 'frost', k_jeonghwa: 'light', k_jilpung: 'windring', k_deonggul: 'vine', k_kkotbi: 'petal' };
const SIGS = { nabi: 'butterfly', geobuk: 'cannon', hwalsi: 'windarrow', eunha: 'stararrow', yukdo: 'blade', k_kalchum: 'blade', geurimja: 'shadow', k_gwisin: 'ghost', k_bingbuchae: 'iceshard', k_byeoksa: 'lightarrow', k_geomgi: 'qi' };
function sigBase(id) { return String(id || '').replace(/^ev_/, ''); }
function sigVW() { return W / Math.max(0.25, zoom || 1); }
function sigPH() { return HOV[G.pkey || 'player'] || 150; }
function sigD(id, r, big) { const b = sigBase(id), S = SKILLS.find(s => s.id === b), t = S && S.gen ? S.gen.t : 'zone', ev = String(id).indexOf('ev_') === 0 ? 1.18 : 1; const f = big || t === 'ring' ? 0.36 : t === 'multi' ? 0.25 : 0.32; return Math.max((r || 60) * 2, sigVW() * f) * ev; }
function sigSeg(id, x1, y1, x2, y2, c) { const E = G.emb || (G.emb = []); if (E.length > 40) E.shift(); E.push({ seg: 1, id, x1, y1, x2, y2, c, t: 0.4, life: 0.4 }); }
function sigStamp(x, y) { const E = G.emb || (G.emb = []); if (E.length > 40) E.shift(); E.push({ stamp: 1, x, y, t: 0.75, life: 0.75 }); }
const rgba = (c, a) => 'rgba(' + c + ',' + Math.max(0, Math.min(1, a)) + ')';
function sigFade(k) { return k < 0.75 ? 1 : (1 - k) / 0.25; }
function sigPillar(x, y, d, k, cCore, cEdge) { const up = k < 0.4 ? 0 : Math.min(1, (k - 0.4) / 0.15), h = d * 1.5 * up * (k > 0.8 ? (1 - k) / 0.2 : 1), w = d * 0.34; if (k < 0.45) { ctx.save(); ctx.globalAlpha = Math.min(1, k * 3); ctx.strokeStyle = rgba(cEdge, 1); ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * d * 0.3 * Math.min(1, k * 3), y + Math.sin(a) * d * 0.18 * Math.min(1, k * 3)); ctx.stroke(); } ctx.restore(); } if (h > 2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, rgba(cEdge, 0)); g.addColorStop(0.3, rgba(cEdge, 0.85)); g.addColorStop(0.5, rgba(cCore, 1)); g.addColorStop(0.7, rgba(cEdge, 0.85)); g.addColorStop(1, rgba(cEdge, 0)); ctx.fillStyle = g; ctx.fillRect(x - w / 2, y - h, w, h); FX.glow(ctx, x, y - h, w * 0.9, cCore, 0.9); FX.glow(ctx, x, y, w * 1.2, cEdge, 0.8); ctx.restore(); ctx.save(); ctx.strokeStyle = rgba(cCore, 0.9 * sigFade(k)); ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, y, d * 0.4 * up, d * 0.24 * up, 0, 0, TAU); ctx.stroke(); ctx.restore(); } }
function sigRingWave(x, y, d, k, c, n, zig) { ctx.save(); for (let i = 0; i < n; i++) { const q = k * 1.3 - i * 0.15; if (q <= 0 || q >= 1) continue; const R = d * 0.5 * q; ctx.strokeStyle = rgba(c, 1 - q); ctx.lineWidth = 9 * (1 - q) + 2; ctx.beginPath(); if (zig) { for (let s = 0; s <= 28; s++) { const a = s / 28 * TAU, rr = R * (1 + (s % 2 ? 0.07 : -0.07)); s ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.62) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.62); } } else ctx.ellipse(x, y, R, R * 0.62, 0, 0, TAU); ctx.stroke(); } ctx.restore(); }
function sigGear(x, y, r, rot, c1, c2) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); const n = 10; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, rr = i % 2 ? r : r * 0.78; i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(rr, 0); } ctx.closePath(); ctx.fillStyle = c1; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = c2; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, TAU); ctx.fillStyle = c2; ctx.fill(); ctx.restore(); }
function sigDraw(id, x, y, d, k, col) {
  const s = SIG[sigBase(id)], ev = String(id).indexOf('ev_') === 0, al = sigFade(k), PH = sigPH(); if (!s) return; ctx.save(); ctx.globalAlpha = al;
  if (s === 'fear') { const R = d * 0.5, q = Math.min(1, k / 0.4); const mg = ctx.createRadialGradient(x, y, 4, x, y, R); mg.addColorStop(0, 'rgba(20,4,35,.95)'); mg.addColorStop(1, 'rgba(60,20,90,0)'); ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(x, y, R * (0.6 + 0.4 * q), R * 0.62 * (0.6 + 0.4 * q), 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, hx = x + Math.cos(a) * R * 0.62, hy = y + Math.sin(a) * R * 0.38, h = d * 0.42 * q * (0.8 + 0.3 * Math.sin(i * 2.1)), sway = Math.sin(G.t * 6 + i) * 0.12, cl = k > 0.4 ? 0.5 : 0; ctx.save(); ctx.translate(hx, hy); ctx.rotate(sway + (Math.cos(a) > 0 ? -0.18 : 0.18)); ctx.strokeStyle = 'rgba(190,140,255,.9)'; ctx.lineWidth = d * 0.1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(d * 0.02, -h * 0.5, 0, -h); ctx.stroke(); ctx.strokeStyle = '#07020c'; ctx.lineWidth = d * 0.075; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(d * 0.02, -h * 0.5, 0, -h); ctx.stroke(); for (let f = -2; f <= 2; f++) { ctx.lineWidth = d * 0.028; ctx.beginPath(); ctx.moveTo(f * d * 0.012, -h); ctx.quadraticCurveTo(f * d * 0.03, -h - d * 0.05, f * d * 0.012 * (1 - cl) + (f ? 0 : 0), -h - d * 0.07 * (1 - cl * 0.6)); ctx.stroke(); } ctx.strokeStyle = 'rgba(170,110,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(d * 0.02, -h * 0.5, 0, -h); ctx.stroke(); ctx.restore(); }
    const fa = Math.min(1, Math.max(0, (k - 0.1) / 0.25)), fs = d * (ev ? 0.46 : 0.38), fy = y - d * 0.62 + Math.sin(G.t * 2) * 6; if (fa > 0) { ctx.save(); ctx.globalAlpha = al * fa; const fg = ctx.createRadialGradient(x, fy, 4, x, fy, fs); fg.addColorStop(0, 'rgba(245,240,255,1)'); fg.addColorStop(0.7, 'rgba(200,180,240,.85)'); fg.addColorStop(1, 'rgba(120,90,170,0)'); ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(x, fy, fs * 0.8, fs, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(60,20,100,.8)'; ctx.beginPath(); ctx.ellipse(x, fy, fs * 0.66, fs * 0.86, 0, 0, TAU); ctx.stroke(); ctx.fillStyle = '#12061e'; ctx.beginPath(); ctx.ellipse(x - fs * 0.28, fy - fs * 0.12, fs * 0.13, fs * 0.2, 0.2, 0, TAU); ctx.ellipse(x + fs * 0.28, fy - fs * 0.12, fs * 0.13, fs * 0.2, -0.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, fy + fs * 0.38, fs * 0.14, fs * 0.22, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
  else if (s === 'scis') { glowL(x, y, d * 0.55, '150,90,255', 0.55); ctx.fillStyle = 'rgba(80,40,150,.35)'; ctx.beginPath(); ctx.ellipse(x, y, d * 0.5, d * 0.31, 0, 0, TAU); ctx.fill();
    const a = k < 0.42 ? 0.7 * (1 - k / 0.42) + 0.04 : 0.04, L = d * 0.95; ctx.translate(x, y - d * 0.12); glowL(0, -L * 0.45, L * 0.55, '170,110,255', 0.7); for (const sd of [-1, 1]) { ctx.save(); ctx.rotate(sd * a); ctx.beginPath(); ctx.moveTo(-d * 0.075, 0); ctx.quadraticCurveTo(-d * 0.06, -L * 0.6, 0, -L); ctx.quadraticCurveTo(d * 0.02, -L * 0.6, d * 0.075, 0); ctx.closePath(); ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(230,210,255,.95)'; ctx.stroke(); ctx.fillStyle = '#160a28'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#c9a8ff'; ctx.stroke(); ctx.beginPath(); ctx.arc(0, d * 0.16, d * 0.1, 0, TAU); ctx.lineWidth = d * 0.045; ctx.strokeStyle = '#f0e6ff'; ctx.stroke(); ctx.lineWidth = d * 0.03; ctx.strokeStyle = ev ? '#ffcc33' : '#7a3aff'; ctx.stroke(); ctx.restore(); } ctx.beginPath(); ctx.arc(0, 0, d * 0.035, 0, TAU); ctx.fillStyle = '#ffd86a'; ctx.fill();
    if (k >= 0.42) { const q = (k - 0.42) / 0.58; ctx.strokeStyle = 'rgba(200,170,255,' + (1 - q) + ')'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(0, d * 0.05, d * (0.3 + q * 0.4), d * (0.3 + q * 0.4) * 0.62, 0, 0, TAU); ctx.stroke(); if (q < 0.25) txt('찰칵!', 0, -L - 20, Math.max(26, d * 0.1), '#e6d8ff', 'center', '#2a1050', 6); } }
  else if (s === 'flask') { if (k < 0.4) { const fy = y - d * 1.0 * (1 - k / 0.4); ctx.save(); ctx.translate(x, fy); ctx.rotate(k * 6); ctx.fillStyle = '#7cff6a'; ctx.beginPath(); ctx.arc(0, 0, d * 0.11, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#e8fff0'; ctx.stroke(); ctx.fillStyle = '#e8fff0'; ctx.fillRect(-d * 0.03, -d * 0.2, d * 0.06, d * 0.1); ctx.fillStyle = '#a0662a'; ctx.fillRect(-d * 0.035, -d * 0.24, d * 0.07, d * 0.05); ctx.restore(); }
    else { const q = Math.min(1, (k - 0.4) / 0.2); ctx.fillStyle = 'rgba(90,220,70,.55)'; ctx.beginPath(); ctx.ellipse(x, y, d * 0.5 * q, d * 0.31 * q, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#c8ffb0'; ctx.lineWidth = 4; ctx.stroke(); for (let i = 0; i < 7; i++) { const bx = x + Math.cos(i * 2.1) * d * 0.3 * q, by = y + Math.sin(i * 2.1) * d * 0.17 * q - ((G.t * 60 + i * 13) % 30); ctx.beginPath(); ctx.arc(bx, by, d * 0.022, 0, TAU); ctx.fillStyle = 'rgba(210,255,190,.9)'; ctx.fill(); } if (k < 0.6) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr = d * 0.5 * (k - 0.4) / 0.2; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * rr, y - d * 0.05 + Math.sin(a) * rr * 0.6); ctx.lineTo(x + Math.cos(a) * (rr + d * 0.06), y - d * 0.05 + Math.sin(a) * (rr + d * 0.06) * 0.6); ctx.stroke(); } } }
  else if (s === 'gear') { const R = d * 0.42; ctx.strokeStyle = 'rgba(255,220,140,.5)'; ctx.setLineDash([12, 10]); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y - 20, R, R * 0.62, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); for (let i = 0; i < (ev ? 3 : 2); i++) { const a = k * 9 + i / (ev ? 3 : 2) * TAU; sigGear(x + Math.cos(a) * R, y - 20 + Math.sin(a) * R * 0.62, d * 0.15, k * 18, '#d9b25a', '#6a4a1a'); } }
  else if (s === 'sonic') { const a0 = drawSigA(id), n = ev ? 6 : 4; if (k < 0.22) txt('둥!', x + Math.cos(a0) * 50, y - 60 + Math.sin(a0) * 30, Math.max(22, d * 0.07), '#fff4c8', 'center', '#1a2440', 5); for (let i = 0; i < n; i++) { const q = k * 1.25 - i * 0.14; if (q <= 0 || q >= 1) continue; const R = d * (0.12 + 0.75 * q), sp = 0.75 + 0.15 * q; ctx.save(); ctx.translate(x, y - 30); ctx.scale(1, 0.7); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(150,200,255,' + (0.45 * (1 - q)) + ')'; ctx.lineWidth = d * 0.07 * (1 - q * 0.5); ctx.beginPath(); ctx.arc(0, 0, R, a0 - sp, a0 + sp); ctx.stroke(); ctx.strokeStyle = 'rgba(235,248,255,' + (1 - q) + ')'; ctx.lineWidth = 3.5; ctx.beginPath(); for (let s2 = 0; s2 <= 16; s2++) { const aa = a0 - sp + s2 / 16 * sp * 2, rr = R + (s2 % 2 ? 6 : -6) * (1 - q); s2 ? ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : ctx.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.stroke(); ctx.restore(); } }
  else if (s === 'drum') { const pop = k < 0.15 ? 0.6 + k / 0.15 * 0.6 : 1.2 - Math.min(0.2, (k - 0.15)), dw = d * 0.22 * pop, dy = y - PH * 1.05; sigRingWave(x, y - 20, d * 1.1, k, s === 'drum' ? '200,230,255' : '255,255,255', 3, true); ctx.save(); ctx.translate(x, dy); const bh = dw * 1.1; const bg = ctx.createLinearGradient(-dw, 0, dw, 0); bg.addColorStop(0, '#7a1a12'); bg.addColorStop(0.45, '#d8442c'); bg.addColorStop(1, '#6a140e'); ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-dw, -bh * 0.5); ctx.quadraticCurveTo(-dw * 1.12, 0, -dw, bh * 0.5); ctx.lineTo(dw, bh * 0.5); ctx.quadraticCurveTo(dw * 1.12, 0, dw, -bh * 0.5); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2a0a06'; ctx.stroke();
    ctx.fillStyle = '#e9c45a'; for (let i = 0; i < 9; i++) { const sx = -dw + dw * 2 * (i + 0.5) / 9; ctx.beginPath(); ctx.arc(sx, -bh * 0.4, dw * 0.04, 0, TAU); ctx.arc(sx, bh * 0.4, dw * 0.04, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(0, bh * 0.5, dw, dw * 0.3, 0, 0, Math.PI); ctx.fillStyle = '#5a1008'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -bh * 0.5, dw, dw * 0.33, 0, 0, TAU); ctx.fillStyle = '#f4e2b6'; ctx.fill(); ctx.lineWidth = dw * 0.08; ctx.strokeStyle = '#8a2a18'; ctx.stroke();
    ctx.save(); ctx.translate(0, -bh * 0.5); ctx.scale(1, 0.33); const tr = dw * 0.5; ctx.beginPath(); ctx.arc(0, 0, tr, 0, Math.PI); ctx.arc(-tr / 2, 0, tr / 2, Math.PI, 0, true); ctx.arc(tr / 2, 0, tr / 2, Math.PI, 0); ctx.fillStyle = '#2a5ad0'; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, tr, Math.PI, TAU); ctx.arc(tr / 2, 0, tr / 2, 0, Math.PI, true); ctx.arc(-tr / 2, 0, tr / 2, 0, Math.PI); ctx.fillStyle = '#d8241e'; ctx.fill(); ctx.restore();
    const sw = k < 0.25 ? -0.9 + k / 0.25 * 0.9 : 0; for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * dw * 0.55, -bh * 0.5 - dw * 0.05); ctx.rotate(sd * (0.7 + sw)); ctx.fillStyle = '#8a5a2a'; ctx.fillRect(-dw * 0.04, -dw * 0.85, dw * 0.08, dw * 0.85); ctx.beginPath(); ctx.arc(0, -dw * 0.85, dw * 0.09, 0, TAU); ctx.fillStyle = '#f2d9a0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#4a2a10'; ctx.stroke(); ctx.restore(); }
    ctx.restore(); if (k < 0.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(220,240,255,' + (1 - k * 2) + ')'; ctx.lineWidth = 5; for (let b = 0; b < 4; b++) { const a = b / 4 * TAU + 0.5, ex = x + Math.cos(a) * d * 0.42, ey = y - 20 + Math.sin(a) * d * 0.26; let px = ex + 30, py = ey - d * 0.9; ctx.beginPath(); ctx.moveTo(px, py); for (let s = 0; s < 6; s++) { px += (ex - px) / (6 - s) + (s % 2 ? 22 : -22); py += (ey - py) / (6 - s); ctx.lineTo(px, py); } ctx.stroke(); } ctx.restore(); }
    if (k < 0.35) txt('둥!', x, dy - dw - 18, Math.max(30, d * 0.11), '#fff4c8', 'center', '#2a1400', 6); }
  else if (s === 'scroll') { const q = Math.min(1, k / 0.35), w = d * 0.85 * q, h = d * 0.32, sy = y - PH * 0.9; ctx.fillStyle = '#f3e4bf'; ctx.fillRect(x - w / 2, sy - h / 2, w, h); ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 3; ctx.strokeRect(x - w / 2, sy - h / 2, w, h); ctx.fillStyle = '#5a3418'; ctx.fillRect(x - w / 2 - 8, sy - h / 2 - 6, 12, h + 12); ctx.fillRect(x + w / 2 - 4, sy - h / 2 - 6, 12, h + 12); ctx.strokeStyle = 'rgba(40,30,20,.6)'; ctx.lineWidth = 2; for (let i = 1; i < 6; i++) { const lx = x - w / 2 + w * i / 6; ctx.beginPath(); ctx.moveTo(lx, sy - h * 0.35); ctx.lineTo(lx, sy + h * 0.35); ctx.stroke(); }
    if (k >= 0.35) { const q2 = Math.min(1, (k - 0.35) / 0.12), sc = 2.2 - 1.2 * q2, ss = d * 0.24 * sc; ctx.save(); ctx.translate(x, sy); ctx.rotate(-0.12); ctx.fillStyle = '#c8141e'; ctx.fillRect(-ss / 2, -ss / 2, ss, ss); ctx.strokeStyle = '#ffd0c0'; ctx.lineWidth = 3; ctx.strokeRect(-ss / 2 + 5, -ss / 2 + 5, ss - 10, ss - 10); txt('判', 0, ss * 0.18, ss * 0.62, '#fff1e6', 'center', false); ctx.restore(); if (q2 >= 1) sigRingWave(x, sy, d * 1.1, (k - 0.47) / 0.53, '255,70,60', 2, false); } }
  else if (s === 'lava') { sigPillar(x, y, d, k, '255,240,150', '255,90,30'); if (k > 0.45) for (let i = 0; i < 10; i++) { const f = ((k - 0.45) * 2 + i * 0.1) % 1; ctx.fillStyle = 'rgba(255,' + (140 + i * 8) + ',40,' + (1 - f) + ')'; ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.3) * d * 0.25 * f, y - d * 1.4 * f, d * 0.02, 0, TAU); ctx.fill(); } }
  else if (s === 'water') { sigPillar(x, y, d, k, '235,250,255', '80,170,255'); if (k > 0.45) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, f = ((k - 0.45) * 1.8 + i * 0.07) % 1, px = x + Math.cos(a) * d * 0.45 * f, py = y - d * 1.3 * Math.sin(f * Math.PI) * 0.8 + Math.sin(a) * d * 0.1; ctx.fillStyle = 'rgba(190,230,255,.95)'; ctx.beginPath(); ctx.ellipse(px, py, d * 0.018, d * 0.028, 0, 0, TAU); ctx.fill(); } }
  else if (s === 'light') sigPillar(x, y, d, k, '255,255,230', '255,200,80');
  else if (s === 'mirror') { const my = y - PH * 1.15, r = d * 0.17; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,240,180,' + (1 - k) + ')'; ctx.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + k; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, my + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * (r + d * 0.6 * Math.min(1, k * 2)), my + Math.sin(a) * (r + d * 0.6 * Math.min(1, k * 2))); ctx.stroke(); } FX.glow(ctx, x, my, r * 2.2, '255,245,200', 1 - k); ctx.restore(); ctx.beginPath(); ctx.arc(x, my, r, 0, TAU); const g = ctx.createRadialGradient(x - r * 0.3, my - r * 0.3, 2, x, my, r); g.addColorStop(0, '#fff6d8'); g.addColorStop(0.6, '#e2b86a'); g.addColorStop(1, '#a8743a'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * 0.2; ctx.strokeStyle = '#6a4a22'; ctx.stroke(); sigRingWave(x, y - 20, d * 1.1, k, '255,240,170', 2, false); }
  else if (s === 'gold') { glowL(x, y - 40, d * 0.45 * (1 - k * 0.5), '255,215,120', 0.8 * (1 - k)); ctx.save(); ctx.lineWidth = 3; for (let w = 0; w < 2; w++) sigRingWave(x, y - 20, d * (1.3 + w * 0.15), Math.min(1, k + w * 0.08), '255,215,90', 4, false); ctx.restore(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + k * 2, R = d * 0.5 * Math.min(1, k * 1.4); ctx.fillStyle = 'rgba(255,190,220,.9)'; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * R, y - 20 + Math.sin(a) * R * 0.62, d * 0.04, d * 0.02, a, 0, TAU); ctx.fill(); } }
  else if (s === 'windring') { /* VFX1-wind */ ctx.save(); ctx.strokeStyle = 'rgba(235,255,240,' + (0.9 * (1 - k)) + ')'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + k * 2, R = d * 0.5 * Math.min(1, k * 1.4 + 0.1), cx = x + Math.cos(a) * R, cy = y - 20 + Math.sin(a) * R * 0.62; ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + Math.cos(a + 1.2) * 26, cy + Math.sin(a + 1.2) * 16, cx + Math.cos(a + 2.2) * 14, cy + Math.sin(a + 2.2) * 10); } ctx.stroke(); ctx.restore(); if (k < 0.15 && G.emb) { for (let i = 0; i < 2; i++) { const a = rnd(0, TAU); FX.p({ kind: 'leaf', x: x + Math.cos(a) * d * 0.2, y: y - 20 + Math.sin(a) * d * 0.12, vx: Math.cos(a) * 420, vy: Math.sin(a) * 260, life: 0.6, s: 5, rot: a, vr: 9, c: i ? '#8fd06a' : '#c9b27a', drag: 2 }); } } }
  if (s === 'windring') { for (let i = 0; i < 3; i++) { const R = d * 0.5 * Math.min(1, k * 1.3 + i * 0.1); ctx.strokeStyle = 'rgba(170,240,190,' + (1 - k) + ')'; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(x, y - 20, R, R * 0.62, 0, k * 6 + i * 2, k * 6 + i * 2 + 2.2); ctx.stroke(); } }
  else if (s === 'stars') { const pts = []; for (let i = 0; i < 5; i++) pts.push([x + (i - 2) * d * 0.16, y - d * (0.95 + 0.12 * Math.sin(i * 1.7))]); const q = Math.min(1, k / 0.35); ctx.strokeStyle = 'rgba(200,220,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < Math.max(1, Math.ceil(q * 5)); i++) { i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[0][0], pts[0][1]); } ctx.stroke(); for (const P of pts) glowL(P[0], P[1], d * 0.07, '255,240,170', 0.95); /* VFX1-stars 별 글자 대신 반짝이 */
    if (k >= 0.35 && k < 0.55) { const f = (k - 0.35) / 0.2, sx = x, sy = y - d * 0.95 * (1 - f); glowL(sx, sy, d * 0.2, '255,220,120', 1); ctx.save(); ctx.translate(sx - d * 0.3 * (1 - f), sy); if (!pImg('star', d * 0.34, 0.6)) txt('★', 0, d * 0.08, d * 0.25, '#ffe060', 'center', '#5a2a00', 6); ctx.restore(); } /* VFX1-fstar 별똥별 그림 */ if (k >= 0.55) sigRingWave(x, y, d * 1.1, (k - 0.55) / 0.45, '255,200,90', 3, false); }
  else if (s === 'frost') { /* VFX1-frost 서리 금이 번지고 얼음 결정이 땅에서 솟음 */ const q = Math.min(1, k / 0.25), sp = k < 0.18 ? 0 : Math.min(1, (k - 0.18) / 0.15);
    ctx.fillStyle = 'rgba(200,235,255,.3)'; ctx.beginPath(); ctx.ellipse(x, y, d * 0.5 * q, d * 0.31 * q, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(235,250,255,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; ctx.moveTo(x, y); for (let j = 1; j <= 3; j++) { const aa = a + (j % 2 ? 0.16 : -0.16); ctx.lineTo(x + Math.cos(aa) * d * 0.15 * j * q, y + Math.sin(aa) * d * 0.093 * j * q); } } ctx.stroke();
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + i * 0.7, rr = d * (0.14 + 0.28 * ((i * 37) % 10) / 10), px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.62, h = d * (0.13 + 0.12 * ((i * 53) % 10) / 10) * sp, w = d * 0.04;
      ctx.fillStyle = '#a9dcff'; ctx.beginPath(); ctx.moveTo(px - w, py); ctx.lineTo(px - w * 0.15, py - h); ctx.lineTo(px + w * 0.35, py - h * 0.82); ctx.lineTo(px + w, py); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.moveTo(px - w * 0.7, py); ctx.lineTo(px - w * 0.15, py - h); ctx.lineTo(px + w * 0.05, py); ctx.closePath(); ctx.fill(); }
    if (k > 0.3 && k < 0.5) glowL(x, y - d * 0.1, d * 0.4, '200,240,255', (0.5 - k) * 4); }
  else if (s === 'vine') { /* VFX1-vine 흙이 갈라지며 가시 덩굴이 솟아 감김 */ const q = Math.min(1, k / 0.3);
    ctx.fillStyle = 'rgba(70,48,28,.38)'; ctx.beginPath(); ctx.ellipse(x, y, d * 0.48 * q, d * 0.3 * q, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.4, bx = x + Math.cos(a) * d * 0.36, by = y + Math.sin(a) * d * 0.22, h = d * 0.46 * q * (0.8 + 0.3 * Math.sin(i * 1.9)), sw = Math.sin(G.t * 3 + i) * d * 0.05, sd = bx > x ? -1 : 1, tx = bx + sd * d * 0.12, ty = by - h;
      ctx.lineCap = 'round'; ctx.strokeStyle = '#2f7a24'; ctx.lineWidth = d * 0.045; ctx.beginPath(); ctx.moveTo(bx, by); ctx.bezierCurveTo(bx + sw - sd * d * 0.06, by - h * 0.4, tx - sd * d * 0.1 - sw, by - h * 0.75, tx, ty); ctx.stroke(); ctx.strokeStyle = '#86d65e'; ctx.lineWidth = d * 0.014; ctx.stroke();
      ctx.fillStyle = '#1f5a18'; ctx.beginPath(); for (let j = 1; j <= 3; j++) { const ty2 = by - h * j / 4, tx2 = bx + (tx - bx) * j / 4; ctx.moveTo(tx2 - 3, ty2); ctx.lineTo(tx2 - sd * d * 0.04, ty2 - 4); ctx.lineTo(tx2 + 3, ty2 + 2); } ctx.fill();
      ctx.fillStyle = '#5fbf3a'; ctx.beginPath(); ctx.ellipse(tx, ty, d * 0.05, d * 0.022, sd * 0.6, 0, TAU); ctx.fill(); } }
  else if (s === 'petal') { /* VFX1-petal 꽃잎이 소용돌이치며 내려와 꽃이 핌 */
    for (let i = 0; i < 14; i++) { const f = (k * 1.3 + i * 0.071) % 1, a = i * 2.4 + G.t * 2, rr = d * 0.35 * (1 - f * 0.6), px = x + Math.cos(a) * rr, py = y - d * 0.8 * (1 - f) + Math.sin(a) * rr * 0.3; ctx.fillStyle = i % 3 ? '#ff9ccc' : '#ffd6ea'; ctx.beginPath(); ctx.ellipse(px, py, d * 0.032, d * 0.017, a, 0, TAU); ctx.fill(); }
    if (k > 0.45) { const bl = Math.min(1, (k - 0.45) / 0.2); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + k; ctx.fillStyle = '#ff86bd'; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * d * 0.09 * bl, y - 6 + Math.sin(a) * d * 0.055 * bl, d * 0.09 * bl, d * 0.05 * bl, a, 0, TAU); ctx.fill(); } ctx.fillStyle = '#ffe070'; ctx.beginPath(); ctx.arc(x, y - 6, d * 0.035 * bl + 0.5, 0, TAU); ctx.fill(); } }
  else if (s === 'flame') { /* VFX1-flame 불부채가 펼쳐지듯 불길 살이 퍼짐 */ const q = Math.min(1, k / 0.3), op = Math.min(1, k / 0.35), R = d * 0.5, px0 = x, py0 = y + R * 0.18;
    ctx.fillStyle = 'rgba(60,20,10,.35)'; ctx.beginPath(); ctx.ellipse(x, y, R * q, R * 0.62 * q, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) / 3 * 1.15 * op, L = R * (0.95 + 0.08 * Math.sin(G.t * 16 + i)), ex = px0 + Math.cos(a) * L, ey = py0 + Math.sin(a) * L * 0.8; ctx.fillStyle = i % 2 ? 'rgba(255,175,55,.8)' : 'rgba(255,85,25,.8)'; ctx.beginPath(); ctx.moveTo(px0, py0); ctx.quadraticCurveTo(px0 + Math.cos(a - 0.14) * L * 0.6, py0 + Math.sin(a - 0.14) * L * 0.48, ex, ey); ctx.quadraticCurveTo(px0 + Math.cos(a + 0.14) * L * 0.6, py0 + Math.sin(a + 0.14) * L * 0.48, px0, py0); ctx.fill(); } ctx.restore();
    ctx.strokeStyle = '#7a2a10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px0, py0, R * 0.95, -Math.PI / 2 - 1.15 * op, -Math.PI / 2 + 1.15 * op); ctx.stroke(); }
  else if (s === 'flame' || s === 'frost' || s === 'vine' || s === 'petal') { const q = Math.min(1, k / 0.3), C = s === 'flame' ? '255,120,40' : s === 'frost' ? '170,225,255' : s === 'vine' ? '80,190,70' : '255,160,200'; ctx.fillStyle = rgba(C, 0.35); ctx.beginPath(); ctx.ellipse(x, y, d * 0.5 * q, d * 0.31 * q, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba(C, 0.95); ctx.lineWidth = 5; ctx.stroke();
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + i, px = x + Math.cos(a) * d * 0.36 * q, py = y + Math.sin(a) * d * 0.22 * q; if (s === 'flame') { const hh = d * (0.12 + 0.06 * Math.sin(G.t * 20 + i)); ctx.fillStyle = i % 2 ? '#ffcc40' : '#ff6a20'; ctx.beginPath(); ctx.moveTo(px - d * 0.035, py); ctx.quadraticCurveTo(px, py - hh * 1.4, px + d * 0.035, py); ctx.fill(); } else if (s === 'frost') { ctx.fillStyle = '#eaf8ff'; ctx.beginPath(); ctx.moveTo(px, py - d * 0.1 * q); ctx.lineTo(px - d * 0.025, py); ctx.lineTo(px + d * 0.025, py); ctx.fill(); } else if (s === 'vine') { ctx.strokeStyle = '#3c9a2c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px, py - d * 0.04, d * 0.045, 0, Math.PI * 1.5); ctx.stroke(); } else { const fy = py - d * 0.6 * (1 - ((k * 1.5 + i * 0.13) % 1)); ctx.fillStyle = '#ffb0d0'; ctx.beginPath(); ctx.ellipse(px, fy, d * 0.022, d * 0.013, i, 0, TAU); ctx.fill(); } } }
  else if (s === 'wheel') { /* VFX1-wheel */ const R = d * 0.45, rot = k * 10; ctx.save(); ctx.translate(x, y - 20); ctx.scale(1, 0.62); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,190,80,.85)'; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i / 8 * TAU; ctx.moveTo(Math.cos(a) * R * 0.15, Math.sin(a) * R * 0.15); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); } ctx.stroke(); ctx.fillStyle = 'rgba(255,110,30,.75)'; ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = rot + i / 12 * TAU, c1 = Math.cos(a), s1 = Math.sin(a), L = R * (1.22 + 0.08 * Math.sin(G.t * 20 + i)); ctx.moveTo(c1 * R - s1 * 9, s1 * R + c1 * 9); ctx.quadraticCurveTo(Math.cos(a - 0.12) * L, Math.sin(a - 0.12) * L, Math.cos(a - 0.25) * L, Math.sin(a - 0.25) * L); ctx.lineTo(c1 * R + s1 * 9, s1 * R - c1 * 9); } ctx.fill(); ctx.restore(); }
  if (s === 'wheel') { const R = d * 0.45; for (let i = 0; i < 8; i++) { const a = k * 12 + i / 8 * TAU, px = x + Math.cos(a) * R, py = y - 20 + Math.sin(a) * R * 0.62; glowL(px, py, d * 0.08, '255,140,40', 1); } ctx.strokeStyle = 'rgba(255,150,40,.9)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(x, y - 20, R, R * 0.62, 0, 0, TAU); ctx.stroke(); }
  ctx.restore();
}
function sigTornado(x, y, d, c, al) { ctx.save(); ctx.globalAlpha = al; for (let i = 0; i < 7; i++) { const q = i / 6, w = d * (0.18 + 0.42 * q), yy = y - d * 1.2 * q; ctx.strokeStyle = rgba(c, 0.9 - q * 0.3); ctx.lineWidth = 11; ctx.beginPath(); ctx.ellipse(x + Math.sin(G.t * 6 + i) * d * 0.05, yy, w, w * 0.3, 0, G.t * 8 + i, G.t * 8 + i + 4.5); ctx.stroke(); } ctx.restore(); }
function sigChain(e) { const k = 1 - e.t / e.life, c = e.c || '170,120,255', dx = e.x2 - e.x1, dy = e.y2 - e.y1, L = Math.hypot(dx, dy), n = Math.max(2, Math.floor(L / 22)); ctx.save(); ctx.globalAlpha = sigFade(k); if (sigBase(e.id) === 'k_bukchae' || sigBase(e.id) === 'beonbuk') { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(220,240,255,1)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(e.x1, e.y1); for (let i = 1; i <= 8; i++) { const f = i / 8; ctx.lineTo(e.x1 + dx * f + (i < 8 ? rnd(-18, 18) : 0), e.y1 + dy * f + (i < 8 ? rnd(-18, 18) : 0)); } ctx.stroke(); FX.glow(ctx, e.x2, e.y2, sigPH() * 0.25, '200,230,255', 1); ctx.restore(); return; } ctx.strokeStyle = rgba(c, 1); ctx.lineWidth = 4; for (let i = 0; i < n; i++) { const f = (i + 0.5) / n; ctx.beginPath(); ctx.ellipse(e.x1 + dx * f, e.y1 + dy * f, 9, 5, Math.atan2(dy, dx) + (i % 2 ? Math.PI / 2 : 0), 0, TAU); ctx.stroke(); } ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, e.x2, e.y2, sigPH() * 0.22, c, 1); ctx.restore(); }
function sigStampDraw(e) { const k = 1 - e.t / e.life, q = Math.min(1, k / 0.15), ss = sigPH() * 0.45 * (2 - q); ctx.save(); ctx.globalAlpha = sigFade(k); ctx.translate(e.x, e.y); ctx.rotate(-0.15); ctx.fillStyle = '#c8141e'; ctx.fillRect(-ss / 2, -ss / 2, ss, ss); ctx.strokeStyle = '#ffd0c0'; ctx.lineWidth = 3; ctx.strokeRect(-ss / 2 + 4, -ss / 2 + 4, ss - 8, ss - 8); txt('斬', 0, ss * 0.2, ss * 0.65, '#fff', 'center', false); ctx.restore(); }
function sigShot(b, s) { const dd = Math.max(sigPH() * 0.8, 90) * (s === 'butterfly' || s === 'cannon' || s === 'shadow' || s === 'ghost' ? 1.6 : 1), a = Math.atan2(b.vy, b.vx); ctx.save(); ctx.translate(b.x, b.y);
  /* FANP3-draw */ const P3 = (s === 'blade' && sigBase(b.ico) === 'yukdo') ? projImg('yukdo') : s === 'iceshard' ? projImg('icefan') : (s === 'windarrow' || s === 'stararrow' || s === 'lightarrow') ? projImg('arrow') : null;
  if (P3) {
    if (s === 'blade') { ctx.rotate(G.t * 12 + b.x * 0.01); const w = dd * 0.85, h = w * P3.naturalHeight / P3.naturalWidth; ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, 0, 0, dd * 0.4, '255,140,40', 0.55); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(P3, -w / 2, -h / 2, w, h); }
    else if (s === 'iceshard') { ctx.rotate(G.t * 9 + b.x * 0.01); const w = dd * 0.6, h = w * P3.naturalHeight / P3.naturalWidth; ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, 0, 0, dd * 0.35, '150,210,255', 0.5); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(P3, -w / 2, -h / 2, w, h); }
    else { const C = s === 'windarrow' ? '120,240,140' : s === 'stararrow' ? '190,160,255' : '255,220,110'; ctx.rotate(a); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createLinearGradient(0, 0, -dd * 1.1, 0); gr.addColorStop(0, 'rgba(' + C + ',.75)'); gr.addColorStop(1, 'rgba(' + C + ',0)'); ctx.strokeStyle = gr; ctx.lineWidth = dd * 0.1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-dd * 0.35, 0); ctx.lineTo(-dd * 1.1, 0); ctx.stroke(); FX.glow(ctx, 0, 0, dd * 0.22, C, 0.6);
      if (s === 'stararrow') for (let i = 0; i < 3; i++) { const t = (G.t * 3 + i / 3) % 1; ctx.fillStyle = 'rgba(255,255,255,' + (1 - t) + ')'; ctx.beginPath(); ctx.arc(-dd * (0.4 + t * 0.6), Math.sin(i * 2.1 + G.t * 9) * dd * 0.08, dd * 0.03, 0, TAU); ctx.fill(); }
      if (s === 'windarrow') { ctx.strokeStyle = 'rgba(160,255,180,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-dd * 0.3, 0, dd * 0.18, dd * 0.07, 0, G.t * 14, G.t * 14 + 4.5); ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over'; const w = dd * 0.75, h = w * P3.naturalHeight / P3.naturalWidth; ctx.drawImage(P3, -w * 0.8, -h / 2, w, h); }
  } else
  if (s === 'butterfly' && projImg('butterfly')) { /* VFX1-nabi */ const f = Math.abs(Math.sin(G.t * 16 + b.x * 0.01)); ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, 0, 0, dd * 0.45, '255,140,200', 0.55); ctx.globalCompositeOperation = 'source-over'; if (Math.random() < 0.3) FX.p({ kind: 'glow', x: b.x, y: b.y, life: 0.35, s: 5, s2: 1, c: '255,200,230' }); ctx.rotate(a + Math.PI / 2); ctx.scale(0.3 + 0.7 * f, 1); pImg('butterfly', dd * 0.72); }
  else if (s === 'cannon' && projImg('cannon')) { /* VFX1-cannon */ if (Math.random() < 0.2) FX.smoke(b.x, b.y, 1, '90,84,78', 8, 20); pImg('cannon', dd * 0.95, a); }
  else if (s === 'ghost' && projImg('gwisin')) { /* VFX1-gwisin */ ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, 0, -dd * 0.1, dd * 0.5, '150,80,255', 0.6); ctx.globalCompositeOperation = 'source-over'; if (b.vx < 0) ctx.scale(-1, 1); ctx.translate(0, Math.sin(G.t * 8 + b.x * 0.03) * 4); pImg('gwisin', dd * 0.72); }
  else if (s === 'butterfly') { const f = Math.abs(Math.sin(G.t * 18 + b.x * 0.01)); ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, 0, 0, dd * 0.5, '255,140,200', 0.6); ctx.globalCompositeOperation = 'source-over'; for (const sd of [-1, 1]) { ctx.fillStyle = '#ff8ac8'; ctx.beginPath(); ctx.ellipse(sd * dd * 0.2 * f, -dd * 0.08, dd * 0.22 * f + 2, dd * 0.16, sd * 0.4, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffd0ea'; ctx.beginPath(); ctx.ellipse(sd * dd * 0.15 * f, dd * 0.1, dd * 0.14 * f + 2, dd * 0.1, sd * 0.6, 0, TAU); ctx.fill(); } ctx.fillStyle = '#4a2040'; ctx.fillRect(-2, -dd * 0.18, 4, dd * 0.36); }
  else if (s === 'cannon') { ctx.rotate(a); const g = ctx.createLinearGradient(-dd * 1.2, 0, 0, 0); g.addColorStop(0, 'rgba(255,120,30,0)'); g.addColorStop(1, 'rgba(255,200,80,.95)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -dd * 0.18); ctx.lineTo(-dd * 1.2, 0); ctx.lineTo(0, dd * 0.18); ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, dd * 0.22, 0, TAU); ctx.fillStyle = '#2a2622'; ctx.fill(); ctx.strokeStyle = '#ffb040'; ctx.lineWidth = 3; ctx.stroke(); }
  else if (s === 'windarrow' || s === 'stararrow' || s === 'lightarrow') { ctx.rotate(a); const C = s === 'windarrow' ? '120,240,140' : s === 'stararrow' ? '200,200,255' : '255,220,110'; ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba(C, 0.5); ctx.lineWidth = dd * 0.16; ctx.beginPath(); ctx.moveTo(-dd * 1.4, 0); ctx.lineTo(0, 0); ctx.stroke(); ctx.strokeStyle = rgba(C, 1); ctx.lineWidth = dd * 0.06; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = s === 'windarrow' ? '#e0ffe4' : '#fffbe0'; ctx.beginPath(); ctx.moveTo(dd * 0.35, 0); ctx.lineTo(-dd * 0.05, -dd * 0.14); ctx.lineTo(-dd * 0.05, dd * 0.14); ctx.fill(); if (s === 'stararrow') for (let i = 1; i < 5; i++) txt('✦', -dd * 0.3 * i, Math.sin(G.t * 10 + i) * 6 + 5, 14, '#fff', 'center', false); }
  else if ((s === 'blade' && sigBase(b.ico) === 'k_kalchum' && projImg('kal')) || (s === 'qi' && projImg('qi'))) { /* FANP2-draw */
    const I = projImg(s === 'qi' ? 'qi' : 'kal');
    if (s === 'qi') { ctx.rotate(a); const h = dd * 0.95, w = h * I.naturalWidth / I.naturalHeight; for (let j = 2; j >= 0; j--) { ctx.globalAlpha = j ? 0.25 / j : 1; ctx.drawImage(I, -w * 0.6 - j * dd * 0.28, -h / 2, w, h); } ctx.globalAlpha = 1; }
    else { ctx.rotate(G.t * 12 + b.x * 0.01); const w = dd * 0.85, h = w * I.naturalHeight / I.naturalWidth; ctx.globalAlpha = 0.3; ctx.rotate(-0.5); ctx.drawImage(I, -w / 2, -h / 2, w, h); ctx.rotate(0.5); ctx.globalAlpha = 1; ctx.drawImage(I, -w / 2, -h / 2, w, h); }
  }
  else if (s === 'blade' || s === 'qi') { ctx.rotate(s === 'blade' ? G.t * 14 : a); ctx.strokeStyle = s === 'blade' ? '#f0f0ff' : '#bff6ff'; ctx.lineWidth = dd * 0.12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, dd * 0.4, -1.1, 1.1); ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, 0, 0, dd * 0.5, s === 'blade' ? '220,220,255' : '150,240,255', 0.6); }
  else if (s === 'iceshard') { ctx.rotate(a); ctx.fillStyle = '#e6f8ff'; ctx.beginPath(); ctx.moveTo(dd * 0.45, 0); ctx.lineTo(0, -dd * 0.14); ctx.lineTo(-dd * 0.35, 0); ctx.lineTo(0, dd * 0.14); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#6ac8ff'; ctx.lineWidth = 3; ctx.stroke(); }
  else if (s === 'shadow' || s === 'ghost') { ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, 0, -dd * 0.3, dd * 0.6, '150,80,255', 0.7); ctx.globalCompositeOperation = 'source-over'; if (s === 'shadow') { ctx.globalAlpha = 0.75; ctx.fillStyle = '#2a1640'; ctx.beginPath(); ctx.ellipse(0, -dd * 0.15, dd * 0.2, dd * 0.38, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -dd * 0.62, dd * 0.15, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.fillRect(-dd * 0.3, -dd * 0.78, dd * 0.6, dd * 0.06); ctx.fillStyle = '#ff4a6a'; ctx.fillRect(-dd * 0.07, -dd * 0.66, dd * 0.04, dd * 0.03); ctx.fillRect(dd * 0.03, -dd * 0.66, dd * 0.04, dd * 0.03); } else { ctx.fillStyle = 'rgba(235,225,255,.92)'; ctx.beginPath(); ctx.arc(0, -dd * 0.2, dd * 0.22, Math.PI, 0); for (let i = 0; i <= 6; i++) ctx.lineTo(dd * 0.22 - i * dd * 0.44 / 6, dd * 0.1 + (i % 2 ? 0 : dd * 0.08)); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#2a1050'; ctx.beginPath(); ctx.arc(-dd * 0.07, -dd * 0.22, dd * 0.035, 0, TAU); ctx.arc(dd * 0.07, -dd * 0.22, dd * 0.035, 0, TAU); ctx.fill(); } }
  ctx.restore(); }

/* 번개 북: 음파가 첫 적에 닿으면 전기가 적에서 적으로 튕겨 이어진다(보이는 것만, 피해는 그대로) */
function sonicChain(id, p, R, A, c) { const es = G.enemies.filter(e => !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < R).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)); if (!es.length) return; const N = A ? 6 : 4, used = [es[0]]; const hop = (from, cur, i, br) => { G.queue.push({ t: 0.16 + i * 0.08, fn: () => { if (cur.dead && i > 0) return; sigSeg('ev_k_bukchae', from.x, from.y - (from.hh || 60) * 0.5, cur.x, cur.y - cur.hh * 0.5, '200,230,255'); FX.ring(cur.x, cur.y - cur.hh * 0.5, sigPH() * 0.3, '200,230,255', 0.25, 5); FX.ring(cur.x, cur.y - cur.hh * 0.5, sigPH() * 0.18, '255,255,255', 0.18, 3); cur.reEl = 'thunder'; cur.reT = 0.5; if (!(cur.boss || cur.elite)) { const a = Math.atan2(cur.y - from.y, cur.x - from.x); cur.x += Math.cos(a) * 9; cur.y += Math.sin(a) * 6; } FX.spark(cur.x, cur.y - cur.hh * 0.5, '220,240,255', 5, 260); } }); };
  let from = { x: p.x, y: p.y - 10, hh: 60 }, cur = es[0]; hop(from, cur, 0); for (let i = 1; i < N; i++) { let nx = null, bd = 1e9; for (const e of G.enemies) { if (e.dead || used.includes(e)) continue; const dd = Math.hypot(e.x - cur.x, e.y - cur.y); if (dd < 260 && dd < bd) { bd = dd; nx = e; } } if (!nx) break; used.push(nx); hop(cur, nx, i); if (A && i === 2) { let n2 = null, b2 = 1e9; for (const e of G.enemies) { if (e.dead || used.includes(e)) continue; const dd = Math.hypot(e.x - cur.x, e.y - cur.y); if (dd < 260 && dd < b2) { b2 = dd; n2 = e; } } if (n2) { used.push(n2); hop(cur, n2, i); } } cur = nx; } }

/* 계열별 맞는 반응·쓰러짐(사용자 11-29: 기술에 맞는 장면도 특성에 따라 연출) — 한 프레임 반응 수 상한, 원활 모드면 줄임 */
const RE_C = { fire: '255,130,50', ice: '150,220,255', thunder: '230,240,255', qi: '255,215,90', dark: '170,100,255', metal: '230,230,240', wind: '210,190,140', nature: '120,230,90' };
function hitReact(e, el, src, dmg) {
  if (!el || !RE_C[el] || src === 'building' && Math.random() < 0.6) return;
  e.reEl = el; e.reT = 0.5; if (el === 'thunder') e.shakeT = 0.18;
  const big = e.boss || e.elite || e.nem; if (G.reF !== G.t) { G.reF = G.t; G.reB = 0; } if (G.reB > (G.low ? 5 : 16)) return; G.reB++;
  const c = RE_C[el], x = e.x, y = e.y - e.hh * 0.5, n = big ? 2 : 4;
  if (el === 'fire') { FX.spark(x, y, c, n - 1, 160); FX.ember(x, y, '255,150,50', 2, 90); if (!big) e.sootT = 1.4; /* VFX1-hfi 불티 */ }
  else if (el === 'ice') { FX.spark(x, y, c, n - 2, 200); FX.shard(x, y, big ? 2 : 3); FX.drop(x, y, 2); /* VFX1-hice 서리 결정·물보라 */ }
  else if (el === 'thunder') { FX.spark(x, y, c, n - 2, 260); FX.arc(x, y, e.r * 1.6 + 10, 2); /* VFX1-hth 전기 갈래 */ }
  else if (el === 'qi') { FX.spark(x, y, c, n, 200); FX.ring(x, y, e.r * 1.6, c, 0.18, 3); }
  else if (el === 'dark') { for (let i = 0; i < n - 1; i++) FX.p({ kind: 'glow', x: x + rnd(-8, 8), y: y, vx: rnd(-15, 15), vy: rnd(-90, -50), life: 0.5, s: 12, s2: 3, c }); }
  else if (el === 'metal') { FX.spark(x, y, '255,232,160', 3, 340); /* VFX1-hme 쇠 불꽃 튐 */ e.slashT = 0.22; e.slashA = rnd(-0.6, 0.6); if (!big && src === 'skill') { e.x += (e.x > G.player.x ? 1 : -1) * 6; } }
  else if (el === 'wind') { FX.debris(e.x, e.y, 2, '#b59a6a', 120); /* VFX1-hwi 흙먼지 */ FX.smoke(e.x, e.y, 2, c, 12, 30); if (!big) { const a = Math.atan2(e.y - G.player.y, e.x - G.player.x); e.x += Math.cos(a) * 7; e.y += Math.sin(a) * 5; e.tiltT = 0.3; } }
  else if (el === 'nature') { FX.leafs(x, y, n - 1); /* VFX1-hna 잎 */ if (!big) e.vineT = 0.6; }
}
function killReact(e) {
  { if (G.reF !== G.t) { G.reF = G.t; G.reB = 0; } if (!(e.boss || e.elite) && G.reB <= (G.low ? 6 : 20)) { G.reB++; const yy = e.y - e.hh * 0.45; FX.ring(e.x, yy, e.r * 1.9, '255,250,235', 0.15, 3); FX.spark(e.x, yy, '255,240,200', G.low ? 2 : 4, 210); } }   /* 손맛(11-30): 처치 '팡' */
  const el = e.reT > 0 || (e.reEl && e.reT > -0.3) ? e.reEl : null; if (!el || !RE_C[el]) return; if (G.reF !== G.t) { G.reF = G.t; G.reB = 0; } if (G.reB > (G.low ? 6 : 20)) return; G.reB += 2;
  const c = RE_C[el], x = e.x, y = e.y - e.hh * 0.5, k = e.boss || e.elite ? 2 : 1;
  if (el === 'fire') { FX.smoke(x, y, 4 * k, '60,50,45', 18, 50); FX.spark(x, y, '255,160,60', 3 * k, 180); FX.ember(x, y, '255,140,40', 4 * k, 140); /* VFX1-kfi 재·불티 */ }
  else if (el === 'ice') { FX.shard(x, y, 6 * k); FX.drop(x, y, 3); /* VFX1-kice 얼음이 깨짐 */ FX.spark(x, y, '220,245,255', 4 * k, 300); FX.ring(x, y, e.r * 2, c, 0.25, 4); }
  else if (el === 'thunder') { FX.arc(x, y, e.r * 2 + 16, 3); /* VFX1-kth */ FX.smoke(x, y, 3 * k, '40,40,50', 14, 50); FX.spark(x, y, c, 5 * k, 280); }
  else if (el === 'dark') { for (let i = 0; i < 3 * k; i++) FX.p({ kind: 'glow', x: x + rnd(-10, 10), y: y - 10, vx: rnd(-20, 20), vy: rnd(-140, -80), life: 0.8, s: 16, s2: 4, c }); }
  else if (el === 'nature') { FX.leafs(x, y, 4 * k); FX.leafs(x, y, 2 * k, '#ff9ccc'); /* VFX1-kna 잎·꽃잎 흩날림 */ }
  else if (el === 'qi') { FX.ring(x, y, e.r * 2.4, c, 0.3, 5); FX.spark(x, y, c, 6 * k, 220); }
  else if (el === 'metal') { FX.spark(x, y, '255,225,150', 6 * k, 300); FX.debris(x, y, 3 * k, '#8a8f98', 220); /* VFX1-kme 쇳조각 */ }
  else if (el === 'wind') { FX.smoke(e.x, e.y, 4 * k, c, 16, 40); FX.debris(e.x, e.y, 3 * k, '#b59a6a', 160); /* VFX1-kwi */ }
}
function headWk(e, el, big) { const h = (D.EL[el] || {}).c || '#ffa040', n = parseInt(h.slice(1), 16); e.wkC = ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); e.wkT = 0.22; if (big) FX.ring(e.x, e.y - e.hh * 0.5, Math.max(70, e.hh * 0.75), e.wkC, 0.4, 7); }   /* HEAD1-fn 약점 맞음: 계열 색 섬광 */
function drawReact(e, x, y) {
  const dt = 1 / 60; if (e.reT > -1) e.reT -= dt; const hy = y - e.hh * 0.5, el = e.reEl;
  if (e.reT > 0 && el && RE_C[el]) { const k = e.reT / 0.5, PR = Math.max(e.hh * 0.6, sigPH() * 0.24); glowL(x, hy, PR, RE_C[el], 0.7 * k); if (!(e.boss || e.elite)) { ctx.save(); ctx.globalAlpha = 0.8 * k; ctx.strokeStyle = 'rgba(' + RE_C[el] + ',1)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, hy, PR * (1.3 - k * 0.5), PR * (1.3 - k * 0.5) * 0.8, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    if (el === 'thunder') { ctx.save(); ctx.strokeStyle = 'rgba(235,245,255,' + (0.9 * k) + ')'; ctx.lineWidth = 2.5; for (let j = 0; j < 2; j++) { ctx.beginPath(); let px = x - e.r * 1.2, py = hy - e.hh * 0.3 + j * e.hh * 0.4; ctx.moveTo(px, py); for (let s = 0; s < 5; s++) { px += e.r * 0.5; py += rnd(-9, 9); ctx.lineTo(px, py); } ctx.stroke(); } ctx.restore(); }
  }
  if (e.sootT > 0) { e.sootT -= dt; ctx.save(); ctx.globalAlpha = Math.min(0.35, e.sootT * 0.3); ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.ellipse(x, hy, e.r * 0.9, e.hh * 0.45, 0, 0, TAU); ctx.fill(); ctx.restore(); if (Math.random() < 0.12) FX.p({ kind: 'glow', x: x + rnd(-8, 8), y: hy, vx: 0, vy: -60, life: 0.4, s: 6, s2: 1, c: '255,140,40' }); }
  if (e.slashT > 0) { e.slashT -= dt; const k = e.slashT / 0.22; ctx.save(); ctx.translate(x, hy); ctx.rotate(e.slashA || 0); ctx.strokeStyle = 'rgba(255,255,255,' + k + ')'; ctx.lineWidth = 5 * k + 1; ctx.beginPath(); ctx.arc(0, 0, Math.max(e.r * 1.4, sigPH() * 0.22), -2.4, -0.7); ctx.stroke(); ctx.restore(); }
  if (e.vineT > 0) { e.vineT -= dt; ctx.save(); ctx.globalAlpha = Math.min(1, e.vineT * 3); ctx.strokeStyle = '#4caf3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y - 6, e.r * 1.2, e.r * 0.5, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#8be06a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 16, e.r * 1.05, e.r * 0.42, 0.3, 0, TAU); ctx.stroke(); ctx.restore(); }
  if (e.fearT > 0 && !e.dead) { e.fearT -= dt; ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#8a8a9a'; ctx.beginPath(); ctx.ellipse(x, hy, e.r * 1.1, e.hh * 0.5, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = '#0e0616'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sd * e.r * 0.9, y + 4); ctx.quadraticCurveTo(x + sd * e.r * 0.9, y - e.hh * 0.25, x + sd * e.r * 0.35, y - e.hh * 0.3); ctx.stroke(); } ctx.restore(); /* HEAD1-fear '…' 글자 뺌 */ ctx.save(); ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.ellipse(x + e.r * 0.8, y - e.hh * 0.85 + ((G.t * 30) % 10), 4, 6, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  if (false) { /* VFX1-stun2 별 글자 중복 끔 */ const n = 3; for (let i = 0; i < n; i++) { const a = G.t * 5 + i / n * TAU; txt('★', x + Math.cos(a) * e.r * 1.1, y - e.hh - 12 + Math.sin(a) * 5, 16, '#ffe35a', 'center', '#3a2a00', 3); } }
}

/* 기술 쿨타임 바닥(사용자 11-29: 쿨타임이 너무 짧으면 어수선) — 한 번 한 번이 사건이 되게. 늘어난 만큼 한 방 피해를 올려 초당 피해는 그대로 */
const SK_PROJ = { ghost: 1, ice: 1, talisman: 1, nabi: 1 };
function skBig(id, S) { if (SK_PROJ[id]) return false; const t = S && S.gen && S.gen.t; return !(t === 'fan' || t === 'six' || t === 'shot' || t === 'chain'); }
function skFloor(id, S) { return skBig(id, S) ? 4.2 : 2.0; }
function skRate() { return (G.trT && G.trT.cdK || 1) / Math.pow(0.9, fxN('skillCd10')); }
function skKf(id, S) { const n = G.skNat && G.skNat[id], fl = skFloor(id, S), w = id === 'gawi' || id === 'ghost' ? 0.25 : 0.55; return n && n < fl ? 1 + (fl / n - 1) * w : 1; }
function skBusy() { const B = G.bigT || (G.bigT = []); while (B.length && G.t - B[0] > 0.35) B.shift(); return B.length >= 2; }
function skPost(pre) {
  const r = skRate(); G.skNat = G.skNat || {};
  for (const id in G.sk) { const a = G.skT[id]; if (!(a > 0.35 && a > (pre[id] || 0) + 1e-6)) continue;
    const S = SKILLS.find(s => s.id === id); if (!S || S.kind !== 'atk') continue;
    const nat = a / r, fl = skFloor(id, S); G.skNat[id] = nat; if (nat < fl) G.skT[id] = fl * r;
    if (skBig(id, S)) (G.bigT || (G.bigT = [])).push(G.t); }
}

/* 새 기술 연출(사용자 11-29: 새 기술 펼치는 모션·효과가 안 보임) — 기술 그림을 시전·장판·투사체·터짐에 크게 보여 준다 */
const SKI = {};
function skIco(id) { let im = SKICO[id]; if (!im) { im = new Image(); im.src = KZSK(id) + '?v=3'; /* UI3-sk4 */ SKICO[id] = im; } return im.complete && im.naturalWidth ? im : null; }
function hexRgb(h) { if (!h || h[0] !== '#') return '255,225,150'; const n = parseInt(h.slice(1, 7), 16); return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); }
function drawIco(im, x, y, d, rot, alpha, col) {
  if (alpha <= 0.01 || d < 4) return; ctx.save(); ctx.globalAlpha = Math.min(1, alpha); ctx.translate(x, y);
  if (col) { ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, 0, 0, d * 0.85, col, 0.55 * Math.min(1, alpha)); ctx.globalCompositeOperation = 'source-over'; }
  ctx.rotate(rot || 0); ctx.beginPath(); ctx.arc(0, 0, d / 2, 0, TAU); ctx.closePath(); ctx.save(); ctx.clip();
  const iw = im.naturalWidth, ih = im.naturalHeight, s = Math.min(iw, ih); ctx.drawImage(im, (iw - s) / 2, (ih - s) / 2, s, s, -d / 2, -d / 2, d, d); ctx.restore();
  ctx.lineWidth = Math.max(2.5, d * 0.055); ctx.strokeStyle = 'rgba(255,246,214,.95)'; ctx.stroke(); ctx.restore();
}
function castEmb(id, col) { const p = G.player; if (!p || !id) return; { const C = col || '255,225,150', R = sigPH() * 0.55; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.random() * 0.4; FX.p({ kind: 'glow', x: p.x + Math.cos(a) * R, y: p.y - 50 + Math.sin(a) * R * 0.62, vx: -Math.cos(a) * R * 2.4, vy: -Math.sin(a) * R * 1.5, life: 0.38, s: 9, s2: 2, c: C }); } FX.ring(p.x, p.y - 20, R * 0.5, C, 0.25, 3); return; } G.embCd = G.embCd || {}; if ((G.embCd[id] || 0) > G.t) return; G.embCd[id] = G.t + 0.45; const E = G.emb || (G.emb = []); if (E.length > 40) E.shift(); E.push({ id, x: p.x, y: p.y - (HOV[G.pkey || 'player'] || 150) - 30, vy: -70, s: 64, t: 0.7, life: 0.7, c: col, cast: 1 }); FX.ring(p.x, p.y - 20, 70, col || '255,225,150', 0.3, 5); }
function embBurst(id, x, y, s, col, big) { const E = G.emb || (G.emb = []); if (E.length > 40) E.shift(); const sg = SIG[sigBase(id)], L = sg ? (big ? 0.9 : 0.75) : (big ? 0.7 : 0.55); E.push({ id, x, y, s: Math.max(70, s), d: sg ? sigD(id, s / 1.5, big) : 0, ring: !!big, t: L, life: L, c: col, a: G.sigA }); G.sigA = undefined; }
let SIGA_CUR = 0; function drawSigA() { return SIGA_CUR; }
function tagIco() { const k = G.curIco, c = G.curIcoC; let n = 0; for (const s of G.shots) if (s.ico === undefined) { s.ico = k; s.icoC = c; if (k) n++; } for (const t of G.tele) if (t.ico === undefined) { t.ico = k; t.icoC = c; if (k) n++; } for (const v of G.vortexes) if (v.ico === undefined) { v.ico = k; v.icoC = c; if (k) n++; } for (const q of G.queue) if (q.ico === undefined) { q.ico = k; if (k) n++; } if (k && n) castEmb(k, c); }
function drawEmbs() {
  if (!G.emb) return;
  for (const e of G.emb) {
    if (e.seg) { sigChain(e); continue; } if (e.stamp) { sigStampDraw(e); continue; }
    if (!e.cast && SIG[sigBase(e.id)]) { SIGA_CUR = e.a == null ? -Math.PI / 2 : e.a; const k = 1 - e.t / e.life; sigDraw(e.id, e.x, e.y, e.d || sigD(e.id, e.s / 1.5), (e.ring ? 0 : 0.4) + (e.ring ? 1 : 0.6) * k, e.c); continue; }
    continue; const im = null; const k = 1 - e.t / e.life;
    if (e.cast) { const sc = k < 0.18 ? 0.5 + k / 0.18 * 0.6 : 1.1 - (k - 0.18) * 0.12; drawIco(im, e.x, e.y, e.s * sc, 0, k < 0.65 ? 1 : (1 - k) / 0.35, e.c); continue; }
    const sc = k < 0.2 ? 0.55 + k / 0.2 * 0.6 : 1.15 - (k - 0.2) * 0.2, al = k < 0.55 ? 1 : (1 - k) / 0.45;
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - k); ctx.strokeStyle = 'rgba(' + (e.c || '255,225,150') + ',1)'; ctx.lineWidth = 6 * (1 - k) + 1.5; ctx.beginPath(); ctx.ellipse(e.x, e.y + 6, e.s * (0.55 + k * 0.75), e.s * (0.55 + k * 0.75) * 0.62, 0, 0, TAU); ctx.stroke(); ctx.restore();
    drawIco(im, e.x, e.y - e.s * 0.15, e.s * sc, (1 - Math.min(1, k * 4)) * 0.8, al, e.c);
  }
}
function genSkill(id, S, lv, sm, A, p) {
  if (S.gen && S.gen.t === 'ring') { const R0 = (S.gen.R ? S.gen.R[0] + S.gen.R[1] * lv : 120) * (A ? 1.25 : 1); if (SIG[id] === 'sonic') { const tg0 = nearestEnemy(p.x, p.y, R0 + 80); G.sigA = tg0 ? Math.atan2(tg0.y - p.y, tg0.x - p.x) : -Math.PI / 2; sonicChain(id, p, R0 + 60, A, S.gen.c); } embBurst(G.curIco || id, p.x, p.y - 30, Math.min(210, R0 * 0.9), G.curIcoC, 1); }
  const g = S.gen, V = a => a ? a[0] + a[1] * lv : 0, dm = V(g.dm) * sm * (A ? 1.4 : 1), c = g.c;
  const hitR = (x, y, R) => { for (const e of G.enemies) { if (e.dead || Math.hypot(e.x - x, e.y - y) > R) continue; hurtEnemy(e, dm, 'skill', g.kb ? { kb: g.kb, kx: x, ky: y } : undefined); if (g.burn) { e.burnT = A ? 4 : 2.5; e.burnD = V(g.burn) * sm * 0.35; e.burnC = g.c; /* VFX2-dot4 독은 초록 */ } if (g.stun && !e.boss) e.stunT = Math.max(e.stunT || 0, g.stun * (A ? 1.8 : 1)); if (g.slow) e.slowT = Math.max(e.slowT || 0, g.slow); if (g.exec && !e.boss && !e.elite && !e.dead && e.hp < e.max * (A ? 0.25 : g.exec)) { hurtEnemy(e, e.hp + 1, 'skill'); sigStamp(e.x, e.y - e.hh * 0.5); } } };
  G.skT[id] = Math.max(0.6, g.cd[0] - g.cd[1] * lv);
  if (g.t === 'ring') {
    const R = V(g.R) * (A ? 1.25 : 1); FX.ring(p.x, p.y - 20, R, c, 0.4, 9); if (A && id === 'topni') FX.ring(p.x, p.y - 20, R * 0.7, c, 0.4, 7);
    hitR(p.x, p.y, R); if (A && id === 'topni') hitR(p.x, p.y, R * 0.7);
    if (g.clear && G.eshots) G.eshots = G.eshots.filter(s => Math.hypot(s.x - p.x, s.y - p.y) > R);
    if (g.healS) { G.shrine.hp = Math.min(G.shrine.max, G.shrine.hp + G.shrine.max * g.healS * (A ? 2 : 1)); if (A) p.hp = Math.min(p.max, p.hp + p.max * 0.05); }
    sfx(id === 'beonbuk' ? 'zap' : 'shoot', 0.7); return;
  }
  const es = G.enemies.filter(e => !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 480); if (!es.length) { G.skT[id] = 0.3; return; }
  if (g.t === 'zone') { const T = densest(p.x, p.y, 480) || es[0], tx = T.x, ty = T.y, R = V(g.R); G.tele.push({ x: tx, y: ty, r: R, t: 0.5, life: 0.5, c }); G.queue.push({ t: 0.5, fn: () => { FX.ring(tx, ty, R, c, 0.4, 8); FX.spark(tx, ty, c, 10, 260); hitR(tx, ty, R); sfx('boom', 0.5); } }); return; }
  if (g.t === 'multi') { const n = Math.floor(V(g.n)) * (A && id === 'byeoljari' ? 2 : 1), R = V(g.R) * (A ? 1.2 : 1); for (let i = 0; i < n; i++) { const T = i ? pick(es) : (densest(p.x, p.y, 480) || es[0]), tx = T.x + rnd(-15, 15), ty = T.y + rnd(-15, 15); G.tele.push({ x: tx, y: ty, r: R, t: 0.55 + i * 0.12, life: 0.55 + i * 0.12, c }); G.queue.push({ t: 0.55 + i * 0.12, fn: () => { FX.ring(tx, ty, R, c, 0.4, 8); FX.spark(tx, ty, c, 10, 280); hitR(tx, ty, R); sfx('boom', 0.45); } }); } return; }
  if (g.t === 'chain') { const n = Math.floor(V(g.n)); let src = { x: p.x, y: p.y - 50 }, used = []; let cur = nearestEnemy(p.x, p.y, 460); for (let k = 0; k < n && cur; k++) { used.push(cur); const tx = cur.x, ty = cur.y - cur.hh * 0.5; G.beams.push({ x1: src.x, y1: src.y, x2: tx, y2: ty, c, w: 8, t: 0.18, life: 0.18 }); sigSeg(G.curIco || id, src.x, src.y, tx, ty, c); hurtEnemy(cur, dm, 'skill'); if (g.slow) cur.slowT = Math.max(cur.slowT || 0, g.slow); if (A && !cur.boss) cur.stunT = Math.max(cur.stunT || 0, 0.5); if (g.heal) p.hp = Math.min(p.max, p.hp + g.heal * (A ? 2 : 1)); FX.spark(tx, ty, c, 4, 200); src = { x: tx, y: ty }; cur = nearestEnemy(tx, ty, 200, used); } sfx('zap', 0.6); return; }
  if (g.t === 'fan' || g.t === 'six') {
    const tg = nearestEnemy(p.x, p.y, 460) || es[0], a0 = Math.atan2(tg.y - p.y, tg.x - p.x);
    const n = g.t === 'six' ? (lv >= 4 || A ? 12 : 6) : Math.floor(V(g.n)) * (A && id === 'hwalsi' ? 2 : 1), sp = g.sp || 720;
    for (let i = 0; i < n; i++) { const a = g.t === 'six' ? a0 + i / n * TAU : a0 + (i - (n - 1) / 2) * 0.14; shot({ kind: 'ice', x: p.x, y: p.y - 40, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: dm, pierce: A && id === 'eunha' ? 99 : g.pierce || 1, life: g.life || 0.7, src: 'skill', slow: 0, frz: 0, r: 12 }); }
    FX.ring(p.x, p.y - 30, 50, c, 0.25, 4); sfx('shoot', 0.7); return;
  }
  if (g.t === 'shot') { const n = Math.floor(V(g.n)) * (A ? 2 : 1); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - n / 2) * 0.45, T = pick(es); shot({ kind: 'talisman', x: p.x, y: p.y - 50, vx: Math.cos(a) * 280, vy: Math.sin(a) * 280, sp: 460, dmg: dm, R: V(g.R), pierce: 0, life: 2.2, src: 'skill', target: T, home: 6, r: 12, rot: 0 }); } sfx('shoot', 0.6); return; }
  if (g.t === 'vortex') { const T = densest(p.x, p.y, 460) || es[0], a = Math.atan2(T.y - p.y, T.x - p.x), mk = da => G.vortexes.push({ x: p.x, y: p.y - 10, vx: Math.cos(a + da) * 110, vy: Math.sin(a + da) * 110, t: 3.6, life: 3.6, r: V(g.R), dps: dm, tick: 0 }); mk(0); if (A) mk(0.9); return; }
}
if (!TUR.__tw1) { Object.defineProperty(TUR, '__tw1', { value: 1, configurable: true }); /* TW3-ne for..in 에 안 걸리게(sprites/undefined.png) */ for (const k of ['arrow', 'cannon', 'talisman', 'hwacha', 'fire', 'general']) if (TUR[k] && TUR[k].range) TUR[k].range = Math.round(TUR[k].range * TWK.rng); } /* TW1-rg */
function turrets(dt) { G.tdK = 0; tdTagQ(); G.tdDr = TD1.on ? G.turrets.filter(o => o.type === 'drum' && !(o.seal > 0)) : null; turrets__td1(dt); tdTagQ(); G.tdK = 0; } /* TD1-tw */ function turrets__td1(dt) { twTick(dt); /* TW1-tk */
  const bl0 = 1 + skLv('bless') * 0.4;
  for (const t of G.turrets) {
    t.hitT -= dt; t.fire -= dt;
    const d = TUR[t.type]; G.curEl = TUR_EL[t.type] || null; tdTagQ(); G.tdK = TD1DT[t.type] || 0; if (d.kind === 'drum') { tdDrumTick(t, dt); continue; } /* TD1-t */
    if (t.seal > 0) { t.seal -= dt; continue; }
    if (d.kind === 'mine') { if (Math.random() < dt * 0.6) FX.p({ kind: 'glow', x: t.x + rnd(-14, 14), y: t.y - rnd(10, 40), vy: -30, life: 0.8, s: 6, s2: 1, c: '255,220,90' }); continue; }
    const bl = bl0 * 3.4 * tScale() * (1 + 0.04 * Math.max(0, G.ch - 14)) * (1 + 0.1 * skLv('h_yisunsin')) * (1 + TWK.lvg * (t.lv - 1)) * twBld() /* TW1-bl */ * (1 + 0.2 * fxN('build20')) * (1 + 0.05 * (G.cfg.heroLv - 1)) * chElK(TUR_EL[t.type]), oy = t.y - d.top * 0.75;
    if (d.kind === 'barracks') {
      solProd(t, d, dt);   /* SOL5f: 쓰러진 만큼 한 명씩 보충 */
      continue;
    }
    if (d.kind === 'heal') {
      t.cd -= dt; if (Math.random() < dt * 3) FX.p({ kind: 'glow', x: t.x + rnd(-20, 20), y: t.y - rnd(0, 30), vy: -40, life: 0.8, s: 7, s2: 2, c: '120,255,160' });
      if (t.cd <= 0) { t.cd = d.rate; const amt = d.heal * t.lv * (pairOn('p_dae') ? 2 : 1); const P = G.player; if (Math.hypot(P.x - t.x, P.y - t.y) < d.range && P.hp < P.max) { P.hp = Math.min(P.max, P.hp + amt); FX.num(P.x, P.y - 80, amt, false, '#7eff7e'); FX.p({ kind: 'glow', x: P.x, y: P.y - 40, life: 0.3, s: 40, s2: 10, c: '120,255,160' }); }
        for (const o of G.turrets) if (o !== t && Math.hypot(o.x - t.x, o.y - t.y) < d.range) o.hp = Math.min(o.max, o.hp + amt * 2);
        for (const w of G.walls) if (w.hp > 0 && Math.abs(w.x - t.x) < d.range && Math.abs(WALL_Y - t.y) < d.range) w.hp = Math.min(w.max, w.hp + amt * 2); }
      continue;
    }
    if (d.kind === 'aura') {
      t.pulse += dt; const pr = d.range * (jangPair() ? 1.3 : 1);
      for (const e of G.enemies) if (Math.hypot(e.x - t.x, e.y - t.y) < pr) { e.slowT = Math.max(e.slowT, 0.2); if (pairOn('p_sam') && !e.boss && Math.random() < dt * 0.35) { e.stunT = 0.8; /* HEAD1-stn '기절' 글자 뺌(어지러움 효과) */ } if (Math.random() < dt * 2) hurtEnemy(e, d.dps * bl * 0.5, 'building', { col: '#9fdcff' }); }
      continue;
    }
    if (d.kind === 'flame') {
      const fr = d.range * (pairOn('p_hae') ? 1.4 : 1), fk = pairOn('p_hae') ? 1.5 : 1;
      const e = nearestEnemy(t.x, t.y, fr); if (!e) continue;
      const a = Math.atan2(e.y - oy, e.x - t.x); t.fire = 0.1;
      for (let i = 0; i < 2; i++) { const aa = a + rnd(-0.22, 0.22), v = rnd(260, 380); FX.p({ kind: 'glow', x: t.x + Math.cos(a) * 16, y: oy + Math.sin(a) * 16, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, life: fr / v, s: rnd(10, 16), s2: rnd(22, 30), c: Math.random() < 0.4 ? '255,220,120' : '255,110,30', hard: 1, drag: 0.5 }); }
      t.cd -= dt; if (t.cd <= 0) { t.cd = 0.2; for (const o of G.enemies) { const dd = Math.hypot(o.x - t.x, o.y - oy); if (dd < fr + o.r && Math.abs(((Math.atan2(o.y - oy, o.x - t.x) - a + Math.PI * 3) % TAU) - Math.PI) < 0.35) hurtEnemy(o, d.dps * bl * 0.2 * fk, 'building', { acc: 1 }); } }
      continue;
    }
    const e0 = tdPick(t, d); /* TD1-p1 */ if (e0) { const want = Math.atan2(e0.y - t.y, e0.x - t.x); let da = ((want - (t.aim || -Math.PI / 2)) + Math.PI * 3) % TAU - Math.PI; t.aim = (t.aim || -Math.PI / 2) + clamp(da, -6 * dt, 6 * dt); }
    if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 5);
    t.cd -= dt;
    if (t.cd > 0) continue;
    const e = tdPick(t, d); /* TD1-p2 표적 우선 */
    if (!e) { t.cd = 0.1; continue; }
    t.cd = d.rate / (bl0 * (1 + 0.1 * (t.lv - 1))) / tdSpd(t); /* TD1-sp 전고대 */ t.fire = 0.12;
    const ty = e.y - e.hh * 0.5;
    if (tdFire(t, d, e, bl, oy, ty)) { /* TD1-f 갈래 쏘기 */ } else if (d.kind === 'beam') {
      G.beams.push({ x1: t.x, y1: t.y - d.top * 0.78, x2: e.x, y2: ty, c: d.col, w: 7, t: 0.16, life: 0.16 });
      const pair = jangPair(); hurtEnemy(e, d.dmg * bl * (pair ? 1.4 : 1), 'building'); FX.hit(e.x, ty, '255,140,100', true); sfx('zap', 0.4);
      if (pair) { const e2 = G.enemies.find(o => o !== e && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 120); if (e2) { G.beams.push({ x1: e.x, y1: ty, x2: e2.x, y2: e2.y - e2.hh * 0.5, c: '120,190,255', w: 5, t: 0.16, life: 0.16 }); hurtEnemy(e2, d.dmg * bl * 0.7, 'building'); } }
    } else if (d.kind === 'shot' && d.crew) {
      const [spr, n] = crewOf(t), y0 = t.y + 18 - tdDeck(t, d) - 20; /* TD1-dk */ t.crewA = t.crewA || [];
      const W2 = spr === 's_gun' ? { sp: 1400, dmg: 3.2, kind: 'tracer', burst: 1, pierce: 2, rate: 1.9 } : spr === 's_crossbow' ? { sp: 980, dmg: 0.75, kind: 'bolt', burst: 3, pierce: 0, rate: 1.0 } : { sp: 780, dmg: 1, kind: 'tarrow', burst: 1, pierce: 0, rate: 1 };
      tdW2(t, W2); /* TD1-w2 */ t.cd = d.rate * W2.rate / (bl0 * (1 + 0.1 * (t.lv - 1))) / tdSpd(t);
      for (let i = 0; i < n; i++) { const ox = (i - (n - 1) / 2) * 16; const T2 = i ? (pick(G.enemies.filter(o => Math.hypot(o.x - t.x, o.y - t.y) < d.range)) || e) : e;
        for (let b = 0; b < W2.burst; b++) G.queue.push({ t: i * 0.07 + b * 0.09, fn: () => { if (T2.dead) return; const sx = t.x + ox, a2 = Math.atan2(T2.y - T2.hh * 0.45 - y0, T2.x - sx); t.crewA[i] = 0.3;
          shot({ kind: W2.kind, x: sx, y: y0, vx: Math.cos(a2) * W2.sp, vy: Math.sin(a2) * W2.sp, dmg: d.dmg * bl * W2.dmg * (pairOn('p_yi') ? 1.5 : 1), pierce: W2.pierce, life: 0.7, src: 'building', r: 8, burn: pairOn('p_yi') || t.lv >= 4 ? 1 : 0, fire: pairOn('p_yi') || t.lv >= 4 ? 1 : 0 }); /* TW1-fa 4레벨 불화살 */
          if (W2.kind === 'tracer') { FX.p({ kind: 'glow', x: sx + Math.cos(a2) * 10, y: y0 + Math.sin(a2) * 10, life: 0.08, s: 26, s2: 8, c: '255,210,120', hard: 1 }); FX.smoke(sx + Math.cos(a2) * 12, y0, 2, '210,210,210', 8, 30); sfx('gun', 0.35); } else sfx('shoot', 0.3); } }); }
    } else if (d.kind === 'shot') {
      const a = Math.atan2(ty - oy, e.x - t.x);
      shot({ kind: 'tarrow', x: t.x, y: oy, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, dmg: d.dmg * bl, pierce: 0, life: 0.6, src: 'building' });
      if (t.lv >= 3) shot({ kind: 'tarrow', x: t.x, y: oy, vx: Math.cos(a + 0.12) * 760, vy: Math.sin(a + 0.12) * 760, dmg: d.dmg * bl, pierce: 0, life: 0.6, src: 'building' });
    } else if (d.kind === 'rocket') {
      t.recoil = 0.6;
      for (let i = 0; i < d.shots * (pairOn('p_jeon') ? 2 : 1); i++) G.queue.push({ t: i * 0.06, fn: () => { const a = t.aim + rnd(-0.35, 0.35); const T = pick(G.enemies.filter(o => Math.hypot(o.x - t.x, o.y - t.y) < d.range)) || e; shot({ kind: 'rocket', x: t.x + rnd(-10, 10), y: oy, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, sp: 520, dmg: d.dmg * bl, R: 40, pierce: 0, life: 1.6, src: 'building', target: T, home: 5, r: 10 }); sfx('shoot', 0.4); } });
    } else if (d.kind === 'shell') {
      t.recoil = 1; const mzx = t.x + Math.cos(t.aim) * 34, mzy = t.y - 18 + Math.sin(t.aim) * 22; FX.p({ kind: 'glow', x: mzx, y: mzy, life: 0.12, s: 50, s2: 14, c: '255,210,120', hard: 1 }); FX.smoke(mzx, mzy, 6, '170,160,150', 16, 40); FX.spark(mzx, mzy, '255,200,100', 8, 260); FX.shake = Math.max(FX.shake, 0.06);
      shot({ kind: 'shell', x: mzx, y: mzy, sx: mzx, sy: mzy, tx: e.x, ty: e.y, T: 0.9, age: 0, dmg: d.dmg * bl, R: d.splash, src: 'building', life: 9, pierce: 99, nohit: 1, frzAll: pairOn('p_eul') ? 1 : 0 });
      FX.p({ kind: 'glow', x: t.x, y: oy - 6, life: 0.12, s: 44, s2: 16, c: '255,200,100', hard: 1 }); FX.smoke(t.x, oy - 8, 5, '160,150,140', 14, 50); sfx('gun');
      G.tele.push({ x: e.x, y: e.y, r: d.splash, t: 0.9, life: 0.9, c: '255,140,60' });
    } else if (d.kind === 'chain') {
      chainLightning(t.x, t.y - d.top * 0.85, e, d.dmg * bl * (pairOn('p_gang') ? 1.4 : 1), 3 + t.lv + (pairOn('p_gang') ? 2 : 0), pairOn('p_gang') ? '150,200,255' : '200,140,255', 'building');
    }
  }
}

/* 사방신 영혼: 석상에서 빠져나와 잔상으로만 움직이며 공격하고 돌아간다 */
const SPIRIT = { dragon: { spr: 'sp_dragon', col: '90,170,255', cd: 15, fly: 1 }, tiger: { spr: 'sp_tiger', col: '225,232,245', cd: 14 }, phoenix: { spr: 'sp_phoenix', col: '255,225,150', cd: 15, fly: 1 }, turtle: { spr: 'sp_turtle', col: '90,220,200', cd: 18 } };
function guards(dt) {
  if (!G.spirits) G.spirits = [];
  for (const g of G.guards) {
    g.pulse += dt; if (g.seal > 0) { g.seal -= dt; continue; }
    g.cd = (g.cd == null ? 4 : g.cd) - dt;
    const Gd = GUARD[g.id], SP = SPIRIT[g.id];
    if (g.cd > 0 || G.spirits.some(s => s.g === g)) continue;
    const e = densest(g.x, g.y, Gd.range * 1.6) || nearestEnemy(g.x, g.y, Gd.range * 1.6); if (!e) { g.cd = 0.5; continue; }
    g.cd = SP.cd; g.flash = 0.6;
    G.spirits.push({ g, id: g.id, x: g.x, y: g.y - 30, z: 0, ph: 'out', t: 0, tx: e.x, ty: e.y, trail: [], fdir: Math.atan2(e.y - g.y, e.x - g.x), hits: 0 });
    FX.ring(g.x, g.y, 70, SP.col, 0.5, 8); sfx('ult', 0.5, 'sp');
  }
  for (const s of G.spirits) {
    const SP = SPIRIT[s.id], g = s.g, m = atkMul() * 0.9; s.t += dt;
    const go = (tx, ty, sp) => { const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy); if (d > 4) { const k = Math.min(1, sp * dt / d); s.x += dx * k; s.y += dy * k; s.fdir = Math.atan2(dy, dx); } return d; };
    if (s.ph === 'out') {
      if (s.id === 'turtle') { s.z = 1; if (s.t > 0.35 && !s.tp) { s.tp = 1; s.trail = []; FX.ring(s.x, s.y, 60, SP.col, 0.4, 6); for (let k = 0; k < 14; k++) FX.p({ kind: 'glow', x: s.x + rnd(-30, 30), y: s.y - rnd(0, 60), vy: -rnd(20, 60), life: 0.5, s: 5, s2: 1, c: SP.col }); s.x = s.tx; s.y = s.ty; FX.ring(s.x, s.y, 120, SP.col, 0.5, 8); } if (s.t > 0.55) { s.ph = 'atk'; s.t = 0; } }
      else { s.z = Math.min(1, s.t / 0.5); const d = go(s.tx, s.ty - (SP.fly ? 60 : 0), s.id === 'phoenix' ? 430 : s.id === 'tiger' ? 700 : 560); if (d < 20 || s.t > 1.8) { s.ph = 'atk'; s.t = 0; } }
    }
    else if (s.ph === 'atk') {
      const dur = s.id === 'turtle' ? 2.2 : 1.4;
      if (s.id === 'dragon' && s.t > s.hits * 0.25 && s.hits < 5) { s.hits++; const e = pick(G.enemies.filter(o => Math.hypot(o.x - s.x, o.y - s.y) < 260)); if (e) { FX.skyBolt(e.x, e.y, '120,190,255', 1.3); chainLightning(e.x, e.y - 30, e, 34 * m, 3, '120,190,255', 'building'); } s.x += Math.sin(s.t * 6) * 3; }
      if (s.id === 'tiger' && s.t > s.hits * 0.35 && s.hits < 3) { s.hits++; const e = nearestEnemy(s.x, s.y, 220); if (e) { s.x = e.x - 20; s.y = e.y; for (const o of G.enemies) if (Math.hypot(o.x - e.x, o.y - e.y) < 70) hurtEnemy(o, 40 * m, 'building', { kb: 26, kx: s.x, ky: s.y }); G.marks.push({ x: e.x, y: e.y - 30, t: 0.3, life: 0.3, a: rnd(-0.8, 0.8) }); FX.spark(e.x, e.y - 30, '235,240,255', 14, 380); sfx('hit'); } if (s.hits === 3) { FX.ring(s.x, s.y, 150, '230,236,250', 0.4, 12); for (const o of G.enemies) if (Math.hypot(o.x - s.x, o.y - s.y) < 150) { o.stunT = 0.8; hurtEnemy(o, 12 * m, 'building', { kb: 40, kx: s.x, ky: s.y }); } } }
      if (s.id === 'phoenix') { if (s.t < 0.5) s.z = 1 + s.t * 2; else if (!s.dove) { s.dove = 1; s.z = 0.6; FX.explode(s.x, s.y, 110); for (const o of G.enemies) if (Math.hypot(o.x - s.x, o.y - s.y) < 130) hurtEnemy(o, 70 * m, 'building'); G.zones.push({ x: s.x, y: s.y, r: 110, t: 3, life: 3, dps: 16 * m, src: 'building', tick: 0 }); sfx('boom'); } }
      if (s.id === 'turtle') { if (!s.dome) { s.dome = 1; FX.ring(s.x, s.y, 200, '90,220,200', 0.6, 14); } for (const o of G.enemies) { const d = Math.hypot(o.x - s.x, o.y - s.y); if (d < 200) { o.slowT = Math.max(o.slowT, 0.3); if (d > 1 && !o.boss) { o.x += (o.x - s.x) / d * 40 * dt; o.y += (o.y - s.y) / d * 40 * dt; } } } if (Math.random() < dt * 3) for (const o of G.enemies) if (Math.hypot(o.x - s.x, o.y - s.y) < 200) hurtEnemy(o, 8 * m, 'building', { col: '#8ff0dc' }); }
      if (s.t > dur) { s.ph = 'back'; s.t = 0; }
    } else if (s.id === 'turtle') { if (s.t > 0.3 && !s.tb) { s.tb = 1; FX.ring(s.x, s.y, 70, SP.col, 0.4, 6); s.x = g.x; s.y = g.y - 30; s.trail = []; } if (s.t > 0.5) { s.done = true; g.flash = 0.5; } }
    else { s.z = Math.max(0, 1 - s.t / 0.8); const d = go(g.x, g.y - 30, 700); if (d < 20 || s.t > 1.2) { s.done = true; g.flash = 0.5; FX.ring(g.x, g.y, 60, SP.col, 0.4, 6); } }
    /* 잔상 기록 */
    s.trail.push({ x: s.x, y: s.y, z: s.z, d: s.fdir, t: G.t }); if (s.trail.length > 12) s.trail.shift();
  }
  G.spirits = G.spirits.filter(s => !s.done);
}
/* 주작은 날개가 펼쳐 보이는 대각선 방향만 쓴다 */
function spDir(id, a) { const d = dir8(a); return id === 'phoenix' && d % 2 === 0 ? (d + 1) % 8 : d; }
function drawSpirit(s) {
  const SP = SPIRIT[s.id], sp = SPR[SP.spr];
  const hop = s.id === 'tiger' && s.ph !== 'atk' ? Math.abs(Math.sin(G.t * 9)) * 34 : 0, glide = s.id === 'phoenix' ? Math.sin(G.t * 1.6) * 16 : s.id === 'dragon' ? Math.sin(G.t * 2.2) * 10 : 0;
  const lift = (SP.fly ? 70 * Math.max(0.4, s.z) : 0) + hop + glide;
  const an = s.ph === 'atk' ? 'atk' : 'walk', at = s.ph === 'atk' ? Math.min(1, s.t / 1.4) : null;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  /* 잔상: 뒤에서부터 옅게 */
  for (let i = 0; i < s.trail.length - 1; i++) { const p = s.trail[i], k = (i + 1) / s.trail.length; drawSprite(SP.spr, p.x, p.y - (SP.fly ? 70 * Math.max(0.4, p.z) : 0), { anim: an, at, dir: spDir(s.id, p.d), t: p.t, mode: 'sp_' + s.id, alpha: (0.06 + 0.3 * k * k) * (s.id === 'tiger' ? 0.65 : 1), sc: 1.3 }); }
  /* 맨 앞: 윤곽선과 옅은 결 */
  const fade = s.ph === 'back' ? Math.max(0, 1 - s.t / 0.8) : s.ph === 'out' ? Math.min(1, s.t / 0.35) : 1;
  const tpFade = s.id === 'turtle' ? (s.ph === 'out' ? (s.t < 0.35 ? 1 - s.t / 0.35 : (s.t - 0.35) / 0.2) : s.ph === 'back' ? Math.max(0, 1 - s.t / 0.3) : 1) : 1;
  drawSprite(SP.spr, s.x, s.y - lift, { anim: an, at, dir: spDir(s.id, s.fdir), t: G.t * (s.id === 'phoenix' ? 0.6 : 1), mode: 'sp_' + s.id, alpha: (s.ph === 'atk' ? 0.95 : 0.75) * fade * Math.max(0, Math.min(1, tpFade)), sc: 1.3, rot: s.id === 'tiger' && hop ? -Math.cos(G.t * 9) * 0.12 * Math.sign(Math.cos(s.fdir) || 1) : 0 });

  if (Math.random() < 0.6) { const pc = s.id === 'dragon' ? '170,220,255' : s.id === 'tiger' ? '240,245,255' : s.id === 'phoenix' ? '255,210,120' : '140,240,220'; FX.p({ kind: s.id === 'dragon' && Math.random() < 0.3 ? 'spark' : 'glow', x: s.x + rnd(-40, 40), y: s.y - lift - rnd(10, 90), vx: rnd(-30, 30), vy: s.id === 'turtle' ? rnd(10, 40) : -rnd(20, 70), life: rnd(0.4, 0.8), s: rnd(3, 6), s2: 1, c: pc }); }
  ctx.restore();
}

function comps(dt) {
  const m0 = atkMul() * compMul();
  for (const c of G.comps) { const m = m0 * heroK(c.id) * heroSyn(c.id); G.curEl = (COMP[c.id] || {}).el || null;
    if (!c.active || c.drop > 0 || c.dash || c.down > 0 /* HHP1 */) continue;
    const C = COMP[c.id], el = elMul(C.el); c.cd -= dt * (HSK(c.id)[0] >= 3 ? 1.18 : 1);
    const dm = C.dmg * m * el * skK(c.id) * (c.dragonT > 0 ? 1.6 : 1);
    /* 해태: 가까우면 앞발 후려치기, 떨어져 있으면 입으로 불뿜기 */
    if (c.id === 'haetae') {
      const e = nearestEnemy(c.x, c.y, C.range); if (!e) continue;
      const a = Math.atan2(e.y - e.hh * 0.4 - (c.y - 34), e.x - c.x), de = Math.hypot(e.x - c.x, e.y - c.y); c.flip = Math.cos(a) < 0; c.fdir = a;
      if (de < 78 + e.r) {
        c.atkK = 'atk'; if (c.cd <= 0) { c.cd = 0.75; c.fire = 0.45; G.queue.push({ t: 0.22, fn: () => { for (const o of G.enemies) { const dd = Math.hypot(o.x - c.x, o.y - c.y); if (dd < 96 + o.r && Math.abs(((Math.atan2(o.y - c.y, o.x - c.x) - a + Math.PI * 3) % TAU) - Math.PI) < 0.9) hurtEnemy(o, dm * 1.6, 'hero', { kb: 26, kx: c.x, ky: c.y }); } FX.slash ? FX.slash(c.x + Math.cos(a) * 46, c.y - 24 + Math.sin(a) * 30, a, '255,240,200') : FX.hit(c.x + Math.cos(a) * 50, c.y - 26, '255,240,200', true); FX.shake = Math.max(FX.shake || 0, 0.08); } }); }
      } else {
        c.atkK = 'atk2'; c.fire = Math.max(c.fire, 0.15);
        const mx = c.x + Math.cos(a) * 40, my = c.y - 30 + Math.sin(a) * 14; /* 네 발로 엎드려 뿜는 입 위치(11-27) */
        for (let i = 0; i < 2; i++) { const aa = a + rnd(-0.22, 0.22), v = rnd(280, 380); FX.p({ kind: 'glow', x: mx, y: my, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, life: C.range / v * 0.9, s: rnd(8, 14), s2: rnd(22, 32), c: Math.random() < 0.35 ? '255,230,130' : '255,100,30', hard: 1, drag: 0.6 }); }
        if (c.cd <= 0) { c.cd = 0.2; for (const o of G.enemies) { const dd = Math.hypot(o.x - c.x, o.y - c.y); if (dd < C.range + o.r && Math.abs(((Math.atan2(o.y - c.y, o.x - c.x) - a + Math.PI * 3) % TAU) - Math.PI) < 0.4) hurtEnemy(o, dm * 0.2, 'hero', { acc: 1 }); } }
      }
      continue;
    }
    if (c.id === 'haetae' || c.id === 'wonhyo' || c.id === 'imugi') {
      const e = nearestEnemy(c.x, c.y, C.range); if (!e) continue;
      const sy = c.y - (c.id === 'wonhyo' ? 56 : c.id === 'imugi' ? 110 : 30), a = Math.atan2(e.y - e.hh * 0.4 - sy, e.x - c.x); c.flip = Math.cos(a) < 0; c.fire = 0.1; c.fdir = a;
      if (c.id === 'haetae' || c.id === 'imugi') {
        for (let i = 0; i < 2; i++) { const aa = a + rnd(-0.25, 0.25), v = rnd(280, 380); FX.p({ kind: 'glow', x: c.x + Math.cos(a) * 20, y: sy + Math.sin(a) * 20, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, life: C.range / v * 0.9, s: rnd(8, 14), s2: rnd(20, 30), c: Math.random() < 0.35 ? '255,230,130' : '255,100,30', hard: 1, drag: 0.6 }); }
        if (c.cd <= 0) { c.cd = 0.2; for (const o of G.enemies) { const dd = Math.hypot(o.x - c.x, o.y - c.y); if (dd < C.range + o.r && Math.abs(((Math.atan2(o.y - c.y, o.x - c.x) - a + Math.PI * 3) % TAU) - Math.PI) < 0.4) hurtEnemy(o, dm * 0.2, 'hero', { acc: 1 }); } }
      } else {
        G.beams.push({ x1: c.x + (c.flip ? -10 : 10), y1: sy, x2: e.x, y2: e.y - e.hh * 0.5, c: '255,200,90', w: 9, t: dt * 1.5, life: dt * 1.5, cont: 1 });
        hurtEnemy(e, dm * dt, 'hero', { acc: 1, nocrit: 1 });
        if (Math.random() < dt * 5) FX.spark(e.x, e.y - e.hh * 0.5, '255,230,150', 2, 200);
      }
      continue;
    }
    if (c.cd > 0) continue;
    const e = nearestEnemy(c.x, c.y, C.range); if (!e) { c.cd = 0.15; continue; }
    c.cd = C.rate; c.fire = 0.35; c.flip = e.x < c.x; c.fdir = Math.atan2(e.y - c.y, e.x - c.x);
    const a = Math.atan2(e.y - e.hh * 0.45 - (c.y - 40), e.x - c.x);
    if (c.id === 'dokkaebi') {
      shot({ kind: 'club', x: c.x, y: c.y - 40, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, dmg: dm, pierce: 99, life: 1.4, src: 'hero', owner: c, ret: 0.5, r: 18, rot: 0, rehit: 0.25 }); sfx('shoot', 0.6);
      /* 도깨비 장난: 맞은 적이 가끔 엽전을 떨군다(사용자 11-29) */ if (Math.random() < 0.14 + (HSK('dokkaebi')[0] >= 3 ? 0.06 : 0)) G.queue.push({ t: 0.3, fn: () => { if (!e || e.dead) return; const g = 2 + Math.floor(G.ch / 6); G.gold += g; for (let i = 0; i < 5; i++) FX.p({ kind: 'glow', x: e.x + rnd(-10, 10), y: e.y - e.hh * 0.5, vx: rnd(-90, 90), vy: -rnd(120, 220), grav: 520, life: 0.7, s: 7, s2: 5, c: '255,215,80' }); } });
    } else if (c.id === 'yisunsin') {
      for (let i = 0; i < 5; i++) { const aa = a + (i - 2) * 0.09; shot({ kind: 'arrow', x: c.x, y: c.y - 44, vx: Math.cos(aa) * 950, vy: Math.sin(aa) * 950, dmg: dm, pierce: 1, life: 0.5, src: 'hero', r: 9 }); }
      FX.p({ kind: 'glow', x: c.x + Math.cos(a) * 16, y: c.y - 44 + Math.sin(a) * 16, life: 0.08, s: 24, s2: 8, c: '255,220,150', hard: 1 }); sfx('shoot', 0.6);
    } else if (c.id === 'eulji') {
      if (Math.hypot(e.x - c.x, e.y - c.y) > 240) { c.cd = 0.1; continue; }
      const tx = e.x - Math.cos(a) * 30, ty = e.y + 8;
      c.dash = { sx: c.x, sy: c.y, tx, ty, t: 0.16, T: 0.16, fn: () => {
        FX.slash(c.x, c.y - 28, a, '110,190,255', 100, 0.26); FX.shake = Math.max(FX.shake || 0, 0.06); sfx('hit');
        for (const o of G.enemies) if (Math.hypot(o.x - c.x, o.y - c.y) < 100 + o.r) hurtEnemy(o, dm, 'hero', { kb: 18, kx: c.x, ky: c.y });
      } };
    } else if (c.id === 'jangyeongsil') {
      G.gadgets = G.gadgets || []; const live = G.gadgets.filter(g => g.t > 0);
      const JL = HSK('jangyeongsil')[0], JMAX = 2 + (JL >= 3 ? 1 : 0) + (JL >= 5 ? 1 : 0); if (live.length < JMAX) { const pj = pairOn('p_jang'), jt = (pj ? 14 : 9) * (1 + 0.1 * (JL - 1)); G.gadgets.push({ x: c.x + rnd(-90, 90), y: c.y + rnd(-10, 40), t: jt, T: jt, cd: 0.45, born: 0.25, sd: rnd(0, 6), big: JL >= 5 && live.length === JMAX - 1 ? 1.25 : 1, rk: 1 + 0.1 * (JL - 1), dm: dm * 0.55 * (pj ? 1.6 : 1), a: -Math.PI / 2 }); FX.smoke(c.x, c.y, 4, '200,190,170', 12, 26); sfx('build'); }
      else { const aa = Math.atan2(e.y - e.hh * 0.5 - (c.y - 40), e.x - c.x); shot({ kind: 'tracer', x: c.x, y: c.y - 40, vx: Math.cos(aa) * 1100, vy: Math.sin(aa) * 1100, dmg: dm, pierce: 1, life: 0.5, src: 'hero', r: 8 }); sfx('gun', 0.35); }
    } else if (c.id === 'gangamchan') {
      chainLightning(c.x, c.y - 60, e, dm, 4, '140,190,255', 'hero');
    } else if (c.id === 'samjoko') {
      const tg = [e]; for (let i = 0; i < 2; i++) { const o = nearestEnemy(e.x + rnd(-120, 120), e.y + rnd(-120, 120), 200, tg); if (o) tg.push(o); }
      tg.forEach((o, i) => G.queue.push({ t: i * 0.08, fn: () => { if (o.dead) return; const sx = c.x, sy = c.y - 50, aa = Math.atan2(o.y - o.hh * 0.5 - sy, o.x - sx), L = 520; const ex = sx + Math.cos(aa) * L, ey = sy + Math.sin(aa) * L; G.beams.push({ x1: sx, y1: sy, x2: ex, y2: ey, c: '255,210,80', w: 9, t: 0.2, life: 0.2 }); for (const q of G.enemies) { const px = q.x - sx, py = q.y - q.hh * 0.5 - sy, along = px * Math.cos(aa) + py * Math.sin(aa), off = Math.abs(-px * Math.sin(aa) + py * Math.cos(aa)); if (along > 0 && along < L && off < q.r + 10) { hurtEnemy(q, dm, 'hero'); FX.hit(q.x, q.y - q.hh * 0.5, '255,230,140'); } } sfx('zap', 0.4); } }));
    } else if (c.id === 'honggildong') {
      /* 홍길동 분신 술법(사용자 11-29): 분신 2명이 늘 따라다니고 공격할 때마다 늘어난다(최대 5, 강화 Lv3 +1) */
      /* HGD9g 평소 공격으로 분신이 늘지 않음(분신은 큰 기술 때만) */
      const srcs = [{ x: c.x, y: c.y, k: 1, o: null }, ...hgClones(c).filter(o => o.T > HGK.fade).map(o => ({ x: o.x, y: o.y, k: hgK(), o }))]; /* HGD9h */   /* 분신은 저마다의 목표·박자로 던진다 */
      srcs.forEach((s, i) => { const dl = s.o ? s.o.off + rnd(0, 0.25) : 0; G.queue.push({ t: dl, fn: () => { const sx = s.o ? s.o.x : s.x, sy = s.o ? s.o.y : s.y; let t2 = s.o && s.o.tg && !s.o.tg.dead ? s.o.tg : (nearestEnemy(sx, sy - 60, C.range) || e); if (!t2 || t2.dead) return; if (s.o) s.o.fireT = 0.3; const aa = Math.atan2(t2.y - t2.hh * 0.45 - (sy - 40), t2.x - sx); shot({ kind: 'knife', x: sx, y: sy - 40, vx: Math.cos(aa) * 820, vy: Math.sin(aa) * 820, dmg: dm * s.k, pierce: 1, life: 0.5, src: 'hero', r: 9, rot: 0 }); } }); });
      c.cloneT = 0.7; sfx('shoot', 0.5);
    } else if (c.id === 'bari') {
      shot({ kind: 'ghost', x: c.x, y: c.y - 50, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, sp: 520, dmg: dm, pierce: 0, life: 2, src: 'hero', target: e, home: 8, r: 12 }); sfx('shoot', 0.4);
    } else if (c.id === 'jeonwoochi') {
      shot({ kind: 'swordwave', x: c.x, y: c.y - 40, vx: Math.cos(a) * 720, vy: Math.sin(a) * 720, dmg: dm, pierce: 99, life: 0.55, src: 'hero', r: 22, rot: a }); sfx('zap', 0.4);
    } else if (c.id === 'samyeong') {
      if (Math.hypot(e.x - c.x, e.y - c.y) > 70) { c.cd = 0.1; continue; }
      for (let i = 0; i < 3; i++) G.queue.push({ t: i * 0.1, fn: () => { if (e.dead) return; hurtEnemy(e, dm * 0.6, 'hero', { kb: 6, kx: c.x, ky: c.y }); if (i === 0) FX.slash(c.x, c.y - 30, Math.atan2(e.y - c.y, e.x - c.x), '255,190,90', 80, 0.26); if (i === 2) { e.stunT = 0.8; FX.hit(e.x, e.y - 30, '255,210,130', true); } sfx('hit'); } });
    } else if (c.id === 'podol') {   /* 권도영 포졸: 방망이 찌르기 + 25% 포박 */
      hurtEnemy(e, dm, 'hero', { kb: 6, kx: c.x, ky: c.y }); FX.slash(c.x, c.y - 30, Math.atan2(e.y - c.y, e.x - c.x), '170,190,255', 60, 0.18); if (!e.boss && Math.random() < 0.25 + (HSK('podol')[0] >= 3 ? 0.1 : 0)) { e.stunT = Math.max(e.stunT || 0, 0.6); FX.p({ kind: 'rope', x: c.x, y: c.y - 34, x2: e.x, y2: e.y - e.hh * 0.42, sag: 10, life: 0.22, s: 3 }); FX.p({ kind: 'rope', en: e, coil: Math.max(11, (e.r || 14)), x: e.x, y: e.y, x2: e.x, y2: e.y, life: 0.6, s: 3 }); /* VFX2-podol2 포승줄 */ } sfx('hit');
    } else if (c.id === 'bobusang') {   /* 이효준 보부상: 엽전 꾸러미(튕김) + 맞히면 20% 엽전 */
      shot({ kind: 'pellet', x: c.x, y: c.y - 50, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, sp: 560, dmg: dm, R: 0, pierce: 0, bounce: 2 + (HSK('bobusang')[0] >= 3 ? 1 : 0), life: 1.2, src: 'hero', r: 9, coin: 1 }); sfx('coin', 0.3);
    } else if (c.id === 'dongja') {   /* 동자승: 목탁 소리 고리 */
      const RR = 160 + (HSK('dongja')[0] >= 3 ? 30 : 0); for (const en of G.enemies) if (!en.dead && Math.hypot(en.x - c.x, en.y - c.y) < RR) hurtEnemy(en, dm * 0.75, 'hero', { kb: 4, kx: c.x, ky: c.y }); FX.ring(c.x, c.y - 20, RR, '255,230,150', 0.4, 5); FX.ring(c.x, c.y - 20, RR * 0.6, '255,245,200', 0.3, 3); sfx('hit', 0.4);
    } else if (c.id === 'namukkun') {   /* 권용민 나무꾼: 도끼 한 바퀴 */
      const RR = 120 + (HSK('namukkun')[0] >= 3 ? 25 : 0); for (const en of G.enemies) if (!en.dead && Math.hypot(en.x - c.x, en.y - c.y) < RR) hurtEnemy(en, dm, 'hero', { kb: 8, kx: c.x, ky: c.y }); for (let k = 0; k < 4; k++) FX.slash(c.x, c.y - 30, k * 1.571 + G.t * 6, '210,170,110', RR, 0.2); sfx('hit');
    } else if (c.id === 'posu') {   /* 김정민 포수: 화승총(관통), 멀수록 세게 */
      const dd = Math.hypot(e.x - c.x, e.y - c.y), k = 1 + Math.min(0.8, dd / 500) * (HSK('posu')[0] >= 3 ? 1.25 : 1); shot({ kind: 'tracer', x: c.x, y: c.y - 50, vx: Math.cos(a) * 1100, vy: Math.sin(a) * 1100, dmg: dm * k, pierce: 1 + (HSK('posu')[0] >= 5 ? 1 : 0), life: 0.6, src: 'hero', r: 9 }); FX.p({ kind: 'smoke', x: c.x + Math.cos(a) * 30, y: c.y - 50 + Math.sin(a) * 30, vx: 0, vy: -20, life: 0.5, s: 6, s2: 18, c: '200,200,200', rot: 0, vr: 0.3 }); sfx('shoot', 0.5);
    } else if (c.id === 'dosa') {   /* 백종인 견습 도사: 부적(따라감) → 2초 뒤 바람 밀기 */
      shot({ kind: 'talisman', x: c.x, y: c.y - 50, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, sp: 460, dmg: dm, pierce: 0, life: 2, src: 'hero', target: e, home: 6, r: 10, rot: 0, dosa: 1 }); sfx('shoot', 0.35);
    } else if (c.id === 'gwangdae') {   /* 류희정 광대: 부채 부메랑 */
      const fan = (x0, y0, an, dl) => G.queue.push({ t: dl, fn: () => shot({ kind: 'knife', x: x0, y: y0, vx: Math.cos(an) * 640, vy: Math.sin(an) * 640, dmg: dm, pierce: 2, life: 0.45, src: 'hero', r: 11, rot: 0, fanS: 1 /* FANP1-gd */ }) });
      fan(c.x, c.y - 45, a, 0); fan(c.x + Math.cos(a) * 290, c.y - 45 + Math.sin(a) * 290, a + Math.PI, 0.45); if (HSK('gwangdae')[0] >= 3) fan(c.x, c.y - 45, a + 0.25, 0.1); sfx('shoot', 0.35);
    } else if (c.id === 'daejang') {   /* 최수열 대장장이: 망치 내려찍기(둘레) */
      const RR = 80 + (HSK('daejang')[0] >= 3 ? 20 : 0); for (const en of G.enemies) if (!en.dead && Math.hypot(en.x - e.x, en.y - e.y) < RR) hurtEnemy(en, en === e ? dm : dm * 0.5, 'hero', { kb: 10, kx: c.x, ky: c.y }); FX.ring(e.x, e.y, RR, '255,160,80', 0.35, 5); for (let k = 0; k < 6; k++) FX.p({ kind: 'glow', x: e.x, y: e.y - 10, vx: rnd(-160, 160), vy: rnd(-260, -80), life: 0.4, s: 4, s2: 1, c: '255,200,90' }); FX.shake = Math.max(FX.shake || 0, 0.06); sfx('hit');
    } else if (c.id === 'aegiho') {   /* 범이: 할퀴기 2번, 체력 반 아래면 1.5배 */
      const k = c.hp != null && c.max && c.hp < c.max * 0.5 ? 1.5 : 1; for (let i = 0; i < 2; i++) G.queue.push({ t: i * 0.12, fn: () => { if (e.dead) return; hurtEnemy(e, dm * 0.6 * k, 'hero', { kb: 4, kx: c.x, ky: c.y }); FX.slash(e.x, e.y - e.hh * 0.4, 0.8 + i * 1.5, '255,190,90', 46, 0.16); } }); sfx('hit', 0.5);
    } else if (c.id === 'jindo') {   /* 백구: 물기, 처용 곁이면 +30% */
      const P0 = G.player, k = P0 && Math.hypot(P0.x - c.x, P0.y - c.y) < 220 ? 1.3 + (HSK('jindo')[0] >= 3 ? 0.1 : 0) : 1; hurtEnemy(e, dm * k, 'hero', { kb: 3, kx: c.x, ky: c.y }); FX.slash(e.x, e.y - e.hh * 0.3, Math.atan2(e.y - c.y, e.x - c.x), '245,245,235', 36, 0.12); sfx('hit', 0.35);
    } else if (c.id === 'kkachi') {   /* 까치: 깃털 쪼기, 맞히면 10% 엽전 */
      shot({ kind: 'knife', mag: 1 /* VFX2-kmag */, x: c.x, y: c.y - 60, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620, dmg: dm, pierce: 0, life: 0.6, src: 'hero', r: 8, rot: 0, coin: HSK('kkachi')[0] >= 3 ? 1 : 0 }); if (Math.random() < 0.1) { G.gold = (G.gold || 0) + 1; FX.num(c.x, c.y - 90, '+1', false, '255,220,90'); } sfx('shoot', 0.3);
    } else if (c.id === 'haenyeo') {   /* 김현주 해녀: 빗창 던졌다 되돌리기, 맞으면 느려짐 */
      const hp = (x0, y0, an, dl) => G.queue.push({ t: dl, fn: () => shot({ kind: 'knife', x: x0, y: y0, vx: Math.cos(an) * 700, vy: Math.sin(an) * 700, dmg: dm, pierce: 2, life: 0.45, src: 'hero', r: 10, rot: 0, slow: 1.2 + (HSK('haenyeo')[0] >= 3 ? 0.6 : 0), wet: 1 }) });
      hp(c.x, c.y - 45, a, 0); hp(c.x + Math.cos(a) * 315, c.y - 45 + Math.sin(a) * 315, a + Math.PI, 0.45); sfx('shoot', 0.35);
    } else if (c.id === 'sumunjang') {   /* 강쇠 수문장: 극 크게 휘두르기(앞 부채꼴) */
      const RR = 140 + (HSK('sumunjang')[0] >= 3 ? 25 : 0); for (const en of G.enemies) { if (en.dead) continue; const dd = Math.hypot(en.x - c.x, en.y - c.y); if (dd > RR) continue; let da = Math.atan2(en.y - c.y, en.x - c.x) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < 1.1) hurtEnemy(en, dm, 'hero', { kb: 12, kx: c.x, ky: c.y }); } for (let k = 0; k < 3; k++) FX.slash(c.x, c.y - 30, a - 0.8 + k * 0.8, '240,200,90', RR, 0.2); sfx('hit');
    } else if (c.id === 'hwawon') {   /* 단원 화원: 먹물 붓 획 + 8초마다 그림 병사 */
      shot({ kind: 'swordwave', x: c.x, y: c.y - 40, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620, dmg: dm, pierce: 2, life: 0.55, src: 'hero', r: 18, rot: a }); for (let k = 0; k < 4; k++) FX.p({ kind: 'glow', x: c.x + Math.cos(a) * 30 * k, y: c.y - 40 + Math.sin(a) * 30 * k, life: 0.35, s: 6, s2: 2, c: '40,40,60' });
      if (!(c.inkT > G.t)) { c.inkT = G.t + (HSK('hwawon')[0] >= 3 ? 6 : 8); summonAlly('s_sword' in SPR ? 's_sword' : 'archer', c.x + rnd(-30, 30), c.y - 40, 'ink', 6, 18 * (dm / 28)); } sfx('shoot', 0.35);
    } else if (c.id === 'uibyeong') {   /* 곽재 의병장: 돌진 베기, 사당 체력 낮을수록 강함 */
      const sh = G.shrine, k = 1 + (sh && sh.max ? (1 - Math.max(0, sh.hp) / sh.max) * (HSK('uibyeong')[0] >= 3 ? 0.9 : 0.6) : 0); c.x += Math.cos(a) * 18; c.y += Math.sin(a) * 18; hurtEnemy(e, dm * k, 'hero', { kb: 10, kx: c.x, ky: c.y }); for (const en of G.enemies) if (!en.dead && en !== e && Math.hypot(en.x - e.x, en.y - e.y) < 60) hurtEnemy(en, dm * k * 0.4, 'hero', { kb: 6, kx: c.x, ky: c.y }); FX.slash(e.x, e.y - e.hh * 0.4, a, '255,120,90', 70, 0.2); sfx('hit');
    } else if (c.id === 'heojun') {   /* 허준 침 날리기(사용자 11-27) */
      const SL = (typeof HSK === 'function' ? HSK('heojun')[0] : 1) || 1, NN = 3 + (SL >= 3 ? 1 : 0) + (SL >= 5 ? 1 : 0);
      for (let k = 0; k < NN; k++) { const aa = a + (k - (NN - 1) / 2) * 0.16; shot({ kind: 'needle', x: c.x, y: c.y - 50, vx: Math.cos(aa) * 620, vy: Math.sin(aa) * 620, sp: 620, dmg: dm * 0.55, R: 18, pierce: 1, life: 0.9, src: 'hero', r: 6, slow: 1.5, burn: 1, hj: 1 }); }
      for (const t of [G.player, ...G.comps]) if (t && t.hp != null && t.max && Math.hypot(t.x - c.x, t.y - c.y) < 220) t.hp = Math.min(t.max, t.hp + t.max * 0.02);
      FX.ring(c.x, c.y - 40, 40, '255,225,140', 0.25, 3); sfx('shoot', 0.35);
    } else if (c.id === 'daejanggeum') {
      shot({ kind: 'foxfire', x: c.x, y: c.y - 50, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, sp: 520, dmg: dm, R: 40, pierce: 0, life: 2, src: 'hero', target: e, home: 7, r: 12, pal: 'blue' });
      for (const t of [G.player, ...G.comps]) if (t && t.hp != null && t.max && Math.hypot(t.x - c.x, t.y - c.y) < 260) { const h = t.max * 0.03; t.hp = Math.min(t.max, t.hp + h); }
      FX.ring(c.x, c.y, 60, '140,230,255', 0.4, 4); sfx('shoot', 0.4);
    } else if (c.id === 'sadaham') {
      if (Math.hypot(e.x - c.x, e.y - c.y) > 220) { c.cd = 0.1; continue; }
      const hits = [e]; for (let i = 0; i < 2; i++) { const o = nearestEnemy(hits[hits.length - 1].x, hits[hits.length - 1].y, 150, hits); if (o) hits.push(o); }
      hits.forEach((o, i) => G.queue.push({ t: i * 0.12, fn: () => { if (o.dead) return; c.x = o.x - 26; c.y = o.y + 8; c.fdir = 0; c.fire = 0.35; FX.slash(o.x - 8, o.y - o.hh * 0.45, i % 2 ? Math.PI : 0, '90,230,200', 72, 0.22); hurtEnemy(o, dm, 'hero', { kb: 12, kx: c.x, ky: c.y }); sfx('hit'); } }));
    } else if (c.id === 'kimchungseon') {
      const T0 = c.tg && !c.tg.dead && (EN[c.tg.type].range || EN[c.tg.type].caster || EN[c.tg.type].gun) ? c.tg : null;
      if (!T0) { c.cd = 0.2; continue; }
      const bx = T0.x - Math.cos(Math.atan2(T0.y - G.player.y, T0.x - G.player.x)) * -34 /* 오류 고침: p 미정의(11-29) */, by = T0.y - 10;
      FX.smoke(c.x, c.y - 20, 5, '30,20,30', 16, 30); FX.p({ kind: 'glow', x: c.x, y: c.y - 30, life: 0.2, s: 40, s2: 6, c: '220,60,60' });
      c.x = clamp(bx, 50, WW - 50); c.y = clamp(by, 120, H - 90); c.fdir = Math.atan2(T0.y - c.y, T0.x - c.x); c.fire = 0.35;
      FX.smoke(c.x, c.y - 20, 3, '30,20,30', 16, 30);
      FX.slash(T0.x, T0.y - T0.hh * 0.45, c.fdir, '255,70,80', 84, 0.26); hurtEnemy(T0, dm * (T0.boss ? 0.6 : 1.6), 'hero', { kb: 20, kx: c.x, ky: c.y }); sfx('hit');
    } else if (c.id === 'gumiho') {
      for (let i = 0; i < 3; i++) { const aa = -Math.PI / 2 + (i - 1) * 0.9; const T = pick(G.enemies.filter(o => Math.hypot(o.x - c.x, o.y - c.y) < C.range)) || e; shot({ kind: 'foxfire', x: c.x, y: c.y - 50, vx: Math.cos(aa) * 300, vy: Math.sin(aa) * 300, sp: 520, dmg: dm, R: 46, pierce: 0, life: 2, src: 'hero', target: T, home: 7, r: 12 }); }
      sfx('shoot', 0.5);
      /* 구미호 시그니처: 맞은 적이 가끔 홀려 아군이 된다(사용자 11-29) */ if (!e.boss && !e.nem && Math.random() < 0.15 && G.enemies.filter(o => o.charmT > 0).length < 30) { G.queue.push({ t: 0.35, fn: () => { if (e.dead) return; e.charmT = Math.max(e.charmT || 0, 2 + (HSK('gumiho')[0] >= 3 ? 1 : 0)); FX.ring(e.x, e.y - e.hh * 0.5, 36, '255,120,190', 0.45, 6); } }); }
    }
  }
}

const EGC = 64, EGM = new Map(); let EGN = 0;   /* LAG4-grid 살아 있는 적을 x 64px 칸으로 나눠 둠 */
function egBuild() { EGM.clear(); EGN = 0; for (const e of G.enemies) { if (e.dead) continue; const c = Math.floor(e.x / EGC); let a = EGM.get(c); if (!a) { a = []; EGM.set(c, a); } a.push(e); EGN++; } }
const EGT = [];
function egNear(x, rr) { EGT.length = 0; const c0 = Math.floor((x - rr) / EGC), c1 = Math.floor((x + rr) / EGC); for (let c = c0; c <= c1; c++) { const a = EGM.get(c); if (a) for (const e of a) EGT.push(e); } return EGT; }
function updShots(a0, a1, a2, a3) { return KZPF.on ? __kzT('updShots', updShots__k, this, [a0, a1, a2, a3]) : updShots__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function updShots__k(dt) {
  egBuild();
  for (const b of G.shots) { G.curEl = b.el || null; G.tdK = b.tdk || 0; /* TD1-us */
    b.t += dt; b.life -= dt;
    if (b.kind === 'meteor' || b.kind === 'shell') {
      b.age += dt; const k = Math.min(1, b.age / b.T);
      if (b.kind === 'meteor') { b.x = b.tx - 200 * (1 - k); b.y = b.ty - 620 * (1 - k); FX.trail(b.x, b.y, '255,140,40', 26, 0.3); if (Math.random() < 0.6) FX.p({ kind: 'smoke', x: b.x, y: b.y, vx: rnd(-10, 10), vy: rnd(-10, 10), life: 0.7, s: 10, s2: 26, c: '60,40,60', rot: 0, vr: 1 }); }
      else { b.x = b.sx + (b.tx - b.sx) * k; b.y = b.sy + (b.ty - b.sy) * k; b.z = Math.sin(k * Math.PI) * 160; if (Math.random() < 0.5) FX.p({ kind: 'smoke', x: b.x, y: b.y - b.z, vx: 0, vy: -10, life: 0.5, s: 4, s2: 10, c: '180,170,160', rot: 0, vr: 0 }); }
      if (k >= 1) {
        b.life = 0;
        FX.explode(b.tx, b.ty, b.R, b.kind === 'meteor' ? null : null); sfx('boom');
        for (const e of G.enemies) if (Math.hypot(e.x - b.tx, e.y - b.ty) < b.R + e.r) { hurtEnemy(e, b.dmg, b.src, { kb: 14, kx: b.tx, ky: b.ty }); if (b.stun && !e.boss) e.stunT = Math.max(e.stunT, b.stun); if (b.frzAll && !e.boss) { e.frzT = 1.4; e.slowT = Math.max(e.slowT, 2); } }
        if (b.frzAll) FX.ring(b.tx, b.ty, b.R * 1.1, '180,240,255', 0.5, 8);
        if (b.src === 'skill') vib(20);
        if (b.zone) { const zk = b.zoneK || 1; G.zones.push({ x: b.tx, y: b.ty, r: b.R * 0.85 * zk, t: 2.8 * zk, life: 2.8 * zk, dps: b.zone, src: b.src, tick: 0 }); }
      }
      continue;
    }
    /* 따라가는 탄 */
    if (b.target) {
      if (b.target.dead) b.target = nearestEnemy(b.x, b.y, 300);
      if (b.target) { const tx = b.target.x, ty = b.target.y - b.target.hh * 0.5, a = Math.atan2(ty - b.y, tx - b.x), sp = Math.min(b.sp, Math.hypot(b.vx, b.vy) + 900 * dt); const cur = Math.atan2(b.vy, b.vx); let da = ((a - cur + Math.PI * 3) % TAU) - Math.PI; const na = cur + clamp(da, -b.home * dt, b.home * dt); b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp; }
    }
    if (b.kind === 'club') {
      if (b.t > b.ret && !b.back) b.back = true;
      if (b.back) { const o = b.owner, a = Math.atan2(o.y - 40 - b.y, o.x - b.x); b.vx += Math.cos(a) * 2400 * dt; b.vy += Math.sin(a) * 2400 * dt; const s = Math.hypot(b.vx, b.vy); if (s > 640) { b.vx *= 640 / s; b.vy *= 640 / s; } if (Math.hypot(o.x - b.x, o.y - 40 - b.y) < 24) b.life = 0; }
      b.rot += dt * 22;
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    /* 꼬리 */
    if (b.kind === 'ghost') { FX.trail(b.x, b.y, '170,90,255', 16, 0.3); if (Math.random() < 0.5) FX.p({ kind: 'glow', x: b.x, y: b.y, vx: rnd(-30, 30), vy: rnd(-30, 30), life: 0.3, s: 6, s2: 1, c: '230,190,255' }); }
    else if (b.kind === 'talisman') { b.rot += dt * 8; if (Math.random() < 0.7) FX.p({ kind: 'glow', x: b.x, y: b.y, vx: rnd(-20, 20), vy: rnd(-20, 20), life: 0.35, s: 10, s2: 2, c: '255,150,40', hard: 1 }); }
    else if (b.kind === 'rocket') { FX.p({ kind: 'smoke', x: b.x, y: b.y, vx: rnd(-8, 8), vy: rnd(-8, 8), life: 0.6, s: 4, s2: 12, c: '200,190,180', rot: 0, vr: 0 }); FX.trail(b.x, b.y, '255,160,60', 9, 0.1); }
    else if (b.kind === 'feather') FX.trail(b.x, b.y, '255,110,40', 16, 0.3);
    else if (b.kind === 'foxfire') { FX.trail(b.x, b.y, '90,170,255', 18, 0.3); if (Math.random() < 0.5) FX.p({ kind: 'glow', x: b.x, y: b.y, vx: rnd(-20, 20), vy: -rnd(20, 60), life: 0.4, s: 7, s2: 1, c: '200,240,255' }); }
    else if (b.kind === 'knife') b.rot += dt * 30;
    if (b.fire && Math.random() < 0.6) FX.p({ kind: 'glow', x: b.x, y: b.y, life: 0.2, s: 8, s2: 2, c: '255,140,40', hard: 1 });
    else if (b.kind === 'ice') { if (Math.random() < 0.6) FX.p({ kind: 'glow', x: b.x, y: b.y, life: 0.25, s: 7, s2: 1, c: '200,245,255' }); }
    if (b.life <= 0) { if (b.R && !b.exploded) boomShot(b); continue; }
    if (b.nohit) continue;
    for (const e of (G.enemies.length > 24 ? egNear(b.x, (b.r || 0) + 96) : G.enemies)) {   /* LAG4-near */
      if (e.dead || b.life <= 0) continue;
      const hy = e.y - e.hh * 0.45;
      if (Math.abs(e.x - b.x) > e.r + b.r + 6 || Math.abs(hy - b.y) > e.hh * 0.55 + b.r) continue;
      if (b.rehit) { e.clubT = e.clubT || 0; if (e.clubT > G.t) continue; e.clubT = G.t + b.rehit; }
      else if (b.hit.indexOf(e) >= 0) continue;
      else b.hit.push(e);
      if (b.R) { boomShot(b); b.life = 0; break; }
      hurtEnemy(e, b.dmg, b.src, { kb: (b.kind === 'tracer' || b.kind === 'pellet' ? 8 : 3) + (b.kbx || 0), kx: b.x - b.vx, ky: b.y - b.vy });
      if (b.burn) { e.burnT = 2; e.burnD = b.dmg * 0.25; }
      if (b.bounce > 0) { const nx = nearestEnemy(e.x, e.y, 220, b.hit); if (nx) { b.bounce--; const a2 = Math.atan2(nx.y - nx.hh * 0.45 - b.y, nx.x - b.x), s2 = Math.hypot(b.vx, b.vy); b.vx = Math.cos(a2) * s2; b.vy = Math.sin(a2) * s2; b.life = Math.max(b.life, 0.4); FX.spark(b.x, b.y, '150,230,255', 4, 200); continue; } }
      if (b.kind === 'wave') { const a2 = Math.atan2(b.vy, b.vx); e.x += Math.cos(a2) * 6; e.y += Math.sin(a2) * 6; }
      const hc = { wave: '150,220,255', swordwave: '180,220,255', arrow: '255,230,160', bolt: '150,230,255', tracer: '255,220,120', pellet: '255,180,90', ghost: '200,140,255', ice: '200,245,255', tarrow: '255,200,140', club: '255,210,120' }[b.kind] || '255,230,170';
      FX.hit(b.x, b.y, hc, b.kind === 'tracer'); sfx('hit');
      if (b.slow) { e.slowT = Math.max(e.slowT, b.slow); if (b.frz && Math.random() < b.frz) e.frzT = 1; }
      if (b.coin && Math.random() < 0.2) { G.gold = (G.gold || 0) + 1; FX.num(e.x, e.y - e.hh - 10, '+1', false, '255,220,90'); }   /* 보부상 엽전 */
      if (b.dosa && !e.boss) { const ex = e; G.queue.push({ t: 2, fn: () => { if (ex.dead) return; const P0 = G.player || ex; hurtEnemy(ex, (b.dmg || 10) * 0.5, 'hero', { kb: 40, kx: P0.x, ky: P0.y }); FX.ring(ex.x, ex.y - 20, 40, '170,235,255', 0.4, 4); } }); }   /* 도사 바람 부적 */
      if (b.hj) { e.hjN = (e.hjN || 0) + 1; if (e.hjN >= 5) { e.hjN = 0; e.vulnUntil = G.t + 4; FX.ring(e.x, e.y - e.hh * 0.5, Math.max(60, e.hh * 0.7), '160,255,170', 0.45, 5); /* HEAD1-hj '맥 짚힘' 글자 대신 초록 고리 */ } }   /* 허준 동의보감 */
      if (b.pierce > 0 && b.pierce < 99) b.pierce--; else if (b.pierce !== 99) { b.life = 0; if (b.kind === 'arrow') { /* ARW1-stick */ const ST = G.stuck || (G.stuck = []), cap = G.low ? 15 : 40; if (ST.length < cap && onScreen(e) && ST.filter(q => q.e === e).length < 3) { ST.push({ e, dx: b.x - e.x, dy: b.y - e.y, a: Math.atan2(b.vy, b.vx) + rnd(-0.25, 0.25), t: G.t + 0.8 }); FX.spark(b.x, b.y, '170,120,70', 3, 140); } } }
    }
  }
  G.shots = G.shots.filter(b => b.life > 0); G.curEl = null; G.tdK = 0; /* TD1-us2 */
}
function boomShot(b) {
  b.exploded = true;
  const x = b.x, y = b.y;
  { const ic = sigBase(b.ico || ''); if (b.kind === 'talisman' && !ic) { FX.paper(x, y, 7); FX.ring(x, y, b.R * 0.9, '255,215,90', 0.35, 5); } else if (ic === 'nabi') FX.leafs(x, y, 8, '#ff9ccc'); else if (ic === 'geobuk') { FX.debris(x, y, 8, '#4a3a2a', 260); FX.smoke(x, y, 3, '96,86,72', 20, 40); } else if (ic === 'k_gwisin' || ic === 'geurimja') { for (let i = 0; i < 4; i++) FX.p({ kind: 'glow', x: x + rnd(-14, 14), y, vx: rnd(-20, 20), vy: rnd(-120, -60), life: 0.6, s: 14, s2: 3, c: '170,110,255' }); } } /* VFX1-boom */
  FX.explode(x, y, b.R * 0.8, b.pal || (b.kind === 'foxfire' ? 'blue' : null)); if (b.kind !== 'rocket') sfx('boom', 0.7);
  for (const e of G.enemies) if (Math.hypot(e.x - x, e.y - e.hh * 0.4 - y) < b.R + e.r) hurtEnemy(e, b.dmg, b.src, { kb: 10, kx: x, ky: y });
  if (b.twice) G.queue.push({ t: 0.3, fn: () => { FX.explode(x, y, b.R * 0.9, null); sfx('boom', 0.6); for (const e of G.enemies) if (Math.hypot(e.x - x, e.y - e.hh * 0.4 - y) < b.R + e.r) hurtEnemy(e, b.dmg * 0.8, b.src); } });
}

function updZones(a0, a1, a2, a3) { return KZPF.on ? __kzT('updZones', updZones__k, this, [a0, a1, a2, a3]) : updZones__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function updZones__k(dt) {
  for (const z of G.zones) {
    z.t -= dt; z.tick -= dt;
    if (Math.random() < dt * 18) FX.p({ kind: 'glow', x: z.x + rnd(-z.r, z.r) * 0.8, y: z.y + rnd(-z.r, z.r) * 0.45, vx: 0, vy: -rnd(40, 90), life: rnd(0.4, 0.7), s: rnd(8, 14), s2: 3, c: Math.random() < 0.5 ? '255,120,30' : '255,200,80', hard: 1 });
    if (z.tick <= 0) { z.tick = 0.4; for (const e of G.enemies) { const dx = (e.x - z.x) / z.r, dy = (e.y - z.y) / (z.r * 0.62); if (dx * dx + dy * dy < 1) hurtEnemy(e, z.dps * 0.4, z.src, { col: '#ffb070', dot: '255,130,50' /* VFX2-dot3 */ }); } }
  }
  G.zones = G.zones.filter(z => z.t > 0);
  for (const v of G.vortexes) { G.curEl = v.el || 'fire';
    v.t -= dt; v.tick -= dt; v.x += v.vx * dt; v.y += v.vy * dt;
    for (let i = 0; i < 3; i++) { const a = G.t * 9 + i * 2.1, rr = v.r * rnd(0.3, 1); FX.p({ kind: 'glow', x: v.x + Math.cos(a) * rr, y: v.y + Math.sin(a) * rr * 0.5 - rnd(0, 60), vx: -Math.sin(a) * 120, vy: -rnd(60, 140), life: 0.4, s: rnd(8, 14), s2: 2, c: Math.random() < 0.5 ? '255,140,40' : '255,220,110', hard: 1 }); }
    for (const e of G.enemies) { const d = Math.hypot(e.x - v.x, e.y - v.y); if (d < v.r * 1.6 && d > 4 && !e.boss) { e.x += (v.x - e.x) / d * 80 * dt; e.y += (v.y - e.y) / d * 80 * dt; } }
    if (v.tick <= 0) { v.tick = 0.3; for (const e of G.enemies) if (Math.hypot(e.x - v.x, e.y - v.y) < v.r) hurtEnemy(e, v.dps * 0.3, 'skill', { acc: 1 }); }
  }
  G.vortexes = G.vortexes.filter(v => v.t > 0);
  if (G.pzs && G.pzs.length) { const pl = G.player; for (const z of G.pzs) { z.t -= dt; z.tick -= dt; if (z.tick <= 0 && Math.hypot(pl.x - z.x, (pl.y - z.y) / 0.62) < z.r) { z.tick = 0.5; hurtT(pl, 6 + G.ch * 0.6); } } G.pzs = G.pzs.filter(z => z.t > 0); }
  if (G.emb) { for (const e of G.emb) { e.t -= dt; if (e.vy) e.y += e.vy * dt; } G.emb = G.emb.filter(e => e.t > 0); } for (const t of G.tele) { t.t -= dt; if (t.ico && t.t <= 0 && !t._eb) { t._eb = 1; embBurst(t.ico, t.x, t.y - 6, Math.min(200, t.r * 1.5), t.icoC); } if (t.boom && t.t <= 0) { FX.explode(t.x, t.y - 10, t.r); sfx('boom', 0.5); const pl = G.player; if (Math.hypot(pl.x - t.x, (pl.y - t.y) / 0.62) < t.r) hurtT(pl, t.boom); hhpArea(t.x, t.y, t.r, t.boom); /* HHP1 */ t.boom = 0; } } G.tele = G.tele.filter(t => t.t > 0);
  /* 살수대첩 물결 */
  for (const w of G.waves) {
    w.t -= dt; w.y -= 560 * dt;
    if (Math.random() < 0.9) FX.p({ kind: 'glow', x: rnd(w.x0, w.x1), y: w.y + rnd(-10, 10), vy: -rnd(40, 120), life: 0.4, s: rnd(6, 12), s2: 2, c: '200,240,255' });
    for (const e of G.enemies) if (!e.dead && w.hit.indexOf(e) < 0 && Math.abs(e.y - w.y) < 40) { w.hit.push(e); hurtEnemy(e, w.dmg, 'hero'); if (!e.boss) { e.y -= 60; e.stunT = 0.8; } FX.spark(e.x, e.y - 20, '180,230,255', 4, 200); }
  }
  G.waves = G.waves.filter(w => w.t > 0); updBig(dt);
  /* 정화 결계: 안에 있는 처용과 사당 회복 */
  for (const z of G.zones) if (z.holy) { const P = G.player; if (Math.hypot(P.x - z.x, (P.y - z.y) / 0.62) < z.r) P.hp = Math.min(P.max, P.hp + P.max * 0.04 * dt); if (Math.hypot(G.shrine.x - z.x, (G.shrine.y - z.y) / 0.62) < z.r + 60) G.shrine.hp = Math.min(G.shrine.max, G.shrine.hp + G.shrine.max * 0.02 * dt); }
  /* 보급 보따리 */
  for (const k of G.pickups) {
    k.t += dt; const P = G.player;
    if (Math.hypot(k.x - P.x, k.y - P.y) < 46) {
      k.got = true; const PK = window.JZI ? window.JZI.PICKUPS[k.kind] : { n: k.kind, c: '255,255,255' };
      FX.ring(k.x, k.y, 80, PK.c, 0.4, 8); FX.spark(k.x, k.y - 20, PK.c, 16, 300); sfx('level', 0.6);
      G.banner = { s: PK.n + '!', t: 1.4, kind: 'win' };
      if (k.kind === 'magnet') for (const o of G.orbs) o.t = 9, o.mag = 1;
      else if (k.kind === 'bomb') { G.flash = { c: '255,230,160', t: 0.3 }; for (const e of G.enemies.filter(onScreen)) { FX.explode(e.x, e.y - 20, 40); hurtEnemy(e, 60 * atkMul(), 'player'); } sfx('boom'); }
      else if (k.kind === 'yakgwa') { P.hp = Math.min(P.max, P.hp + P.max * 0.3); FX.num(P.x, P.y - 80, Math.round(P.max * 0.3), false, '#7eff7e'); }
      else { G.gold += 30; FX.num(P.x, P.y - 80, '+30 엽전', false, '#ffd84a'); }
    }
  }
  G.pickups = G.pickups.filter(k => !k.got && k.t < 25);
  for (const mk of G.marks) mk.t -= dt; G.marks = G.marks.filter(m => m.t > 0);
}

function enemies(dt) {
  const p = G.player, sh = G.shrine, N = curN();
  for (const e of G.enemies) {
    if (e.dead) continue;
    const d = EN[e.type];
    if (e.boss && !e.enr && e !== G.nem && e.hp > 0 && e.hp < e.max * 0.5) { e.enr = 1; e.roarT = 0.8; /* MOT1d4 분노 포효 몸짓 */ e.sc = (e.sc || 1) * 1.12; e.sp *= 1.15; FX.ring(e.x, e.y - 30, 220, '255,60,30', 0.7, 12); FX.num(e.x, e.y - (e.hh || 120) - 40, window.IS_EN ? 'ROAR!' : '크아앙!', true, '#ff5a3a'); FX.shake = Math.max(FX.shake || 0, 0.5); sfx('warn'); }
    if (e.boss && e !== G.nem && !(G.cfg && G.cfg.wbBoss) && e.hp > 0) { const f = e.hp / e.max, nb1 = (G.nights[G.night] || {}).base; const call = n => { if (NEM_CH[G.ch] && (G.mode || 'adventure') === 'adventure') n = Math.ceil(n / 2); if (nb1 && EN[nb1]) for (let q = 0; q < n; q++) if (G.enemies.length < 60) spawnEnemy(nb1, e.x + rnd(-130, 130), e.y + rnd(-40, 60)); }; if (!e.ph70 && f < 0.7) { e.ph70 = 1; call(6); FX.ring(e.x, e.y - 30, 200, '255,160,60', 0.6, 10); G.banner = { s: window.IS_EN ? 'The boss calls its horde!' : '우두머리가 졸개를 부른다!', t: 1.6, kind: 'boss' }; } if (!e.ph35 && f < 0.35) { e.ph35 = 1; e.sp *= 1.1; e.dmgK = (e.dmgK || 1) * 1.15; call(8); FX.ring(e.x, e.y - 30, 280, '255,40,20', 0.8, 14); FX.shake = Math.max(FX.shake || 0, 0.7); G.banner = { s: window.IS_EN ? 'Last stand — the boss goes berserk!' : '우두머리 광폭화!', t: 1.8, kind: 'boss' }; } if (!e.ph15 && f < 0.15) { e.ph15 = 1; e.sp *= 1.35; e.dmgK = (e.dmgK || 1) * 1.2; call(6); FX.shake = Math.max(FX.shake || 0, 0.9); G.flash = { c: '255,30,20', t: 0.4 }; G.banner = { s: window.IS_EN ? 'Desperate charge!' : '필사의 돌진!', t: 1.6, kind: 'boss' }; } }   /* 체력 단계별 패턴(사용자 11-29) */
    e.hitT -= dt; if (e.u5k > 0) e.u5k -= dt; /* UI5-k */ if (e.dotT > 0) e.dotT -= dt; /* VFX2-dot5 */ e.squash = Math.max(0, e.squash - dt * 6); e.slowT -= dt; e.frzT -= dt; e.stunT -= dt; if (e.vt) varTick(e, dt);
    if (e.accT > 0) { e.accT -= dt; if (e.accT <= 0 && e.accD > 0.5) { if (e.boss || e.nem || e.accD >= e.max * 0.05) FX.num(e.x, e.y - e.hh * 0.9, e.accD, false, null, 1); /* FEEL1-dotn 지속 피해 숫자 작게 */ e.accD = 0; } }
    if (e.smT > 0) { e.smT -= dt; if (e.smT <= 0) { if (e.smD >= e.max * 0.05) FX.num(e.x, e.y - e.hh * 0.9, e.smD, false); e.smD = 0; } }   /* DN2 묶은 작은 피해: 합이 5% 이상일 때만 */
    if (e.burnT > 0) { e.burnT -= dt; hurtEnemy(e, e.burnD * dt, 'skill', { acc: 1, nocrit: 1, col: '#ff9a50', dot: e.burnC || '255,120,40' /* VFX2-dot2 */ }); if (Math.random() < dt * 12) FX.ember(e.x, e.y - e.hh * 0.5, '255,130,40', 1, 80); if (e.dead) continue; }
    if (e.charmT > 0) {
      e.charmT -= dt; e.cd -= dt;
      const foe = nearestEnemy(e.x, e.y, 400, [e]); if (foe && !foe.charmT) { const ddx = foe.x - e.x, ddy = foe.y - e.y, dd2 = Math.hypot(ddx, ddy) || 1; e.flip = ddx < 0; if (dd2 > e.r + foe.r + 4) { e.x += ddx / dd2 * e.sp * dt; e.y += ddy / dd2 * e.sp * dt; } else if (e.cd <= 0) { e.cd = d.cd; hurtEnemy(foe, d.dmg * 3 * compMul(), 'hero'); FX.hit(foe.x, foe.y - 20, '255,140,200'); } }
      if (Math.random() < dt * 4) FX.p({ kind: 'glow', x: e.x + rnd(-8, 8), y: e.y - e.hh - 6, vy: -30, life: 0.6, s: 8, s2: 2, c: '255,120,190' });
      continue;
    }
    if (e.jumpT > 0) { e.jumpT -= dt; e.y += 170 * dt; if (e.jumpT <= 0) FX.smoke(e.x, e.y, 3, '170,150,120', 10, 20); continue; }
    if (e.fearT > 0) { e.fearT -= dt; const pp = G.player, fx2 = e.x - pp.x, fy2 = e.y - pp.y, fd = Math.hypot(fx2, fy2) || 1; e.x += fx2 / fd * e.sp * 0.9 * dt; e.y += fy2 / fd * e.sp * 0.9 * dt; e.flip = fx2 < 0; if (Math.random() < dt * 2) FX.p({ kind: 'glow', x: e.x, y: e.y - e.hh - 6, vy: -20, life: 0.4, s: 6, s2: 2, c: '255,160,80' }); continue; } /* 해태: 겁먹고 도망 */
    if (e.blindT > 0) { e.blindT -= dt; e.x += Math.sin(G.t * 3 + (e.gx || 0)) * 24 * dt; if (Math.random() < dt * 2) FX.p({ kind: 'glow', x: e.x + rnd(-6, 6), y: e.y - e.hh - 4, life: 0.4, s: 6, s2: 2, c: '255,250,200' }); continue; } /* 삼족오: 눈멀어 공격 못 함 */
    if (e.frzT > 0 || e.stunT > 0 || e.leaving || e.peekHold) continue;
    e.cd -= dt; e.wob += dt * 7;
    /* 노릴 대상 */
    let tg = sh;
    if (d.fly) tg = dist(e, p) < 220 ? p : sh;
    else if (e.type === 'peasant' || e.type === 'zdog' || e.type === 'zrat') { if (dist(e, p) < 170) tg = p; }
    else if (d.range) { let bd = dist(e, sh) - sh.r; const dp = dist(e, p); if (dp < bd) { bd = dp; tg = p; } for (const t of G.turrets) { const dd = dist(e, t); if (dd < bd) { bd = dd; tg = t; } } }
    else if (e.type === 'spear' || d.tank || e.type === 'mujang' || d.siege) { let bd = 420; for (const t of G.turrets) { const dd = dist(e, t); if (dd < bd) { bd = dd; tg = t; } } }
    /* 우두머리·정예·거대 변이체는 사당을 노린다 */ if (e.boss || e.elite || e.mut === 'giant') tg = dist(e, p) < 90 ? p : sh; if (e.arena) tg = p; if (e.twRu && tg === p) tg = sh; /* TW1-tg TW3-fx4 */ if (e.kdR && e.frenzy && e.kdP && !e.boss && dist(e, p) < 600) tg = p; /* KD9 */
    { const hq = hhpTg(e, d, tg); if (hq) tg = hq; } /* HHP1 적이 영웅도 노림 */ if (G.allies && !d.fly && !e.boss && !e.elite) { let bs = 70; for (const a of G.allies) if (a.style === 'soldier') { const da = Math.hypot(a.x - e.x, a.y - e.y); if (da < bs) { bs = da; tg = a; } } }
    if (G.obj && !d.fly && !e.boss) { const O = G.obj; if (O.beacon && O.beacon.hp > 0 && dist(e, O.beacon) < 90 && !d.range && !(G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure' && (e.__bs == null ? (e.__bs = Math.random() < 0.5) : e.__bs))) tg = O.beacon; /* AD4 봉화대 목표 나눔 */ if (O.refs) for (const r of O.refs) if (r.hp > 0 && dist(e, r) < 120) { tg = r; break; } }
    const dx = tg.x - e.x, dy = tg.y - e.y, dd = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx) > 3) e.flip = dx < 0;
    if (e.st === 'climb') { e.stT -= dt; e.y = e.climbY0 + (1 - Math.max(0, e.stT) / 1.1) * 90; e.d8 = 4; if (e.stT <= 0) { e.st = 'move'; e.pile = 0; FX.smoke(e.x, e.y, 3, '120,100,80', 12, 20); } continue; }
    if (e.atkT > 0) e.atkT -= dt;
    /* 동작 상태: 일어나기, 비명, 피격 중에는 멈춘다 */
    if (e.stT > 0) { e.stT -= dt; if (e.stT <= 0) e.st = 'move'; if (e.st === 'rise' || e.st === 'scream' || e.st === 'hit' || e.st === 'jolt') { /* KD4 */ if (e.st === 'hit') { e.x += e.kbx * dt; e.y += e.kby * dt; } continue; } }
    /* 부산행: 처용을 보면 비명을 지르고 달려든다 */
    if (e.kdR == null) e.kdR = !e.boss && !e.nem && !d.fly && !d.range && !d.siege && Math.random() < (e.elite ? 0.9 : kdRate()) ? 1 : 0;   /* KD2 달리는 몹 정하기 */
    if (e.kdR && !e.screamed) { e.kdC = (e.kdC || Math.random() * 0.2) - dt; if (e.kdC <= 0) { e.kdC = 0.2; let seen = Math.hypot(p.x - e.x, p.y - e.y) < KDZ.r ? p : (Math.hypot(sh.x - e.x, sh.y - e.y) < KDZ.r ? sh : null); if (!seen && G.allies) for (const a of G.allies) if (a.style === 'soldier' && Math.hypot(a.x - e.x, a.y - e.y) < KDZ.r) { seen = a; break; } if (seen) { e.screamed = true; e.frenzy = 1; e.kdP = seen === p ? 1 : 0; e.d8 = dir8(Math.atan2(seen.y - e.y, seen.x - e.x)); e.twA = 0.25; e.twR = rnd(-0.55, 0.55); kdGrowl(e.elite ? 1 : 0.7); if (!G.low) { e.st = 'jolt'; e.stT = 0.25; continue; } } } }
    if (!e.kdR && !e.screamed && !e.boss && !d.fly && Math.hypot(p.x - e.x, p.y - e.y) < 230) { e.screamed = true; if (Math.random() < 0.45 && SPR[EK(e.type)] && SPR[EK(e.type)].A && SPR[EK(e.type)].A.scream) { e.st = 'scream'; e.stT = 0.7; e.d8 = dir8(Math.atan2(p.y - e.y, p.x - e.x)); continue; } }
    if (e.kdR && e.frenzy) { if (e.kdL > 0) e.kdL -= dt; if ((e.kdLc = (e.kdLc || 0) - dt) <= 0 && dd < 135 && dd > e.r + 14 && !(e.atkT > 0)) { e.kdL = 0.2; e.kdLc = rnd(1.4, 2.2); } }   /* KD3 가까우면 짧은 도약 */
    /* 킹덤: 가끔 몸이 꺾이는 발작 */
    e.twT -= dt; if (e.twT <= 0) { e.twT = rnd(1.5, 5); e.twA = 0.18; e.twR = rnd(-0.35, 0.35); }
    if (e.twA > 0) e.twA -= dt;
    let sp = e.sp * (e.dashT > 0 ? 2.6 : 1) * (e.swarmK || 1) * (e.slowT > 0 ? (e.boss ? 0.7 : 0.5) : 1) * (e.frenzy ? (e.kdR ? KDZ.sp : 1.6) : 1) * (e.kdL > 0 ? KDZ.lunge : 1) /* KD5 */ * (e.y < WALL_Y - 700 && !G.arFoe ? 3 : 1);
    e.d8 = dir8(Math.atan2(dy, dx)); if (e.var === 'backward') e.d8 = (e.d8 + 4) % 8;
    /* 양반 기운: 주변을 빠르게 */
    if (e.hasteT > 0) { e.hasteT -= dt; sp *= 1.3; }
    if (d.aura && Math.random() < dt * 2) for (const o of G.enemies) if (o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 110) o.hasteT = 1;
    const dmg = d.dmg * (0.8 + (N.dhp != null ? N.dhp : N.hp) * 0.2) *   /* 악몽·3막: 피해는 배율 전 체력 기준(배율 피해는 NMK.dmg 가 맡음, 11-27 시뮬) */ (e.elite ? 1.4 + 0.45 * (e.hk || 0) : 1) * (e.boss ? 1.3 + 0.7 * (e.hk || 0) : 1) * (e.dmgK || 1) * (N.dk || 1) * Math.sqrt(G.tierK || 1) * (G.nm ? G.nm.dmg : 1); if (e.boss && bpTick(e, dt, dmg)) continue; /* BP1 보스 회피 패턴 */

    /* 우두머리 2단계: 체력 절반에서 분노 — 빨라지고 세지며, 충격파와 졸개를 부른다 (패턴 변화) */
    if (e.boss && !e.p2 && e.hp < e.max * (G.nm ? 0.85 : 0.5)) {
      e.p2 = true; e.sp *= 1.3; e.dmgK = (e.dmgK || 1) * 1.25; e.t1 = Math.min(e.t1 || 0, 1); e.t2 = Math.min(e.t2 || 0, 1.5);
      G.banner = { s: EN[e.type].n + ' 분노!', t: 2.2, kind: 'boss' }; G.crisisT = 2.5; sfx('warn'); vib([80, 50, 80, 50, 200]); FX.shake = 0.6;
      FX.ring(e.x, e.y, 260, '255,70,40', 0.6, 14); FX.explode(e.x, e.y - 40, 110);
      const pl = G.player; if (Math.hypot(pl.x - e.x, pl.y - e.y) < 220) hurtT(pl, pl.max * 0.08);
      for (const a of (G.allies || [])) if (Math.hypot(a.x - e.x, a.y - e.y) < 220) { const an = Math.atan2(a.y - e.y, a.x - e.x); a.x += Math.cos(an) * 60; a.y += Math.sin(an) * 60; }
      const C2 = G.C || D.CHAPTERS[G.ch - 1]; for (let i = 0; i < 6; i++) { const an = i / 6 * TAU; spawnEnemy(C2.pool[i % C2.pool.length], e.x + Math.cos(an) * 110, e.y + Math.sin(an) * 70, { small: true }); }
    }
    if (e.boss && e.p2 && Math.random() < dt * 0.35) { /* 분노 중: 땅 갈라짐 예고 후 폭발 */ const tx2 = G.player.x + rnd(-80, 80), ty2 = G.player.y + rnd(-60, 60); G.tele.push({ x: tx2, y: ty2, r: 80, t: 0.9, life: 0.9, c: '255,60,40', boom: dmg * 1.2 }); }
    /* 돌진: 붉은 선으로 미리 알린 뒤 달려든다 */
    if (d.charger && (e.elite || e.boss || e.type === 'zboar' || d.vtier)) {
      e.t1 -= dt;
      if (e.t1 <= 0 && e.tele <= 0 && e.chg <= 0 && dd < 420) { e.tele = e.boss || e.nem ? 0.9 : 0.7; e.teleMax = e.tele; e.ca = Math.atan2(dy, dx); }   /* BF1 우두머리 돌진 예고 0.9초 */
      if (e.tele > 0) { e.tele -= dt; if (e.tele <= 0) { e.chg = 0.6; e.t1 = rnd(4, 6); } continue; }
      if (e.chg > 0) { e.chg -= dt; e.x += Math.cos(e.ca) * e.sp * 4.2 * dt; e.y += Math.sin(e.ca) * e.sp * 4.2 * dt;
        if (!e.passed && e.y > WALL_Y - 36 && e.y < WALL_Y + 10) { const w = wallAt(e.x); if (w) { e.y = WALL_Y - 36; e.chg = 0; w.hp -= dmg * 3 * (d.siege || 1); w.hitT = 0.15; FX.explode(e.x, WALL_Y - 26, 50); FX.shake = 0.25; if (w.hp <= 0) wallBreak(w); continue; } } if (Math.random() < 0.6) FX.smoke(e.x, e.y, 1, '160,140,110', 12, 20); for (const tt of [p, ...G.turrets, ...hhpL() /* HHP1 */]) if (Math.hypot(tt.x - e.x, tt.y - e.y) < e.r + 22 && !(e.chgHit && e.chgHit.has(tt))) { (e.chgHit = e.chgHit || new Set()).add(tt); hurtT(tt, dmg * 1.5); FX.hit(tt.x, tt.y - 30, '255,120,90', true); FX.shake = 0.2; } if (e.chg <= 0) e.chgHit = null; e.y = clamp(e.y, -200, H - 60); e.x = clamp(e.x, 40, WW - 40); continue; }
    }
    /* 내려찍기 */
    if (d.slam && (e.elite || e.boss || d.vtier)) {
      e.t2 -= dt;
      if (e.slamT > 0) { e.slamT -= dt; if (e.slamT <= 0) { const R = e.boss ? 170 : 120; FX.ring(e.x, e.y, R, '255,120,80', 0.4, 12); FX.debris(e.x, e.y, 14, '#5a4a3a', 360); FX.smoke(e.x, e.y, 8, '120,100,80', 22, 40); FX.shake = 0.3; sfx('boom'); for (const tt of [p, sh, ...G.turrets, ...hhpL() /* HHP1 */]) if (Math.hypot(tt.x - e.x, (tt.y - e.y) / 0.62) < R + (tt.r || 0)) hurtT(tt, dmg * 1.8); } continue; }
      if (e.t2 <= 0 && dd < 200) { e.t2 = rnd(4.5, 6.5); e.slamT = 0.85; G.tele.push({ x: e.x, y: e.y, r: e.boss ? 170 : 120, t: 0.85, life: 0.85, c: '255,60,40' }); continue; }
    }
    /* 좀비 승려: 주변 좀비 치유 */
    if (d.healer) { e.t2 -= dt; if (e.t2 <= 0) { e.t2 = 3; let n = 0; for (const o of G.enemies) if (o !== e && !o.dead && o.hp < o.max && Math.hypot(o.x - e.x, o.y - e.y) < 150 && !(G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure' && o.__hl > G.time)) { if (G.cfg && G.cfg.act >= 4 && (G.mode || 'adventure') === 'adventure') o.__hl = G.time + 2.9; /* AD5 치유 겹침 */ o.hp = Math.min(o.max, o.hp + o.max * 0.15); n++; FX.p({ kind: 'glow', x: o.x, y: o.y - o.hh * 0.6, vy: -40, life: 0.6, s: 16, s2: 4, c: '160,255,140' }); } if (n) { FX.ring(e.x, e.y, 150, '160,255,140', 0.5, 5); e.atkT = 0.5; } } }
    /* 새 행동 (r4) */
    if (d.bomber) { if (e.fuse == null && dd < 64 + e.r) { e.fuse = 0.8; vib(15); } if (e.fuse != null) { e.fuse -= dt; e.hitT = Math.sin(G.t * 40) > 0 ? 0.06 : 0; if (e.fuse <= 0) { bombBlast(e, dmg, false); e.hp = 0; killEnemy(e); } continue; } }
    if (d.nest) { e.nT = (e.nT == null ? 4 : e.nT) - dt; if (e.nT <= 0) { e.nT = 6.5; e.atkT = 0.5; for (let i = 0; i < 2; i++) spawnEnemy('peasant', e.x + rnd(-40, 40), e.y + rnd(-20, 20), { small: true }); FX.smoke(e.x, e.y - 30, 4, '150,220,90', 14, 30); } }
    if (d.chain && e.boss) { e.chT = (e.chT == null ? 5 : e.chT) - dt; if (e.chT <= 0 && !(e.chAim > 0) && dist(e, p) < 420) { e.chT = 7; e.chAim = 0.75; e.ca2 = Math.atan2(p.y - e.y, p.x - e.x); G.banner = { s: window.IS_EN ? 'Yeomra\'s chain! Step aside' : '염라의 사슬! 옆으로 피하라', t: 1.1, kind: 'boss' }; }   /* BR3 사슬 예고 */
      if (e.chAim > 0) { e.chAim -= dt; if (e.chAim <= 0) { const cx = Math.cos(e.ca2), cy = Math.sin(e.ca2), rx = p.x - e.x, ry = p.y - e.y, al = rx * cx + ry * cy, sd = Math.abs(-rx * cy + ry * cx); e.atkT = 0.5; G.beams.push({ x1: e.x, y1: e.y - e.hh * 0.6, x2: e.x + cx * 470, y2: e.y + cy * 470 - 40, c: '170,120,255', w: 6, t: 0.4, life: 0.4 }); if (al > 0 && al < 480 && sd < 55) { const a = Math.atan2(e.y - p.y, e.x - p.x); p.x = clamp(p.x + Math.cos(a) * 90, 40, WW - 40); p.y += Math.sin(a) * 90; hurtT(p, dmg * 0.5); vib([40, 30, 40]); } } } }
    if (d.breath && e.boss) { e.brT = (e.brT == null ? 5 : e.brT) - dt; if (e.brT <= 0 && dist(e, p) < 380) { e.brT = 6.5; e.atkT = 0.6; for (let i = 0; i < 4; i++) { const k = (i + 1) / 4, bx = e.x + (p.x - e.x) * k, by = e.y + (p.y - e.y) * k; G.tele.push({ x: bx, y: by, r: 54, t: 0.7, life: 0.7, c: '120,230,60' }); G.queue.push({ t: 0.7, fn: () => { if (G.pzs) G.pzs.push({ x: bx, y: by, r: 60, t: 4, life: 4, tick: 0 }); FX.smoke(bx, by, 4, '110,200,60', 16, 40); } }); } G.banner = { s: '독룡의 독숨!', t: 1.1, kind: 'boss' }; } }
    if (d.hop && e.boss) { e.hopCd = (e.hopCd == null ? 5 : e.hopCd) - dt;
      if (e.hopT > 0) { e.hopT -= dt; e.jumpT = Math.min(0.6, Math.max(0, e.hopT) * 0.66); const k = 1 - Math.max(0, e.hopT) / 0.9; e.x = e.hx0 + (e.hx1 - e.hx0) * k; e.y = e.hy0 + (e.hy1 - e.hy0) * k;
        if (e.hopT <= 0) { e.jumpT = 0; FX.ring(e.x, e.y, 150, '200,180,120', 0.4, 12); FX.debris(e.x, e.y, 16, '#6a5a4a', 380); FX.shake = 0.35; sfx('boom'); vib(50); for (const tt of [p, sh, ...G.turrets, ...hhpL() /* HHP1 */]) if (Math.hypot(tt.x - e.x, (tt.y - e.y) / 0.62) < 130) hurtT(tt, dmg); } continue; }
      if (e.hopCd <= 0 && dist(e, p) < 460) { e.hopCd = 7; e.hopT = 0.9; e.hx0 = e.x; e.hy0 = e.y; e.hx1 = p.x; e.hy1 = p.y; G.tele.push({ x: p.x, y: p.y, r: 150, t: 0.9, life: 0.9, c: '255,80,40' }); G.banner = { s: '두꺼비 거인이 뛰어오른다!', t: 1, kind: 'boss' }; } }
    /* 소환: 왕비, 무녀 */
    if (d.summoner && (e.boss || e.elite)) { e.t1s = (e.t1s == null ? 4 : e.t1s) - dt; if (e.t1s <= 0) { e.t1s = 8; e.atkT = 0.5; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; spawnEnemy(pick(['peasant', 'peasant', 'zsword', 'yangban']), e.x + Math.cos(a) * 70, e.y + Math.sin(a) * 50, { rise: true }); } FX.ring(e.x, e.y, 110, '170,90,230', 0.5, 10); } }
    /* 무녀: 방어막 (받는 피해 감소) */
    if (d.warder && e.boss) { e.wardT = (e.wardT == null ? 6 : e.wardT) - dt; if (e.wardT <= 0) { e.wardT = 10; e.ward = 3; G.banner = { s: '검은 무녀의 결계!', t: 1.4, kind: 'boss' }; } if (e.ward > 0) e.ward -= dt; }
    /* 역신: 순간이동하며 연속 베기 */
    if (d.blink && e.boss) { e.bT = (e.bT == null ? 5 : e.bT) - dt; if (e.bT <= 0) { e.bT = 6; FX.explode(e.x, e.y - 40, 60, 'purple'); const a = rnd(0, TAU); e.x = clamp(p.x + Math.cos(a) * 90, 60, WW - 60); e.y = clamp(p.y + Math.sin(a) * 60, 140, H - 100); FX.explode(e.x, e.y - 40, 70, 'purple'); e.atkT = 0.5; e.cd = 0.25; sfx('zap'); } }
    /* 불가사리: 쇠(시설)를 먹는다 */
    if (d.eater && e.boss) { e.eatT = (e.eatT == null ? 5 : e.eatT) - dt; if (e.eatT <= 0) { e.eatT = 7; let bt = null, bd = 420; for (const t of G.turrets) { const dd = dist(e, t); if (dd < bd) { bd = dd; bt = t; } } if (bt) { e.x += (bt.x - e.x) * 0.6; e.y += (bt.y - e.y) * 0.6; bt.hp -= bt.max * 0.35; bt.seal = 3; bt.hitT = 0.3; e.hp = Math.min(e.max, e.hp + e.max * 0.04); FX.explode(bt.x, bt.y - 30, 70); FX.debris(bt.x, bt.y - 20, 14, '#8a8a8a', 320); FX.shake = 0.35; G.banner = { s: '불가사리가 쇠를 먹는다!', t: 1.4, kind: 'boss' }; sfx('boom'); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e2) {} } } }
    /* 장산범: 사라졌다 처용 뒤에 나타나고, 울음소리로 병사를 홀린다 */
    if (d.mimic && e.boss) { e.mmT = (e.mmT == null ? 6 : e.mmT) - dt; if (e.hideT > 0) e.hideT -= dt;
      if (e.mmT <= 0) { e.mmT = 8; FX.smoke(e.x, e.y - 30, 10, '230,230,240', 22, 50); e.hideT = 0.7; G.queue.push({ t: 0.7, fn: () => { if (e.dead) return; e.x = clamp(p.x + rnd(-40, 40), 60, WW - 60); e.y = p.y + 90; FX.smoke(e.x, e.y - 30, 10, '230,230,240', 22, 50); G.tele.push({ x: e.x, y: e.y, r: 110, t: 0.6, life: 0.6, c: '200,220,255' }); G.queue.push({ t: 0.6, fn: () => { if (e.dead) return; if (Math.hypot(p.x - e.x, p.y - e.y) < 120) hurtT(p, dmg * 1.4); hhpArea(e.x, e.y, 120, dmg * 1.4, 1); /* HHP1 */ FX.ring(e.x, e.y, 110, '220,230,255', 0.3, 8); } }); } });
        for (const a of (G.allies || [])) if (a.style === 'soldier' && Math.hypot(a.x - e.x, a.y - e.y) < 420) a.confT = 2.2; G.banner = { s: '장산범의 울음소리… 병사들이 홀렸다!', t: 1.6, kind: 'boss' }; } }
  /* 우두머리 특수 */
    if (e.boss && e.type === 'king') {
      e.t1 -= dt; e.t2 -= dt;
      if (e.t1 <= 0) { e.t1 = 7; const kinds = ['peasant', 'spear', 'archer', 'peasant', 'yangban', 'peasant']; kinds.forEach((k, i) => { const a = i / kinds.length * TAU; spawnEnemy(k, e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60); }); FX.ring(e.x, e.y, 100, '170,90,230', 0.5, 10); FX.explode(e.x, e.y - 30, 60, 'purple'); }
      if (e.t2 <= 0) { e.t2 = 11; let any = false; for (const t of G.turrets) if (dist(t, e) < 300) { t.seal = 4; any = true; } for (const g of G.guards) if (dist(g, e) < 300) { g.seal = 4; any = true; } FX.ring(e.x, e.y, 300, '170,90,230', 0.6, 14); if (any) G.banner = { s: '어명이오! 장승과 신수가 묶였다', t: 2, kind: 'boss' }; }
    }
    if (d.caster && e.boss) {
      e.t2 -= dt;
      if (e.t2 <= 0) { e.t2 = 3.2; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + G.t; G.eshots.push({ kind: 'curse', x: e.x, y: e.y - 40, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, dmg: dmg * 0.6, life: 2.4, slow: 1 }); } FX.ring(e.x, e.y - 30, 80, '180,90,255', 0.4, 8); }
    }
    /* 성벽: 땅으로 오는 적은 성벽부터 친다. 들개는 뛰어넘는다 */
    if (!d.fly && !e.passed && tg.y > WALL_Y - 20 && e.y > WALL_Y - 36 && !(d.range && dd < d.range)) {
      const w = wallAt(e.x);
      if (w) {
        if (d.jump && !e.jumped) { e.jumped = true; e.jumpT = 0.6; continue; }
        e.y = WALL_Y - 36;
        let crowd = 0; for (const o of G.enemies) if (o !== e && !o.passed && Math.abs(o.x - e.x) < 46 && Math.abs(o.y - e.y) < 40) crowd++;
        e.pile = Math.min(3, crowd * 0.5);
        if (crowd >= 5 && !e.boss && Math.random() < dt * 0.5) { e.st = 'climb'; e.stT = 1.1; e.climbY0 = e.y; e.passed = true; continue; }
        if (e.cd <= 0) { e.cd = d.cd; e.atkT = 0.5; w.hp -= dmg * (d.siege || 1); w.hitT = 0.1; e.lunge = 0.15; FX.hit(e.x, WALL_Y - 30, '255,210,160'); if (Math.random() < 0.3) FX.debris(e.x, WALL_Y - 20, 2, '#7a6a52', 140); if (w.hp <= 0) wallBreak(w); if (G.bubbleCd <= 0) { G.bubble = { s: '성벽이 버티지 못해!', t: 2.2 }; G.bubbleCd = 12; } }
        continue;
      }
    }
    if (e.type === 'harcher') {
      const rad = dd > 250 ? 1 : (dd < 190 ? -1 : 0);
      let vx = dx / dd * rad + (-dy / dd) * e.turn * 0.8, vy = dy / dd * rad + (dx / dd) * e.turn * 0.8;
      const vl = Math.hypot(vx, vy) || 1;
      e.x += vx / vl * sp * dt; e.y += vy / vl * sp * dt;
      if (e.x < 60 || e.x > WW - 60 || e.y < camTop() - 60 || e.y > WALL_Y - 40) e.turn = -e.turn;
      e.x = clamp(e.x, 40, WW - 40); e.y = clamp(e.y, -120, WALL_Y - 30);
      if (dd < d.range && e.cd <= 0) { e.cd = d.cd; abArrow(e, { rk: /^(rider|harcher|plague_rider)$/.test(e.type) ? 0.55 : 0 /* AD4 기마 화살 */, kind: 'earrow', x: e.x, y: e.y - 40, vx: dx / dd * 250, vy: dy / dd * 250, dmg, life: 1.6 }); }
      continue;
    }
    const reach = d.range ? d.range : e.r + (tg.r || 16) + (d.reach || 4);
    if (dd > reach) {
      let mx = dx, my = dy;
      /* 성벽 앞에서는 무너진 곳이 가까우면 그쪽으로 틀어 간다 */
      if (!d.fly && !e.passed && tg.y > WALL_Y && e.y > WALL_Y - 160 && e.y < WALL_Y - 20) { const gap = G.walls.filter(w => w.hp <= 0).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0]; if (gap && Math.abs(gap.x - e.x) < 140) { mx = gap.x - e.x; my = 40; } }
      const ml = Math.hypot(mx, my) || 1;
      e.x += mx / ml * sp * dt; e.y += my / ml * sp * dt;
      if (d.fly) e.y += Math.sin(e.wob) * 0.6;
    } else if (e.cd <= 0) {
      e.cd = d.cd * (e.boss ? 0.8 : 1);
      if (d.range && d.gun) { e.atkT = 0.5; G.eshots.push({ kind: 'ebullet', x: e.x, y: e.y - 40, vx: dx / dd * 430, vy: dy / dd * 430, dmg, life: 1.15 }); FX.p({ kind: 'glow', x: e.x + dx / dd * 20, y: e.y - 40 + dy / dd * 20, life: 0.08, s: 26, s2: 8, c: '255,220,140', hard: 1 }); FX.smoke(e.x + dx / dd * 22, e.y - 42, 2, '200,200,200', 8, 20); sfx('gun', 0.5); }
      else if (d.range) { if (d.plague) { const px = tg.x, py = tg.y; G.queue.push({ t: Math.min(1.1, dd / 220), fn: () => { if (G.pzs) G.pzs.push({ x: px, y: py, r: 56, t: 4, life: 4, tick: 0 }); FX.smoke(px, py, 4, '110,200,60', 14, 30); } }); }
        e.atkT = 0.5; abArrow(e, { rk: /^(rider|harcher|plague_rider)$/.test(e.type) ? 0.55 : 0 /* AD4 기마 화살 */, kind: d.caster ? 'curse' : 'earrow', x: e.x, y: e.y - 40, vx: dx / dd * (d.caster ? 210 : 250), vy: dy / dd * (d.caster ? 210 : 250), dmg, life: 1.8, slow: d.caster ? 1 : 0 }); if (d.caster) FX.p({ kind: 'glow', x: e.x, y: e.y - 44, life: 0.2, s: 26, s2: 8, c: '180,90,255' }); }
      else { G.__rk = /^(rider|harcher|plague_rider)$/.test(e.type) ? 0.55 : 0; /* AD4 기마 */ hurtT(tg, dmg * (d.siege && tg !== G.player && tg !== G.shrine ? d.siege : 1)); e.lunge = 0.15; e.atkT = 0.5; FX.hit((e.x + tg.x) / 2, (e.y + tg.y) / 2 - 24, '255,120,100'); }
    }
    if (e.lunge > 0) e.lunge -= dt;
  }
  /* 서로 밀어내기 */
  const es = G.enemies;
  for (let i = 0; i < es.length; i++) { const a = es[i]; if (EN[a.type].fly) continue; for (let j = i + 1; j < es.length; j++) { const b = es[j]; if (EN[b.type].fly) continue; const dx = b.x - a.x, dy = b.y - a.y, m = (a.r + b.r) * (a.y > WALL_Y - 170 && b.y > WALL_Y - 170 && !a.passed && !b.passed ? 0.62 : 0.9); /* KD10 성벽 앞 몰림 */ if (Math.abs(dx) < m && Math.abs(dy) < m) { const d2 = Math.hypot(dx, dy) || 0.01; if (d2 < m) { const k = (m - d2) / d2 * 0.5, ka = a.boss ? 0 : (b.boss ? 1 : 0.5), kb = b.boss ? 0 : (a.boss ? 1 : 0.5); a.x -= dx * k * ka; a.y -= dy * k * ka; b.x += dx * k * kb; b.y += dy * k * kb; } } } }
  /* 성벽: 성문 밖은 막는다 */
  for (const e of es) { if (EN[e.type].fly || e.passed || e.jumpT > 0) continue; if (e.y > WALL_Y + 12) { e.passed = true; continue; } if (e.y > WALL_Y - 36 && wallAt(e.x)) e.y = WALL_Y - 36; }
  G.enemies = es.filter(e => !e.dead);
  /* 적의 탄 */
  for (const a of G.eshots) {
    a.x += a.vx * dt; a.y += a.vy * dt; a.life -= dt;
    if (a.kind === 'curse') FX.trail(a.x, a.y, '170,80,255', 14, 0.25);
    else if (a.el) FX.trail(a.x, a.y, a.el === 'fire' ? '255,130,50' : a.el === 'ice' ? '150,220,255' : '120,220,80', 12, 0.22);
    let tg = null;
    if (Math.hypot(a.x - p.x, a.y - (p.y - 40)) < p.r + 18) tg = p;
    else if (Math.hypot(a.x - sh.x, a.y - (sh.y - 40)) < sh.r + 10) tg = sh;
    else for (const t of G.turrets) if (Math.hypot(a.x - t.x, a.y - (t.y - 30)) < t.r + 10) { tg = t; break; } if (!tg) tg = hhpShot(a); /* HHP1 */
    if (tg) { G.__rk = a.rk || 0; hurtT(tg, a.dmg); a.life = 0; FX.hit(a.x, a.y, a.kind === 'curse' ? '190,110,255' : '255,140,110'); if (a.slow && tg === p) p.slowT = 1.5; if (a.el) abArrowHit(a, tg); }
  }
  G.eshots = G.eshots.filter(a => a.life > 0);
  const before = G.turrets.length;
  G.turrets = G.turrets.filter(t => { if (t.hp > 0) return true; G.tLost = (G.tLost || 0) + 1; /* RPR1-push */ (G.ruins = G.ruins || []).push({ ruin: 1, brk: 0.6, /* MOT1g3 */ type: t.type, lv: t.lv, br: t.br, tg: t.tg, /* TD1-ru */ pad: t.pad, x: t.x, y: t.y, free: t.free }); FX.explode(t.x, t.y - 30, 70); FX.debris(t.x, t.y, 16, '#6a5a48', 380); sfx('boom'); return false; });
  if (G.turrets.length < before) G.banner = { s: '시설이 무너졌다', t: 1.6, kind: 'elite' };
}

/* 아군은 성문으로 드나든다: 성문은 아군에게 열리고 적에게는 닫힌다 */
function allyBlock(x) { if (!G.wallLv) return null; for (const w of G.walls) if (w.hp > 0 && !w.gate && Math.abs(x - w.x) < 44) return w; return null; }
function allyCross(o, ty) { /* 성벽 건너편으로 가야 하면 먼저 성문(또는 무너진 곳) 쪽으로 옆걸음 */ if (!G.wallLv) return null; if ((o.y > WALL_Y + 8 && ty < WALL_Y - 8) || (o.y < WALL_Y - 8 && ty > WALL_Y + 8)) { const gx = gapX(o.x), side = o.y < WALL_Y ? -1 : 1; for (const w of G.walls) if (w.gate && Math.abs(w.x - o.x) < 90) w.openT = 1; if (Math.abs(gx - o.x) > 30 && Math.abs(o.y - WALL_Y) > 20) return { x: gx, y: WALL_Y + side * 34 }; return { x: gx + clamp(o.x - gx, -16, 16), y: WALL_Y - side * 46 }; } return null; }
function wallAt(x) { if (!G.wallLv) return null; for (const w of G.walls) if (w.hp > 0 && Math.abs(x - w.x) < (w.gate ? 68 : 44)) return w; return null; }
/* RPR1-core 건물 보수(사용자 11-29: "건물의 일부가 부서지면 보수라는 것이 있어야겠다")
   낮: 깎인 시설 가까이 가면 '보수'(값 = 시설 값 x 잃은 체력 비율 x 0.5, 최소 5), 부서진 시설은 잔해로 남아 '재건'(들인 엽전의 60%, 레벨 그대로).
   새벽 자동 수리는 잃은 체력의 절반만(1장 첫 판은 예전처럼 가득). 최무선(대장장이)이 있으면 보수·재건 -30%. */
function rpFirst() { return !!G && G.ch === 1 && !G.nm && !(G.cfg && (G.cfg.act || (G.cfg.mode && G.cfg.mode !== 'adventure'))) && !!window.JZMeta && !!JZMeta.save && (JZMeta.save().plays | 0) <= 1; }
function rpDisc() { return G.comps && G.comps.some(c => c.id === 'daejang' && c.active) ? 0.7 : 1; }
function tVal(t) { const d = TUR[t.type]; let v = d.cost; for (let l = 1; l < (t.lv || 1); l++) v += Math.round(d.cost * (0.8 + l * 0.6)); return v; }
function wSegVal() { let v = 0; for (let l = 0; l < G.wallLv; l++) v += 80 + l * 70; return v / Math.max(1, G.walls.length); }
function shVal() { let v = 240; for (let h = 2; h <= G.hq; h++) v += D.HQ[h].cost || 0; return v * 2; }   /* 사당은 값이 커서(지는 조건) 보수가 비싸다 */
function rpSh() { return window.RP_SH != null ? +window.RP_SH : 0.2; }   /* 사당은 지는 조건이라 하루 한 번 최대 20%만(시뮬: 가득 고치면 22장 승률 25%→75%) */
function rpC(v, lost) { return Math.max(5, Math.round(v * lost * 0.6 * rpDisc())); }
function rpCost(o) {
  if (o === 'walls') { let c = 0; for (const w of G.walls) if (w.built && w.hp > 0 && w.hp < w.max - 0.5) c += Math.max(1, Math.round(wSegVal() * (1 - w.hp / w.max) * 0.6 * rpDisc())); return c ? Math.max(5, c) : 0; }
  if (o === 'wallsRe') { let c = 0; for (const w of G.walls) if (w.built && w.hp <= 0) c += Math.round(wSegVal() * 0.8 * rpDisc()); return c ? Math.max(5, c) : 0; }
  if (o === G.shrine) return o.hp < o.max - 0.5 && G.rpShN !== G.night && rpSh() > 0 ? rpC(shVal(), Math.min(rpSh(), 1 - o.hp / o.max)) : 0;   /* 사당: 하루 한 번, 최대 rpSh 만큼 */
  if (o.ruin) return Math.max(5, Math.round(tVal(o) * 0.8 * rpDisc()));
  return o.hp < o.max - 0.5 ? rpC(tVal(o), 1 - o.hp / o.max) : 0;
}
function rpHit(x, y) { if (G) (G.hams = G.hams || []).push({ x, y: y - 40, t: -0.07 }); /* MOT1h 망치 휘두르기 */ /* 망치질: 탕·탕·탕 */ for (let i = 0; i < 3; i++) setTimeout(() => { if (!G) return; FX.spark(x + rnd(-14, 14), y - 30 + rnd(-10, 10), '255,230,150', 10, 220); FX.debris(x, y - 10, 3, '#8a7a60', 140); sfx('build', 0.55); }, i * 140); FX.ring(x, y, 70, '160,230,140', 0.5, 6); FX.num(x, y - 70, window.IS_EN ? 'Repaired!' : '보수 완료!', false, '#9ff07a'); }
function rpDo(o, quiet) {
  const c = rpCost(o); if (!c || G.gold < c) return false;
  G.gold -= c; G.rpSpent = (G.rpSpent || 0) + c; if (quiet) (G.hams = G.hams || []).push({ x: typeof o === 'string' ? CX : o.x, y: (typeof o === 'string' ? WALL_Y : o.y) - 40, t: -0.07 - (G.hams.length % 4) * 0.05 }); /* MOT1h3 모두 보수: 시설마다 망치질 */ if (G.log) { G.log.spent += c; G.log.rp = (G.log.rp || 0) + c; }
  if (o === 'walls') { for (const w of G.walls) if (w.built && w.hp > 0) w.hp = w.max; if (!quiet) rpHit(CX, WALL_Y); }
  else if (o === 'wallsRe') { for (const w of G.walls) if (w.built && w.hp <= 0) { w.hp = w.max; FX.smoke(w.x, WALL_Y, 3, '200,190,170', 16, 30); } if (!quiet) rpHit(CX, WALL_Y); }
  else if (o.ruin) { G.ruins = G.ruins.filter(r => r !== o); const d = TUR[o.type], t = { type: o.type, lv: o.lv, pad: o.pad, x: o.x, y: o.y, r: 16, hp: 0, max: d.hp * (1 + 0.4 * (o.lv - 1)), cd: rnd(0, 0.4), hitT: 0, pulse: 0, fire: 0, rise: 0.45 }; if (o.free) t.free = o.free; if (o.br) t.br = o.br; if (o.tg != null) t.tg = o.tg; /* TD1-rb */ t.hp = t.max; G.turrets.push(t); if (!quiet) { FX.smoke(t.x, t.y + 10, 10, '200,190,170', 20, 40); rpHit(t.x, t.y); } }
  else if (o === G.shrine) { o.hp = Math.min(o.max, o.hp + o.max * rpSh()); G.rpShN = G.night; if (!quiet) rpHit(o.x, o.y); }
  else { o.hp = o.max; if (!quiet) rpHit(o.x, o.y); }
  G.padKey = ''; return true;
}
function rpList() { const L = []; if (!G) return L; if (rpCost(G.shrine)) L.push(G.shrine); if (G.wallLv && rpCost('walls')) L.push('walls'); if (G.wallLv && rpCost('wallsRe')) L.push('wallsRe'); for (const r of (G.ruins || [])) L.push(r); for (const t of G.turrets) if (rpCost(t)) L.push(t); return L; }
function rpAll() { let n = 0; const L = rpList().sort((a, b) => (a === G.shrine ? -1 : 0) - (b === G.shrine ? -1 : 0) || rpCost(a) - rpCost(b)); for (const o of L) if (rpDo(o, true)) n++; if (n) { rpHit(G.player.x, G.player.y); G.banner = { s: window.IS_EN ? 'All repaired!' : '모두 보수!', t: 1.2, kind: 'win' }; } return n; }
const RPI = '<svg width="24" height="24" viewBox="0 0 24 24" style="vertical-align:-3px;margin-right:4px"><path d="M4 21l8.5-8.5 2 2L6 23z" fill="#ffd08a" stroke="#3a2008" stroke-width="1"/><path d="M10 6.5L15 2l6.5 6.5-3 3-2-2-2.5 2.5-4-4z" fill="#ffffff" stroke="#2a2a30" stroke-width="1.2"/></svg>';
let rpBtn = null, rpTxt = '';
function rpAllUI() {
  if (!rpBtn) { rpBtn = document.createElement('button'); rpBtn.id = 'btnRepAll'; rpBtn.className = 'bbtn'; rpBtn.style.cssText = 'position:absolute;right:14px;bottom:188px;width:156px;min-width:0;padding:8px 6px;font-size:21px;line-height:1.1;z-index:5;display:none'; rpBtn.addEventListener('click', ev => { ev.stopPropagation(); rpAll(); rpTxt = ''; }); const pb = $('btnBattle'); (pb && pb.parentNode || document.body).appendChild(rpBtn); }
  let tot = 0, n = 0; if (G && G.phase === 'day' && !rpFirst()) for (const o of rpList()) { tot += rpCost(o); n++; }
  const k = n ? n + '|' + tot + '|' + (G.gold >= tot) : '0'; if (k === rpTxt) return; rpTxt = k;
  if (!n) { rpBtn.style.display = 'none'; return; }
  rpBtn.style.display = 'block'; rpBtn.classList.toggle('no', G.gold < Math.min(...rpList().map(rpCost)));
  rpBtn.innerHTML = RPI + (window.IS_EN ? 'Repair all' : '모두 보수') + '<small><i></i>' + tot + (G.gold < tot ? (window.IS_EN ? ' (partial)' : ' (일부만)') : '') + '</small>';
}
function rpAllHide() { if (rpBtn) rpBtn.style.display = 'none'; rpTxt = ''; }
function drawHammer(x, y, sc) { /* RPR1-ham 낮: 깎인 시설 머리 위 작은 망치 */ const b = Math.sin(G.t * 4 + x) * 3, a = -0.5 + Math.sin(G.t * 6 + x) * 0.25; ctx.save(); ctx.translate(x, y + b); ctx.scale(sc || 1, sc || 1); circle(0, 0, 17); ctx.fillStyle = 'rgba(30,20,10,.78)'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd34a'; ctx.stroke(); ctx.rotate(a); ctx.fillStyle = '#9a6a34'; ctx.fillRect(-2.5, -4, 5, 17); ctx.fillStyle = '#d8dce4'; ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 1.5; rrPath(-10, -11, 20, 9, 2); ctx.fill(); ctx.stroke(); ctx.restore(); }
function drawRuin(r, day) { if (r.brk > 0) { r.brk -= 1 / 60; const q = 1 - Math.max(0, r.brk) / 0.6, d0 = TUR[r.type]; if (d0 && d0.spr) drawSprite(d0.spr, r.x + Math.sin(G.t * 60) * 2 * (1 - q), r.y + 18 + q * q * 22, { sy: Math.max(0.05, 1 - q * q * 0.9), sx: 1 + q * 0.2, rot: q * q * 0.2 * (r.pad % 2 ? 1 : -1), alpha: 1 - q * q * 0.6, mode: q < 0.1 ? 'white' : null }); } /* MOT1g4 시설 무너짐 */ /* RPR1-ruin 부서진 시설 잔해 */ for (let i = 0; i < 6; i++) { const xx = r.x + ((i % 3) - 1) * 18 + (i > 2 ? 9 : 0), yy = r.y + 6 - (i > 2 ? 10 : 0); shadowE(xx, yy + 6, 11, 0.25); rrPath(xx - 10, yy - 8, 20, 13, 4); ctx.fillStyle = i % 2 ? '#7e7462' : '#5e5448'; ctx.fill(); } ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(r.x - 20, r.y - 4); ctx.lineTo(r.x + 6, r.y - 30); ctx.moveTo(r.x + 18, r.y - 2); ctx.lineTo(r.x + 2, r.y - 22); ctx.stroke(); if (day) { txt((window.IS_EN ? 'Ruin · Lv' : '잔해 · ') + r.lv + (window.IS_EN ? '' : '레벨'), r.x, r.y + 30, 13, '#ffd0a0', 'center', '#2a1408', 3); drawHammer(r.x, r.y - 52); } }
function buildWalls(free) {
  const cost = 80 + G.wallLv * 70; if (G.wallLv >= 5) return false; if (!free) { if (G.gold < cost) return false; G.gold -= cost; if (G.log) { G.log.spent += cost; G.log.ups++; } }
  G.wallLv++; const k = 1 + 0.45 * (G.wallLv - 1);
  for (const w of G.walls) { const base = (w.gate ? 420 : 280) * (1 + 0.35 * (G.ch - 1)); w.max = base * k; w.hp = w.max; w.built = true; FX.smoke(w.x, WALL_Y, 3, '200,190,170', 16, 30); FX.debris(w.x, WALL_Y, 4, '#8a7a60', 160); }
  FX.ring(CX, WALL_Y, 560, '255,230,160', 0.6, 8); sfx('build'); G.banner = { s: G.wallLv + '레벨 성벽 완성!', t: 1.5, kind: 'win' }; G.padKey = ''; return true;
}
function wallBreak(w) {
  w.hp = 0; w.brk = 0.6; /* MOT1g */ FX.explode(w.x, WALL_Y - 20, 80); FX.debris(w.x, WALL_Y - 10, 22, '#7a6a52', 420); FX.smoke(w.x, WALL_Y - 20, 10, '150,130,110', 26, 50); sfx('boom');
  G.banner = { s: w.gate ? '성문이 부서졌다!' : '성벽이 무너졌다!', t: 1.8, kind: 'elite' };
}
function collectAll(dt) {
  const p = G.player, mag = 110 * (1 + 0.6 * skLv('magnet')) + (G.phase === 'dawn' ? 2000 : 0);
  for (const o of G.orbs) {
    o.t += dt;
    if (o.z > 0 || o.vz > 0) { o.vz -= 700 * dt; o.z = Math.max(0, o.z + o.vz * dt); o.x += o.vx * dt; o.y += o.vy * dt * 0.4; if (o.z === 0) { o.vz = 0; o.vx *= 0.3; } }
    const d = Math.hypot(o.x - p.x, o.y - p.y);
    if (o.t > 2.5) o.mag = true;   /* HZ2 구슬 자동 끌림 */
    if ((d < mag || o.mag) && o.t > 0.3) { const k = Math.min(1, (900 + o.t * 300) * dt / (d || 1)); o.x += (p.x - o.x) * k; o.y += (p.y - 30 - o.y) * k; }
    if (d < 36) { o.got = true; gainXp(o.v);   /* PK1 줍기 거리: 끌려온 구슬이 머리 위(30)에서 멈춰 못 줍던 버그 */ sfx('gem'); FX.p({ kind: 'glow', x: p.x, y: p.y - 40, life: 0.15, s: 20, s2: 6, c: '120,255,210' }); }
  }
  G.orbs = G.orbs.filter(o => !o.got);
  for (const c of G.coins) {
    c.t += dt;
    if (c.z > 0 || c.vz > 0) { c.vz -= 800 * dt; c.z = Math.max(0, c.z + c.vz * dt); c.x += c.vx * dt; c.y += c.vy * dt * 0.5; if (c.z === 0 && c.vz < 0) { c.vz = -c.vz * 0.35; if (c.vz < 40) c.vz = 0; c.vx *= 0.5; c.vy *= 0.5; } }
    if (c.t > 0.45) { const d = Math.hypot(c.x - p.x, c.y - p.y), k = Math.min(1, (800 + c.t * 900) * dt / (d || 1)); c.x += (p.x - c.x) * k; c.y += (p.y - 30 - c.y) * k; if (d < 36) { c.got = true;   /* PK1b 엽전도 같은 버그 */ G.gold += c.v * (G.sur ? G.sur.coinK * G.sur.coinB : 1); /* SUR1-coin */ if (G.t - (G.coinSfxT || -9) > 0.05) { G.coinSfxT = G.t; sfx('coin'); } FX.p({ kind: 'glow', x: p.x + rnd(-8, 8), y: p.y - 34, vy: -60, life: 0.2, s: 18, s2: 3, c: '255,220,110' }); }   /* 엽전 흡수 반짝·소리 몰림 방지 */ }
  }
  G.coins = G.coins.filter(c => !c.got);
}

function arenaTick() {
  if (G.arSpawned || !isNight()) return; G.arSpawned = true;
  const A = G.cfg.arena || {}, pw = Math.max(0.4, Math.min(3, A.pw || 1)), me = G.player;
  const foeKey = A.skin && SMETA['player_' + A.skin] ? 'player_' + A.skin : 'player'; try { need(foeKey); } catch (e) {}
  EN.ar_foe = Object.assign({}, EN.zsword || {}, { n: A.name || '상대 처용', spr: foeKey, hp: 100, sp: 78, r: 16, dmg: 14, cd: 0.8, xp: 0, h: 100, charger: 1, arena: 1 });
  const foe = spawnEnemy('ar_foe', CX, me.y - 360, { elite: true }); foe.sc = 1; foe.r = 16; foe.hh = 100; foe.hp = foe.max = Math.round(me.max * 20 * pw); foe.dmgK = 0.75 * pw; foe.armor = 0; foe.arena = 1; G.arFoe = foe; G.bossRef = foe;
  (A.heroes || []).slice(0, 2).forEach((id, i) => { const Cc = COMP[id]; if (!Cc) return; const k = 'ar_h_' + id; try { need(Cc.spr); } catch (e) {}
    const ranged = !!(Cc.range && Cc.range > 120); EN[k] = Object.assign({}, ranged ? (EN.archer || {}) : (EN.zsword || {}), { n: Cc.n, spr: Cc.spr, hp: 60, r: 14, xp: 0, h: HOV[Cc.spr] ? HOV[Cc.spr] * 0.8 : 90, arena: 1, range: ranged ? 220 : 0 });
    const h = spawnEnemy(k, CX + (i ? 120 : -120), me.y - 320, { elite: true }); h.sc = 1; h.hh = EN[k].h; h.hp = h.max = Math.round(me.max * 6 * pw); h.dmgK = 0.45 * pw; h.arena = 1; });
  G.banner = { s: '결투 시작! ' + (A.name || '상대') + (A.ai ? ' (연습 상대)' : ''), t: 2, kind: 'boss' }; vib([60, 40, 60]);
}
/* RT2 패배 원인 힌트: 졌을 때 무엇을 바꿀지 한 줄 */
function loseHint() { try {
  const sh = G.shrine, p = G.player, b = G.bossRef && !G.bossRef.dead && G.bossRef.hp > 0 ? G.bossRef : null, nem = G.nem && !G.nem.dead && G.nem.hp > 0 ? G.nem : null;
  const E = G.chEl && G.chEl.k > 0 && D.EL && D.EL[G.chEl.el] ? G.chEl.el : null;
  const hasEl = E && (G.comps || []).some(c => { const cc = D.COMP && D.COMP[c.id]; return cc && (cc.el === E || cc.el2 === E); });
  if (nem) return { k: 'nem', bhp: Math.round(nem.hp / nem.max * 100) };
  if (sh && sh.hp <= 0) return { k: 'shrine', el: hasEl ? null : E };
  if (b) return { k: b.hp / b.max < 0.35 ? 'bossClose' : 'boss', bhp: Math.round(b.hp / b.max * 100) };
  if (E && !hasEl) return { k: 'el', el: E };
  return { k: 'player' };
} catch (e) { return null; } }
function endGame(win) { try { if (G && G.ft1 && !G.__ft1e) { G.__ft1e = 1; ft1Step(win ? 'ft_win' : 'ft_lose', Math.round((performance.now() - (G.startT || performance.now())) / 1000) + 's n' + ((G.night | 0) + 1) + ' lv' + (G.player ? G.player.lv : 0)); } } catch (e) {} /* FT1-end */
  if (G.phase === 'win' || G.phase === 'lose') return;
  if (G.log) G.log.end = logSnap('end');
  G.phase = win ? 'win' : 'lose'; G.endT = 2.2; joy.on = false;
  sting(win ? 'sting_victory' : 'sting_defeat'); setBgm(''); vibK(win ? 'win' : 'lose'); /* FEEL1-end */
  ovLevel.classList.remove('on'); bPanel.classList.remove('on'); $('btnBattle').classList.remove('on');
  G.title = { s: win ? '승리!' : (G.loseWhy || (G.shrine.hp <= 0 ? '사당이 무너졌다' : '처용이 쓰러졌다')), sub: win ? (G.obj ? G.obj.n + (objOk() ? ' 성공!' : ' 실패 · 그래도 수호 성공') : G.C.name + ' 수호 성공') : curN().name + '을 넘기지 못했다', t: 2.4, big: 1 };
  if (win) for (let i = 0; i < 6; i++) G.queue.push({ t: i * 0.2, fn: () => FX.explode(G.player.x + rnd(-200, 200), G.player.y - rnd(100, 400), 50, pick(['purple', 'blue', null, 'green'])) });
}
function finish() {
  G.ended = true;
  const res = { win: G.phase === 'win', chapter: G.ch, wave: Math.min(G.night + 1, G.nights.length), waves: G.nights.length,
    dmg: { skill: Math.round(G.dmg.skill), hero: Math.round(G.dmg.hero), building: Math.round(G.dmg.building), player: Math.round(G.dmg.player) },
    hint: G.phase === 'lose' ? loseHint() : null, mode: G.mode, php: G.player ? Math.max(0, G.player.hp) / (G.player.max || 1) : 0, stars: G.missions ? G.missions.filter(m => m.ok()).length : null, bossDmg: Math.round(G.bossDmg), kills: G.kills, gold: G.gold, time: Math.round((performance.now() - G.startT) / 1000),
    objective: G.obj ? { type: G.obj.type, name: G.obj.n, ok: objOk(), text: objText() } : null, tierK: Math.round((G.tierK || 1) * 100) / 100, nightmare: !!G.nm && !(G.cfg && G.cfg.act), act: (G.cfg && G.cfg.act) || 0, pairs: Object.keys(G.pairs || {}), nemBox: G.nemBox || 0, sur: surRes() /* SUR1-res */, st3: { pMin: +(G.pMin == null ? 1 : G.pMin).toFixed(3), sMin: +(G.sMin == null ? 1 : G.sMin).toFixed(3), shr: G.shrine ? +(Math.max(0, G.shrine.hp) / (G.shrine.max || 1)).toFixed(3) : 0, rez: G.daeRez ? 1 : 0, gt: Math.round(G.gtT || 0), bk: G.bossKT == null ? null : Math.round(G.bossKT), bl: G.bossLim || null, br: G.bossR ? Math.round(G.bossR * 10) / 10 : null /* AD5 별3 시간 */, durT: Math.round((G.nights || []).reduce((s, x) => s + (x.dur || 0), 0)) } };   /* AD4 별 3개 도전 */
  try { res.mdk = (G.cfg && G.cfg.mdk) || ''; res.mdScore = G.mdScore = mdScore(res); } catch (e) { console.warn(e); }   /* MD1-fin 새 모드 점수(판 기록에도 같이) */
  try { res.log = logFinish(res); } catch (e) { console.warn(e); }
  try { const sc = document.createElement('canvas'); sc.width = 180; sc.height = Math.round(180 * VH / W); sc.getContext('2d').drawImage(cv, 0, 0, sc.width, sc.height); window.__ui4Snap = sc.toDataURL('image/jpeg', 0.72); } catch (e) { window.__ui4Snap = ''; } /* UI4-snap 결과 배경 = 전투 화면 흐림 */
  if (typeof JZB.onEnd === 'function' && JZB.onEnd !== defaultEnd) JZB.onEnd(res); else defaultEnd(res);
}
function defaultEnd(res) {
  $('endTitle').textContent = res.win ? '승리!' : '패배';
  const tot = res.dmg.skill + res.dmg.hero + res.dmg.building + res.dmg.player || 1;
  const row = (n, v, c) => '<div class="dr"><span>' + n + '</span><b style="width:' + Math.round(v / tot * 100) + '%;background:' + c + '"></b><em>' + Math.round(v / tot * 100) + '%</em></div>';
  $('endStat').innerHTML = G.C.name + ' · ' + res.wave + '/' + res.waves + '번째 밤<br>물리친 적 ' + res.kills + '<div class="dmg">' + row('신력', res.dmg.skill, '#b066ff') + row('동료', res.dmg.hero, '#ffb03a') + row('건물', res.dmg.building, '#5ac8ff') + row('처용', res.dmg.player, '#ff5a5a') + '</div>';
  $('ovEnd').classList.add('on');
}

/* ---------- 그리기 ---------- */
function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }
function rrPath(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function glowL(x, y, r, c, a, hard) { if (PF2L() >= 2) return; /* PERF2-gl 가볍게 2단계부터 몸 둘레 장식 빛 끔(고리·체력바·번쩍임은 그대로) */ const g0 = ctx.globalCompositeOperation, a0 = ctx.globalAlpha; ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, x, y, r, c, a, hard); ctx.globalCompositeOperation = g0; ctx.globalAlpha = a0; }   /* LAG10-glowdef save/restore 없는 빛(합성·투명도만 되돌림) */
function ringE(x, y, sy, r, col, lw) { const T = ctx.getTransform(), g0 = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.scale(1, sy); ctx.strokeStyle = col; ctx.lineWidth = lw; circle(0, 0, r); ctx.stroke(); ctx.setTransform(T.a, T.b, T.c, T.d, T.e, T.f); ctx.globalCompositeOperation = g0; }   /* LAG10-ringdef */
let __shImg = null; function shadowE(x, y, rx, a) { if (PF2('shb')) { const ga = ctx.globalAlpha; ctx.globalAlpha = ga * (a || 0.32); ctx.fillStyle = 'rgb(10,8,6)'; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.969, rx * 0.345, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = ga; return; } /* PERF2-shb4 그림자: 그림 붙이기 대신 같은 크기 타원 채우기 */ if (!__shImg) { __shImg = document.createElement('canvas'); __shImg.width = 64; __shImg.height = 26; const c2 = __shImg.getContext('2d'); c2.fillStyle = 'rgb(10,8,6)'; c2.beginPath(); c2.ellipse(32, 13, 31, 11.8, 0, 0, TAU); c2.fill(); } const ga = ctx.globalAlpha; ctx.globalAlpha = ga * (a || 0.32); ctx.drawImage(__shImg, x - rx, y - rx * 0.38, rx * 2, rx * 0.76); ctx.globalAlpha = ga; }   /* LAG2-shadow 미리 그린 그림자 */
function hpBar(x, y, w, h, v, col, back) {
  if (h <= 5 && !back) { const zs = zoom; let X = x, Y = y, Wd = w, Hh = h; if (zs < 0.99) { const f = Math.min(3.2, 1.4 / zs), fw = Math.min(1.7, f); X += Wd / 2 - Wd * fw / 2; Wd *= fw; Y -= Hh * (f - 1); Hh *= f; } ctx.fillStyle = 'rgba(10,8,12,.8)'; ctx.fillRect(X - 1.5, Y - 1.5, Wd + 3, Hh + 3); if (v > 0) { ctx.fillStyle = col; ctx.fillRect(X, Y, Wd * clamp(v, 0, 1), Hh); } return; }   /* LAG9-hpfast 작은 체력바: getTransform·둥근 경로 없이 */
  { const zs = ctx.getTransform().a / K; if (zs < 0.99) { const f = Math.min(3.2, 1.4 / zs), fw = Math.min(1.7, f); x += w / 2 - w * fw / 2; w *= fw; y -= h * (f - 1); h *= f; } }   /* 멀리 볼 때 두께는 키우되 폭은 덜 넓게(사용자 11-27) */
  rrPath(x - 2, y - 2, w + 4, h + 4, (h + 4) / 2); ctx.fillStyle = 'rgba(10,8,12,.8)'; ctx.fill();
  if (v > 0) { rrPath(x, y, Math.max(h, w * clamp(v, 0, 1)), h, h / 2); ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x + 2, y + 1, Math.max(0, w * clamp(v, 0, 1) - 4), h * 0.35); }
}
function drawBeam(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawBeam', drawBeam__k, this, [a0, a1, a2, a3]) : drawBeam__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawBeam__k(b) {
  const k = b.t / b.life, w = b.w * (b.cont ? (0.85 + 0.15 * Math.sin(G.t * 40)) : (0.4 + 0.6 * k));
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(' + b.c + ',' + 0.28 * (b.cont ? 1 : k) + ')'; ctx.lineWidth = w * 3.2; ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
  ctx.strokeStyle = 'rgba(' + b.c + ',' + 0.9 * (b.cont ? 1 : k) + ')'; ctx.lineWidth = w; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,' + (b.cont ? 0.95 : k) + ')'; ctx.lineWidth = w * 0.35; ctx.stroke();
  FX.glow(ctx, b.x1, b.y1, w * 2.6, b.c, 0.9, 1); FX.glow(ctx, b.x2, b.y2, w * 3.4, b.c, 0.9, 1);
  ctx.globalCompositeOperation = 'source-over';
}
function drawShot(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawShot', drawShot__k, this, [a0, a1, a2, a3]) : drawShot__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawShot__k(b) {
  const a = Math.atan2(b.vy, b.vx);
  if (b.ico && SIGS[sigBase(b.ico)]) { sigShot(b, SIGS[sigBase(b.ico)]); return; }
  if (b.kind === 'needle') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const L = 30; ctx.strokeStyle = 'rgba(255,225,140,.35)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - Math.cos(a) * L * 1.8, b.y - Math.sin(a) * L * 1.8); ctx.stroke(); ctx.strokeStyle = '#fff4c8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(b.x + Math.cos(a) * 8, b.y + Math.sin(a) * 8); ctx.lineTo(b.x - Math.cos(a) * L, b.y - Math.sin(a) * L); ctx.stroke(); ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(b.x - Math.cos(a) * L, b.y - Math.sin(a) * L, 3.5, 0, 6.283); ctx.fill(); ctx.restore(); return; }   /* 허준 금침 */
  ctx.save();
  if (b.kind === 'arrow' && projImg('arrow')) { /* ARW1-draw */
    const AI = projImg('arrow'), Lw = 66, Lh = Lw * AI.naturalHeight / AI.naturalWidth;
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,215,140,.28)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b.x - Math.cos(a) * 30, b.y - Math.sin(a) * 30); ctx.lineTo(b.x - Math.cos(a) * 70, b.y - Math.sin(a) * 70); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
    ctx.translate(b.x, b.y); ctx.rotate(a); ctx.drawImage(AI, -Lw * 0.85, -Lh / 2, Lw, Lh);
  } else if (b.kind === 'arrow' || b.kind === 'tarrow') {
    const L = b.kind === 'arrow' ? 34 : 24, col = b.kind === 'arrow' ? '255,215,110' : '255,170,90';
    ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createLinearGradient(b.x, b.y, b.x - Math.cos(a) * L * 2.4, b.y - Math.sin(a) * L * 2.4);
    gr.addColorStop(0, 'rgba(' + col + ',.85)'); gr.addColorStop(1, 'rgba(' + col + ',0)');
    ctx.strokeStyle = gr; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - Math.cos(a) * L * 2.4, b.y - Math.sin(a) * L * 2.4); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    ctx.translate(b.x, b.y); ctx.rotate(a);
    ctx.fillStyle = '#5a3a1a'; ctx.fillRect(-L, -1.6, L, 3.2);
    ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -5); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = b.kind === 'arrow' ? '#ff5a3a' : '#e0e0e0'; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(-L - 7, -5); ctx.lineTo(-L + 4, 0); ctx.lineTo(-L - 7, 5); ctx.closePath(); ctx.fill();
  } else if (b.kind === 'bolt') {
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(120,220,255,.6)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 0.035, b.y - b.vy * 0.035); ctx.stroke();
    ctx.strokeStyle = '#eaffff'; ctx.lineWidth = 3; ctx.stroke();
  } else if (b.kind === 'tracer') {
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,180,60,.55)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 0.05, b.y - b.vy * 0.05); ctx.stroke();
    ctx.strokeStyle = '#fff6d0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03); ctx.stroke();
    FX.glow(ctx, b.x, b.y, 16, '255,200,90', 1, 1);
  } else if (b.kind === 'pellet' && b.coin && FX.im && FX.im('coin')) { /* VFX2-bcoin 엽전 꾸러미 */
    const I = FX.im('coin'); ctx.globalCompositeOperation = 'source-over'; ctx.translate(b.x, b.y); ctx.rotate(b.t * 12); ctx.drawImage(I, -11, -11, 22, 22); ctx.drawImage(I, -3, -2, 15, 15);
  } else if (b.kind === 'pellet') {
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,150,50,.7)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 0.025, b.y - b.vy * 0.025); ctx.stroke();
    FX.glow(ctx, b.x, b.y, 10, '255,190,90', 1, 1);
  } else if (b.kind === 'ghost' && projImg('ghost')) { /* VFX1-ghost */
    ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, b.x, b.y, 30, '160,80,255', 0.8); ctx.globalCompositeOperation = 'source-over';
    if (Math.random() < 0.35) FX.trail(b.x, b.y, '170,100,255', 9, 0.3);
    ctx.translate(b.x, b.y); if (b.vx < 0) ctx.scale(-1, 1); pImg('ghost', 44, Math.sin(G.t * 9 + b.x * 0.05) * 0.15);
  } else if (b.kind === 'ghost') {
    ctx.globalCompositeOperation = 'lighter';
    FX.glow(ctx, b.x, b.y, 30, '160,80,255', 0.9); FX.glow(ctx, b.x, b.y, 14, '240,210,255', 1, 1);
    ctx.translate(b.x, b.y); ctx.rotate(a); ctx.fillStyle = 'rgba(200,150,255,.8)'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.quadraticCurveTo(-6, -9, -26, 0); ctx.quadraticCurveTo(-6, 9, 10, 0); ctx.fill();
  } else if (b.kind === 'ice' && projImg('icicle')) { /* VFX1-ice */
    ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, b.x, b.y, 20, '150,220,255', 0.7); ctx.globalCompositeOperation = 'source-over';
    if (Math.random() < 0.25) FX.p({ kind: 'glow', x: b.x, y: b.y, life: 0.3, s: 6, s2: 1, c: '220,245,255' });
    ctx.translate(b.x, b.y); pImg('icicle', 50, a + 0.42);
  } else if (b.kind === 'ice') {
    ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, b.x, b.y, 18, '150,220,255', 0.8); ctx.globalCompositeOperation = 'source-over';
    ctx.translate(b.x, b.y); ctx.rotate(a);
    ctx.fillStyle = '#dff8ff'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-4, -5); ctx.lineTo(-16, 0); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7fd0ff'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-4, 5); ctx.lineTo(-16, 0); ctx.closePath(); ctx.fill();
  } else if (b.kind === 'talisman') {
    ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, b.x, b.y, 28, '255,160,40', 0.8); ctx.globalCompositeOperation = 'source-over';
    /* FANP1-tal */ const TI = projImg('tal'); if (TI) { ctx.translate(b.x, b.y); ctx.rotate(Math.sin(b.rot) * 0.5); const h = 34, w = h * TI.naturalWidth / TI.naturalHeight; ctx.drawImage(TI, -w / 2, -h / 2, w, h); } else { ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.fillStyle = '#ffe680'; ctx.fillRect(-7, -12, 14, 24); ctx.strokeStyle = '#c4122a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-3, -8); ctx.lineTo(3, -2); ctx.lineTo(-3, 3); ctx.lineTo(3, 8); ctx.stroke(); } /* FANP1-talend */
  } else if (b.kind === 'rocket') {
    ctx.translate(b.x, b.y); ctx.rotate(a); ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-14, -2, 18, 4); ctx.fillStyle = '#c0392b'; ctx.fillRect(2, -3, 7, 6);
    ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, -16, 0, 12, '255,180,60', 1, 1);
  } else if (b.kind === 'shell') {
    ctx.restore(); shadowE(b.x, b.y, 10, 0.35); ctx.save();
    circle(b.x, b.y - b.z, 9); ctx.fillStyle = '#2e2c2a'; ctx.fill(); circle(b.x - 3, b.y - b.z - 3, 3); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, b.x, b.y - b.z, 16, '255,160,60', 0.6);
  } else if (b.kind === 'meteor' && projImg('meteor')) { /* VFX1-meteor */
    const ma = b.tx != null && Math.hypot(b.tx - b.x, b.ty - b.y) > 4 ? Math.atan2(b.ty - b.y, b.tx - b.x) : 1.26;
    ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, b.x, b.y, 56, '255,120,30', 0.9); ctx.globalCompositeOperation = 'source-over';
    if (Math.random() < 0.5) FX.ember(b.x - Math.cos(ma) * 20, b.y - Math.sin(ma) * 20, '255,150,50', 1, 50);
    shadowE(b.tx, b.ty, 20 + 30 * Math.min(1, b.age / b.T), 0.3);
    ctx.translate(b.x, b.y); pImg('meteor', 82, ma - 0.72);
  } else if (b.kind === 'meteor') {
    ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, b.x, b.y, 50, '255,120,30', 0.9); ctx.globalCompositeOperation = 'source-over';
    circle(b.x, b.y, 18); ctx.fillStyle = '#3a2440'; ctx.fill();
    ctx.strokeStyle = '#ffb640'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x - 10, b.y - 4); ctx.lineTo(b.x - 2, b.y + 2); ctx.lineTo(b.x + 6, b.y - 6); ctx.moveTo(b.x - 2, b.y + 2); ctx.lineTo(b.x + 2, b.y + 12); ctx.stroke();
    shadowE(b.tx, b.ty, 20 + 30 * Math.min(1, b.age / b.T), 0.3);
  } else if (b.kind === 'feather') {
    ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, b.x, b.y, 26, '255,100,30', 0.9);
    ctx.translate(b.x, b.y); ctx.rotate(a); ctx.fillStyle = '#ffd07a'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(0, -8, -16, 0); ctx.quadraticCurveTo(0, 8, 14, 0); ctx.fill();
  } else if (b.kind === 'wave') {
    const k = 1 - b.life / (b.life0 || (b.life0 = b.life + 0.0001)); ctx.globalCompositeOperation = 'lighter'; ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx)); const r = 16 + b.t * 70;
    ctx.strokeStyle = 'rgba(120,210,255,' + Math.max(0, 0.8 - b.t * 0.9) + ')'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(-r * 0.6, 0, r, -0.6, 0.6); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,' + Math.max(0, 0.9 - b.t) + ')'; ctx.lineWidth = 2.5; ctx.stroke();
  } else if (b.kind === 'swordwave') {
    ctx.globalCompositeOperation = 'lighter'; ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
    ctx.strokeStyle = 'rgba(120,190,255,.55)'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-14, 0, 26, -1.1, 1.1); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,250,255,.95)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-14, 0, 26, -1.0, 1.0); ctx.stroke();
  } else if (b.kind === 'knife' && b.fanS && projImg('fan')) { /* FANP1-knife */
    const FI = projImg('fan'); ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, b.x, b.y, 22, '255,80,120', 0.5); ctx.globalCompositeOperation = 'source-over'; ctx.translate(b.x, b.y); ctx.rotate(b.rot * 0.6); const w = 42, h = w * FI.naturalHeight / FI.naturalWidth; ctx.drawImage(FI, -w / 2, -h / 2, w, h);
  } else if (b.kind === 'knife' && b.mag && FX.im && FX.im('magpie')) { /* VFX2-kmag2 작은 까치가 날아가 쪼기 */
    const I = FX.im('magpie'), w = 30, h = w * I.naturalHeight / I.naturalWidth; ctx.translate(b.x, b.y); if (b.vx < 0) ctx.scale(-1, 1); ctx.rotate(Math.atan2(b.vy, Math.abs(b.vx)) * 0.6); ctx.scale(1, 0.75 + 0.25 * Math.abs(Math.sin(G.t * 20))); ctx.drawImage(I, -w / 2, -h / 2, w, h);
  } else if (b.kind === 'knife') {
    ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, b.x, b.y, 14, '255,200,200', 0.6); ctx.globalCompositeOperation = 'source-over';
    ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.fillStyle = '#e8eef4'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-4, -4); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#7a1a1a'; ctx.fillRect(-10, -2, 6, 4);
  } else if (b.kind === 'foxfire') {
    ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, b.x, b.y, 30, '80,160,255', 0.9); FX.glow(ctx, b.x, b.y, 12, '230,250,255', 1, 1);
    ctx.translate(b.x, b.y); ctx.rotate(a); ctx.fillStyle = 'rgba(140,210,255,.8)'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.quadraticCurveTo(-4, -10, -24, 0); ctx.quadraticCurveTo(-4, 10, 12, 0); ctx.fill();
  } else if (b.kind === 'club') {
    ctx.translate(b.x, b.y); ctx.rotate(b.rot);
    ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, 0, 0, 26, '255,200,80', 0.5); ctx.globalCompositeOperation = 'source-over';
    rrPath(-18, -6, 36, 12, 6); ctx.fillStyle = '#8a5a2a'; ctx.fill(); circle(14, 0, 9); ctx.fillStyle = '#a06a30'; ctx.fill();
    for (let i = 0; i < 4; i++) { circle(14 + Math.cos(i * 1.57) * 9, Math.sin(i * 1.57) * 9, 2.5); ctx.fillStyle = '#f0d070'; ctx.fill(); }
  }
  ctx.restore();
}
function drawEnemy(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawEnemy', drawEnemy__k, this, [a0, a1, a2, a3]) : drawEnemy__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawEnemy__k(e) {
  if (e.hideT > 0) return;
  const d = EN[e.type], fly = d.fly, x = e.x + (e.fearT > 0 ? Math.sin(G.t * 70 + (e.wob || 0)) * 2.5 : 0) + (d.corrupt && (G.t % 2.2) < 0.25 ? Math.sin(G.t * 90) * 2.2 : 0) /* CR1 떨림 */, y = e.y + (fly ? -36 + Math.sin(e.wob) * 6 : 0) - (e.jumpT > 0 ? Math.sin((1 - e.jumpT / 0.6) * Math.PI) * 70 : 0);
  if (e.evilT > 0) { e.evilT -= 1 / 60; if (!e.dead) { glowL(x, y - e.hh * 0.5, e.hh * 0.7, '255,90,42', 0.3 + 0.1 * Math.sin(G.t * 9)); ringE(x, e.y, 0.4, e.r * 1.9 + 14, 'rgba(255,90,42,.85)', 4); } }   /* HEAD1-evil 해태 '惡' 글자 대신 붉은 몸 테두리 + 발밑 고리 */
  if (e.charmT > 0) { glowL(x, y - e.hh * 0.5, e.hh * 0.8, '255,100,180', 0.5); ringE(x, e.y, 0.4, e.r * 1.3 + 6, 'rgba(255,110,180,.7)', 3); }   /* HEAD1-charm ♥ 대신 분홍 발밑 고리 */
  if (!PF2SH /* PERF2-shb3 */ && !((G.enemies.length > 90 || ((G.hzF || 60) < 45 && G.enemies.length > 40)) && !e.elite && !e.boss && !e.nem))   /* HZ2 LAG2-eshadow */ shadowE(e.x, e.y + 2, e.r * (fly ? 0.8 : 1.15), fly ? 0.18 : 0.32);   /* 물량 최적화: 낮은 화질+떼일 때 작은 몹 그림자 생략 */
  /* 조준선 예고: 원거리 적이 쏘기 0.3초 전, 처용 쪽으로 붉은 점선 */
  const aimW = e.boss || e.elite || e.nem ? 0.65 : 0.32;   /* BR2 우두머리 조준선 0.65초 */
  if (d.range && !d.caster && e.cd > 0 && e.cd < aimW && G.phase === 'night' && !e.dead) { const P = G.player, dd2 = Math.hypot(P.x - e.x, P.y - e.y); if (dd2 < d.range + 40) { const k = 1 - e.cd / aimW; ctx.save(); ctx.setLineDash([10, 8]); ctx.lineDashOffset = -G.t * 60; ctx.strokeStyle = 'rgba(255,60,40,' + (0.35 + 0.5 * k) + ')'; ctx.lineWidth = 2 + 2 * k; ctx.beginPath(); ctx.moveTo(e.x, e.y - 40); ctx.lineTo(P.x, P.y - 40); ctx.stroke(); ctx.setLineDash([]); circle(P.x, P.y - 40, 10 + 10 * (1 - k)); ctx.strokeStyle = 'rgba(255,80,60,' + (0.4 + 0.5 * k) + ')'; ctx.stroke(); ctx.restore(); } }
  if (d.tint && !(G.low)) { glowL(x, y - e.hh * 0.45, e.hh * 0.7, d.tint, 0.38 + 0.12 * Math.sin(G.t * 4 + e.wob)); }
  if (e.mut) { const M = MUT[e.mut]; glowL(x, y - e.hh * 0.45, e.hh * (e.mut === 'giant' ? 0.75 : 0.6), M.c, 0.32 + 0.12 * Math.sin(G.t * 5 + e.wob)); if (e.mut === 'rage' && Math.random() < 0.15) FX.ember(x + rnd(-10, 10), y - e.hh * 0.8, '255,90,40', 1, 50); }
  if (e.surT) surDrawE(e, x, y); /* SUR1-drawE */
  if (e.elite || e.boss) {
    ctx.save(); ctx.translate(e.x, e.y); ctx.scale(1, 0.4); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = e.boss ? 'rgba(255,60,60,.7)' : 'rgba(255,215,110,.75)'; ctx.lineWidth = e.boss ? 5 : 3; circle(0, 0, e.r * 1.6 + Math.sin(G.t * 6) * 3); ctx.stroke(); ctx.restore();
    if (e.elite && !e.boss && !G.low) { glowL(x, y - e.hh * 0.5, e.hh * 0.62, '255,210,120', 0.16); } /* EL1-ring */
  }
  if (e.chAim > 0 && e.ca2 != null) { ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.ca2); ctx.fillStyle = 'rgba(170,120,255,' + (0.15 + 0.3 * (1 - e.chAim / 0.75)) + ')'; ctx.fillRect(0, -50, 470, 100); ctx.restore(); }   /* BR3b 사슬 예고 띠 */
  if (e.tele > 0) { /* 돌진 예고 */
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.ca); const k = 1 - e.tele / (e.teleMax || 0.7);
    ctx.fillStyle = 'rgba(255,40,30,' + (0.18 + 0.2 * k) + ')'; ctx.fillRect(0, -e.r, 380, e.r * 2);
    ctx.fillStyle = 'rgba(255,80,60,.6)'; ctx.fillRect(0, -e.r, 380 * k, e.r * 2); ctx.restore();
  }
  if (d.corrupt && !e.dead) { ctx.save(); ctx.translate(e.x, e.y + 2); ctx.scale(1, 0.38); const cr = Math.max(e.r * 3.2, e.hh * 0.55), gr = ctx.createRadialGradient(0, 0, cr * 0.15, 0, 0, cr); gr.addColorStop(0, 'rgba(18,0,14,.85)'); gr.addColorStop(1, 'rgba(18,0,14,0)'); ctx.fillStyle = gr; circle(0, 0, cr); ctx.fill(); ctx.strokeStyle = 'rgba(25,0,15,.9)'; ctx.lineWidth = 5; for (let i = 0; i < 7; i++) { const a = i * 0.9 + (e.wob || 0); ctx.beginPath(); ctx.moveTo(Math.cos(a) * cr * 0.25, Math.sin(a) * cr * 0.25); ctx.lineTo(Math.cos(a + 0.3) * cr * 0.6, Math.sin(a + 0.3) * cr * 0.6); ctx.lineTo(Math.cos(a - 0.1) * cr * 0.95, Math.sin(a - 0.1) * cr * 0.95); ctx.stroke(); } ctx.restore(); if (!G.low) { ctx.save(); const ag = ctx.createRadialGradient(x, y - e.hh * 0.45, e.hh * 0.15, x, y - e.hh * 0.45, e.hh * 0.95); ag.addColorStop(0, 'rgba(60,0,70,0)'); ag.addColorStop(0.55, 'rgba(60,0,70,' + (0.35 + 0.12 * Math.sin(G.t * 3 + (e.wob || 0))) + ')'); ag.addColorStop(1, 'rgba(30,0,40,0)'); ctx.fillStyle = ag; ctx.fillRect(x - e.hh, y - e.hh * 1.45, e.hh * 2, e.hh * 2); ctx.restore(); if (Math.random() < 0.3) FX.smoke(x + rnd(-e.r * 1.4, e.r * 1.4), y - rnd(0, e.hh * 0.7), 1, '50,15,60', 20, 36); } }   /* CR1 타락 연출: 검은 균열 그림자·검보라 기운·연기 */
  if (d.corrupt > 1 && !e.dead && !G.low) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, x, y - e.hh * 0.5, e.hh * (0.8 + 0.08 * Math.sin(G.t * 4)), '150,20,90', 0.3); ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.translate(e.x, e.y + 2); ctx.scale(1, 0.38); ctx.strokeStyle = 'rgba(210,30,60,' + (0.4 + 0.25 * Math.sin(G.t * 5)) + ')'; ctx.lineWidth = 5; circle(0, 0, Math.max(e.r * 3.6, e.hh * 0.62) * (1 + 0.07 * Math.sin(G.t * 5))); ctx.stroke(); ctx.restore(); if (Math.random() < 0.3) FX.smoke(x + rnd(-e.r, e.r), y - e.hh * (0.2 + Math.random() * 0.7), 1, '120,10,40', 18, 44); ctx.restore(); }   /* NEM1 숙적 강화 오라(역신) */
  const sq = e.squash, sx = (1 + sq * 0.12) * (d.flap ? 0.72 + 0.28 * Math.abs(Math.sin(G.t * 18 + e.wob)) : 1), sy = 1 - sq * 0.1, lun = e.lunge > 0 ? (e.flip ? -6 : 6) : 0;
  const mode = e.hitT > 0 ? 'white' : (e.frzT > 0 ? 'ice' : null); if (e.dotT > 0 && !(e.hitT > 0) && !G.low) glowL(x, y - e.hh * 0.45, e.hh * 0.5, e.dotC || '255,120,40', 0.32); /* VFX2-dot6 계열 색 살짝 */
  const walkT = e.frzT > 0 || e.stunT > 0 ? 0 : G.t + e.wob;
  const spA = SPR[EK(e.type)] && SPR[EK(e.type)].A;
  let an = null, at = null, fps = null, py = 0, wph = null; /* MOT1b0 */
  if (spA) {
    if (e.st === 'rise') { an = 'rise'; at = 1 - e.stT / 1.0; }
    else if (e.st === 'scream') { an = 'scream'; at = 1 - e.stT / 0.7; }
    else if (e.st === 'hit') { an = 'hit'; at = 1 - e.stT / 0.28; }
    else if (e.st === 'climb') { an = 'climb'; }
    else if (e.st === 'jolt') { an = spA.scream ? 'scream' : 'hit'; at = Math.min(0.55, (1 - e.stT / 0.25) * 0.55); } /* KD6 */
    else if (e.slamT > 0 && spA.atk) { an = 'atk'; const q = 1 - e.slamT / 0.85; at = q < 0.78 ? q / 0.78 * 0.38 : 0.38 + (q - 0.78) / 0.22 * 0.62; } /* MOT1c 내려찍기: 들어 올림→멈춤→내려침 */
    else if (e.atkT > 0) { an = 'atk'; at = 1 - e.atkT / 0.5; }
    else { an = e.frenzy || (EN[e.type] && EN[e.type].run) ? 'run' : /* RD1-run */ (ZVAR[e.var] ? ZVAR[e.var].anim : 'walk'); fps = an === 'run' ? Math.max(6, Math.min(9, e.sp / 60 * 7.5)) : Math.max(4.2, Math.min(7, e.sp / 60 * 5.6)); /* MV2b 좀비 느린 비틀걸음 */ }
    if (an && !spA[an]) an = an === 'run' ? 'walk' : (spA.walk ? 'walk' : null);
    if (fps && an && !(e.frzT > 0 || e.stunT > 0)) { const q = e.__wq || (e.__wq = { x: e.x, y: e.y, ph: Math.random() * 8 }), dd = Math.hypot(e.x - q.x, e.y - q.y), ek = EK(e.artKey || e.type), vr = ZVAR[e.var] && ZVAR[e.var].anim; q.x = e.x; q.y = e.y; if (dd < 40 && !(e.kdL > 0) && !(e.jumpT > 0)) q.ph += Math.min(0.7, dd / Math.max(5, (e.hh || 60) * (MQ[ek] ? (an === 'run' ? 2.3 : 1.9) : an === 'run' ? 1.6 : vr === 'crawl' ? 0.75 : (e.boss || e.nem) ? 1.05 : 1.15) / 8)); wph = q.ph; } /* MOT1b 걸음 칸 = 실제 이동 거리(발 미끄러짐 제거) */
    if (an === 'walk' && fps && (e.boss || e.nem)) { fps *= 0.72; if (!(e.frzT > 0 || e.stunT > 0)) { const st = wph != null ? Math.floor(wph / 4) : Math.floor(walkT * fps / 4); /* MOT1b2 쿵 = 발 디딤 */ if (e.__st != null && st !== e.__st && onScreen(e) && G.t - (G.__thud || 0) > 0.25) { G.__thud = G.t; FX.shake = Math.max(FX.shake || 0, G.low ? 0.04 : 0.08); if (FX.vfx && !G.low) FX.vfx('vfx_dust', e.x, e.y + 6, Math.max(40, e.r * 2.2), 0.45); } e.__st = st; } }   /* MV3c 보스 무게감 걸음 */
    py = -e.pile * 14;
  }
  const tw = e.twA > 0 ? e.twR * (e.twA / 0.18) : 0;
  const TF = window.JZD && window.JZD.TINTF ? (e.vtf ? e.vtf : e.artKey ? enTF(e.artKey) || null : e.tf || enTF(e.type) || (G.C && G.C.tint && !e.nem && !enArt(e.type) ? window.JZD.TINTF[G.C.tint] : null)) : null;
  const TFe = (e.elite && !e.boss && !TF) ? 'brightness(1.35) saturate(0.92) contrast(1.06)' : TF; /* EL1-tf */
  const MQ1 = motEn(e, x, y); /* MOT1d */
  const ok = drawSprite(EK(e.artKey || e.type), x + lun + ui5Px(e, 0) /* UI5-px */ + MQ1[0] + (e.twA > 0 ? Math.sin(G.t * 90) * 3 : 0), y + py + ui5Px(e, 1) + MQ1[1] /* MOT1d2 */ - (e.kdL > 0 ? Math.sin(Math.PI * (1 - e.kdL / 0.2)) * 12 : 0) /* KD7 */, { nb: G.enemies.length > 60 && !e.elite && !e.boss && !e.nem, tf: TFe /* EL1-tfuse */, alpha: e.vGhost ? (e.ghostT > 0 ? 0.3 : 0.8) : 1, anim: an, at, fps, ph: at == null ? wph : null, /* MOT1b3 */ dir: spA || (SPR[EK(e.type)] && SPR[EK(e.type)].dirs > 1) ? e.d8 : null, t: walkT, flip: e.flip, sc: motSc(e), mode, sx: sx * MQ1[2], sy: sy * MQ1[3], /* MOT1d3 */ rot: tw + (e.kdR && e.frenzy && !(e.atkT > 0) && e.st !== 'jolt' ? (e.flip ? -0.11 : 0.11) : 0) + (SPR[EK(e.type)] && SPR[EK(e.type)].frames === 1 && !fly ? Math.sin(e.wob * 1.4) * 0.06 : 0) });
    if (d.corrupt && ok && !e.dead && G.player && G.player.y > e.y - 10) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const ey = y + py - e.hh * (d.eyeY || 0.62), ex = e.hh * (d.eyeX || 0.075), ea = 0.7 + 0.3 * Math.sin(G.t * 6); for (const s of [-1, 1]) { FX.glow(ctx, x + (d.eyeDX || 0) * e.hh + s * ex, ey, e.hh * 0.12, '255,20,10', ea); FX.glow(ctx, x + (d.eyeDX || 0) * e.hh + s * ex, ey, e.hh * 0.05, '255,120,80', 1); } ctx.globalCompositeOperation = 'source-over'; for (const s of [-1, 1]) { ctx.fillStyle = 'rgba(255,40,30,.95)'; circle(x + (d.eyeDX || 0) * e.hh + s * ex, ey, Math.max(3, e.hh * 0.03)); ctx.fill(); ctx.fillStyle = 'rgba(255,230,200,.95)'; circle(x + (d.eyeDX || 0) * e.hh + s * ex, ey, Math.max(1.5, e.hh * 0.012)); ctx.fill(); } ctx.restore(); }   /* CR2 눈 키움 */ /* CR3 눈 가로 보정 */   /* CR1 붉은 눈 */
    if (false && e.abI && !G.low && !e.dead) txt(e.abI, /* HEAD1-ab 머리 위 능력 이모지 끔(몸짓으로) */ x, y - e.hh - 6, 15, '#ffffff', 'center', '#1a1010', 3);   /* 좀비 능력 표시 */
  if (!ok && LD2.ph(EK(e.artKey || e.type), x, y, e.hh || e.r * 2.4)) { /* LD2-phe 받는 중: 그림자+로딩 표시 */ } else if (!ok) {
    const r = e.r; circle(x, y - r, r); ctx.fillStyle = mode === 'white' ? '#fff' : (e.boss ? '#8a2a3a' : '#8ac04a'); ctx.fill(); ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 3; ctx.stroke();
    circle(x - r * 0.35, y - r * 1.15, r * 0.3); circle(x + r * 0.35, y - r * 1.15, r * 0.3); ctx.fillStyle = '#fff'; ctx.fill();
    circle(x - r * 0.35, y - r * 1.15, r * 0.12); circle(x + r * 0.35, y - r * 1.15, r * 0.12); ctx.fillStyle = '#000'; ctx.fill();
  }
  if (e.slowT > 0 && !(e.frzT > 0) && vfxBud('slow', 50)) { ctx.fillStyle = 'rgba(225,245,255,.85)'; ctx.beginPath(); for (let i = 0; i < 3; i++) { const px = x + (i - 1) * e.r * 0.75, py = e.y + 2, hh = 6 + (i % 2) * 5; ctx.moveTo(px - 3, py); ctx.lineTo(px, py - hh); ctx.lineTo(px + 3, py); } ctx.fill(); } /* VFX1-slow 발밑 서리 */
  if (e.slowT > 0 && !(e.frzT > 0)) ringE(x, e.y, 0.4, e.r + 6, 'rgba(120,200,255,.6)', 3);   /* LAG10-ring */
  if (e.frzT > 0) { /* VFX1-frz 얼음 덩어리 */ const w = e.r * 1.15, h = e.hh * 1.02; ctx.fillStyle = 'rgba(185,232,255,.4)'; ctx.strokeStyle = 'rgba(235,250,255,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x - w * 1.08, y - h * 0.55); ctx.lineTo(x - w * 0.6, y - h); ctx.lineTo(x + w * 0.35, y - h * 1.04); ctx.lineTo(x + w * 1.05, y - h * 0.62); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - w * 0.55, y - h * 0.86); ctx.lineTo(x - w * 0.78, y - h * 0.36); ctx.moveTo(x + w * 0.42, y - h * 0.9); ctx.lineTo(x + w * 0.2, y - h * 0.68); ctx.stroke(); }
  if (e.stunT > 0 && !e.dead && !(e.fearT > 0) && vfxBud('stun', 40)) vfxStun(e, x, y);   /* VFX1-stun 머리 위 별 글자 대신 어지러움 선·감전 지직 */
  if (e.burnT > 0 && !e.dead && vfxBud('burn', 36)) vfxBurn(e, x, y);   /* VFX1-burn 화상 불길 */
  if (d.aura) ringE(x, e.y, 0.45, 110, 'rgba(190,120,255,' + (0.3 + 0.2 * Math.sin(G.t * 5)) + ')', 4);   /* LAG10-ring2 */
  if (e.hasteT > 0 && Math.random() < 0.2) FX.p({ kind: 'glow', x: x + rnd(-8, 8), y: y - rnd(0, e.hh), vy: -30, life: 0.3, s: 5, s2: 1, c: '200,140,255' });
  /* 체력 막대: 다친 적, 정예, 우두머리 */
  if (e.arena) txt(EN[e.type].n, x, y - e.hh - 26, 15, '#ff9a8a', 'center', '#200808', 3);
  if (e.boss && e.enr && e.hp > 0) { glowL(x, y - e.hh * 0.45, e.hh * 0.75, '255,40,20', 0.22 + 0.1 * Math.sin(G.t * 8)); }   /* 분노한 우두머리 붉은 기운 */
  if (e.el && D.EL[e.el] && (e.boss || e.nem) && !e.dead) ringE(x, e.y, 0.4, e.r * 1.25 + 4, D.EL[e.el].c, 4);   /* HEAD1-el 머리 위 계열 아이콘(⚔ 등) 대신 발밑 계열 색 고리(붉은 우두머리 고리 안쪽) */ if (e.wkT > 0 && !e.dead) { e.wkT -= 1 / 60; glowL(x, y - e.hh * 0.5, e.hh * (0.7 + 0.5 * (1 - e.wkT / 0.22)), e.wkC, 0.42 * Math.min(1, e.wkT / 0.1)); }   /* HEAD1-wk2 약점 섬광 */   /* 적 계열 아이콘(휴대폰에서 보이게) */
  drawReact(e, x, y);
  if (e.elite) hpBar(x - 32, y - e.hh - 16, 64, 7, e.hp / e.max, '#ff4a3a');
  else if (!e.boss && e.hp < e.max && G.enemies.length < ((G.hzF || 60) < 45 ? 40 : 90)) hpBar(   /* LAG2-hpbar */x - 16, y - e.hh - 8, 32, 4, e.hp / e.max, '#ff5a4a');   /* 떼일 때 작은 몹 체력바 생략 */
}
function drawCorpse(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawCorpse', drawCorpse__k, this, [a0, a1, a2, a3]) : drawCorpse__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawCorpse__k(c) {
  if (c.hasDie) { const at = Math.min(1, c.t / 0.85), fade = Math.min(1, (c.life - c.t) / 0.6); drawSprite(EK(c.type), c.x, c.y, { anim: 'die', at, dir: c.d8, sc: c.sc, alpha: fade, mode: c.t < 0.08 ? 'white' : null, sx: ui5Cs(c, 0), sy: ui5Cs(c, 1) /* UI5-sq2 */ }); return; }
  const q = Math.min(1, c.t / 0.46), fall = 1 - Math.pow(1 - q, 3), bn = c.t > 0.46 && c.t < 0.6 ? Math.sin((c.t - 0.46) / 0.14 * Math.PI) * 0.1 : 0, al = c.t < 0.5 ? 1 : Math.max(0, 1 - (c.t - 0.5) / 0.25); /* MOT1e 쓰러짐: 번쩍→넘어짐→땅에 닿아 튐→사라짐 */
  drawSprite(EK(c.type), c.x - c.dir * fall * 6, c.y, { sc: c.sc, flip: c.flip, dir: c.d8, rot: (fall * 1.35 - bn) * c.dir, alpha: al, mode: c.t < 0.07 ? 'white' : c.t > 0.32 ? 'dark' : null, sy: (1 - fall * 0.12) * ui5Cs(c, 1), sx: (1 + fall * 0.04) * ui5Cs(c, 0) /* UI5-sq3 */ });
}
function drawTurret(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawTurret', drawTurret__k, this, [a0, a1, a2, a3]) : drawTurret__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawTurret__k(t, day) {
  const d = TUR[t.type], x = t.x, y = t.y, rise = t.rise > 0 ? (r0 => 1 + 2.4 * Math.pow(r0 - 1, 3) + 1.4 * Math.pow(r0 - 1, 2))(1 - t.rise / 0.45) : 1; /* MOT1f 지을 때 솟았다 내려앉기 */
  if (day && d.range && (t.pad === G.nearPad || Math.hypot(G.player.x - x, G.player.y - y) < 170)) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.62); ctx.strokeStyle = 'rgba(255,230,160,.35)'; ctx.setLineDash([10, 8]); ctx.lineWidth = 3; circle(0, 0, d.range); ctx.stroke(); ctx.restore(); }
  if (d.kind === 'aura' && !day) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.62); const gr = ctx.createRadialGradient(0, 0, d.range * 0.3, 0, 0, d.range); gr.addColorStop(0, 'rgba(110,190,255,0)'); gr.addColorStop(1, 'rgba(110,190,255,' + (0.18 + 0.06 * Math.sin(t.pulse * 3)) + ')'); ctx.fillStyle = gr; circle(0, 0, d.range); ctx.fill(); ctx.strokeStyle = 'rgba(160,220,255,.45)'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, d.range * (0.5 + 0.17 * i), t.pulse * (1 + i * 0.3), t.pulse * (1 + i * 0.3) + 1.6); ctx.stroke(); } ctx.restore(); }
  shadowE(x, y + 16, 26);
  drawSprite('build_pad', x, y + 22, {});
  /* 만화체(11-25): 화포·화차는 받침 그림 + 옆모습 포신 1장을 캔버스로 돌린다 */
  const sprK = tdSpr(t, d); tdDrawT(t, d, day); /* TD1-dt 단계 그림·사거리 원 */ const barKey = d.head ? tdBar(t, t.type === 'cannon' ? 'tower_cannon_barrel' : 'tower_hwacha_rack') : null;
  let ok;
  if (barKey && !SPR[barKey]) need(barKey);
  if (barKey && SPR[barKey] && SPR[sprK]) { /* TD1-dt2 */ const aim = t.aim == null ? -Math.PI / 2 : t.aim, rc = (t.recoil || 0), back = rc * rc * 10, lvS = 1 + 0.07 * Math.min(4, (t.lv || 1) - 1);
    ok = drawSprite(sprK, x, y + 18, { mode: t.hitT > 0 ? 'white' : null, sc: lvS, sy: rise, sx: 1 + (1 - rise) * 0.3, alpha: t.seal > 0 ? 0.6 : 1 });
    const py = y + 18 - (HOV[sprK] || SPR[sprK].height) * lvS * rise * 0.92; ctx.save(); ctx.translate(x - Math.cos(aim) * back, py - Math.sin(aim) * back * 0.6); ctx.rotate(Math.atan2(Math.sin(aim) * 0.75, Math.cos(aim))); if (Math.cos(aim) < 0) ctx.scale(1, -1);
    drawSprite(barKey, 0, 0, { mode: t.hitT > 0 ? 'white' : null, sc: lvS * rise, alpha: t.seal > 0 ? 0.6 : 1 }); ctx.restore(); }
  const headKey = !ok && d.head && SPR[d.head] ? d.head : null;
  if (ok) {}
  else if (headKey) { const hs = SPR[headKey], aim = t.aim == null ? -Math.PI / 2 : t.aim, rc = (t.recoil || 0); const back = rc * rc * 10;
    ok = drawSprite(headKey, x - Math.cos(aim) * back, y + 18 - Math.sin(aim) * back * 0.6, { dir: dirN(aim, hs.dirs || 16), mode: t.hitT > 0 ? 'white' : null, sy: rise * (1 - rc * 0.06), sx: 1 + (1 - rise) * 0.3 + rc * 0.04, alpha: t.seal > 0 ? 0.6 : 1 }); }
  else { /* MOT2c 망루 둘로 나눠 그리기 */ const twD = () => drawSprite(sprK, x, y + 18, { mode: t.hitT > 0 ? 'white' : null, sc: 1 + 0.07 * Math.min(4, (t.lv || 1) - 1) /* 강화할수록 커짐 */, sy: rise * (t.fire > 0 ? 1 - Math.sin(Math.min(1, t.fire / 0.12) * Math.PI) * 0.05 : 1), sx: 1 + (1 - rise) * 0.3 + (t.fire > 0 ? Math.sin(Math.min(1, t.fire / 0.12) * Math.PI) * 0.03 : 0), /* MOT1f2 쏠 때 반동 */ alpha: t.seal > 0 ? 0.6 : 1 }); ok = sprK !== d.spr ? twD() : motTw(t, d, x, y, rise, twD); } /* MOT2c2 */ /* TD1-dt3 */
  /* 생동감: 깃발, 불꽃, 물빛, 금가루, 등불 */
  if (!t.rise || t.rise <= 0) {
    if (t.type === 'fire' && Math.random() < 0.5) FX.ember(x + rnd(-10, 10), y - d.top * 0.92, Math.random() < 0.5 ? '255,150,40' : '255,220,110', 1, 70);
    if (t.type === 'fire') { glowL(x, y - d.top * 0.9, 30 + Math.sin(G.t * 13 + x) * 4, '255,140,40', 0.55); }
    if (t.type === 'well' && Math.random() < 0.08) FX.p({ kind: 'glow', x: x + rnd(-16, 16), y: y - d.top * 0.25 + rnd(-4, 4), life: 0.5, s: 5, s2: 1, c: '170,230,255' });
    if (t.type === 'mine' && Math.random() < 0.12) FX.p({ kind: 'glow', x: x + rnd(-20, 20), y: y - rnd(6, 30), vy: -20, life: 0.7, s: 4, s2: 1, c: '255,225,100' });
    if (t.type === 'talisman') { glowL(x, y - d.top * 0.55, 26, '120,190,255', 0.35 + 0.25 * Math.abs(Math.sin(G.t * 2.3 + x))); }
    if (t.type === 'barracks' && t.solP > 0) { /* SOL5h: 생산 막대 */ const by = y + 18 - (HOV.barracks || 170) * (1 + 0.07 * Math.min(4, (t.lv || 1) - 1)) - 22; ctx.fillStyle = 'rgba(10,14,18,.8)'; rrPath(x - 48, by - 4, 96, 18, 8); ctx.fill(); ctx.fillStyle = '#bfe8ff'; rrPath(x - 44, by, Math.max(8, 88 * t.solP), 10, 5); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; rrPath(x - 48, by - 4, 96, 18, 8); ctx.stroke(); }
    if (t.type === 'arrow' || t.type === 'barracks') { const fx0 = x + (t.type === 'arrow' ? 26 : 34), fy = y + 18 - d.top * 0.98; ctx.strokeStyle = '#4a3020'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx0, fy + 16); ctx.lineTo(fx0, fy - 12); ctx.stroke(); ctx.fillStyle = '#c8322a'; ctx.beginPath(); ctx.moveTo(fx0, fy - 12); for (let k = 0; k <= 6; k++) ctx.lineTo(fx0 + k * 3.4, fy - 12 + Math.sin(G.t * 7 - k * 0.8 + x) * 2.2 + k * 0.3); for (let k = 6; k >= 0; k--) ctx.lineTo(fx0 + k * 3.4, fy - 2 + Math.sin(G.t * 7 - k * 0.8 + x) * 2.2 - k * 0.6); ctx.closePath(); ctx.fill(); }
  }
  /* 탑 위 병사: 망루 */
  if (d.crew && t.rise <= 0) drawCrew(t, d);
  /* 단계 장식: 3단계 금빛 띠, 5단계 빛 */
  if (t.lv >= 5) { glowL(x, y - d.top * 0.4, d.top * 0.9, '255,220,120', 0.18 + 0.08 * Math.sin(G.t * 3)); }
  if (t.hp < t.max * 0.4 && !day) { if (Math.random() < 0.15) FX.smoke(x + rnd(-14, 14), y - d.top * 0.6, 1, '70,60,55', 12, 50); }
  if (!ok) { rrPath(x - 14, y - 40, 28, 56, 6); ctx.fillStyle = '#7a5a34'; ctx.fill(); }
  if (t.fire > 0 && (d.kind === 'shot' || d.kind === 'beam' || d.kind === 'chain')) { ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, x, y - d.top * 0.78, 26, d.kind === 'chain' ? '200,140,255' : '255,160,80', t.fire / 0.12, 1); ctx.globalCompositeOperation = 'source-over'; }
  for (let i = 0; i < t.lv; i++) { const sx = x - (t.lv - 1) * 8 + i * 16; ctx.font = '900 18px ' + FONT; /* UI1-bf18 */ ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#3a2408'; ctx.strokeText('★', sx, y + 40); ctx.fillStyle = '#ffd34a'; ctx.fillText('★', sx, y + 40); }
  { const TH = ((SPR[d.spr] && SPR[d.spr].height) || d.top) * (1 + 0.07 * Math.min(4, (t.lv || 1) - 1)); if (!day && t.hp < t.max) hpBar(x - 22, y + 14 - TH - 8, 44, 6, t.hp / t.max, '#7ee060'); }
  { const PP = pairOfTur(t.type); if (PP) { const bx = x + 24, by = y - d.top - 18 + Math.sin(G.t * 3 + x) * 2; glowL(bx, by, 26, '255,215,110', 0.5); circle(bx, by, 15); ctx.fillStyle = '#2a1a08'; ctx.fill(); if (!drawPort(PP.hero, bx, by, 13, '#ffd34a')) { ctx.fillStyle = '#ffd34a'; circle(bx, by, 11); ctx.fill(); } txt('짝', bx + 14, by + 12, 13, '#ffd34a', 'center', '#2a1408', 3); } }
  if (day && t.hp < t.max - 0.5 && !rpFirst()) { const TH = ((SPR[d.spr] && SPR[d.spr].height) || d.top) * (1 + 0.07 * Math.min(4, (t.lv || 1) - 1)); hpBar(x - 22, y + 14 - TH - 8, 44, 6, t.hp / t.max, t.hp < t.max * 0.4 ? '#ff6a4a' : '#ffc040'); drawHammer(x + 30, y + 14 - TH - 18, 0.85); }   /* RPR1-tham */
  if (t.seal > 0) { ctx.fillStyle = '#ffe680'; ctx.fillRect(x - 8, y - 46, 16, 26); ctx.strokeStyle = '#a3202a'; ctx.lineWidth = 2; ctx.strokeRect(x - 8, y - 46, 16, 26); }
}
function drawGuard(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawGuard', drawGuard__k, this, [a0, a1, a2, a3]) : drawGuard__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawGuard__k(id) {
  const Gd = GUARD[id], g = G.guards.find(o => o.id === id), x = Gd.x, y = Gd.y;
  if (g && id === 'turtle' && !(g.seal > 0)) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.62); const gr = ctx.createRadialGradient(0, 0, Gd.range * 0.4, 0, 0, Gd.range); gr.addColorStop(0, 'rgba(' + Gd.c + ',0)'); gr.addColorStop(1, 'rgba(' + Gd.c + ',' + (0.14 + 0.05 * Math.sin(g.pulse * 2)) + ')'); ctx.fillStyle = gr; circle(0, 0, Gd.range); ctx.fill(); ctx.restore(); }
  shadowE(x, y + 16, 40);
  ctx.fillStyle = '#6f6a5d'; ctx.beginPath(); ctx.ellipse(x, y + 12, 38, 15, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = g ? '#b4ad9a' : '#8a8475'; ctx.beginPath(); ctx.ellipse(x, y + 6, 38, 15, 0, 0, TAU); ctx.fill();
  if (g) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y + 6); ctx.scale(1, 0.4); ctx.strokeStyle = 'rgba(' + Gd.c + ',' + (0.5 + 0.3 * Math.sin(g.pulse * 3)) + ')'; ctx.lineWidth = 4; circle(0, 0, 44); ctx.stroke(); ctx.restore(); }
  const ok = drawSprite('guard_' + id, x, y + 10, { alpha: g ? 1 : 0.85, mode: g ? null : 'stone' });
  if (g && g.flash > 0) drawSprite('guard_' + id, x, y + 10, { mode: 'white', alpha: Math.min(0.7, g.flash) });
  if (!g) { /* 잠든 석상: 회색 */ }
  else { if (g.flash > 0) g.flash -= 1 / 60; const SP = SPIRIT[id]; glowL(x, y - 30, 46 + Math.sin(g.pulse * 2) * 6, SP.col, 0.25 + 0.1 * Math.sin(g.pulse * 3)); }
  if (!ok && g) { circle(x, y - 22, 14); ctx.fillStyle = 'rgb(' + Gd.c + ')'; ctx.fill(); }
  if (g && g.seal > 0) { ctx.fillStyle = '#ffe680'; ctx.fillRect(x - 8, y - 50, 16, 26); }
  ctx.font = '800 17px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeText(Gd.n, x, y + 38); ctx.fillStyle = g ? '#ffe3a0' : 'rgba(241,233,214,.6)'; ctx.fillText(Gd.n, x, y + 38);
}
function drawPlayer(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawPlayer', drawPlayer__k, this, [a0, a1, a2, a3]) : drawPlayer__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawPlayer__k(p) {
  /* 발밑 고리와 장전 고리(후더덕의 흰 원형 게이지처럼) */
  ctx.save(); ctx.translate(p.x, p.y + 4); ctx.scale(1, 0.42);
  ctx.strokeStyle = 'rgba(120,255,220,.85)'; ctx.lineWidth = 5; circle(0, 0, 34); ctx.stroke();
  if (isNight()) { const k = 1 - Math.max(0, p.cd) / p.rate; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 44, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); }
  ctx.restore();
  shadowE(p.x, p.y + 4, 22, 0.38);
  const rec = p.recoil * 6 * (p.flip ? 1 : -1);   /* 손맛: 반동 2배 */
  const pdir = p.aimT > 0 ? p.face : (p.mdir != null ? p.mdir : Math.PI / 2);
  if (p.atkA > 0) p.atkA -= 1 / 60;
  const pm = mo(p, p.x, p.y, pdir, HOV[G.pkey || 'player']);
  if (p.atkA > 0) p.at4 = G.t; const rdy4 = M4.on && !p.moving && !(p.hitT > 0) && !(p.atkA > 0) && p.at4 != null && G.t - p.at4 < 0.9; /* MOT4-prdy */ const pan = p.hitT > 0 ? 'hit' : p.atkA > 0 || rdy4 ? 'atk' : p.moving ? 'walk' : 'idle', pat = pan === 'atk' ? rdy4 ? 0.3 : Math.min(1, 0.3 + 0.7 * (1 - p.atkA / 0.32)) : pan === 'hit' ? 1 - Math.max(0, p.hitT) / 0.12 : null;   /* 발사 순간 = 동작 30% 지점(쏘는 즉시 화살이 나가므로 예비 동작은 줄임) */
  /* 탈것: 처용 아래에 탈것을 그리고 처용을 안장 높이로 올린다. 학은 날갯짓 */
  const MK = G.cfg && G.cfg.mount && SPR['mount_' + G.cfg.mount] ? 'mount_' + G.cfg.mount : (G.cfg && G.cfg.mount ? (need('mount_' + G.cfg.mount), null) : null);
  let rideY = 0;
  if (MK) { const crane = G.cfg.mount === 'crane', flap = crane ? Math.sin(G.t * (p.moving ? 14 : 5)) : 0, hop = p.moving ? Math.abs(Math.sin(G.t * 12)) * 4 : 0;
    drawSprite(MK, p.x, p.y + 10 - hop, { anim: p.moving ? 'walk' : 'idle', dir: dir8(pdir), t: G.t, flip: p.flip, h: crane ? 96 : 78, sx: 1 + flap * 0.08, sy: 1 - flap * 0.04 });
    rideY = (crane ? 50 : 38) + hop; }
  const psq = pan === 'atk' ? moSquash(pat) : pan === 'idle' ? [1 - Math.sin(G.t * 1.6) * 0.003, 1 + Math.sin(G.t * 1.6) * 0.007] /* HGD6 */ : [1, 1 + Math.abs(Math.sin(pm.ph * Math.PI / 2)) * 0.012];
  if (p.castT > 0) { p.castT -= 1 / 60; const u = Math.sin(Math.max(0, 1 - p.castT / 0.55) * Math.PI); psq[0] *= 1 - 0.05 * u; psq[1] *= 1 + 0.12 * u; glowL(p.x, p.y - 50, 90, '255,200,120', 0.45 * u); } /* MOT1j2 */
  let RZ = null; if (p.rezT > 0) { p.rezT -= 1 / 60; RZ = motRez(p); psq[0] *= RZ[2]; psq[1] *= RZ[3]; } /* MOT2b2 */
  const ok = m3Draw(p, M3.on && !MK && !RZ ? m3P(p, pm, pan, pat) : null /* MOT3-p */, G.pkey || 'player', p.x + rec, p.y + 4 - rideY, { anim: RZ ? 'idle' : pan, alpha: RZ ? RZ[4] : 1, /* MOT2b3 */ at: pat, ph: pan === 'walk' ? pm.ph : null, dir: p.aimT > 0 ? dir8(pdir) : dirH(pm, pm.ang), still: pan === 'idle', /* IDL1c */ t: G.t, flip: p.flip, mode: RZ && RZ[5] ? 'white' : p.hitT > 0 ? 'white' : null, sx: psq[0], sy: psq[1], rot: RZ ? RZ[0] /* MOT2b4 */ : p.hitT > 0 ? -Math.sin((1 - Math.max(0, p.hitT) / 0.12) * Math.PI) * 0.07 * (Math.cos(pdir) < 0 ? -1 : 1) : 0 });
  if (!ok && LD2.ph(G.pkey || 'player', p.x, p.y, 118)) { /* LD2-php */ } else if (!ok) { circle(p.x, p.y - 30, 22); ctx.fillStyle = '#f0e8d8'; ctx.fill(); ctx.fillStyle = '#17171a'; ctx.fillRect(p.x - 26, p.y - 56, 52, 5); ctx.fillRect(p.x - 12, p.y - 70, 24, 15); }
  if (p.muzzle > 0) { ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, p.x + Math.cos(p.face) * 30, p.y - 46 + Math.sin(p.face) * 30, 22, '255,220,140', 1, 1); ctx.globalCompositeOperation = 'source-over'; }
  const PH = (HOV[G.pkey || 'player'] || HOV.player || 118) * 0.93; /* 체력바를 머리 위로(사용자 11-27: 얼굴에 붙던 문제) */
  hpBar(p.x - 26, p.y - PH - 12, 52, 7, p.hp / p.max, '#5ee05a');
  { const lk = '처용|p'; let im = NAMEC.get(lk); if (!im) { im = document.createElement('canvas'); const g = im.getContext('2d'), fn = '900 32px ' + FONT; g.font = fn; const tw = Math.ceil(g.measureText('처용').width) + 16; im.width = tw; im.height = 44; g.font = fn; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#0c1416'; g.strokeText('처용', tw / 2, 22); g.fillStyle = '#fff'; g.fillText('처용', tw / 2, 22); NAMEC.set(lk, im); } ctx.drawImage(im, p.x - im.width / 4, p.y - PH - 30 - 5.5 - 11, im.width / 2, 22); }   /* LAG10-pname 매 장면 글자 그리기 대신 미리 그린 이름표 */
}
function drawComp(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawComp', drawComp__k, this, [a0, a1, a2, a3]) : drawComp__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawComp__k(c) {
  if (!c.active) return;
  const C = COMP[c.id], bob = Math.sin(G.t * 5 + (c.id.length)) * 3;
  const dropY = c.drop > 0 ? -700 * c.drop * c.drop : 0;
  if (c.drop > 0) { ctx.save(); ctx.translate(c.x, c.y); ctx.scale(1, 0.4); ctx.strokeStyle = 'rgba(160,230,255,.8)'; ctx.lineWidth = 4; circle(0, 0, 30 + 40 * c.drop); ctx.stroke(); ctx.restore(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(160,220,255,.25)'; ctx.fillRect(c.x - 14, c.y + dropY - 400, 28, 400); ctx.globalCompositeOperation = 'source-over'; }
  shadowE(c.x, c.y + 2, 18 * (c.drop > 0 ? 1 - c.drop * 0.6 : 1));
  if (c.soar > 0) c.soar -= 1 / 60;
  const fly = (c.id === 'samjoko' ? -26 + bob : c.id === 'imugi' ? -70 + bob * 2 - (c.soar > 0 ? Math.sin(Math.min(1, (2.6 - c.soar) / 2.6) * Math.PI) * 220 : 0) : 0) + dropY;
  if (c.id === 'honggildong') for (const o of hgClones(c)) { const sv = { fdir: c.fdir, moving: c.moving, fire: c.fire, atkK: c.atkK }; c.fdir = o.fdir; c.moving = !!o.mv; c.fire = o.fireT > 0 ? o.fireT : 0; c.atkK = 'atk'; hgdDraw(c, C, o); /* HGD8c */ Object.assign(c, sv); }
  hhpDraw(c, C, fly); /* HHP1 쓰러짐·체력바 */
  /* 이름표 */
  { const lk = C.n + '|' + C.col; let im = NAMEC.get(lk); if (!im) { im = document.createElement('canvas'); const g = im.getContext('2d'), fn = '900 28px ' + FONT; g.font = fn; const tw = Math.ceil(g.measureText(C.n).width) + 16; im.width = tw; im.height = 40; g.font = fn; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#0c1416'; g.strokeText(C.n, tw / 2, 20); g.fillStyle = 'rgb(' + C.col + ')'; g.fillText(C.n, tw / 2, 20); NAMEC.set(lk, im); } ctx.drawImage(im, c.x - im.width / 4, c.y + fly - (HOV[C.spr] || 70) - 12 - 15, im.width / 2, im.height / 2); }   /* LAG7-name */
}
const NAMEC = new Map();   /* LAG7-namec */
try { if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => NAMEC.clear()); } catch (e) {}   /* LAG10-font 중·일 웹글꼴이 늦게 도착하면 이름표 그림을 그 글꼴로 다시 만듦 */
function drawCompBody(c, C, x, y, alpha) {
  if (c.id === 'haetae' && c.fire > 0 && c.atkK === 'atk') { const hk = Math.sin(Math.min(1, Math.max(0, 1 - c.fire / 0.45)) * Math.PI), ha = c.fdir || 0; x += Math.cos(ha) * 22 * hk; y += Math.sin(ha) * 12 * hk - 10 * hk; } /* 개처럼 짧게 뛰어들기 */
  const cm = alpha < 1 ? null : mo(c, x, y, c.fdir != null ? c.fdir : Math.PI / 2, HOV[C.spr]);
  if (c.fire > 0) c.f4T = G.t; const rdyC = M4.on && !(c.fire > 0) && !(cm ? cm.wk : c.moving) && c.f4T != null && G.t - c.f4T < 1.2; /* MOT4-crdy */ const can = c.fire > 0 || rdyC ? (c.atkK || 'atk') : (cm ? cm.wk : c.moving) ? 'walk' : 'idle';   /* DF1-comp 낮에 맴돌 때 idle↔walk 깜빡임 방지: 실제 속도로 판정 */   /* 홍길동 분신은 각자 방향 그대로 */
  const cat = can !== 'walk' && can !== 'idle' ? rdyC ? 0.29 : Math.min(1, 0.3 + 0.7 * (1 - Math.max(0, c.fire) / (c.id === 'haetae' ? 0.45 : 0.35))) : null; /* MOT4-cat */
  const csq = cat != null ? moSquash(cat) : can === 'idle' ? [1 - Math.sin(G.t * 1.6 + c.id.length) * 0.003, 1 + Math.sin(G.t * 1.6 + c.id.length) * 0.007] /* HGD7 */ : [1, 1];
  const ok = m3Draw(c, M3.on && cm && alpha >= 1 && !(c.dragonT > 0) ? m3C(c, cm, C, can, cat) : null /* MOT3-c */, C.spr, x, y, { anim: can, at: cat, ph: can === 'walk' && cm ? cm.ph : null, dir: !cm || (c.fire > 0 && c.fdir != null) ? dir8(c.fdir != null ? c.fdir : Math.PI / 2) : dirH(cm, cm.ang), still: can === 'idle', /* IDL1d */ t: G.t + c.id.length, flip: c.flip, sx: csq[0], sy: csq[1], alpha, mode: HGM /* HGD8e */, sc: c.dragonT > 0 ? 1.9 : 1, rot: alpha >= 1 && c.hhR ? c.hhR : 0, mode: alpha >= 1 && c.hhM ? c.hhM : (alpha >= 1 && c.hhF > 0 ? 'white' : undefined) /* HHP1 */, tf: C.tf, h: C.hh ? (HOV.player || 118) * C.hh / 118 : undefined }); if (c.id === 'haenyeo' && ok && alpha > 0.5) { const hh = HOV.player || 118, bx = x + (c.flip ? -20 : 20), by = y - hh * 0.32; ctx.save(); ctx.fillStyle = '#f08a2a'; ctx.strokeStyle = '#5a2a08'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, 11, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,230,180,0.7)'; ctx.beginPath(); ctx.arc(bx - 3, by - 4, 4, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(60,40,20,0.8)'; ctx.lineWidth = 1; for (let q = -1; q <= 1; q++) { ctx.beginPath(); ctx.moveTo(bx - 9, by + 4 + q * 4); ctx.lineTo(bx + 9, by + 8 + q * 4); ctx.stroke(); } ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - (c.flip ? -14 : 14), y - hh * 0.5); ctx.lineTo(x - (c.flip ? -22 : 22), y - hh * 0.22); ctx.stroke(); ctx.restore(); }   /* 해녀 테왁·빗창 */
      if (c.id === 'heojun' && ok && alpha > 0.5) { const hh = HOV.heojun || 118, bx = x + (c.flip ? 16 : -16), by = y - hh * 0.55; ctx.save(); ctx.fillStyle = '#7a4a22'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 2; ctx.fillRect(bx - 11, by - 14, 22, 26); ctx.strokeRect(bx - 11, by - 14, 22, 26); ctx.fillStyle = '#d9b25a'; ctx.fillRect(bx - 11, by - 3, 22, 4); ctx.fillStyle = '#3f8a4a'; ctx.beginPath(); ctx.ellipse(bx + 4, by - 16, 7, 4, -0.5, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(bx - 6 + k * 4, by - 14); ctx.lineTo(bx - 7 + k * 4, by - 24); ctx.stroke(); } ctx.restore(); } /* 허준 침통·약상자 */ if (c.dragonT > 0 && alpha > 0.9) { glowL(x, y - 120, 120, '120,240,210', 0.35 + 0.15 * Math.sin(G.t * 6)); }
  if (!ok && !PORT[c.id]) LD2.ph(C.spr, x, y, HOV[C.spr] || 110); /* LD2-phc */
  if (!ok && PORT[c.id]) {
    ctx.globalAlpha = alpha; const bob2 = c.moving ? Math.abs(Math.sin(c.t * 10)) * 4 : 0;
    rrPath(x - 16, y - 34 - bob2, 32, 34, 12); const bg = ctx.createLinearGradient(0, y - 34, 0, y); bg.addColorStop(0, 'rgb(' + C.col + ')'); bg.addColorStop(1, '#2a1a2a'); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = '#1a1010'; ctx.lineWidth = 3; ctx.stroke();
    drawPort(c.id, x, y - 58 - bob2, 28, 'rgb(' + C.col + ')');
    ctx.globalAlpha = 1; return;
  }
  if (!ok) {
    ctx.globalAlpha = alpha;
    /*SM1-sil 그림이 늦게 뜰 때 이름 첫 글자 대신 흐린 실루엣(사용자 12-01) */ ctx.globalAlpha = alpha * 0.5; rrPath(x - 17, y - 30, 34, 30, 12); ctx.fillStyle = 'rgba(' + C.col + ',.5)'; ctx.fill(); ctx.strokeStyle = 'rgba(20,14,18,.7)'; ctx.lineWidth = 2; ctx.stroke(); circle(x, y - 45, 15); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 1;
  }
}
function drawShrine(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawShrine', drawShrine__k, this, [a0, a1, a2, a3]) : drawShrine__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawShrine__k(s) {
  const k0 = s.hp / s.max, x = s.x + (s.hitT > 0 ? rnd(-3, 3) : 0) + (isNight() && k0 < 0.25 ? Math.sin(G.t * 40) * 1.5 : 0), y = s.y;
  if (Math.random() < 0.15) FX.p({ kind: 'smoke', x: x + rnd(-32, 32), y: y - 60, vx: rnd(-6, 6), vy: -rnd(14, 26), life: 2.2, s: 5, s2: 18, c: '235,230,220', rot: 0, vr: 0.4 });
  shadowE(x, y + 50, 82, 0.3);
  if (!(drawSprite('base', x, y + 62, { mode: s.hitT > 0 ? 'white' : null, sc: 0.8 }) || drawSprite('shrine', x, y + 70, { mode: s.hitT > 0 ? 'white' : null, sc: 0.8 }))) { rrPath(x - 40, y - 30, 80, 60, 10); ctx.fillStyle = '#a8432f'; ctx.fill(); }
  if (k0 < 0.5) { ctx.strokeStyle = 'rgba(30,18,10,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 30, y - 40); ctx.lineTo(x - 16, y - 22); ctx.lineTo(x - 26, y - 4); ctx.moveTo(x + 22, y - 50); ctx.lineTo(x + 10, y - 30); if (k0 < 0.25) { ctx.moveTo(x + 4, y - 60); ctx.lineTo(x - 6, y - 34); ctx.lineTo(x + 8, y - 12); ctx.moveTo(x + 36, y - 20); ctx.lineTo(x + 24, y); } ctx.stroke(); if (k0 < 0.25 && Math.random() < 0.2) FX.smoke(x + rnd(-40, 40), y - 50, 1, '80,70,60', 14, 40); }
  if (G.shShield > 0) { ctx.save(); ctx.translate(x, y - 30); ctx.scale(1, 0.7); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,215,110,' + (0.5 + 0.2 * Math.sin(G.t * 5)) + ')'; ctx.lineWidth = 5; circle(0, 0, 120); ctx.stroke(); ctx.fillStyle = 'rgba(255,215,110,.1)'; ctx.fill(); ctx.restore(); }
}
function drawZone(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawZone', drawZone__k, this, [a0, a1, a2, a3]) : drawZone__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawZone__k(z) {
  const k = Math.min(1, z.t / 0.5, (z.life - z.t) * 4);
  ctx.save(); ctx.translate(z.x, z.y); ctx.scale(1, 0.62);
  if (z.holy) {
    const hg = ctx.createRadialGradient(0, 0, 0, 0, 0, z.r); hg.addColorStop(0, 'rgba(255,240,170,' + 0.1 * k + ')'); hg.addColorStop(0.85, 'rgba(255,210,100,' + 0.28 * k + ')'); hg.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = hg; circle(0, 0, z.r); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,140,' + 0.9 * k + ')'; ctx.lineWidth = 6; circle(0, 0, z.r); ctx.stroke();
    ctx.rotate(G.t * 0.6); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,240,180,' + 0.6 * k + ')';
    for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); ctx.beginPath(); ctx.arc(z.r * 0.7, 0, 18, 0, TAU); ctx.stroke(); }
    ctx.restore(); return;
  }
  const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, z.r);
  gr.addColorStop(0, 'rgba(255,170,60,' + 0.45 * k + ')'); gr.addColorStop(0.7, 'rgba(230,60,20,' + 0.4 * k + ')'); gr.addColorStop(1, 'rgba(200,30,10,0)');
  ctx.fillStyle = gr; circle(0, 0, z.r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,90,40,' + 0.7 * k + ')'; ctx.lineWidth = 4; circle(0, 0, z.r * (0.95 + 0.04 * Math.sin(G.t * 10))); ctx.stroke();
  ctx.restore();
  if (k > 0.2 && vfxBud('zone', 8)) { /* VFX1-zone 불바다 불길 */ const n = Math.min(12, 5 + ((z.r / 18) | 0)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,120,40,' + 0.7 * k + ')'; ctx.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + i, rr = z.r * (0.3 + 0.6 * ((i * 7) % 10) / 10), px = z.x + Math.cos(a) * rr, py = z.y + Math.sin(a) * rr * 0.62, h = 16 + 12 * Math.sin(G.t * 12 + i * 1.7); ctx.moveTo(px - 7, py); ctx.quadraticCurveTo(px - 5, py - h * 0.6, px + 2 * Math.sin(G.t * 9 + i), py - h); ctx.quadraticCurveTo(px + 5, py - h * 0.6, px + 7, py); } ctx.fill(); ctx.restore(); if (Math.random() < 0.2) FX.ember(z.x + rnd(-0.7, 0.7) * z.r, z.y + rnd(-0.4, 0.4) * z.r, '255,150,50', 1, 90); }
}
function drawVortex(v) {
  const k = Math.min(1, v.t / 0.4, (v.life - v.t) * 4);
  ctx.save(); ctx.translate(v.x, v.y); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.scale(1, 0.5 - i * 0.04); ctx.translate(0, -i * 30); ctx.rotate(G.t * (7 + i)); ctx.strokeStyle = 'rgba(255,' + (120 + i * 30) + ',40,' + (0.8 - i * 0.12) * k + ')'; ctx.lineWidth = 9 - i * 1.5; ctx.beginPath(); ctx.arc(0, 0, v.r * (1 - i * 0.18), 0, 4); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, v.r * (0.6 - i * 0.1), 3, 6); ctx.stroke(); ctx.restore(); }
  FX.glow(ctx, 0, -20, v.r * 0.8, '255,120,30', 0.6 * k);
  ctx.restore();
}
function drawTele(t) {
  const k = 1 - t.t / t.life;
  ctx.save(); ctx.translate(t.x, t.y); ctx.scale(1, 0.62);
  ctx.fillStyle = 'rgba(' + t.c + ',' + (0.12 + 0.1 * k) + ')'; circle(0, 0, t.r); ctx.fill();
  ctx.fillStyle = 'rgba(' + t.c + ',.35)'; circle(0, 0, t.r * k); ctx.fill();
  ctx.strokeStyle = 'rgba(' + t.c + ',.9)'; ctx.lineWidth = 4; circle(0, 0, t.r); ctx.stroke();
  ctx.restore();
}
/* FANP1-img */ const PROJ_IMG = (() => { const o = {}; for (const k of ['fan', 'tal', 'kal', 'qi', 'arrow', 'yukdo', 'icefan', 'meteor', 'ghost', 'icicle', 'butterfly', 'cannon', 'star', 'gwisin'] /* VFX1-img */) { /* FANP3-img */ /* ARW1-img */ /* FANP2-img */ const im = new Image(); im.src = 'img/fx/proj_' + k + (window.KZPJ3 && KZPJ3[k] ? '_u3' : '') + '.webp?v=1'; /* UI3-pj */ o[k] = im; } return o; })();
/* VFX1-fn */ function pImg(k, w, ang) { const I = projImg(k); if (!I) return false; const h = w * I.naturalHeight / I.naturalWidth; if (ang) ctx.rotate(ang); ctx.drawImage(I, -w / 2, -h / 2, w, h); return true; }
function vfxBud(k, n) { const B = G.vb || (G.vb = {}); B[k] = (B[k] || 0) + 1; return B[k] <= (G.low ? Math.ceil(n / 3) : n); }
function vfxStun(e, x, y) { if (e.reEl === 'thunder' && e.reT > -0.4) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(205,232,255,.95)'; ctx.lineWidth = 2; ctx.beginPath(); for (let j = 0; j < 2; j++) { let px = x + rnd(-e.r, e.r), py = y - rnd(e.hh * 0.2, e.hh * 0.9); ctx.moveTo(px, py); for (let k = 0; k < 3; k++) { px += rnd(-9, 9); py += rnd(-9, 9); ctx.lineTo(px, py); } } ctx.stroke(); ctx.restore(); return; }
  const r = Math.max(10, e.r * 0.9), t = G.t * 7 + (e.wob || 0); ctx.save(); ctx.translate(x, y - e.hh * 0.95); ctx.scale(1, 0.36); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r, t, t + 2.2); ctx.moveTo(Math.cos(t + 3.3) * r * 0.72, Math.sin(t + 3.3) * r * 0.72); ctx.arc(0, 0, r * 0.72, t + 3.3, t + 5.2); ctx.strokeStyle = 'rgba(40,24,8,.8)'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = 'rgba(255,232,120,1)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
function vfxBurn(e, x, y) { const t = G.t * 14 + (e.wob || 0) * 7; ctx.save(); for (const [cl, sc] of [['rgba(235,80,20,.85)', 1], ['rgba(255,200,70,.9)', 0.55]]) { ctx.fillStyle = cl; ctx.beginPath(); for (let i = 0; i < 3; i++) { const px = x + (i - 1) * e.r * 0.55, py = y - e.hh * (0.2 + 0.22 * (i % 2)), h = e.hh * (0.34 + 0.09 * Math.sin(t + i * 2)) * sc, w = 6 * sc; ctx.moveTo(px - w, py); ctx.quadraticCurveTo(px - w * 0.8, py - h * 0.6, px + Math.sin(t + i) * 3, py - h); ctx.quadraticCurveTo(px + w * 0.8, py - h * 0.6, px + w, py); } ctx.fill(); } ctx.restore(); }
function projImg(k) { const im = PROJ_IMG[k]; return im && im.complete && im.naturalWidth ? im : null; }
function drawFan(x, y, a) {
  { const FI = projImg('fan'); if (FI) { ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, 0, 0, 30, '255,80,120', 0.45); ctx.globalCompositeOperation = 'source-over'; ctx.rotate(a + Math.PI / 2); const w = 58, h = w * FI.naturalHeight / FI.naturalWidth; ctx.drawImage(FI, -w / 2, -h * 0.92, w, h); ctx.restore(); return; } }
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, 0, 0, 34, '255,90,140', 0.6); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ff6a8a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 24, -1.1, 1.1); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff0c0'; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 0.5) * 24, Math.sin(i * 0.5) * 24); ctx.stroke(); }
  ctx.strokeStyle = '#7a1a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 24, -1.1, 1.1); ctx.stroke();
  ctx.restore();
}

const CREW = [null, ['s_archer', 1], ['s_archer', 2], ['s_crossbow', 2], ['s_crossbow', 3], ['s_gun', 3]];
function crewOf(t) { return CREW[Math.min(5, t.lv)] || CREW[1]; }
function drawCrew(t, d) {
  const [spr, n] = crewOf(t), y0 = t.y + 18 - tdDeck(t, d); /* TD1-dk2 */
  for (let i = 0; i < n; i++) { const ox = (i - (n - 1) / 2) * 16, aim = t.aim == null ? -Math.PI / 2 : t.aim, fa = (t.crewA && t.crewA[i]) || 0;
    if (!drawSprite(spr, t.x + ox, y0, { h: 30, dir: dir8(aim), anim: fa > 0 ? 'atk' : 'idle', at: fa > 0 ? 1 - fa / 0.3 : null, still: !(fa > 0), /* MOT1i */ t: G.t + i })) { circle(t.x + ox, y0 - 14, 7); ctx.fillStyle = spr === 's_gun' ? '#2a3050' : spr === 's_crossbow' ? '#2a5030' : '#3a6a3a'; ctx.fill(); ctx.fillStyle = '#17171a'; ctx.fillRect(t.x + ox - 8, y0 - 24, 16, 3); } }
}
function drawWall(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawWall', drawWall__k, this, [a0, a1, a2, a3]) : drawWall__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawWall__k(w, day) {
  if (!w.built) { if (day) { ctx.save(); ctx.setLineDash([12, 10]); ctx.strokeStyle = 'rgba(255,240,200,.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w.x - (w.gate ? 64 : 42), WALL_Y - 6); ctx.lineTo(w.x + (w.gate ? 64 : 42), WALL_Y - 6); ctx.stroke(); ctx.restore(); } return; }
  if (w.hp <= 0 && w.brk > 0) { w.brk -= 1 / 60; const q = 1 - Math.max(0, w.brk) / 0.6; drawSprite(w.gate ? 'gate' : 'wall', w.x + Math.sin(G.t * 60) * 2.5 * (1 - q), WALL_Y + (w.gate ? 18 : 14) + q * q * 10, { sy: Math.max(0.05, 1 - q * q * 0.85), sx: 1 + q * 0.12, alpha: 1 - q * q * 0.7, mode: q < 0.1 ? 'white' : null }); } /* MOT1g2 성벽 주저앉기 */
  if (w.hp <= 0) { for (let i = 0; i < 5; i++) { const xx = w.x + (i - 2) * 16, yy = WALL_Y + ((i * 7) % 5) - 4; shadowE(xx, yy + 6, 10, 0.25); rrPath(xx - 9, yy - 8, 18, 12, 4); ctx.fillStyle = i % 2 ? '#7e7462' : '#6a6050'; ctx.fill(); } if (day && !rpFirst()) drawHammer(w.x, WALL_Y - 44, 0.8); return; }   /* RPR1-wham */
  const k = w.hp / w.max;
  const P0 = G.player, behind = P0 && Math.abs(P0.x - w.x) < (w.gate ? 95 : 55) && P0.y < WALL_Y + 12 && P0.y > WALL_Y - (w.gate ? 190 : 110);   /* 처용이 성문·성벽 뒤에 서면 반투명 */
  const ok = drawSprite(w.gate ? 'gate' : 'wall', w.x, WALL_Y + (w.gate ? 18 : 14), { mode: w.hitT > 0 ? 'white' : null, alpha: behind ? 0.45 : 1 });
  if (w.gate) { /* 아군이 가까이 오면 문이 열린다 */ let near = false; const chk = o => o && Math.abs(o.x - w.x) < 70 && Math.abs(o.y - WALL_Y) < 60; if (chk(G.player)) near = true; for (const c of G.comps) if (chk(c)) near = true; for (const a of (G.allies || [])) if (chk(a)) near = true; w.op = clamp((w.op || 0) + (near || w.openT > 0 ? 1 : -1) * 0.08, 0, 1); if (w.openT > 0) w.openT -= 0.02;
    if (w.op > 0.02) { const k2 = w.op, dw = 52, dh = 64, bx = w.x, by = WALL_Y + 6; ctx.save(); ctx.fillStyle = 'rgba(28,18,12,' + (0.92 * k2) + ')'; ctx.beginPath(); ctx.moveTo(bx - dw / 2 * k2, by); ctx.lineTo(bx - dw / 2 * k2, by - dh + 14); ctx.quadraticCurveTo(bx, by - dh - 6, bx + dw / 2 * k2, by - dh + 14); ctx.lineTo(bx + dw / 2 * k2, by); ctx.closePath(); ctx.fill(); const lg = ctx.createLinearGradient(0, by - dh, 0, by); lg.addColorStop(0, 'rgba(255,220,150,0)'); lg.addColorStop(1, 'rgba(255,220,150,' + 0.35 * k2 + ')'); ctx.fillStyle = lg; ctx.fill(); ctx.restore(); } }
  if (!ok) { rrPath(w.x - (w.gate ? 66 : 42), WALL_Y - 34, w.gate ? 132 : 84, 40, 6); ctx.fillStyle = w.gate ? '#8a3a2a' : '#8a7a62'; ctx.fill(); ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.stroke(); }
  if (day && w.hp < w.max - 0.5 && !rpFirst()) drawHammer(w.x, WALL_Y - 58, 0.75);   /* RPR1-wham2 */
  if (k < 0.66) { ctx.strokeStyle = 'rgba(30,20,10,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(w.x - 14, WALL_Y - 30); ctx.lineTo(w.x - 4, WALL_Y - 16); ctx.lineTo(w.x - 12, WALL_Y - 4); if (k < 0.33) { ctx.moveTo(w.x + 10, WALL_Y - 34); ctx.lineTo(w.x + 18, WALL_Y - 18); ctx.lineTo(w.x + 8, WALL_Y - 8); } ctx.stroke(); }
  if (w.hitT > 0) w.hitT -= 1 / 60;
  if (k < 1 && !day) hpBar(w.x - 30, WALL_Y - (w.gate ? 112 : 70), 60, 6, k, k < 0.3 ? '#ff5a3a' : '#e8c048');
}
function drawPickup(a0, a1, a2, a3) { return KZPF.on ? __kzT('drawPickup', drawPickup__k, this, [a0, a1, a2, a3]) : drawPickup__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function drawPickup__k(k) {
  const PK = window.JZI ? window.JZI.PICKUPS[k.kind] : { c: '255,255,255', n: k.kind };
  const y = k.y - 10 + Math.sin(G.t * 4 + k.x) * 4;
  shadowE(k.x, k.y + 4, 16, 0.3);
  ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, k.x, y - 10, 40, PK.c, 0.55 + 0.25 * Math.sin(G.t * 6)); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#c8954a'; ctx.beginPath(); ctx.moveTo(k.x - 16, y); ctx.quadraticCurveTo(k.x - 20, y - 26, k.x, y - 28); ctx.quadraticCurveTo(k.x + 20, y - 26, k.x + 16, y); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#d0403a'; ctx.fillRect(k.x - 10, y - 26, 20, 5);
  txt({ magnet: '자', bomb: '폭', yakgwa: '약', pouch: '전' }[k.kind] || '?', k.x, y - 12, 16, '#fff', 'center', '#3a1a00', 4);
}
function drawWave(w) {
  const k = Math.min(1, w.t / 0.3, (w.life - w.t) * 4);
  const gr = ctx.createLinearGradient(0, w.y - 50, 0, w.y + 40);
  gr.addColorStop(0, 'rgba(230,250,255,' + 0.9 * k + ')'); gr.addColorStop(0.3, 'rgba(90,180,255,' + 0.7 * k + ')'); gr.addColorStop(1, 'rgba(30,90,200,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(w.x0, w.y + 40);
  for (let x = w.x0; x <= w.x1; x += 20) ctx.lineTo(x, w.y - 30 + Math.sin(x * 0.05 + G.t * 12) * 12);
  ctx.lineTo(w.x1, w.y + 40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,' + k + ')'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = w.x0; x <= w.x1; x += 20) ctx.lineTo(x, w.y - 30 + Math.sin(x * 0.05 + G.t * 12) * 12); ctx.stroke();
}
function drawShip(s) {
  const k = 1 - s.t / s.life, y = camY + VH / zoom - 20 + (k < 0.15 ? (1 - k / 0.15) * 120 : k > 0.85 ? (k - 0.85) / 0.15 * 120 : 0), x = CX;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(40,90,140,.5)'; ctx.beginPath(); ctx.ellipse(0, 10, 150, 26, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#6a4226'; ctx.beginPath(); ctx.moveTo(-130, -10); ctx.quadraticCurveTo(0, 30, 130, -10); ctx.lineTo(110, -34); ctx.lineTo(-110, -34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a6a4a'; ctx.beginPath(); ctx.ellipse(0, -40, 100, 26, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c0a050'; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 22 - 6, -44); ctx.lineTo(i * 22, -56); ctx.lineTo(i * 22 + 6, -44); ctx.fill(); }
  ctx.fillStyle = '#d04030'; circle(118, -26, 14); ctx.fill(); ctx.fillStyle = '#fff'; circle(122, -30, 4); ctx.fill();
  ctx.restore();
}
/* CG1 막별 바닥 색 맞춤: 평균 밝기 L·채도 S 를 기준(KZCG)에 70% 만큼 당김, 배율 상한 있음. 원활 모드도 판 시작 한 번이라 가벼움 */
const CG3T = {"cg3u5|village|0|0|283,650,1018|1980|2740|0|-1":[0.521,0.601],"cg3u5|village|0|0|283,650,1018|1980|2740|35|-1":[0.521,0.601],"cg3u5|village|0|0|283,650,1018|2178|3014|0|-1":[0.521,0.601],"cg3u5|village|0|0|283,650,1018|2178|3014|35|-1":[0.521,0.601],"cg3u5|village|0|0|283,650,1018|2376|3288|0|-1":[0.521,0.601],"cg3u5|village|0|0|283,650,1018|2376|3288|35|-1":[0.521,0.601], /* UI5-cgt */ "cg3|village|0|0|283,650,1018|1980|2740|0|-1":[0.585,0.506]}; /* LD3-cgt 1장 첫 판(처음 오는 사람) 바탕 밝기 미리 잰 값 */
/* UI5 전투 바탕·맞는 느낌(전체 느낌 5단계). 주소 ?noui5=1 이면 예전대로 */
const UI5 = { on: !/[?&]noui5=1/.test(location.search), C: null, LAY: null, rb: 0, die: 0, dieF: -1 };
if (!UI5.on) window.KZ_UI5_OFF = 1;
function ui5Pre(C, LAY) { UI5.C = C; UI5.LAY = LAY; if (!UI5.on) return; window.__ui5GS = Math.min(LOWMEM9 ? 1.1 : 1.2, Math.max(1, Math.round(0.82 * K * 10) / 10)); /* UI5-gs 밤 확대(0.82)x화면 배율에 맞춘 바닥 해상도(상한 1.2, 메모리 적은 폰 1.1) */ }
function ui5Tick() {   /* UI5-rb 바닥 타일·막 그림이 판 시작 뒤에 도착하면 낮에 한 번 다시 굽기 */
  if (!UI5.on || !G || !WORLD || !UI5.C || UI5.rb > 1 || G.phase !== 'day') return; const C = UI5.C, W5 = window.JZW;
  let need = 0; if (C.act >= 4 && D.actArtPreload) { const a = D.actArtPreload(C.act); if (a && a.g && a.g.complete && a.g.naturalWidth > 0 && !(WD.actArt && WD.actArt.g)) need = 1; }
  else if (W5 && W5.tile5 && !WORLD.t5 && W5.tile5(C.theme)) need = 1;
  if (!need) return; UI5.rb++; try { WD.actArt = C.act >= 4 && D.actArt ? Object.assign({}, D.actArt(C.act) || {}, { act: C.act, mirror: !!C.mirror }) : null; const w2 = WD.build(C.theme, UI5.LAY); if (w2 && w2.cv) { const old = WORLD.cv; WORLD = w2; try { cgWorld(WORLD, C); } catch (e) {} if (old && old !== WORLD.cv) old.width = old.height = 0; } } catch (e) {} }
function ui5Hit(e, src, o) {   /* UI5-hit 맞은 적 살짝 밀림(그림만, 실제 위치는 그대로) + 우두머리 맞으면 2px 흔들림 */
  if (!UI5.on || !G || !G.player) return; const P = G.player, a = Math.atan2(e.y - P.y, e.x - P.x), m = e.boss || e.nem ? 2 : 5;
  if (!(e.u5k > 0.04)) { e.u5k = 0.1; e.u5x = Math.cos(a) * m; e.u5y = Math.sin(a) * m * 0.6; }
  if ((e.boss || e.nem) && !(G.u5bs > G.t)) { G.u5bs = G.t + 0.35; G.u5sk = 0.07; } }
function ui5Px(e, ax) { if (!(e.u5k > 0)) return 0; const k = Math.sin(Math.PI * Math.min(1, e.u5k / 0.1)); return (ax ? e.u5y : e.u5x) * k; }
function ui5Shk(SKV, ax) { if (!UI5.on || !(G.u5sk > 0) || !SKV) return 0; return 3.7 * SKV * (ax ? 0.5 : 1) * (Math.sin(G.t * 97 + ax * 1.7) > 0 ? 1 : -1); }   /* 화면 390폭 기준 2px = 논리 3.7 */
function ui5Die(e) {   /* UI5-die 죽을 때 먼지 + 영혼 연기 짧게(한 화면 6개 상한) */
  if (!UI5.on || G.low) return; const f = G.t; if (UI5.dieF !== f) { UI5.dieF = f; UI5.die = 0; } if (UI5.die >= 6) return; UI5.die++;
  const big = e.boss || e.elite || e.nem, dc = WORLD && WORLD.T && WORLD.T.snowy ? '235,242,252' : '170,150,120';
  const ds = Math.min(11, e.r * 0.7); for (let i = 0; i < (big ? 4 : 2); i++) FX.p({ kind: 'smoke', x: e.x + rnd(-e.r, e.r), y: e.y + rnd(-3, 3), vx: rnd(-46, 46), vy: -rnd(4, 14), t: 0.38, life: 0.38, s: ds, s2: ds * 2.1, c: dc, rot: rnd(0, 6), vr: rnd(-1, 1) });
  FX.p({ kind: 'glow', x: e.x + rnd(-4, 4), y: e.y - e.hh * 0.5, vx: rnd(-6, 6), vy: -rnd(60, 85), t: 0.5, life: 0.5, s: big ? 16 : 11, s2: 3, c: '190,220,255' }); }
function ui5Cs(c, ax) {   /* UI5-sq 쓰러질 때 납작 찌그러짐: 맞는 순간 눌림 + 사라질 때 땅에 납작 */
  if (!UI5.on) return 1; const t = c.t || 0, i = t < 0.14 ? Math.sin(Math.PI * t / 0.14) : 0, f = Math.max(0, Math.min(1, 1 - (c.life - t) / 0.45));
  return ax ? (1 - 0.28 * i) * (1 - 0.5 * f) : (1 + 0.2 * i) * (1 + 0.18 * f); }
function ui5Night(toS) {   /* UI5-nl 밤: 사당·탑 둘레만 따뜻한 불빛(나머지는 푸르스름한 밤 그대로) */
  if (!UI5.on || !(G.dark > 0.15)) return; const a5 = Math.min(1, (G.dark - 0.15) / 0.3), s = toS(SHRINE.x, SHRINE.y - 40);
  FX.glow(ctx, s[0], s[1], 300 * zoom, '255,186,104', 0.24 * a5);
  let n = 0; for (const t of G.turrets) { if (t.seal > 0 || n > 14) continue; const q = toS(t.x, t.y - 6), r = 120 * zoom; if (q[0] < -r || q[0] > W + r || q[1] < -r || q[1] > VH + r) continue; n++; FX.glow(ctx, q[0], q[1], r, '255,176,96', 0.2 * a5); } }

function cgWorld(Wd, C) {
  const cv = Wd && Wd.cv; if (!cv || !cv.width) return; const T = window.KZCG || { L: 0.52, S: 0.42, k: 0.6 }; const sw = 96, sh = Math.max(24, Math.round(96 * cv.height / cv.width));
  const CK3 = (() => { try { const AA = window.JZW && JZW.actArt; return [UI5.on ? 'cg3u5' : 'cg3' /* UI5-ck */, C.theme, C.act | 0, C.mirror ? 1 : 0, (LANE_X || []).join(','), cv.width, cv.height, Object.keys((window.JZW && JZW.PIMG) || {}).length, AA && AA.g ? (AA.g.complete && AA.g.naturalWidth ? 1 : 0) : -1].join('|'); } catch (e) { return ''; } })(); let LS3 = null; try { LS3 = CK3 && (CG3T[CK3] || JSON.parse(localStorage.getItem('kzcg3') || '{}')[CK3]) || null; } catch (e) {} window.__cgK = CK3; /* LD3-cg 바탕 밝기 재기(큰 바탕을 화면 쪽에서 읽어 와 느린 폰 약 0.35초 멈춤)는 같은 바탕이면 한 번만: 기기에 기억(kzcg3), 1장 첫 판은 미리 잰 값 */
  const p = LS3 ? [] : (() => { const t = document.createElement('canvas'); t.width = sw; t.height = sh; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0, sw, sh); return g.getImageData(0, 0, sw, sh).data; })();
  let sl = 0, ss = 0, c = 0; for (let q = 0; q < p.length; q += 4) { if (p[q + 3] < 200) continue; const r = p[q] / 255, gg = p[q + 1] / 255, b = p[q + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); sl += 0.2126 * r + 0.7152 * gg + 0.0722 * b; ss += mx > 0 ? (mx - mn) / mx : 0; c++; }
  if (!c && !LS3) return; const L = LS3 ? LS3[0] : sl / c, S = LS3 ? LS3[1] : ss / c; if (!LS3 && CK3) try { const o = JSON.parse(localStorage.getItem('kzcg3') || '{}'), ks = Object.keys(o); if (ks.length > 80) delete o[ks[0]]; o[CK3] = [L, S]; localStorage.setItem('kzcg3', JSON.stringify(o)); } catch (e) {} /* LD3-cg2 잰 값 기억 */ window.__cg = { act: C.act | 0, theme: C.theme, L: +L.toFixed(3), S: +S.toFixed(3) }; if (T.off) return;
  const bk = Math.min(1.25, Math.max(0.82, Math.pow(T.L / Math.max(0.05, L), T.k))), sk = Math.min(1.2, Math.max(0.8, Math.pow(T.S / Math.max(0.05, S), T.k)));
  if (Math.abs(bk - 1) < 0.04 && Math.abs(sk - 1) < 0.04) return; const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; const g2 = c2.getContext('2d'); g2.filter = 'brightness(' + bk.toFixed(3) + ') saturate(' + sk.toFixed(3) + ')'; g2.drawImage(cv, 0, 0); const g0 = cv.getContext('2d'); g0.save(); g0.setTransform(1, 0, 0, 1, 0, 0); g0.clearRect(0, 0, cv.width, cv.height); g0.drawImage(c2, 0, 0); g0.restore(); c2.width = c2.height = 0; /* UI5-mem2 */ /* CG1-fix */ window.__cg.bk = +bk.toFixed(3); window.__cg.sk = +sk.toFixed(3);
}
function shade(a0, a1, a2, a3) { return KZPF.on ? __kzT('shade', shade__k, this, [a0, a1, a2, a3]) : shade__k(a0, a1, a2, a3); } /* PERF2-w */ /* LAG6-sec */ function shade__k(d) {
  /* COLOR_GRADE(11-25): 낮은 따뜻한 한 톤, 밤은 보라·남색 한 톤 */ { const w = Math.max(0, 1 - d / 0.3); if (w > 0.01) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(255,' + Math.round(255 - 16 * w) + ',' + Math.round(255 - 42 * w) + ')'; ctx.fillRect(0, 0, W, VH); ctx.globalCompositeOperation = 'source-over'; } }
  if (d <= 0.01) return;
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = G && G.nm ? 'rgb(' + Math.round(255 - d * 70) + ',' + Math.round(255 - d * 200) + ',' + Math.round(255 - d * 185) + ')' : (UI5.on ? 'rgb(' + Math.round(255 - d * 172) + ',' + Math.round(255 - d * 150) + ',' + Math.round(255 - d * 50) + ')' /* UI5-bl2 밤은 푸르스름하게 */ : 'rgb(' + Math.round(255 - d * 130) + ',' + Math.round(255 - d * 150) + ',' + Math.round(255 - d * 60) + ')');   /* 밤: 보라·남색 톤, 밝기 약 70% 유지 */
  ctx.fillRect(0, 0, W, VH); ctx.globalCompositeOperation = 'source-over';
}
const PROPS = [['wall', 78], ['wall', 164], ['wall', 250], ['wall', 470], ['wall', 556], ['wall', 642]];
const BACKPROPS = [['well', 250, 1440], ['barracks', 110, 1456], ['mine', 600, 1420]].map(q => [q[0], Math.round(CX + (q[1] - 360) * 1.6), q[2] + (SHRINE.y - 1262)]);

function draw() { FX.gb = PF2L() >= 3 ? 6 : PF2L() >= 2 ? 12 : undefined; /* PERF2-gb 가볍게 2단계부터 빛 번짐 한 프레임 12개(3단계 6개)까지, 불빛은 따로 */ if (G) G.vb = {}; ui5Tick(); /* UI5-rb2 */ /* VFX1-vb 그리기마다 효과 예산 초기화 */
  ctx.setTransform(K, 0, 0, K, 0, 0);
  if (!G) { ctx.fillStyle = '#0d1210'; ctx.fillRect(0, 0, W, VH); return; }
  const day = G.phase === 'day' || G.phase === 'guard';
  const still = G.phase === 'win' || G.phase === 'lose';
  /* WIDE_MAP: 멀리서 내려다보기 (두 손가락으로 0.55~1.0) */ const UF = ui2Cam(day); let ZT = (day ? 0.64 : 0.82) * (G.zoomK || 1); if (UF && UF.z < ZT) ZT = UF.z; /* UI2-cam 낮 1.2배·밤 1.5배 확대, 우두머리·예고가 화면 안에 들게 */   /* 처용 키 ≈ 화면 폭 7.7~8% */
  if (!still) zoom += (ZT - zoom) * 0.05;
  const vw = W / zoom, vh = VH / zoom, p = G.player;
  if (!still) { const BC = G.bossCam && G.bossCam.t > 0.5 ? G.bossCam : null, tx = BC ? BC.x - vw / 2 : (UF ? UF.x : p.x) - vw / 2 /* UI2-cam2 */, ty = BC ? BC.y - vh * 0.42 : (UF ? UF.y : p.y) - vh * (day ? 0.55 : 0.64), kc = BC ? 0.12 : (G.bossCam ? 0.16 : 0.1); camX += (tx - camX) * kc; camY += (ty - camY) * kc; }
  { const mx = WORLD.MX || 0, mt = WORLD.MT || 0, mb = WORLD.MB || 0; camX = WW + 2 * mx <= vw ? (WW - vw) / 2 : clamp(camX, -Math.min(mx, 160), WW + Math.min(mx, 160) - vw) /* UI2-edge 지도 가장자리에서 멈춤 */; camY = H + mt + mb <= vh ? (H + mb - mt - vh) / 2 : clamp(camY, -mt, H + mb - vh); }
  FX.view = PF2('fxv') ? [camX, camY, camX + vw, camY + vh] : null; /* PERF2-fxv */ let dark = 0.06;
  if (isNight() || G.phase === 'level' || G.phase === 'lose') dark = Math.min(0.62, 0.42 + Math.min(1, G.time / curN().dur) * 0.1 + G.night * 0.03 + (WORLD.T.snowy ? 0.06 : 0));
  else if (G.phase === 'dawn' || G.phase === 'win') dark = 0.06 + 0.4 * Math.max(0, G.dawnT / 2.2);
  G.dark += (dark - G.dark) * 0.05;
  const SKV = feelShk(), sk = FX.shake > 0 ? Math.min(12, 24 * Math.pow(Math.min(0.6, FX.shake), 1.35)) * (FX.low ? 0.6 : 1) * SKV : 0, shx = sk * Math.sin(G.t * 63) + (G.kickX || 0) * SKV + ui5Shk(SKV, 0) /* UI5-sk2 */, shy = sk * Math.cos(G.t * 49) + (G.kickY || 0) * SKV + ui5Shk(SKV, 1), pz = 1 + 0.03 * (G.punch || 0) * Math.min(1, SKV);   /* FEEL1-drw 흔들림 강 12px 상한·설정 배율, 피격 방향 밀림, 카메라 펀치 3% */   /* 손맛(11-30): 흔들림 상한 15px·부드러운 진동, 피격 반동 */
  ctx.drawImage(WORLD.cv, (camX + (WORLD.MX || 0) + vw * (1 - 1 / pz) / 2) * WORLD.GS, (camY + (WORLD.MT || 0) + vh * (1 - 1 / pz) / 2) * WORLD.GS, vw * WORLD.GS / pz, vh * WORLD.GS / pz, shx, shy, W, VH);   /* FEEL1-pz */
  shade(G.dark);
  ctx.save(); if (pz !== 1) { ctx.translate(W / 2, VH / 2); ctx.scale(pz, pz); ctx.translate(-W / 2, -VH / 2); } /* FEEL1-pz2 */ ctx.scale(zoom, zoom); ctx.translate(-camX + shx / zoom, -camY + shy / zoom);

  /* 바닥 */
  FX.drawDecals(ctx);
  for (const z of G.zones) drawZone(z);
  if (G.gadgets) for (const g of G.gadgets) drawGadget(g);
  if (G.kwall && G.kwall.gate && FX.im && FX.im('gate')) { /* VFX2-gate2 강쇠 철벽: 대문 방패가 줄지어 쿵 */ const K = G.kwall, I = FX.im('gate'), n = Math.max(3, Math.round(K.w / 95)), gw = K.w / n, gh = gw * I.naturalHeight / I.naturalWidth, up = Math.min(1, ((K.life || 5) - K.t) * 6), a = Math.min(1, K.t * 2); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < n; i++) { const gx = K.x - K.w / 2 + gw * (i + 0.5), sc = (0.55 + 0.45 * up) * 1.45; ctx.drawImage(I, gx - gw * 0.5 * sc, K.y + 18 - gh * sc - (1 - up) * 40, gw * sc, gh * sc); } ctx.restore(); }
  else if (G.kwall) { const K = G.kwall, a = Math.min(1, K.t * 2); ctx.save(); ctx.globalAlpha = 0.55 * a; const gr = ctx.createLinearGradient(0, K.y - 60, 0, K.y + 20); gr.addColorStop(0, 'rgba(255,220,120,0)'); gr.addColorStop(0.6, 'rgba(255,210,110,.7)'); gr.addColorStop(1, 'rgba(255,240,190,.95)'); ctx.fillStyle = gr; ctx.fillRect(K.x - K.w / 2, K.y - 60, K.w, 80); ctx.strokeStyle = 'rgba(255,230,150,.9)'; ctx.lineWidth = 4; ctx.strokeRect(K.x - K.w / 2, K.y - 60, K.w, 80); txt('卍', K.x, K.y - 12, 34, '#fff3c0', 'center', '#6a3a00', 4); ctx.restore(); }
  if (G.wingShips) { const S = G.wingShips, q = Math.min(1, (S.life - S.t) * 3); for (const side of [-1, 1]) { const sx = side < 0 ? -60 + q * 110 : WW + 60 - q * 110; ctx.save(); ctx.translate(sx, S.y); if (side > 0) ctx.scale(-1, 1); ctx.fillStyle = '#6a4424'; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(60, 0); ctx.lineTo(44, 26); ctx.lineTo(-48, 26); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#3a5a2a'; ctx.beginPath(); ctx.ellipse(0, -6, 52, 22, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.moveTo(56, -8); ctx.lineTo(80, -20); ctx.lineTo(74, 0); ctx.fill(); ctx.restore(); } }
  if (G.torrent) { const T = G.torrent, q = 1 - T.t / T.life, yb = T.y0 + q * 1400; ctx.save(); ctx.globalAlpha = 0.55 * Math.min(1, T.t * 2); const gr = ctx.createLinearGradient(0, yb - 420, 0, yb); gr.addColorStop(0, 'rgba(90,160,255,0)'); gr.addColorStop(0.7, 'rgba(120,190,255,.75)'); gr.addColorStop(1, 'rgba(235,250,255,.95)'); ctx.fillStyle = gr; ctx.fillRect(0, yb - 420, WW, 420); ctx.restore(); }
  if (G.fog) { const F = G.fog, a = Math.min(1, F.t / F.life * 1.6); ctx.save(); ctx.globalAlpha = 0.45 * a; const gr = ctx.createRadialGradient(F.x, F.y, F.R * 0.2, F.x, F.y, F.R); gr.addColorStop(0, 'rgba(' + F.col + ',.9)'); gr.addColorStop(1, 'rgba(' + F.col + ',0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(F.x, F.y, F.R, F.R * 0.75, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  if (G.hgGhost && G.hgGhost.length) { const hc = G.comps.find(o => o.id === 'honggildong'); if (hc) for (const o of G.hgGhost) hgdDraw(hc, COMP.honggildong, o, Math.min(0.85, o.t * 2.2)); /* HGD8d */ }
  if (G.pzs) for (const z of G.pzs) { const k = Math.min(1, z.t / 0.6, (z.life - z.t) * 4 + 0.2); ctx.save(); ctx.translate(z.x, z.y); ctx.scale(1, 0.62); const gr = ctx.createRadialGradient(0, 0, 4, 0, 0, z.r); gr.addColorStop(0, 'rgba(150,240,70,' + 0.55 * k + ')'); gr.addColorStop(0.7, 'rgba(70,160,30,' + 0.4 * k + ')'); gr.addColorStop(1, 'rgba(40,90,20,0)'); ctx.fillStyle = gr; circle(0, 0, z.r); ctx.fill(); ctx.restore(); if (Math.random() < 0.15) FX.p({ kind: 'glow', x: z.x + rnd(-z.r * 0.7, z.r * 0.7), y: z.y + rnd(-14, 14), vy: -18, life: 0.7, s: 6, s2: 1, c: '170,255,90' }); }
  bpDraw(); /* BP1 */ twDraw(); /* TW1-dr */ td1AimDraw(); /* TD1-ad */ for (const t of G.tele) drawTele(t);
  for (const t of G.tele) if (t.ico && SIG[sigBase(t.ico)]) { const k = Math.max(0, Math.min(1, 1 - t.t / (t.life || 0.5))); sigDraw(t.ico, t.x, t.y, sigD(t.ico, t.r), 0.4 * k, t.icoC); }
  if (G.vortexes) for (const v of G.vortexes) if (v.ico) sigTornado(v.x, v.y, sigVW() * 0.3 * (v.ico.indexOf('ev_') === 0 ? 1.2 : 1), v.ico.indexOf('hoeori') >= 0 ? '170,230,200' : '215,180,110', Math.min(1, v.t * 2));
  for (let i = 0; i < PADS.length; i++) {
    if (G.turrets.some(t => t.pad === i)) continue;
    { const R = G.ruins && G.ruins.find(r => r.pad === i); if (R) { drawRuin(R, day); continue; } }   /* RPR1-pdraw */
    const q = PADS[i];
    /* 빈 건설 자리: 반투명 바닥 타일 + 작은 집 아이콘 + 엽전 값(못 사면 회색) */
    if (G.nearPad !== i && !padShow().has(i)) { ctx.save(); ctx.globalAlpha = day ? 0.3 : 0.12; ctx.translate(q[0], q[1] + 4); ctx.scale(1, 0.55); circle(0, 0, 7); ctx.fillStyle = '#fff3d0'; ctx.fill(); ctx.restore(); continue; }
    { const near = G.nearPad === i, a0 = day ? (near ? 0.95 : 0.7) : 0.22, minC = padMinCost(), can = G.gold >= minC; ctx.save(); ctx.globalAlpha = a0; ctx.translate(q[0], q[1] + 4); ctx.save(); ctx.scale(1, 0.55); rrPath(-40, -40, 80, 80, 18); ctx.rotate(0); ctx.fillStyle = near ? 'rgba(255,226,140,.35)' : 'rgba(20,16,10,.32)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = near ? '#ffe28a' : 'rgba(255,240,200,.45)'; ctx.stroke(); ctx.restore();
      if (day) { const bk = 1.7 * (1.03 + 0.03 * Math.sin(G.t * 2.6 + i)); ctx.save(); ctx.globalAlpha = Math.max(a0, 0.9); ctx.translate(0, 10); ctx.scale(bk, bk); ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(-10, -5); ctx.lineTo(0, -14.5); ctx.lineTo(10, -5); ctx.lineTo(7, -5); ctx.lineTo(7, 4); ctx.lineTo(-7, 4); ctx.lineTo(-7, -5); ctx.closePath(); ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(30,18,6,.9)'; ctx.stroke(); ctx.fillStyle = can ? '#fff3d0' : '#9a9a9a'; ctx.fill(); ctx.fillStyle = 'rgba(40,24,10,.85)'; ctx.fillRect(-2, -1, 4, 5);
        ctx.font = '900 17px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4.5; ctx.strokeStyle = 'rgba(30,18,6,.95)'; ctx.strokeText('+', 9, 3); ctx.fillStyle = can ? '#fff' : '#c4c4c4'; ctx.fillText('+', 9, 3); ctx.restore(); } /* PLT1a PLT2 '+' 크게·숨쉬기·아래쪽 */
      ctx.restore(); }
    if (false) { const a = G.nearPad === i ? 1 : 0.5 + 0.3 * Math.sin(G.t * 3 + i); ctx.save(); ctx.translate(q[0], q[1] + 6); ctx.scale(1, 0.5); ctx.strokeStyle = 'rgba(160,255,140,' + a + ')'; ctx.lineWidth = 4; circle(0, 0, 36); ctx.stroke(); ctx.restore(); ctx.font = '900 28px ' + FONT; /* UI1-bf28 */ ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(200,255,180,' + a + ')'; ctx.fillText('+', q[0], q[1] - 6); }
  }
  if (day && ocNeed()) { /* OC4-arrowcond */ /* OC2-arrow 첫 판: 가장 가까운 빈 건설 자리에 통통 튀는 화살표 */ let bi = -1, bd = 1e9; for (const i of padShow()) { const q = PADS[i], dd = Math.hypot(q[0] - G.player.x, q[1] - G.player.y); if (dd < bd) { bd = dd; bi = i; } } if (bi >= 0 && G.nearPad !== bi) { const q = PADS[bi], by = q[1] - 80 - Math.abs(Math.sin(G.t * 4)) * 22; ctx.save(); ctx.translate(q[0], by); ctx.scale(1.8, 1.8); ctx.translate(-q[0], -by); ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, q[0], by, 40, '255,220,90', 0.5); ctx.globalCompositeOperation = 'source-over'; ctx.beginPath(); ctx.moveTo(q[0], by + 26); ctx.lineTo(q[0] - 22, by); ctx.lineTo(q[0] - 9, by); ctx.lineTo(q[0] - 9, by - 22); ctx.lineTo(q[0] + 9, by - 22); ctx.lineTo(q[0] + 9, by); ctx.lineTo(q[0] + 22, by); ctx.closePath(); ctx.fillStyle = '#ffd84a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#5a3a08'; ctx.stroke(); ctx.restore(); } }
  /* 옥구슬, 엽전 */
  for (const o of G.orbs) { const y = o.y - o.z - 6 + Math.sin(G.t * 5 + o.x) * 2; ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, o.x, y, 16, '90,255,200', 0.7); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#5ef0c8'; ctx.beginPath(); ctx.moveTo(o.x, y - 8); ctx.lineTo(o.x + 6, y); ctx.lineTo(o.x, y + 8); ctx.lineTo(o.x - 6, y); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e0fff6'; ctx.fillRect(o.x - 2, y - 4, 2, 4); }
  for (const c of G.coins) { const y = c.y - c.z - 6, sw = Math.abs(Math.cos(G.t * 8 + c.x)); shadowE(c.x, c.y, 6, 0.25); ctx.fillStyle = '#e8b020'; ctx.beginPath(); ctx.ellipse(c.x, y, 8 * sw + 1, 8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffe680'; ctx.beginPath(); ctx.ellipse(c.x, y, 5 * sw + 0.5, 5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#a07010'; ctx.fillRect(c.x - 1.5 * sw, y - 1.5, 3 * sw, 3); }

  /* 세로 순서로 그리기 */
  const list = [[G.shrine.y + 40, 0, G.shrine]];
  for (const w of G.walls) list.push([WALL_Y + 6, 5, w]);
  if (ART) for (const q of BACKPROPS) list.push([q[2] - 8, 6, q]);
  for (const k of G.pickups) list.push([k.y, 9, k]);
  for (const id in GUARD) list.push([GUARD[id].y, 1, id]);
  for (const t of G.turrets) list.push([t.y, 2, t]);
  const PF2C = PF2('cull'), qx0 = camX - 200, qx1 = camX + vw + 200, qy0 = camY - 120, qy1 = camY + vh + 60; /* PERF2-cb 화면 영역(여유) + 저사양 단계별 시체 예산 */ { const cn = G.corpses.length, c0 = Math.max(0, cn - (G.low ? (PF2L() >= 2 ? 4 : PF2L() >= 1 ? 7 : 12) : 28)); for (let i = c0; i < cn; i++) { const c = G.corpses[i]; if (PF2C && (c.x < qx0 || c.x > qx1 || c.y < qy0 || c.y - 200 > qy1)) { PF2S.cull++; continue; } list.push([c.y - 1, 7, c]); } }   /* PERF2-cull 화면 밖(여유 200) 시체 안 그림 */   /* LAG7-cdraw */
  for (const e of G.enemies) if (e.y > -150) { if (PF2C && !e.boss && !e.elite && !e.nem && !(e.tele > 0) && !(e.chAim > 0) && !EN[e.type].aura && !(EN[e.type].range && e.cd > 0 && e.cd < 0.7) && (e.x < qx0 || e.x > qx1 || e.y < qy0 || e.y - (e.hh || 120) * 1.4 - 40 > qy1)) { if (e.evilT > 0) e.evilT -= 1 / 60; if (e.wkT > 0) e.wkT -= 1 / 60; if (e.roarT > 0) e.roarT -= 1 / 60; if (e.entT > 0) e.entT -= 1 / 60; PF2S.cull++; continue; } list.push([e.y + (EN[e.type].fly ? 400 : 0), 3, e]); }   /* PERF2-cull2 화면 밖 작은 적은 안 그림(우두머리·정예·숙적·예고·조준 중·기운 있는 적은 그대로, 그리기 중 줄던 시간 값은 계속 줄임) */   /* 화면 위 밖 적은 그리지 않음 */
  for (const c of G.comps) list.push([c.y, 8, c]);
  if (G.allies) for (const a of G.allies) list.push([a.y, 10, a]);
  if (G.spirits) for (const s of G.spirits) list.push([s.y + 500, 11, s]);
  if (G.obj) { if (G.obj.beacon && G.obj.beacon.hp > 0) list.push([G.obj.beacon.y, 12, G.obj.beacon]); if (G.obj.refs) for (const r of G.obj.refs) list.push([r.y, 12, r]); }
  list.push([p.y, 4, p]);
  list.sort((a, b) => a[0] - b[0]);
  if (PF2('shb')) { /* PERF2-shb 작은 적 그림자(그림 붙이기 하나씩) → 투명도별 경로 하나로 채우기. 그림자는 모든 몸 아래 */ PF2SH = true; const n90 = !(G.enemies.length > 90 || ((G.hzF || 60) < 45 && G.enemies.length > 40)), ga = ctx.globalAlpha; ctx.globalAlpha = 1; for (let ps = 0; ps < 2; ps++) { ctx.beginPath(); let nn = 0; for (const it of list) { if (it[1] !== 3) continue; const e = it[2]; if (e.hideT > 0) continue; const fl = !!EN[e.type].fly; if ((ps === 1) !== fl) continue; if (!(n90 || e.elite || e.boss || e.nem)) continue; const rx = e.r * (fl ? 0.8 : 1.15), sx = e.x, sy = e.y + 2; ctx.moveTo(sx + rx * 0.969, sy); ctx.ellipse(sx, sy, rx * 0.969, rx * 0.345, 0, 0, TAU); nn++; } if (nn) { ctx.fillStyle = ps ? 'rgba(10,8,6,0.18)' : 'rgba(10,8,6,0.32)'; ctx.fill(); PF2S.shb += nn; } } ctx.globalAlpha = ga; }
  for (const it of list) {
    const k = it[1], o = it[2];
    if (k === 3) drawEnemy(o); else if (k === 2) drawTurret(o, day); else if (k === 1) drawGuard(o); else if (k === 0) drawShrine(o);
    else if (k === 5) drawWall(o, day); else if (k === 6) drawSprite(o[0], o[1], o[2], {}); else if (k === 7) drawCorpse(o); else if (k === 8) drawComp(o); else if (k === 9) drawPickup(o); else if (k === 10) drawAlly(o); else if (k === 11) drawSpirit(o); else if (k === 12) drawObjThing(o); else drawPlayer(o);
  }
  PF2SH = false; /* PERF2-shb2 */ for (const w of G.waves) drawWave(w); drawBig();
  if (G.ship) drawShip(G.ship);
  /* 사당 체력 */
  const sh = G.shrine; hpBar(sh.x - 60, sh.y - 206, 120, 9, sh.hp / sh.max, sh.hp / sh.max < 0.3 ? '#ff4a3a' : '#ffc23a');
  ctx.font = '900 18px ' + FONT; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#140c06'; txt('사당 ' + Math.max(0, Math.ceil(sh.hp)), sh.x, sh.y - 220, 9, '#ffe8b0', 'center', '#140c06', 3);

  /* 처용무 부채 */
  const dl = skLv('dance'); if (dl && isNight()) for (let i = 0; i < 1 + dl; i++) { const a = G.t * 3.4 + i / (1 + dl) * TAU; drawFan(p.x + Math.cos(a) * 100, p.y - 30 + Math.sin(a) * 62, a + Math.PI / 2); }
  for (const v of G.vortexes) drawVortex(v);
  /* 탄과 광선 */
  if (G.stuck && G.stuck.length) { /* ARW1-stuckdraw */ const AI = projImg('arrow'); G.stuck = G.stuck.filter(q => !q.e.dead && q.t > G.t); if (AI) { const Lw = 56, Lh = Lw * AI.naturalHeight / AI.naturalWidth; for (const q of G.stuck) { ctx.save(); ctx.globalAlpha = Math.min(1, (q.t - G.t) / 0.25); ctx.translate(q.e.x + q.dx, q.e.y + q.dy); ctx.rotate(q.a); ctx.drawImage(AI, 0, 0, AI.naturalWidth * 0.62, AI.naturalHeight, -Lw * 0.62, -Lh / 2, Lw * 0.62, Lh); ctx.restore(); } } }
  for (const b of G.shots) drawShot(b);
  for (const a of G.eshots) {
    if (a.kind === 'ebullet') { /* 적 총알: 크고 밝은 테두리 + 꼬리 */ ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,120,60,.55)'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x - a.vx * 0.07, a.y - a.vy * 0.07); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; circle(a.x, a.y, 8); ctx.fillStyle = '#ffe27a'; ctx.fill(); ctx.strokeStyle = '#ff3a1a'; ctx.lineWidth = 3; ctx.stroke(); continue; }
    if (a.kind === 'curse') { ctx.globalCompositeOperation = 'lighter'; FX.glow(ctx, a.x, a.y, 22, '170,80,255', 0.9); ctx.globalCompositeOperation = 'source-over'; /* VFX1-curse 해골 혼불 */ ctx.fillStyle = 'rgba(238,220,255,.96)'; ctx.beginPath(); ctx.arc(a.x, a.y - 1, 7, 0, TAU); ctx.fill(); ctx.fillRect(a.x - 4, a.y + 3, 8, 4); ctx.fillStyle = '#2a0c40'; ctx.beginPath(); ctx.arc(a.x - 2.6, a.y - 2, 1.9, 0, TAU); ctx.arc(a.x + 2.6, a.y - 2, 1.9, 0, TAU); ctx.fill(); }
    else { const an = Math.atan2(a.vy, a.vx); ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(an); /* 적 화살: 1.8배 + 밝은 테두리 */ ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,230,120,.45)'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-44, 0); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; ctx.scale(1.8, 1.8); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,80,60,.5)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-30, 0); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#3a2a1a'; ctx.fillRect(-22, -1.5, 22, 3); ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(-3, -4); ctx.lineTo(-3, 4); ctx.fill(); ctx.restore(); }
  }
  for (const b of G.beams) drawBeam(b);
  for (const mk of G.marks) { const k = mk.t / mk.life; ctx.save(); ctx.translate(mk.x, mk.y); ctx.rotate(mk.a); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,255,255,' + k + ')'; ctx.lineCap = 'round'; for (let i = -1; i <= 1; i++) { ctx.lineWidth = 6 * k + 1; ctx.beginPath(); ctx.moveTo(-30, i * 12 - 20); ctx.quadraticCurveTo(0, i * 12, 30, i * 12 + 20); ctx.stroke(); } ctx.restore(); }
  if (G.hams && G.hams.length) { for (const h of G.hams) { h.t += 1 / 60; motHam(h.x, h.y, h.t); } G.hams = G.hams.filter(h => h.t < 0.7); } /* MOT1h2 */
  if (G.loot) drawLoot(G.loot);
  surDrawW(); /* SUR1-drawW */
  FX.draw(ctx);
  drawEmbs();
  ctx.restore();

  /* 빛: 등불 웅덩이와 가로등 원뿔 */
  ctx.globalCompositeOperation = 'lighter';
  const toS = (x, y) => [(x - camX) * zoom + shx, (y - camY) * zoom + shy];
  FX.gb = undefined; /* PERF2-gb2 */ let __lc = 0; for (const L of WORLD.lights) {
    const s = toS(L.x, L.y); if (s[1] < -200 || s[1] > VH + 200) continue; { const __lr = L.r * zoom * 1.1 * (1 + G.dark); if (s[0] < -__lr || s[0] > W + __lr) continue; if (++__lc > (G.low ? (PF2L() >= 2 ? 4 : PF2L() >= 1 ? 10 : 24) : 60)) break; /* PERF2-lt */ }   /* LAG1-lights 화면 밖 등불 빛 안 그림, 개수 상한 */
    const fl = 1 + Math.sin(G.t * 7 + L.x) * 0.04, r = L.r * zoom * fl * (1 + G.dark);
    FX.glow(ctx, s[0], s[1], r, L.c, (0.25 + G.dark * 0.9) * L.k);
    if (L.cone) { const gr = ctx.createLinearGradient(0, s[1], 0, s[1] + 90 * zoom); gr.addColorStop(0, 'rgba(' + L.c + ',' + (0.3 + G.dark * 0.4) + ')'); gr.addColorStop(1, 'rgba(' + L.c + ',0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(s[0] - 8 * zoom, s[1]); ctx.lineTo(s[0] + 8 * zoom, s[1]); ctx.lineTo(s[0] + 46 * zoom, s[1] + 90 * zoom); ctx.lineTo(s[0] - 46 * zoom, s[1] + 90 * zoom); ctx.closePath(); ctx.fill(); }
  }
  for (const f of WORLD.fires) { const s = toS(f.x, f.y); if (s[1] < -100 || s[1] > VH + 100) continue; FX.glow(ctx, s[0], s[1] - 10, 60 * zoom * f.s * (1 + Math.sin(G.t * 13 + f.x) * 0.1), '255,120,30', 0.7); FX.glow(ctx, s[0], s[1] - 14, 22 * zoom * f.s, '255,220,120', 0.9, 1); }
  ui5Night(toS); /* UI5-nl2 */ const ps = toS(p.x, p.y - 40); FX.glow(ctx, ps[0], ps[1], 150, '255,230,190', 0.1 + G.dark * 0.25);
  ctx.globalCompositeOperation = 'source-over';
  /* 화면 가장자리 어둡게 */
  const vg = ctx.createRadialGradient(W / 2, VH * 0.55, VH * 0.3, W / 2, VH * 0.55, VH * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,4,14,' + (0.35 + G.dark * 0.4) + ')'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, VH);
  /* 사당 공격받음: 붉은 테두리 */
  if (G.alertT > 0 || G.crisisT > 0 || (isNight() && G.shrine.hp < G.shrine.max * 0.25)) { const a = (0.35 + 0.25 * Math.sin(G.t * 10)) * (G.crisisT > 0 ? 1.5 : G.alertT > 0 ? 1 : 0.6); const rg = ctx.createRadialGradient(W / 2, VH / 2, VH * 0.35, W / 2, VH / 2, VH * 0.72); rg.addColorStop(0, 'rgba(255,0,0,0)'); rg.addColorStop(1, 'rgba(230,20,20,' + a + ')'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, VH); }
  if (G.flash) { ctx.fillStyle = 'rgba(' + G.flash.c + ',' + Math.min(0.6, G.flash.t * 1.6) + ')'; ctx.fillRect(0, 0, W, VH); }
  if (G.hurtV > 0.02) { const hv = ctx.createRadialGradient(W / 2, VH / 2, VH * 0.32, W / 2, VH / 2, VH * 0.62); hv.addColorStop(0, 'rgba(200,0,0,0)'); hv.addColorStop(1, 'rgba(200,0,0,' + (0.55 * G.hurtV) + ')'); ctx.fillStyle = hv; ctx.fillRect(0, 0, W, VH); }   /* 처용 피격 붉은 테두리 */
  FX.drawNums(ctx, toS);
  drawHUD(day);
}

/* ---------- 화면 표시 ---------- */
function txt(s, x, y, size, col, align, stroke, sw) {
  { const zs = ctx.getTransform().a / K; if (zs < 0.99) { const f = Math.min(3.2, 1.4 / zs); size *= f; if (sw) sw *= f; } }
  ctx.font = '900 ' + size + 'px ' + FONT; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (stroke !== false) { ctx.lineWidth = sw || Math.max(3, size / 5); ctx.strokeStyle = stroke || '#0e1216'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y);
}
function panel(x, y, w, h, r, fill, edge) { rrPath(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 3; ctx.stroke(); } }
function tealBtn(x, y, w, h) {
  rrPath(x, y + 4, w, h, 14); ctx.fillStyle = '#1f5a58'; ctx.fill();
  rrPath(x, y, w, h, 14); const gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#9ef0e0'); gr.addColorStop(1, '#4cb8b0'); ctx.fillStyle = gr; ctx.fill();
  ctx.strokeStyle = '#123a3a'; ctx.lineWidth = 3; ctx.stroke();
}
function waveIcon(kind, x, y, r, cur, done) {
  if (kind === 'boss' && !done) { ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin((G.t || 0) * 5); circle(x, y, r + 9); ctx.fillStyle = 'rgba(255,40,30,.55)'; ctx.fill(); ctx.restore(); txt(window.IS_EN ? 'FINAL' : '최후의 밤', x, y + r + 17, 13, '#ff6a5a', 'center', '#2a0000', 3); }   /* 마지막 밤 붉게(사용자 11-29) */
  circle(x, y, r + 3); ctx.fillStyle = cur ? '#ffe9a8' : 'rgba(0,0,0,.6)'; ctx.fill();
  const col = kind === 'boss' ? ['#ff7a5a', '#a01a1a'] : kind === 'elite' ? ['#ffc35a', '#b0601a'] : ['#c8a0ff', '#5a2a9a'];
  const gr = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
  circle(x, y, r); ctx.fillStyle = done ? '#4a4a52' : gr; ctx.fill();
  ctx.fillStyle = '#fff';
  if (kind === 'elite') { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.45, r * 0.45); ctx.lineTo(r * 0.45, -r * 0.45); ctx.moveTo(-r * 0.45, -r * 0.45); ctx.lineTo(r * 0.45, r * 0.45); ctx.stroke(); ctx.restore(); }
  else { circle(x, y - r * 0.1, r * 0.5); ctx.fill(); ctx.fillStyle = done ? '#4a4a52' : col[1]; circle(x - r * 0.2, y - r * 0.12, r * 0.13); ctx.fill(); circle(x + r * 0.2, y - r * 0.12, r * 0.13); ctx.fill(); if (kind === 'boss') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - r * 0.55, y - r * 0.35); ctx.lineTo(x - r * 0.35, y - r * 0.85); ctx.lineTo(x - r * 0.15, y - r * 0.45); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + r * 0.55, y - r * 0.35); ctx.lineTo(x + r * 0.35, y - r * 0.85); ctx.lineTo(x + r * 0.15, y - r * 0.45); ctx.fill(); } }
}
function padShow() { if (G.__psT === G.t && G.__ps) return G.__ps; const S = new Set(), p = G.player, emp = []; for (let i = 0; i < PADS.length; i++) { if (G.turrets.some(t => t.pad === i) || (G.ruins && G.ruins.some(r => r.pad === i))) continue; /* RPR1-pshow */ const q = PADS[i]; if (Math.hypot(q[0] - p.x, q[1] - p.y) < 260) S.add(i); emp.push([Math.hypot(q[0] - G.shrine.x, q[1] - G.shrine.y), i]); } emp.sort((a, b) => a[0] - b[0]); for (const e of emp.slice(0, 5)) S.add(e[1]); G.__psT = G.t; G.__ps = S; return S; }
function ocMine() { return G.turrets.filter(t => !t.free).length; }   /* OC4-help 무료 망루 빼고 셈 */
function ocNeed() { return !!G && G.phase === 'day' && (G.ch === 1 && !G.nm && !(G.cfg && (G.cfg.act || (G.cfg.mode && G.cfg.mode !== 'adventure'))) && window.JZMeta && JZMeta.save && (JZMeta.save().plays | 0) <= 1) && ((G.night | 0) === 0 ? ocMine() === 0 : (G.night | 0) === 1 && ocMine() <= 1); }
function ocPad() { let bi = -1, bd = 1e9; for (let i = 0; i < PADS.length; i++) { if (G.turrets.some(t => t.pad === i) || (G.ruins && G.ruins.some(r => r.pad === i))) continue; /* RPR1-ocpad */ const q = PADS[i], dd = Math.hypot(q[0] - G.shrine.x, q[1] - G.shrine.y) * 0.6 + Math.hypot(q[0] - G.player.x, q[1] - G.player.y); if (dd < bd) { bd = dd; bi = i; } } return bi; }
function padMinCost() { if (G.__pmcT === G.t) return G.__pmc; let m = 1e9; for (const k in TUR) { if (D.tUnlocked && !D.tUnlocked(k, G.ch, G.nm)) continue; if (buildBlock(k)) continue; if (TUR[k].cost < m) m = TUR[k].cost; } G.__pmcT = G.t; G.__pmc = m; return G.__pmc; } /* PLT1b 막힌 건물 제외, 없으면 못 지음 */
/* UI4-fn 전체 느낌 4단계 함수 */
function ui4NightBar(N) { const k = Math.max(0, Math.min(1, (G.time || 0) / N.dur)), x = 62, y = 118, w = 70, h = 14; /* 초승달 */ circle(40, 127, 11); ctx.fillStyle = '#F5B731'; ctx.fill(); circle(45, 123, 9.5); ctx.fillStyle = 'rgba(10,14,18,1)'; ctx.fill();
  rrPath(x, y, w, h, 7); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill(); if (k > 0) { rrPath(x, y, Math.max(h, w * k), h, 7); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe08a'); g.addColorStop(1, '#d89a10'); ctx.fillStyle = g; ctx.fill(); }
  rrPath(x, y, w, h, 7); ctx.strokeStyle = k > 0.85 ? 'rgba(255,230,140,' + (0.6 + 0.4 * Math.sin((G.t || 0) * 8)) + ')' : 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.stroke(); }
function ui4Cards() { try { ovLevel.__ui4b = 0; const tip0 = document.getElementById('ui4tip'); if (tip0) tip0.remove(); const cs = [...cards.querySelectorAll('.card')];
  const tip = b => { let t = document.getElementById('ui4tip'); if (t) t.remove(); t = document.createElement('div'); t.id = 'ui4tip'; const q = sel => { const e = b.querySelector(sel); return e ? e.textContent.trim() : ''; }; const hn = q('.hlink .hn'), hd = q('.hlink .hd');
    t.innerHTML = '<b></b><p class="d"></p>' + (q('.link') ? '<p class="l"></p>' : '') + (hn ? '<p class="h"></p>' : ''); { const nn = b.querySelector('.n'), cl = nn ? nn.cloneNode(true) : null; if (cl) cl.querySelectorAll('.el,em').forEach(x => x.remove()); t.querySelector('b').textContent = cl ? cl.textContent.trim() : ''; } t.querySelector('.d').textContent = q('.d'); if (q('.link')) t.querySelector('.l').textContent = q('.link'); if (hn) t.querySelector('.h').textContent = hn + ' · ' + hd.replace(/^◆\s*/, '');
    ovLevel.appendChild(t); const off = ev => { if (ev && ev.target && ev.target.closest && ev.target.closest('.ui4i')) return; t.remove(); removeEventListener('pointerdown', off, true); }; setTimeout(() => addEventListener('pointerdown', off, true), 30); };
  cs.forEach((b, i) => { b.classList.add('ui4c'); b.style.animationDelay = (i * 0.06).toFixed(2) + 's';
    const hl = b.querySelector('.hlink'), lk = b.querySelector('.link'); if (hl || lk) { const bd = document.createElement('i'); bd.className = 'ui4bd' + (hl ? '' : ' evo'); const hf = hl && hl.querySelector('.hf'); if (hf) bd.style.backgroundImage = 'url(' + hf.getAttribute('src') + ')'; else bd.textContent = '⇧'; (b.querySelector('.ic') || b).appendChild(bd); }
    const ib = document.createElement('i'); ib.className = 'ui4i'; ib.textContent = 'i'; b.appendChild(ib);
    let lpT = 0; const lpEnd = () => { clearTimeout(lpT); }; b.addEventListener('pointerdown', () => { clearTimeout(lpT); lpT = setTimeout(() => { b.__ui4lp = 1; tip(b); }, 450); }); b.addEventListener('pointerup', lpEnd); b.addEventListener('pointerleave', lpEnd); b.addEventListener('pointercancel', lpEnd);
    b.addEventListener('click', ev => { if (b.__ui4go) return; ev.stopImmediatePropagation(); ev.preventDefault(); if (ev.target && ev.target.closest && ev.target.closest('.ui4i')) { tip(b); return; } if (b.__ui4lp) { b.__ui4lp = 0; return; } if (ovLevel.__ui4b) return; ovLevel.__ui4b = 1; const t = document.getElementById('ui4tip'); if (t) t.remove(); cs.forEach(o => o.classList.add(o === b ? 'ui4pick' : 'ui4dim')); setTimeout(() => { ovLevel.__ui4b = 0; b.__ui4go = 1; b.click(); }, 240); }, true); });
} catch (e) { console.warn('ui4Cards', e); } }
let HUDCV = null, HUDT = 0;   /* LAG8-hud */
function drawHUD(...a) { const live = !G || G.banner || G.title || (G.C && (G.C.rule === 'mirror' || G.C.rule === 'sandstorm')) || G.phase !== 'night'; if (live) { HUDT = 0; return __kzT('drawHUD', drawHUD__k, this, a); } const nw = performance.now(); if (!HUDCV || HUDCV.width !== cv.width || HUDCV.height !== cv.height) { HUDCV = document.createElement('canvas'); HUDCV.width = cv.width; HUDCV.height = cv.height; HUDT = 0; } const mc = ctx; if (nw - HUDT > 66 && (!PF2('hud') || FRN9 - PF2HF >= (PF2L() >= 2 ? 6 : PF2L() >= 1 ? 4 : G.low ? 3 : 1) || nw - HUDT > 600)) { HUDT = nw; PF2HF = FRN9; /* PERF2-hud 밤 HUD 다시 그리기: 0.066초마다 + 원활 모드는 3프레임(가볍게 2단계 4·3단계 6프레임)에 한 번(느린 폰에서 매 프레임 다시 그리던 것), 길어도 0.6초 */ const hc = HUDCV.getContext('2d'); hc.setTransform(1, 0, 0, 1, 0, 0); hc.clearRect(0, 0, HUDCV.width, HUDCV.height); hc.setTransform(mc.getTransform()); ctx = hc; try { __kzT('drawHUD', drawHUD__k, this, a); } finally { ctx = mc; } } mc.save(); mc.setTransform(1, 0, 0, 1, 0, 0); mc.drawImage(HUDCV, 0, 0); mc.restore(); } /* LAG6-sec */ function drawHUD__k(day) {
  const p = G.player;
  /* 상단 어둡게 */
  const tg = ctx.createLinearGradient(0, 0, 0, 200); tg.addColorStop(0, 'rgba(6,8,12,.6)'); tg.addColorStop(1, 'rgba(6,8,12,0)'); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, 200);
  ctx.save(); ctx.translate(UI4.dx, UI4.t); /* UI4-hud 위쪽 HUD: 안전 영역 아래 */
  /* 일시정지 */
  /* MR1 거울 테두리 */ if (G.C && G.C.rule === 'mirror' && (G.mirT > 0 || G.mirWarn) && !G.low) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const cw = ctx.canvas.width, chh = ctx.canvas.height, lw = Math.max(14, cw * 0.04), al = G.mirT > 0 ? 0.8 + 0.2 * Math.sin(G.t * 9) : 0.35 + 0.3 * Math.sin(G.t * 16); const gr = ctx.createLinearGradient(0, 0, cw, chh); gr.addColorStop(0, 'rgba(230,240,255,' + al + ')'); gr.addColorStop(0.5, 'rgba(160,190,230,' + al * 0.6 + ')'); gr.addColorStop(1, 'rgba(240,245,255,' + al + ')'); ctx.strokeStyle = gr; ctx.lineWidth = lw; ctx.strokeRect(lw / 2, lw / 2, cw - lw, chh - lw); if (G.mirT > 0) { ctx.globalAlpha = 0.18; ctx.fillStyle = '#eef6ff'; const sx = ((G.t * 420) % (cw * 1.6)) - cw * 0.3; ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + cw * 0.12, 0); ctx.lineTo(sx - cw * 0.18, chh); ctx.lineTo(sx - cw * 0.3, chh); ctx.closePath(); ctx.fill(); } ctx.restore(); }
if (G.C && G.C.rule === 'sandstorm') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const cw = ctx.canvas.width, chh = ctx.canvas.height, gr = ctx.createRadialGradient(cw / 2, chh * 0.55, Math.min(cw, chh) * 0.2, cw / 2, chh * 0.55, Math.max(cw, chh) * 0.6); gr.addColorStop(0, 'rgba(214,170,100,0)'); gr.addColorStop(1, 'rgba(196,150,80,0.8)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, chh); ctx.globalAlpha = 0.2; ctx.fillStyle = '#e8c890'; for (let i = 0; i < 46; i++) { const yy = (i * 97 + G.t * 240) % chh, xx = ((i * 211 + G.t * 560) % (cw + 200)) - 100; ctx.fillRect(xx, yy, 110, 2); } ctx.restore(); }   /* 5막 모래폭풍: 시야 가림 + 처용 이동 0.8배 */
  tealBtn(20, 22, 66, 62); ctx.fillStyle = '#123a3a'; ctx.fillRect(41, 38, 8, 28); ctx.fillRect(57, 38, 8, 28); UI.pause = [20, 22, 66, 66];
  /* 경험치 막대 */
  panel(104, 34, 440, 40, 10, 'rgba(10,14,18,.88)', '#05080a');
  const xk = Math.min(1, p.xp / xpNeed(p.lv)); if (xk > 0) { rrPath(108, 38, Math.max(16, 432 * xk), 32, 8); const gr = ctx.createLinearGradient(0, 38, 0, 70); gr.addColorStop(0, '#9cf0e2'); gr.addColorStop(1, '#3aa89e'); ctx.fillStyle = gr; ctx.fill(); }
  panel(280, 8, 88, 32, 10, '#0e1418', null); txt('Lv.' + p.lv, 324, 25, 24 /* UI2-lv */, '#fff', 'center', false);
  /* 엽전 */
  circle(580, 54, 18); const cg = ctx.createRadialGradient(574, 48, 2, 580, 54, 18); cg.addColorStop(0, '#fff3b0'); cg.addColorStop(1, '#d89a10'); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = '#7a5208'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#7a5208'; ctx.fillRect(575, 49, 10, 10);
  txt(String(G.gold), 610, 55, 28, '#fff', 'left');
  /* 둘째 줄: 시간, 웨이브 줄 */
  panel(20, 104, 120, 46, 10, 'rgba(10,14,18,.8)', null);
  const N = curN();
  let ts = day ? '준비' : '00:00';
  if (isNight() || G.phase === 'level') { const left = Math.max(0, Math.ceil(N.dur - G.time)); ts = G.time > N.dur && G.bossRef && !G.bossRef.dead ? '격파!' : '0' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); }
  if (!day && N && N.dur && ts !== '격파!') ui4NightBar(N); else { txt(ts, 80, 125, 28, day ? '#ffe3a0' : '#fff', 'center', false); ui2NightBar(N, day); } /* UI4-nb 밤엔 숫자 시계 대신 밤 진행 막대 */ /* UI2-tm 밤 진행 막대 */
  const EN1 = !!(G.cfg && G.cfg.en && G.mode === 'endless'), n = EN1 ? 1 : G.nights.length, gap = 64, x0 = EN1 ? 500 : 360 - (n - 1) * gap / 2 + 30;   /* MD2-hudbar 무한의 밤은 밤 줄 대신 한 칸 */
  if (EN1) mdHud(x0); else { panel(x0 - 44, 102, (n - 1) * gap + 88, 52, 26, 'rgba(10,14,18,.75)', null);
  for (let i = 0; i < n; i++) {
    const x = x0 + i * gap, cur = i === G.night, done = i < G.night;
    if (i) { ctx.fillStyle = done || cur ? '#ffd46a' : 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.moveTo(x - gap / 2 - 5, 122); ctx.lineTo(x - gap / 2 + 5, 128); ctx.lineTo(x - gap / 2 - 5, 134); ctx.fill(); }
    waveIcon(G.nights[i].kind, x, 128, cur ? 19 : 15, cur, done);
    txt(String(i + 1), x + 12, 144, 20 /* UI2-wv */, '#fff', 'center');
    if (cur) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 8, 96); ctx.lineTo(x + 8, 96); ctx.lineTo(x, 106); ctx.fill(); }
  }
  } /*MD2-hud2*/
  /* 이번 밤 일반 몹 얼굴 미리보기(사용자 11-28: 밤마다 한두 종류) */
  if (ui2Info(day)) /* UI2-h1 밤엔 숨김 */ { const NN = G.nights[Math.min(G.night, n - 1)], mobs = NN ? [NN.base].concat(Object.entries(NN.mix || {}).filter(q => q[1] >= 0.1).map(q => q[0])).filter((t, i, s) => t && s.indexOf(t) === i && D.EN[t]).slice(0, n >= 7 ? 2 : 3) : []; const px0 = x0 + (n - 1) * gap + 62;
    mobs.forEach((t, j) => { const px = px0 + j * 38; circle(px, 128, 17); ctx.fillStyle = 'rgba(40,46,56,.95)'; ctx.fill(); ctx.save(); circle(px, 128, 16); ctx.clip(); drawSprite((D.EN[t] && D.EN[t].spr) || t, px, 178, { h: 62, dir: dir8(Math.PI / 2), t: 0 }); ctx.restore(); circle(px, 128, 17); ctx.strokeStyle = j ? 'rgba(255,255,255,.45)' : '#ffd46a'; ctx.lineWidth = 2; ctx.stroke(); }); }
  /* 챕터 이름 */
  /* 정보칩: 1줄 장 이름, 2줄 약점 원소 + 목표 진행 (예전 배지 4~5개를 합침) */
  if (ui2Info(day)) /* UI2-h2 장 이름·약점 칩은 낮·밤 시작 4초·목표 위험 때만 */ { const nm = (G.C.gn || G.ch) + '. ' + G.C.name + (G.mode !== 'adventure' ? ' · ' + ({ challenge: '극한 도전', endless: G.cfg && G.cfg.en ? mdTx('en', '무한의 밤') : '무한 방어선', daily: mdTx('dc', '오늘의 도전') /*MD1-hud*/, gold: '엽전 던전', xp: '경험치 던전', boss: '우두머리 토벌', dungeon: (window.IS_EN ? 'Plague Cavern' : '역병 굴 탐험') }[G.mode] || '') : ''); ctx.font = '800 20px ' + FONT; const w1 = Math.min(340, ctx.measureText(nm).width + 22); panel(20, 158, w1, 32, 14, 'rgba(10,14,18,.5)', null); txt(nm, 31, 174, 20 /* UI2-h2f */, '#ffe3a0', 'left', false);
    const E = G.chEl && G.chEl.k > 0 && D.EL[G.chEl.el] ? D.EL[G.chEl.el] : null, os = G.obj && !day ? String(objText()).replace(/^목표\s*·\s*/, '') : ''; if (E || os) { const es = E ? E.n + ' +' + Math.round(G.chEl.k * 100) + '%' : ''; ctx.font = '800 14px ' + FONT; const we = E ? ctx.measureText(es).width + 30 : 0, wo = os ? Math.min(300, ctx.measureText(os).width + 16) : 0; const warn = G.obj && (G.obj.enr || (G.obj.beacon && G.obj.beacon.hp < G.obj.beacon.max * 0.3)); panel(20, 194, we + wo + (E && os ? 6 : 0) + 4, 26, 13, 'rgba(10,14,18,.5)', warn ? '#ff5a3a' : null); let xx = 24; if (E) { circle(xx + 11, 207, 7); ctx.fillStyle = E.c; ctx.fill(); txt(es, xx + 22, 207, 14, '#fff', 'left', false); xx += we + 6; } if (os) { let s3 = os; while (s3.length > 4 && ctx.measureText(s3).width > 290) s3 = s3.slice(0, -2); if (s3 !== os) s3 += '…'; txt(s3, xx + 4, 207, 14, warn ? '#ff9a7a' : '#ffe3a0', 'left', false); } } }
  if (G.missions) G.missions.forEach((m, i) => { const ok = m.ok(); panel(20, 264 + i * 34, 300, 30, 8, 'rgba(10,14,18,.6)', null); txt((ok ? '★ ' : '☆ ') + m.n, 30, 279 + i * 34, 20 /* UI2-ms */, ok ? '#ffd84a' : '#ddd', 'left', false); });
  /* 오른쪽: 동료 얼굴, 가진 기술 */
  let ry = 210;
  for (const c of (ui2Comps(day) ? G.comps : [])) { /* UI2-h3 밤엔 아래 영웅 단추와 겹치는 얼굴 칸 뺌 */
    panel(626, ry - 34, 76, 76, 14, '#2a1e18', '#ffcf6a');
    ctx.save(); rrPath(629, ry - 31, 70, 70, 12); ctx.clip(); const C = COMP[c.id]; ctx.fillStyle = 'rgba(' + C.col + ',.35)'; ctx.fillRect(626, ry - 34, 76, 76); if (PORT[c.id]) { const im = PORT[c.id], s = 76 / Math.min(im.width, im.height); ctx.drawImage(im, 664 - im.width * s / 2, ry - 34, im.width * s, im.height * s); } else drawSprite(C.spr, 664, ry + 44, { h: 92 }); ctx.restore(); if (!c.active) { panel(626, ry - 34, 76, 76, 14, 'rgba(0,0,0,.6)', null); txt('본부 2', 664, ry + 4, 20 /* UI2-hq */, '#ffe08a', 'center', false); }
    ry += 88;
  }
  const own = Object.keys(G.sk).filter(k => SKILLS.find(s => s.id === k).kind === 'atk');
  for (const id of own) {
    { const im = G.evo && G.evo[id] ? (SKI['ev_' + id] || SKI[id]) : SKI[id]; if (im) { ctx.save(); rrPath(632, ry - 32, 64, 64, 14); ctx.clip(); const s = Math.max(64 / im.width, 64 / im.height); ctx.drawImage(im, 664 - im.width * s / 2, ry - im.height * s / 2, im.width * s, im.height * s); ctx.restore(); rrPath(632, ry - 32, 64, 64, 14); ctx.strokeStyle = G.evo && G.evo[id] ? '#ffd34a' : '#c9a24a'; ctx.lineWidth = G.evo && G.evo[id] ? 4 : 2.5; ctx.stroke(); } else ctx.drawImage(skillIcon(id, 64), 632, ry - 32, 64, 64); }
    /* 기술 쿨타임(사용자 11-26): 남은 시간 원형 가림 + 초 표시, 준비되면 반짝 */ { G.skMx = G.skMx || {}; G.skLast = G.skLast || {}; const tq = G.skT[id] || 0; if (tq > 0.5 && tq > (G.skLast[id] || 0) + 0.15) G.skMx[id] = tq; G.skLast[id] = tq; const mq = G.skMx[id] || 0; if (tq > 0.05 && mq > 0) { const fq = Math.min(1, tq / mq); ctx.save(); rrPath(632, ry - 32, 64, 64, 14); ctx.clip(); ctx.beginPath(); ctx.moveTo(664, ry); ctx.arc(664, ry, 62, -Math.PI / 2, -Math.PI / 2 + TAU * fq); ctx.closePath(); ctx.fillStyle = 'rgba(0,0,0,.58)'; ctx.fill(); ctx.restore(); ctx.font = '900 24px ' + FONT; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#0c1416'; const sq = tq >= 1 ? String(Math.ceil(tq)) : ''; /* UI2-cd 소수 대신 덮개만 */ ctx.strokeText(sq, 664, ry + 9); ctx.fillStyle = '#fff'; ctx.fillText(sq, 664, ry + 9); } else if (mq > 0) { rrPath(632, ry - 32, 64, 64, 14); ctx.strokeStyle = 'rgba(255,236,140,' + (0.45 + 0.4 * Math.sin(G.t * 7)) + ')'; ctx.lineWidth = 4; ctx.stroke(); } }
    circle(690, ry + 22, 13); ctx.fillStyle = '#123a3a'; ctx.fill(); ctx.strokeStyle = '#9ef0e0'; ctx.lineWidth = 2; ctx.stroke(); txt(String(G.sk[id]), 690, ry + 23, 20 /* UI2-skl */, '#fff', 'center', false);
    ry += 74;
  }
  /* 우두머리 체력 */
  const boss = G.bossRef && !G.bossRef.dead ? G.bossRef : null;
  if (boss) {
    ctx.save(); ctx.translate(0, 30); /* UG1-bb 우두머리 띠가 왼쪽 위 장 정보 칸을 가리지 않게 */
    panel(90, 202, 540, 66, 14, 'rgba(10,6,8,.9)', '#8a1a1a');
    waveIcon('boss', 122, 236, 26, false, false);
    { const bE = boss.el && D.EL[boss.el], wk = bE && D.elVs ? Object.keys(D.EL).find(k => D.elVs(k, boss.el) > 1) : null, wE = wk && D.EL[wk]; txt((bE ? (bE.i || '') + ' ' : '') + (boss.nemName || EN[boss.type].n) + (boss.enr ? (window.IS_EN ? ' · Enraged' : ' · 분노') : ''), 372, 220, 28 /* UI2-bn */, boss.enr ? '#ff7a5a' : '#ffcfb0', 'center'); if (wE) txt((window.IS_EN ? 'Weak to ' : '약점: ') + (wE.i || '') + (window.IS_EN ? ({ fire: 'Fire', thunder: 'Lightning', ice: 'Water', qi: 'Light', metal: 'Metal', wind: 'Wind', dark: 'Underworld', nature: 'Nature' }[wk] || wk) : wE.n), 372, 288, 20 /* UI2-bw */, '#ffd890', 'center'); }   /* 보스 이름 옆 계열·약점(사용자 11-30) */
    hpBar(156, 238, 452, 20, boss.hp / boss.max, boss.hp < boss.max * 0.5 ? '#ff3a1a' : '#e8322a'); ctx.restore(); /* UG1-bb2 */
  }
  td1Prev(); /* TD1-pv 다음 밤 미리보기 */ ctx.restore(); ctx.save(); ctx.translate(UI4.dx, UI4.b); /* UI4-hud2 아래 단추: 화면 아래 끝(안전 영역 위) */
  if (isNight() || G.phase === 'level') {
    /* 큰 기술 */
    const ux = 606, uy = 1084, us = 96;
    rrPath(ux, uy + 5, us, us, us / 2); ctx.fillStyle = '#1a0e08'; ctx.fill();
    rrPath(ux, uy, us, us, us / 2); const ug = ctx.createLinearGradient(0, uy, 0, uy + us); ug.addColorStop(0, '#ff8a4a'); ug.addColorStop(1, '#8a1a10'); ctx.fillStyle = ug; ctx.fill(); ctx.strokeStyle = G.ult <= 0 ? '#ffe9a0' : '#2a1208'; ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); rrPath(ux + 4, uy + 4, us - 8, us - 8, (us - 8) / 2); ctx.clip(); drawSprite(G.pkey || 'player', ux + us / 2, uy + us + 34, { h: 134 });
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + G.t; ctx.strokeStyle = 'rgba(255,220,140,.25)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(ux + us / 2, uy + us / 2); ctx.lineTo(ux + us / 2 + Math.cos(a) * 120, uy + us / 2 + Math.sin(a) * 120); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over';
    if (G.ult > 0) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(ux, uy, us, us * (G.ult / G.ultMax)); ctx.restore(); txt(String(Math.ceil(G.ult)), ux + us / 2, uy + us / 2, 41 /* UI2-ult */, '#fff'); }
    else { ctx.restore(); const a = 0.5 + 0.5 * Math.sin(G.t * 6); rrPath(ux - 4, uy - 4, us + 8, us + 8, (us + 8) / 2); ctx.strokeStyle = 'rgba(255,230,140,' + a + ')'; ctx.lineWidth = 5; ctx.stroke(); }
    UI.ult = [ux, uy, us, us]; bpHud(); /* BP1 */ td1Hud(); /* TD1-hud */
    /* 동료 기술 */
    UI.cults = []; /* 출전 영웅마다 궁극기 단추(사용자 11-29: 처용 + 영웅 2명 = 3개) */
    for (let hi = 0; hi < Math.min(2, G.comps.length); hi++) {
      const HC = G.comps[hi], hcd = HC.cult == null ? 18 : HC.cult, cx = 624, cy = 990 - hi * 92, cs = 72, C = COMP[HC.id];
      rrPath(cx, cy + 4, cs, cs, cs / 2); ctx.fillStyle = '#10141a'; ctx.fill();
      rrPath(cx, cy, cs, cs, cs / 2); const cg2 = ctx.createLinearGradient(0, cy, 0, cy + cs); cg2.addColorStop(0, 'rgb(' + C.col + ')'); cg2.addColorStop(1, '#2a2a40'); ctx.fillStyle = cg2; ctx.fill(); ctx.strokeStyle = hcd <= 0 ? '#ffe9a0' : '#101018'; ctx.lineWidth = 4; ctx.stroke();
      ctx.save(); rrPath(cx + 3, cy + 3, cs - 6, cs - 6, (cs - 6) / 2); ctx.clip(); if (PORT[HC.id]) { const im = PORT[HC.id], s = cs / Math.min(im.width, im.height); ctx.drawImage(im, cx + cs / 2 - im.width * s / 2, cy, im.width * s, im.height * s); } else drawSprite(C.spr, cx + cs / 2, cy + cs + 30, { h: 130 });
      if (hcd > 0) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(cx, cy, cs, cs * Math.min(1, hcd / G.cultMax)); }
      ctx.restore();
      if (hcd > 0) txt(String(Math.ceil(hcd)), cx + cs / 2, cy + cs / 2, 33 /* UI2-cul */, '#fff');
      if (hcd <= 0 && HC.active) { const a = 0.5 + 0.5 * Math.sin(G.t * 6 + hi); rrPath(cx - 4, cy - 4, cs + 8, cs + 8, (cs + 8) / 2); ctx.strokeStyle = 'rgba(255,230,140,' + a + ')'; ctx.lineWidth = 4; ctx.stroke(); }
      hhpPort(HC, cx, cy, cs); /* HHP1 초상 회색·부활 원 */ UI.cults.push({ r: [cx, cy, cs, cs], id: HC.id }); if (hi === 0) UI.cult = [cx, cy, cs, cs];
    }
    if (!G.comps.length) UI.cult = null;
    /* 자동 */
    rrPath(616, 1196, 90, 54, 14); ctx.fillStyle = G.auto ? '#4cb8b0' : 'rgba(20,30,34,.85)'; ctx.fill(); ctx.strokeStyle = '#9ef0e0'; ctx.lineWidth = 3; ctx.stroke();
    txt('자동', 661, 1223, 24 /* UI2-au */, G.auto ? '#082020' : '#9ef0e0', 'center', false);
    UI.auto = [616, 1196, 90, 54];
    rrPath(516, 1196, 90, 54, 14); ctx.fillStyle = G.speed2 ? '#ffb03a' : 'rgba(20,30,34,.85)'; ctx.fill(); ctx.strokeStyle = '#ffd88a'; ctx.lineWidth = 3; ctx.stroke(); txt('x2', 561, 1223, 24, G.speed2 ? '#3a1a00' : '#ffd88a', 'center', false); UI.spd = [516, 1196, 90, 54];
    UI.low = null; /* 원활 모드는 일시정지 메뉴에서 */
  /* 약점 배지 → 정보칩으로 옮김 */
  /* 목표 배지 → 정보칩으로 옮김 */
  if (false && G.crisisT > 0 && !day) { /* UI2-cr 글자 대신 붉은 가장자리(이미 있음)만 */ const a = Math.min(1, G.crisisT * 1.5), sc = 1 + 0.06 * Math.sin(G.t * 12); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 330); ctx.scale(sc, sc); txt('사당이 위험하다!', 0, 0, 52, '#ff5a46', 'center', '#2a0606', 10); ctx.restore(); }
  } else { UI.ult = UI.cult = UI.auto = UI.spd = UI.low = null; UI.td1 = null; /* TD1-hud2 */ }
  ctx.restore(); /* UI4-hud3 */
  /* 낮 안내 */
  if (day && (!G.turrets.length || ocNeed())) {   /* OC4-txt */
    panel(200, 228, 320, 32, 16, 'rgba(10,14,18,.6)', null);
    txt('빈 자리로 걸어가 시설을 세우세요', 360, 244, 16, '#ffe3a0', 'center', false);
  }
  if (day && ocNeed()) { /* OC4-edge 빈 자리 방향 안내 */ const bi = ocPad(); if (bi >= 0) { const q = PADS[bi], sx = (q[0] - camX) * zoom, sy = (q[1] - 40 - camY) * zoom, m = 46, inS = sx > m && sx < W - m && sy > 290 && sy < VH - 260; const t = G.t;
      if (!inS) { const px = (G.player.x - camX) * zoom, py = (G.player.y - camY) * zoom, a = Math.atan2(sy - py, sx - px); const ex = clamp(px + Math.cos(a) * 1e4, m, W - m), ey0 = clamp(py + Math.sin(a) * 1e4, 300, VH - 270); const kx = Math.abs(Math.cos(a)) > 1e-3 ? ((Math.cos(a) > 0 ? W - m : m) - px) / Math.cos(a) : 1e9, ky = Math.abs(Math.sin(a)) > 1e-3 ? ((Math.sin(a) > 0 ? VH - 270 : 300) - py) / Math.sin(a) : 1e9, kk = Math.max(0, Math.min(kx, ky)); const ax = clamp(px + Math.cos(a) * kk, m, W - m), ay = clamp(py + Math.sin(a) * kk, 300, VH - 270), bob = Math.sin(t * 6) * 8;
        ctx.save(); ctx.translate(ax - Math.cos(a) * bob, ay - Math.sin(a) * bob); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-10, -24); ctx.lineTo(-2, 0); ctx.lineTo(-10, 24); ctx.closePath(); ctx.fillStyle = '#ffd84a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#5a3a08'; ctx.stroke(); ctx.restore(); }
      else if (G.gold >= padMinCost() && G.nearPad !== bi) { const bob = Math.abs(Math.sin(t * 5)) * 16; ctx.save(); ctx.font = '54px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = 0.95; ctx.fillText('👇', sx, sy - 40 - bob); ctx.restore(); panel(sx - 74, sy - 112 - bob, 148, 30, 14, 'rgba(10,14,18,.7)', null); txt(window.IS_EN ? 'Build here' : '여기에 세우세요', sx, sy - 97 - bob, 15, '#ffe3a0', 'center', false); }
      const bb = document.querySelector('#buildPanel .bbtn.big'); if (bb) bb.style.animation = G.nearPad >= 0 ? 'ocBtnGlow 0.8s ease-in-out infinite' : ''; if (!document.getElementById('ocBtnCss')) { const st = document.createElement('style'); st.id = 'ocBtnCss'; st.textContent = '@keyframes ocBtnGlow{0%,100%{box-shadow:0 0 0 0 rgba(255,220,80,.0);transform:scale(1)}50%{box-shadow:0 0 22px 8px rgba(255,220,80,.9);transform:scale(1.06)}}'; document.head.appendChild(st); } } }
  else { const bb = document.querySelector('#buildPanel .bbtn.big'); if (bb && bb.style.animation) bb.style.animation = ''; }
  /* 말풍선 */
  /* 알림 한 줄 (예전 큰 말풍선 대신) */
  ctx.save(); ctx.translate(UI4.dx, UI4.b); /* UI4-bub */ if (G.bubble) { const a = Math.min(1, G.bubble.t * 3); ctx.globalAlpha = a; ctx.font = '800 17px ' + FONT; const s0 = (window.JZL && window.JZL !== 'ko' && window.JZtr) ? String(window.JZtr(String(G.bubble.s))) : String(G.bubble.s); /* FB1-bub 번역한 뒤에 자름(한국어를 먼저 자르면 '추…' 같은 조각이 사전에 없어 그대로 나옴) */ let s = s0; while (s.length > 6 && ctx.measureText(s).width > 470) s = s.slice(0, -2); if (s !== s0) s += '…'; const bw = ctx.measureText(s).width + (G.comps.length ? 58 : 34), bx = Math.max(16, 300 - bw / 2); panel(bx, 1016, bw, 34, 17, 'rgba(10,14,18,.78)', 'rgba(255,211,107,.55)'); let tx = bx + 17; if (G.comps.length) { if (!drawPort((G.bubble.who && COMP[G.bubble.who] ? G.bubble.who : G.comps[0].id), bx + 19, 1033, 13, '#fff')) { circle(bx + 19, 1033, 12); ctx.fillStyle = 'rgba(' + COMP[G.comps[0].id].col + ',.9)'; ctx.fill(); } tx = bx + 38; } txt(s, tx, 1033, 17, '#fff6e0', 'left', false); ctx.globalAlpha = 1; }
  ctx.restore(); /* UI4-bub2 */ if (false) {
    const a = Math.min(1, G.bubble.t * 3), C = COMP[G.comps[0].id]; ctx.globalAlpha = a;
    panel(24, 1010, 100, 100, 50, 'rgba(' + C.col + ',.9)', '#fff'); if (!drawPort(G.comps[0].id, 74, 1060, 46, '#fff')) { ctx.save(); circle(74, 1060, 46); ctx.clip(); drawSprite(C.spr, 74, 1130, { h: 120 }); ctx.restore(); }
    /* 긴 말은 상자 안에서 줄을 바꾼다 (최대 3줄) */
    const BW = 470, fs0 = 22; ctx.font = '800 ' + fs0 + 'px ' + FONT; const words = String(G.bubble.s).split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > BW - 36 && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); if (lines.length > 3) { lines.length = 3; lines[2] += '…'; }
    const BH = 26 + lines.length * 28, by0 = 1060 - BH / 2;
    panel(120, by0, BW, BH, 16, '#fffaf0', '#3a2a1a'); ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.moveTo(122, 1050); ctx.lineTo(104, 1062); ctx.lineTo(122, 1066); ctx.fill();
    lines.forEach((l, i) => txt(l, 120 + BW / 2, by0 + 27 + i * 28, fs0, '#2a1a10', 'center', false));
    ctx.globalAlpha = 1;
  }
  /* 경고 띠 */
  if (G.bossDim > 0) { const a = Math.min(1, G.bossDim) * 0.38; ctx.fillStyle = 'rgba(10,0,0,' + a + ')'; ctx.fillRect(0, 0, W, VH); }
  if (G.nemVig > 0) { const a = Math.min(1, G.nemVig / 1.2), vg = ctx.createRadialGradient(W / 2, VH / 2, VH * 0.28, W / 2, VH / 2, VH * 0.72); vg.addColorStop(0, 'rgba(80,0,120,0)'); vg.addColorStop(1, 'rgba(110,20,170,' + 0.7 * a + ')'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, VH); }
  if (G.banner && ui2On('b')) {   /* BN2 위쪽 얇은 띠 */ /* UI2-b */
    const B = G.banner, t0 = B.t0 || B.t, age = t0 - B.t, slide = Math.min(1, age * 6), a = Math.min(1, B.t * 4), by = ui2Y() /* UI2-by */, bw = 612;
    ctx.globalAlpha = a * Math.min(1, 0.3 + slide); ctx.save(); /* UI2-sl 옆에서 밀어 넣기(이동) 대신 서서히 나타남 — 화면 고정 글자가 머리 위 글자 시험(o)에 잡히던 것 */
    const col = B.kind === 'boss' ? '150,18,18' : B.kind === 'win' ? '170,120,20' : '170,80,10';
    const bg = ctx.createLinearGradient(0, 0, bw, 0); bg.addColorStop(0, 'rgba(' + col + ',0)'); bg.addColorStop(0.12, 'rgba(' + col + ',.8)'); bg.addColorStop(0.88, 'rgba(' + col + ',.8)'); bg.addColorStop(1, 'rgba(' + col + ',0)');
    ctx.fillStyle = bg; ctx.fillRect(0, by - 24, bw, 48);
    ctx.fillStyle = 'rgba(255,230,160,.6)'; ctx.fillRect(40, by - 25, bw - 80, 2); ctx.fillRect(40, by + 23, bw - 80, 2);
    txt(bnFit((B.kind === 'boss' ? '⚠ ' : '') + B.s, 26, bw - 90), bw / 2, by + 1, 26, '#fff6d8', 'center', '#2a0a00', 6);
    if (B.sub) txt(bnFit(B.sub, 20, bw - 60), bw / 2, by + 40, 20 /* UI2-bsub */, '#ffe9c0', 'center', '#200800', 4);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  drawBnToast(); drawUltNames();
  /* 큰 제목 */
  if (G.title && ui2Title()) { /* UI2-t 끝 화면만 큰 제목, 나머지는 위쪽 띠 */
    const T = G.title, age = (T.big ? 2.4 : 2.2) - T.t, sc = age < 0.2 ? 1.6 - age / 0.2 * 0.6 : 1, a = Math.min(1, T.t * 2.5);
    ctx.globalAlpha = a; ctx.save(); ctx.translate(W / 2, 330); ctx.scale(sc, sc); /* BN2 */
    const tb = ctx.createLinearGradient(-W / 2, 0, W / 2, 0); tb.addColorStop(0, 'rgba(0,0,0,0)'); tb.addColorStop(0.5, 'rgba(0,0,0,.55)'); tb.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = tb; ctx.fillRect(-W / 2, -46, W, 92);
    { let fsz = T.big ? 56 : 42; ctx.font = '900 ' + fsz + 'px ' + FONT; const mw = ctx.measureText(T.s).width; if (mw > W - 60) fsz = Math.floor(fsz * (W - 60) / mw);
      txt(T.s, 0, -10, fsz, T.big ? (G.phase === 'win' ? '#ffe070' : '#ff8a7a') : (G.nm && /악몽/.test(T.s) ? '#ff8a7a' : '#ffffff'), 'center', '#1a0e06', 10); }
    if (T.sub) { /* 부제: ' · 약점'은 둘째 줄로, 폭이 넘치면 글씨를 줄인다 */ const parts = String(T.sub).split(' · 약점 '), L = [parts[0]].concat(parts[1] ? ['약점 ' + parts[1]] : []); L.forEach((s, i) => { let fz = 19; ctx.font = '900 ' + fz + 'px ' + FONT; while (fz > 15 && ctx.measureText(s).width > 640) { fz -= 1; ctx.font = '900 ' + fz + 'px ' + FONT; } txt(s, 0, 34 + i * 24, fz, i ? '#9ff0ff' : '#ffe3a0', 'center'); }); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  /* 영웅 컷인 */
  if (G.cutin) {
    const c = G.cutin, k = 1 - c.t / c.life, slide = Math.min(1, k * 4), out = k > 0.8 ? (k - 0.8) * 5 : 0;
    ctx.fillStyle = 'rgba(0,0,0,' + 0.28 * (1 - out) + ')'; ctx.fillRect(0, 0, W, VH);   /* 컷인은 화면 위쪽 1/3 띠(사용자 11-27 계획 4) */
    ctx.save(); ctx.translate(-W * (1 - slide) + out * W, 0);
    ctx.fillStyle = 'rgba(' + c.col + ',.95)'; ctx.beginPath(); ctx.moveTo(0, 360); ctx.lineTo(W, 320); ctx.lineTo(W, 520); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,.9)'; ctx.fillRect(0, 556, W, 4);
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 3; const y = 340 + i * 36; ctx.beginPath(); ctx.moveTo(0, y + 30); ctx.lineTo(W, y - 10); ctx.stroke(); } ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, 360); ctx.lineTo(W, 320); ctx.lineTo(W, 520); ctx.lineTo(0, 560); ctx.closePath(); ctx.clip();
    if (c.who !== 'player' && PORT[c.who]) { const im = PORT[c.who], s = 340 / im.height; ctx.drawImage(im, 170 - im.width * s / 2, 300, im.width * s, im.height * s); } else drawSprite(c.who === 'player' ? (G.pkey || 'player') : COMP[c.who].spr, 170, 640, { h: 360 });
    ctx.restore();
    { const hn = c.who === 'player' ? (window.IS_EN ? 'Cheoyong' : '처용') : ((COMP[c.who] && (COMP[c.who].n || COMP[c.who].name)) || ''); if (hn) txt(hn, 470, 400, 24, '#ffe9b0', 'center', '#2a0a00', 6); }
    { let fz = 52; ctx.font = '900 ' + fz + 'px ' + FONT; while (fz > 30 && ctx.measureText(c.name + '!').width > 400) { fz -= 2; ctx.font = '900 ' + fz + 'px ' + FONT; } txt(c.name + '!', 470, 455, fz, '#fff', 'center', '#2a0a00', 9); }
    ctx.restore();
  }
  surDrawS(); /* SUR1-drawS */ ui2Arrows(); /* UI2-arw */
  /* 화면 밖 적 무리 예고: 테두리 쪽 붉은 해골 + 마릿수 */
  if (false && isNight()) { /* 사용자 요청(11-25): 산만해서 끔 */ const Bk = {}; for (const e of G.enemies) { if (e.hp <= 0 || onScreen(e)) continue; const sx = (e.x - camX) * zoom, sy = (e.y - camY) * zoom, k = Math.round(Math.atan2(sy - VH / 2, sx - W / 2) / (TAU / 10)); const b = Bk[k] || (Bk[k] = { n: 0, x: 0, y: 0, boss: 0 }); b.n++; b.x += sx; b.y += sy; if (e.boss) b.boss = 1; }
    for (const k in Bk) { const b = Bk[k], x = clamp(b.x / b.n, 44, W - 104), y = clamp(b.y / b.n, 250, VH - 250), r = b.boss ? 26 : 21; circle(x, y, r + 3); ctx.fillStyle = '#3a0808'; ctx.fill(); circle(x, y, r); ctx.fillStyle = b.boss ? '#e02a1a' : '#c8281e'; ctx.fill(); circle(x, y - 2, r * 0.58); ctx.fillStyle = '#fff'; ctx.fill(); ctx.fillStyle = '#3a0808'; ctx.beginPath(); ctx.ellipse(x - r * 0.22, y - 2, r * 0.13, r * 0.17, 0.4, 0, TAU); ctx.ellipse(x + r * 0.22, y - 2, r * 0.13, r * 0.17, -0.4, 0, TAU); ctx.fill(); ctx.fillRect(x - r * 0.18, y + r * 0.3, r * 0.36, r * 0.1);
      circle(x + r * 0.8, y - r * 0.75, 12); ctx.fillStyle = '#7a0a0a'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); txt(String(b.n), x + r * 0.8, y - r * 0.75, 13, '#fff', 'center', false); } }
  /* 조이스틱 */
  if (joy.on) {
    circle(joy.ox, joy.oy, 70); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.stroke();
    circle(joy.ox + joy.dx * 60, joy.oy + joy.dy * 60, 34); const jg = ctx.createRadialGradient(joy.ox + joy.dx * 60 - 8, joy.oy + joy.dy * 60 - 8, 2, joy.ox + joy.dx * 60, joy.oy + joy.dy * 60, 34); jg.addColorStop(0, '#ffffff'); jg.addColorStop(1, '#b8c0c8'); ctx.fillStyle = jg; ctx.fill();
  } else if (isNight() && !G.auto) { circle(360, 1150, 60); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 3; ctx.stroke(); circle(360, 1150, 28); ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fill(); }
}

/* ---------- 입력 ---------- */
function spos(ev) { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * VH }; }
const inR = (q, R) => { if (!R) return false; const ox = UI4.dx, oy = R[1] >= 640 ? UI4.b : UI4.t; return q.x >= R[0] + ox && q.x <= R[0] + R[2] + ox && q.y >= R[1] + oy && q.y <= R[1] + R[3] + oy; }; /* UI4-inR HUD 단추는 위·아래로 옮겨 그림 */
cv.addEventListener('pointerdown', ev => {
  if (!G) return; ev.preventDefault();
  const q = spos(ev);
  if (inR(q, UI.pause)) return pause(true);
  if (td1Ptr(q)) return; /* TD1-ptr */ if (inR(q, UI.ult)) return useUlt();
  if (UI.cults) for (const u of UI.cults) if (inR(q, u.r)) return useCult(u.id);
  if (inR(q, UI.cult)) return useCult();
  if (inR(q, UI.auto)) { G.auto = !G.auto; return; }
  if (inR(q, UI.spd)) { G.speed2 = !G.speed2; return; } if (bpPtr(q)) return; /* BP1 */
  if (inR(q, UI.low)) { G.low = !G.low; FX.low = G.low; return; }
  if (G.phase === 'night' || G.phase === 'day') { joy.on = true; joy.id = ev.pointerId; joy.ox = q.x; joy.oy = q.y; joy.dx = 0; joy.dy = 0; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} }
});
cv.addEventListener('pointermove', ev => {
  if (!joy.on || ev.pointerId !== joy.id) return;
  const q = spos(ev); let dx = (q.x - joy.ox) / 60, dy = (q.y - joy.oy) / 60;
  let l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; l = 1; } if (l < 0.2) { dx = 0; dy = 0; } else { const jk = Math.min(1, (l - 0.2) / 0.8 + 0.25) / l; dx *= jk; dy *= jk; } /* IDL1g 죽은 영역 */
  joy.dx = dx; joy.dy = dy;
});
const joyEnd = ev => { if (ev.pointerId === joy.id) joy.on = false; };
cv.addEventListener('pointerup', joyEnd); cv.addEventListener('pointercancel', joyEnd);
addEventListener('keydown', e => { keys[e.key] = true; if (e.key.indexOf('Arrow') === 0) e.preventDefault(); if (e.key === ' ' || e.key === 'q') useUlt(); if (e.key === 'e') useCult(); if (e.key === 'Shift' || e.key === 'f') bpDash(); /* BP1 */ });
addEventListener('keyup', e => { keys[e.key] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; joy.on = false; });
let paused = false;
function pause(on) { if (!G) return; paused = on; $('ovPause').classList.toggle('on', on); joy.on = false; const bl = $('btnLow'); if (bl) bl.textContent = G.low ? '원활 모드 켬' : '원활 모드 끔'; }
$('btnResume').addEventListener('click', () => pause(false));
/*BGM1-autopause 화면을 끄거나 접거나 다른 앱으로 가면 전투 자동 일시정지(사용자 11-30). 돌아와도 '계속하기'를 눌러야 이어짐 */
function bgAutoPause() { try { if (G && stage.style.display !== 'none' && !G.ended && G.phase !== 'win' && G.phase !== 'lose' && !paused) pause(true); } catch (e) {} }
addEventListener('kz:hide', bgAutoPause); document.addEventListener('visibilitychange', () => { if (document.hidden) bgAutoPause(); }); addEventListener('pagehide', bgAutoPause);
$('btnQuit').addEventListener('click', () => { pause(false); if (G) { G.loseWhy = window.IS_EN ? 'Gave up' : '포기하고 나감'; G.quit = 1; /* QUIT1 */ G.phase = 'lose'; G.endT = 0; G.title = null; } });
{ const bl = $('btnLow'); if (bl) bl.addEventListener('click', ev => { if (!G) return; G.low = !G.low; FX.low = G.low; G.lowOff = !G.low; /* 사용자가 끄면 자동으로 다시 켜지 않음 */ ev.currentTarget.textContent = G.low ? '원활 모드 켬' : '원활 모드 끔'; }); }
$('btnSfx').addEventListener('click', ev => { sfxOn = !sfxOn; bgmOn = sfxOn; window.__kzBgmOff = !bgmOn; /*BGM1-sfx*/ ev.currentTarget.textContent = sfxOn ? '소리 켬' : '소리 끔'; if (!bgmOn) setBgm(''); });
$('btnRetry').addEventListener('click', () => { $('ovEnd').classList.remove('on'); newGame(G ? G.cfg : {}); });

/* ---------- 루프 ---------- */
let last = performance.now(); const FT = { avg: 16, badT: 0 };
function frame(now) {
  if (document.hidden) { last = now; requestAnimationFrame(frame); return; }   /* 백그라운드면 진행 멈춤(실기기 안정성) */
  if (G && window.KZQ && KZQ.lv === 'low' && !G._qset) { G._qset = 1; if (!G.lowOff) { G.low = true; FX.low = true; } }   /* 낮은 화질이면 원활 모드로 시작 */
  /* 렉 대책(사용자 11-28): 느린 휴대폰에서 게임이 슬로모션처럼 느려지지 않게 한 프레임을 최대 3번(각 0.05초)으로 나눠 따라잡고, 3초 넘게 버벅이면 원활 모드 자동 */
  const gap10 = Math.max(0, (now - last) / 1000), raw = Math.min(0.15, gap10); last = now;   /* LAG10-gap 계측용 실제 장면 간격 */
  FT.avg = FT.avg * 0.92 + raw * 1000 * 0.08;
  if (PF2('aq') && G && G.phase === 'night' && !paused) pf2Aq(raw); /* PERF2-aq2 */ else if (G && !G.low && !G.lowOff && G.phase === 'night' && !paused) { if (FT.avg > 30) FT.badT += raw; else FT.badT = Math.max(0, FT.badT - raw * 0.5); if (FT.badT > 3) { G.low = true; FX.low = true; G.lowAuto = 1; FT.badT = 0; if (window.KZQ) KZQ.down(); const bl = $('btnLow'); if (bl) bl.textContent = window.IS_EN ? 'Smooth mode on' : '원활 모드 켬'; } }
  const steps = raw > 0.05 ? Math.min(FT.avg > 33 ? 2 : 3, Math.ceil(raw / 0.05)) : 1,   /* LAG2-steps 느린 기기는 몰아 계산 최대 2번 */
    dt = (steps === 1 ? Math.min(0.05, raw) : raw / steps);
  FRN9++; /* LAG9-frn */ if (!ctx.__kzW) __kzWrapCtx(ctx); window.__kzMany = !!(G && G.enemies.length > 40);   /* LAG7-mflag */ const nt10 = !!(G && G.phase === 'night' && !paused); KZPF.on = nt10 && (((KZPF.r10 = (Math.imul(KZPF.r10 || 7, 1103515245) + 12345) >>> 0) >>> 16) % 6 === 0); if (KZPF.on && PF2D) __kzOn(ctx); else __kzOff(ctx); /* PERF2-ovh 캔버스 호출 세기(그리기 객체 속성 덮기)는 측정 모드만 — 평소엔 구간 시간만 */ const __u0 = performance.now();   /* LAG6-frame */   /* LAG10-ovh 밤 장면 6개 중 1개만 구간·호출 계측 */
  for (let si = 0; si < steps; si++) { if (G && !paused && !(window.__kzHold > 0) && G.phase !== 'level' && G.phase !== 'guard') update(dt); else break; }   /* HOLD1-loop */
  const __u1 = performance.now();
  if (G && G.phase === 'guard') { FX.update(dt); }
  if (G && stage.style.display !== 'none') { if (G.banner && G.banner !== G._lbn) { G._lbn = G.banner; const bs = String(G.banner.s || ''); if (/숙적|NEMESIS/.test(bs)) sfx('nemIn'); else if (/우두머리|결전|보스|Boss|BOSS/.test(bs)) sfx('boss'); else if (G.banner.kind === 'elite') sfx('elite'); } setBgm(G.phase === 'win' || G.phase === 'lose' ? '' : (G.phase === 'day' || G.phase === 'guard') ? 'bgm_lobby' : (G.bossRef && !G.bossRef.dead ? 'bgm_boss' : 'bgm_battle')); draw(); }
  /* LAG10-win2 총시간·fps 는 밤 모든 장면 */ if (nt10) { const __d1 = performance.now(); KZPF.ms.upd = (KZPF.ms.upd || 0) + __u1 - __u0; KZPF.ms.drw = (KZPF.ms.drw || 0) + __d1 - __u1; let ne = 0; for (const e of G.enemies) if (!e.dead) ne++; __kzWin(Math.min(5, gap10), ne, KZPF.on); KZPF.on = false; }   /* LAG6-win */   /* LAG10-win 멈춘 장면도 실제 시간으로 */
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- 판 기록: 이용자가 어디서 막히는지 보려고 판마다 남긴다 (이 기기에 최근 100판, 키 kz_runlog) ---------- */
const RUNLOG_KEY = 'kz_runlog';
function logInit() {
  if (!G) return;
  const c = G.cfg || {}, r2 = v => Math.round((v || 0) * 100) / 100;
  G.log = { v: 1, at: Date.now(), ch: G.ch, mode: G.mode, nm: !!G.nm, tierK: r2(G.tierK || 1),
    heroes: (c.companions || []).slice(), weapon: G.weapon, heroLv: c.heroLv | 0, atk: r2(c.atk || 1), hp: r2(c.hp || 1), items: (c.items || []).length, hq0: G.hq, skin: c.skin || '',
    gold0: Math.round(G.gold), spent: 0, refund: 0, sold: 0, ups: 0, builds: [], cards: [], skills: [], offers: [], nights: [], end: null };
}
function logSnap(kind, extra) {
  const tw = G.turrets || [];
  return Object.assign({ k: kind, n: G.night + 1, s: Math.round((performance.now() - G.startT) / 1000), gold: Math.round(G.gold), tw: tw.length, twLv: tw.reduce((a, t) => a + t.lv, 0), wall: G.wallLv, hq: G.hq,
    sh: Math.round(100 * Math.max(0, G.shrine.hp) / G.shrine.max), hp: Math.round(100 * Math.max(0, G.player.hp) / G.player.max), lv: G.player.lv, kills: G.kills }, extra || {});
}
function runLogAll() { try { const a = JSON.parse(localStorage.getItem(RUNLOG_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function logFinish(res) {
  const L = G && G.log; if (!L) return null;
  const out = Object.assign({}, L, { win: !!res.win, wave: res.wave, waves: res.waves, time: res.time, kills: res.kills, goldEnd: Math.round(G.gold), earned: Math.round(G.gold - L.gold0 + L.spent - L.refund),
    dmg: res.dmg, obj: res.objective ? { type: res.objective.type, ok: !!res.objective.ok } : null, stars: res.stars, why: res.win ? 'win' : (G.loseWhy || (G.shrine.hp <= 0 ? 'shrine' : 'player')) });
  G.log = null; /* 같은 판을 두 번 남기지 않는다 */
  try { const a = runLogAll(); a.push(out); while (a.length > 100) a.shift(); localStorage.setItem(RUNLOG_KEY, JSON.stringify(a)); } catch (e) { console.warn(e); }
  return out;
}

/* ---------- 바깥과 잇는 창구 ---------- */
/* ===== TD1 타워디펜스 업그레이드(12-06): 탑 갈래 진화·단계 그림·표적 우선·사거리 원·전고대(북) 시너지·봉수 올리기(일찍 부르기)·다음 밤 미리보기·처용 지원 기술(화살비·증원)·갑옷/귀신 상성·건설 손맛. 끄기 ?td1=0 ===== */
const TD1 = window.TD1 = { on: !/[?&]td1=0/.test((typeof location !== 'undefined' && location.search) || ''), K: { b2: 0, drum0: 0.12, drumL: 0.04, drumR: 230, rainCd: 28, rainR: 125, rainK: 0.9, rfCd: 36, rfLife: 15, callK: 1.2, callB: 10, rush: 1.7, vsP: [0.8, 0.8], vsM: [1.2, 1.3], vsS: [1.2, 1.6] } }; /* TD1-k */
const TD1LI = ({ ko: 0, en: 1, zh: 2, 'zh-TW': 3, ja: 4, vi: 5, fr: 6, es: 7, pt: 8, id: 9, th: 10, ar: 11 })[(typeof window !== 'undefined' && window.JZL) || 'ko'] || 0;
const TD1W = {
  tg: ['표적', 'Target', '目标', '目標', '狙い', 'Mục tiêu', 'Cible', 'Objetivo', 'Alvo', 'Target', 'เป้า', 'الهدف'],
  t0: ['앞', 'First', '最前', '最前', '先頭', 'Đầu', 'Premier', 'Primero', 'Primeiro', 'Depan', 'หน้า', 'الأول'],
  t1: ['강한', 'Strong', '最强', '最強', '強い', 'Mạnh', 'Fort', 'Fuerte', 'Forte', 'Kuat', 'แกร่ง', 'الأقوى'],
  t2: ['가까운', 'Close', '最近', '最近', '近い', 'Gần', 'Proche', 'Cerca', 'Perto', 'Dekat', 'ใกล้', 'الأقرب'],
  t3: ['하늘', 'Air', '空中', '空中', '空', 'Bay', 'Air', 'Aire', 'Ar', 'Udara', 'อากาศ', 'جوي'],
  br: ['4레벨 갈래를 고르세요', 'Choose a Lv4 path', '选择4级分支', '選擇4級分支', 'Lv4の進化先を選ぶ', 'Chọn nhánh cấp 4', 'Choisissez une voie Nv4', 'Elige una rama Nv4', 'Escolha um ramo Nv4', 'Pilih jalur Lv4', 'เลือกสายเลเวล 4', 'اختر مسار المستوى 4'],
  drum: ['전고대', 'War Drum', '战鼓台', '戰鼓台', '戦鼓台', 'Đài Trống', 'Tambour', 'Tambor', 'Tambor', 'Genderang', 'หอกลองศึก', 'طبل الحرب'],
  drumD: ['북소리로 주변 탑의 공격 속도를 올린다', 'Drumbeats speed up nearby towers', '鼓声加快周围塔的攻击', '鼓聲加快周圍塔的攻擊', '太鼓の音で周りの塔の攻撃が速くなる', 'Tiếng trống làm tháp gần bắn nhanh hơn', 'Ses tambours accélèrent les tours proches', 'Sus tambores aceleran las torres cercanas', 'Seus tambores aceleram as torres próximas', 'Genderang mempercepat menara di dekatnya', 'เสียงกลองเร่งหอรอบข้างให้ยิงเร็วขึ้น', 'قرع الطبول يسرّع الأبراج القريبة'],
  drumI: ['주변 탑 공격 속도 +{0}%', 'Nearby towers attack speed +{0}%', '周围塔攻速 +{0}%', '周圍塔攻速 +{0}%', '周りの塔の攻撃速度 +{0}%', 'Tốc độ bắn tháp gần +{0}%', 'Vitesse des tours proches +{0}%', 'Velocidad de torres cercanas +{0}%', 'Velocidade das torres próximas +{0}%', 'Kecepatan menara dekat +{0}%', 'ความเร็วหอรอบข้าง +{0}%', 'سرعة الأبراج القريبة +{0}%'],
  next: ['다음 밤', 'Next night', '下一夜', '下一夜', '次の夜', 'Đêm tới', 'Nuit suivante', 'Próxima noche', 'Próxima noite', 'Malam berikutnya', 'คืนถัดไป', 'الليلة القادمة'],
  aim: ['땅을 눌러 자리를 정하세요', 'Tap the ground to aim', '点击地面选择位置', '點擊地面選擇位置', '地面をタップして狙う', 'Chạm mặt đất để chọn chỗ', 'Touchez le sol pour viser', 'Toca el suelo para apuntar', 'Toque no chão para mirar', 'Ketuk tanah untuk membidik', 'แตะพื้นเพื่อเล็ง', 'المس الأرض للتصويب'],
  rain: ['화살비', 'Arrow Rain', '箭雨', '箭雨', '矢の雨', 'Mưa tên', 'Pluie de flèches', 'Lluvia de flechas', 'Chuva de flechas', 'Hujan Panah', 'ฝนธนู', 'مطر السهام'],
  reinf: ['증원', 'Reinforce', '增援', '增援', '援軍', 'Tiếp viện', 'Renforts', 'Refuerzos', 'Reforços', 'Bala bantuan', 'กำลังเสริม', 'تعزيزات'],
  call: ['봉수를 올려 적을 일찍 불렀다', 'Beacon lit: enemies called early', '点燃烽火：提前召来敌人', '點燃烽火：提前召來敵人', '烽火で敵を早く呼んだ', 'Đốt lửa hiệu: gọi địch sớm', 'Signal allumé : ennemis appelés tôt', 'Almenara: enemigos llamados antes', 'Farol aceso: inimigos chamados cedo', 'Suar menyala: musuh dipanggil lebih awal', 'จุดสัญญาณ: เรียกศัตรูเร็วขึ้น', 'أُشعلت المنارة: استدعاء الأعداء مبكرًا'],
  phys: ['물리 피해 · 갑옷·귀신에 약함', 'Physical · weak vs armor & spirits', '物理伤害 · 克制不了铠甲与鬼', '物理傷害 · 對鎧甲與鬼較弱', '物理 · 鎧と霊に弱い', 'Vật lý · yếu với giáp và ma', 'Physique · faible contre armure et esprits', 'Físico · débil contra armadura y espíritus', 'Físico · fraco contra armadura e espíritos', 'Fisik · lemah lawan zirah & roh', 'กายภาพ · อ่อนต่อเกราะและวิญญาณ', 'مادي · ضعيف ضد الدروع والأرواح'],
  magic: ['술법 피해 · 갑옷·귀신에 강함', 'Magic · strong vs armor & spirits', '法术伤害 · 克制铠甲与鬼', '法術傷害 · 克制鎧甲與鬼', '術 · 鎧と霊に強い', 'Phép · mạnh với giáp và ma', 'Magie · fort contre armure et esprits', 'Magia · fuerte contra armadura y espíritus', 'Magia · forte contra armadura e espíritos', 'Sihir · kuat lawan zirah & roh', 'เวทมนตร์ · แข็งต่อเกราะและวิญญาณ', 'سحري · قوي ضد الدروع والأرواح'],
  ar_a: ['신궁대', 'Divine Bow Tower', '神弓台', '神弓台', '神弓台', 'Đài Thần Cung', 'Tour de l\'Arc divin', 'Torre del Arco Divino', 'Torre do Arco Divino', 'Menara Busur Dewa', 'หอธนูเทพ', 'برج القوس الإلهي'],
  ar_aD: ['명궁이 멀리서 강한 한 발 · 사거리 +25%', 'Master archers: strong single shots · range +25%', '神射手远距强力单发 · 射程+25%', '神射手遠距強力單發 · 射程+25%', '名手が遠くから強い一矢 · 射程+25%', 'Cung thủ bắn mạnh từ xa · tầm +25%', 'Tirs puissants à longue portée · portée +25%', 'Disparos potentes a distancia · alcance +25%', 'Tiros fortes de longe · alcance +25%', 'Tembakan kuat jarak jauh · jangkauan +25%', 'ยิงแรงจากระยะไกล · ระยะ +25%', 'رمية قوية من بعيد · المدى +25%'],
  ar_b: ['연노대', 'Repeater Fort', '连弩台', '連弩台', '連弩台', 'Đài Liên Nỏ', 'Fort à arbalètes', 'Fuerte de ballestas', 'Forte de bestas', 'Benteng Busur Silang', 'ป้อมหน้าไม้กล', 'حصن القوس المتكرر'],
  ar_bD: ['쇠뇌를 쉴 새 없이 연사 · 한 번에 +2발', 'Rapid crossbows · +2 bolts per volley', '连弩不停连射 · 每轮+2发', '連弩不停連射 · 每輪+2發', '連弩で連射 · 1回+2本', 'Nỏ bắn liên tục · +2 mũi mỗi loạt', 'Arbalètes rapides · +2 carreaux par salve', 'Ballestas rápidas · +2 virotes por ráfaga', 'Bestas rápidas · +2 virotes por rajada', 'Busur silang cepat · +2 baut per tembakan', 'หน้าไม้ยิงรัว · +2 ดอกต่อชุด', 'أقواس سريعة · +2 سهم لكل رشقة'],
  ca_a: ['비격진천뢰', 'Thunder Bomb', '飞击震天雷', '飛擊震天雷', '飛撃震天雷', 'Bom Chấn Thiên Lôi', 'Bombe tonnerre', 'Bomba trueno', 'Bomba trovão', 'Bom Guntur', 'ระเบิดฟ้าคำราม', 'قنبلة الرعد'],
  ca_aD: ['떨어진 뒤 한 번 더 크게 터진다', 'Lands, then bursts again even bigger', '落地后再次大爆炸', '落地後再次大爆炸', '着弾後もう一度大爆発', 'Rơi xuống rồi nổ lớn lần nữa', 'Retombe puis explose encore plus fort', 'Cae y vuelve a estallar más fuerte', 'Cai e explode de novo, maior', 'Jatuh lalu meledak lagi lebih besar', 'ตกแล้วระเบิดใหญ่อีกครั้ง', 'تسقط ثم تنفجر مجددًا بقوة أكبر'],
  ca_b: ['판옥선 대포', 'Warship Cannon', '板屋船大炮', '板屋船大炮', '板屋船の大砲', 'Pháo chiến thuyền', 'Canon de navire', 'Cañón de navío', 'Canhão naval', 'Meriam Kapal', 'ปืนใหญ่เรือรบ', 'مدفع السفينة'],
  ca_bD: ['멀리 빠르게 쏘는 함포 · 사거리 +30%', 'Long, fast naval shots · range +30%', '远距快速炮击 · 射程+30%', '遠距快速炮擊 · 射程+30%', '遠く速い艦砲 · 射程+30%', 'Bắn xa và nhanh · tầm +30%', 'Tirs longs et rapides · portée +30%', 'Disparos largos y rápidos · alcance +30%', 'Tiros longos e rápidos · alcance +30%', 'Tembakan jauh & cepat · jangkauan +30%', 'ยิงไกลและเร็ว · ระยะ +30%', 'طلقات بعيدة وسريعة · المدى +30%'],
  hw_a: ['대신기전', 'Great Singijeon', '大神机箭', '大神機箭', '大神機箭', 'Đại Thần Cơ Tiễn', 'Grande fusée', 'Gran cohete', 'Grande foguete', 'Roket Raksasa', 'จรวดยักษ์', 'الصاروخ الكبير'],
  hw_aD: ['커다란 신기전 한 발이 넓게 터진다', 'One huge rocket with a wide blast', '一发巨型火箭大范围爆炸', '一發巨型火箭大範圍爆炸', '巨大な一発が広く爆発', 'Một hỏa tiễn lớn nổ rộng', 'Une énorme fusée à large explosion', 'Un cohete enorme de gran explosión', 'Um foguete enorme de grande explosão', 'Satu roket besar meledak luas', 'จรวดลูกใหญ่ระเบิดวงกว้าง', 'صاروخ ضخم بانفجار واسع'],
  hw_b: ['소신기전', 'Rocket Swarm', '小神机箭', '小神機箭', '小神機箭', 'Tiểu Thần Cơ Tiễn', 'Essaim de fusées', 'Enjambre de cohetes', 'Enxame de foguetes', 'Kawanan Roket', 'จรวดฝูง', 'سرب الصواريخ'],
  hw_bD: ['작은 신기전을 두 배로 쏟아 붓는다', 'Twice as many small rockets', '小火箭数量翻倍', '小火箭數量翻倍', '小さなロケットを倍に', 'Gấp đôi hỏa tiễn nhỏ', 'Deux fois plus de petites fusées', 'El doble de cohetes pequeños', 'O dobro de foguetes pequenos', 'Roket kecil dua kali lipat', 'จรวดเล็กเพิ่มเป็นสองเท่า', 'ضعف عدد الصواريخ الصغيرة'],
  ta_a: ['뇌전 부적', 'Thunder Charm', '雷电符', '雷電符', '雷電の札', 'Bùa Sấm', 'Charme du tonnerre', 'Amuleto del trueno', 'Amuleto do trovão', 'Jimat Petir', 'ยันต์สายฟ้า', 'تعويذة الرعد'],
  ta_aD: ['번개가 3번 더 옮겨 붙는다', 'Lightning chains 3 more times', '闪电多传导3次', '閃電多傳導3次', '雷が3回多く連鎖', 'Sét lan thêm 3 lần', 'La foudre rebondit 3 fois de plus', 'El rayo salta 3 veces más', 'O raio salta mais 3 vezes', 'Petir merambat 3 kali lagi', 'สายฟ้ากระโดดเพิ่ม 3 ครั้ง', 'البرق يقفز 3 مرات إضافية'],
  ta_b: ['봉인 부적', 'Sealing Charm', '封印符', '封印符', '封印の札', 'Bùa Phong Ấn', 'Charme de sceau', 'Amuleto de sello', 'Amuleto de selo', 'Jimat Segel', 'ยันต์ผนึก', 'تعويذة الختم'],
  ta_bD: ['맞은 적을 잠깐 묶고 귀신에게 더 세다', 'Briefly binds foes · extra vs spirits', '短暂束缚敌人 · 对鬼更强', '短暫束縛敵人 · 對鬼更強', '敵を少し縛る · 霊に強い', 'Trói địch giây lát · mạnh hơn với ma', 'Entrave brièvement · plus fort contre les esprits', 'Ata brevemente · más fuerte contra espíritus', 'Prende brevemente · mais forte contra espíritos', 'Mengikat sesaat · lebih kuat lawan roh', 'ตรึงศัตรูชั่วครู่ · แรงขึ้นต่อวิญญาณ', 'يقيّد الأعداء لحظة · أقوى ضد الأرواح'],
};
function td(k) { const r = TD1W[k]; return r ? (r[TD1LI] != null ? r[TD1LI] : r[1]) : k; }
const TD1BR = { /* TD1-br 4레벨 갈래 */
  arrow: { a: { n: 'ar_a', spr: 'td1_arrow_a', rk: 1.25 }, b: { n: 'ar_b', spr: 'td1_arrow_b' } },
  cannon: { a: { n: 'ca_a', spr: 'td1_cannon_a', bar: 'td1_barrel_a' }, b: { n: 'ca_b', spr: 'td1_cannon_b', bar: 'td1_barrel_b', rk: 1.3 } },
  hwacha: { a: { n: 'hw_a', spr: 'td1_hwacha3', bar: 'td1_rack_a' }, b: { n: 'hw_b', spr: 'td1_hwacha3', bar: 'td1_rack_b' } },
  talisman: { a: { n: 'ta_a', spr: 'td1_talisman_a' }, b: { n: 'ta_b', spr: 'td1_talisman_b' } },
};
const TD1L3 = { arrow: 'td1_arrow3', cannon: 'td1_cannon3', hwacha: 'td1_hwacha3', talisman: 'td1_talisman3' };
const TD1DECK = { td1_arrow3: 0.40, td1_arrow_a: 0.33, td1_arrow_b: 0.43 };
const TD1DT = { arrow: 1, cannon: 1, hwacha: 1, talisman: 2, general: 2, lady: 2, fire: 2 }; /* 1 물리 · 2 술법 */
{ const M = (s, h, ch, ax, ay) => ({ src: s, cell: 512, frames: 1, fps: 10, height: h, anchorX: ax || 0.5, anchorY: ay || 0.95, ch, v: 1206 });
  Object.assign(SMETA, { td1_arrow3: M('td1_arrow3.webp', 140, 0.938), td1_arrow_a: M('td1_arrow_a.webp', 152, 0.938), td1_arrow_b: M('td1_arrow_b.webp', 148, 0.938), td1_cannon3: M('td1_cannon3.webp', 62, 0.641), td1_cannon_a: M('td1_cannon_a.webp', 64, 0.666), td1_cannon_b: M('td1_cannon_b.webp', 66, 0.678), td1_barrel_a: M('td1_barrel_a.webp', 26, 0.391, 0.42, 0.5), td1_barrel_b: M('td1_barrel_b.webp', 26, 0.391, 0.42, 0.5), td1_hwacha3: M('td1_hwacha3.webp', 66, 0.639), td1_rack_a: M('td1_rack_a.webp', 34, 0.604, 0.42, 0.5), td1_rack_b: M('td1_rack_b.webp', 34, 0.604, 0.42, 0.5), td1_talisman3: M('td1_talisman3.webp', 124, 0.938), td1_talisman_a: M('td1_talisman_a.webp', 132, 0.938), td1_talisman_b: M('td1_talisman_b.webp', 130, 0.938), td1_drum: M('td1_drum.webp', 100, 0.826) }); }
if (TD1.on && TD1.K.b2 && !TUR.drum) { TUR.drum = { name: td('drum'), d: td('drumD'), kind: 'drum', cost: 70, range: TD1.K.drumR, hp: 100, spr: 'td1_drum', top: 90 }; D.TUR_UNLOCK.drum = 4; } /* TD1-drum 전고대 */
const TD1IC = {}; if (TD1.on && TD1.K.b2) for (const k of ['rain', 'reinf', 'beacon']) { const im = new Image(); im.onload = () => { TD1IC[k] = im; }; im.src = 'sprites/td1_ic_' + k + '.webp?v=1206'; }
function tdNeedBr(t) { return TD1.on && TD1.K.b2 && t && t.lv === 3 && !!TD1BR[t.type] && !t.br; }
function tdAutoBr(t) { return Math.random() < 0.5 ? 'a' : 'b'; }
function tdB(t) { return TD1.on && TD1.K.b2 && t.br && TD1BR[t.type] ? TD1BR[t.type][t.br] : null; }
function tdRK(t) { const B = tdB(t); return B && B.rk || 1; }
function tdSprKey(t) { const B = tdB(t); return B ? B.spr : (TD1.on && t.lv >= 3 && TD1L3[t.type]) || null; }
function tdSpr(t, d) { const k = tdSprKey(t); if (!k) return d.spr; if (SPR[k]) return k; need(k); try { LD2.mk(k); } catch (e) {} return d.spr; }
function tdBar(t, def) { const B = tdB(t), k = B && B.bar; if (!k) return def; if (SPR[k]) return k; need(k); try { LD2.mk(k); } catch (e) {} return def; }
function tdDeck(t, d) { const k = tdSpr(t, d); if (k === d.spr || !TD1DECK[k]) return d.top * 0.62; return TD1DECK[k] * SMETA[k].height * (1 + 0.07 * Math.min(4, (t.lv || 1) - 1)); }
function tdName(t, d) { const B = tdB(t); return B ? td(B.n) : d.name; }
function tdThumb(t, d) { const k = tdSprKey(t); return k ? 'sprites/' + SMETA[k].src + '?v=1206' : 'sprites/' + d.spr + '.png'; }
function tdDrumK(lv) { return TD1.K.drum0 + TD1.K.drumL * ((lv || 1) - 1); }
function tdSpd(t) { if (!TD1.on || !G.tdDr || !G.tdDr.length) return 1; let b = 0; for (const o of G.tdDr) { if (Math.hypot(o.x - t.x, o.y - t.y) < TD1.K.drumR * 1.0) b = Math.max(b, tdDrumK(o.lv)); } t.tdDb = b; return 1 + b; }
function tdTagQ() { for (const q of G.queue) if (q.tdk === undefined) q.tdk = G.tdK || 0; }
function tdCls(e) { if (e.tdC != null) return e.tdC; const E = EN[e.type] || {}; return (e.tdC = (e.vGhost || E.ghost || /^(ghost_|skull_|shadow_|xwisp)/.test(e.type) || /원귀|해골|그림자|정령|저승/.test(E.n || '')) ? 2 : (E.armor > 0 || E.shield || E.tank || e.armor > 0) ? 1 : 0); }
function tdVsOn() { return !!(TD1.K.b2 && G && G.cfg && ((G.cfg.act | 0) >= 2 || G.nm || G.ch >= 8)); }
function tdVs(k, e) { if (!tdVsOn()) return 1; const c = tdCls(e); if (!c) return 1; const V = k === 1 ? TD1.K.vsP : k === 3 ? TD1.K.vsS : TD1.K.vsM; const m = V[c - 1]; if (m < 1 && Math.random() < 0.12 && !FX.low) FX.spark(e.x, e.y - e.hh * 0.6, '200,200,200', 3, 140); return m; }
/* 표적 우선: 0 앞(사당에 가장 가까운) 1 강한 2 가까운(기본) 3 하늘 */
function tdPick(t, d) { const R = d.range * tdRK(t), m = TD1.on && t.tg != null ? t.tg : 2; if (m === 2) return nearestEnemy(t.x, t.y, R); let best = null, bv = -1e18; const sh = G.shrine; for (const e of G.enemies) { if (e.dead) continue; const dd = Math.hypot(e.x - t.x, e.y - t.y); if (dd >= R) continue; const v = m === 0 ? -Math.hypot(e.x - sh.x, e.y - sh.y) : m === 1 ? e.hp + (e.boss || e.nem ? 1e9 : e.elite ? 1e8 : 0) : (EN[e.type] && EN[e.type].fly ? 1e8 : 0) - dd; if (v > bv) { bv = v; best = e; } } return best; }
/* 망루 갈래: 쏘는 병사 무기 바꾸기 */
function tdW2(t, W2) { const B = tdB(t); if (!B || t.type !== 'arrow') return; if (t.br === 'a') { W2.sp = 1300; W2.dmg = t.lv >= 5 ? 4.6 : 3.9; W2.kind = 'tarrow'; W2.burst = 1; W2.pierce = Math.max(1, W2.pierce); W2.rate = 1.7; } else { W2.sp = 980; W2.kind = 'bolt'; W2.burst = (t.lv >= 5 ? 6 : 5); W2.dmg = 0.5; W2.pierce = 0; W2.rate = 1.0; } }
/* 화포·화차·부적탑 갈래 쏘기. 처리했으면 true */
function tdFire(t, d, e, bl, oy, ty) {
  const B = tdB(t); if (!B) return false;
  if (d.kind === 'shell') { const a = t.br === 'a'; t.recoil = 1; const mzx = t.x + Math.cos(t.aim) * 34, mzy = t.y - 18 + Math.sin(t.aim) * 22; FX.p({ kind: 'glow', x: mzx, y: mzy, life: 0.12, s: a ? 60 : 50, s2: 14, c: '255,210,120', hard: 1 }); FX.smoke(mzx, mzy, a ? 9 : 6, '170,160,150', 16, 40); FX.spark(mzx, mzy, '255,200,100', 8, 260); FX.shake = Math.max(FX.shake, a ? 0.08 : 0.06);
    const T = a ? 1.0 : 0.6, R = d.splash * (a ? 1 : 0.75); shot({ kind: 'shell', x: mzx, y: mzy, sx: mzx, sy: mzy, tx: e.x, ty: e.y, T, age: 0, dmg: d.dmg * bl * (a ? 0.6 : 1.2), R, src: 'building', life: 9, pierce: 99, nohit: 1, frzAll: pairOn('p_eul') ? 1 : 0 }); sfx('gun');
    G.tele.push({ x: e.x, y: e.y, r: R, t: T, life: T, c: '255,140,60' });
    if (a) { const x = e.x, y = e.y, R2 = d.splash * 1.45, dm = d.dmg * bl * 0.75; G.tele.push({ x, y, r: R2, t: T + 0.8, life: T + 0.8, c: '255,80,40' }); G.queue.push({ t: T + 0.8, fn: () => { FX.explode(x, y - 10, R2 * 0.9, null); FX.ring(x, y, R2, '255,190,90', 0.5, 10); FX.debris(x, y, 12, '#3a3030', 320); for (let i = 0; i < 10; i++) { const an = i / 10 * TAU; FX.p({ kind: 'spark', x, y: y - 10, vx: Math.cos(an) * 420, vy: Math.sin(an) * 260, life: 0.35, s: 5, s2: 1, c: '255,220,150' }); } for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - x, o.y - y) < R2) hurtEnemy(o, dm, 'building'); FX.shake = Math.max(FX.shake, 0.18); sfx('boom', 0.8); } }); }
    return true; }
  if (d.kind === 'rocket') { t.recoil = 0.6; const mul = pairOn('p_jeon') ? 2 : 1;
    if (t.br === 'a') { const T = tdPick({ x: t.x, y: t.y, tg: 1, type: t.type, br: t.br }, d) || e, a0 = t.aim; shot({ kind: 'rocket', x: t.x, y: oy, vx: Math.cos(a0) * 240, vy: Math.sin(a0) * 240, sp: 470, dmg: d.dmg * bl * d.shots * mul * 0.8, R: 95, pierce: 0, life: 2.2, src: 'building', target: T, home: 4, r: 18 }); FX.smoke(t.x, oy, 10, '200,190,180', 22, 60); FX.p({ kind: 'glow', x: t.x, y: oy, life: 0.18, s: 70, s2: 18, c: '255,170,80', hard: 1 }); FX.shake = Math.max(FX.shake, 0.08); sfx('boom', 0.5); }
    else { const n = d.shots * 2 * mul; for (let i = 0; i < n; i++) G.queue.push({ t: i * 0.035, fn: () => { const a = t.aim + rnd(-0.5, 0.5); const T = pick(G.enemies.filter(o => !o.dead && Math.hypot(o.x - t.x, o.y - t.y) < d.range)) || e; shot({ kind: 'rocket', x: t.x + rnd(-12, 12), y: oy, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, sp: 560, dmg: d.dmg * bl * 0.5, R: 30, pierce: 0, life: 1.5, src: 'building', target: T, home: 6, r: 7 }); if (i % 3 === 0) sfx('shoot', 0.3); } }); }
    return true; }
  if (d.kind === 'chain') { const pg = pairOn('p_gang');
    if (t.br === 'a') chainLightning(t.x, t.y - d.top * 0.85, e, d.dmg * bl * (pg ? 1.4 : 1), 6 + t.lv + (pg ? 2 : 0), '150,200,255', 'building');
    else { G.tdK = 3; const n = 2 + t.lv + (pg ? 2 : 0); chainLightning(t.x, t.y - d.top * 0.85, e, d.dmg * bl * (pg ? 1.4 : 1), n, '200,120,255', 'building'); let k = 0; for (const o of G.enemies) { if (k >= n) break; if (o.dead || o.boss || o.nem || Math.hypot(o.x - e.x, o.y - e.y) > 150) continue; k++; o.stunT = Math.max(o.stunT || 0, 0.45); o.slowT = Math.max(o.slowT || 0, 1.2); } G.tdK = 2; }
    return true; }
  return false;
}
/* 전고대: 북 치는 빛 고리(밤) */
function tdDrumTick(t, dt) { t.pulse = (t.pulse || 0) + dt; if (!isNight() || FX.low) return; t.tdBt = (t.tdBt || 0) - dt; if (t.tdBt <= 0) { t.tdBt = 0.6; t.fire = 0.15; FX.ring(t.x, t.y, TD1.K.drumR * 0.7, '255,200,120', 0.45, 4); } }
/* 강화·갈래 손맛: 빛기둥 + 망치 */
function tdUpFx(t, big) { if (FX.low) return; for (let i = 0; i < (big ? 26 : 14); i++) FX.p({ kind: 'glow', x: t.x + rnd(-14, 14), y: t.y - rnd(0, 30), vy: -rnd(320, 620), life: rnd(0.4, 0.75), s: rnd(12, 22), s2: 3, c: big ? '255,236,150' : '255,240,190' }); FX.ring(t.x, t.y + 6, big ? 120 : 80, '255,226,140', 0.6, big ? 10 : 6); t.tdPil = big ? 0.9 : 0.6; t.tdHam = 0.45; }
function tdDrawT(t, d, day) { /* drawTurret 안: 사거리 원·빛기둥·망치 소리 */
  if (!TD1.on) return;
  if (day && d.range && d.kind !== 'drum' && t.pad === G.nearPad) { const R = d.range * tdRK(t); ctx.save(); ctx.translate(t.x, t.y); ctx.scale(1, 0.62); circle(0, 0, R); ctx.fillStyle = 'rgba(255,226,140,.10)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,226,140,.85)'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
  if (d.kind === 'drum' && (day ? t.pad === G.nearPad : true)) { ctx.save(); ctx.translate(t.x, t.y); ctx.scale(1, 0.62); circle(0, 0, d.range); ctx.fillStyle = 'rgba(255,170,90,' + (day ? 0.1 : 0.05 + 0.03 * Math.sin((t.pulse || 0) * 10)) + ')'; ctx.fill(); if (day) { ctx.strokeStyle = 'rgba(255,190,110,.8)'; ctx.lineWidth = 4; ctx.setLineDash([12, 8]); ctx.stroke(); } ctx.restore(); }
  if (t.tdPil > 0) { t.tdPil -= 1 / 60; const k = Math.max(0, t.tdPil); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, t.y - 260, 0, t.y); g.addColorStop(0, 'rgba(255,230,150,0)'); g.addColorStop(1, 'rgba(255,230,150,' + (0.55 * k) + ')'); ctx.fillStyle = g; ctx.fillRect(t.x - 26 - 10 * k, t.y - 260, 52 + 20 * k, 270); ctx.restore(); }
  if (t.tdHam > 0) { const h0 = t.tdHam; t.tdHam -= 1 / 60; for (const s of [0.4, 0.25, 0.1]) if (h0 > s && t.tdHam <= s) { sfx('hit', 0.35); FX.debris(t.x + rnd(-16, 16), t.y + 6, 4, '#8a7a60', 160); FX.smoke(t.x + rnd(-16, 16), t.y + 10, 2, '200,190,170', 14, 30); } }
}
/* 탑 판: 표적 단추·갈래 단추 */
function tdCss() { if (document.getElementById('td1css')) return; const s = document.createElement('style'); s.id = 'td1css'; s.textContent = '.td1tg{display:flex;gap:4px;margin:6px 0 2px;clear:both;align-items:center}.td1tg span{font-size:15px;color:#ffe08a;font-weight:900;margin-right:2px}.td1tg button{flex:1;min-width:0;padding:4px 2px;border-radius:10px;border:2px solid #a8823a;background:#2a2238;color:#f4e9d2;font-size:15px;font-weight:900}.td1tg button.on{background:#F5B731;color:#3A2418;border-color:#fff3c0}.td1tg button:active{transform:scale(.94)}.bbtn.td1br{display:flex;align-items:center;gap:6px;font-size:18px;padding:6px 8px;text-align:left;line-height:1.1}.bbtn.td1br i{flex:0 0 46px;height:46px;background:#f4e6c0 center/contain no-repeat;border-radius:10px}.binfo p.td1d{font-size:15px;color:#d8e8ff;margin:2px 0}'; document.head.appendChild(s); }
function tdPanel(t, d, info, acts, btn, up, cap) { /* 돌려줌: 강화 단추를 대신 그렸으면 true */
  if (!TD1.on) return false; tdCss();
  const atk = /^(shot|beam|rocket|shell|chain)$/.test(d.kind);
  if (atk) { const row = document.createElement('div'); row.className = 'td1tg'; const lb = document.createElement('span'); lb.textContent = td('tg'); row.appendChild(lb); const cur = t.tg != null ? t.tg : 2; ['t0', 't1', 't2', 't3'].forEach((k, i) => { const b = document.createElement('button'); b.textContent = td(k); if (i === cur) b.className = 'on'; b.addEventListener('click', ev => { ev.stopPropagation(); t.tg = i; G.padKey = ''; sfx('card', 0.5); }); row.appendChild(b); }); info.appendChild(row); }
  if (tdVsOn() && TD1DT[t.type]) { const p = document.createElement('p'); p.className = 'td1d'; p.textContent = td(TD1DT[t.type] === 1 ? 'phys' : 'magic'); info.appendChild(p); }
  if (t.type === 'drum' || (t.tdDb > 0 && atk)) { const p = document.createElement('p'); p.className = 'nx'; p.textContent = td('drumI').replace('{0}', Math.round((t.type === 'drum' ? tdDrumK(t.lv) : t.tdDb) * 100)); info.appendChild(p); }
  if (!tdNeedBr(t)) return false;
  const P = TD1BR[t.type], ok = G.gold >= up && t.lv < cap; const h = document.createElement('p'); h.className = 'nx'; h.textContent = td('br') + (t.lv >= cap ? ' (' + (window.IS_EN ? 'needs higher Shrine' : '사당 레벨 필요') + ')' : ''); info.appendChild(h);
  for (const k of ['a', 'b']) { const B = P[k], p = document.createElement('p'); p.className = 'td1d'; p.textContent = td(B.n) + ': ' + td(B.n + 'D'); info.appendChild(p);
    const b = btn('<i style="background-image:url(sprites/' + SMETA[B.spr].src + '?v=1206)"></i><span>' + td(B.n) + '</span>', up, ok, () => { t.br = k; if (!upTurret(t, false)) t.br = undefined; }, ''); b.classList.add('td1br'); acts.appendChild(b); }
  return true;
}
/* 다음 밤 미리보기(낮, 위쪽): 적 그림·대략 수·하늘/돌진/갑옷/귀신 표시 */
function td1Prev() { if (!TD1.on || !G || G.phase !== 'day' || !twOn()) return; const N = curN(); if (!N) return;
  const tot = Math.max(1, N.dur * ((N.rate && (N.rate[0] + N.rate[1]) / 2) || 1)); let ms = 0; const L = []; for (const k in (N.mix || {})) { if (!EN[k]) continue; ms += N.mix[k]; L.push([k, N.mix[k]]); } L.sort((a, b) => b[1] - a[1]);
  const items = []; if (N.base && EN[N.base]) items.push({ k: N.base, n: Math.round(tot * Math.max(0.25, 1 - ms)) }); for (const [k, w] of L.slice(0, 3)) items.push({ k, n: Math.max(1, Math.round(tot * w)) }); if (N.eliteType && N.elites && N.elites.length && !N.boss) items.push({ k: N.eliteType, n: N.elites.length, el: 1 }); if (N.boss && EN[N.boss]) items.push({ k: N.boss, n: 1, boss: 1 });
  const P = twPlan(), rush = P && P.rush && twRate() > 0, w = 74, x0 = 360 - items.length * w / 2, y0 = 196;
  rrPath(x0 - 12, y0 - 30, items.length * w + 24, 124, 16); ctx.fillStyle = 'rgba(27,34,56,.86)'; ctx.fill(); ctx.strokeStyle = '#F5B731'; ctx.lineWidth = 3; ctx.stroke(); txt(td('next'), 360, y0 - 12, 18, '#F5B731', 'center', false);
  items.forEach((it, i) => { const cx = x0 + w / 2 + i * w, E = EN[it.k] || {}; if (it.boss || it.el) { circle(cx, y0 + 34, 30); ctx.fillStyle = it.boss ? 'rgba(224,72,47,.35)' : 'rgba(155,91,224,.3)'; ctx.fill(); }
    ctx.save(); rrPath(cx - 34, y0 - 2, 68, 66, 10); ctx.clip(); drawSprite(EK(it.k), cx, y0 + 62, { h: it.boss ? 70 : 58, dir: 0, still: true }); ctx.restore();
    txt((it.boss || it.el ? '' : '~') + it.n, cx, y0 + 78, 16, '#F4E9D2', 'center', '#1B2238', 4);
    const tags = []; if (E.fly) tags.push('fly'); const c = tdVsOn() ? tdCls({ type: it.k }) : 0; if (c === 1) tags.push('arm'); if (c === 2) tags.push('gho'); if (rush && i === 0 && !E.fly) tags.push('rush');
    tags.forEach((g, j) => tdTag(g, cx + 22 - j * 18, y0 + 2)); });
}
function tdTag(g, x, y) { circle(x, y, 9); ctx.fillStyle = g === 'fly' ? '#7B4BD6' : g === 'arm' ? '#9AA3AD' : g === 'gho' ? '#3FB89A' : '#E0482F'; ctx.fill(); ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = ctx.fillStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath();
  if (g === 'fly') { ctx.moveTo(x - 6, y + 1); ctx.quadraticCurveTo(x - 3, y - 6, x, y); ctx.quadraticCurveTo(x + 3, y - 6, x + 6, y + 1); ctx.stroke(); }
  else if (g === 'arm') { ctx.moveTo(x, y - 6); ctx.lineTo(x + 5, y - 3); ctx.lineTo(x + 4, y + 3); ctx.lineTo(x, y + 6); ctx.lineTo(x - 4, y + 3); ctx.lineTo(x - 5, y - 3); ctx.closePath(); ctx.fill(); }
  else if (g === 'gho') { ctx.arc(x, y - 1, 4.5, Math.PI, 0); ctx.lineTo(x + 4.5, y + 5); ctx.lineTo(x + 1.5, y + 3); ctx.lineTo(x - 1.5, y + 5); ctx.lineTo(x - 4.5, y + 3); ctx.closePath(); ctx.fill(); }
  else { ctx.moveTo(x - 5, y - 2); ctx.lineTo(x, y + 5); ctx.lineTo(x + 5, y - 2); ctx.stroke(); }
}
/* 처용 지원 기술(밤, 왼쪽 아래 단추) · 봉수 올리기 */
function tdSkOn(k) { if (!TD1.on || !TD1.K.b2 || !G || !twOn()) return false; if (k === 'reinf') return (G.cfg.act | 0) >= 2 || !!G.nm || G.ch >= 6; return true; }
function tdCallOk() { if (!TD1.on || !TD1.K.b2 || !G || !twOn() || G.tdRush || !isNight()) return false; const N = curN(); return !!N && !N.boss && N.kind !== 'boss' && G.time > 4 && G.time < N.dur - 10 && !G.bossOut; }
function tdRushK() { return G && G.tdRush && G.time < curN().dur ? TD1.K.rush : 1; }
function tdCall() { if (!tdCallOk()) return; const N = curN(), left = N.dur - G.time, g = Math.round(TD1.K.callB + TD1.K.callK * left); G.tdRush = { left, g }; G.gold += g; const p = G.player; FX.num(p.x, p.y - 110, '+' + g, false, '#ffd84a'); for (let i = 0; i < 8; i++) FX.p({ kind: 'glow', x: p.x + rnd(-20, 20), y: p.y - 60, vx: rnd(-90, 90), vy: -rnd(160, 260), grav: 520, life: 0.7, s: 8, s2: 3, c: '255,215,80' }); sfx('coin'); sfx('warn', 0.5); G.banner = { s: td('call'), t: 1.8, kind: 'elite' }; if (G.log) G.log.tdCall = (G.log.tdCall || 0) + 1; }
function tdSkCast(k, x, y) { const p = G.player; if (!(G.tdCd && G.tdCd[k] <= 0)) return false; G.tdCd[k] = k === 'rain' ? TD1.K.rainCd : TD1.K.rfCd; G.tdAim = null;
  if (k === 'rain') { const R = TD1.K.rainR, dm = TUR.arrow.dmg * 3.4 * tScale() * twBld() * (1 + 0.04 * Math.max(0, G.ch - 14)) * TD1.K.rainK; G.tele.push({ x, y, r: R, t: 0.55, life: 0.55, c: '255,200,90' }); sfx('shoot', 0.7);
    for (let i = 0; i < 6; i++) G.queue.push({ t: 0.55 + i * 0.13, tdk: 1, fn: () => { for (let j = 0; j < 5; j++) { const a = rnd(0, TAU), r = Math.sqrt(Math.random()) * R, ix = x + Math.cos(a) * r, iy = y + Math.sin(a) * r * 0.62; FX.p({ kind: 'glow', x: ix - 60, y: iy - 260, vx: 300, vy: 1300, life: 0.2, s: 9, s2: 3, c: '255,170,70', hard: 1 }); FX.spark(ix, iy, '255,200,120', 3, 160); } for (const o of G.enemies) if (!o.dead && Math.hypot(o.x - x, (o.y - y) / 0.62) < R) { const dd = hurtEnemy(o, dm, 'building', { acc: 1 }); if (dd > 0) { G.dmg.building -= dd; G.dmg.skill = (G.dmg.skill || 0) + dd; G.tdRainD = (G.tdRainD || 0) + dd; } } sfx('thud', 0.4); } });
    G.queue.push({ t: 1.4, fn: () => { if (FX.scorch) FX.scorch(x, y, R * 0.7); } }); }
  else { const lv = Math.min(5, 1 + Math.floor(((G.cfg.act | 0) >= 2 || G.nm ? 30 : 0) / 10 + G.ch / 8)), home = { lv, x, y: y + 20, tdF: 1 }, n0 = (G.allies || []).length;
    for (const ty of ['s_spear', 's_sword', lv >= 2 ? 's_archer' : 's_spear']) spawnSoldier(home, ty);
    (G.allies || []).slice(n0).forEach((a, i) => { a.t = a.life = TD1.K.rfLife; a.tdRf = 1; a.x = x + (i - 1) * 34; a.y = y - 30; a.outT = 0; a.rx = a.x; a.ry = y; }); FX.ring(x, y, 90, '255,230,160', 0.5, 8); FX.smoke(x, y, 10, '220,210,190', 22, 50); sfx('build'); sfx('warn', 0.4); }
  return true; }
function tdSkTick(dt) { if (!TD1.on || !TD1.K.b2 || !G) return; G.tdCd = G.tdCd || { rain: 8, reinf: 12 }; for (const k in G.tdCd) G.tdCd[k] = Math.max(0, G.tdCd[k] - dt);
  if (G.auto && isNight()) { if (tdSkOn('rain') && G.tdCd.rain <= 0) { const e = densest(G.shrine.x, G.shrine.y - 300, 900); if (e) { let n = 0; for (const o of G.enemies) if (Math.hypot(o.x - e.x, o.y - e.y) < TD1.K.rainR) n++; if (n >= 5) tdSkCast('rain', e.x, e.y); } }
    if (tdSkOn('reinf') && G.tdCd.reinf <= 0) { const sh = G.shrine; let n = 0, best = null, bd = 1e9; for (const o of G.enemies) { const dd = Math.hypot(o.x - sh.x, o.y - sh.y); if (dd < 520) { n++; if (dd < bd) { bd = dd; best = o; } } } if (n >= 4 && best) tdSkCast('reinf', best.x, best.y + 40); } } }
const TD1UI = { rain: [22, 1092, 84, 84], reinf: [22, 992, 84, 84], call: [22, 892, 84, 84] };
function td1Hud() { if (!TD1.on || !G || !isNight()) { UI.td1 = null; return; } UI.td1 = {}; const cd = G.tdCd || {};
  const one = (k, ic, ready, frac, label) => { const [x, y, w, h] = TD1UI[k], cx = x + w / 2, cy = y + h / 2, r = w / 2; ctx.save(); circle(cx, cy + 4, r); ctx.fillStyle = 'rgba(8,12,16,.6)'; ctx.fill(); circle(cx, cy, r); ctx.fillStyle = '#1B2238'; ctx.fill(); ctx.save(); circle(cx, cy, r - 4); ctx.clip(); const im = TD1IC[ic]; if (im) ctx.drawImage(im, cx - r + 2, cy - r + 2, w - 4, h - 4); ctx.restore();
    if (frac > 0) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r - 3, -Math.PI / 2, -Math.PI / 2 + TAU * frac); ctx.closePath(); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fill(); }
    circle(cx, cy, r); ctx.strokeStyle = G.tdAim === k ? '#fff' : ready ? '#F5B731' : '#3A2418'; ctx.lineWidth = G.tdAim === k ? 6 : 4; ctx.stroke(); if (ready && G.tdAim !== k) { const a = 0.45 + 0.4 * Math.sin(G.t * 6); circle(cx, cy, r + 5); ctx.strokeStyle = 'rgba(245,183,49,' + a + ')'; ctx.lineWidth = 3; ctx.stroke(); }
    if (label) txt(label, cx, y + h + 12, 15, '#F4E9D2', 'center', '#1B2238', 4); ctx.restore(); UI.td1[k] = TD1UI[k]; };
  if (tdSkOn('rain')) one('rain', 'rain', cd.rain <= 0, Math.min(1, (cd.rain || 0) / TD1.K.rainCd), cd.rain > 0 ? String(Math.ceil(cd.rain)) : td('rain'));
  if (tdSkOn('reinf')) one('reinf', 'reinf', cd.reinf <= 0, Math.min(1, (cd.reinf || 0) / TD1.K.rfCd), cd.reinf > 0 ? String(Math.ceil(cd.reinf)) : td('reinf'));
  if (tdCallOk()) one('call', 'beacon', true, 0, '+' + Math.round(TD1.K.callB + TD1.K.callK * (curN().dur - G.time)));
}
function td1Ptr(q) { if (!TD1.on || !G) return false; if (!isNight()) { G.tdAim = null; return false; } const U = UI.td1 || {};
  for (const k of ['rain', 'reinf']) if (U[k] && inR(q, U[k])) { if (G.tdCd && G.tdCd[k] <= 0) { G.tdAim = G.tdAim === k ? null : k; if (G.tdAim) G.bubble = { s: td('aim'), t: 2 }; sfx('card', 0.5); } return true; }
  if (U.call && inR(q, U.call)) { tdCall(); return true; }
  if (G.tdAim) { const wx = camX + q.x / zoom, wy = camY + q.y / zoom; tdSkCast(G.tdAim, wx, wy); return true; }
  return false; }
function td1AimDraw() { if (!TD1.on || !G || !G.tdAim || !isNight()) return; const p = G.player, R = G.tdAim === 'rain' ? TD1.K.rainR : 70; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, 0.62); ctx.setLineDash([10, 10]); circle(0, 0, R); ctx.strokeStyle = 'rgba(255,220,140,' + (0.5 + 0.3 * Math.sin(G.t * 8)) + ')'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
TD1.dbg = () => ({ spr: Object.keys(SPR).filter(k => /barrel|rack|td1_|_head/.test(k)), meta: Object.keys(SMETA).filter(k => /barrel|rack/.test(k)), ic: Object.keys(TD1IC) });
TD1.qa = { cast: (k, x, y) => { G.tdCd = G.tdCd || {}; G.tdCd[k] = 0; return tdSkCast(k, x, y); }, call: () => { const ok = tdCallOk(); tdCall(); return ok; }, pick: t => tdPick(t, TUR[t.type]) }; /* TD1-qa 시험 창구 */

const JZB = window.JZB = {
  preComp: ids => { try { for (const id of ids || []) { const C = COMP[id]; if (!C) continue; need(C.spr); const sp = SPR[C.spr]; if (sp && sp.anims) ['idle', 'walk', 'atk'].forEach(a => needAnim(sp, a)); } } catch (e) {} return 1; },   /*SM1-pre 동료 그림 미리 불러오기 */
  buildWalls,
  testUlt: () => { if (G) { G.ult = 0; G.cutin = null; useUlt(); } return 1; },   /* 시험용 */
  testFreeze: on => { paused = !!on; return paused; }, /* 시험용: 터지는 순간 멈추고 찍기(사용자 흐름에서는 안 씀) */
  testLevelUp: o => { if (!G) return 0; o = o || {}; if (o.build) { const em = PADS.map((q, i) => i).filter(i => !G.turrets.some(t => t.pad === i)); if (em.length) { G.gold += 9999; G._fb = 1; build(em[0], o.build); G._fb = 0; } } if (o.sk) G.sk = Object.assign({}, o.sk); if (o.legend) G.lgForce = 1; if (o.nm) G.nm = true; openLevel(); return 1; },   /* 시험용(화면 확인), 사용자 흐름에서는 안 불림 */
  repairAll: () => rpAll(), repairList: () => rpList().map(o => [o === G.shrine ? 'shrine' : typeof o === 'string' ? o : (o.ruin ? 'ruin:' : '') + o.type, rpCost(o)]), /* RPR1-api */ start: cfg => { window.__kzHold = 0; /* HOLD1-reset */ newGame(cfg); try { if ((G.ch === 1 && !G.nm && !(G.cfg && (G.cfg.act || (G.cfg.mode && G.cfg.mode !== 'adventure'))) && window.JZMeta && JZMeta.save && (JZMeta.save().plays | 0) <= 1) && TUR.arrow) { let bi = -1, bd = 1e9; for (let i = 0; i < PADS.length; i++) { const q = PADS[i]; if (q[1] > G.shrine.y) continue; const dd = Math.hypot(q[0] - G.shrine.x, q[1] - G.shrine.y); if (dd < bd) { bd = dd; bi = i; } } if (bi >= 0) { const d = TUR.arrow; G.turrets.push({ type: 'arrow', lv: 1, pad: bi, x: PADS[bi][0], y: PADS[bi][1], r: 16, hp: d.hp, max: d.hp, cd: 0.4, hitT: 0, pulse: 0, fire: 0, rise: 0.45, free: 1 }); setTimeout(() => { if (G && G.phase === 'day') G.banner = { s: window.IS_EN ? 'Cheoyong built a watchtower for you' : '처용이 미리 세워 둔 망루', sub: window.IS_EN ? 'Build more on empty spots' : '빈 자리에 시설을 더 세우세요', t: 2.6, kind: 'win' }; }, 3600); } } } catch (e) {} /* OC4-tower */ try { if (cfg && cfg.storyLine) setTimeout(() => { if (G && G.phase !== 'win' && G.phase !== 'lose') G.banner = { s: cfg.storyName || '', sub: cfg.storyLine, t: 3.1, kind: 'win' }; }, 300); } catch (e) {} /* 판 시작 장 한 줄 이야기(세계관 11-29) */ try { setTrait(); } catch (e) {} try { kiunInit(); } catch (e) {} try { loadSkSet(); } catch (e) {} try { logInit(); } catch (e) {} try { newBuildIntro(); } catch (e) {} try { newSkillIntro(); } catch (e) {} },
  hide: () => { stage.style.display = 'none'; setBgm(''); G = null; },
  onEnd: defaultEnd,
  CHAPTERS: D.CHAPTERS.map(c => ({ n: c.n, name: c.name, theme: c.theme, waves: c.nights })),
  /* 시험용 */
  caps: { tCap: (k, h) => tCap(k, h), slotMax: h => slotMax(h), block: k => buildBlock(k) },
  runLog: runLogAll, ui4End: w => { if (G && G.phase !== 'win' && G.phase !== 'lose') endGame(!!w); return 1; }, /* UI4-test 시험용: 판 끝내기 */
  get G() { return G; }, pause: on => pause(!!on), get paused() { return paused; }, startNight, pickSkill, build, useUlt, useCult, spawnBig, openLevel, levelChoices
};
const defaultEndRef = defaultEnd;
/* 새 기술(카드)이 열린 장을 처음 시작할 때 소개 창. 건물 창이 떠 있으면 닫힌 뒤 띄운다 */
function newSkillIntro() {
  if (!G || G.nm || !D.SK_UNLOCK) return; let seen = {}; try { seen = JSON.parse(localStorage.getItem('kz_sseen') || '{}'); } catch (e) {}
  const ks = Object.keys(D.SK_UNLOCK).filter(k => D.SK_UNLOCK[k] > 1 && D.SK_UNLOCK[k] <= G.ch && !seen[k]); if (!ks.length) return;
  for (const k of ks) seen[k] = 1; try { localStorage.setItem('kz_sseen', JSON.stringify(seen)); } catch (e) {}
  const show = ks.filter(k => D.SK_UNLOCK[k] === G.ch).concat(ks.filter(k => D.SK_UNLOCK[k] !== G.ch)).slice(0, 3).map(k => SKILLS.find(s => s.id === k)).filter(Boolean);
  const nx = Object.keys(D.SK_UNLOCK).filter(k => D.SK_UNLOCK[k] > G.ch).sort((a, b) => D.SK_UNLOCK[a] - D.SK_UNLOCK[b])[0];
  const pop = () => {
    const box = document.createElement('div'); box.id = 'kzNewS';
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55)';
    box.innerHTML = '<div style="width:min(86vw,420px);background:linear-gradient(#2a2a4a,#151528);border:3px solid #9ef0e0;border-radius:20px;padding:18px;color:#fff;text-align:center;font-family:inherit;box-shadow:0 10px 30px rgba(0,0,0,.6)">' +
      '<div style="font-size:24px;font-weight:900;color:#9ef0e0;margin-bottom:10px">새 기술이 열렸어요!</div>' +
      show.map(s => '<div style="display:flex;gap:12px;align-items:center;text-align:left;margin:8px 0;background:rgba(255,255,255,.06);border-radius:14px;padding:8px"><img src="' + KZSK(s.id) /* UI3-sk5 */ + '" style="flex:0 0 64px;width:64px;height:64px;object-fit:cover;border-radius:12px" onerror="this.style.visibility=\'hidden\'"><div><b style="font-size:19px">' + s.n + '</b><div style="font-size:15px;color:#dfe6ff;line-height:1.3">' + s.d(1) + '</div></div></div>').join('') +
      '<div style="font-size:15px;color:#c8d0e8;margin-top:6px">신력이 차오를 때 카드로 나와요' + (nx ? ' · 다음 기술은 ' + D.SK_UNLOCK[nx] + '장' : '') + '<br>영웅을 데려가면 그 영웅 전용 카드도 나와요</div>' +
      '<div id="kzNewSok" style="margin-top:12px;display:inline-block;padding:10px 40px;border-radius:14px;background:linear-gradient(#bff8ec,#5fd0b8);color:#08302a;font-weight:900;font-size:20px;cursor:pointer">확인</div></div>';
    document.body.appendChild(box); window.__kzHold = (window.__kzHold || 0) + 1; let shut = false; const close = () => { if (shut) return; shut = true; box.remove(); window.__kzHold = Math.max(0, (window.__kzHold || 1) - 1); }; box.querySelector('#kzNewSok').addEventListener('click', close); /* HOLD1-s 안내 창 동안 일시정지, 확인으로만 닫기 */
  };
  if (document.getElementById('kzNewB')) { const iv = setInterval(() => { if (!document.getElementById('kzNewB')) { clearInterval(iv); pop(); } }, 300); } else pop();
}
/* 새 건물이 열린 장을 처음 시작할 때 소개 창 */
function newBuildIntro() {
  if (!G || G.nm || !D.TUR_UNLOCK) return; let seen = {}; try { seen = JSON.parse(localStorage.getItem('kz_bseen') || '{}'); } catch (e) {}
  const ks = Object.keys(D.TUR_UNLOCK).filter(k => D.TUR_UNLOCK[k] > 1 && D.TUR_UNLOCK[k] <= G.ch && !seen[k]); if (!ks.length) return;
  for (const k of ks) seen[k] = 1; try { localStorage.setItem('kz_bseen', JSON.stringify(seen)); } catch (e) {}
  const show = ks.filter(k => D.TUR_UNLOCK[k] === G.ch).concat(ks.filter(k => D.TUR_UNLOCK[k] !== G.ch)).slice(0, 3);
  const box = document.createElement('div'); box.id = 'kzNewB';
  box.style.cssText = 'position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55)';
  box.innerHTML = '<div style="width:min(86vw,420px);background:linear-gradient(#2a2a4a,#151528);border:3px solid #e8c868;border-radius:20px;padding:18px;color:#fff;text-align:center;font-family:inherit;box-shadow:0 10px 30px rgba(0,0,0,.6)">' +
    '<div style="font-size:24px;font-weight:900;color:#ffe08a;margin-bottom:10px">새 건물이 열렸어요!</div>' +
    show.map(k => '<div style="display:flex;gap:12px;align-items:center;text-align:left;margin:8px 0;background:rgba(255,255,255,.06);border-radius:14px;padding:8px"><div style="flex:0 0 72px;height:72px;background:#f4e6c0 url(sprites/' + TUR[k].spr + '.png) center/contain no-repeat;border-radius:10px"></div><div><b style="font-size:19px">' + TUR[k].name + '</b><div style="font-size:15px;color:#dfe6ff;line-height:1.35">' + TUR[k].d + '</div></div></div>').join('') +
    '<div id="kzNewBok" style="margin-top:12px;display:inline-block;padding:10px 40px;border-radius:14px;background:linear-gradient(#ffe48a,#f2b63a);color:#3a1a00;font-weight:900;font-size:20px;cursor:pointer">확인</div></div>';
  document.body.appendChild(box); window.__kzHold = (window.__kzHold || 0) + 1; let shut = false; const close = () => { if (shut) return; shut = true; box.remove(); window.__kzHold = Math.max(0, (window.__kzHold || 1) - 1); }; box.querySelector('#kzNewBok').addEventListener('click', close); /* HOLD1-b */
}
/* FT1-blk 첫 10분: 첫 레벨업 카드(공격 기술 희귀 +2단계로 3장)·고른 뒤 각성 충격파, 작은 우두머리(체력 60%)·처치 때 남은 적 연쇄 정리+느린 화면, 단계 기록 ft_* */
function ft1Step(s, x) { try { if (window.kzStep) window.kzStep(s, 1, x); } catch (e) {} }
function ft1Cards(list) { try { if (!G || !G.ft1 || G.__ft1c) return list; G.__ft1c = 1; G.__ft1pk = 1; const out = list.filter(s => s.kind !== 'legend'); const okS = s => s.kind === 'atk' && !s.hero && !s.evo && skLv(s.id) + 2 <= s.max && (!s.need || s.need(G)) && (!s.act || actNowSk() >= s.act) && skSetOk(s) && (!s.kiun || (G.kiunEls || []).indexOf(s.kiun) >= 0) && (!D.skUnlocked || D.skUnlocked(s.id, G.ch, G.nm)); const pool = SKILLS.filter(s => okS(s) && !out.some(o => o.id === s.id)); for (let g = 0; g < 6 && out.filter(okS).length < 3 && pool.length; g++) { const c = pool.splice((Math.random() * pool.length) | 0, 1)[0], i = out.findIndex(o => !okS(o)); if (i >= 0) out[i] = c; else if (out.length < 3) out.push(c); else break; } return out.map(s => okS(s) ? Object.assign({}, s, { rar: 'rare' }) : s); } catch (e) { return list; } }
function ft1Tick() { try { const p = G.player, E = window.IS_EN;
  if (!G.__ft1s) { G.__ft1s = 1; ft1Step('ft_start', G.nights.length + 'n'); }
  if (G.phase === 'night' && !G.__ft1n0) G.__ft1n0 = performance.now();
  if (G.__ft1pk === 1 && G.phase === 'night' && G.__ft1c) { G.__ft1pk = 2; ft1Step('ft_lv1', ((performance.now() - (G.__ft1n0 || G.startT)) / 1000).toFixed(1) + 's');   /* 각성 충격파: 고른 기술이 바로 눈에 띄게 */
    G.slowmo = Math.max(G.slowmo || 0, 0.5); G.flash = { c: '255,236,170', t: 0.35 }; FX.shake = Math.max(FX.shake || 0, 0.35); FX.ring(p.x, p.y, 300, '255,215,110', 0.9, 16); FX.ring(p.x, p.y, 180, '160,255,220', 0.6, 10); FX.spark(p.x, p.y - 40, '255,230,150', 40, 420); sfx('boom', 0.7);
    for (const e of G.enemies) { if (e.dead || e.boss || Math.hypot(e.x - p.x, e.y - p.y) > 300) continue; const d0 = Math.hypot(e.x - p.x, e.y - p.y); G.queue.push({ t: d0 / 900, fn: () => { if (!e.dead) { FX.skyBolt(e.x, e.y, '255,220,140', 0.9); hurtEnemy(e, e.elite ? e.max * 0.35 : e.hp + 1, 'player'); } } }); }
    G.title = { s: E ? 'Power awakened!' : '신력 각성!', sub: E ? 'Your skill jumped 2 levels' : '기술이 한 번에 2단계 올랐다', t: 2.2, big: 1 }; }
  const N = curN(); if (N && N.ft1Boss) { const bs = G.enemies.find(e => e.boss && !e.dead && !e.nem);
    if (bs && !bs.__ft1) { bs.__ft1 = 1; bs.hp *= 0.6; bs.max *= 0.6; G.__ft1b = bs; G.queue.push({ t: 2.6, fn: () => { G.banner = { s: E ? 'A mini boss appears!' : '작은 우두머리 등장!', sub: E ? 'Defeat it to save the village' : '쓰러뜨리면 마을을 지킨다', t: 2.4, kind: 'boss' }; } }); /* 기존 우두머리 등장 글이 지나간 뒤 */ }
    if (G.__ft1b && G.__ft1b.dead && !G.__ft1k) { G.__ft1k = 1; const b = G.__ft1b; ft1Step('ft_boss', Math.round((performance.now() - G.startT) / 1000) + 's');   /* 시원한 처치: 느린 화면, 금빛 고리 셋, 남은 적이 가까운 순서로 터짐, 곧 새벽 */
      G.slowmo = Math.max(G.slowmo || 0, 1.1); G.flash = { c: '255,240,190', t: 0.6 }; FX.shake = 0.9; for (let i = 0; i < 3; i++) G.queue.push({ t: 0.12 + i * 0.22, fn: () => { FX.ring(b.x, b.y - 30, 200 + i * 180, i === 1 ? '255,255,255' : '255,210,90', 0.9, 14 - i * 3); FX.explode(b.x + rnd(-80, 80), b.y - rnd(20, 120), 110); sfx('boom', 0.8); } });
      const L = G.enemies.filter(e => !e.dead).sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y)); L.forEach((e, i) => G.queue.push({ t: 0.35 + Math.min(1.4, i * 0.045), fn: () => { if (!e.dead) { FX.skyBolt(e.x, e.y, '255,215,120', 1.1); hurtEnemy(e, e.hp + 1, 'player'); } } }));
      G.title = { s: E ? 'Village saved!' : '마을을 지켜냈다!', sub: E ? 'Mini boss defeated' : '작은 우두머리 처치', t: 2.8, big: 1 }; G.time = Math.max(G.time, N.dur - 2.2); } }
} catch (e) {} }
$('btnStart').addEventListener('click', () => { const ch = +($('selCh').value || 1); newGame({ chapter: ch, companions: ['dokkaebi', 'samjoko'] }); });
setTimeout(() => { if (!window.JZMETA) $('ovTitle').classList.add('on'); }, 0);

/* SUR1-core 전투 중 깜짝 재미 (12-03): 같은 장도 판마다 다른 이야기 — 보물 도깨비 · 운명의 부적 · 정예 특성 · 떠돌이 보부상.
   - 모험(adventure)만. 1장 첫 판(G.ft1·firstPlay)·월드보스엔 안 나옴.
   - 운영 설정: 서버 kz_live/config 의 sur 칸(로비가 받아 둔 localStorage kz_live_cache 를 판 시작 때 읽음). 예
     { "sur": { "on": true, "gob": { "on": true, "per": 1, "sec": 10, "lsh": 0.3 }, "charm": { "on": true, "from": 2, "every": 3 },
                "elite": { "on": true, "from": 4, "p": 1 }, "shop": { "on": true, "p": 0.3, "max": 2 } } }
     on:false 면 전부 끔. 시험 기기는 window.KZSUR 로 덮어쓸 수 있음.
   - 화면: 가운데 띠·머리 위 아이콘 없음. 도깨비는 화면 밖이면 가장자리 화살표, 정예 특성은 몸 둘레 색 테두리와 몸짓. */
const SUR_DEF = { on: true, gob: { on: true, per: 1, sec: 10, lsh: 0.3 }, charm: { on: true, from: 2, every: 3 }, elite: { on: true, from: 4, p: 1 }, shop: { on: true, p: 0.3, max: 2 } };
const SUR_LI = { ko: 0, en: 1, zh: 2, 'zh-TW': 3, ja: 4, vi: 5, fr: 6, es: 7, pt: 8, id: 9, th: 10, ar: 11 };
const SUR_T = {
  caught: ['잡았다!', 'Caught!', '抓到了！', '抓到了！', 'つかまえた！', 'Bắt được rồi!', 'Attrapé !', '¡Atrapado!', 'Peguei!', 'Tertangkap!', 'จับได้แล้ว!', 'أمسكتُه!'],
  laugh: ['히히히! 놓쳤지롱~', 'Hee-hee! Too slow~', '嘻嘻！没抓到~', '嘻嘻！沒抓到~', 'ひひひ！おそいよ〜', 'Hí hí! Chậm quá~', 'Hi hi ! Trop lent~', '¡Ji, ji! Muy lento~', 'Hi-hi! Lento demais~', 'Hihihi! Kelamaan~', 'ฮิฮิ! ช้าไปนะ~', 'هيهي! بطيء جدًا~'],
  shard: ['전설 조각 +1', 'Legend shard +1', '传说碎片 +1', '傳說碎片 +1', '伝説のかけら +1', 'Mảnh huyền thoại +1', 'Fragment légendaire +1', 'Fragmento legendario +1', 'Fragmento lendário +1', 'Pecahan legenda +1', 'เศษตำนาน +1', 'شظية أسطورية +1'],
  coin: ['엽전', 'coins', '铜钱', '銅錢', '銭', 'xu', 'pièces', 'monedas', 'moedas', 'koin', 'เหรียญ', 'عملات'],
  chTitle: ['운명의 부적', 'Charm of Fate', '命运符咒', '命運符咒', '運命のお札', 'Bùa định mệnh', 'Talisman du destin', 'Amuleto del destino', 'Amuleto do destino', 'Jimat takdir', 'ยันต์แห่งโชคชะตา', 'تميمة القدر'],
  chSub: ['이번 밤에만 걸리는 부적 하나를 고르세요', 'Pick one charm for this night only', '选择一张仅本夜生效的符咒', '選擇一張僅本夜生效的符咒', '今夜だけ効くお札を1枚選ぼう', 'Chọn 1 lá bùa chỉ cho đêm nay', 'Choisissez un talisman pour cette nuit', 'Elige un amuleto solo para esta noche', 'Escolha um amuleto só para esta noite', 'Pilih satu jimat khusus malam ini', 'เลือกยันต์ 1 ใบ ใช้ได้เฉพาะคืนนี้', 'اختر تميمة لهذه الليلة فقط'],
  shTitle: ['떠돌이 보부상', 'Wandering Peddler', '流浪货郎', '流浪貨郎', 'さすらいの行商人', 'Người bán rong', 'Colporteur errant', 'Buhonero errante', 'Mascate andarilho', 'Pedagang keliling', 'พ่อค้าเร่', 'البائع المتجول'],
  shSub: ['엽전을 받고 이번 판에만 쓰는 물건을 팝니다', 'Sells goods for this run only, for coins', '用铜钱购买仅本局有效的道具', '用銅錢購買僅本局有效的道具', '銭で、この戦いだけの品を売るよ', 'Bán đồ chỉ dùng trong trận này, trả bằng xu', 'Des objets pour cette partie, contre des pièces', 'Vende objetos solo para esta partida', 'Vende itens só para esta partida', 'Menjual barang khusus ronde ini', 'ขายของใช้ได้เฉพาะรอบนี้ แลกด้วยเหรียญ', 'يبيع أغراضًا لهذه الجولة فقط مقابل العملات'],
  skip: ['그냥 보낸다', 'Send him off', '让他走吧', '讓他走吧', '見送る', 'Cho đi', 'Le laisser partir', 'Despedirlo', 'Dispensar', 'Biarkan pergi', 'ปล่อยไป', 'دعه يذهب'],
  skipD: ['아무것도 사지 않고 엽전을 아낀다', 'Buy nothing and keep your coins', '不买，省下铜钱', '不買，省下銅錢', '何も買わず銭をとっておく', 'Không mua, giữ xu', 'Ne rien acheter, garder les pièces', 'No comprar y guardar monedas', 'Não comprar e guardar moedas', 'Tidak beli, simpan koin', 'ไม่ซื้อ เก็บเหรียญไว้', 'لا تشترِ شيئًا واحتفظ بعملاتك'],
  short: ['엽전이 모자라요', 'Not enough coins', '铜钱不足', '銅錢不足', '銭が足りない', 'Không đủ xu', 'Pas assez de pièces', 'Faltan monedas', 'Moedas insuficientes', 'Koin kurang', 'เหรียญไม่พอ', 'عملات غير كافية'],
};
const SUR_CH = {   /* 운명의 부적: 위험과 보상 (그 밤만) */
  horde: { img: 'c_horde', n: ['백귀야행 부적', 'Night Parade Charm', '百鬼夜行符', '百鬼夜行符', '百鬼夜行の札', 'Bùa Bách quỷ dạ hành', 'Talisman de la horde', 'Amuleto de la horda', 'Amuleto da horda', 'Jimat pawai setan', 'ยันต์ขบวนผีร้อย', 'تميمة موكب الأشباح'],
    d: ['좀비 +30% · 엽전 +50%', 'Zombies +30% · Coins +50%', '僵尸 +30% · 铜钱 +50%', '殭屍 +30% · 銅錢 +50%', 'ゾンビ +30% · 銭 +50%', 'Zombie +30% · Xu +50%', 'Zombies +30 % · Pièces +50 %', 'Zombis +30% · Monedas +50%', 'Zumbis +30% · Moedas +50%', 'Zombi +30% · Koin +50%', 'ซอมบี้ +30% · เหรียญ +50%', 'زومبي +30% · عملات +50%'] },
  glass: { img: 'c_glass', n: ['깨진 옥 부적', 'Cracked Jade Charm', '裂玉符', '裂玉符', 'ひび割れ玉の札', 'Bùa ngọc vỡ', 'Talisman de jade fêlé', 'Amuleto de jade roto', 'Amuleto de jade rachado', 'Jimat giok retak', 'ยันต์หยกร้าว', 'تميمة اليشم المتشقق'],
    d: ['처용 체력 −20% · 공격 +25%', 'Cheoyong HP −20% · Attack +25%', '处容体力 −20% · 攻击 +25%', '處容體力 −20% · 攻擊 +25%', '処容の体力 −20% · 攻撃 +25%', 'Máu Cheoyong −20% · Công +25%', 'PV de Cheoyong −20 % · Attaque +25 %', 'Vida de Cheoyong −20% · Ataque +25%', 'Vida de Cheoyong −20% · Ataque +25%', 'HP Cheoyong −20% · Serangan +25%', 'พลังชีวิตชออง −20% · โจมตี +25%', 'صحة تشويونغ −20% · الهجوم +25%'] },
  elite: { img: 'c_elite', n: ['보물 지킴이 부적', 'Treasure Keeper Charm', '宝物守卫符', '寶物守衛符', '宝の番人の札', 'Bùa giữ báu vật', 'Talisman du gardien', 'Amuleto del guardián', 'Amuleto do guardião', 'Jimat penjaga harta', 'ยันต์ผู้เฝ้าสมบัติ', 'تميمة حارس الكنز'],
    d: ['정예 1마리 추가 · 승리하면 장비 상자 확률↑', 'One extra elite · Better gear chest odds on victory', '额外精英 1 只 · 胜利时装备箱几率↑', '額外精英 1 隻 · 勝利時裝備箱機率↑', '精鋭が1体増える · 勝てば装備箱の確率↑', 'Thêm 1 tinh anh · Thắng thì dễ ra rương trang bị', 'Un élite en plus · Coffre d’équipement plus probable', 'Un élite extra · Más probabilidad de cofre de equipo', 'Um elite extra · Mais chance de baú de equipamento', 'Tambah 1 elite · Peluang peti perlengkapan↑', 'ศัตรูชั้นยอด +1 · ชนะแล้วโอกาสได้หีบอุปกรณ์↑', 'نخبة إضافي · فرصة أعلى لصندوق عتاد عند الفوز'] },
  swift: { img: 'c_swift', n: ['바람 귀신 부적', 'Wind Ghost Charm', '风鬼符', '風鬼符', '風の鬼の札', 'Bùa ma gió', 'Talisman du spectre du vent', 'Amuleto del espíritu del viento', 'Amuleto do espírito do vento', 'Jimat hantu angin', 'ยันต์ผีลม', 'تميمة شبح الريح'],
    d: ['좀비 이동 +15% · 경험치 +40%', 'Zombie speed +15% · EXP +40%', '僵尸移速 +15% · 经验 +40%', '殭屍移速 +15% · 經驗 +40%', 'ゾンビの速さ +15% · 経験値 +40%', 'Tốc độ zombie +15% · EXP +40%', 'Vitesse des zombies +15 % · EXP +40 %', 'Velocidad zombi +15% · EXP +40%', 'Velocidade zumbi +15% · EXP +40%', 'Kecepatan zombi +15% · EXP +40%', 'ซอมบี้เร็วขึ้น +15% · EXP +40%', 'سرعة الزومبي +15% · الخبرة +40%'] },
  calm: { img: 'c_calm', n: ['평온 부적', 'Calm Charm', '平静符', '平靜符', '平穏の札', 'Bùa bình yên', 'Talisman du calme', 'Amuleto de la calma', 'Amuleto da calma', 'Jimat tenang', 'ยันต์สงบ', 'تميمة السكينة'],
    d: ['아무 일도 일어나지 않는다', 'Nothing happens', '什么也不会发生', '什麼也不會發生', '何も起こらない', 'Không có gì xảy ra', 'Rien ne se passe', 'No pasa nada', 'Nada acontece', 'Tidak terjadi apa-apa', 'ไม่มีอะไรเกิดขึ้น', 'لا يحدث شيء'] },
};
const SUR_SH = {   /* 떠돌이 보부상 물건 (이번 판만) */
  blade: { ic: 'img/skills/power.webp', k: 1.0, n: ['명검 숫돌', 'Master Whetstone', '名剑磨石', '名劍磨石', '名刀の砥石', 'Đá mài kiếm quý', 'Pierre à aiguiser', 'Piedra de afilar', 'Pedra de afiar', 'Batu asah pusaka', 'หินลับดาบวิเศษ', 'حجر شحذ السيف'],
    d: ['처용 공격 +12%', 'Cheoyong attack +12%', '处容攻击 +12%', '處容攻擊 +12%', '処容の攻撃 +12%', 'Công Cheoyong +12%', 'Attaque de Cheoyong +12 %', 'Ataque de Cheoyong +12%', 'Ataque de Cheoyong +12%', 'Serangan Cheoyong +12%', 'โจมตีชออง +12%', 'هجوم تشويونغ +12%'] },
  ginseng: { ic: 'sprites/base.png', k: 0.9, n: ['백년 산삼', 'Century Ginseng', '百年山参', '百年山參', '百年の山人参', 'Sâm trăm năm', 'Ginseng centenaire', 'Ginseng centenario', 'Ginseng centenário', 'Ginseng seratus tahun', 'โสมร้อยปี', 'جينسنغ المئة عام'],
    d: ['처용 최대 체력 +18%, 그만큼 회복', 'Cheoyong max HP +18% and heal it', '处容最大体力 +18% 并回复', '處容最大體力 +18% 並回復', '処容の最大体力 +18%、その分回復', 'Máu tối đa Cheoyong +18% và hồi phục', 'PV max de Cheoyong +18 % et soin', 'Vida máx. de Cheoyong +18% y cura', 'Vida máx. de Cheoyong +18% e cura', 'HP maks Cheoyong +18% dan pulih', 'พลังชีวิตสูงสุดชออง +18% และฟื้นฟู', 'أقصى صحة لتشويونغ +18% مع شفاء'] },
  oil: { ic: 'sprites/tower_arrow.png', k: 1.0, n: ['불화살 기름', 'Fire-Arrow Oil', '火箭油', '火箭油', '火矢の油', 'Dầu tên lửa', 'Huile à flèches', 'Aceite de flechas', 'Óleo de flechas', 'Minyak panah api', 'น้ำมันธนูไฟ', 'زيت السهام النارية'],
    d: ['시설 피해 +12%', 'Building damage +12%', '设施伤害 +12%', '設施傷害 +12%', '施設のダメージ +12%', 'Sát thương công trình +12%', 'Dégâts des bâtiments +12 %', 'Daño de edificios +12%', 'Dano de construções +12%', 'Kerusakan bangunan +12%', 'ความเสียหายสิ่งก่อสร้าง +12%', 'ضرر المباني +12%'] },
  pouch: { ic: 'sprites/mine.png', k: 0.8, n: ['복주머니', 'Lucky Pouch', '福袋', '福袋', '福袋', 'Túi phúc', 'Bourse porte-bonheur', 'Bolsa de la suerte', 'Bolsa da sorte', 'Kantong hoki', 'ถุงโชคลาภ', 'كيس الحظ'],
    d: ['줍는 엽전 +20%', 'Coins picked up +20%', '拾取铜钱 +20%', '拾取銅錢 +20%', '拾う銭 +20%', 'Xu nhặt được +20%', 'Pièces ramassées +20 %', 'Monedas recogidas +20%', 'Moedas coletadas +20%', 'Koin dipungut +20%', 'เหรียญที่เก็บได้ +20%', 'العملات المجموعة +20%'] },
  tonic: { ic: 'sprites/base.png', k: 0.8, n: ['사당 수호 향', 'Shrine Incense', '祠堂守护香', '祠堂守護香', '祠の守り香', 'Hương giữ miếu', 'Encens du sanctuaire', 'Incienso del santuario', 'Incenso do santuário', 'Dupa penjaga kuil', 'ธูปพิทักษ์ศาล', 'بخور الضريح'],
    d: ['사당 내구도 +10%, 30% 수리', 'Shrine durability +10%, repair 30%', '祠堂耐久 +10%，修复 30%', '祠堂耐久 +10%，修復 30%', '祠の耐久 +10%、30% 修理', 'Độ bền miếu +10%, sửa 30%', 'Sanctuaire +10 %, répare 30 %', 'Santuario +10%, repara 30%', 'Santuário +10%, repara 30%', 'Kuil +10%, perbaiki 30%', 'ศาล +10% ซ่อม 30%', 'الضريح +10%، إصلاح 30%'] },
};
const SUR_EL = { split: '120,255,140', vamp: '255,40,70', thorn: '170,210,255', sprint: '255,170,40' };   /* 정예 특성 테두리 색 */
const SUR_IM = {}; function surIm(k) { if (SUR_IM[k] === undefined) { SUR_IM[k] = null; try { const im = new Image(); im.onload = () => { SUR_IM[k] = im; }; im.src = 'img/sur/sur_' + k + '.webp'; } catch (e) {} } return SUR_IM[k]; }
function surL(a) { const i = SUR_LI[window.JZL] != null ? SUR_LI[window.JZL] : (window.IS_EN ? 1 : 0); return a[i] || a[1] || a[0]; }
function surMerge(a, b) { const o = Object.assign({}, a); for (const k in b || {}) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? Object.assign({}, a[k] || {}, b[k]) : b[k]; return o; }
function surGch() { const c = G.cfg || {}; return c.act >= 2 ? 30 * (c.act - 1) + G.ch : G.nm ? 30 + G.ch : G.ch; }
function surOn() {
  if (!G) return null; if (G.sur) return G.sur.off ? null : G.sur;
  let c = {}; try { const j = JSON.parse(localStorage.getItem('kz_live_cache') || 'null'); c = (j && j.config && j.config.sur) || {}; } catch (e) {} if (window.KZSUR) c = surMerge(c, window.KZSUR);
  const cfg = surMerge(SUR_DEF, c), cf = G.cfg || {};
  const off = cfg.on === false || (G.mode || 'adventure') !== 'adventure' || cf.wbBoss || G.ft1 || (cf.firstPlay && (cf.chapter | 0) === 1 && !cf.act && !cf.nightmare);
  G.sur = { off: !!off, cfg, gch: surGch(), n: { gob: 0, gobC: 0, charm: 0, shop: 0, elite: 0 }, lsh: 0, box: 0, coinK: 1, coinB: 1, bld: 1, hordeK: 0, xpK: 1, spK: 1, cm: null, gob: null, gobAt: null, nIdx: -1 };
  return off ? null : G.sur;
}
/* 낮이 오면: 지난 밤 부적 풀기 → 보부상(가끔) → 부적 고르기(3번째 밤마다) */
function surDay() {
  const S = surOn(); if (!S) return; surCharmOff(S); if (S.gob) surGobEnd(S, false);
  const C = S.cfg, n = G.night;
  if (C.shop.on !== false && n >= 1 && n < G.nights.length && S.n.shop < (C.shop.max || 2) && Math.random() < (+C.shop.p || 0)) G.daySteps.push(surShop);
  if (C.charm.on !== false && S.gch >= (C.charm.from || 2) && n < G.nights.length && (n + 1) % Math.max(1, C.charm.every || 3) === 0) G.daySteps.push(surCharm);
}
function surCards(title, sub, list) {
  G.phase = 'guard'; $('lvTitle').textContent = title; $('lvSub').textContent = sub; cards.innerHTML = '';
  for (const o of list) { const b = document.createElement('button'); b.className = 'card buff sur' + (o.dis ? ' dis' : ''); if (o.dis) b.style.opacity = '0.5';
    b.innerHTML = '<div class="ic" style="background:#2a1e14 url(' + o.ic + ') center/cover no-repeat;border-radius:16px"></div><div class="tx"><div class="n">' + o.n + (o.tag ? ' <em>' + o.tag + '</em>' : '') + '</div><div class="d">' + o.d + '</div></div>';
    if (!o.dis) b.addEventListener('click', () => { ovLevel.classList.remove('on'); try { o.fn(); } catch (e) { console.warn(e); } sfx('card'); nextDayStep(); });
    cards.appendChild(b); }
  ovLevel.classList.add('on');
}
function surCharm() {
  const S = G.sur; if (!S) return nextDayStep();
  const ks = Object.keys(SUR_CH).filter(k => k !== 'calm').sort(() => Math.random() - 0.5).slice(0, 2).concat(['calm']).sort(() => Math.random() - 0.5);
  surIm('c_horde');
  surCards(surL(SUR_T.chTitle), surL(SUR_T.chSub), ks.map(k => ({ ic: 'img/sur/sur_' + SUR_CH[k].img + '.webp', n: surL(SUR_CH[k].n), d: surL(SUR_CH[k].d), fn: () => surCharmOn(S, k) })));
}
function surCharmOn(S, k) {
  S.cm = k; S.n.charm++; if (G.log) G.log.cards.push(['sur_' + k, G.night + 1]);
  const p = G.player;
  if (k === 'horde') { S.hordeK = 0.3; S.coinK = 1.5; }
  else if (k === 'glass') { G.atk0 *= 1.25; p.max *= 0.8; p.hp = Math.min(p.hp, p.max); S.glass = 1; }
  else if (k === 'elite') { S.xEl = 1; S.box = 1; }
  else if (k === 'swift') { S.spK = 1.15; S.xpK = 1.4; }
  FX.ring(p.x, p.y - 20, 140, '255,220,120', 0.6, 8);
}
function surCharmOff(S) {
  if (!S.cm) return; const p = G.player;
  if (S.glass) { G.atk0 /= 1.25; const k = p.hp / p.max; p.max /= 0.8; p.hp = Math.min(p.max, p.max * k + p.max * 0.2 * 0); S.glass = 0; }
  S.hordeK = 0; S.coinK = 1; S.spK = 1; S.xpK = 1; S.xEl = 0; S.cm = null;
}
function surShop() {
  const S = G.sur; if (!S) return nextDayStep(); S.n.shop++;
  const price = k => Math.round((80 + 35 * G.night + 4 * Math.min(30, G.ch)) * SUR_SH[k].k);
  const ks = Object.keys(SUR_SH).sort(() => Math.random() - 0.5).slice(0, 3);
  const list = ks.map(k => { const c = price(k), dis = G.gold < c; return { ic: SUR_SH[k].ic, n: surL(SUR_SH[k].n), tag: c + ' ' + surL(SUR_T.coin), d: surL(SUR_SH[k].d) + (dis ? ' · ' + surL(SUR_T.short) : ''), dis, fn: () => surBuy(S, k, c) }; });
  list.splice((Math.random() * 4) | 0, 0, { ic: 'img/sur/sur_merchant.webp', n: surL(SUR_T.skip), d: surL(SUR_T.skipD), fn: () => {} });
  surCards(surL(SUR_T.shTitle), surL(SUR_T.shSub), list);
}
function surBuy(S, k, c) {
  if (G.gold < c) return; G.gold -= c; if (G.log) { G.log.cards.push(['shop_' + k, G.night + 1]); G.log.spent = (G.log.spent || 0) + c; }
  const p = G.player, sh = G.shrine;
  if (k === 'blade') G.atk0 *= 1.12;
  else if (k === 'ginseng') { const a = p.max * 0.18; p.max += a; p.hp = Math.min(p.max, p.hp + a); }
  else if (k === 'oil') S.bld *= 1.12;
  else if (k === 'pouch') S.coinB *= 1.2;
  else if (k === 'tonic') { sh.max *= 1.1; sh.hp = Math.min(sh.max, sh.hp + sh.max * 0.3); }
  sfx('coin'); FX.ring(p.x, p.y - 20, 110, '255,210,90', 0.5, 6);
}
/* 적이 나올 때: 바람 귀신 부적 속도, 정예 특성 */
function surSpawn(e, o) {
  const S = G.sur && !G.sur.off ? G.sur : null; if (!S) return;
  if (S.spK !== 1 && !e.boss) e.sp *= S.spK;
  if (!o.elite || e.boss || e.nem || o.surKid) return; const C = S.cfg.elite;
  if (C.on === false || S.gch < (C.from || 4) || Math.random() >= (C.p == null ? 1 : +C.p)) return;
  const L = Array.isArray(C.list) && C.list.length ? C.list.filter(k => SUR_EL[k]) : Object.keys(SUR_EL); const t = L[(Math.random() * L.length) | 0]; if (!t) return;
  e.surT = t; S.n.elite++;
  if (t === 'sprint') { e.sp *= 1.55; e.hp *= 0.85; e.max = e.hp; }
}
/* 피해 받을 때: 가시 방패(정면 피해 -40%), 보부상 기름(시설 피해) */
function surHurtK(e, src) {
  let k = 1; const S = G.sur; if (!S || S.off) return k;
  if (src === 'building') k *= S.bld;
  if (e.surT === 'thorn' && src !== 'skill' && G.player && e.y < G.player.y - 20) { k *= 0.6; if (Math.random() < 0.12) FX.ring(e.x, e.y - e.hh * 0.5, e.r * 1.7, SUR_EL.thorn, 0.15, 3); }
  return k;
}
/* 죽을 때: 분열·처치 보상 조금 더·부적 경험치 */
function surKill(e) {
  const S = G.sur; if (!S || S.off) return;
  if (S.xpK !== 1 && G.orbs.length) G.orbs[G.orbs.length - 1].v *= S.xpK;
  if (!e.surT) return;
  for (let i = 0; i < 4; i++) G.coins.push({ x: e.x, y: e.y, vx: rnd(-140, 140), vy: rnd(-90, 60), z: 0, vz: rnd(180, 320), t: 0, v: 1 });
  if (G.orbs.length) G.orbs[G.orbs.length - 1].v *= 1.3;
  if (e.surT === 'split') { for (const s of [-1, 1]) { const k = spawnEnemy(e.type, e.x + s * 26, e.y + rnd(-8, 8), { small: true, surKid: true }); k.hp = k.max = e.max * 0.12; k.sc = (e.sc || 1) * 0.7; k.r = e.r * 0.7; k.hh = e.hh * 0.7; k.cd = 0.5; k.squash = 1; k.surKid = 1; } FX.ring(e.x, e.y - e.hh * 0.4, e.r * 2.4, SUR_EL.split, 0.4, 6); }
}
/* 밤 진행: 보물 도깨비, 흡혈, 부적 정예 */
function surTick(dt) {
  const S = G.sur && !G.sur.off ? G.sur : surOn(); if (!S || !isNight()) return;
  const N = curN(), p = G.player, C = S.cfg.gob;
  if (S.nIdx !== G.night) { S.nIdx = G.night; S.gobAt = null; S.xElDone = 0;
    if (C.on !== false && N.kind !== 'boss' && !N.boss) { const pr = Math.min(0.9, (+C.per || 0) / Math.max(1, G.nights.filter(x => x.kind !== 'boss' && !x.boss).length)); if (Math.random() < pr) S.gobAt = N.dur * rnd(0.2, 0.6); } }
  if (S.xEl && !S.xElDone && G.time > N.dur * 0.45) { S.xElDone = 1; const ty = N.eliteType || (G.C && G.C.elite); if (ty && EN[ty]) spawnBig(ty, false); }
  if (S.hordeK > 0 && G.time < N.dur) { S.hAcc = (S.hAcc || 0) + dt * S.hordeK * (N.rate[0] + (N.rate[1] - N.rate[0]) * Math.min(1, G.time / N.dur)) * hordeK(Math.min(1, G.time / N.dur), N); while (S.hAcc >= 1) { S.hAcc -= 1; if (G.enemies.length < hordeCap()) spawnWave(); } }
  if (S.gobAt != null && G.time >= S.gobAt && !S.gob && G.time < N.dur - 3) { S.gobAt = null; surGobIn(S); }
  if (S.gob) surGobTick(S, dt);
  for (const e of G.enemies) if (e.surT === 'vamp' && !e.dead) {   /* 흡혈: 처용·시설·사당에 붙어 있으면 피를 빨아 회복 */
    let tg = null; if (Math.hypot(p.x - e.x, p.y - e.y) < e.r + 70) tg = p; else if (Math.hypot(G.shrine.x - e.x, G.shrine.y - e.y) < e.r + G.shrine.r + 50) tg = G.shrine; else for (const t of G.turrets) if (Math.hypot(t.x - e.x, t.y - e.y) < e.r + 60) { tg = t; break; }
    e.vampOn = !!tg; if (tg && e.hp < e.max) { e.hp = Math.min(e.max, e.hp + e.max * 0.035 * dt); if (!G.low && Math.random() < dt * 6) FX.p({ kind: 'glow', x: tg.x + rnd(-10, 10), y: tg.y - 30, vx: (e.x - tg.x) * 1.6, vy: (e.y - e.hh * 0.5 - tg.y) * 1.6, life: 0.55, s: 7, s2: 2, c: SUR_EL.vamp }); } }
}
function surGobIn(S) {
  const p = G.player; let x = p.x, y = p.y;
  for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), d = rnd(380, 520); x = clamp(p.x + Math.cos(a) * d, 60, WW - 60); y = clamp(p.y + Math.sin(a) * d * 0.7, Math.max(camTop() + 160, p.y - 520), Math.min(H - 80, p.y + 180)); if (Math.hypot(x - p.x, y - p.y) > 300) break; }
  S.gob = { x, y, vx: 0, vy: 0, t: 0, life: +S.cfg.gob.sec || 10, jt: 0, flip: false, hop: 0 }; S.n.gob++; surIm('gob');
  FX.smoke(x, y, 6, '200,180,255', 18, 40); FX.ring(x, y, 80, '255,220,120', 0.5, 6); sfx('gem', 0.8);
}
function surGobTick(S, dt) {   /* SUR2-gob 더 빠른 도깨비(사용자 12-03): 가까우면 처용의 1.35배로 달아남, 붙으면 옆으로 튀기(쿨 0.35초), 7초 뒤 지쳐서 느려지고 가끔 멈칫했다 반대로. 사람이 곧장 쫓으면 약 70% · 평균 7.2초(chase2.js). 처용이 닿아야 잡힘(기술·화살은 안 맞음) */
  const g = S.gob, p = G.player, t = g.t; g.t += dt; g.hop += dt * 13;
  const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy) || 1, sp = (p.sp || 215), top = camTop() + 120, tired = t > 7;
  g.dc = (g.dc || 0) - dt;
  if (g.dc <= 0 && d < 120 && !(g.st > 0) && !(g.dsh > 0)) { const s2 = Math.random() < 0.5 ? 1 : -1, a2 = Math.atan2(dy, dx) + s2 * 1.25; g.vx = Math.cos(a2) * sp * 2.2; g.vy = Math.sin(a2) * sp * 2.2; g.dc = tired ? 4 : 0.35; g.dsh = 0.3; FX.smoke(g.x, g.y, 3, '230,220,200', 12, 30); }
  if (g.dsh > 0) g.dsh -= dt;
  else {
    g.jt -= dt; if (g.jt <= 0) { g.jt = rnd(0.6, 1.2); if (tired && d < 650 && Math.random() < 0.5) { g.st = rnd(0.25, 0.45); g.ja = (g.ja > 0 ? -1 : 1) * rnd(1.0, 1.5); } else g.ja = rnd(-0.8, 0.8) * (0.2 + 0.8 * Math.min(1, t / 10)); }
    let ax = 0, ay = 0, v = 0;
    if (g.st > 0) g.st -= dt;
    else if (d < 650) { const a = Math.atan2(dy, dx) + g.ja, m = 170; let fx = Math.cos(a), fy = Math.sin(a);
      if (g.x < 50 + m) fx += 1.2 * (1 - (g.x - 50) / m); if (g.x > WW - 50 - m) fx -= 1.2 * (1 - (WW - 50 - g.x) / m); if (g.y < top + m) fy += 1.2 * (1 - (g.y - top) / m); if (g.y > H - 60 - m) fy -= 1.2 * (1 - (H - 60 - g.y) / m);
      const fl = Math.hypot(fx, fy) || 1; ax = fx / fl; ay = fy / fl; v = sp * (d < 240 ? 1.35 - 0.55 * Math.max(0, t - 7) / 3 : 0.95); }
    else { ax = Math.cos(g.ja * 3); ay = Math.sin(g.ja * 3) * 0.6; v = sp * 0.35; }
    const acc = g.st > 0 ? 9 : 5; g.vx += (ax * v - g.vx) * Math.min(1, dt * acc); g.vy += (ay * v - g.vy) * Math.min(1, dt * acc);
  }
  g.x += g.vx * dt; g.y += g.vy * dt; if (g.x < 50 || g.x > WW - 50) { g.vx *= -1; g.ja = -g.ja; } if (g.y < top || g.y > H - 60) { g.vy *= -1; }
  g.x = clamp(g.x, 50, WW - 50); g.y = clamp(g.y, top, H - 60); if (Math.abs(g.vx) > 20) g.flip = g.vx < 0;
  if (!G.low && Math.random() < dt * 5) FX.p({ kind: 'glow', x: g.x + rnd(-14, 14), y: g.y - 20, vy: -rnd(20, 60), life: 0.5, s: 6, s2: 2, c: '255,215,90' });
  if (G.auto && !joy.on && p.hp > 0 && !(p.bpDash > 0) && !(p.bpEvade > 0) && d > 40) { const k = Math.min(d, sp * 0.95 * dt) / d; p.x -= dx * k; p.y -= dy * k; }   /* 자동: 사람처럼 도깨비 쪽으로 (BP1 대시·회피 중엔 멈춤) */
  if (d < 58 + (p.r || 16)) return surGobEnd(S, true);
  if (g.t >= g.life) surGobEnd(S, false);
}
function surGobEnd(S, caught) {
  const g = S.gob; if (!g) return; S.gob = null;
  if (caught) { S.n.gobC++; const v = 2 + Math.floor(G.night / 2), n = 14;
    for (let i = 0; i < n; i++) G.coins.push({ x: g.x, y: g.y, vx: rnd(-220, 220), vy: rnd(-160, 80), z: 0, vz: rnd(260, 420), t: 0, v });
    for (const c of ['255,215,90', '255,120,80', '120,220,255', '200,140,255']) FX.explode(g.x + rnd(-40, 40), g.y - rnd(40, 110), 46, null);
    for (let i = 0; i < (G.low ? 10 : 26); i++) FX.p({ kind: 'glow', x: g.x, y: g.y - 40, vx: rnd(-260, 260), vy: rnd(-380, -80), grav: 420, life: rnd(0.6, 1.1), s: rnd(5, 9), s2: 2, c: pick(['255,215,90', '255,120,80', '120,220,255', '200,140,255', '140,255,160']) });
    FX.num(g.x, g.y - 90, surL(SUR_T.caught), false, '#ffd84a', 1); sfx('gem'); sfx('coin'); hitStop(40);
    if (Math.random() < (+S.cfg.gob.lsh || 0)) { S.lsh++; G.queue.push({ t: 0.5, fn: () => FX.num(g.x, g.y - 130, surL(SUR_T.shard), false, '#c9a0ff', 1) }); } }
  else { if (isNight() || G.phase === 'dawn') { FX.num(g.x, g.y - 80, surL(SUR_T.laugh), false, '#ffe9a8'); FX.smoke(g.x, g.y - 10, 8, '210,200,240', 20, 50); } }
}
/* 그리기: 정예 특성 테두리·몸짓 (drawEnemy 안) */
function surDrawE(e, x, y) {
  const c = SUR_EL[e.surT]; if (!c) return; const t = G.t + (e.wob || 0), cy = y - e.hh * 0.48, rx = e.r * 1.35 + 4, ry = e.hh * 0.6 + 4;
  const T = ctx.getTransform(), g0 = ctx.globalCompositeOperation, a0 = ctx.globalAlpha; ctx.globalCompositeOperation = 'lighter';
  const pulse = e.surT === 'vamp' ? (e.vampOn ? 0.35 + 0.35 * Math.max(0, Math.sin(t * 9)) : 0.25) : 0.3 + 0.12 * Math.sin(t * 5);
  ctx.globalAlpha = 0.3 + pulse * 0.5; ctx.strokeStyle = 'rgb(' + c + ')'; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(x, cy, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 0.6 + pulse; ctx.lineWidth = 5;
  if (e.surT === 'split') { const w = Math.sin(t * 7) * 6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * (4 + Math.abs(w)), cy, rx * 0.8, ry, 0, 0, TAU); ctx.stroke(); } }
  else { ctx.beginPath(); ctx.ellipse(x, cy, rx, ry, 0, 0, TAU); ctx.stroke(); }
  if (e.surT === 'thorn') { ctx.fillStyle = 'rgb(' + c + ')'; for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * 0.14), px = x + Math.cos(a) * rx, py = cy + Math.sin(a) * ry; ctx.beginPath(); ctx.moveTo(px + Math.cos(a) * 12, py + Math.sin(a) * 12); ctx.lineTo(px + Math.cos(a + 1.57) * 5, py + Math.sin(a + 1.57) * 5); ctx.lineTo(px - Math.cos(a + 1.57) * 5, py - Math.sin(a + 1.57) * 5); ctx.closePath(); ctx.fill(); } }
  if (e.surT === 'sprint') { const a = Math.atan2(G.player.y - e.y, G.player.x - e.x) + Math.PI; ctx.lineWidth = 3; for (let i = -1; i <= 1; i++) { const ox = x + Math.cos(a) * (rx + 4) + Math.cos(a + 1.57) * i * 12, oy = cy + Math.sin(a) * (ry * 0.5) + Math.sin(a + 1.57) * i * 12, L = 22 + 10 * Math.sin(t * 18 + i); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(a) * L, oy + Math.sin(a) * L); ctx.stroke(); } }
  if (e.surT === 'vamp' && e.vampOn && !G.low && Math.random() < 0.2) FX.p({ kind: 'glow', x: x + rnd(-rx, rx) * 0.6, y: cy + ry * 0.4, vy: rnd(30, 70), life: 0.5, s: 5, s2: 1, c: c });
  ctx.globalAlpha = a0; ctx.globalCompositeOperation = g0; ctx.setTransform(T.a, T.b, T.c, T.d, T.e, T.f);
}
/* 그리기: 보물 도깨비 (월드) */
function surDrawW() {
  const S = G.sur; if (!S || !S.gob) return; const g = S.gob, im = surIm('gob'), hop = Math.abs(Math.sin(g.hop)) * 14, h = 130, left = 1 - g.t / g.life;
  shadowE(g.x, g.y + 2, 34, 0.35);
  ctx.save(); ctx.translate(g.x, g.y); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,215,90,.8)'; ctx.lineWidth = 4; ctx.scale(1, 0.4); ctx.beginPath(); ctx.arc(0, 0, 46, -Math.PI / 2, -Math.PI / 2 + TAU * left); ctx.stroke(); ctx.restore();   /* 남은 시간: 발밑 금빛 고리 */
  ctx.save(); ctx.translate(g.x, g.y - hop); if (g.flip) ctx.scale(-1, 1); ctx.rotate(Math.sin(g.hop) * 0.08);
  if (im) { const w = h * im.width / im.height; ctx.drawImage(im, -w / 2, -h, w, h); } else { ctx.fillStyle = '#e04a3a'; ctx.beginPath(); ctx.arc(0, -36, 22, 0, TAU); ctx.fill(); ctx.fillStyle = '#c89a40'; ctx.beginPath(); ctx.arc(14, -22, 16, 0, TAU); ctx.fill(); }
  ctx.restore();
}
/* 그리기: 화면 밖이면 가장자리 금빛 화살표 (화면 좌표) */
function surDrawS() {
  const S = G.sur; if (!S || !S.gob || !isNight()) return; const g = S.gob, sx = (g.x - camX) * zoom, sy = (g.y - 40 - camY) * zoom, m = 40, top = 210, bot = VH - 230;
  if (sx > m && sx < W - m && sy > top && sy < bot) return;
  const cx = W / 2, cy = (top + bot) / 2, a = Math.atan2(sy - cy, sx - cx), kx = Math.abs(Math.cos(a)) > 1e-3 ? ((Math.cos(a) > 0 ? W - m : m) - cx) / Math.cos(a) : 1e9, ky = Math.abs(Math.sin(a)) > 1e-3 ? ((Math.sin(a) > 0 ? bot : top) - cy) / Math.sin(a) : 1e9, kk = Math.min(kx, ky), bob = Math.sin(G.t * 8) * 6;
  const ax = cx + Math.cos(a) * (kk - bob), ay = cy + Math.sin(a) * (kk - bob), left = 1 - g.t / g.life;
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-12, -22); ctx.lineTo(-4, 0); ctx.lineTo(-12, 22); ctx.closePath(); ctx.fillStyle = left < 0.3 && (G.t * 6 | 0) % 2 ? '#ff9a3a' : '#ffd84a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#5a3a08'; ctx.stroke();
  ctx.rotate(-a); ctx.beginPath(); ctx.arc(0, 0, 30, -Math.PI / 2, -Math.PI / 2 + TAU * left); ctx.strokeStyle = 'rgba(255,230,140,.85)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
}
function surRes() { const S = G && G.sur; if (!S || S.off) return null; return { gob: S.n.gob, gobC: S.n.gobC, charm: S.n.charm, shop: S.n.shop, elite: S.n.elite, lsh: S.lsh, box: S.box ? 1 : 0, boxP: 0.5 }; }
try { if (/[?&]surtest=1/.test(location.search)) window.__kzSur = { shop: () => surShop(), charm: () => surCharm(), gobIn: () => surGobIn(G.sur), big: (t, b) => spawnBig(t, b) }; } catch (e) {}   /* SUR1-test 로컬 확인용(주소 ?surtest=1 일 때만) */

/* BP1 보스 회피 패턴(12-03): 우두머리·숙적·막 보스가 바닥에 얇은 붉은 테두리로 미리 알리고(안이 차오르면 공격) → 보고 피하기.
   처용 짧은 대시(화면 두 번 탭 / 오른쪽 아래 작은 단추, 쿨 4초), 피하면 글자 대신 잔상·바람 + 짧은 무적. 자동은 약 70%만 알아채고 피함.
   피해는 hurtT 의 처용 한 방 상한을 그대로 탐(한 번에 죽지 않음). 2배속에서도 예고는 실제 0.5초 이상. */
const BP = { cd: 4, dashT: 0.18, dashV: 950, auto: 0.7, minReal: 0.5, dk: 2.4 };
const BP_SET = { boss: ['slam', 'fan', 'line'], nem: ['slam', 'ring', 'summon'], act: ['fan', 'ring', 'summon'] };
const BP_T = { fan: 0.9, slam: 1.0, line: 0.8, ring: 0.9, summon: 1.1 };
window.__bp = { n: 0, hit: 0, dodge: 0, dash: 0, autoOn: 0, autoDash: 0, by: {} };
function bpKind(e) { if (e.nem || e === G.nem) return 'nem'; const ch = (G.cfg && G.cfg.chapter) | 0; if ((G.cfg && G.cfg.wbBoss) || (ch > 0 && ch % 10 === 0) || G.ch === D.CHAPTERS.length) return 'act'; return 'boss'; }
function bpWind(base) { const sk = G.speed2 ? 2 : 1; let t = Math.max(base, BP.minReal * sk + 0.06); if (G.ft1) t *= 1.4; return t; }
function bpBusy(e) { return e.tele > 0 || e.slamT > 0 || e.chg > 0 || e.hopT > 0 || e.chAim > 0 || e.hideT > 0 || e.st === 'rise' || e.st === 'climb'; }
function bpTick(e, dt, dmg) {
  if (e.bpP) return e.bpP.k !== 'ring' && e.bpP.k !== 'summon';   /* 멀리 치는 고리·소환은 포효하며 계속 걷는다(보스가 서 있는 시간 줄임) */
  if (e.dead || e.leaving || e.peek || e.peekHold || bpBusy(e)) return false;
  e.bpCd = (e.bpCd == null ? 2.2 : e.bpCd) - dt; if (e.bpCd > 0) return false;
  const p = G.player; if (!p || p.hp <= 0) return false; const d = Math.hypot(p.x - e.x, p.y - e.y); if (d > 430) return false; if (!ui2InView(e.x, e.y - 40)) return false; /* UI2-bp 화면 안에서만 예고 시작 */
  const set = G.ft1 ? ['slam'] : BP_SET[bpKind(e)]; e.bpN = (e.bpN || 0) + 1; let k = set[e.bpN % set.length];
  if (k === 'fan' && d > 250) k = set.find(x => x !== 'fan');
  e.bpCd = rnd(3.6, 5.2) * (G.ft1 ? 1.6 : 1);
  return bpStart(e, k, dmg) && k !== 'ring' && k !== 'summon';
}
function bpStart(e, k, dmg) {
  const p = G.player, P = { k, e, t: 0, T: bpWind(BP_T[k]), dmg: dmg * BP.dk, ph: 'w', auto: !!G.auto && Math.random() < BP.auto, wasIn: 0, hit: 0 };
  if (k === 'slam') { P.x = p.x; P.y = p.y; P.r = 125; }
  else if (k === 'fan') { P.x = e.x; P.y = e.y; P.r = 200 + (e.r || 30); P.a = Math.atan2(p.y - e.y, p.x - e.x); P.hw = Math.PI / 3; }
  else if (k === 'line') { P.x = e.x; P.y = e.y; P.a = Math.atan2(p.y - e.y, p.x - e.x); P.w = clamp((e.r || 30) * 2 + 40, 80, 120); P.L = Math.min(540, Math.hypot(p.x - e.x, p.y - e.y) + 170);
    const sn = Math.sin(P.a); if (!e.passed && sn > 0.05 && e.y < WALL_Y - 20) { const Lw = (WALL_Y - 36 - e.y) / sn; if (Lw < P.L) { if (Lw < 160) return bpStart(e, 'slam', dmg); P.L = Lw; } } }
  else if (k === 'ring') { P.x = e.x; P.y = e.y; P.R = (e.r || 30) + 20; P.Rmax = 560; const a0 = Math.atan2((p.y - e.y) / 0.62, p.x - e.x) + rnd(0.6, 1.2) * (Math.random() < 0.5 ? -1 : 1); P.gaps = [0, 1, 2].map(i => a0 + i * TAU / 3); P.gw = 0.42; }
  else if (k === 'summon') { P.pts = []; const a0 = Math.atan2(e.y - p.y, e.x - p.x); for (let i = 0; i < 3; i++) { const a = a0 + (i === 1 ? -0.9 : 0.9), rr = i ? 160 : 0; P.pts.push({ x: clamp(p.x + Math.cos(a) * rr, 60, WW - 60), y: p.y + Math.sin(a) * rr * 0.62, T: P.T + i * 0.2, done: 0 }); } P.r = 90; P.T = P.pts[2].T; }
  e.bpP = P; (G.bpPats = G.bpPats || []).push(P); const S = window.__bp; S.n++; S.by[k] = (S.by[k] || 0) + 1; if (P.auto) S.autoOn++;
  if (k === 'ring' || k === 'summon') e.roarT = 0.8;   /* MOT1d4 포효 몸짓에 맞춤 */
  if (!G.bpHintDone) { G.bpHintDone = 1; try { if (!localStorage.getItem('kzBpHint')) { localStorage.setItem('kzBpHint', '1'); G.bpHint = 4; } } catch (er) {} }
  return true;
}
function bpAng(a, b) { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return Math.abs(d); }
function bpIn(P, x, y, m) { m = m || 0;
  if (P.k === 'slam') return Math.hypot(x - P.x, (y - P.y) / 0.62) < P.r + 14 + m;
  if (P.k === 'fan') { const dx = x - P.x, dy = y - P.y, d = Math.hypot(dx, dy); return d < P.r + 14 + m && (d < 40 + m || bpAng(Math.atan2(dy, dx), P.a) < P.hw + 0.12 + m / 200); }
  if (P.k === 'line') { const cx = Math.cos(P.a), cy = Math.sin(P.a), rx = x - P.x, ry = y - P.y, al = rx * cx + ry * cy, sd = Math.abs(-rx * cy + ry * cx); return al > -30 - m && al < P.L + 20 + m && sd < P.w / 2 + 14 + m; }
  if (P.k === 'ring') { const d = Math.hypot(x - P.x, (y - P.y) / 0.62); if (d > P.Rmax + m) return false; if (P.ph === 'a' && P.R > d + 30) return false; const a = Math.atan2((y - P.y) / 0.62, x - P.x); return !P.gaps.some(g => bpAng(a, g) < P.gw - 0.08); }
  if (P.k === 'summon') return P.pts.some(q => !q.done && Math.hypot(x - q.x, (y - q.y) / 0.62) < P.r + 14 + m);
  return false; }
function bpHitP(P) { const p = G.player; if (P.hit) return; if (p.invT > 0) { P.wasIn = 1; bpDodge(P); return; } P.hit = 1; window.__bp.hit++; hurtT(p, P.dmg); p.hitT = 0.12; p.invT = Math.max(p.invT || 0, 0.5); FX.hit(p.x, p.y - 30, '255,90,60', true); FX.shake = Math.max(FX.shake || 0, 0.35); vib(40); }
function bpDodge(P) { if (P.hit || P.dg) return; P.dg = 1; window.__bp.dodge++; const p = G.player; p.invT = Math.max(p.invT || 0, 0.4); bpGhost(0.45); (G.bpFx = G.bpFx || []).push({ k: 'wind', x: p.x, y: p.y, a: p.mdir != null ? p.mdir : 0, t: 0.38, life: 0.38 }); }
function bpGhost(life) { const p = G.player, H = (p.bpHist || []).slice(-5); if (!H.length) return; (G.bpFx = G.bpFx || []).push({ k: 'gh', pts: H.map(o => Object.assign({}, o)), t: life, life }); }
function bpEnd(P) { hhpBpEnd(P); /* HHP1 */ P.done = 1; const e = P.e; if (e && e.bpP === P) { e.bpP = null; if (P.k === 'line') { e.tele = 0; } else if (P.k !== 'ring' && P.k !== 'summon') e.slamT = 0; } }
function bpDash(dx, dy) { if (!G || !isNight() || G.phase !== 'night') return false; const p = G.player; if (!p || p.hp <= 0 || (p.bpCdT || 0) > 0) return false;
  if (dx == null) { if (joy.on && Math.hypot(joy.dx, joy.dy) > 0.2) { dx = joy.dx; dy = joy.dy; } else { let bx = 0, by = 0; for (const P of (G.bpPats || [])) { if (P.done || !bpIn(P, p.x, p.y, 30)) continue; const U = P.k === 'summon' ? P.pts.filter(q => !q.done) : null, cx = U && U.length ? U.reduce((a, q) => a + q.x, 0) / U.length : P.x, cy = U && U.length ? U.reduce((a, q) => a + q.y, 0) / U.length : P.y; if (P.k === 'line') { const s = (-(p.x - P.x) * Math.sin(P.a) + (p.y - P.y) * Math.cos(P.a)) >= 0 ? 1 : -1; bx += -Math.sin(P.a) * s; by += Math.cos(P.a) * s; } else { const l = Math.hypot(p.x - cx, p.y - cy) || 1; bx += (p.x - cx) / l; by += (p.y - cy) / l; } } if (Math.hypot(bx, by) > 0.1) { dx = bx; dy = by; } else { const a = p.mdir != null ? p.mdir : (p.flip ? Math.PI : 0); dx = Math.cos(a); dy = Math.sin(a); } } }
  const l = Math.hypot(dx, dy) || 1; p.bpDx = dx / l; p.bpDy = dy / l; p.bpDash = BP.dashT; p.bpCdT = BP.cd; p.invT = Math.max(p.invT || 0, BP.dashT + 0.14); p.mdir = Math.atan2(p.bpDy, p.bpDx); if (Math.abs(p.bpDx) > 0.1) p.flip = p.bpDx < 0;
  window.__bp.dash++; bpGhost(0.35); try { sfx('dash', 0.6); } catch (er) {} return true; }
window.__bpDash = (dx, dy) => bpDash(dx, dy); window.__bpStart = (e, k) => bpStart(e, k, 10); window.__headQA = { hurt: (e, d, el) => hurtEnemy(e, d, 'skill', { el }) };   /* HEAD1-qa 자동 시험 창구 */   /* 시험·자동 시험용 창구 */
function bpUpd(dt) { if (!G) return; const p = G.player; if (!p) return; const rt = dt / (G.speed2 ? 2 : 1);
  if (p.bpCdT > 0) p.bpCdT -= rt; if (p.bpEvade > 0) p.bpEvade -= dt;
  if (G.bpFx) { for (const f of G.bpFx) f.t -= rt; G.bpFx = G.bpFx.filter(f => f.t > 0); }
  if (!isNight()) { if (G.bpPats && G.bpPats.length) { for (const P of G.bpPats) bpEnd(P); G.bpPats = []; } p.bpDash = 0; return; }
  p.bpHT = (p.bpHT || 0) - dt; if (p.bpHT <= 0) { p.bpHT = 0.035; const h = p.bpHist || (p.bpHist = []); h.push({ x: p.x, y: p.y, f: p.flip, d: dir8(p.mdir != null ? p.mdir : Math.PI / 2) }); if (h.length > 6) h.shift(); }
  if (p.bpDash > 0) { p.bpDash -= dt; p.x += p.bpDx * BP.dashV * dt; p.y += p.bpDy * BP.dashV * dt; p.moving = true; if (Math.random() < dt * 30) FX.p({ kind: 'smoke', x: p.x + rnd(-8, 8), y: p.y + 4, vx: -p.bpDx * 60, vy: -10, life: 0.4, s: 8, s2: 18, c: '220,230,240', rot: 0, vr: 0 }); }
  if (!G.bpPats || !G.bpPats.length) return;
  for (const P of G.bpPats) { if (P.done) continue; const e = P.e; if (!e || e.dead || G.enemies.indexOf(e) < 0) { bpEnd(P); continue; } P.t += dt;
    if (P.ph === 'w') { const q = Math.min(1, P.t / P.T); if (bpIn(P, p.x, p.y, 10)) P.wasIn = 1;
      if (P.k === 'slam' || P.k === 'fan') { e.slamT = Math.max(0.001, 0.85 * (1 - q)); e.flip = (P.k === 'fan' ? Math.cos(P.a) : P.x - e.x) < 0; }   /* MOT1c 내려찍기 몸짓(들어 올림→멈춤→내려침)에 맞춤 */
      else if (P.k === 'line') { e.tele = Math.max(0.001, P.T - P.t); e.teleMax = P.T; e.ca = P.a; e.flip = Math.cos(P.a) < 0; }   /* MOT1 돌진 웅크림 */
      if (P.k === 'summon') { for (const s of P.pts) if (!s.done && P.t >= s.T) { s.done = 1; FX.ring(s.x, s.y, P.r, '200,90,255', 0.35, 8); FX.smoke(s.x, s.y - 10, 5, '120,60,150', 18, 40); sfx('boom', 0.4); if (Math.hypot(p.x - s.x, (p.y - s.y) / 0.62) < P.r + 14) bpHitP(P); } if (P.pts.every(s => s.done)) { if (!P.hit && P.wasIn) bpDodge(P); bpEnd(P); } continue; }
      if (P.t < P.T) continue;
      /* 꽉 참 → 공격 */
      const inNow = bpIn(P, p.x, p.y, 0);
      if (P.k === 'slam') { FX.ring(P.x, P.y, P.r, '255,120,80', 0.35, 10); FX.debris(P.x, P.y, 10, '#5a4a3a', 300); FX.shake = Math.max(FX.shake || 0, 0.3); sfx('boom', 0.6); }
      else if (P.k === 'fan') { FX.slash(e.x, e.y - (e.hh || 100) * 0.4, P.a, '255,110,80', P.r * 0.9, 0.22); FX.shake = Math.max(FX.shake || 0, 0.25); sfx('slash', 0.8); e.atkT = 0.5; }
      if (P.k === 'line') { P.ph = 'a'; P.t2 = 0; e.tele = 0; e.chg = 0; if (inNow) bpHitP(P); else if (P.wasIn || bpIn(P, p.x, p.y, 60)) bpDodge(P); continue; }
      if (P.k === 'ring') { P.ph = 'a'; FX.ring(e.x, e.y - 20, 120, '255,90,60', 0.4, 8); sfx('boom', 0.5); continue; }
      if (inNow) bpHitP(P); else if (P.wasIn || bpIn(P, p.x, p.y, 60)) bpDodge(P);
      bpEnd(P); continue; }
    /* 공격 진행(돌진·고리) */
    if (P.k === 'line') { P.t2 += dt; const k2 = Math.min(1, P.t2 / 0.26), dl = P.L * k2; e.x = clamp(P.x + Math.cos(P.a) * dl, 40, WW - 40); e.y = P.y + Math.sin(P.a) * dl; e.flip = Math.cos(P.a) < 0; if (Math.random() < 0.7) FX.smoke(e.x, e.y, 1, '160,140,110', 12, 20);
      if (k2 >= 1) { FX.ring(e.x, e.y, 70, '255,140,90', 0.3, 6); if (!P.hit && (P.wasIn || bpIn(P, p.x, p.y, 60))) bpDodge(P); bpEnd(P); } continue; }
    if (P.k === 'ring') { P.R += 300 * dt; const d = Math.hypot(p.x - P.x, (p.y - P.y) / 0.62), a = Math.atan2((p.y - P.y) / 0.62, p.x - P.x), inGap = P.gaps.some(g => bpAng(a, g) < P.gw - 0.08);
      if (Math.abs(d - P.R) < 24) { if (inGap) P.wasIn = 1; else bpHitP(P); }
      if (!P.passed && P.R > d + 30 && d < P.Rmax) { P.passed = 1; if (!P.hit) bpDodge(P); }
      if (P.R >= P.Rmax) bpEnd(P); continue; }
  }
  G.bpPats = G.bpPats.filter(P => !P.done);
}
/* 자동: 알아챈(약 70%) 예고만 피한다. 남은 시간이 짧으면 대시 */
function bpAuto(p) { let ax = 0, ay = 0; if (!G.bpPats || !G.bpPats.length) return [0, 0]; const sk = G.speed2 ? 2 : 1;
  for (const P of G.bpPats) { if (P.done || !P.auto) continue;
    if (P.k === 'ring') { const d = Math.hypot(p.x - P.x, (p.y - P.y) / 0.62); if (d > P.Rmax || (P.ph === 'a' && P.R > d + 20)) continue; const a = Math.atan2((p.y - P.y) / 0.62, p.x - P.x); let g = P.gaps[0], bd = 9; for (const q of P.gaps) { const b = bpAng(a, q); if (b < bd) { bd = b; g = q; } } if (bd < P.gw - 0.18) continue; const tx = P.x + Math.cos(g) * d, ty = P.y + Math.sin(g) * d * 0.62, l = Math.hypot(tx - p.x, ty - p.y) || 1; ax += (tx - p.x) / l * 3000; ay += (ty - p.y) / l * 3000; p.bpEvade = 0.3; if (P.ph === 'a' && Math.abs(d - P.R) < 75 && d > P.R && bpDash((p.x - P.x) / (d || 1), (p.y - P.y) / (d || 1))) window.__bp.autoDash++; continue; }
    if (!bpIn(P, p.x, p.y, 36)) continue; let ex = 0, ey = 0;
    if (P.k === 'line') { const s = (-(p.x - P.x) * Math.sin(P.a) + (p.y - P.y) * Math.cos(P.a)) >= 0 ? 1 : -1; ex = -Math.sin(P.a) * s; ey = Math.cos(P.a) * s; }
    else if (P.k === 'fan') { const dx = p.x - P.x, dy = p.y - P.y, d = Math.hypot(dx, dy) || 1, c = bpAng(Math.atan2(dy, dx), P.a); if (d > P.r * 0.7 || c < 0.2) { ex = dx / d; ey = dy / d; } else { const s = Math.sin(Math.atan2(dy, dx) - P.a) >= 0 ? 1 : -1; ex = -Math.sin(P.a) * s; ey = Math.cos(P.a) * s; } }
    else { const q = P.k === 'summon' ? (P.pts.filter(o => !o.done).sort((a, b) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(p.x - b.x, p.y - b.y))[0]) : P; if (!q) continue; const l = Math.hypot(p.x - q.x, p.y - q.y); if (l < 4) { const a = rnd(0, TAU); ex = Math.cos(a); ey = Math.sin(a); } else { ex = (p.x - q.x) / l; ey = (p.y - q.y) / l; } }
    ax += ex * 3000; ay += ey * 3000; p.bpEvade = 0.3;
    const left = (P.k === 'summon' ? Math.min(...P.pts.filter(o => !o.done).map(o => o.T)) : P.T) - P.t; if (P.ph === 'w' && left < 0.3 * sk && bpDash(ex, ey)) window.__bp.autoDash++; }
  return [ax, ay]; }
function bpPtr(q) { if (!G || G.phase !== 'night') return false; if (UI.bpd && inR(q, UI.bpd)) { bpDash(); return true; } const n = performance.now(), L = G.bpTap; G.bpTap = { t: n, x: q.x, y: q.y }; if (L && n - L.t < 300 && Math.hypot(q.x - L.x, q.y - L.y) < 80) { G.bpTap = null; bpDash(); } return false; }
/* 바닥 예고: 얇은 붉은 테두리 + 안쪽이 차오름(꽉 차면 공격). 아이콘·글자 없음 */
function bpDraw() { if (!G) return;
  if (G.bpPats) for (const P of G.bpPats) { if (P.done) continue; const q = P.ph === 'w' ? Math.min(1, P.t / P.T) : 1, hot = q > 0.82 ? (Math.sin(G.t * 50) > 0 ? 1 : 0.6) : 1; ctx.save(); ctx.lineWidth = 4.5; ctx.strokeStyle = 'rgba(255,60,40,' + (0.75 + 0.25 * q) * hot + ')';
    const fill = a => { ctx.fillStyle = 'rgba(255,50,30,' + a + ')'; ctx.fill(); };
    if (P.k === 'slam') { ctx.translate(P.x, P.y); ctx.scale(1, 0.62); circle(0, 0, P.r); fill(0.12); ctx.stroke(); circle(0, 0, P.r * q); fill(0.34); }
    else if (P.k === 'summon') { for (const s of P.pts) { if (s.done) continue; const qq = Math.min(1, P.t / s.T); ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1, 0.62); circle(0, 0, P.r); fill(0.12); ctx.stroke(); circle(0, 0, P.r * qq); fill(0.34); ctx.restore(); glowL(s.x, s.y - 26 - 6 * Math.sin(G.t * 6), 18, '200,110,255', 0.7); } }
    else if (P.k === 'fan') { ctx.translate(P.x, P.y); const sec = r => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, P.a - P.hw, P.a + P.hw); ctx.closePath(); }; sec(P.r); fill(0.12); ctx.stroke(); sec(P.r * q); fill(0.34); }
    else if (P.k === 'line') { if (P.ph === 'w') { ctx.translate(P.x, P.y); ctx.rotate(P.a); ctx.beginPath(); ctx.rect(0, -P.w / 2, P.L, P.w); fill(0.12); ctx.stroke(); ctx.beginPath(); ctx.rect(0, -P.w / 2, P.L * q, P.w); fill(0.34); } }
    else if (P.k === 'ring') { ctx.translate(P.x, P.y); ctx.scale(1, 0.62); const arcs = (r, lw, a) => { ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(255,' + (a > 0.6 ? 90 : 60) + ',40,' + a + ')'; for (const g of P.gaps) { ctx.beginPath(); ctx.arc(0, 0, r, g + P.gw, g + TAU / 3 - P.gw); ctx.stroke(); } };
      if (P.ph === 'w') { arcs(P.R + 40, 4.5, 0.85 * hot); arcs(P.R + 40 + 220 * q, 3.5, 0.5); circle(0, 0, (P.R + 40) * q); fill(0.18); } else { arcs(P.R, 16, 0.75); arcs(P.R, 4, 0.95); } }
    ctx.restore(); }
  if (G.bpFx) for (const f of G.bpFx) { const a = Math.max(0, f.t / f.life);
    if (f.k === 'gh') f.pts.forEach((o, i) => drawSprite(G.pkey || 'player', o.x, o.y + 4, { anim: 'walk', dir: o.d, t: G.t, flip: o.f, alpha: a * 0.18 * (i + 1), mode: 'white' }));
    else if (f.k === 'wind') { const p = G.player; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const rr = 34 + i * 16 + (1 - a) * 30; ctx.strokeStyle = 'rgba(210,240,255,' + a * (0.75 - i * 0.18) + ')'; ctx.lineWidth = 4 - i; ctx.beginPath(); ctx.ellipse(p.x, p.y - 40, rr, rr * 0.55, 0, f.a + Math.PI * 0.6 + i * 0.5, f.a + Math.PI * 1.4 + i * 0.5); ctx.stroke(); } ctx.restore(); } } }
/* 오른쪽 아래 작은 회피 단추(+첫 보스 때 한 번 손가락 안내, 글 없음, 기다리지 않음) */
function bpHud() { if (!G || G.phase !== 'night') { UI.bpd = null; return; } const cx = 548, cy = 1132, r = 32, p = G.player, cd = Math.max(0, p.bpCdT || 0);
  ctx.save(); circle(cx, cy + 3, r); ctx.fillStyle = 'rgba(8,12,16,.6)'; ctx.fill(); circle(cx, cy, r); ctx.fillStyle = cd > 0 ? 'rgba(20,30,34,.82)' : 'rgba(30,70,80,.88)'; ctx.fill(); ctx.strokeStyle = cd > 0 ? 'rgba(158,240,224,.35)' : '#9ef0e0'; ctx.lineWidth = 3; ctx.stroke();
  ctx.lineCap = 'round'; ctx.strokeStyle = cd > 0 ? 'rgba(220,240,240,.4)' : '#eafffb'; ctx.lineWidth = 4; for (let i = 0; i < 2; i++) { const ox = cx - 8 + i * 12; ctx.beginPath(); ctx.moveTo(ox - 6, cy - 11); ctx.lineTo(ox + 5, cy); ctx.lineTo(ox - 6, cy + 11); ctx.stroke(); } ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - 22, cy - 5); ctx.lineTo(cx - 15, cy - 5); ctx.moveTo(cx - 24, cy + 5); ctx.lineTo(cx - 16, cy + 5); ctx.stroke();
  if (cd > 0) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * cd / BP.cd); ctx.closePath(); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fill(); }
  ctx.restore(); UI.bpd = [cx - r - 6, cy - r - 6, r * 2 + 12, r * 2 + 12];
  if (G.bpHint > 0) { G.bpHint -= 1 / 60; const ph = (G.t * 1.6) % 1, tap = ph < 0.12 || (ph > 0.24 && ph < 0.36); ctx.save(); ctx.globalAlpha = Math.min(1, G.bpHint * 2);
    for (const k of [0, 1]) { const u = ((G.t * 1.6) + k * 0.5) % 1; ctx.strokeStyle = 'rgba(158,240,224,' + (1 - u) * 0.8 + ')'; ctx.lineWidth = 3; circle(cx, cy, r + 4 + u * 26); ctx.stroke(); }
    ctx.font = '54px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 6; ctx.fillText('👆', cx + 8, cy + 54 + (tap ? -10 : 0)); ctx.restore(); } }
/* BP1-end */
/* HHP1 영웅 체력·쓰러짐(12-03): 동료 영웅도 맞고, 0 이 되면 쓰러졌다가 부활한다.
   체력 = 처용 최대 체력(장비·레벨 반영) x 기본 배율 x 역할(탱커 많게·원거리 적게) x 등급 x 영웅 레벨·별(meta cfg.heroLS).
   한 방 상한(최대 체력의 HHP.cap)으로 한 번에 쓰러지지 않음. 쓰러지면 HHP.rev 초 뒤 체력 HHP.rezHp 로 그 자리(적이 붙어 있으면 처용 곁)에서 일어남.
   치유 영웅(허준·대장금)이 살아 있으면 부활이 빨라지고, 회복 기술이 쓰러진 영웅에게 닿으면 남은 시간이 줄어든다. 밤이 끝나면 모두 회복. */
const HHP = { base: 4, cap: 0.11, rev: 20, rezHp: 0.5, healRev: 1.6, regen: 0.03, ret: 0, dk: 1, on: 1 };   /* regen: 4초 동안 안 맞으면 초당 최대 체력 비율만큼 천천히 회복 */
const HHP_ROLE = { sumunjang: 1.7, haetae: 1.6, eulji: 1.4, uibyeong: 1.35, samyeong: 1.35, dokkaebi: 1.35, podol: 1.3, sadaham: 1.25, dongja: 1.25, namukkun: 1.2, aegiho: 1.15, jindo: 1.1, daejang: 1.1,
  posu: 0.7, kkachi: 0.7, yisunsin: 0.75, hwawon: 0.75, gumiho: 0.75, samjoko: 0.8, gangamchan: 0.8, jangyeongsil: 0.8, bobusang: 0.8, kimchungseon: 0.8, heojun: 0.8, daejanggeum: 0.8,
  dosa: 0.85, haenyeo: 0.85, wonhyo: 0.85, bari: 0.85, gwangdae: 0.85, jeonwoochi: 0.9, honggildong: 0.9, imugi: 1 };
const HHP_TANK = { sumunjang: 1, haetae: 1, uibyeong: 1, samyeong: 1, podol: 1, dongja: 1 };   /* 적을 끌어당김(조금 더 멀리서도 영웅을 노림) */
const HHP_GK = { 0: 0.85, 1: 0.92, 2: 1, 3: 1.08, 4: 1.18 };
const HHP_HEAL = { heojun: 1, daejanggeum: 1 };
try { window.__hhp = { hit: 0, down: 0, rise: 0, by: {} }; window.__hhpQA = { hurt: (i, d) => { const c = G && G.comps[i]; if (c) { hhpL(); hurtT(c, d); } return c ? { hp: c.hp, max: c.max, down: c.down } : null; }, K: HHP }; } catch (e) {}   /* 자동 시험(QA48 v)용 */
function hhpInit(c) { if (c.max != null || !G || !G.player || !G.player.max) return; const C = COMP[c.id] || {}, cf = G.cfg || {};
  const role = HHP_ROLE[c.id] != null ? HHP_ROLE[c.id] : (C.range >= 280 ? 0.8 : C.range && C.range <= 230 ? 1.25 : 1);
  const g = cf.heroG && cf.heroG[c.id] != null ? cf.heroG[c.id] : (C.grade | 0), ls = (cf.heroLS && cf.heroLS[c.id]) || [1, 1];
  c.max = Math.max(30, Math.round(G.player.max * HHP.base * role * (HHP_GK[g] || 1) * (1 + 0.02 * ((ls[0] | 0 || 1) - 1)) * (1 + 0.1 * ((ls[1] | 0 || 1) - 1))));
  c.hp = c.max; c.__hh = 1; c.down = 0; }
function hhpOk(c) { return c && c.active && c.__hh && !(c.down > 0) && !(c.drop > 0) && !c.dash && c.hp > 0; }
function hhpL() { if (!HHP.on || !G || !G.comps) return []; const L = []; for (const c of G.comps) { if (c.max == null) hhpInit(c); if (hhpOk(c)) L.push(c); } return L; }
function hhpHurt(c, dmg) { if (!hhpOk(c) || c.invT > 0 || !(dmg > 0)) return; const cf = G.cfg || {};
  dmg = Math.min(dmg, (G.player.max || c.max) * HHP.cap) * HHP.dk * (HHP_TANK[c.id] ? 0.85 : 1);   /* 한 방 상한은 처용과 같은 기준(처용 최대 체력의 cap) → 체력 배율(base)이 그대로 버티는 힘 */
  if (cf && !cf.act && !G.nm && (G.mode || 'adventure') === 'adventure' && (cf.chapter | 0) === 1) dmg *= 0.6;
  if (cf.act >= 4 && (G.mode || 'adventure') === 'adventure' && G.night < 3) dmg *= 0.7;
  c.hp -= dmg; c.hhF = 0.12; c.hhB = 1.6; c.hhQ = 4; try { window.__hhp.hit++; } catch (e) {}
  if (c.hp <= 0) hhpFall(c); }
function hhpFall(c) { c.hp = 0; c.down = HHP.rev; c.downT0 = HHP.rev; c.fallT = 0; c.tg = null; c.fire = 0; c.moving = false; c.rezT = 0;
  FX.smoke(c.x, c.y, 4, '150,140,120', 14, 30); FX.ring(c.x, c.y, 60, '255,120,100', 0.35, 5);
  const C = COMP[c.id] || {}; G.banner = { s: (C.n || '') + (window.IS_EN ? ' is down! Back in ' + HHP.rev + 's' : ' 쓰러짐! ' + HHP.rev + '초 뒤 일어나요'), t: 1.4, kind: 'info' }; /* UI2-hhp 알림 대기열로 */
  try { const W = window.__hhp; W.down++; W.by[c.id] = (W.by[c.id] || 0) + 1; } catch (e) {} }
function hhpRise(c, f) { const p = G.player; c.down = 0; c.hp = Math.max(1, c.max * f); c.invT = 1.5; c.rezT = 0.8; c.fallT = 0;
  if (isNight()) { let near = 0; for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - c.x, e.y - c.y) < 140) near++; if (near >= 2) { c.x = clamp(p.x + (c.x < p.x ? -60 : 60), 50, WW - 50); c.y = p.y + 30; } }
  FX.ring(c.x, c.y, 90, '160,255,180', 0.6, 10); try { window.__hhp.rise++; } catch (e) {} }
/* 매 장면(영웅 움직임 앞). true 면 쓰러져 있어 움직이지 않음 */
function hhpTick(c, dt) { if (!HHP.on) return false; if (c.max == null) hhpInit(c); if (c.max == null) return false;
  if (c.hhF > 0) c.hhF -= dt; if (c.hhB > 0) c.hhB -= dt; if (c.invT > 0) c.invT -= dt; if (c.rezT > 0) c.rezT -= dt;
  if (!isNight()) { if (c.down > 0) hhpRise(c, 1); else c.hp = c.max; return false; }   /* 밤이 끝나면 모두 회복 */
  if (!(c.down > 0)) { const fr = c.hp / c.max; if (HHP.ret && fr < 0.2 && !c.hhRet) { c.hhRet = 1; c.tg = null; } else if (fr > 0.5) c.hhRet = 0;   /* 체력 20% 아래면 처용 곁으로 물러나 숨 고르기(50% 넘으면 다시 싸움) */
    if (c.hhQ > 0) c.hhQ -= dt; else if (c.hp < c.max) c.hp = Math.min(c.max, c.hp + c.max * HHP.regen * dt); return false; }
  c.fallT = (c.fallT || 0) + dt; c.moving = false; c.fire = 0; c.tg = null;
  if (c.hp > 0) { c.down -= c.hp / c.max * 40; c.hp = 0; FX.ring(c.x, c.y, 50, '160,255,180', 0.3, 4); }   /* 회복 기술이 닿음 → 부활 시간 줄임 */
  let rate = 1; for (const o of G.comps) if (o !== c && HHP_HEAL[o.id] && hhpOk(o)) rate = HHP.healRev;
  c.down -= dt * rate; if (c.down <= 0) hhpRise(c, HHP.rezHp);
  return true; }
/* 적이 노릴 영웅: 근접은 가까우면(탱커는 더 멀리서도), 원거리는 사거리 안에서 지금 목표보다 가까우면 */
function hhpTg(e, d, tg) { if (!HHP.on || e.arena || d.siege || !G.comps.length) return null; const L = hhpL(); if (!L.length) return null;
  const cur = dist(e, tg) - (tg === G.shrine ? (tg.r || 0) : 0); let best = null, bd = 1e9;
  for (const c of L) { if ((c.id === 'imugi' || c.id === 'samjoko') && !d.range && !d.fly) continue; const dc = dist(e, c), tk = HHP_TANK[c.id];
    const R = d.range ? d.range : d.fly ? 160 : (e.boss || e.elite) ? (tk ? 140 : 90) : (tk ? 170 : 110);
    if (dc < R && dc < cur * (tk ? 1.3 : 1) && dc < bd) { bd = dc; best = c; } }
  return best; }
function hhpShot(a) { for (const c of hhpL()) if (Math.hypot(a.x - c.x, a.y - (c.y - 40)) < 28) return c; return null; }
function hhpArea(x, y, r, dmg, ay) { for (const c of hhpL()) if (Math.hypot(c.x - x, (c.y - y) / (ay || 0.62)) < r) hurtT(c, dmg); }
/* BP1 보스 예고 공격이 끝날 때 영웅도 맞음(영웅은 예고를 보고 절반쯤 피함) */
function hhpBpEnd(P) { if (!HHP.on || !P || P.done || P.__hh || !P.e || P.e.dead || !isNight() || typeof bpIn !== 'function') return; P.__hh = 1;
  const full = P.k === 'ring' ? P.R >= P.Rmax - 1 : P.k === 'summon' ? (P.pts || []).every(q => q.done) : P.k === 'line' ? P.ph === 'a' : P.t >= P.T; if (!full) return;
  for (const c of hhpL()) { let hit = false;
    if (P.k === 'ring') { const dd = Math.hypot(c.x - P.x, (c.y - P.y) / 0.62), a = Math.atan2((c.y - P.y) / 0.62, c.x - P.x); hit = dd < P.Rmax && !P.gaps.some(g => bpAng(a, g) < P.gw - 0.08); }
    else if (P.k === 'summon') hit = P.pts.some(q => Math.hypot(c.x - q.x, (c.y - q.y) / 0.62) < P.r + 14);
    else hit = bpIn(P, c.x, c.y, 0);
    if (hit && Math.random() < 0.5) { hurtT(c, P.dmg); FX.hit(c.x, c.y - 30, '255,90,60', true); } } }
/* 그리기: 쓰러짐(MOT1 쓰러짐 방식: 번쩍→넘어짐→땅에 닿아 튐→누움, 회색) · 일어남 · 머리 위 체력바 */
function hhpBody(c, C, fly) { const sd = c.flip ? -1 : 1; let rot = 0, mode, yy = c.y + fly;
  if (c.down > 0) { const t = c.fallT || 0, q = Math.min(1, t / 0.46), fall = 1 - Math.pow(1 - q, 3), bn = t > 0.46 && t < 0.6 ? Math.sin((t - 0.46) / 0.14 * Math.PI) * 0.1 : 0;
    rot = sd * (1.45 * fall - bn); mode = t < 0.1 ? 'white' : t > 0.3 ? 'stone' : undefined; yy = c.y + Math.min(0, fly) * (1 - fall);
    ctx.save(); ctx.globalAlpha = 0.85; c.hhR = rot; c.hhM = mode; drawCompBody(c, C, c.x, yy, 1); c.hhR = 0; c.hhM = undefined; ctx.restore();
    const k = 1 - Math.max(0, c.down) / (c.downT0 || HHP.rev), rx = c.x, ry = c.y - 52; ctx.save(); circle(rx, ry, 21); ctx.fillStyle = 'rgba(20,24,30,.55)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(10,8,12,.8)'; circle(rx, ry, 21); ctx.stroke();
    ctx.strokeStyle = 'rgb(160,255,180)'; ctx.beginPath(); ctx.arc(rx, ry, 21, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); ctx.restore();
    txt(String(Math.ceil(Math.max(0, c.down))), rx, ry, 22, '#dfffe6'); return; }
  const k = Math.max(0, c.rezT) / 0.8; rot = sd * 1.45 * k * k; mode = k > 0.6 ? 'stone' : k > 0.35 ? 'white' : undefined;
  glowL(c.x, c.y - 40, 70, '160,255,180', 0.5 * k); c.hhR = rot; c.hhM = mode; drawCompBody(c, C, c.x, c.y + fly, 1); c.hhR = 0; c.hhM = undefined; }
function hhpBar(c, fly) { if (!c.max || c.down > 0 || G.phase !== 'night') return; const f = c.hp / c.max; if (f >= 0.999 && !(c.hhB > 0)) return; const C = COMP[c.id] || {};
  ctx.save(); ctx.globalAlpha = c.hhB > 0 ? 1 : 0.45; hpBar(c.x - 22, c.y + fly - (HOV[C.spr] || 70) - 4, 44, 5, f, f < 0.3 ? '#ff6a4a' : '#5ee05a'); ctx.restore(); }
function hhpDraw(c, C, fly) { if (c.down > 0 || c.rezT > 0) hhpBody(c, C, fly); else drawCompBody(c, C, c.x, c.y + fly, 1); hhpBar(c, fly); }
/* 초상 칸: 쓰러지면 회색 + 부활 남은 시간 원형, 아니면 아래 작은 체력바 */
function hhpPort(c, cx, cy, cs) { if (!c.max) return; const r = cs / 2, X = cx + r, Y = cy + r;
  if (c.down > 0) { ctx.save(); circle(X, Y, r - 3); ctx.fillStyle = 'rgba(40,40,48,.78)'; ctx.fill(); const k = 1 - Math.max(0, c.down) / (c.downT0 || HHP.rev);
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(160,255,180,.95)'; ctx.beginPath(); ctx.arc(X, Y, r + 1, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); ctx.restore();
    txt(String(Math.ceil(Math.max(0, c.down))), X, Y, 30, '#cfe'); return; }
  if (c.hp < c.max) hpBar(cx + 8, cy + cs + 4, cs - 16, 5, c.hp / c.max, c.hp / c.max < 0.3 ? '#ff6a4a' : '#5ee05a'); }
/* HHP1-end */
/* UI2-blk 전투 화면 정리(12-04, 첫인상 진단 1·3·13번):
   - 카메라: 낮 0.64(예전 0.53, 1.2배)·밤 0.82(예전 0.55, 1.5배), 처용 따라가기, 지도 가장자리 160 밖으로 안 나감. 밤 시작 때 부드럽게 줌인(예전 보간 그대로).
     우두머리·숙적이 760 안이면 처용과 그 사이로 시선을 옮기고, 둘(+보스 예고 바닥)이 다 들어가도록 필요하면 조금 덜 확대(0.6 아래로는 안 감).
   - 알림: 띠(banner)·큰 제목(title)·작은 알림(toast) 중 한 번에 1개만. 우선순위 우두머리·숙적(3) > 사당·성벽 위험(2.5) > 밤 시작(2) > 다른 경고(1.8) > 각성·진화(1.5) > 기타(1) > 작은 알림(0).
     기다리는 것은 시간이 멈추고, 순위 2 아래는 4초 넘게 기다리면 버림. 영웅 컷인(0.5~0.7초) 중엔 모두 기다림. 끝 화면(승리·패배)의 큰 제목만 예전 그대로.
   - 그림 배율(LAG9): 화면 배율 K x 밤 확대가 예전(폰 K 1.406 x 0.55)보다 큰 만큼 덜 줄임(최대 1.33배, 메모리 적은 폰 1.15배 — 22장 밤 x2 시험에서 풀어 둔 그림 584MB→331MB(확대로 화면 속 종류가 줄어듦), 예산 600MB 안), 원본 크기는 넘지 않음.
   - 게임 규칙은 카메라와 무관(시뮬은 그리기를 안 함). 보스 예고는 화면이 그려지고 있을 때만 '화면 안' 조건을 봄. */
function ui2SK() { try { const f = (K * 0.82) / 0.773; return Math.max(1, Math.min(LOWMEM9 ? 1.15 : 1.33, f)); } catch (e) { return 1; } }
function ui2Cam(day) { if (!G || !G.player) return null; G.__ui2D = G.t; if (day || !isNight()) return null; const p = G.player; let b = null, bd = 760;
  for (const e of [G.bossRef, G.nem]) if (e && !e.dead && e.hp > 0 && !e.peek) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; b = e; } }
  const pts = []; if (b) pts.push([b.x, b.y - (b.hh || 120) * 0.5, 90]);
  if (G.bpPats) for (const P of G.bpPats) { if (P.done) continue; if (P.pts) { for (const q of P.pts) if (!q.done) pts.push([q.x, q.y, P.r || 90]); } else pts.push([P.x, P.y, P.k === 'ring' ? 200 : P.k === 'line' ? 70 : Math.min(260, P.r || 120)]); }
  if (!pts.length) return null;
  const fx = b ? p.x + (b.x - p.x) * 0.35 : p.x, fy = b ? p.y + (b.y - p.y) * 0.25 : p.y; let hx = 1, up = 1, dn = 1;
  for (const q of pts.concat([[p.x, p.y - 60, 90]])) { hx = Math.max(hx, Math.abs(q[0] - fx) + q[2]); up = Math.max(up, fy - q[1] + q[2]); dn = Math.max(dn, q[1] - fy + q[2]); }
  const z = Math.min(W / (2 * hx), VH * 0.56 / up, VH * 0.3 / dn); return { x: fx, y: fy, z: Math.max(0.6, z) }; }
function ui2InView(x, y) { if (!G || G.__ui2D == null || Math.abs(G.t - G.__ui2D) > 0.5) return true; const sx = (x - camX) * zoom, sy = (y - camY) * zoom; return sx > 30 && sx < W - 30 && sy > 150 && sy < VH - 140; }
function ui2NQ(dtr) { const end = G.phase === 'win' || G.phase === 'lose'; if (end) { G.__nqA = null; return; } const L = [];
  if (G.banner) L.push(['b', G.banner, ui2Pri(G.banner)]);
  if (G.title) L.push(['t', G.title, G.title.big ? 1.5 : 2]);
  if (G.toastC) L.push(['s', G.toastC, 0]);
  if (!L.length) { G.__nqA = null; return; }
  for (const q of L) if (q[1].__na == null) q[1].__na = G.t;
  L.sort((a, b) => b[2] - a[2] || a[1].__na - b[1].__na);
  const A = L[0], cut = G.cutin && G.cutin.t > 0; G.__nqA = cut ? null : A[1];
  for (const q of L) { const o = q[1]; if (o === G.__nqA) { o.__ht = null; continue; } if (o.__ht == null) o.__ht = o.t; o.t = o.__ht; o.__w = (o.__w || 0) + dtr;
    if (q[2] < 2 && o.__w > 4) { if (q[0] === 'b') G.banner = null; else if (q[0] === 't') G.title = null; else G.toastC = null; } } }
function ui2Pri(v) { const s = String(v.s || ''), hot = v.kind === 'boss' || v.urgent; if (/우두머리|숙적|결전|역신|NEMESIS|[Bb]oss|BOSS|분노|Enraged/.test(s)) return 3; if (hot && /사당|성문|성벽|[Ss]hrine|[Gg]ate|[Ww]all/.test(s)) return 2.5; return hot ? 1.8 : 1; }
function ui2On(k) { if (!G) return true; if (G.phase === 'win' || G.phase === 'lose') return k === 'b'; const o = k === 'b' ? G.banner : k === 't' ? G.title : G.toastC; return !!o && G.__nqA === o; }
function ui2Y() { return G && G.bossRef && !G.bossRef.dead ? 364 : 272; }
function ui2Band(s, sub, kind, t, t0) { const age = t0 - t, slide = Math.min(1, age * 6), a = Math.min(1, t * 4), by = ui2Y(), bw = 612;
  ctx.globalAlpha = Math.max(0, a * Math.min(1, 0.3 + slide)); ctx.save();
  const col = kind === 'boss' ? '150,18,18' : kind === 'win' ? '170,120,20' : '27,34,56';
  const bg = ctx.createLinearGradient(0, 0, bw, 0); bg.addColorStop(0, 'rgba(' + col + ',0)'); bg.addColorStop(0.12, 'rgba(' + col + ',.85)'); bg.addColorStop(0.88, 'rgba(' + col + ',.85)'); bg.addColorStop(1, 'rgba(' + col + ',0)');
  ctx.fillStyle = bg; ctx.fillRect(0, by - 24, bw, 48); ctx.fillStyle = 'rgba(245,183,49,.7)'; ctx.fillRect(40, by - 25, bw - 80, 2); ctx.fillRect(40, by + 23, bw - 80, 2);
  txt(bnFit(s, 28, bw - 90), bw / 2, by + 1, 28, kind === 'boss' ? '#fff6d8' : '#F4E9D2', 'center', '#3A2418', 6);
  if (sub) txt(bnFit(String(sub).replace(' · 약점 ', ' · 약점 '), 20, bw - 60), bw / 2, by + 40, 20, '#ffe9c0', 'center', '#200800', 4);
  ctx.restore(); ctx.globalAlpha = 1; }
function ui2Title() { const T = G.title; if (!T) return false; if (G.phase === 'win' || G.phase === 'lose') return true; if (G.__nqA !== T) return false;
  if (T.__t0 == null) T.__t0 = T.t; ui2Band(T.s, T.sub, T.big ? 'win' : (G.nm && /악몽/.test(T.s)) ? 'boss' : 'night', T.t, T.__t0); return false; }
function ui2Info(day) { if (day || !G || (G.time || 0) < 4) return true; const o = G.obj; return !!(o && (o.enr || (o.beacon && o.beacon.hp < o.beacon.max * 0.3))); }
function ui2Comps(day) { return day || !G || G.comps.length > 2 || !(isNight() || G.phase === 'level'); }
function ui2NightBar(N, day) { if (day || !N || !N.dur || !G) return; const k = Math.max(0, Math.min(1, (G.time || 0) / N.dur)); rrPath(30, 141, 100, 5, 2.5); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill(); if (k > 0) { rrPath(30, 141, Math.max(5, 100 * k), 5, 2.5); ctx.fillStyle = '#F5B731'; ctx.fill(); } }
/* 화면 밖 우두머리·숙적(붉은)·정예(주황) 방향 화살표: 확대로 좁아진 시야 보완(미니맵 대신 — 판이 세로로는 거의 다 보이고 가로만 2/3라 가장자리 표시로 충분) */
function ui2Arrows() { if (!G || G.phase !== 'night') return; const m = 42, top = G.bossRef && !G.bossRef.dead ? 420 : 236, bot = VH - 250, cx = W / 2, cy = (top + bot) / 2, L = [];
  for (const e of G.enemies) { if (e.dead || !(e.hp > 0) || !(e.boss || e.nem || e.elite) || e.peek) continue; const sx = (e.x - camX) * zoom, sy = (e.y - (e.hh || 80) * 0.5 - camY) * zoom; if (sx > 0 && sx < W && sy > 150 && sy < VH - 120) continue; L.push([e.boss || e.nem ? 2 : 1, sx, sy]); }
  if (!L.length) return; L.sort((a, b) => b[0] - a[0]); const t = G.t || 0;
  for (const q of L.slice(0, 4)) { const big = q[0] === 2, a = Math.atan2(q[2] - cy, q[1] - cx), kx = Math.abs(Math.cos(a)) > 1e-3 ? ((Math.cos(a) > 0 ? W - m : m) - cx) / Math.cos(a) : 1e9, ky = Math.abs(Math.sin(a)) > 1e-3 ? ((Math.sin(a) > 0 ? bot : top) - cy) / Math.sin(a) : 1e9, kk = Math.min(kx, ky), bob = Math.sin(t * 8) * 6, sc = big ? 1.25 : 0.95;
    ctx.save(); ctx.translate(cx + Math.cos(a) * (kk - bob), cy + Math.sin(a) * (kk - bob)); ctx.rotate(a); ctx.scale(sc, sc); ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-12, -22); ctx.lineTo(-4, 0); ctx.lineTo(-12, 22); ctx.closePath(); ctx.fillStyle = big ? ((t * 5 | 0) % 2 ? '#E0482F' : '#ff7a5a') : '#F29A2E'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#3A2418'; ctx.stroke(); ctx.restore(); } }
try { window.__ui2 = { cam: () => ({ zoom, camX, camY, sk: ui2SK(), K }), nq: () => G && G.__nqA ? String(G.__nqA.s) : null }; } catch (e) {}   /* 자동 시험·확인용 */
/* UI2-end */
})();

/* UI3-cv 캔버스 글자 속 이모지 → 그린 아이콘(img/ui2/ic_sheet.webp, 64칸 7줄) drawImage. 글자 폭·정렬(가운데·오른쪽·아랍어 오른쪽부터) 맞춰 글자 사이 자리에 그림. 그림이 아직 안 왔으면 예전처럼 글자 */
(function () {
  'use strict';
  const MAP = {"🔥":0,"⚡":1,"💧":2,"☀":3,"⚔":4,"🌀":5,"☾":6,"🌿":7,"🔒":8,"🔓":9,"📜":10,"☁":11,"🙏":12,"✨":13,"👹":14,"💀":15,"🎁":16,"⛩":17,"🏮":18,"❓":19,"🎬":20,"💬":21,"💡":22,"📌":23,"🛡":24,"⚠":25,"👆":26,"👇":27,"❄":2}, RE = new RegExp("(🔥|💧|🌀|🌿|🔒|🔓|📜|🙏|👹|💀|🎁|🏮|🎬|💬|💡|📌|🛡|👆|👇|⚡|☀|⚔|☾|☁|✨|⛩|❓|⚠|❄)\\uFE0F?", 'g'), Q = /[\u2600-\u27BF]|\uD83C|\uD83D/;
  const IM = new Image(); IM.src = 'img/ui2/ic_sheet.webp?v=u3a'; window.KZIC = IM;
  const P = CanvasRenderingContext2D.prototype, F = P.fillText, S = P.strokeText, M = P.measureText;
  const tr = s => { try { return window.JZtr ? window.JZtr(s) : s; } catch (e) { return s; } };
  const fz = c => { const m = /(\d+(?:\.\d+)?)px/.exec(c.font); return m ? +m[1] : 16; };
  const seg = t => { const o = []; let l = 0; RE.lastIndex = 0; let m; while ((m = RE.exec(t))) { if (m.index > l) o.push(t.slice(l, m.index)); o.push(MAP[m[1]]); l = m.index + m[0].length; } if (l < t.length) o.push(t.slice(l)); return o; };
  const ok = () => IM.complete && IM.naturalWidth > 0;
  function lay(c, t) { const g = seg(t), z = fz(c), iw = z * 1.15; let w = 0; const ws = g.map(x => { const v = typeof x === 'number' ? iw : M.call(c, x).width; w += v; return v; }); return { g, ws, w, z, iw }; }
  function draw(c, s, x, y, mw, stroke) {
    const t = tr(s); RE.lastIndex = 0; if (!RE.test(t)) return false;
    const L = lay(c, t); let { g, ws, w, z, iw } = L; if (/[\u0600-\u06FF]/.test(t)) { g = g.slice().reverse(); ws = ws.slice().reverse(); }
    const a = c.textAlign, rtl = c.direction === 'rtl'; const k = mw != null && w > mw && mw > 0 ? mw / w : 1, W = w * k;
    let x0 = a === 'center' ? x - W / 2 : (a === 'right' || (a === 'end' && !rtl) || (a === 'start' && rtl)) ? x - W : x;
    const b = c.textBaseline, is = z * 1.1; const iy = b === 'middle' ? -is / 2 : (b === 'top' || b === 'hanging') ? (z - is) / 2 : (b === 'bottom' || b === 'ideographic') ? -is : -is * 0.86;
    c.save(); c.textAlign = 'left'; c.translate(x0, y); if (k !== 1) c.scale(k, 1);
    let cx = 0; for (let i = 0; i < g.length; i++) { const v = g[i]; if (typeof v === 'number') { if (!stroke) c.drawImage(IM, (v % 7) * 64, Math.floor(v / 7) * 64, 64, 64, cx + (iw - is) / 2, iy, is, is); } else (stroke ? S : F).call(c, v, cx, 0); cx += ws[i]; }
    c.restore(); return true;
  }
  P.fillText = function (s, x, y, mw) { if (typeof s === 'string' && Q.test(s) && ok()) { try { if (draw(this, s, x, y, mw, false)) return; } catch (e) {} } return F.apply(this, arguments); };
  P.strokeText = function (s, x, y, mw) { if (typeof s === 'string' && Q.test(s) && ok()) { try { if (draw(this, s, x, y, mw, true)) return; } catch (e) {} } return S.apply(this, arguments); };
  P.measureText = function (s) { if (typeof s === 'string' && Q.test(s) && ok()) { try { const t = tr(s); RE.lastIndex = 0; if (RE.test(t)) { const m = M.call(this, t.replace(RE, '')), L = lay(this, t); return { width: L.w, actualBoundingBoxAscent: m.actualBoundingBoxAscent, actualBoundingBoxDescent: m.actualBoundingBoxDescent, actualBoundingBoxLeft: m.actualBoundingBoxLeft, actualBoundingBoxRight: L.w, fontBoundingBoxAscent: m.fontBoundingBoxAscent, fontBoundingBoxDescent: m.fontBoundingBoxDescent }; } } catch (e) {} } return M.apply(this, arguments); };
})();
/* UI3-cv-end */
