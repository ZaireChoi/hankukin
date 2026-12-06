/* ASCEND v5.39 - mech profile text (independent file, no wrapping of game functions)
   The hangar shows each frame's name and a one-word type only. This adds a short story/role text
   for every frame in MECHS plus a strengths/weakness line computed from its stats, shown under the
   "Frame:" heading of the hangar, and a hover title on each frame card.
   Off switch: window.__mechloreOff = 1. Swallowed errors: window.__mechloreErr. */
(function () {
  'use strict';
  var ERR = window.__mechloreErr = window.__mechloreErr || [];
  var note = function (tag, e) { try { if (ERR.length < 30) ERR.push(tag + ': ' + String(e && e.stack || e).slice(0, 220)); } catch (_) {} };
  var EN = function () { try { return typeof LANG !== 'undefined' && LANG !== 'ko'; } catch (e) { return false; } };
  var L = function (ko, en) { return EN() ? en : ko; };

  // [ko, en]
  var D = {
    saber0: ['연맹 훈련소가 신참 파일럿에게 내주는 연습기. 장갑은 얇지만 반응이 정직해서, 무기를 다루는 기본기를 몸에 익히기 좋다.',
      'The Federation academy trainer issued to new pilots. Thin armor, but honest handling makes it ideal for learning the basics.'],
    mech3: ['세이버 계열의 실전형. 한 번 대파된 기체를 다시 짜 맞춰 「불사조」라는 별명이 붙었다. 근접과 사격 어느 쪽도 빠지지 않는다.',
      'The combat model of the Saber line, rebuilt after being wrecked once, hence "Phoenix". Equally at home in melee and gunfights.'],
    mech4: ['다리 추진기를 키운 돌격 정찰기. 적 진형 옆구리를 파고들어 흔든 뒤 빠지는 치고 빠지기에 맞춰져 있다.',
      'An assault scout with enlarged leg thrusters, tuned for hit-and-run strikes on the enemy flank.'],
    m_ranger: ['긴 포신 레일 라이플과 정밀 조준기를 단 저격기. 장갑을 깎아 무게를 줄였으니 거리를 지키는 것이 생존법이다.',
      'A sniper frame with a long rail rifle and precision optics. Armor was shaved for weight, so keeping distance is how it survives.'],
    m_artillery: ['등에 곡사포 두 문을 진 포격기. 느리지만 언덕 너머의 적 진지를 통째로 지운다. 아군 뒤에서 좌표를 받을 때 가장 강하다.',
      'Twin howitzers on its back. Slow, but it erases positions beyond the ridge. Strongest when firing on coordinates from the line.'],
    m_guardian: ['연맹 거점 방어용으로 설계된 방벽 기체. 두꺼운 어깨 장갑과 대형 방패로 동료가 숨을 공간을 만든다.',
      'A bulwark built to hold Federation outposts. Heavy shoulder plating and a tower shield give allies a place to hide.'],
    m_titan: ['행성 공성용 초중량 프레임. 한 걸음마다 땅이 울릴 만큼 무겁고, 웬만한 포격은 장갑 표면에서 튕겨 낸다.',
      'A super-heavy siege frame. The ground shakes under every step, and most shells glance off its plating.'],
    m_sky: ['날개형 추진기로 낮게 떠서 미끄러지듯 움직이는 비행형. 지형을 무시하고 전장 반대편까지 단숨에 건너간다.',
      'An aerial frame that skims low on wing thrusters, ignoring terrain to cross the whole field in one burst.'],
    m_striker: ['붉은 도장의 근접 특화기. 출력 대부분을 다리와 칼날에 몰아, 거리를 좁히는 순간 승부를 끝낸다.',
      'A crimson melee specialist. Most of its output feeds legs and blade; the fight ends the moment it closes in.'],
    m_wizard: ['떠다니는 원격 포대(비트)를 조종하는 실험기. 파일럿과 링크의 정신 동조가 깊을수록 비트가 날카롭게 움직인다.',
      'An experimental frame that controls floating remote turrets (bits). The deeper the pilot-LINK sync, the sharper they move.'],
    m_phantom: ['빛을 굴절시키는 장갑으로 레이더와 눈을 속이는 은신기. 존재 자체가 기밀이라 정식 기록에는 이름이 없다.',
      'A stealth frame whose light-bending skin fools radar and eyes alike. Officially it does not exist.'],
    m_origin: ['알파 유적에서 발굴된 원형기. 모든 세이버 계열의 뿌리이며, 아직 해석되지 않은 회로가 장갑 안에서 희미하게 빛난다.',
      'A prototype unearthed from an Alpha ruin, the root of every Saber. Undeciphered circuits still glow faintly under its plates.'],
    m_samurai: ['한 자루 칼에 모든 것을 건 근접기. 쓸데없는 장비를 덜어 내고 발도 한 번의 속도와 무게에 집중했다.',
      'A melee frame that stakes everything on one blade, stripped of extras to put speed and weight into a single draw.'],
    mech_leg: ['여섯 장의 광익을 펼치는 전설기. 링크의 힘을 날개로 증폭해, 한 기체로 전선 하나를 뒤집는다고 전해진다.',
      'A legendary frame with six wings of light that amplify its LINK, said to turn an entire front by itself.'],
    god: ['창조주 알파가 남긴 신기. 링크 세 명이 동시에 탑승해야 깨어나며, 황금빛 장갑은 별빛을 받아 스스로 회복한다.',
      'A divine frame left by the creator Alpha. It wakes only with three LINKs aboard; its golden plating mends in starlight.'],
    god_red: ['엘 샤다이의 진홍 사양. 공격 회로가 열려 있어, 피격을 받을수록 출력이 붉게 달아오른다.',
      'The crimson variant of El Shaddai. Its attack circuits run open; the more it is hit, the hotter its output glows.'],
    god_black: ['엘 샤다이의 흑요 사양. 오메가와 싸우기 위해 빛을 삼키는 장갑을 입혔다. 밤 전장에서 거의 보이지 않는다.',
      'The obsidian variant of El Shaddai, clad in light-eating armor to fight Omega. Nearly invisible on night fields.'],
    god_white: ['관리자 전용 백색 엘 샤다이. 시험과 점검을 위해 만들어진 사양이며 일반 전장에는 나타나지 않는다.',
      'The white admin-only El Shaddai, built for testing and inspection. It never appears on ordinary fields.'],
    fed_leg_astra: ['연맹 수도 궤도를 지키는 수호기. 넓게 펼쳐지는 방어막으로 함대 하나를 통째로 감쌀 수 있다.',
      'Guardian of the Federation capital orbit. Its wide barrier can wrap an entire fleet.'],
    fed_hero_longshot: ['연맹 저격대의 주력기. 초장거리 탄은 발사 소리가 들리기 전에 목표에 닿는다.',
      'Mainstay of the Federation sniper corps. Its rounds land before the shot is heard.'],
    fed_hero_bastion: ['요새를 걷게 만든다는 발상으로 만든 방어기. 멈춰 서면 다리를 땅에 박고 포탑처럼 버틴다.',
      'Built on the idea of a walking fortress. When it stops, it anchors its legs and holds like a turret.'],
    fed_hero_atlas: ['전선 정비와 보급을 맡는 지원기. 수리 드론을 띄워 동료의 장갑을 전투 중에 메운다.',
      'A field support frame that launches repair drones to patch allied armor mid-battle.'],
    fed_hero_mortar: ['박격포 다발을 실은 연맹 공격기. 엄폐물 뒤에 숨은 적을 위에서 두드려 끌어낸다.',
      'A Federation striker loaded with mortar racks that pound enemies out from behind cover.'],
    fed_leg_orion: ['연맹 선봉 부대의 깃발 기체. 돌파구를 여는 첫 번째 돌격이 이 기체의 몫이다.',
      'Flagship of the Federation vanguard. The first charge that opens a breach is always its job.'],
    fed_leg_tempest: ['전자전 지휘기. 적 통신을 끊고 아군의 조준 정보를 하나로 묶어 전장을 연결한다.',
      'An electronic-warfare command frame that cuts enemy comms and links allied targeting into one net.'],
    fed_myth_libertas: ['연맹이 남은 기술을 모두 쏟아 만든 신화급 기체. 자유를 뜻하는 이름처럼 어느 역할에도 묶이지 않는다.',
      'The Federation\'s mythic frame, built with everything it had left. True to its name, it is bound to no single role.'],
    emp_leg_aurelian: ['제국 근위대장의 전설기. 황금 장식 아래에 공격과 방어를 고르게 갖춘 정통파 설계가 숨어 있다.',
      'Legendary frame of the Imperial guard captain. Under the gold trim lies a classic, balanced design.'],
    emp_myth_sol: ['제국 황제의 이름으로만 출격하는 신화급 기체. 태양 문장이 새겨진 장갑은 제국의 권위 그 자체다.',
      'A mythic frame that sorties only in the Emperor\'s name. Its sun-crested armor is the Empire\'s authority itself.'],
    emp_hero_lancer: ['긴 창으로 돌격하는 제국 기동기. 붉게 물든 창끝은 수많은 연맹 방어선을 꿰뚫은 흔적이다.',
      'An Imperial lancer that charges with a long spear, its red tip marked by many broken Federation lines.'],
    emp_mp_assault: ['제국 공장에서 대량으로 찍어 내는 돌격 양산기. 혼자서는 평범하지만 무리 지어 밀려오면 막기 어렵다.',
      'The Empire\'s mass-produced assault frame. Ordinary alone, hard to stop when it comes in waves.'],
    emp_mp_heavy: ['양산형 중장기. 두꺼운 장갑으로 전열 맨 앞에 서서 뒤의 돌격기를 지킨다.',
      'A mass-produced heavy frame that stands at the front line to shield the assault units behind it.'],
    emp_mp_artillery: ['양산형 포격기. 정밀함보다 양으로 승부해, 넓은 지역을 한꺼번에 불바다로 만든다.',
      'A mass-produced artillery frame that trades precision for volume, blanketing wide areas in fire.'],
    emp_hero_archer: ['제국의 원거리 사냥꾼. 휘어지며 날아가는 광자 화살로 엄폐물 너머의 적을 노린다.',
      'The Empire\'s ranged hunter, loosing curving photon arrows at targets behind cover.'],
    emp_hero_inquisitor: ['제국 내부 반역자를 처단하던 심문관 기체. 무기 구성에 빈틈이 없어 어떤 상대와도 맞설 수 있다.',
      'Once used to hunt traitors within the Empire. Its loadout has no gaps, so it can face any foe.'],
    emp_hero_herald: ['제국군의 전령이자 지휘 보조기. 깃발 장치가 주변 아군의 반응 속도를 끌어올린다.',
      'Herald and command aide of the Imperial army. Its banner unit speeds up nearby allies.'],
    emp_leg_valerian: ['귀족 가문의 전설 기동기. 우아한 곡선의 추진기로 전장을 춤추듯 가로지른다.',
      'A noble house\'s legendary mobile frame that crosses the field on elegant curved thrusters.'],
    emp_leg_gravis: ['중력 장치를 품은 제국 방어기. 주위 공간을 무겁게 짓눌러 적의 탄과 발을 함께 늦춘다.',
      'An Imperial guardian with a gravity core that weighs down space itself, slowing enemy shots and steps.'],
    alp_leg_aeon: ['알파가 남긴 빛 고리 방주형 기체. 오래 잠들어 있던 회로가 링크의 목소리에 반응해 깨어났다.',
      'An ark-class frame of Alpha light rings. Its long-dormant circuits woke to a LINK\'s voice.'],
    alp_hero_prism: ['빛을 쪼개 방벽으로 바꾸는 알파 방어기. 무지개빛 막이 적의 광선을 여러 갈래로 흩어 버린다.',
      'An Alpha guardian that splits light into walls. Its prism screen scatters enemy beams.'],
    alp_hero_seeker: ['에테르 흐름을 타고 나는 알파 정찰기. 아무도 가 보지 못한 별의 길을 먼저 찾아낸다.',
      'An Alpha scout riding aether currents, the first to find paths to unexplored stars.'],
    alp_hero_oracle: ['미래 궤적을 계산해 아군에게 알려 주는 알파 지원기. 적의 공격이 오기 전에 피할 곳을 비춘다.',
      'An Alpha support frame that computes future trajectories and lights safe ground before attacks land.'],
    alp_hero_glyph: ['알파 문자가 새겨진 경계기. 새겨진 문자 하나하나가 작은 방어 결계를 이룬다.',
      'A sentry etched with Alpha glyphs; each glyph forms a small protective ward.'],
    alp_leg_solaris: ['태양 에너지를 모아 쏘는 알파 공격기. 정오의 전장에서 가장 강한 빛을 낸다.',
      'An Alpha striker that gathers solar energy and fires it; brightest on a noon battlefield.'],
    alp_myth_genesis: ['알파가 세상을 다시 짓기 위해 준비한 마지막 방주. 그 방패가 지키는 것은 기체가 아니라 다음 세대다.',
      'Alpha\'s final ark, meant to rebuild the world. What its shield protects is not the frame but the next generation.'],
    omg_leg_nocturne: ['오메가의 처형 명령을 집행하는 기체. 밤처럼 소리 없이 다가와 판결을 내린다.',
      'The frame that carries out Omega\'s execution orders, arriving silent as night to deliver the verdict.'],
    omg_hero_venom: ['독성 탄을 쓰는 오메가 추적기. 한 번 표적을 물면 장갑이 녹을 때까지 놓지 않는다.',
      'An Omega stalker firing toxic rounds. Once it bites, it does not let go until the armor melts.'],
    omg_hero_wraith: ['그림자처럼 따라붙는 오메가 사냥기. 링크 신호를 쫓아 파일럿을 먼저 노린다.',
      'An Omega hunter that clings like a shadow, tracking LINK signals to strike the pilot first.'],
    omg_hero_crusher: ['제타 갑각을 덧댄 오메가 방어기. 돌덩이 같은 팔로 방어선을 그대로 밀어 부순다.',
      'An Omega guardian plated with Zeta carapace, crushing defenses with boulder-like arms.'],
    omg_hero_hive: ['제타 무리를 싣고 다니는 오메가 운반기. 전장에 내려앉는 순간 둥지가 하나 생긴다.',
      'An Omega carrier that hauls Zeta swarms; the moment it lands, a new nest is born.'],
    omg_leg_warlord: ['심연의 전쟁 군주. 오메가 군단의 선두에서 정화 계획을 먼저 지우려는 전쟁을 이끈다.',
      'Warlord of the abyss, leading Omega\'s legions in the war to erase Alpha\'s purification plan first.'],
    omg_myth_eclipse: ['모든 빛을 가리는 오메가의 신화급 기체. 알파의 신기에 맞서기 위해 만들어진 거울 같은 존재다.',
      'Omega\'s mythic frame that eclipses all light, built as a dark mirror to Alpha\'s divine frames.']
  };
  // Fallback by faction/type when a new frame is added without text.
  var FB = {
    fed: ['연맹 소속 기체. 인류 연합의 표준 규격으로 만들어져 정비와 보급이 쉽다.', 'A Federation frame built to the human alliance standard, easy to repair and resupply.'],
    emp: ['제국 소속 기체. 제국 공방의 강한 장갑과 화려한 문장이 특징이다.', 'An Imperial frame with heavy forge armor and ornate crests.'],
    alp: ['알파 유적에서 깨어난 기체. 빛으로 움직이는 회로가 장갑 안에 흐른다.', 'A frame awakened from Alpha ruins, with light-driven circuits under its plates.'],
    omg: ['오메가 군단의 기체. 제타 갑각과 검은 장갑을 섞어 만들었다.', 'An Omega legion frame mixing Zeta carapace and black armor.'],
    '': ['전장에서 검증된 기동전사.', 'A battle-proven mech frame.']
  };
  var STAT = [['hp', '내구', 'Armor'], ['dmg', '화력', 'Power'], ['spd', '속도', 'Speed'], ['cd', '재사용', 'Cooldown']];

  function textFor(k) {
    var M = window.__MECHS || {}, C = M[k];
    var d = D[k] || FB[(C && C.fac) || ''] || FB[''];
    return L(d[0], d[1]);
  }
  // strengths / weaknesses relative to same-rarity baseline (rh/rd computed by the game), cd lower is better
  function statLine(k) {
    var C = (window.__MECHS || {})[k]; if (!C) return '';
    var v = { hp: C.rh != null ? C.rh : C.hp, dmg: C.rd != null ? C.rd : C.dmg, spd: C.spd, cd: C.cd };
    var good = [], bad = [];
    STAT.forEach(function (s) {
      var x = v[s[0]]; if (typeof x !== 'number') return;
      var g = s[0] === 'cd' ? 1 / x : x;
      if (g >= 1.06) good.push(L(s[1], s[2])); else if (g <= 0.94) bad.push(L(s[1], s[2]));
    });
    var out = [];
    if (good.length) out.push('<b style="color:#9ff6ff">' + L('강점', 'Strong') + '</b> ' + good.join(' · '));
    if (bad.length) out.push('<b style="color:#ff9a8a">' + L('약점', 'Weak') + '</b> ' + bad.join(' · '));
    if (!out.length) out.push('<b style="color:#c8d3ea">' + L('균형', 'Even') + '</b> ' + L('모든 능력이 고르다', 'no clear weak point'));
    return out.join('<span style="opacity:.5">  /  </span>');
  }
  function keyFromName(name) {
    var M = window.__MECHS || {}; name = String(name || '').trim();
    for (var k in M) { var n = M[k].n || {}; for (var lg in n) if (String(n[lg]).trim() === name) return k; }
    return null;
  }

  var busy = false;
  function apply() {
    busy = false;
    if (window.__mechloreOff) { var old = document.getElementById('mlDesc'); if (old) old.remove(); return; }
    try {
      var mc = document.getElementById('hgMechs'); if (!mc) return;
      var h3 = mc.previousElementSibling; if (!h3 || h3.tagName !== 'H3') return;
      var sp = h3.querySelector('span'); var k = keyFromName(sp ? sp.textContent : '');
      if (!k) { var sel = mc.querySelector('.cd.sel b'); k = keyFromName(sel && sel.textContent); }
      if (!k) return;
      var box = document.getElementById('mlDesc');
      if (!box || box.previousElementSibling !== h3) {
        if (box) box.remove();
        box = document.createElement('div'); box.id = 'mlDesc';
        box.style.cssText = 'margin:-2px 0 8px;padding:7px 10px;border-left:3px solid #6fb7ff;background:rgba(8,14,30,.72);border-radius:0 8px 8px 0;font-size:12.5px;line-height:1.5;color:#dbe6ff';
        h3.after(box);
      }
      if (box.dataset.k !== k || box.dataset.lg !== String(EN())) {
        box.dataset.k = k; box.dataset.lg = String(EN());
        box.innerHTML = '<div>' + textFor(k) + '</div><div style="margin-top:3px;font-size:11.5px">' + statLine(k) + '</div>';
      }
      // hover title on each frame card
      var cards = mc.querySelectorAll('.cd');
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i]; if (c.title) continue;
        var b = c.querySelector('b'); var kk = keyFromName(b && b.textContent); if (kk) c.title = textFor(kk);
      }
    } catch (e) { note('apply', e); }
  }
  /* v5.39: 지금 쓰는 격납고(#garage)의 '제원' 칸에도 넣는다(빈 공간이 많았음, 사진 확인) */
  function garageKey(G) {
    var els = G.querySelectorAll('b,h1,h2,h3,div,span');
    for (var i = 0; i < els.length; i++) { var e = els[i]; if (e.children.length || !e.offsetParent) continue; var t = (e.textContent || '').trim(); if (t.length < 2 || t.length > 40) continue; var k = keyFromName(t); if (k) return k; }
    try { return window.__rpgF.R().mech; } catch (e) { return null; }
  }
  function applyGarage() {
    try {
      var G = document.getElementById('garage'); if (!G) return;
      var spec = G.querySelector('.pn.tabp[data-t="spec"]'); var old = document.getElementById('mlDesc2');
      if (window.__mechloreOff) { if (old) old.remove(); return; }
      if (!spec || !spec.offsetParent) return;
      var k = garageKey(G); if (!k || (!D[k] && !(window.__MECHS || {})[k])) return;
      if (!old || old.parentNode !== spec) { if (old) old.remove(); old = document.createElement('div'); old.id = 'mlDesc2'; old.style.cssText = 'margin:10px 0 6px;padding:8px 10px;border-left:3px solid #6fb7ff;background:rgba(8,14,30,.6);border-radius:0 8px 8px 0;font-size:12.5px;line-height:1.55;color:#dbe6ff'; var first = spec.firstElementChild; if (first) first.after(old); else spec.prepend(old); }
      if (old.dataset.k !== k || old.dataset.lg !== String(EN())) { old.dataset.k = k; old.dataset.lg = String(EN()); old.innerHTML = '<div>' + textFor(k) + '</div><div style="margin-top:4px;font-size:11.5px">' + statLine(k) + '</div>'; }
    } catch (e) { note('garage', e); }
  }
  function kick() { if (busy) return; busy = true; requestAnimationFrame(function () { apply(); applyGarage(); }); }
  try {
    new MutationObserver(function () { if (document.getElementById('hgMechs') || document.getElementById('garage')) kick(); })
      .observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) { note('mo', e); }
  window.__mechlore = { D: D, text: textFor, stat: statLine, apply: apply, applyGarage: applyGarage };
})();
