/* ASCEND v5.36/v5.37 - lore layer (independent file, no wrapping of game functions)
   1) Boss entrance card: whenever a unit with u.boss appears, a name band slides in with the boss's line
      (Zeta bosses speak through an intercepted hive signal), a synthesized WebAudio sting plays,
      and Sera answers on the radio 2.4 s later with a tactical hint.
   2) Planet intro: the chapter panel (#epiP) on the story map gets a short description of the world.
   3) v5.37: chapter-end summary card (recap, your choices, LINK bonds, memory fragments, next chapter).
   Off switch: window.__loreOff = 1. Swallowed errors: window.__loreErr. Tunables: window.__loreTune. */
(function () {
  'use strict';
  var ERR = window.__loreErr = window.__loreErr || [];
  var note = function (tag, e) { try { if (ERR.length < 30) ERR.push(tag + ': ' + String(e && e.stack || e).slice(0, 220)); } catch (_) {} };
  var EN = function () { try { return typeof LANG !== 'undefined' && LANG !== 'ko'; } catch (e) { return false; } };
  var L = function (ko, en) { return EN() ? en : ko; };
  var pname = function () { try { return (window.__ascend && window.__ascend.P && window.__ascend.P().name) || (typeof P !== 'undefined' && P.name) || L('파일럿', 'Pilot'); } catch (e) { return L('파일럿', 'Pilot'); } };
  var fmt = function (s) { return String(s).split('{name}').join(pname()); };
  var T = window.__loreTune = window.__loreTune || { show: 4.6, reply: 2.4 };

  // ------------------------------------------------------------------ boss script
  // sig: true = intercepted Zeta hive signal (they do not speak), false = spoken line
  var BOSS = {
    ztank: { img: 'zbehemoth', sig: true,
      t: ['격납고를 부수는 갑각', 'Hangar-breaker carapace'],
      l: ['…쇠 껍질. 안에 따뜻한 것. 부숴라.', '…Iron shell. Something warm inside. Break it.'],
      s: ['중장갑 개체입니다. 정면 갑각은 단단합니다. 다리 관절과 등 쪽을 노리십시오.', 'Heavy carapace. The front plates are thick. Aim for the leg joints and its back.'] },
    zqueen: { img: 'zbehemoth', sig: true,
      t: ['제타 하이브의 여왕', 'Queen of the Zeta hive'],
      l: ['아이들아, 먹어라. 이 별은 오늘부터 우리 둥지다.', 'Feed, my children. From today this world is our nest.'],
      s: ['주변 제타 신호가 전부 저 개체로 모입니다. 여왕이 쓰러지면 무리는 흩어집니다.', 'Every Zeta signal here routes through her. Bring the queen down and the swarm breaks.'] },
    zguard: { img: 'zbehemoth', sig: true,
      t: ['하늘의 산성 포격수', 'Acid gunner of the sky'],
      l: ['위에서 본다. 위에서 녹인다. 아래는 모두 먹이.', 'We watch from above. We melt from above. All below is food.'],
      s: ['공중에서 지상만 노립니다. 멈춰 서지 말고, 움직이며 위로 쏘십시오.', 'It only strikes the ground from the air. Keep moving and fire upward.'] },
    ztitan: { img: 'zbehemoth', sig: true,
      t: ['걸어 다니는 요새', 'The walking fortress'],
      l: ['벽은 무너진다. 모든 벽은. 너희의 벽도.', 'Walls fall. All walls. Yours too.'],
      s: ['포격 간격이 일정합니다. 포탄이 떨어진 직후, 그 자리로 파고드십시오.', 'Its shelling keeps a steady rhythm. Right after a volley lands, dive in.'] },
    omegaw: { img: 'omega', sig: false,
      t: ['오메가 지배권의 거인 전사', 'Giant warrior of the Omega Dominion'],
      l: ['작은 쇳덩이여. 제타는 우리의 칼이다. 알파가 남긴 별을 모두 베어 낸 뒤에야 우리는 살아남는다.', 'Little iron thing. The Zeta are our blade. Only when every star Alpha left behind is cut down will we survive.'],
      s: ['…{name}, 확인했습니다. 제타에게 명령을 내리는 쪽은 오메가입니다. 저 거인부터 멈추십시오.', '…{name}, confirmed. The ones commanding the Zeta are Omega. Stop that giant first.'] },
    arkos: { img: 'omega', sig: false,
      t: ['버려질 날을 알고 태어난 왕', 'The king born knowing he would be discarded'],
      l: ['창조주는 우리를 지우려 했다. 그래서 먼저 지운다. 너희의 별도, 그들의 정원도.', 'Our makers meant to erase us. So we erase first. Your world, and their garden.'],
      s: ['{name}, 마지막 싸움입니다. 저는 끝까지 이 기체에 남겠습니다.', '{name}, this is the last fight. I will stay in this frame until the end.'] }
  };
  var GENERIC = { img: null, sig: false,
    t: ['강력한 적 개체 접근', 'Powerful hostile approaching'],
    l: null,
    s: ['큰 반응입니다. 정면에서 버티지 말고, 측면을 돌며 기술을 아껴 두십시오.', 'Big signature. Do not trade blows head-on. Circle its flank and save your skills.'] };

  var clsOf = function (u) { return u && (u.cls || u.c || u.k || u.type) || ''; };
  var nameOf = function (u, k) {
    try { if (u.slot && u.slot.name) return String(u.slot.name); } catch (e) {}
    try { if (typeof CL !== 'undefined' && CL[k] && CL[k].n) return EN() ? CL[k].n.en : CL[k].n.ko; } catch (e) {}
    return L('보스', 'Boss');
  };

  // ------------------------------------------------------------------ sound (WebAudio, no files)
  var sting = function () {
    try {
      if (typeof P !== 'undefined' && P && P.sfx === false) return;
      var c = (typeof SFX !== 'undefined' && SFX.ctx) || null;
      if (!c) return;
      if (c.state === 'suspended') c.resume();
      var t0 = c.currentTime + 0.02, out = c.createGain();
      out.gain.value = 0.55; out.connect(c.destination);
      // low drone that sinks
      var o = c.createOscillator(), o2 = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
      o.type = 'sawtooth'; o2.type = 'sawtooth';
      o.frequency.setValueAtTime(62, t0); o.frequency.exponentialRampToValueAtTime(38, t0 + 1.8);
      o2.frequency.setValueAtTime(62 * 1.007, t0); o2.frequency.exponentialRampToValueAtTime(38 * 1.5, t0 + 1.8);
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t0); lp.frequency.exponentialRampToValueAtTime(140, t0 + 1.8);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.0);
      o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(out);
      o.start(t0); o2.start(t0); o.stop(t0 + 2.05); o2.stop(t0 + 2.05);
      // metallic hit
      var len = Math.floor(c.sampleRate * 0.5), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      var n = c.createBufferSource(), bp = c.createBiquadFilter(), g2 = c.createGain();
      n.buffer = b; bp.type = 'bandpass'; bp.frequency.value = 2300; bp.Q.value = 6;
      g2.gain.value = 0.5; n.connect(bp); bp.connect(g2); g2.connect(out); n.start(t0);
      // two warning pings
      [0.25, 0.62].forEach(function (dt, j) {
        var p = c.createOscillator(), pg = c.createGain();
        p.type = 'square'; p.frequency.setValueAtTime(j ? 740 : 988, t0 + dt);
        pg.gain.setValueAtTime(0.0001, t0 + dt); pg.gain.exponentialRampToValueAtTime(0.045, t0 + dt + 0.02); pg.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.28);
        p.connect(pg); pg.connect(out); p.start(t0 + dt); p.stop(t0 + dt + 0.3);
      });
    } catch (e) { note('sting', e); }
  };

  // ------------------------------------------------------------------ the card
  var css = function () {
    if (document.getElementById('loreCss')) return;
    var s = document.createElement('style'); s.id = 'loreCss';
    s.textContent =
      '#loreBoss{position:fixed;left:0;top:24%;z-index:57;pointer-events:none;display:flex;align-items:center;gap:12px;' +
      'max-width:min(600px,62vw);padding:10px 22px 10px 14px;background:linear-gradient(90deg,rgba(28,4,8,.92),rgba(28,4,8,.78) 70%,rgba(28,4,8,0));' +
      'border-top:2px solid #ff5a5a;border-bottom:1px solid rgba(255,90,90,.45);transform:translateX(-105%);opacity:0;transition:transform .38s cubic-bezier(.2,.9,.3,1),opacity .38s}' +
      '#loreBoss.on{transform:translateX(0);opacity:1}' +
      '#loreBoss img{width:clamp(54px,13vh,92px);height:clamp(54px,13vh,92px);object-fit:cover;object-position:top;border-radius:8px;border:1px solid rgba(255,120,120,.6);background:#12060a;flex:none}' +
      '#loreBoss .lbT{font:700 clamp(10px,2.4vh,13px)/1.2 "Noto Sans KR",sans-serif;color:#ff9b9b;letter-spacing:2px}' +
      '#loreBoss .lbN{font:900 clamp(18px,5.2vh,30px)/1.15 "Noto Sans KR",sans-serif;color:#fff;text-shadow:0 0 12px rgba(255,60,60,.7);margin:2px 0 4px}' +
      '#loreBoss .lbL{font:500 clamp(11px,2.9vh,15px)/1.4 "Noto Sans KR",sans-serif;color:#ffe3e3}' +
      '#loreBoss .lbL i{font-style:normal;color:#ff7a7a;font-size:.82em;margin-right:6px;letter-spacing:1px}' +
      '.loreP{margin:2px 0 8px;font-size:12.5px;line-height:1.45;color:#cfe3ff;opacity:.92;border-left:3px solid var(--acc,#5ad1ff);padding-left:8px}' +
      '.loreP.loreC{margin:10px 18px 10px 0;box-sizing:border-box;max-width:calc(100% - 18px);word-break:keep-all;font-size:12px;line-height:1.5;color:#bcd6f5;opacity:.92;border-left-width:2px;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:7}' +
      '.loreP.loreC b{display:block;font-size:10px;letter-spacing:2px;color:var(--acc,#5ad1ff);margin-bottom:3px}' +
      '.loreP.loreC.short{-webkit-line-clamp:3;margin:6px 0}';
    document.head.appendChild(s);
  };
  var card = null, hideT = 0, lastShow = -99;
  var show = function (u) {
    var k = clsOf(u), B = BOSS[k] || GENERIC, nm = nameOf(u, k);
    css();
    if (!card) { card = document.createElement('div'); card.id = 'loreBoss'; document.body.appendChild(card); }
    var line = B.l ? fmt(L(B.l[0], B.l[1])) : '';
    var h = '';
    if (B.img) h += '<img src="models/portraits/' + B.img + '.png" alt="">';
    h += '<div><div class="lbT">' + L('보스 출현', 'BOSS') + ' · ' + L(B.t[0], B.t[1]) + '</div><div class="lbN">' + nm.replace(/</g, '&lt;') + '</div>';
    if (line) h += '<div class="lbL">' + (B.sig ? '<i>' + L('감청된 하이브 신호', 'INTERCEPTED HIVE SIGNAL') + '</i>' : '') + '"' + line + '"</div>';
    h += '</div>';
    card.innerHTML = h;
    card.classList.remove('on'); void card.offsetWidth; card.classList.add('on');
    window.__loreLast = { k: k, name: nm, line: line, t: Date.now() };
    sting();
    clearTimeout(hideT); hideT = setTimeout(function () { if (card) card.classList.remove('on'); }, T.show * 1000);
    var reply = fmt(L(B.s[0], B.s[1]));
    setTimeout(function () {
      try { if (typeof COMMS !== 'undefined' && typeof G !== 'undefined' && G && !G.over) COMMS.say('sera', L('세라', 'Sera'), reply, { pri: 3 }); } catch (e) { note('reply', e); }
    }, T.reply * 1000);
  };

  var seen = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  var scan = function () {
    if (window.__loreOff) return;
    try {
      if (typeof G === 'undefined' || !G || !G.units || G.over) return;
      for (var i = 0; i < G.units.length; i++) {
        var u = G.units[i];
        if (!u || !u.boss || u.dead) continue;
        if (seen ? seen.has(u) : u.__lore) continue;
        if (seen) seen.add(u); else u.__lore = 1;
        try { if (G.local && u.team === G.local.team) continue; } catch (e) {}
        var now = performance.now() / 1000;
        if (now - lastShow < 6) continue;   // one card at a time (e.g. twin bosses)
        lastShow = now; show(u);
      }
    } catch (e) { note('scan', e); }
  };

  // ------------------------------------------------------------------ planet intro on the chapter panel
  var PLANET = {
    e_p: ['2326년, 수도권을 지키는 마지막 외곽 방어선. 오늘 밤, 하늘에서 처음으로 제타가 떨어진다.', '2326. The last outer defense line of the capital. Tonight, the Zeta fall from the sky for the first time.'],
    e0: ['네온과 강이 얽힌 1천만 명의 도시. 한강 남쪽에 제타 하이브가 뿌리를 내렸고, 제국과 연맹이 처음으로 한 지휘 아래 싸운다.', 'A city of ten million, neon and river intertwined. A Zeta hive has rooted south of the Han, and the Empire and the Federation fight under one command for the first time.'],
    e1: ['지구 궤도를 도는 연합의 방패. 중력 장치가 꺼진 구역에서는 탄피도 떠다닌다. 알파 망명 함대가 이곳에 닻을 내렸다.', 'The alliance shield in Earth orbit. Where the gravity plates fail, even spent casings float. The Alpha exile fleet has dropped anchor here.'],
    e2: ['땅 밑에서 용암이 숨 쉬는 행성. 제타가 알을 품는 산란지이자, 잠든 안드로이드의 신호가 처음 잡힌 곳.', 'A world where lava breathes under the crust. A Zeta breeding ground, and where a sleeping android\'s signal was first heard.'],
    e3: ['두꺼운 얼음 아래 바다가 흐르는 위성. 알파의 옛 연구소가 얼음 속에 묻혀 있다. 무엇을 연구했는지는 아무도 말하지 않는다.', 'A moon with an ocean under thick ice. An old Alpha laboratory lies buried there, and no one will say what it studied.'],
    e4: ['빛으로 이루어진 성운 속의 사원. 알파의 마지막 수호 AI가 잠들어 있고, 이곳의 빛은 계기판마저 흐리게 만든다.', 'A temple inside a nebula of light. Alpha\'s last guardian AI sleeps here, and the glow blurs even your instruments.'],
    e5: ['오메가가 은하 저편과 이어 놓은 거대한 관문. 문 너머에서 제타가 끝없이 밀려온다. 문을 닫으면 전쟁도 닫힌다.', 'A colossal gate Omega opened to the far side of the galaxy. The Zeta pour through without end. Close the gate, and the war closes with it.'],
    e6: ['좌표가 남지 않은 곳. 신호만 들린다. 들어간 기체 중 돌아온 것은 아직 없다.', 'A place with no recorded coordinates, only a signal. No frame that went in has come back.']
  };
  var panel = function () {
    if (window.__loreOff) return;
    try {
      var el = document.getElementById('epiP');
      if (!el || !el.offsetParent || el.querySelector('.loreP')) return;
      // chapter card (.chc: title .chc-ti, right column .chc-side with the start button) or the older plain h3 panel
      var ti = el.querySelector('.chc-ti'), side = el.querySelector('.chc-side'), go = side && side.querySelector('.chc-go');
      var anchor = ti || el.querySelector('h3');
      if (!anchor) return;
      var F = window.__rpgF, list = F && F.EPIS; if (!list) return;
      var txt = (anchor.textContent || '').trim(), E = null;
      for (var i = 0; i < list.length && txt; i++) {
        var t = list[i].t; if (!t) continue;
        if (ti ? (t.ko.slice(-txt.length) === txt || t.en.slice(-txt.length) === txt) : (txt.indexOf(t.ko) === 0 || txt.indexOf(t.en) === 0)) { E = list[i]; break; }
      }
      if (!E || !PLANET[E.id]) return;
      css();
      var p = document.createElement('p'); p.className = 'loreP' + (go ? ' loreC' : '');
      p.style.setProperty('--acc', E.col || '#5ad1ff');
      if (go) {
        // right column, above the start button (the left column already shows the chapter synopsis)
        var b = document.createElement('b'); b.textContent = L('행성 기록', 'WORLD LOG'); p.appendChild(b);
        p.appendChild(document.createTextNode(L(PLANET[E.id][0], PLANET[E.id][1])));
        side.insertBefore(p, go);
        if (side.scrollHeight > side.clientHeight + 2) { p.classList.add('short'); if (side.scrollHeight > side.clientHeight + 2) p.style.display = 'none'; }
      } else {
        p.textContent = L(PLANET[E.id][0], PLANET[E.id][1]);
        anchor.insertAdjacentElement('afterend', p);
      }
    } catch (e) { note('panel', e); }
  };

  // ------------------------------------------------------------------ v5.37 chapter-end summary (story 17)
  // When a chapter flips from not-done to done (its last node was played), a recap card shows:
  // what happened, the choices the player made, LINK bonds, memory fragments, and what comes next.
  var SUM = {
    e_p: ['외곽 방어선에 제타가 떨어졌다. 하윤과 민재는 돌아오지 못했고, 홀로 남은 당신은 정체불명의 기체와 보조조종 AI 세라를 만났다. 민재의 마지막 말이 첫 임무가 되었다. 이 녀석들이 어디서 왔는지 알아낼 것.', 'The Zeta fell on the outer line. Hayun and Minjae did not come back. Alone, you met an unknown frame and its co-pilot AI, Sera. Minjae\'s last words became your first mission: find out where these things came from.'],
    e0: ['제국과 연맹이 처음으로 한 지휘 아래 섰고, 당신은 한강 방어선에서 하이브 퀸을 쓰러뜨렸다. 하늘에 나타난 백색 함선의 알파 세라핀은 당신을 시험했고, 세라는 자신의 코드가 알파의 언어라는 것을 알았다.', 'The Empire and the Federation stood under one command, and you brought down the Hive Queen on the Han River line. Seraphine of Alpha tested you from a white ship, and Sera learned her core code speaks Alpha\'s language.'],
    e1: ['알파 망명 함대는 제타에게 멸망했다고 말했지만 무언가를 숨겼다. 화물칸에서 깨어난 새 링크 루나가 합류했고, 제타의 유전자에서 알파의 것이 아닌 두 번째 서명이 나왔다.', 'The Alpha exile fleet claimed the Zeta destroyed them, but hid something. A new LINK, Luna, woke in a cargo hold and joined you. The Zeta genes carried a second signature that is not Alpha\'s.'],
    e2: ['불의 행성에서 시즈 타이탄을 쓰러뜨리자 은하 바깥에서 온 명령 신호가 잡혔다. 세라핀은 끝내 털어놓았다. 제타는 알파가 만들고, 기대에 못 미치자 버린 아이들이었다.', 'After the siege titan fell on the fire world, a command signal from beyond the galaxy surfaced. Seraphine finally confessed: the Zeta were Alpha\'s children, made and then abandoned.'],
    e3: ['얼음 아래 연구소의 배양 기록에는 오메가의 서명이 있었다. 버려진 제타를 무기로 쓴 배후는 오메가였다. 루나 안에 심어진 오메가 감시 코드가 깨어났고, 당신이 그녀의 운명을 정했다.', 'The lab under the ice bore Omega\'s signature. Omega had turned the abandoned Zeta into a weapon. The Omega watcher code inside Luna woke, and you decided her fate.'],
    e4: ['빛의 사원에서 알파 최후의 수호 AI 아스트라가 깨어났다. 알파의 정화 계획이 드러났다. 제타는 버리고, 오메가도 때가 되면 지운다. 오메가는 그것을 알고 먼저 반란을 일으켰다.', 'In the temple of light, Alpha\'s last guardian AI Astra awoke and revealed the Purge Plan: abandon the Zeta, erase Omega when the time came. Omega learned of it and rebelled first.'],
    e5: ['인류 최대의 연합 함대가 거인의 문을 돌파했고, 오메가 군주 아르코스와 마지막으로 마주했다. 당신의 대답이 이 전쟁의 끝을 정했다. 한강 추모비 앞에서 하윤과 민재에게 한 약속을 지켰다.', 'The largest fleet in human history broke the Giants\' Gate and faced Omega Lord Arkos. Your answer decided how the war ended. At the Han River memorial, you kept your promise to Hayun and Minjae.'],
    e6: ['좌표 없는 성소에서 알파가 오메가를 지우려 만든 신기 엘 샤다이를 보았다. 그림자의 시련은 이겨냈지만, 여섯 날개는 아직 당신을 기다린다.', 'In a sanctum with no coordinates you saw El Shaddai, the divine frame Alpha built to erase Omega. You passed the trial of shadows, but the six wings still wait for you.']
  };
  var CH = {   // choices recorded per chapter: [flag, ko, en]; '!flag' = the other branch, '*' = always
    e0: [['saveCivil', '민간인 수송대를 먼저 구했다', 'Saved the civilian convoy first'], ['!saveCivil', '하이브로 곧장 진격했다', 'Pushed straight for the hive']],
    e1: [['reinhard', '제국 함대를 구했다 (아델하르트 제독)', 'Saved the Imperial fleet (Admiral Adelhardt)'], ['yang', '연맹 수송선을 구했다 (에이든 서 참모)', 'Saved the Federation transports (Aiden Seo)']],
    e2: [['observeZeta', '알을 지키던 제타를 지켜보았다', 'Watched the Zeta guarding its eggs'], ['!observeZeta', '알을 지키던 제타를 처치했다', 'Killed the Zeta guarding its eggs'], ['igni', '잠든 안드로이드 이그니를 구해 냈다', 'Rescued the sleeping android Igni']],
    e3: [['trustLuna', '루나를 믿었다. 루나는 스스로 감시 코드를 끊었다', 'Trusted Luna. She cut the watcher code herself'], ['sealLuna', '루나를 봉인했다', 'Sealed Luna away']],
    e4: [['*', '아스트라에게 "남은 사람을 지키러 왔다"고 답했다', 'Told Astra you came to protect those left']],
    e5: [['mercy', '아르코스에게 "너희도 피해자였다"고 답했다', 'Told Arkos "you were victims too"'], ['judge', '아르코스에게 "그래도 너는 무고한 자들을 죽였다"고 답했다', 'Told Arkos "you still killed the innocent"']]
  };
  var ENDN = { stars: ['별의 아이들', 'Children of the Stars'], coexist: ['공존', 'Coexistence'], judge: ['심판', 'Judgement'] };
  var NEXT = {
    e_p: ['연합 임시 사령부가 당신을 한강 방어선에 배치한다.', 'Joint command deploys you to the Han River line.'],
    e0: ['알파 망명 함대가 궤도 기지 이지스에서 기다린다.', 'The Alpha exile fleet waits at Aegis Station.'],
    e1: ['용암 아래에서 두 개의 신호가 들린다.', 'Two signals call from under the lava.'],
    e2: ['얼음 아래 알파 연구소가 열린다.', 'The Alpha laboratory under the ice opens.'],
    e3: ['빛의 사원에 알파 최후의 수호자가 잠들어 있다.', 'Alpha\'s last guardian sleeps in the temple of light.'],
    e4: ['아르코스가 거인의 문 앞에서 기다린다.', 'Arkos waits at the Giants\' Gate.'],
    e5: ['은하 저편에서, 알파도 오메가도 아닌 신호가 깨어난다.', 'Beyond the galaxy, a signal that is neither Alpha nor Omega wakes.']
  };
  var R0 = function () { try { return window.__rpgF && window.__rpgF.R && window.__rpgF.R(); } catch (e) { return null; } };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var chime = function () {
    try {
      if (typeof P !== 'undefined' && P && P.sfx === false) return;
      var c = (typeof SFX !== 'undefined' && SFX.ctx) || null; if (!c) return;
      if (c.state === 'suspended') c.resume();
      var t0 = c.currentTime + 0.03, out = c.createGain(); out.gain.value = 0.4; out.connect(c.destination);
      // soft rising major chord (C E G C') with a slow tail: "chapter closed"
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        var o = c.createOscillator(), g = c.createGain(), dt = i * 0.12;
        o.type = i === 3 ? 'sine' : 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + dt); g.gain.exponentialRampToValueAtTime(0.09, t0 + dt + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 1.9);
        o.connect(g); g.connect(out); o.start(t0 + dt); o.stop(t0 + dt + 2);
      });
      window.__loreChime = (window.__loreChime || 0) + 1;
    } catch (e) { note('chime', e); }
  };
  var sumCss = function () {
    if (document.getElementById('loreSumCss')) return;
    var s = document.createElement('style'); s.id = 'loreSumCss';
    s.textContent =
      '#loreSum{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;background:rgba(3,6,14,.78);opacity:0;transition:opacity .35s;font-family:"Noto Sans KR",sans-serif}' +
      '#loreSum.on{opacity:1}' +
      '#loreSum .ls{box-sizing:border-box;width:min(860px,92vw);max-height:92vh;overflow:hidden;display:flex;flex-direction:column;gap:clamp(4px,1.4vh,10px);padding:clamp(10px,3vh,26px) clamp(14px,3vw,30px);' +
      'background:linear-gradient(160deg,rgba(14,22,40,.97),rgba(8,12,24,.97));border:1px solid rgba(120,180,255,.28);border-top:3px solid var(--acc,#5ad1ff);border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.6);transform:translateY(14px);transition:transform .4s cubic-bezier(.2,.9,.3,1)}' +
      '#loreSum.on .ls{transform:none}' +
      '#loreSum .lsK{font-size:clamp(9px,2.2vh,12px);letter-spacing:3px;color:var(--acc,#5ad1ff);font-weight:700}' +
      '#loreSum .lsT{font-size:clamp(17px,5vh,30px);font-weight:900;color:#fff;line-height:1.15}' +
      '#loreSum .lsT small{font-size:.5em;font-weight:500;color:#9fb6d6;margin-left:10px;letter-spacing:1px}' +
      '#loreSum .lsR{font-size:clamp(11px,2.8vh,15px);line-height:1.55;color:#d6e4f7;word-break:keep-all}' +
      '#loreSum .lsG{display:grid;grid-template-columns:1.4fr 1fr;gap:clamp(6px,2vh,16px)}' +
      '#loreSum .lsB{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:clamp(5px,1.4vh,10px) 12px;min-width:0}' +
      '#loreSum .lsB h4{margin:0 0 4px;font-size:clamp(9px,2.1vh,11px);letter-spacing:2px;color:#8fb3e0;font-weight:700}' +
      '#loreSum .lsB div{font-size:clamp(10.5px,2.6vh,13.5px);line-height:1.5;color:#e9f1ff;word-break:keep-all}' +
      '#loreSum .lsB .h{color:#ff7a9a;letter-spacing:1px}#loreSum .lsB .h i{font-style:normal;opacity:.25}' +
      '#loreSum .lsN{font-size:clamp(10.5px,2.6vh,13.5px);color:#ffd98a;line-height:1.45;word-break:keep-all}' +
      '#loreSum .lsN b{color:#fff;margin-right:6px}' +
      '#loreSum .lsF{display:flex;justify-content:flex-end}' +
      '#loreSum button{font:700 clamp(12px,3vh,15px) "Noto Sans KR",sans-serif;padding:clamp(5px,1.5vh,10px) 28px;border-radius:9px;border:0;background:linear-gradient(90deg,#4aa8ff,#7b6bff);color:#fff;cursor:pointer}';
    document.head.appendChild(s);
  };
  var showSum = function (id, replay) {
    try {
      var F = window.__rpgF, list = F && F.EPIS, r = R0(); if (!list || !r) return;
      var E = null, nx = null, idx = -1;
      for (var i = 0; i < list.length; i++) { if (list[i].id === id) { E = list[i]; idx = i; } if (list[i].req === id) nx = list[i]; }
      if (!E || !SUM[id]) return;
      var tx = function (o) { return o ? (EN() ? o.en : o.ko) : ''; };
      var fl = r.flags || {}, picks = [];
      (CH[id] || []).forEach(function (c) {
        var k = c[0], on = k === '*' ? true : k[0] === '!' ? !fl[k.slice(1)] : !!fl[k];
        if (on) picks.push(L(c[1], c[2]));
      });
      if (id === 'e5' && r.endings) Object.keys(ENDN).forEach(function (k) { if (r.endings[k]) picks.push(L('도달한 엔딩: ', 'Ending reached: ') + L(ENDN[k][0], ENDN[k][1])); });
      if (!picks.length) picks.push(L('이 장에는 갈림길이 없었다', 'No branching choice in this chapter'));
      var tr = r.trust || {}, heart = function (n) { n = Math.max(0, Math.min(5, n || 0)); return '<span class="h">' + '♥'.repeat(n) + '<i>' + '♥'.repeat(5 - n) + '</i></span>'; };
      var bond = L('세라', 'Sera') + ' ' + heart(tr.sera);
      if (idx >= 2) bond += '<br>' + L('루나', 'Luna') + ' ' + heart(tr.luna);   // Luna joins in ch.2
      bond += '<br>' + L('알파의 기억 조각 ', 'Alpha memory fragments ') + '<b>' + (r.mem || 0) + '</b>/10';
      sumCss();
      var el = document.getElementById('loreSum'); if (el) el.remove();
      el = document.createElement('div'); el.id = 'loreSum';
      var h = '<div class="ls" style="--acc:' + esc(E.col || '#5ad1ff') + '">' +
        '<div class="lsK">' + (replay ? L('다시 보기 완료 · 장 기록', 'REPLAY COMPLETE · CHAPTER LOG') : L('장 완료 · 장 기록', 'CHAPTER COMPLETE · CHAPTER LOG')) + '</div>' +
        '<div class="lsT">' + esc(tx(E.t)) + '<small>' + esc(tx(E.planet)) + '</small></div>' +
        '<div class="lsR">' + esc(fmt(L(SUM[id][0], SUM[id][1]))) + '</div>' +
        '<div class="lsG"><div class="lsB"><h4>' + L('당신의 선택', 'YOUR CHOICES') + '</h4><div>' + picks.map(function (p) { return '· ' + esc(p); }).join('<br>') + '</div></div>' +
        '<div class="lsB"><h4>' + L('링크 유대 · 기록', 'LINK BONDS · RECORDS') + '</h4><div>' + bond + '</div></div></div>';
      if (NEXT[id]) h += '<div class="lsN"><b>' + (nx ? esc(L('다음', 'Next')) + ' · ' + esc(tx(nx.t)) : L('다음 시즌', 'Next season')) + '</b>' + esc(L(NEXT[id][0], NEXT[id][1])) + '</div>';
      h += '<div class="lsF"><button id="loreSumOk">' + L('계속', 'Continue') + '</button></div></div>';
      el.innerHTML = h; document.body.appendChild(el);
      void el.offsetWidth; el.classList.add('on');
      var close = function () { el.classList.remove('on'); setTimeout(function () { el.remove(); }, 360); };
      el.querySelector('#loreSumOk').onclick = close;
      el.addEventListener('click', function (ev) { if (ev.target === el) close(); });
      window.__loreSumLast = { id: id, replay: !!replay, picks: picks.length, t: Date.now() };
      chime();
    } catch (e) { note('sum', e); }
  };
  var prev = null, prevRep = {}, dlgSeen = 0;
  var watch = function () {
    if (window.__loreOff) return;
    try {
      var r = R0(); if (!r || !r.epi) return;
      var dlg = document.getElementById('rpgDlg'), dlgOn = dlg && dlg.style.display !== 'none' && dlg.style.display !== '';
      if (dlgOn) dlgSeen = Date.now();
      if (!prev) { prev = {}; for (var k in r.epi) prev[k] = !!r.epi[k].done; return; }
      for (var id in r.epi) {
        var s = r.epi[id], d = !!s.done;
        if (!d && s.replay) prevRep[id] = 1;
        if (d && prev[id] === false) {
          // only when the story itself finished the chapter: the dialogue box was closed by the last node
          // (a save loaded from the cloud flips chapters without any dialogue, so it never shows a card)
          if (!dlgOn && Date.now() - dlgSeen < 2500) showSum(id, prevRep[id]);
          prevRep[id] = 0;
        }
        prev[id] = d;
      }
    } catch (e) { note('watch', e); }
  };
  window.__loreSum = showSum; window.__loreSumData = SUM;
  setInterval(watch, 500);

  window.__loreShow = function (k) { show({ cls: k, slot: null, boss: 1 }); };   // test hook
  window.__loreBoss = BOSS; window.__lorePlanet = PLANET;
  setInterval(scan, 300);
  setInterval(panel, 400);
})();
