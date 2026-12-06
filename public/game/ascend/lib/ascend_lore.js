/* ASCEND v5.36 - lore layer (independent file, no wrapping of game functions)
   1) Boss entrance card: whenever a unit with u.boss appears, a name band slides in with the boss's line
      (Zeta bosses speak through an intercepted hive signal), a synthesized WebAudio sting plays,
      and Sera answers on the radio 2.4 s later with a tactical hint.
   2) Planet intro: the chapter panel (#epiP) on the story map gets a short description of the world.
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

  window.__loreShow = function (k) { show({ cls: k, slot: null, boss: 1 }); };   // test hook
  window.__loreBoss = BOSS; window.__lorePlanet = PLANET;
  setInterval(scan, 300);
  setInterval(panel, 400);
})();
