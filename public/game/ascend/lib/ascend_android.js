/* ASCEND v4.46 — 안드로이드 고유기 (user 11-30: "게임의 독창적인 내용은 기체와 안드로이드의 조합이다. 안드로이드만의 고유 기술도 있다. 보통 안드로이드의 기술은 광역기이다.")
   Every android riding in the frame (첫 번째 링크 좌석) has its own area skill, fired with N (PC) or the android button (phone).
   The gauge fills over time and with every hit I land; the android's face cuts in, then its element tears through the area.
   Extra androids in the other seats (신화 기체 3석) resonate: +12 % power each.
     프로스트 빙결 폭풍 · 볼트 뇌격 연쇄 · 실프 질풍 회오리 · 세라 결정 감옥 · 루나 공명 질풍 · 이그니 화염 유성우 · 가이아 대지 균열
     녹티아 그림자 처형 · 크로나 시간 정지 · 보이드 중력 붕괴 · 아스트라 성광 심판
   Skill points (ascend_skilltree.js) raise power / radius / cooldown and evolve it (window.__skA). Auto battle casts it when 4+ foes are close. */
(function () {
  'use strict';
  var EN = function () { try { return typeof LANG !== 'undefined' && LANG !== 'ko'; } catch (e) { return false; } };
  var L2 = function (ko, en) { return EN() ? en : ko; };
  var K = function (ko, en) { return { ko: ko, en: en }; };
  var tx = function (o) { return o ? (EN() ? o.en : o.ko) : ''; };
  var AND = {
    a_ice: { n: K('빙결 폭풍', 'Frost Nova'), d: K('주변을 한순간에 얼려 큰 피해를 주고 1.8초 동안 묶는다.', 'Freezes everything around you: heavy damage and a 1.8 s freeze.'), col: '#9fe8ff', kind: 'nova', r: 380, cd: 26 },
    a_thunder: { n: K('뇌격 연쇄', 'Chain Storm'), d: K('번개가 적 12기를 차례로 꿰뚫고 감전시킨다.', 'Lightning leaps through 12 foes in a row and shocks them.'), col: '#ffe66a', kind: 'chain', r: 600, cd: 24 },
    a_wind2: { n: K('질풍 회오리', 'Gale Cyclone'), d: K('적이 가장 많은 곳에 회오리를 세워 4초 동안 빨아들이며 찢는다.', 'A cyclone on the thickest crowd pulls foes in and shreds them for 4 s.'), col: '#a8ffd8', kind: 'tornado', r: 420, cd: 28 },
    link2: { n: K('결정 감옥', 'Crystal Prison'), d: K('세라가 얼음 결정으로 주변을 가두고, 기체를 15% 수리한다.', 'Sera locks the area in ice crystals and repairs your frame by 15 %.'), col: '#bfe9ff', kind: 'prison', r: 340, cd: 26 },
    link3: { n: K('공명 질풍', 'Resonance Gale'), d: K('루나의 공명파가 앞쪽 넓은 부채꼴을 휩쓸어 날려 버린다.', 'Luna\'s resonance wave sweeps a wide cone ahead and blows foes away.'), col: '#c9b8ff', kind: 'gale', r: 560, cd: 22 },
    a_fire: { n: K('화염 유성우', 'Meteor Rain'), d: K('하늘에서 불타는 유성 10개가 적 위로 떨어진다.', 'Ten burning meteors fall on the enemy.'), col: '#ff8a3a', kind: 'meteor', r: 700, cd: 28 },
    a_earth: { n: K('대지 균열', 'Earthsplitter'), d: K('땅이 여덟 갈래로 갈라지며 솟은 바위가 적을 꿰뚫고 기절시킨다.', 'The ground splits eight ways; rising rock spikes pierce and stun.'), col: '#d8b27a', kind: 'quake', r: 480, cd: 26 },
    a_dark: { n: K('그림자 처형', 'Shadow Execution'), d: K('가장 강한 적 8기에 표식을 새기고 잠시 뒤 처형한다. 약해진 적은 즉사.', 'Marks the 8 strongest foes, then executes them. Weakened foes die outright.'), col: '#b07aff', kind: 'shadow', r: 720, cd: 30 },
    a_time: { n: K('시간 정지', 'Time Stop'), d: K('주변 적의 시간을 3초 멈추고, 내 기술 재사용을 절반 돌려받는다.', 'Stops time around you for 3 s and refunds half of your skill cooldowns.'), col: '#ffd9a0', kind: 'stasis', r: 450, cd: 32 },
    a_void: { n: K('중력 붕괴', 'Gravity Collapse'), d: K('블랙홀이 적을 빨아들인 뒤 한꺼번에 짓눌러 터뜨린다.', 'A black hole drags foes in, then crushes them all at once.'), col: '#8a6bff', kind: 'hole', r: 480, cd: 30 },
    link_leg: { n: K('성광 심판', 'Radiant Judgment'), d: K('아스트라가 빛의 기둥 12개를 내려 적을 심판한다. 보스는 두 번 맞는다.', 'Astra calls down 12 pillars of light. Bosses are struck twice.'), col: '#ffe9a8', kind: 'pillars', r: 800, cd: 30 }
  };
  window.__ANDSK = AND;
  var R = function () { try { return window.__rpgF && window.__rpgF.R ? window.__rpgF.R() : null; } catch (e) { return null; } };
  var crew = function () { var r = R(); var a = (r && r.links3 && r.links3.length ? r.links3 : null) || [(typeof P !== 'undefined' && P.linkM) || 'link2']; return a.filter(function (k) { return AND[k]; }); };
  var me = function () { try { return G && G.local && G.local.unit; } catch (e) { return null; } };
  var SK = function () { try { return (window.__skA && window.__skA()) || {}; } catch (e) { return {}; } };
  var foes = function (u, x, y, r) { var o = []; for (var i = 0; i < G.units.length; i++) { var e = G.units[i]; if (e.dead || e.team === u.team || e.team === 2) continue; var d = Math.hypot(e.x - x, e.y - y); if (d <= r + (e.r || 14)) o.push(e); } return o; };
  var base = function (u) { var r = R(), lv = (r && r.lv) || 1, m = 1; try { m = dmgMul(u); } catch (e) { } var s = SK(); return (150 + lv * 14) * m * (s.dmg || 1) * (1 + .12 * Math.max(0, crew().length - 1)); };
  var hit = function (e, dmg, x, y, stun) { try { hurt(e, dmg, G.local, Math.atan2(e.y - y, e.x - x), 'x'); if (stun && !e.boss) e.stun = Math.max(e.stun || 0, stun); } catch (er) { } };
  var burst = function (x, y, n, col, sp, h, s) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = sp * (.4 + Math.random() * .8); try { part(x, y, Math.cos(a) * v, Math.sin(a) * v, .45 + Math.random() * .4, col, s || (6 + Math.random() * 6), h != null ? h : 20 + Math.random() * 60); } catch (e) { } } };
  var ring = function (x, y, r, l) { try { G.parts.push({ x: x, y: y, vx: 0, vy: 0, l: l || .4, ml: l || .4, c: 'ring', s: r * 2 }); } catch (e) { } };
  var line = function (x0, y0, x1, y1, col, h) { var n = Math.max(4, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 22)); for (var i = 0; i <= n; i++) { var k = i / n; try { part(x0 + (x1 - x0) * k + (Math.random() - .5) * 10, y0 + (y1 - y0) * k + (Math.random() - .5) * 10, 0, 0, .3, col, 9, h || 40); } catch (e) { } } };
  var shake = function (v) { try { cam.shake = Math.min(18, (cam.shake || 0) + v); } catch (e) { } try { G.hstop = Math.max(G.hstop || 0, .08); } catch (e) { } };
  var sfx = function (k) { try { var c = SFX.ctx; if (!c || (typeof P !== 'undefined' && P.sfx === false)) return; SFX.noise(k === 'big' ? .9 : .5, k === 'big' ? .35 : .22, k === 'ice' ? 4200 : 1400); SFX.tone(k === 'ice' ? 1400 : 90, k === 'big' ? .8 : .45, 'sine', .12, k === 'ice' ? 300 : 40); } catch (e) { } };
  var cluster = function (u, r) { var best = null, bn = -1, fs = foes(u, u.x, u.y, r); for (var i = 0; i < fs.length; i++) { var a = fs[i], n = 0; for (var j = 0; j < fs.length; j++) if (Math.hypot(a.x - fs[j].x, a.y - fs[j].y) < 240) n++; if (n > bn) { bn = n; best = a; } } return best; };
  var FX = [];   // timed effects (tornado, black hole, marks, pillars)

  var CAST = {
    nova: function (u, A, b, s) { var r = A.r * (s.r || 1); ring(u.x, u.y, r, .5); ring(u.x, u.y, r * .6, .35); burst(u.x, u.y, 60, A.col, 700); foes(u, u.x, u.y, r).forEach(function (e) { hit(e, b * 2.4, u.x, u.y, 1.8); burst(e.x, e.y, 6, '#ffffff', 160); }); sfx('ice'); shake(8); },
    prison: function (u, A, b, s) { var r = A.r * (s.r || 1); for (var i = 0; i < 16; i++) { var a = i / 16 * 6.283; burst(u.x + Math.cos(a) * r, u.y + Math.sin(a) * r, 5, A.col, 120, 30); } ring(u.x, u.y, r, .6); foes(u, u.x, u.y, r).forEach(function (e) { hit(e, b * 2.0, u.x, u.y, 2.2); }); u.hp = Math.min(u.mhp, u.hp + u.mhp * .15); burst(u.x, u.y, 24, '#7dffb0', 220); sfx('ice'); shake(6); },
    chain: function (u, A, b, s) { var hitL = [], cur = { x: u.x, y: u.y }, n = Math.round(12 * (s.r || 1)); for (var k = 0; k < n; k++) { var best = null, bd = k === 0 ? A.r : 320 * (s.r || 1); for (var i = 0; i < G.units.length; i++) { var e = G.units[i]; if (e.dead || e.team === u.team || e.team === 2 || hitL.indexOf(e) >= 0) continue; var d = Math.hypot(e.x - cur.x, e.y - cur.y); if (d < bd) { bd = d; best = e; } } if (!best) break; line(cur.x, cur.y, best.x, best.y, A.col, 60); hit(best, b * 1.9, cur.x, cur.y, .8); burst(best.x, best.y, 8, '#ffffff', 200); hitL.push(best); cur = best; } sfx('big'); shake(7); },
    gale: function (u, A, b, s) { var a0 = u.aa != null ? u.aa : u.a, r = A.r * (s.r || 1); for (var i = -6; i <= 6; i++) { var a = a0 + i * .12; line(u.x, u.y, u.x + Math.cos(a) * r, u.y + Math.sin(a) * r, A.col, 30); } foes(u, u.x, u.y, r).forEach(function (e) { var a = Math.atan2(e.y - u.y, e.x - u.x), da = Math.abs(Math.atan2(Math.sin(a - a0), Math.cos(a - a0))); if (da > 1.25) return; hit(e, b * 2.2, u.x, u.y, .6); if (!e.boss && !e.fbs) { e.x += Math.cos(a) * 170; e.y += Math.sin(a) * 170; } }); sfx('big'); shake(6); },
    meteor: function (u, A, b, s) { var fs = foes(u, u.x, u.y, A.r).sort(function (p, q) { return Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y); }); var n = Math.round(10 * (s.r || 1)); for (var i = 0; i < n; i++) { var e = fs[i % Math.max(1, fs.length)], x = e ? e.x + (Math.random() - .5) * 60 : u.x + (Math.random() - .5) * 500, y = e ? e.y + (Math.random() - .5) * 60 : u.y + (Math.random() - .5) * 500; G.pend.push({ k: 'arty', x: x, y: y, t: .5 + i * .14, mt: .5 + i * .14, team: u.team, dmg: b * 2.6, r: 120, owner: G.local, sm: 1.6 }); } sfx('big'); shake(4); },
    quake: function (u, A, b, s) { var r = A.r * (s.r || 1); for (var i = 0; i < 8; i++) { var a = i / 8 * 6.283; (function (a) { for (var k = 1; k <= 8; k++) { (function (k) { setTimeout(function () { if (!G) return; var x = u.x + Math.cos(a) * r * k / 8, y = u.y + Math.sin(a) * r * k / 8; burst(x, y, 5, A.col, 140, 10, 10); foes(u, x, y, 60).forEach(function (e) { if (e.__qk === G.t) return; e.__qk = G.t; hit(e, b * 2.4, u.x, u.y, 1.2); }); }, k * 45); })(k); } })(a); } sfx('big'); shake(10); },
    stasis: function (u, A, b, s) { var r = A.r * (s.r || 1); ring(u.x, u.y, r, 1.2); burst(u.x, u.y, 40, A.col, 400); foes(u, u.x, u.y, r).forEach(function (e) { hit(e, b * 1.2, u.x, u.y, 3.2); }); try { for (var i = 0; i < G.bullets.length; i++) { var bl = G.bullets[i]; if (bl.team !== u.team && Math.hypot(bl.x - u.x, bl.y - u.y) < r) bl.dead = 1; } } catch (e) { } u.cd1 = (u.cd1 || 0) * .5; u.cd2 = (u.cd2 || 0) * .5; sfx('ice'); shake(5); },
    tornado: function (u, A, b, s) { var c = cluster(u, 700) || { x: u.x + Math.cos(u.aa || 0) * 260, y: u.y + Math.sin(u.aa || 0) * 260 }; FX.push({ k: 'pull', x: c.x, y: c.y, r: A.r * (s.r || 1), t: 4, tick: 0, dmg: b * .42, col: A.col, pull: 260, u: u }); sfx('big'); },
    hole: function (u, A, b, s) { var c = cluster(u, 700) || { x: u.x + Math.cos(u.aa || 0) * 260, y: u.y + Math.sin(u.aa || 0) * 260 }; FX.push({ k: 'pull', x: c.x, y: c.y, r: A.r * (s.r || 1), t: 2.5, tick: 0, dmg: b * .2, col: A.col, pull: 420, end: b * 4, u: u, dark: 1 }); sfx('big'); },
    shadow: function (u, A, b, s) { var fs = foes(u, u.x, u.y, A.r).sort(function (p, q) { return (q.mhp || 0) - (p.mhp || 0); }).slice(0, Math.round(8 * (s.r || 1))); fs.forEach(function (e, i) { burst(e.x, e.y, 10, A.col, 90, 80); FX.push({ k: 'mark', e: e, t: 1.1 + i * .08, dmg: b * 4, col: A.col, u: u }); }); sfx('big'); },
    pillars: function (u, A, b, s) { var fs = foes(u, u.x, u.y, A.r).sort(function (p, q) { return Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y); }).slice(0, Math.round(12 * (s.r || 1))); fs.forEach(function (e, i) { var n = (e.boss || e.fbs) ? 2 : 1; for (var j = 0; j < n; j++) FX.push({ k: 'pillar', e: e, t: .5 + i * .06 + j * .35, dmg: b * 3.2, col: A.col, u: u }); burst(e.x, e.y, 4, A.col, 40, 200); }); sfx('big'); shake(6); }
  };
  var tickFX = function (dt) {
    for (var i = FX.length - 1; i >= 0; i--) { var f = FX[i]; f.t -= dt;
      if (f.k === 'pull') { var fsP = foes(f.u, f.x, f.y, f.r); for (var j = 0; j < fsP.length; j++) { var e = fsP[j]; if (e.boss || e.fbs) continue; var a = Math.atan2(f.y - e.y, f.x - e.x), d = Math.hypot(f.x - e.x, f.y - e.y); if (d > 20) { var mv = Math.min(d - 10, f.pull * dt); e.x += Math.cos(a) * mv; e.y += Math.sin(a) * mv; } }
        if ((f.tick -= dt) <= 0) { f.tick = .25; fsP.forEach(function (e) { hit(e, f.dmg, f.x, f.y, 0); }); for (var q = 0; q < 6; q++) { var aa = Math.random() * 6.283, rr = Math.random() * f.r; try { part(f.x + Math.cos(aa) * rr, f.y + Math.sin(aa) * rr, -Math.sin(aa) * 260, Math.cos(aa) * 260, .5, f.dark ? (q % 2 ? '#2a1450' : f.col) : f.col, 10, 20 + Math.random() * 90); } catch (er) { } } }
        if (f.t <= 0) { if (f.end) { ring(f.x, f.y, 220, .5); burst(f.x, f.y, 50, f.col, 600); foes(f.u, f.x, f.y, 220).forEach(function (e) { hit(e, f.end, f.x, f.y, .8); }); shake(10); sfx('big'); } FX.splice(i, 1); } continue; }
      if (f.t <= 0) { var e2 = f.e; if (e2 && !e2.dead) { if (f.k === 'mark') { var execute = e2.hp < e2.mhp * .25 && !e2.boss && !e2.fbs; hit(e2, execute ? e2.hp * 3 + f.dmg : f.dmg, e2.x, e2.y, .5); burst(e2.x, e2.y, 20, f.col, 300, 60); }
          else { hit(e2, f.dmg, e2.x, e2.y, .4); for (var h = 0; h < 10; h++) try { part(e2.x + (Math.random() - .5) * 20, e2.y + (Math.random() - .5) * 20, 0, 0, .45, h % 2 ? '#ffffff' : f.col, 16, h * 30); } catch (er) { } burst(e2.x, e2.y, 14, f.col, 260, 10); shake(1.5); } }
        FX.splice(i, 1); } }
  };

  // ---------------------------------------------------------------- gauge, cast, UI
  // cinematic cut-in: a diagonal band in the android's element colour, its face large, the skill name — like a fighting-game super
  var cutIn = function (k, A) { try {
      var LK = (window.__rpgF && window.__rpgF.LINKS) || {}, nm = tx((LK[k] || {}).n) || k, el = document.getElementById('andCut');
      if (!el) { el = document.createElement('div'); el.id = 'andCut'; document.body.appendChild(el);
        var st = document.createElement('style'); st.textContent = '#andCut{position:fixed;left:0;right:0;top:30%;height:min(26vh,210px);z-index:72;pointer-events:none;opacity:0;transform:skewY(-4deg)}#andCut.on{animation:andCut 1.35s cubic-bezier(.2,.8,.2,1) forwards}@keyframes andCut{0%{opacity:0;transform:skewY(-4deg) translateX(-30%)}12%{opacity:1;transform:skewY(-4deg) translateX(0)}78%{opacity:1;transform:skewY(-4deg) translateX(2%)}100%{opacity:0;transform:skewY(-4deg) translateX(40%)}}#andCut .bd{position:absolute;inset:0;background:linear-gradient(90deg,transparent 0%,var(--c) 18%,rgba(8,12,24,.92) 40%,rgba(8,12,24,.92) 70%,var(--c) 92%,transparent 100%);opacity:.92;box-shadow:0 0 40px var(--c)}#andCut .bd::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.06) 0 2px,transparent 2px 10px)}#andCut img{position:absolute;left:12%;bottom:0;height:150%;filter:drop-shadow(0 0 18px var(--c))}#andCut .tx{position:absolute;left:38%;top:50%;transform:translateY(-50%) skewY(4deg);color:#fff}#andCut .tx small{display:block;font:800 clamp(11px,1.3vw,15px) Rajdhani,sans-serif;letter-spacing:.45em;color:var(--c)}#andCut .tx b{display:block;font:900 clamp(26px,4.6vw,58px)/1.05 "Noto Sans KR",sans-serif;text-shadow:0 0 18px var(--c),0 3px 0 rgba(0,0,0,.5)}#andCut .tx i{font-style:normal;font:700 clamp(12px,1.4vw,16px) "Noto Sans KR",sans-serif;opacity:.85}'; document.head.appendChild(st); }
      el.style.setProperty('--c', A.col); el.innerHTML = '<div class="bd"></div><img src="models/portraits/' + k + '.png" alt=""><div class="tx"><small>ANDROID LINK · ' + esc2(nm).toUpperCase() + '</small><b>' + esc2(tx(A.n)) + '</b><i>' + esc2(nm) + '</i></div>';
      el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); try { G.slowT = .25; } catch (e) { }
    } catch (e) { } };
  var esc2 = function (s) { return String(s == null ? '' : s).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); };
  var gauge = 0, lastG = null, hitGate = 0;
  var lead = function () { return crew()[0] || 'link2'; };
  var cast = function (auto) {
    try { var r0 = R(); if (r0 && r0.links3 && r0.links3[0]) P.linkM = r0.links3[0]; } catch (e) { }
    var u = me(); if (!u || u.dead || !G || G.over || u.cls !== 'arkframe') return false; if (gauge < 100) { if (!auto) try { pop(L2('안드로이드 기술 충전 중 ', 'Android skill charging ') + Math.floor(gauge) + '%', '#9fb4d8'); } catch (e) { } return false; }
    var k = lead(), A = AND[k], s = SK(); gauge = 0;
    cutIn(k, A);
    try { COMMS.say('sq', tx((window.__rpgF && window.__rpgF.LINKS && window.__rpgF.LINKS[k] && window.__rpgF.LINKS[k].n) || K(k, k)), tx(A.n) + '!', { pri: 1 }); } catch (e) { }
    var b = base(u); try { CAST[A.kind](u, A, b, s); } catch (e) { window.__andErr = String(e).slice(0, 160); }
    if (s.twice) setTimeout(function () { try { if (G && !G.over && !u.dead) CAST[A.kind](u, A, b * .6, s); } catch (e) { } }, 900);
    return true;
  };
  window.__androidCast = cast; window.__andGauge = function (v) { if (v != null) gauge = v; return gauge; };
  var ui = function () {
    var on = !!(G && !G.over && me() && me().cls === 'arkframe'); var k = lead(), A = AND[k];
    var bar = document.getElementById('skb2'), cell = document.getElementById('skAnd');
    if (bar && !cell) { var row = bar.querySelector('div[style*="display:flex"]') || bar; cell = document.createElement('div'); cell.className = 'sk2'; cell.id = 'skAnd'; cell.dataset.k = 'AND';
      cell.style.cssText = 'position:relative;width:54px;height:54px;border-radius:8px;border:2px solid #7fe8ff;overflow:hidden;cursor:pointer;flex:0 0 auto;margin-left:6px;background:#0a0e18';
      cell.innerHTML = '<img alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;transform:scale(1.9);transform-origin:50% 8%;pointer-events:none"><i class="cdm" style="position:absolute;inset:0;background:conic-gradient(rgba(0,0,0,.72) var(--p,100%),transparent 0);pointer-events:none"></i><b style="position:absolute;left:4px;top:1px;color:#fff;font-size:12px;text-shadow:0 0 3px #000,0 0 3px #000">N</b><em style="position:absolute;right:3px;bottom:1px;font:800 10px sans-serif;font-style:normal;color:#ffe9a8;text-shadow:0 0 3px #000"></em>';
      cell.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); cast(false); }); row.appendChild(cell); }
    var pb = document.getElementById('andBtn');
    if (!pb) { pb = document.createElement('button'); pb.id = 'andBtn'; pb.style.cssText = 'position:fixed;right:16px;bottom:calc(330px + env(safe-area-inset-bottom));width:66px;height:66px;border-radius:50%;border:2px solid #7fe8ff;background:#0a0e18 center/cover;z-index:42;display:none;overflow:hidden;padding:0;box-shadow:0 0 14px rgba(127,232,255,.35)';
      pb.innerHTML = '<img alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;transform:scale(1.9);transform-origin:50% 8%;pointer-events:none"><i style="position:absolute;inset:0;border-radius:50%;background:conic-gradient(rgba(0,0,0,.7) var(--p,100%),transparent 0);pointer-events:none"></i><b style="position:absolute;left:0;right:0;bottom:4px;font:900 10px sans-serif;color:#fff;text-shadow:0 0 3px #000;text-align:center">' + L2('안드로이드', 'ANDROID') + '</b>';
      pb.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); cast(false); }); document.body.appendChild(pb); }
    var touch = false; try { touch = !!(window.__phone || (typeof touchMode !== 'undefined' && touchMode)); } catch (e) { }
    pb.style.display = on && touch ? 'block' : 'none';
    var src = 'models/portraits/' + k + '.png', p = Math.max(0, 100 - gauge) + '%', full = gauge >= 100;
    [cell, pb].forEach(function (el) { if (!el) return; var im = el.querySelector('img'); if (im && im.getAttribute('src') !== src) im.setAttribute('src', src); var c = el.querySelector('i'); if (c) c.style.setProperty('--p', p); el.style.borderColor = full ? A.col : '#3a4a6a'; el.style.boxShadow = full ? '0 0 16px ' + A.col : 'none'; el.title = tx(A.n) + ' — ' + tx(A.d); });
    if (cell) { var em = cell.querySelector('em'); if (em) em.textContent = full ? 'READY' : Math.floor(gauge) + '%'; cell.style.display = on ? 'block' : 'none'; }
  };
  var hook = function () {
    if (!window.__andStep && typeof step === 'function') { window.__andStep = 1; var st = step;
      step = function (dt) { st(dt); try { if (!G || G.over) { FX.length = 0; return; } if (G !== lastG) { lastG = G; gauge = 35; FX.length = 0; } var u = me(); if (u && u.cls === 'arkframe' && !u.dead) { var s = SK(), cd = (AND[lead()] || AND.link2).cd * (s.cd || 1); gauge = Math.min(100, gauge + dt * 100 / cd); }
          tickFX(dt); if (gauge >= 100 && u && !u.dead) { var aut = false; try { aut = autoOn(); } catch (e) { } if (aut && foes(u, u.x, u.y, 420).length >= 4) cast(true); } } catch (e) { window.__andErr = 'step ' + String(e).slice(0, 140); } }; }
    if (!window.__andHurt && typeof hurt === 'function') { window.__andHurt = 1; var hu = hurt;
      hurt = function (e, dmg, src, a, dt) { var hp0 = e && e.hp; var r = hu(e, dmg, src, a, dt); try { if (src === G.local && e && e.hp < hp0 && dt !== 'x' && performance.now() > hitGate) { hitGate = performance.now() + 120; gauge = Math.min(100, gauge + 1.6); } } catch (er) { } return r; }; }
  };
  addEventListener('keydown', function (e) { if (e.code !== 'KeyN' || e.repeat) return; if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (G && !G.over) { e.preventDefault(); cast(false); } });
  setInterval(function () { try { hook(); ui(); } catch (e) { } }, 250);
})();
