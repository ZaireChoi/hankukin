/* ASCEND v4.36 — 행성 전선 (Planet Fronts)
   User (11-30): "즉시 출격은 전쟁의 디테일이 더 살아야 하고, 행성별 즉시 출격으로 점점 스토리와 함께 진행되었으면 좋겠다. 은하 원정에 잘 끼워 넣어라."
   · 은하 원정 안에 「행성 전선」 탭. 장(행성)마다 작전 3개 → 이길 때마다 해방도 1/3씩, 셋 다 이기면 행성 해방(보상 + 이야기)
   · 작전 앞뒤로 짧은 브리핑·결과 대화(연합 사령부, 에이든 서, 세라, 아델하르트 폰 크로이츠)
   · 전투는 즉시 출격(대규모 진영전)에 전쟁 사건을 얹는다: 아군 폭격 편대, 적 포병 포격, 아군·적 강하선 증원, 궤도 포격, 무전
   · 메인 화면 「즉시 출격」은 행성 전선으로 바로 들어간다(화면 위 「빠른 출격」은 다음 작전을 곧바로 시작) */
(function () {
  'use strict';
  var EN = function () { try { return typeof LANG !== 'undefined' && LANG !== 'ko'; } catch (e) { return false; } };
  var L2 = function (ko, en) { return EN() ? en : ko; };
  var K = function (ko, en) { return { ko: ko, en: en }; };
  var tx = function (o) { return o ? (EN() ? o.en : o.ko) : ''; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); };
  var F = function () { return window.__rpgF || null; };
  var RX = function () { return window.__rpgX || {}; };
  var R = function () { try { var f = F(); return f && f.R ? f.R() : RX().R(); } catch (e) { return null; } };
  var S = function (w, ko, en) { return { w: w, x: K(ko, en) }; };

  // ---------------------------------------------------------------- fronts (one per chapter)
  var FR = [
    { id: 'e_p', map: 'siege', bg: 'seoul', img: 'hangar', size: 30, n: K('서울 외곽 방어선', 'Seoul Outer Line'), col: '#7df9ff',
      ops: [
        { n: K('무너진 방어선', 'The Broken Line'), b: [S('hq', '제타 낙하의 혼란을 틈타 제국 강습대가 서울 외곽 보급창을 노린다. 방어선을 다시 세워라.', 'Imperial raiders are using the Zeta fall to hit the Seoul supply depots. Rebuild the line.'), S('sera', '연맹 수비대가 버티고 있어요. 우리가 합류하면 숨통이 트일 거예요.', 'The Federation garrison is holding. If we join them, they can breathe again.')], w: [S('yang', '보급창은 지켰다. 불난 집에 도둑질이라니, 제국다운 짓이군.', 'The depots held. Looting a burning house — very Imperial.')] },
        { n: K('보급창 탈환', 'Retake the Depot'), b: [S('yang', '동쪽 보급창이 넘어갔다. 피난민 식량이 저기 다 있어. 되찾는다.', 'The east depot fell. Every ration for the refugees is in there. We take it back.')], w: [S('sera', '보급창 탈환. 피난 행렬에 식량 수송을 시작합니다.', 'Depot retaken. Food convoys to the refugee column are rolling.')] },
        { n: K('외곽 소탕전', 'Clearing the Outskirts'), b: [S('hq', '제국 잔존 병력이 외곽 고지에 진을 쳤다. 이번에 몰아낸다.', 'Imperial holdouts dug in on the outer ridge. Drive them out for good.')], w: [S('yang', '외곽은 이제 우리 땅이다. 다음은 네오 서울이다.', 'The outskirts are ours. Neo Seoul is next.')] }
      ], lib: S('sera', '서울 외곽 전선 안정. 피난민 수송로가 다시 열렸어요.', 'Seoul outer front secure. The evacuation route is open again.') },
    { id: 'e0', map: 'siege', bg: 'seoul', img: 'seoul', size: 40, n: K('네오 서울 시가전', 'Battle of Neo Seoul'), col: '#ff7ae0',
      ops: [
        { n: K('한강 교량 사수', 'Hold the Han Bridges'), b: [S('hq', '한강 다리가 끊기면 남쪽 시민이 고립된다. 교량을 지켜라.', 'If the Han bridges fall, the south bank is cut off. Hold them.')], w: [S('sera', '교량 셋 모두 사수. 시민 이동이 계속되고 있어요.', 'All three bridges held. Civilians are still crossing.')] },
        { n: K('도심 거점 탈환', 'Retake Downtown'), b: [S('reinhard', '연맹의 개들이 서울을 지킨다고? 이 도시는 제국의 깃발 아래서만 살아남는다.', 'The Federation hounds guard Seoul? This city survives only under the Imperial banner.'), S('yang', '아델하르트… 저 오만한 귀족이 직접 나왔군. 도심을 되찾는다.', 'Adelhard… the arrogant noble came in person. We retake downtown.')], w: [S('yang', '도심 탈환. 녀석은 남산 쪽으로 물러났다.', 'Downtown is ours. He pulled back toward Namsan.')] },
        { n: K('남산 통신탑 확보', 'Seize Namsan Tower'), b: [S('sera', '남산 통신탑을 되찾으면 도시 전체 방공망이 다시 켜져요.', 'Retake Namsan Tower and the whole city air-defense grid comes back online.')], w: [S('hq', '통신탑 확보. 네오 서울 방공망 재가동.', 'Tower secured. Neo Seoul air defense is back up.')] }
      ], lib: S('hq', '네오 서울, 하늘과 땅 모두 되찾았다. 조종사, 잘 해냈다.', 'Neo Seoul — sky and streets — retaken. Well done, pilot.') },
    { id: 'e1', map: 'station', bg: 'space', img: 'station', size: 40, n: K('이지스 궤도전', 'Aegis Orbital War'), col: '#9ff6ff',
      ops: [
        { n: K('격납 갑판 진입', 'Breach the Hangar Deck'), b: [S('hq', '궤도 기지 이지스에 제국 함대가 먼저 닻을 내렸다. 격납 갑판부터 뚫어라.', 'The Imperial fleet docked at Aegis first. Break in through the hangar deck.')], w: [S('sera', '격납 갑판 확보. 연맹 망명 함대가 도킹 중이에요.', 'Hangar deck secured. The Federation exile fleet is docking.')] },
        { n: K('망명 함대 호위', 'Escort the Exiles'), b: [S('yang', '우리 함대엔 피난민 2만 명이 타고 있다. 한 척도 잃을 수 없다.', 'Twenty thousand refugees are aboard our fleet. We lose no ship.')], w: [S('yang', '전 함선 무사 도킹. 고맙다, 조종사.', 'Every ship docked safe. Thank you, pilot.')] },
        { n: K('중앙 통제실 장악', 'Take the Control Core'), b: [S('reinhard', '이지스는 제국의 것이다. 망명자 따위에게 내줄 문은 없다.', 'Aegis belongs to the Empire. There is no door here for exiles.')], w: [S('hq', '통제실 장악. 이지스 전 구역이 연합 관할로 넘어왔다.', 'Control core taken. All of Aegis is under United command.')] }
      ], lib: S('sera', '이지스 해방. 이제 이곳이 우리 함대의 집이에요.', 'Aegis liberated. This is home for our fleet now.') },
    { id: 'e2', map: 'dune', bg: 'fire', img: 'fire', size: 45, n: K('이그니스 용암 전선', 'Ignis Lava Front'), col: '#ff8a3a',
      ops: [
        { n: K('용암 평원 돌파', 'Cross the Lava Plain'), b: [S('hq', '이그니스의 정제소가 제국 손에 들어가면 함대 연료가 끊긴다. 평원을 돌파하라.', 'If Ignis refineries fall to the Empire, the fleet runs dry. Break across the plain.')], w: [S('sera', '평원 돌파. 열기가 대단하네요. 냉각기 최대로 돌릴게요.', 'Plain crossed. The heat is brutal — coolant to max.')] },
        { n: K('정제소 확보', 'Secure the Refinery'), b: [S('yang', '정제소에 제국 공병대가 폭약을 깔고 있다. 터지기 전에 막는다.', 'Imperial engineers are rigging the refinery. Stop them before it blows.')], w: [S('yang', '정제소는 무사하다. 이걸로 석 달은 버틴다.', 'The refinery is intact. That is three months of fuel.')] },
        { n: K('화산 요새 함락', 'Storm the Volcano Fort'), b: [S('reinhard', '불의 행성은 약한 자를 태운다. 너희가 그 증거가 될 것이다.', 'The fire world burns the weak. You will be the proof.')], w: [S('hq', '화산 요새 함락. 이그니스 전선 정리 완료.', 'Volcano fort has fallen. The Ignis front is cleared.')] }
      ], lib: S('sera', '이그니스 해방. 정제소 불빛이 다시 우리 쪽을 비춰요.', 'Ignis liberated. The refinery lights shine on our side again.') },
    { id: 'e3', map: 'frost', bg: 'ice', img: 'ice', size: 45, n: K('니브 빙원 전선', 'Niv Ice Front'), col: '#bfe4ff',
      ops: [
        { n: K('얼음 협곡 돌파', 'Through the Ice Canyon'), b: [S('hq', '니브 협곡에 제국 매복조가 숨어 있다. 시야가 나쁘다, 서로 붙어서 움직여라.', 'Imperial ambushers hide in the Niv canyon. Visibility is poor — move together.')], w: [S('sera', '협곡 통과. 눈보라 속에서도 잘 버텼어요.', 'Canyon cleared. You held up well in the blizzard.')] },
        { n: K('시추 기지 방어', 'Defend the Drill Site'), b: [S('yang', '얼음 아래 무언가가 있다. 제국이 먼저 파내게 둘 수 없다.', 'Something lies under the ice. We cannot let the Empire dig it up first.')], w: [S('yang', '시추 기지 사수. 아래에서… 이상한 신호가 올라온다.', 'Drill site held. Something strange is signaling from below.')] },
        { n: K('빙하 연구소 확보', 'Seize the Ice Lab'), b: [S('reinhard', '진실은 강한 자의 것이다. 얼음 아래의 비밀도 마찬가지다.', 'Truth belongs to the strong. So do the secrets beneath the ice.')], w: [S('hq', '연구소 확보. 자료는 전부 우리 손에 있다.', 'Lab secured. Every file is in our hands.')] }
      ], lib: S('sera', '니브 해방. 얼음 아래 기록은 제가 안전하게 보관할게요.', 'Niv liberated. I will keep the records from beneath the ice safe.') },
    { id: 'e4', map: 'deep', bg: 'temple', img: 'temple', size: 50, n: K('루멘 성운 전선', 'Lumen Nebula Front'), col: '#ffd166',
      ops: [
        { n: K('빛의 회랑 돌파', 'Corridor of Light'), b: [S('hq', '루멘 성운의 회랑을 제국 함대가 막았다. 길을 연다.', 'The Imperial fleet blocks the Lumen corridor. Open the way.')], w: [S('sera', '회랑 돌파. 성운 빛 때문에 센서가 눈부셔해요.', 'Corridor open. My sensors are dazzled by the nebula.')] },
        { n: K('사원 외곽 방어', 'Hold the Temple Rim'), b: [S('yang', '사원 안의 수호자를 제국이 무기로 쓰려 한다. 외곽에서 막아라.', 'The Empire wants the temple guardian as a weapon. Stop them at the rim.')], w: [S('yang', '외곽 사수. 사원은 아직 잠들어 있다.', 'The rim held. The temple still sleeps.')] },
        { n: K('수호자 제단 사수', 'Guard the Altar'), b: [S('reinhard', '빛의 수호자여, 제국의 검이 되어라!', 'Guardian of Light — become the sword of the Empire!')], w: [S('hq', '제단 사수. 수호자는 누구의 무기도 되지 않았다.', 'Altar held. The guardian became no one\'s weapon.')] }
      ], lib: S('sera', '루멘 해방. 성운의 빛이 다시 조용해졌어요.', 'Lumen liberated. The nebula light is calm again.') },
    { id: 'e5', map: 'dune', bg: 'gate', img: 'gate', size: 55, n: K('거인의 문 전선', 'Gate of Giants Front'), col: '#c58cff',
      ops: [
        { n: K('문 앞 교두보', 'Beachhead at the Gate'), b: [S('hq', '오메가 전쟁의 마지막 문 앞. 제국도 연맹도 전 병력을 쏟아붓는다.', 'Before the last gate of the Omega War. Empire and Federation pour in everything.')], w: [S('sera', '교두보 확보. 하늘이 함선으로 가득해요.', 'Beachhead secured. The sky is full of ships.')] },
        { n: K('거인의 계곡 돌파', 'Valley of Giants'), b: [S('yang', '계곡 끝에 문이 있다. 여기서 밀리면 끝이다.', 'The gate is at the end of the valley. If we break here, it is over.')], w: [S('yang', '계곡 돌파. 문이 보인다.', 'Valley cleared. The gate is in sight.')] },
        { n: K('관문 장악', 'Seize the Gate'), b: [S('reinhard', '…좋다. 이 문만은 너희에게 맡기지. 하지만 다음 전장에서 다시 보자.', '…Fine. This gate I leave to you. But we will meet on the next field.')], w: [S('hq', '관문 장악. 제국군이 물러난다!', 'Gate seized. The Empire is withdrawing!')] }
      ], lib: S('sera', '거인의 문 해방. 이제 남은 건… 신의 시련뿐이에요.', 'Gate of Giants liberated. All that remains is… the Trial of the Divine.') },
    { id: 'e6', map: 'station', bg: 'space', img: 'sanctum', size: 60, n: K('최후 전선', 'The Last Front'), col: '#ffffff',
      ops: [
        { n: K('성역 외곽', 'Sanctum Rim'), b: [S('hq', '성역 앞에 제국 최후의 함대가 모였다. 마지막 전쟁이다.', 'The Empire\'s last fleet gathers at the sanctum. This is the final war.')], w: [S('sera', '외곽 돌파. 끝이 가까워요.', 'Rim broken. The end is close.')] },
        { n: K('시련의 회랑', 'Corridor of Trials'), b: [S('yang', '여기까지 함께 왔다. 마지막까지 등을 맡긴다.', 'We came this far together. I trust you with my back to the end.')], w: [S('yang', '회랑 돌파. 문턱이다.', 'Corridor cleared. We are at the threshold.')] },
        { n: K('신의 문턱', 'Threshold of the Divine'), b: [S('reinhard', '아델하르트 폰 크로이츠, 마지막 결투를 청한다. 조종사, 받아라!', 'Adelhard von Kreuz requests a final duel. Pilot — face me!')], w: [S('reinhard', '…훌륭하다. 제국은 오늘, 진 것을 인정한다.', '…Magnificent. Today the Empire concedes defeat.')] }
      ], lib: S('hq', '모든 전선 해방. 은하에 평화가 돌아왔다.', 'Every front liberated. Peace returns to the galaxy.') }
  ];
  window.__FRONTS = FR;

  // ---------------------------------------------------------------- save
  var FS = function () { var r = R(); if (!r) return {}; r.front = r.front || {}; return r.front; };
  var opsDone = function (id) { var f = FS(); var a = f[id] || (f[id] = [0, 0, 0]); return a; };
  var libPct = function (id) { var a = opsDone(id); return Math.round((a[0] + a[1] + a[2]) / 3 * 100); };
  var EPI = function (id) { try { return ((F() && F().EPIS) || RX().EPIS || []).find(function (e) { return e.id === id; }); } catch (e) { return null; } };
  var open = function (fr) { var E = EPI(fr.id), f = F(); if (!E || !f || !f.epOpen) return fr.id === 'e_p'; try { return f.epOpen(E); } catch (e) { return false; } };
  var nextOp = function (fr) { var a = opsDone(fr.id); for (var i = 0; i < 3; i++) if (!a[i]) return i; return -1; };
  var current = function () { var last = null; for (var i = 0; i < FR.length; i++) { if (!open(FR[i])) break; last = FR[i]; if (nextOp(FR[i]) >= 0) return FR[i]; } return last || FR[0]; };
  var save = function () { try { saveP(); } catch (e) { } };

  // ---------------------------------------------------------------- dialogue
  var talk = function (lines, bg, done) { var f = F(); if (!f || !f.vnShow || !lines || !lines.length) { if (done) done(); return; } var i = 0;
    var nx = function () { if (i >= lines.length) { if (done) done(); return; } var s = lines[i++]; f.vnShow({ who: s.w, text: tx(s.x), bg: bg, opts: [{ l: i >= lines.length && done ? L2('출격 ▶', 'Deploy ▶') : L2('다음 ▶', 'Next ▶'), pri: 1, f: nx }] }); };
    nx(); };

  // ---------------------------------------------------------------- launch
  var RUN = null;
  var launch = function (fr, op) {
    if (!fr || op < 0) return; var o = fr.ops[op];
    var go = function () {
      try {
        RUN = { fid: fr.id, op: op, keep: { mode: P.mode, map: P.map, size: P.size }, started: false, t0: performance.now(), ev: 0 };
        window.__frontRun = RUN; window.__rpgNext = null; window.__rpgRes = null;
        P.mode = 'pvp'; P.map = fr.map; P.size = fr.size + op * 10;
        try { RX().hide('#rpg'); } catch (e) { document.getElementById('rpg') && document.getElementById('rpg').classList.add('hidden'); }
        try { ensureName(); } catch (e) { }
        NET.mode = 'solo'; startMatch('solo');
        RUN.started = true;
        if (G) { G.front = { fid: fr.id, op: op, nextEv: 28 + Math.random() * 10, n: 0, orb: op === 2 ? 0 : -1 };
          setTimeout(function () { try { if (G && G.front) { COMMS.say('hq', tx(K('연합 사령부', 'United HQ')), tx(fr.n) + ' · ' + L2('작전 ', 'Op ') + (op + 1) + ': ' + tx(o.n), { pri: 2 }); pop(tx(fr.n) + ' — ' + tx(o.n), fr.col, true); } } catch (e) { } }, 2500); }
      } catch (e) { window.__frontErr = String(e && e.stack || e).slice(0, 300); RUN = null; window.__frontRun = null; }
    };
    talk(o.b, fr.bg, go);
  };

  // ---------------------------------------------------------------- war events during a front battle
  var aliveOf = function (team) { var o = []; for (var i = 0; i < G.units.length; i++) { var u = G.units[i]; if (!u.dead && u.team === team && !u.drone && u.layer === 0) o.push(u); } return o; };
  var cluster = function (arr) { var best = null, bn = -1; for (var i = 0; i < arr.length; i += Math.max(1, Math.floor(arr.length / 24))) { var a = arr[i], n = 0; for (var j = 0; j < arr.length; j++) { var b = arr[j]; if ((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) < 260 * 260) n++; } if (n > bn) { bn = n; best = a; } } return best; };
  var slotOf = function (team) { for (var i = 0; i < G.slots.length; i++) if (G.slots[i].team === team && G.slots[i].kind === 'bot') return G.slots[i]; return G.local; };
  var say = function (who, ko, en, col) { try { COMMS.say('hq', who, L2(ko, en), { pri: 2 }); } catch (e) { } try { pop(L2(ko, en), col || '#ffd166', true); } catch (e) { } };
  var strike = function (team, x, y, n, dmg, r, delay) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, d = Math.random() * r * 1.4; G.pend.push({ k: 'arty', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, t: delay + i * .22, mt: delay + i * .22, team: team, dmg: dmg, r: 95, owner: slotOf(team), sm: 1.4 }); } };
  var drop = function (team, x, y, n, op) { var own = null, al = aliveOf(team); for (var i = 0; i < al.length; i++) if (al[i].slot && al[i].slot.kind !== 'local') { own = al[i]; break; } if (!own) return 0;
    var cls = ['assault', 'heavy', 'rocket', 'assault', 'medic']; var k = 0; for (var j = 0; j < n; j++) { try { var a = Math.random() * 6.283; spawnMinion(own, cls[j % cls.length], x + Math.cos(a) * 70, y + Math.sin(a) * 70, 70 + op * 15); k++; } catch (e) { } }
    try { for (var q = 0; q < 3; q++) fx(0, x + (Math.random() - .5) * 80, y + (Math.random() - .5) * 80, 70, 40); } catch (e) { } return k; };
  var warTick = function () {
    var f = G && G.front; if (!f || G.over || !G.local || !G.local.unit) return; if (G.t < f.nextEv) return;
    var op = f.op, me = G.local.unit, foes = aliveOf(1), mine = aliveOf(0); f.n++; f.nextEv = G.t + Math.max(22, 40 - op * 6) + Math.random() * 10;
    var r = Math.random(), hq = tx(K('연합 사령부', 'United HQ'));
    if (f.orb === 0 && G.t > 150) { f.orb = 1; var c0 = cluster(foes); if (c0) { say(hq, '궤도 포격 승인! 붉은 표시 지역에서 물러나라!', 'Orbital strike approved! Clear the marked zone!', '#ff6a5a'); strike(0, c0.x, c0.y, 12, 260, 220, 3); try { SFX.warn(); } catch (e) { } } return; }
    if (r < .3) { var c = cluster(foes); if (!c) return; say(tx(K('폭격 편대', 'Strike Wing')), '아군 폭격 편대 진입. 표시 지점에 폭탄 투하!', 'Allied strike wing inbound — bombs on the mark!', '#7df9ff'); strike(0, c.x, c.y, 6 + op * 2, 170 + op * 30, 150, 2.2); }
    else if (r < .55) { var a = Math.random() * 6.283, d = 170 + Math.random() * 140; say(hq, '적 포병 사격 감지! 붉은 원 밖으로 피하라!', 'Enemy artillery incoming! Get out of the red circles!', '#ff6a5a'); strike(1, me.x + Math.cos(a) * d, me.y + Math.sin(a) * d, 4 + op, 70 + op * 15, 130, 2.4); try { SFX.warn(); } catch (e) { } }
    else if (r < .8) { if (drop(0, me.x - Math.cos(me.a || 0) * 160, me.y - Math.sin(me.a || 0) * 160, 4 + op, op)) say(tx(K('강하선 편대', 'Dropship Wing')), '아군 강하선 착륙! 증원 분대 합류!', 'Allied dropship down! Reinforcements joining!', '#7dffb0'); }
    else { var c2 = cluster(foes) || foes[0]; if (c2 && drop(1, c2.x, c2.y, 3 + op * 2, op)) say(hq, '적 강하선 착륙 확인! 증원이 몰려온다!', 'Enemy dropship landed! Reinforcements incoming!', '#ff9b5a'); }
  };

  // ---------------------------------------------------------------- result + return to the front tab
  var RES = null;
  var hook = function () {
    if (!window.__frEnd && typeof endMatch === 'function') { window.__frEnd = 1; var em = endMatch;
      endMatch = function (w) { try { if (RUN && G && G.front && G.local) RES = { fid: RUN.fid, op: RUN.op, win: w === G.local.team }; } catch (e) { } return em.apply(this, arguments); }; }
    if (!window.__frStep && typeof step === 'function') { window.__frStep = 1; var st = step; step = function (dt) { st(dt); try { if (G && G.front) warTick(); } catch (e) { window.__frontErr = 'war ' + String(e).slice(0, 160); } }; }
    var m = document.getElementById('mSolo'); if (m && !m.__fr) { m.__fr = 1; m.onclick = function () { try { ensureName(); } catch (e) { } openFronts(); };
    }
    if (m) { try { var tt = m.querySelector('.tt'), want = L2('행성 전선', 'Planet Fronts'); if (tt && tt.textContent !== want) tt.textContent = want; var sm = m.querySelector('small'); if (sm) sm.remove(); m.title = L2('은하 원정 · 행성별 대규모 전쟁', 'Galactic Expedition · planet-scale wars'); } catch (e) { } }
    // battle finished and the player left the result screen → back to the fronts with a debrief
    if (RUN && RUN.started && (typeof G === 'undefined' || !G)) { var run = RUN; RUN = null; window.__frontRun = null;
      try { P.mode = run.keep.mode; P.map = run.keep.map; P.size = run.keep.size; save(); } catch (e) { }
      var res = RES && RES.fid === run.fid && RES.op === run.op ? RES : { win: false }; RES = null; setTimeout(function () { debrief(run, res); }, 250); }
  };
  var debrief = function (run, res) {
    var fr = FR.find(function (x) { return x.id === run.fid; }); if (!fr) return; openFronts();
    var f = F(), log = []; var a = opsDone(fr.id), first = !a[run.op];
    if (res.win) { a[run.op] = 1; var rw = first ? { shards: 250 + run.op * 150 + FR.indexOf(fr) * 60, cred: 400 + run.op * 200 } : { cred: 180 + run.op * 60 };
      try { f.giveRw(rw, log); } catch (e) { } var lib = a[0] && a[1] && a[2] && first;
      if (lib) { try { f.giveRw({ shards: 1200 + FR.indexOf(fr) * 200, item: 3 }, log); } catch (e) { } }
      save(); openFronts();
      var lines = fr.ops[run.op].w.slice(); if (lib) lines.push(fr.lib);
      talk(lines, fr.bg, function () { var fx2 = F(); if (fx2 && fx2.vnShow) fx2.vnShow({ who: 'sera', title: lib ? L2('행성 해방!', 'PLANET LIBERATED!') : L2('작전 성공', 'OPERATION COMPLETE'), text: (lib ? tx(fr.n) + ' ' + L2('해방도 100%', 'liberation 100%') + '\n' : tx(fr.n) + ' ' + L2('해방도 ', 'liberation ') + libPct(fr.id) + '%\n') + (log.length ? L2('보상: ', 'Rewards: ') + log.join(' · ') : (first ? '' : L2('재출격 보상 지급', 'Replay reward paid'))), bg: fr.bg, opts: [{ l: 'OK', pri: 1, f: function () { openFronts(); } }] }); });
    } else { talk([S('sera', '이번엔 밀렸어요. 정비하고 다시 가요. 전선은 기다려 줄 거예요.', 'We were pushed back this time. Refit and we go again. The front will wait for us.')], fr.bg, function () { openFronts(); }); }
  };

  // ---------------------------------------------------------------- the tab
  var css = function () { if (document.getElementById('frCss')) return; var s = document.createElement('style'); s.id = 'frCss';
    s.textContent = '#frWrap{padding:4px 2px 18px}#frWrap .frHd{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:2px 0 12px;padding:12px 14px;border-radius:12px;background:linear-gradient(90deg,rgba(120,20,30,.35),rgba(10,14,30,.6));border:1px solid rgba(255,120,110,.25)}' +
      '#frWrap .frHd details{display:inline-block;vertical-align:middle;margin-left:6px}#frWrap .frHd summary{cursor:pointer;list-style:none;color:#7df9ff;font-weight:800}#frWrap .frHd summary::-webkit-details-marker{display:none}#frWrap .frHd details[open]{display:block;margin:4px 0 0}#frWrap .frHd b{font:900 18px "Noto Sans KR",sans-serif;letter-spacing:.02em}#frWrap .frHd p{margin:2px 0 0;font-size:12.5px;opacity:.8;line-height:1.5}#frWrap .frHd .sp{flex:1;min-width:200px}' +
      '#frWrap .frGo{padding:12px 20px;border-radius:10px;border:1px solid #ffd166;background:linear-gradient(90deg,#b8860b,#7a4a14);color:#fff;font:900 15px "Noto Sans KR",sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 4px 18px rgba(255,180,60,.25)}#frWrap .frGo:hover{filter:brightness(1.15)}' +
      '#frWrap .frGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}' +
      '#frWrap .frC{position:relative;border-radius:12px;overflow:hidden;min-height:196px;background:#0a0e18 center/cover no-repeat;border:1px solid rgba(255,255,255,.12);display:flex;flex-direction:column;justify-content:flex-end}' +
      '#frWrap .frC::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,6,12,.15) 0%,rgba(4,6,12,.55) 45%,rgba(4,6,12,.94) 100%)}#frWrap .frC>*{position:relative}' +
      '#frWrap .frC.lock{filter:grayscale(.85) brightness(.6)}#frWrap .frC.lib{border-color:rgba(125,255,176,.6);box-shadow:0 0 0 1px rgba(125,255,176,.25) inset}' +
      '#frWrap .frIn{padding:10px 12px 12px}#frWrap .frPl{font-size:11.5px;opacity:.8;letter-spacing:.04em}#frWrap .frNm{font:900 17px "Noto Sans KR",sans-serif;margin:1px 0 6px;text-shadow:0 2px 8px #000}' +
      '#frWrap .frBar{height:7px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden;margin:4px 0 2px}#frWrap .frBar i{display:block;height:100%;background:linear-gradient(90deg,#ff5a5a,#ffd166,#7dffb0)}' +
      '#frWrap .frSt{display:flex;justify-content:space-between;font-size:11.5px;opacity:.9;margin-bottom:6px}#frWrap .frOps{display:flex;gap:5px;margin-bottom:8px}' +
      '#frWrap .frOp{flex:1;font-size:10.5px;line-height:1.25;padding:5px 5px;border-radius:6px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);min-height:30px}#frWrap .frOp.ok{background:rgba(125,255,176,.14);border-color:rgba(125,255,176,.4)}#frWrap .frOp.nx{border-color:#ffd166;background:rgba(255,209,102,.12)}' +
      '#frWrap .frB{width:100%;padding:9px 10px;border-radius:8px;border:1px solid rgba(255,209,102,.6);background:rgba(20,16,6,.85);color:#ffe2a0;font:800 13.5px "Noto Sans KR",sans-serif;cursor:pointer}#frWrap .frB:hover{background:rgba(60,44,10,.95)}#frWrap .frB.re{border-color:rgba(160,200,255,.4);color:#cfe0ff;background:rgba(10,16,30,.85)}' +
      '#frWrap .frLk{font-size:12px;opacity:.85;padding:8px 0 2px}@media(max-width:700px){#frWrap .frGrid{grid-template-columns:1fr 1fr}#frWrap .frC{min-height:170px}#frWrap .frNm{font-size:15px}#frWrap .frOp{font-size:9.5px}}';
    document.head.appendChild(s); };
  var renderFront = function (B) {
    css(); var cur = current(), cn = nextOp(cur), tot = 0, libN = 0; FR.forEach(function (fr) { var p = libPct(fr.id); tot += p; if (p >= 100) libN++; });
    var h = '<div id="frWrap"><div class="frHd"><div class="sp"><b>' + L2('행성 전선', 'Planet Fronts') + ' <small style="font-weight:700;opacity:.75">· ' + L2('해방 ', 'Liberated ') + libN + '/' + FR.length + '</small></b>' +
      '<details><summary>ⓘ</summary><p>' + L2('제타 침공의 혼란을 틈타 제국군이 행성들을 점령하고 있다. 연맹군과 함께 행성마다 작전 셋을 이겨 해방하라. 이야기가 열린 행성만 출격할 수 있다.', 'The Empire is seizing worlds in the chaos of the Zeta invasion. Fight beside the Federation: win three operations per planet to liberate it. Only planets reached in the story are open.') + '</p></details></div>' +
      '<button class="frGo" id="frQuick">⚡ ' + L2('빠른 출격', 'Quick sortie') + ' — ' + esc(tx(cur.n)) + (cn >= 0 ? ' · ' + esc(tx(cur.ops[cn].n)) : '') + '</button></div><div class="frGrid">';
    FR.forEach(function (fr) {
      var E = EPI(fr.id), op = open(fr), a = opsDone(fr.id), p = libPct(fr.id), nx = nextOp(fr), lib = p >= 100;
      h += '<div class="frC ' + (op ? '' : 'lock ') + (lib ? 'lib' : '') + '" style="background-image:url(bg/' + fr.img + '.jpg)"><div class="frIn">' +
        '<div class="frPl" style="color:' + fr.col + '">' + esc(E ? tx(E.planet) : '???') + '</div><div class="frNm">' + esc(tx(fr.n)) + '</div>';
      if (!op) { h += '<div class="frLk">🔒 ' + L2('은하 지도에서 이 장을 열면 전선이 열립니다', 'Opens when this chapter is reached on the Galaxy map') + '</div></div></div>'; return; }
      h += '<div class="frBar"><i style="width:' + p + '%"></i></div><div class="frSt"><span>' + (lib ? '✅ ' + L2('해방', 'Liberated') : p ? '⚔ ' + L2('교전 중', 'Contested') : '🚩 ' + L2('제국 점령', 'Imperial-held')) + '</span><span>' + p + '%</span></div><div class="frOps">';
      for (var i = 0; i < 3; i++) h += '<div class="frOp ' + (a[i] ? 'ok' : i === nx ? 'nx' : '') + '">' + (a[i] ? '✔ ' : (i + 1) + '. ') + esc(tx(fr.ops[i].n)) + '</div>';
      h += '</div>' + (nx >= 0 ? '<button class="frB" data-f="' + fr.id + '" data-o="' + nx + '">▶ ' + L2('작전 ', 'Op ') + (nx + 1) + ' ' + L2('출격', 'Deploy') + '</button>' : '<button class="frB re" data-f="' + fr.id + '" data-o="r">↻ ' + L2('재출격 (보상 적음)', 'Redeploy (smaller reward)') + '</button>') + '</div></div>';
    });
    h += '</div></div>'; B.innerHTML = h;
    var q = B.querySelector('#frQuick'); if (q) q.onclick = function () { var c = current(), n = nextOp(c); launch(c, n >= 0 ? n : Math.floor(Math.random() * 3)); };
    B.querySelectorAll('.frB').forEach(function (b) { b.onclick = function () { var fr = FR.find(function (x) { return x.id === b.dataset.f; }); if (!fr) return; launch(fr, b.dataset.o === 'r' ? Math.floor(Math.random() * 3) : +b.dataset.o); }; });
  };
  window.__frontRender = renderFront;

  // ---------------------------------------------------------------- 도전 던전 (Last Stand tower inside the expedition, one economy)
  var LSC = function () { var r = R(); if (!r) return { t: 1, best: 0 }; r.lsc = r.lsc || { t: 1, best: 0, runs: 0 }; return r.lsc; };
  var chalRw = function (t) { return { shards: 150 + t * 30, cred: 250 + t * 40, item: t % 5 === 0 ? Math.min(4, 1 + Math.floor(t / 10)) : 0 }; };
  var chalGo = function (t) {
    var ok = window.__lsChallenge && window.__lsChallenge(t, function (res) {
      var c = LSC(), f = F(), log = []; c.runs = (c.runs || 0) + 1; var won = !!(res && res.won);
      if (won) { try { f.giveRw(chalRw(t), log); } catch (e) { } c.best = Math.max(c.best || 0, t); if (t >= c.t) c.t = t + 1; }
      else { try { f.giveRw({ cred: 100 + t * 10 }, log); } catch (e) { } }
      save(); openChal();
      setTimeout(function () { var f2 = F(); if (f2 && f2.vnShow) f2.vnShow({ who: 'sera', bg: 'space', title: won ? L2('돌파 성공!', 'FLOOR CLEARED!') : L2('후퇴', 'RETREAT'), text: (won ? L2('도전 던전 ', 'Challenge floor ') + t + L2('층 돌파. 다음 층이 열렸어요.', ' cleared. The next floor is open.') : L2('이번 층은 버거웠어요. 정비하고 다시 가요.', 'This floor was too much. Refit and try again.')) + (log.length ? '\n' + L2('보상: ', 'Rewards: ') + log.join(' · ') : ''), opts: [{ l: 'OK', pri: 1, f: function () { openChal(); } }] }); }, 300);
    });
    if (!ok) { try { toast(L2('지금은 출격할 수 없습니다', 'Cannot deploy right now')); } catch (e) { } }
  };
  var renderChal = function (B) {
    css(); var c = LSC(), t = c.t, rw = chalRw(t), floors = '';
    for (var i = Math.max(1, t - 2); i <= t + 4; i++) { var st = i < t ? 'ok' : i === t ? 'nx' : ''; floors += '<div class="frOp ' + st + '" style="text-align:center;min-width:64px">' + (i < t ? '✔ ' : i % 5 === 0 ? '👑 ' : '') + i + L2('층', 'F') + (i % 5 === 0 ? '<br><small>' + L2('수문장', 'Warden') + '</small>' : '') + '</div>'; }
    B.innerHTML = '<div id="frWrap"><div class="frHd" style="background:linear-gradient(90deg,rgba(60,20,90,.45),rgba(10,14,30,.6));border-color:rgba(197,140,255,.3)"><div class="sp"><b>' + L2('도전 던전', 'Challenge Dungeon') + ' <small style="font-weight:700;opacity:.75">· ' + L2('최고 ', 'Best ') + (c.best || 0) + L2('층', 'F') + '</small></b>' +
      '<details><summary>ⓘ</summary><p>' + L2('끝없이 몰려오는 제타 군체 속에서 층을 하나씩 돌파하는 생존 전투(라스트 스탠드 방식). 5층마다 수문장이 기다린다. 보상은 은하 원정 재화로 바로 들어온다.', 'Fight floor by floor through endless Zeta swarms (Last Stand survival). Every 5th floor a warden waits. Rewards go straight into your expedition funds.') + '</p></details></div>' +
      '<button class="frGo" id="chGo" style="border-color:#c58cff;background:linear-gradient(90deg,#6a2fb0,#3a1a6a)">⚔ ' + t + L2('층 도전', 'F — Challenge') + '</button></div>' +
      '<div class="frC" style="min-height:220px;background-image:url(bg/gate.jpg)"><div class="frIn"><div class="frPl" style="color:#c58cff">' + L2('다음 층', 'Next floor') + '</div><div class="frNm">' + t + L2('층', 'F') + (t % 5 === 0 ? ' · ' + L2('수문장 격파', 'Defeat the warden') : ' · ' + L2('끝까지 살아남아라', 'Survive to the end')) + '</div>' +
      '<div class="frOps" style="overflow-x:auto">' + floors + '</div><div class="frSt"><span>' + L2('돌파 보상', 'Clear reward') + ': ◆ ' + rw.shards + ' · ● ' + rw.cred + (rw.item ? ' · ' + L2('장비', 'gear') + ' ×' + (rw.item >= 3 ? 2 : 1) : '') + '</span><span>' + L2('누적 도전 ', 'Runs ') + (c.runs || 0) + '</span></div>' +
      '<button class="frB" id="chGo2">▶ ' + L2('출격', 'Deploy') + '</button></div></div></div>';
    B.querySelector('#chGo').onclick = B.querySelector('#chGo2').onclick = function () { chalGo(LSC().t); };
  };
  window.__chalRender = renderChal;
  var openChal = function () { try { var m = document.getElementById('menu'); if (m) m.classList.add('hidden'); (window.openRpg || RX().openRpg)(); var f = F(); if (f && f.tab) f.tab('chal'); } catch (e) { } };
  var openFronts = function () { try { var m = document.getElementById('menu'); if (m) m.classList.add('hidden'); (window.openRpg || RX().openRpg)(); var f = F(); if (f && f.tab) f.tab('front'); } catch (e) { window.__frontErr = 'open ' + String(e).slice(0, 160); } };
  window.__openFronts = openFronts;
  // privacy policy link in Settings (Google Play listing requirement: reachable from inside the app)
  var privRow = function () { var p = document.querySelector('#settings .panel'); if (!p || document.getElementById('mPriv')) return; var r = document.createElement('div'); r.className = 'setrow';
    var bs = 'padding:6px 12px;border-radius:8px;border:1px solid rgba(160,200,255,.35);color:#cfe0ff;text-decoration:none;font-weight:700;font-size:13px;white-space:nowrap';
    /* v5.13: 유료 상품 이용 안내·환불 정책·판매자 정보(전자상거래법)도 같은 줄에서 연다 (설정은 한 화면 규칙이라 줄을 늘리지 않음) */
    r.innerHTML = '<span>' + L2('개인정보 · 유료 상품 · 환불', 'Privacy · paid items · refunds') + '</span><span style="display:flex;gap:6px"><a id="mPriv" class="sm" href="/game/ascend-privacy" target="_blank" rel="noopener" style="' + bs + '">' + L2('개인정보', 'Privacy') + '</a><a id="mTerms" class="sm" href="/game/ascend/terms.html" target="_blank" rel="noopener" style="' + bs + '">' + L2('이용 안내 · 환불', 'Paid items · refunds') + '</a></span>'; p.appendChild(r); };
  // waiting screens: long chapter synopses are folded to two lines; tap to read the rest (user: show explanations only when wanted)
  var fold = function () { if (!document.getElementById('foldCss')) { var s = document.createElement('style'); s.id = 'foldCss'; s.textContent = '#rpgBody .chc-sy{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer;position:relative}#rpgBody .chc-sy.open{-webkit-line-clamp:unset;display:block}#rpgBody .chc-sy:not(.open)::after{content:" ⓘ";color:#7df9ff;font-weight:800}'; document.head.appendChild(s); }
    document.querySelectorAll('#rpgBody .chc-sy').forEach(function (el) { if (el.__fd) return; el.__fd = 1; el.onclick = function () { el.classList.toggle('open'); }; }); };
  setInterval(function () { try { hook(); privRow(); fold(); } catch (e) { } }, 400);
})();
