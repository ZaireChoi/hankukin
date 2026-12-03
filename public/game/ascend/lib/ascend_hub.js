/* ASCEND v4.58 — SORTIE screen (user 12-01: "게임을 하나하나 시작할 때도 헷갈린다 · 중복되지 않도록 · 기존 게임들을 참조해라").
   Reference: Blue Archive "Campaign" screen / NIKKE "Ark" — every way to fight sits on ONE screen as picture cards:
   two big cards (Galactic Expedition story, Planet Fronts) and one row of small cards (Challenge Dungeon, Hunting, Squad Dungeon, PvP).
   Each card shows one status line (progress / best record). PvP opens a small chooser (5v5 Orbit Front · Online · Duel).
   The main screen keeps a single big gold SORTIE button that opens this screen, plus a slim "Continue" card that jumps straight
   back into the story. No scrolling, no emoji. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var EN = function () { return typeof LANG !== 'undefined' && LANG === 'en'; };
  var L2 = function (k, e) { return EN() ? e : k; };
  var tx = function (o) { return o ? (EN() ? o.en : o.ko) || o.ko || '' : ''; };
  var A = function () { return window.__A; }, F = function () { return window.__rpgF; };
  var IC = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    story: '<circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="10" ry="3.6" transform="rotate(-20 12 12)"/>',
    front: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    chal: '<path d="M4 20h16M6 20V9l6-5 6 5v11M10 20v-5h4v5"/>',
    hunt: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    squad: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2.5 20c.8-3.4 3-5 5.5-5s4.7 1.6 5.5 5M10.5 20c.8-3.4 3-5 5.5-5s4.7 1.6 5.5 5"/>',
    pvp: '<path d="M4 4l9 9M4 4h4M4 4v4M20 4l-9 9M20 4h-4M20 4v4M7 17l-3 3M17 17l3 3M9 15l-2 2M15 15l2 2"/>',
    arrow: '<path d="M9 5l7 7-7 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + IC[k] + '</svg>'; };
  var R = function () { try { return A().R(); } catch (e) { return null; } };
  var LBG = { e_p: 'hangar', e0: 'seoul', e1: 'station', e2: 'fire', e3: 'ice', e4: 'temple', e5: 'gate', e6: 'sanctum' };
  var nextEp = function () { try { var E = F().EPIS, r = R(); for (var i = 0; i < E.length; i++) if (!(r.epi[E[i].id] && r.epi[E[i].id].done)) return E[i]; return E[E.length - 1]; } catch (e) { return null; } };
  var status = function () {
    var r = R() || {}, s = {};
    var E = nextEp(); s.ep = E; s.epT = E ? tx(E.t) : L2('은하 원정', 'Expedition');
    try { var done = F().EPIS.filter(function (e) { return r.epi[e.id] && r.epi[e.id].done; }).length; s.epP = done + ' / ' + F().EPIS.length; var st = r.epi[E.id] || {}; s.epN = (st.n || 0) + ' / ' + ((E.nodes || []).length || '?'); } catch (e) { s.epP = ''; s.epN = ''; }
    var fr = r.front || {}, lib = 0; Object.keys(fr).forEach(function (k) { var a = fr[k] || []; if ((a[0] || 0) + (a[1] || 0) + (a[2] || 0) >= 3) lib++; }); s.lib = lib;
    var c = r.lsc || {}; s.chal = c.best || 0; s.chalNext = c.t || 1;
    s.sq = (r.sq && r.sq.best) || 0; s.rift = r.riftBest || 0;
    return s;
  };
  // ---------------------------------------------------------------- actions (all reuse the game's own entry points)
  var hideMenu = function () { var m = $('menu'); if (m) m.classList.add('hidden'); };
  var rpgTab = function (t) { hideMenu(); try { (window.openRpg || (window.__rpgX && window.__rpgX.openRpg))(); var f = F(); if (f && f.tab) f.tab(t); } catch (e) { } };
  // v4.61 focus mode: a mode opened from the SORTIE screen shows ONLY that mode (no expedition tabs, no other dungeons); Back returns here
  var FX = null;
  var focus = function (k, title) { css(); FX = { k: k, t: title }; rpgTab(k === 'rift' ? 'hunt' : k); var rp = $('rpg'); if (rp) { rp.className = rp.className.replace(/\bfx-\w+/g, '').trim(); rp.classList.add('fx'); rp.classList.add('fx-' + k); } tick(); };
  var tick = function () {
    var rp = $('rpg'); if (!rp) return;
    // squad / rift dungeons live behind the SORTIE screen's Dungeons card only: never inside the hunting list, whatever path opened it
    if (!rp.classList.contains('hidden') && !(FX && FX.k === 'rift')) { var B0 = $('rpgBody'); if (B0) { var sq0 = $('sqCard'); if (sq0) sq0.style.display = 'none'; [].forEach.call(B0.querySelectorAll('.epi'), function (d) { if (d.id !== 'fxHunt' && (window.__RE||Object)(/균열 던전|Rift dungeon|Rift Dungeon/).test(d.textContent || '') && d.querySelector('button') && !d.querySelector('[data-hz]')) d.style.display = 'none'; }); } }
    if (rp.classList.contains('hidden')) { if (rp.classList.contains('fx')) { rp.className = rp.className.replace(/\bfx(-\w+)?\b/g, '').trim(); var fh = $('fxHunt'); if (fh) fh.remove(); } FX = null; return; }
    if (!FX || !rp.classList.contains('fx')) return;
    var rh = rp.querySelector('.rh'); if (rh) { var tb = Math.round(rh.getBoundingClientRect().bottom); if (tb > 20 && rp.__fxTop !== tb) { rp.__fxTop = tb; rp.style.setProperty('--fxTop', tb + 'px'); } }
    var T = $('rpgT'); if (T && T.textContent !== FX.t) T.textContent = FX.t;
    var B = $('rpgBody'); if (!B) return;
    stripEmoji(B);
    if (FX.k === 'hunt' || FX.k === 'rift') {
      var sq = $('sqCard'); if (sq) sq.style.display = 'none';
      var rift = [].slice.call(B.querySelectorAll('.epi')).filter(function (d) { return (window.__RE||Object)(/균열 던전|Rift/).test(d.textContent || '') && d.querySelector('button') && d.id !== 'sqCard'; })[0];
      if (FX.k === 'hunt') { if (rift) rift.style.display = 'none'; huntGrid(B); }
      else [].forEach.call(B.children, function (c) { var keep = rift && (c === rift || c.contains(rift)); c.style.display = keep ? '' : 'none'; });
    }
    if (FX.k === 'shop') shopCats(B);
    if (FX.k === 'summon') { sumView(B); pullWin(); }
  };
  // hunting grounds as one screen of picture tiles (Blue Archive stage select): name, level band, field boss, one tag; tap = the zone's own Hunt button
  var huntGrid = function (B) {
    var zones = [].slice.call(B.querySelectorAll('.epi')).filter(function (c) { return c.querySelector('[data-hz]') || (window.__RE||Object)(/클리어 필요|requires|required/).test(c.textContent || ''); });
    if (!zones.length) return;
    var sig = zones.length + ':' + zones.map(function (z) { return (z.textContent || '').length; }).join(',');
    var box = $('fxHunt'); if (box && box.__sig === sig && box.parentNode === B) { box.style.display = ''; [].forEach.call(B.children, function (c) { if (c !== box && c.style.display !== 'none') c.style.display = 'none'; }); return; }
    var top = '', all = [].slice.call(B.querySelectorAll('.epi'));
    var lvC = all.filter(function (c) { return /EXP\s*\d/.test(c.textContent || ''); })[0], evC = all.filter(function (c) { return /우주적 존재|Cosmic/.test(c.textContent || ''); })[0];
    if (lvC) { var m1 = (lvC.textContent.match(/Lv\s*(\d+)/) || [])[1], m2 = lvC.textContent.match(/EXP\s*(\d+)\s*\/\s*(\d+)/); top += '<span class="fh-chip"><b>' + L2('파일럿', 'Pilot') + ' Lv ' + (m1 || '') + '</b>' + (m2 ? '<i class="fh-xp"><em style="width:' + Math.min(100, Math.round(m2[1] / m2[2] * 100)) + '%"></em></i>' : '') + '</span>'; }
    if (evC) { var et = (evC.textContent || '').replace(/^\s*✦\s*/, '').split('·').slice(0, 2).join('·').trim(); top += '<span class="fh-chip ev">' + et + '</span>'; }
    var tiles = zones.map(function (z, i) {
      var hd = z.firstElementChild || z, bg = (hd.getAttribute('style') || '').match(/url\(([^)]+)\)/), nm = (hd.children[0] || {}).textContent || '', lv = (hd.children[1] || {}).textContent || '';
      var boss = ''; var sp = [].slice.call(z.querySelectorAll('span')).filter(function (s) { return (window.__RE||Object)(/필드 보스|Field boss/).test(s.textContent); })[0]; if (sp) boss = sp.textContent.replace(/필드 보스\s*·\s*|Field boss\s*·\s*/, '');
      var btn = z.querySelector('[data-hz]'), lock = !btn, rec = (window.__RE||Object)(/추천|Recommended/).test(z.textContent || ''), low = (window.__RE||Object)(/경험치 크게 감소|reduced EXP/i).test(z.textContent || '');
      var tag = lock ? '<span class="tg lk">' + L2('잠김', 'Locked') + '</span>' : rec ? '<span class="tg rc">' + L2('추천', 'Best') + '</span>' : low ? '<span class="tg lo">' + L2('경험치 적음', 'Low EXP') + '</span>' : '';
      var why = lock ? ((z.textContent.match(/「([^」]+)」/) || [])[1] || '') : '';
      return '<button class="fh-t' + (lock ? ' lock' : '') + (rec ? ' rec' : '') + '" data-i="' + i + '" style="background-image:url(' + (bg ? bg[1] : 'bg/space.jpg') + ')">' + tag + '<span class="lv">' + lv + '</span><b>' + nm + '</b><span class="bs">' + (lock ? L2('필요: ', 'Needs: ') + why : (boss ? L2('보스 ', 'Boss ') + boss : '')) + '</span></button>';
    }).join('');
    if (!box) { box = document.createElement('div'); box.id = 'fxHunt'; }
    box.__sig = sig; var cols = zones.length <= 8 ? 4 : 5;
    box.innerHTML = '<div class="fh-top">' + top + '</div><div class="fh-grid" style="grid-template-columns:repeat(' + cols + ',1fr)">' + tiles + '</div>';
    [].forEach.call(box.querySelectorAll('.fh-t'), function (t) { t.onclick = function () { var z = zones[+t.getAttribute('data-i')], b = z && z.querySelector('[data-hz]'); if (b) b.click(); }; });
    [].forEach.call(B.children, function (c) { if (c !== box) c.style.display = 'none'; });
    if (box.parentNode !== B) B.appendChild(box);
  };
  // no emoji on mode screens: pictographs in labels are removed (the label text stays)
  var EMO = /[\u2600-\u2604\u2606-\u2712\u2717-\u27BF\u2B00-\u2BFF\u25B6\u25C0]\uFE0F?\s?|[\uD83C-\uDBFF][\uDC00-\uDFFF]\uFE0F?\s?/g;
  var stripEmoji = function (root) { var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, L = []; while ((n = tw.nextNode())) { if (EMO.test(n.nodeValue)) L.push(n); EMO.lastIndex = 0; } L.forEach(function (t) { t.nodeValue = t.nodeValue.replace(EMO, ''); }); };
  // shop: category rail on the left (packages / crystals / exchange / supply boxes), one category on screen at a time
  // summon: banner rail on the left, ONE big banner (art, rates, 1x / 10x) on the right - like the gacha screens of HSR / NIKKE
  var SUMC = 0, SUMART = { prem: 'sanctum', mech: 'hangar', link: 'temple', gear: 'fire', skill: 'gate' };
  var sumCats = function (B) {
    var ban = B.querySelector('.ban'); if (!ban) return; var bs = [].slice.call(ban.children); if (!bs.length) return; if (SUMC >= bs.length) SUMC = 0;
    var rail = $('fxSum'); if (!rail || rail.parentNode !== B) { rail = document.createElement('div'); rail.id = 'fxSum'; B.appendChild(rail); rail.__h = ''; }
    var hh = bs.map(function (b, i) { var t = (b.querySelector('h3') || b).textContent.trim(); return '<button data-i="' + i + '"' + (i === SUMC ? ' class="on"' : '') + '>' + t + '</button>'; }).join('');
    if (rail.__h !== hh) { rail.__h = hh; rail.innerHTML = hh; [].forEach.call(rail.querySelectorAll('button'), function (b) { b.onclick = function () { SUMC = +b.getAttribute('data-i'); sumCats(B); }; }); }
    bs.forEach(function (b, i) { b.classList.toggle('fxOn', i === SUMC); var p = b.querySelector('[data-p]'), k = p ? p.getAttribute('data-p') : ''; var art = SUMART[k] || 'space'; if (b.__art !== art) { b.__art = art; b.style.setProperty('--art', 'url(bg/' + art + '.jpg)'); } });
  };

  // v4.67 packages: our own product cards (user: the package view must be clean on phone / tablet / PC). Full-body art on the left
  // with a lit backdrop (never cropped), name, short contents, price and the real buy button on the right. Long text is shortened.
  var pkgView = function (B, hg) {
    var src = [].slice.call(hg.querySelectorAll('[data-cat="pkg"]'));
    var box = $('fxPkg'); if (!box || box.parentNode !== B) { box = document.createElement('div'); box.id = 'fxPkg'; B.appendChild(box); box.__sig = ''; }
    var sig = src.map(function (e) { return (e.textContent || '').length; }).join(',');
    if (box.__sig === sig) return; box.__sig = sig;
    var cards = src.map(function (e, i) {
      var img = e.querySelector('img'), im = img ? img.getAttribute('src') : '';
      var divs = [].slice.call(e.querySelectorAll('div,span,b'));
      var shortest = function (arr) { return arr.sort(function (a, b) { return (a.textContent || '').length - (b.textContent || '').length; })[0]; };
      var tag = (shortest(divs.filter(function (d) { return (window.__RE||Object)(/한정|Limited|limited/).test(d.textContent || '') && (d.textContent || '').length < 24; })) || {}).textContent || '';
      var ttl = (divs.filter(function (d) { var s = d.getAttribute('style') || ''; return /font-size:\s*(2\d|1[89])px/.test(s) && (d.textContent || '').length < 30; })[0] || {}).textContent || '';
      var price = (divs.filter(function (d) { return /^\s*(₩[\d,]+|\$\d+\.\d\d)\s*$/.test(d.textContent || ''); })[0] || {}).textContent || '';
      var items = [].slice.call(e.querySelectorAll('li')).map(function (l) { return (l.textContent || '').trim(); });
      if (!items.length) { var sm = e.querySelector('.small'); var t = sm ? sm.textContent : ''; items = t.split(/\.\s+|\.$|\n/).map(function (x) { return x.trim().replace(/\.$/, ''); }).filter(function (x) { return x && !/무료로 얻는 길/.test(x); }).slice(0, 3); }
      var free = ''; var sm2 = e.querySelector('.small'); if (sm2 && /무료로 얻는 길[^.]*/.test(sm2.textContent)) free = sm2.textContent.match(/무료로 얻는 길[^.]*/)[0];
      var legal = (e.querySelector('small') || {}).textContent || '';
      var btn = e.querySelector('button'), state = '';
      if (!btn) { var own = shortest(divs.filter(function (d) { return (window.__RE||Object)(/보유 중|owned|Owned/).test(d.textContent || '') && (d.textContent || '').length < 14; })); var cond = shortest(divs.filter(function (d) { return /이하|only|구매할 수/.test(d.textContent || '') && (d.textContent || '').length < 50 && !d.querySelector('li'); })); state = own ? own.textContent.replace(/[✓✔]\s*/, '') : cond ? cond.textContent : ''; }
      var col = i === 0 ? '#ff5a6e' : '#ff9b40';
      return '<div class="kC" data-i="' + i + '" style="--c:' + col + '"><div class="kA"><img alt="" src="' + im + '"><span class="kG">' + tag + '</span></div><div class="kI"><b class="kT">' + ttl + '</b><ul>' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + (free ? '<div class="kF">' + free + '</div>' : '') +
        '<div class="kB"><span class="kP">' + price + '</span>' + (btn ? '<button class="kBuy">' + (btn.textContent || L2('구매하기', 'Buy')).trim() + '</button>' : '<span class="kS">' + state + '</span>') + '</div>' + (legal ? '<div class="kL">' + legal + '</div>' : '') + '</div></div>';
    }).join('');
    box.innerHTML = cards;
    [].forEach.call(box.querySelectorAll('.kC'), function (c) { var i = +c.getAttribute('data-i'), b = c.querySelector('.kBuy'); if (b) b.onclick = function () { var ob = src[i].querySelector('button'); if (ob) ob.click(); }; var im = c.querySelector('.kA img'); if (/saber_red/.test(im.src) && window.__frHero) { try { window.__frHero('mech3', function (u) { im.src = u; }); } catch (e) { } } });
  };

  // v4.70 summon: our own gacha screen (user: the summon screen was concept level). Banner rail, ONE big banner with featured art,
  // rates, pity bars and weekly count, 1x / 10x at a fixed place; pull results open in their own centred window.
  var SUMI = 0;
  var KK = function (ko, en) { return { ko: ko, en: en }; };
  var SUMMETA = {
    prem: { c: '#ffd166', sub: KK('신화 · 전설 기체 확률 상승 배너', 'Rate-up banner for Mythic & Legendary frames'), hero: 'fed_myth_libertas', tag: KK('한정', 'LIMITED') },
    mech: { c: '#7df9ff', sub: KK('기동전사 부품과 설계도', 'Frame parts and blueprints'), hero: 'fed_leg_orion', tag: KK('상시', 'STANDARD') },
    link: { c: '#ff9bf0', sub: KK('링크 안드로이드 동료', 'Link android companions'), img: 'models/vn/sera_base.webp', tag: KK('상시', 'STANDARD') },
    gear: { c: '#ff9b40', sub: KK('무기 · 방패 · 날개 · 미사일 · 드론', 'Weapons · shields · wings · missiles · drones'), hero: 'm_striker', tag: KK('상시', 'STANDARD') },
    skill: { c: '#c58cff', sub: KK('궁극 · 링크 특수 · 정신 기술', 'Ultimate · link · psychic skills'), img: 'models/thumbs/u_starswarm.jpg', round: 1, tag: KK('상시', 'STANDARD') }
  };
  var HEROC = {};
  var sumView = function (B) {
    var ban = B.querySelector('.ban'); if (!ban) return; var bs = [].slice.call(ban.children); if (!bs.length) return; if (SUMI >= bs.length) SUMI = 0;
    var box = $('fxSum2'); if (!box || box.parentNode !== B) { box = document.createElement('div'); box.id = 'fxSum2'; B.appendChild(box); box.__sig = ''; }
    var data = bs.map(function (b) { var t = (b.querySelector('h3') || b).textContent.trim(), sm = (b.querySelector('.small') || {}).textContent || '', pe = b.querySelector('[data-p]'), p = pe ? pe.getAttribute('data-p') : '';
      var m = function (re) { var x = sm.match(re); return x ? [+x[1], +x[2]] : null; };
      return { t: t, p: p, rates: sm.split('·').filter(function (x) { return /%/.test(x); }).map(function (x) { return x.trim(); }).join(' · '), pity: m(/천장 (\d+)\s*\/\s*(\d+)/), myth: m(/신화 확정 (\d+)\s*\/\s*(\d+)/), week: m(/이번 주 (\d+)\s*\/\s*(\d+)/), btns: [].slice.call(b.querySelectorAll('[data-p]')).map(function (x) { return { n: x.getAttribute('data-n'), h: x.innerHTML.replace(/^\s*\d+회\s*/, '') }; }) }; });
    var top = B.firstElementChild, smalls = top ? top.querySelectorAll('.small') : [], bal = smalls.length > 1 ? smalls[1].innerHTML : '';
    var sig = SUMI + '|' + JSON.stringify(data) + bal; if (box.__sig === sig) return; box.__sig = sig;
    var d = data[SUMI], M = SUMMETA[d.p] || SUMMETA.mech;
    var bar = function (lab, v) { if (!v) return ''; var pc = Math.min(100, Math.round(v[0] / v[1] * 100)); return '<div class="sbar"><span>' + lab + '</span><i><em style="width:' + pc + '%"></em></i><b>' + v[0] + ' / ' + v[1] + '</b></div>'; };
    box.innerHTML = '<div class="sr">' + data.map(function (x, i) { var mm = SUMMETA[x.p] || SUMMETA.mech; return '<button data-i="' + i + '" style="--c:' + mm.c + '"' + (i === SUMI ? ' class="on"' : '') + '><small>' + tx(mm.tag) + '</small>' + x.t + '</button>'; }).join('') + '</div>' +
      '<div class="sb" style="--c:' + M.c + '"><div class="art' + (M.round ? ' rd' : '') + '"><img alt="" id="sbImg"' + (M.img ? ' src="' + M.img + '"' : '') + '></div>' +
      '<div class="si"><span class="stg">' + tx(M.tag) + '</span><b class="stt">' + d.t + '</b><div class="ssb">' + tx(M.sub) + '</div>' + (d.rates ? '<div class="srt">' + d.rates + '</div>' : '') +
      '<div class="sbars">' + bar(L2('천장', 'Pity'), d.pity) + bar(L2('신화 확정', 'Mythic'), d.myth) + bar(L2('이번 주', 'This week'), d.week) + '</div></div>' +
      '<div class="sact"><button class="sodds">' + L2('확률표', 'Rates') + '</button>' + d.btns.map(function (x) { return '<button class="spull' + (x.n === '10' ? ' ten' : '') + '" data-n="' + x.n + '"><small>' + (x.n === '10' ? L2('10회 소환', 'Summon x10') : L2('1회 소환', 'Summon x1')) + '</small><b>' + x.h + '</b></button>'; }).join('') + '</div></div>';
    [].forEach.call(box.querySelectorAll('.sr button'), function (b) { b.onclick = function () { SUMI = +b.getAttribute('data-i'); sumView(B); }; });
    [].forEach.call(box.querySelectorAll('.spull'), function (b) { b.onclick = function () { var o = bs[SUMI].querySelector('[data-n="' + b.getAttribute('data-n') + '"]'); if (o) o.click(); setTimeout(function () { box.__sig = ''; sumView(B); }, 300); }; });
    var ob = $('oddsBtn'), sb = box.querySelector('.sodds'); if (sb) { if (ob) sb.onclick = function () { ob.click(); }; else sb.remove(); }
    var im = box.querySelector('#sbImg'); if (M.hero && window.__frHero) { if (HEROC[M.hero]) im.src = HEROC[M.hero]; else try { window.__frHero(M.hero, function (u) { HEROC[M.hero] = u; if (im.isConnected) im.src = u; }); } catch (e) { } }
  };
  var pullWin = function () {
    var pr = $('pullRes'), rp = $('rpg'), x = $('pullX'); var open = pr && rp && rp.classList.contains('fx-summon') && pr.children.length > 0;
    if (open && !x) { x = document.createElement('button'); x.id = 'pullX'; x.textContent = L2('확인', 'OK'); x.onclick = function () { var p = $('pullRes'); if (p) p.innerHTML = ''; x.remove(); }; document.body.appendChild(x); }
    if (!open && x) x.remove();
  };
  var SHOPC = 'pkg';
  var shopCats = function (B) {
    var hg = B.querySelector('.hg'); if (!hg) return;
    var secs = [].slice.call(hg.querySelectorAll('.epi, h3'));
    secs.forEach(function (e) { if (e.__cat) return; var t = e.textContent || '';
      e.__cat = /초심자|초보자|패키지|세트/.test(t) ? 'pkg' : /교환소|Exchange/.test(t) ? 'ex' : /크리스탈 \d+개|Crystals? x?\d+/.test(t) ? 'gem' : /보급 상자|supply/i.test(t) ? 'box' : 'note'; e.setAttribute('data-cat', e.__cat); });
    var cats = [['pkg', L2('추천 패키지', 'Packages')], ['res', L2('재화 · 보급', 'Currency · supply')]].filter(function (c) { return secs.some(function (e) { return c[0] === 'pkg' ? e.__cat === 'pkg' : /gem|ex|box/.test(e.__cat); }); });
    if (!cats.some(function (c) { return c[0] === SHOPC; }) && cats.length) SHOPC = cats[0][0];
    var rail = $('fxShop'); if (!rail || rail.parentNode !== B) { rail = document.createElement('div'); rail.id = 'fxShop'; B.appendChild(rail); rail.__h = ''; }
    var hh = cats.map(function (c) { return '<button data-c="' + c[0] + '"' + (c[0] === SHOPC ? ' class="on"' : '') + '>' + c[1] + '</button>'; }).join('');
    if (rail.__h !== hh) { rail.__h = hh; rail.innerHTML = hh; [].forEach.call(rail.querySelectorAll('button'), function (b) { b.onclick = function () { SHOPC = b.getAttribute('data-c'); shopCats(B); }; }); }
    secs.forEach(function (e) { var on = SHOPC === 'pkg' ? e.__cat === 'pkg' : e.__cat !== 'pkg'; e.classList.toggle('fxOn', on); });
    hg.setAttribute('data-c', SHOPC);
    hg.classList.toggle('pkHide', SHOPC === 'pkg');
    if (SHOPC === 'pkg') { pkgView(B, hg); var pv = $('fxPkg'); if (pv) pv.style.display = ''; } else { hg.style.display = ''; var pv2 = $('fxPkg'); if (pv2) pv2.style.display = 'none'; }
    [].forEach.call(hg.querySelectorAll('[data-cat="pkg"] img'), function (im) { if (im.__hero || !/saber_red/.test(im.src) || !window.__frHero) return; im.__hero = 1; try { window.__frHero('mech3', function (u) { im.src = u; im.style.setProperty('object-fit', 'contain', 'important'); im.style.setProperty('object-position', '50% 100%', 'important'); }); } catch (e) { } });
  };
  setInterval(tick, 250);
  document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('#rpgBack'); var rp = $('rpg'); if (b && rp && rp.classList.contains('fx')) setTimeout(function () { var m = $('menu'); if (m && !m.classList.contains('hidden')) open(); }, 120); }, true);
  // v4.75 the old instant-battle button opens the planet fronts in focus mode (one screen) instead of the long expedition list
  document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('#mSolo'); if (b && window.__sortieGo) { e.stopImmediatePropagation(); e.preventDefault(); var m = $('menu'); if (m) m.classList.add('hidden'); window.__sortieGo('front'); } }, true);
  var GO = {
    story: function () { rpgTab('map'); },
    front: function () { var s = status(); focus('front', L2('행성 전선 · 해방 ', 'Planet Fronts · liberated ') + s.lib + ' / 8'); },
    chal: function () { var s = status(); focus('chal', L2('도전 던전 · 최고 ', 'Challenge · best ') + s.chal + L2('층', 'F')); },
    hunt: function () { focus('hunt', L2('사냥터', 'Hunting grounds')); },
    rift: function () { focus('rift', L2('균열 던전', 'Rift Dungeon')); },
    shop: function () { focus('shop', L2('상점', 'Shop')); },
    summon: function () { focus('summon', L2('소환', 'Summon')); },
    squad: function () { var b = $('mSq'); if (b) b.click(); },
    arena: function () { var b = $('mArena'); if (b) b.click(); },
    online: function () { var b = $('mOnline'); if (b) b.click(); },
    duel: function () { var b = $('mDuel'); if (b) b.click(); }
  };
  // ---------------------------------------------------------------- style
  var css = function () {
    if ($('hubCss')) return; var s = document.createElement('style'); s.id = 'hubCss';
    s.textContent =
      '#hub{position:fixed;inset:0;z-index:8800;color:#eef3fb;overflow:hidden;box-sizing:border-box;background:linear-gradient(180deg,rgba(4,7,14,.82),rgba(4,7,14,.9)),url(bg/space.jpg) center/cover #05080f;' +
      'padding:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));' +
      'display:grid;grid-template-rows:clamp(38px,8vh,56px) minmax(0,1.32fr) minmax(0,1fr);gap:clamp(8px,1.6vh,14px);animation:hubIn .25s ease}' +
      '@keyframes hubIn{from{opacity:0;transform:scale(1.02)}to{opacity:1;transform:none}}' +
      '#hub *{box-sizing:border-box}#hub svg{width:100%;height:100%}' +
      '#hub .hb-top{display:flex;align-items:center;gap:12px}' +
      '#hub .hb-ib{all:unset;box-sizing:border-box;cursor:pointer;width:clamp(34px,7vh,44px);height:clamp(34px,7vh,44px);padding:9px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(10,16,30,.6);color:#eef3fb}#hub .hb-ib:hover{color:#ffd166;border-color:#ffd166}' +
      '#hub .hb-tt small{display:block;font-size:clamp(9px,1.7vh,11px);letter-spacing:.32em;color:#c9a54e;font-weight:800}#hub .hb-tt b{font-size:clamp(17px,3.8vh,26px);font-weight:900;letter-spacing:.06em}' +
      '#hub .hb-row{display:grid;gap:clamp(8px,1.2vw,14px);min-height:0}#hub .hb-big{grid-template-columns:1.45fr 1fr}#hub .hb-sm{grid-template-columns:repeat(3,1fr)}' +
      '#hub .hc{all:unset;box-sizing:border-box;cursor:pointer;position:relative;overflow:hidden;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:#0b1224 center/cover no-repeat;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(8px,2vh,18px) clamp(10px,1.4vw,20px);transition:transform .15s,border-color .15s;box-shadow:0 8px 24px rgba(0,0,0,.35)}' +
      '#hub .hc:before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(4,8,18,.94) 0%,rgba(4,8,18,.55) 45%,rgba(4,8,18,.08) 100%)}' +
      '#hub .hc:after{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--ac,#ffd166)}' +
      '#hub .hc:hover{transform:translateY(-2px);border-color:var(--ac,#ffd166)}' +
      '#hub .hc>*{position:relative}' +
      '#hub .hc .ic{position:absolute;top:clamp(8px,2vh,16px);left:clamp(10px,1.4vw,20px);width:clamp(26px,6vh,36px);height:clamp(26px,6vh,36px);padding:6px;border-radius:10px;background:rgba(4,8,18,.6);border:1px solid rgba(255,255,255,.16);color:var(--ac,#ffd166)}' +
      '#hub .hc .tag{position:absolute;top:clamp(8px,2vh,16px);right:clamp(10px,1.4vw,20px);font-size:clamp(10px,2.1vh,12px);font-weight:800;padding:3px 9px;border-radius:99px;background:rgba(4,8,18,.7);border:1px solid var(--ac,#ffd166);color:var(--ac,#ffd166)}' +
      '#hub .hc small{font-size:clamp(9px,1.8vh,11px);letter-spacing:.24em;color:var(--ac,#ffd166);font-weight:800}' +
      '#hub .hc b{font-size:clamp(15px,3.6vh,24px);font-weight:900;line-height:1.15;text-shadow:0 2px 10px rgba(0,0,0,.7)}#hub .hb-big .hc b{font-size:clamp(20px,5.6vh,38px)}' +
      '#hub .hc span.st{font-size:clamp(11px,2.4vh,14px);color:#cfd8ea;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#hub .hc .go{position:absolute;right:clamp(10px,1.4vw,20px);bottom:clamp(8px,2vh,18px);display:flex;align-items:center;gap:6px;font-size:clamp(12px,2.8vh,16px);font-weight:900;color:#1a1204;background:linear-gradient(180deg,#ffe08a,#e0b04a);padding:clamp(5px,1.4vh,10px) clamp(10px,1.2vw,18px);border-radius:10px}#hub .hc .go i{width:16px;height:16px;display:block}' +
      '#hub .hc .mech{position:absolute;right:16%;bottom:0;height:100%;max-width:40%;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6));pointer-events:none;opacity:0;transition:opacity .5s}' +
      '#hub .hc .mech.on{opacity:1}' +
      '#hub .hb-big .hc.story .txt{max-width:56%}#hub .hc.story .go{z-index:1}' +
      '#hub .hb-pv{position:absolute;inset:0;z-index:2;background:rgba(3,6,12,.78);display:none;align-items:center;justify-content:center;padding:4vh 4vw}#hub .hb-pv.on{display:flex}' +
      '#hub .hb-pv .box{width:min(980px,100%);height:min(70vh,420px);display:grid;grid-template-rows:auto 1fr;gap:12px}' +
      '#hub .hb-pv .hd{display:flex;align-items:center;justify-content:space-between}#hub .hb-pv .hd b{font-size:clamp(16px,3.6vh,22px);font-weight:900}' +
      '#hub .hb-pv .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;min-height:0}' +
      '#rpg.fx #rpgTabs,#rpg.fx #rpgDaily,#rpg.fx #rpgM,#rpg.fx #rpgLang{display:none!important}body #rpg.fx #rpgBody{left:0!important}' +
      'body #rpg.fx .panel{position:fixed!important;inset:0!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important;border-radius:0!important}body #rpg.fx #rpgBody{position:fixed!important;left:0!important;right:0!important;top:var(--fxTop,52px)!important;bottom:0!important;max-height:none!important;margin:0!important}' +
      'body #rpg.fx-hunt #rpgBody{overflow:hidden!important}' +
      'body #rpg.fx-summon #rpgBody{display:block!important}#rpg.fx-summon #rpgBody>*:not(#fxSum2):not(#pullRes){display:none!important}#rpg.fx-summon #pullRes:empty{display:none!important}' +
      '#fxSum2{position:absolute;top:clamp(6px,1.6vh,12px);bottom:max(clamp(12px,3.4vh,22px),env(safe-area-inset-bottom));left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));display:grid;grid-template-columns:clamp(118px,15vw,190px) minmax(0,1fr);gap:clamp(8px,1.4vw,14px)}' +
      '#fxSum2 .sr{display:flex;flex-direction:column;gap:6px;min-height:0}#fxSum2 .sr button{all:unset;box-sizing:border-box;cursor:pointer;padding:clamp(6px,1.6vh,11px) 12px;border-radius:11px;font-weight:800;font-size:clamp(11px,2.5vh,14px);line-height:1.25;color:#cfd8ea;border:1px solid rgba(255,255,255,.1);background:rgba(10,16,30,.6);position:relative;word-break:keep-all}#fxSum2 .sr button small{display:block;font-size:clamp(9px,1.9vh,10.5px);letter-spacing:.14em;color:var(--c);opacity:.85}' +
      '#fxSum2 .sr button.on{color:#fff;border-color:var(--c);background:linear-gradient(90deg,color-mix(in srgb,var(--c) 22%,transparent),rgba(10,16,30,.6));box-shadow:0 0 16px color-mix(in srgb,var(--c) 25%,transparent)}' +
      '#fxSum2 .sb{position:relative;min-height:0;border-radius:18px;overflow:hidden;border:1px solid color-mix(in srgb,var(--c) 50%,transparent);background:radial-gradient(ellipse at 72% 85%,color-mix(in srgb,var(--c) 32%,transparent),transparent 55%),radial-gradient(ellipse at 70% 40%,rgba(90,150,255,.22),transparent 62%),repeating-linear-gradient(90deg,rgba(140,180,255,.045) 0 1px,transparent 1px 30px),repeating-linear-gradient(0deg,rgba(140,180,255,.045) 0 1px,transparent 1px 30px),linear-gradient(120deg,#0a1020 0%,#111a33 55%,#0a0f1e 100%);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,46%);grid-template-rows:minmax(0,1fr) auto}' +
      '#fxSum2 .art{grid-column:2;grid-row:1 / span 2;position:relative;min-height:0}#fxSum2 .art img{position:absolute;left:0;top:2%;width:98%;height:98%;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 10px 24px rgba(0,0,0,.6)) drop-shadow(0 0 24px color-mix(in srgb,var(--c) 30%,transparent))}' +
      '#fxSum2 .art.rd img{left:12%;top:12%;width:76%;height:76%;object-fit:cover;object-position:50% 50%;border-radius:50%;border:3px solid var(--c);box-shadow:0 0 40px var(--c)}' +
      '#fxSum2 .si{grid-column:1;grid-row:1;min-width:0;min-height:0;display:flex;flex-direction:column;gap:clamp(4px,1vh,8px);padding:clamp(12px,3vh,26px) 0 0 clamp(14px,2vw,26px);position:relative;z-index:1}' +
      '#fxSum2 .stg{align-self:flex-start;font-size:clamp(10px,2.1vh,12px);font-weight:900;letter-spacing:.14em;padding:3px 10px;border-radius:6px;background:var(--c);color:#111}' +
      '#fxSum2 .stt{font-size:clamp(22px,6vh,40px);font-weight:900;line-height:1.1;text-shadow:0 2px 14px rgba(0,0,0,.6);word-break:keep-all}#fxSum2 .ssb{font-size:clamp(11px,2.5vh,14px);color:#cfd8ea}#fxSum2 .srt{align-self:flex-start;font-size:clamp(10px,2.3vh,13px);font-weight:800;color:var(--c);padding:3px 10px;border-radius:99px;border:1px solid color-mix(in srgb,var(--c) 60%,transparent);background:rgba(5,8,15,.6)}' +
      '#fxSum2 .sbars{display:flex;flex-direction:column;gap:clamp(3px,.9vh,7px);margin-top:auto;max-width:360px}#fxSum2 .sbar{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;font-size:clamp(10px,2.2vh,12px);color:#b7c3da}#fxSum2 .sbar i{height:6px;border-radius:6px;background:rgba(255,255,255,.1);overflow:hidden}#fxSum2 .sbar em{display:block;height:100%;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 70%,#fff),var(--c))}#fxSum2 .sbar b{font:800 clamp(10px,2.2vh,12px) Rajdhani,sans-serif;color:#fff}' +
      '#fxSum2 .sact{grid-column:1;grid-row:2;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:clamp(8px,2vh,16px) 0 clamp(10px,2.4vh,20px) clamp(14px,2vw,26px);position:relative;z-index:1}' +
      '#fxSum2 .sodds{all:unset;cursor:pointer;font-size:clamp(10px,2.2vh,12px);font-weight:800;color:#cfd8ea;padding:6px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.2)}#fxSum2 .sbal{font:800 clamp(11px,2.4vh,13px) Rajdhani,"Noto Sans KR",sans-serif;color:#ffd166}' +
      '#fxSum2 .spull{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:clamp(96px,13vw,150px);padding:clamp(5px,1.3vh,9px) 14px;border-radius:12px;background:linear-gradient(180deg,#f2f6fb,#aab8cc);color:#0a1322}#fxSum2 .spull small{font-size:clamp(10px,2.1vh,11.5px);font-weight:800;opacity:.75}#fxSum2 .spull b{font:900 clamp(14px,3.4vh,19px) Rajdhani,"Noto Sans KR",sans-serif;display:flex;align-items:center;gap:4px}#fxSum2 .spull.ten{background:linear-gradient(180deg,#ffe08a,#e0b04a);color:#1a1204}' +
      '@media (max-aspect-ratio:4/3){#fxSum2{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}#fxSum2 .sr{flex-direction:row;flex-wrap:wrap}#fxSum2 .sr button{flex:1 1 30%}#fxSum2 .sb{grid-template-columns:minmax(0,1fr) minmax(0,52%)}}' +
      '#rpg.fx-summon #pullRes:not(:empty){position:fixed!important;inset:0!important;z-index:60;display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(150px,18vw),1fr));align-content:center;justify-content:center;gap:10px;padding:10vh 6vw 14vh;background:radial-gradient(ellipse at 50% 40%,rgba(60,90,160,.35),transparent 60%),rgba(3,6,12,.95);margin:0!important}' +
      '#rpg.fx-summon #pullRes .cd{animation:pullIn .45s ease both;min-height:0}#rpg.fx-summon #pullRes .cd img{background:radial-gradient(ellipse at 50% 80%,rgba(255,186,90,.25),transparent 60%),#0b1121}@keyframes pullIn{from{opacity:0;transform:translateY(14px) scale(.92)}to{opacity:1;transform:none}}' +
      '#pullX{position:fixed;left:50%;bottom:4vh;transform:translateX(-50%);z-index:9999;padding:12px 44px;border-radius:12px;border:0;font-weight:900;font-size:16px;color:#1a1204;background:linear-gradient(180deg,#ffe08a,#e0b04a);cursor:pointer}' +
      'body #rpg.fx-summon #rpgBody{overflow:hidden!important;display:grid!important;grid-template-columns:clamp(110px,14vw,180px) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:clamp(6px,1.4vh,12px) clamp(10px,1.4vw,16px);padding:clamp(6px,1.6vh,12px) max(12px,env(safe-area-inset-right)) max(clamp(14px,4vh,24px),env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))!important}' +
      '#rpg.fx-summon #rpgBody>div:first-child{grid-column:2;grid-row:1;margin:0!important}#rpg.fx-summon #fxSum{grid-column:1;grid-row:1 / span 2;display:flex;flex-direction:column;gap:6px;order:-1}' +
      '#fxSum button{all:unset;box-sizing:border-box;cursor:pointer;padding:clamp(7px,2vh,13px) 12px;border-radius:10px;font-weight:800;font-size:clamp(11px,2.6vh,14px);color:#9fb0cc;border:1px solid transparent;position:relative}#fxSum button.on{color:#fff;background:linear-gradient(90deg,rgba(255,209,102,.16),rgba(255,209,102,.03));border-color:rgba(255,209,102,.35)}#fxSum button.on:before{content:"";position:absolute;left:-1px;top:22%;bottom:22%;width:3px;border-radius:3px;background:#ffd166}' +
      '#rpg.fx-summon .ban{grid-column:2;grid-row:2;display:block!important;min-height:0;margin:0!important}#rpg.fx-summon .ban>.bn:not(.fxOn){display:none!important}' +
      '#rpg.fx-summon .ban>.bn.fxOn{height:100%;margin:0!important;box-sizing:border-box;border-radius:16px;display:flex!important;flex-direction:column;justify-content:flex-end;gap:clamp(4px,1.2vh,10px);padding:clamp(12px,3vh,26px) clamp(14px,2vw,28px)!important;background:linear-gradient(90deg,rgba(5,8,15,.92) 0%,rgba(5,8,15,.55) 55%,rgba(5,8,15,.2) 100%),var(--art) center/cover!important;border:1px solid rgba(255,209,102,.35)!important}' +
      '#rpg.fx-summon .ban>.bn.fxOn h3{font-size:clamp(20px,5.4vh,34px)!important;letter-spacing:.04em!important;margin:0!important}#rpg.fx-summon .ban>.bn.fxOn h3:after{display:none!important}#rpg.fx-summon .ban>.bn.fxOn .small{font-size:clamp(11px,2.6vh,14px)!important;max-width:60%;line-height:1.5}' +
      '#rpg.fx-summon .ban>.bn.fxOn>div:last-child{display:flex;gap:10px;justify-content:flex-end;flex-wrap:nowrap}#rpg.fx-summon .ban>.bn.fxOn button{flex:0 0 auto!important;width:auto!important;padding:clamp(8px,2.4vh,14px) clamp(16px,2.4vw,30px)!important;font-size:clamp(13px,3.2vh,18px)!important;min-width:clamp(110px,14vw,170px)}' +
      'body #rpg.fx-shop #rpgBody{overflow:hidden!important;padding:clamp(6px,1.6vh,12px) max(12px,env(safe-area-inset-right)) max(clamp(14px,4vh,24px),env(safe-area-inset-bottom)) calc(clamp(96px,11vw,150px) + 26px)!important}' +
      '#fxShop{position:absolute;left:max(12px,env(safe-area-inset-left));top:clamp(6px,1.6vh,12px);bottom:max(clamp(14px,4vh,24px),env(safe-area-inset-bottom));width:clamp(96px,11vw,150px);display:flex;flex-direction:column;gap:6px}' +
      '#fxShop button{all:unset;box-sizing:border-box;cursor:pointer;padding:clamp(8px,2.2vh,14px) 12px;border-radius:10px;font-weight:800;font-size:clamp(12px,2.8vh,15px);color:#9fb0cc;border:1px solid transparent;position:relative}#fxShop button.on{color:#fff;background:linear-gradient(90deg,rgba(255,209,102,.16),rgba(255,209,102,.03));border-color:rgba(255,209,102,.35)}#fxShop button.on:before{content:"";position:absolute;left:-1px;top:22%;bottom:22%;width:3px;border-radius:3px;background:#ffd166}' +
      '#rpg.fx-shop .hg{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(0,auto);align-content:start;gap:clamp(6px,1.4vh,12px);height:100%;margin:0!important;max-width:none!important}#rpg.fx-shop .hg>div{display:contents!important}' +
      '#rpg.fx-shop .hg [data-cat]:not(.fxOn){display:none!important}#rpg.fx-shop .hg [data-cat]{margin:0!important}#rpg.fx-shop .hg h3[data-cat]{display:none!important}' +
      '#fxPkg{position:absolute;top:clamp(6px,1.6vh,12px);bottom:max(clamp(14px,4vh,24px),env(safe-area-inset-bottom));right:max(12px,env(safe-area-inset-right));left:calc(clamp(96px,11vw,150px) + 26px);display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));grid-auto-rows:minmax(0,1fr);gap:clamp(8px,1.4vw,16px)}' +
      '#fxPkg .kC{min-height:0;display:grid;grid-template-columns:minmax(0,40%) minmax(0,1fr);border-radius:16px;overflow:hidden;background:linear-gradient(135deg,rgba(18,26,46,.96),rgba(8,12,24,.96));border:1px solid color-mix(in srgb,var(--c) 55%,transparent);box-shadow:0 0 24px color-mix(in srgb,var(--c) 18%,transparent)}' +
      '#fxPkg .kA{position:relative;min-height:0;background:radial-gradient(ellipse at 50% 88%,color-mix(in srgb,var(--c) 45%,transparent),transparent 58%),radial-gradient(ellipse at 50% 92%,rgba(255,186,90,.30),transparent 52%),radial-gradient(ellipse at 50% 35%,rgba(90,150,255,.22),transparent 68%),repeating-linear-gradient(90deg,rgba(140,180,255,.05) 0 1px,transparent 1px 28px),repeating-linear-gradient(0deg,rgba(140,180,255,.05) 0 1px,transparent 1px 28px),linear-gradient(180deg,#17223c 0%,#0b1121 72%,#070b16 100%)}' +
      '#fxPkg .kA img{position:absolute;inset:6% 4% 0 4%;width:92%;height:94%;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 8px 16px rgba(0,0,0,.6))}' +
      '#fxPkg .kG{position:absolute;left:8px;top:8px;font-size:clamp(10px,2.2vh,12px);font-weight:900;padding:3px 9px;border-radius:7px;background:var(--c);color:#fff;max-width:calc(100% - 16px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#fxPkg .kI{min-width:0;min-height:0;display:flex;flex-direction:column;gap:clamp(4px,1vh,8px);padding:clamp(10px,2.2vh,18px) clamp(10px,1.4vw,18px)}' +
      '#fxPkg .kT{font-size:clamp(15px,3.6vh,22px);font-weight:900;line-height:1.2;word-break:keep-all}' +
      '#fxPkg ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:clamp(2px,.7vh,5px);min-height:0;overflow:hidden}#fxPkg li{position:relative;padding-left:14px;font-size:clamp(11px,2.4vh,13.5px);line-height:1.35;color:#d7e0f0;word-break:keep-all}#fxPkg li:before{content:"";position:absolute;left:2px;top:.5em;width:6px;height:6px;border-radius:2px;transform:rotate(45deg);background:var(--c)}' +
      '#fxPkg .kF{font-size:clamp(10px,2.2vh,12px);color:#7dffb0}' +
      '#fxPkg .kB{margin-top:auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap}#fxPkg .kP{font:900 clamp(20px,5vh,30px) Rajdhani,"Noto Sans KR",sans-serif;color:#ffd166}' +
      '#fxPkg .kBuy{all:unset;box-sizing:border-box;cursor:pointer;margin-left:auto;padding:clamp(7px,1.8vh,11px) clamp(14px,2vw,24px);border-radius:10px;font-weight:900;font-size:clamp(13px,3vh,16px);color:#1a1204;background:linear-gradient(180deg,#ffe08a,#e0b04a)}' +
      '#fxPkg .kS{margin-left:auto;font-size:clamp(10px,2.2vh,12px);font-weight:800;padding:4px 10px;border-radius:99px;border:1px solid rgba(255,255,255,.2);color:#cfd8ea;max-width:60%;text-align:center}' +
      '#fxPkg .kL{font-size:clamp(9px,1.9vh,10.5px);color:#8a96ad;line-height:1.35}' +
      '#rpg.fx-shop .hg.pkHide{display:none!important}#rpg.fx-shop .hg[data-c="pkg"]{grid-template-rows:minmax(0,1fr)}#rpg.fx-shop .hg [data-cat="pkg"]{height:100%;min-height:0;overflow:hidden;display:grid!important;grid-template-columns:38% minmax(0,1fr);gap:10px;padding:clamp(8px,2vh,14px)!important;font-size:clamp(10px,2.3vh,13px)}' +
      '#rpg.fx-shop [data-cat="pkg"] *{line-height:1.35}#rpg.fx-shop [data-cat="pkg"] img{width:100%!important;height:100%!important;max-height:100%!important;object-fit:cover!important;object-position:50% 22%!important;position:static!important;background:none!important;border-radius:10px}#rpg.fx-shop [data-cat="pkg"] *{word-break:keep-all;overflow-wrap:anywhere}#rpg.fx-shop [data-cat="pkg"] div[style*="font-size"]{font-size:clamp(14px,2.6vw,22px)!important}' +
      '#rpg.fx-shop [data-cat="pkg"]>div:only-child{grid-column:1/-1;display:grid!important;grid-template-columns:38% minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:6px 10px;min-height:0;height:100%}#rpg.fx-shop [data-cat="pkg"]>div:only-child>div:first-child{grid-row:1/-1;min-height:0;height:100%!important;width:auto!important;margin:0!important;padding:0!important;border-radius:12px;overflow:hidden;background:radial-gradient(ellipse at 50% 92%,rgba(255,186,90,.30),transparent 52%),radial-gradient(ellipse at 50% 35%,rgba(90,150,255,.30),transparent 68%),repeating-linear-gradient(90deg,rgba(140,180,255,.05) 0 1px,transparent 1px 28px),repeating-linear-gradient(0deg,rgba(140,180,255,.05) 0 1px,transparent 1px 28px),linear-gradient(180deg,#17223c 0%,#0b1121 72%,#070b16 100%)!important}' +
      '#rpg.fx-shop [data-cat="pkg"]>div:only-child>div:nth-child(2){min-height:0;overflow:hidden;min-width:0!important;width:auto!important;flex:none!important}#rpg.fx-shop [data-cat="pkg"]>div:only-child>div:nth-child(3){display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
      '#rpg.fx-shop [data-cat="pkg"]>div:first-child:not(:only-child){position:relative;min-height:0;height:100%!important;overflow:hidden;border-radius:10px;background:radial-gradient(ellipse at 50% 92%,rgba(255,186,90,.30),transparent 52%),radial-gradient(ellipse at 50% 35%,rgba(90,150,255,.30),transparent 68%),repeating-linear-gradient(90deg,rgba(140,180,255,.05) 0 1px,transparent 1px 28px),repeating-linear-gradient(0deg,rgba(140,180,255,.05) 0 1px,transparent 1px 28px),linear-gradient(180deg,#17223c 0%,#0b1121 72%,#070b16 100%)!important;display:flex;flex-direction:column;justify-content:flex-end;padding:8px!important}#rpg.fx-shop [data-cat="pkg"]>div:first-child:not(:only-child)>img{position:absolute!important;inset:0;z-index:0;object-position:50% 8%!important}#rpg.fx-shop [data-cat="pkg"]>div:first-child:not(:only-child):after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(5,8,15,.9),transparent 45%);z-index:0}#rpg.fx-shop [data-cat="pkg"]>div:first-child:not(:only-child)>*:not(img){position:relative;z-index:1}' +
      '#rpg.fx-shop [data-cat="pkg"]>div:nth-child(2){min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:4px;padding:0!important}#rpg.fx-shop [data-cat="pkg"] ul{margin:0!important;padding-left:16px!important}#rpg.fx-shop [data-cat="pkg"] li{margin:0!important}#rpg.fx-shop [data-cat="pkg"] small{font-size:.85em;opacity:.7}' +
      '#rpg.fx-shop [data-cat="pkg"] div[style*="font-size:2"],#rpg.fx-shop [data-cat="pkg"] div[style*="font-size:3"]{font-size:clamp(15px,3.6vh,22px)!important}' +
      '#rpg.fx-shop .hg[data-c="res"]{grid-template-rows:auto auto auto;align-content:start}#rpg.fx-shop .hg [data-cat="ex"]{grid-column:1/-1}#rpg.fx-shop .hg [data-cat="ex"]>div:last-child{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px!important}#rpg.fx-shop .hg [data-cat="note"]{grid-column:1/-1;padding:4px 10px!important;background:none!important;border:0!important;opacity:.7}' +
      '#rpg.fx-shop .hg [data-cat="gem"],#rpg.fx-shop .hg [data-cat="box"]{padding:clamp(8px,2vh,14px)!important}' +
      '#rpg.fx-shop .hg [data-cat="gem"]{grid-column:1;grid-row:1}#rpg.fx-shop .hg [data-cat="box"]{grid-column:2;grid-row:1}#rpg.fx-shop .hg [data-cat="ex"]{grid-row:2}#rpg.fx-shop .hg [data-cat="note"]{grid-row:3}' +
      '#rpg.fx-shop .hg [data-cat="note"]{font-size:clamp(11px,2.4vh,13px)}' +
      'body #rpg.fx-front #rpgBody,body #rpg.fx-chal #rpgBody{overflow:hidden!important;padding:clamp(6px,1.6vh,12px) max(12px,env(safe-area-inset-right)) max(clamp(16px,4.5vh,28px),env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))!important}' +
      '#rpg.fx-front #frWrap,#rpg.fx-chal #frWrap{height:100%;display:flex;flex-direction:column;gap:8px}#rpg.fx-front #frWrap .frHd,#rpg.fx-chal #frWrap .frHd{display:none!important}' +
      '#rpg.fx-front .frGrid{flex:1;min-height:0;display:grid!important;grid-template-columns:repeat(4,1fr)!important;grid-auto-rows:1fr!important;gap:clamp(6px,1vw,10px)!important;margin:0!important}' +
      '#rpg.fx-front .frC{min-height:0!important;height:auto!important;margin:0!important;border-radius:12px!important}#rpg.fx-front .frIn{height:100%;display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(6px,1.4vh,12px) 10px!important;gap:2px}' +
      '#rpg.fx-front .frOps{display:none!important}#rpg.fx-front .frPl{font-size:clamp(9px,2vh,11px)!important}#rpg.fx-front .frNm{font-size:clamp(13px,3vh,17px)!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#rpg.fx-front .frSt{font-size:clamp(10px,2.1vh,12px)!important;margin:0!important}#rpg.fx-front .frBar{margin:2px 0!important}' +
      '#rpg.fx-front .frB{padding:clamp(4px,1.2vh,8px) 6px!important;font-size:clamp(11px,2.5vh,14px)!important;margin-top:4px!important}' +
      '#rpg.fx-chal #frWrap>*:not(.frHd){flex:1;min-height:0;display:flex;flex-direction:column;justify-content:flex-end}' +
      '#fxHunt{position:absolute;inset:0;padding:clamp(6px,1.6vh,12px) max(12px,env(safe-area-inset-right)) max(clamp(16px,4.5vh,28px),env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));display:grid;grid-template-rows:auto minmax(0,1fr);gap:clamp(6px,1.4vh,12px)}' +
      '#fxHunt .fh-top{display:flex;gap:8px;align-items:center;min-width:0}' +
      '#fxHunt .fh-chip{display:flex;align-items:center;gap:10px;height:clamp(28px,6vh,38px);padding:0 14px;border-radius:99px;background:rgba(10,16,30,.7);border:1px solid rgba(255,255,255,.12);font-size:clamp(11px,2.5vh,14px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}#fxHunt .fh-chip b{color:#ffd166}#fxHunt .fh-chip.ev{color:#7dffb0;flex:1}' +
      '#fxHunt .fh-xp{display:block;width:clamp(60px,12vw,160px);height:5px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden}#fxHunt .fh-xp em{display:block;height:100%;background:linear-gradient(90deg,#c9a54e,#ffd166)}' +
      '#fxHunt .fh-grid{display:grid;grid-auto-rows:1fr;gap:clamp(6px,1vw,10px);min-height:0}' +
      '#fxHunt .fh-t{all:unset;box-sizing:border-box;cursor:pointer;position:relative;overflow:hidden;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:#0b1224 center/cover no-repeat;display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(6px,1.4vh,12px) 10px;min-height:0;transition:transform .12s,border-color .12s}' +
      '#fxHunt .fh-t:before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(4,8,18,.95) 0%,rgba(4,8,18,.5) 50%,rgba(4,8,18,.05) 100%)}#fxHunt .fh-t>*{position:relative}' +
      '#fxHunt .fh-t:hover{transform:translateY(-2px);border-color:#7dffb0}#fxHunt .fh-t.rec{border-color:rgba(125,255,176,.7);box-shadow:0 0 0 1px rgba(125,255,176,.3) inset}' +
      '#fxHunt .fh-t.lock{filter:grayscale(.8) brightness(.6);cursor:default}#fxHunt .fh-t.lock:hover{transform:none;border-color:rgba(255,255,255,.14)}' +
      '#fxHunt .fh-t b{font-size:clamp(12px,2.9vh,16px);font-weight:900;line-height:1.2;text-shadow:0 2px 6px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#fxHunt .fh-t .bs{font-size:clamp(10px,2.2vh,12px);color:#ffb070;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}#fxHunt .fh-t.lock .bs{color:#cfd8ea}' +
      '#fxHunt .fh-t .lv{position:absolute;top:clamp(5px,1.2vh,10px);right:8px;font-size:clamp(10px,2.2vh,12px);font-weight:800;padding:2px 7px;border-radius:6px;background:rgba(0,0,0,.6)}' +
      '#fxHunt .fh-t .tg{position:absolute;top:clamp(5px,1.2vh,10px);left:8px;font-size:clamp(10px,2.1vh,11px);font-weight:800;padding:2px 7px;border-radius:99px;background:rgba(0,0,0,.6);border:1px solid currentColor}#fxHunt .tg.rc{color:#7dffb0}#fxHunt .tg.lo{color:#9fb0cc}#fxHunt .tg.lk{color:#cfd8ea}' +
      'body #rpg.fx-rift #rpgBody{overflow:hidden!important;display:flex!important;align-items:center;background:linear-gradient(90deg,rgba(5,8,15,.94) 0%,rgba(5,8,15,.6) 50%,rgba(5,8,15,.15) 100%),url(bg/temple.jpg) center/cover!important}' +
      '#rpg.fx-rift #rpgBody .epi{max-width:min(600px,62%)!important;margin:0 0 0 3vw!important;padding:clamp(14px,3.4vh,28px)!important;background:rgba(6,10,22,.75)!important;border-radius:16px!important;line-height:1.6}#rpg.fx-rift #rpgBody .epi b{font-size:clamp(20px,5.4vh,32px)!important}';
    document.head.appendChild(s);
  };
  var card = function (o) {
    return '<button class="hc ' + o.k + '" data-k="' + o.k + '" style="--ac:' + o.ac + ';background-image:url(bg/' + o.bg + '.jpg)">' +
      '<span class="ic">' + svg(o.ic) + '</span>' + (o.tag ? '<span class="tag">' + o.tag + '</span>' : '') + (o.mech ? '<img class="mech" alt="">' : '') +
      '<span class="txt" style="display:flex;flex-direction:column;min-width:0"><small>' + o.ey + '</small><b>' + o.t + '</b><span class="st">' + o.st + '</span></span>' +
      (o.go ? '<span class="go">' + o.go + '<i>' + svg('arrow') + '</i></span>' : '') + '</button>';
  };
  var close = function () { var h = $('hub'); if (h) h.remove(); };
  var open = function () {
    if (!R()) return; css(); close(); var s = status(); var E = s.ep;
    var big = [
      { k: 'story', ac: '#ffd166', bg: (E && LBG[E.id]) || 'space', ic: 'story', ey: L2('은하 원정 · 이야기', 'GALACTIC EXPEDITION'), t: s.epT, st: L2('이번 장 ', 'Chapter ') + s.epN + ' · ' + L2('완료한 장 ', 'Cleared ') + s.epP, tag: L2('진행 중', 'IN PROGRESS'), go: L2('이어하기', 'Continue'), mech: 1 },
      { k: 'front', ac: '#7df9ff', bg: 'station', ic: 'front', ey: L2('행성 전선', 'PLANET FRONTS'), t: L2('행성 해방 작전', 'Liberation ops'), st: L2('해방한 행성 ', 'Liberated ') + s.lib + ' / 8', go: L2('작전 선택', 'Choose op') }
    ];
    var sm = [
      { k: 'dun', ac: '#c58cff', bg: 'sanctum', ic: 'chal', ey: L2('던전', 'DUNGEONS'), t: L2('던전', 'Dungeons'), st: L2('도전 · 균열 · 분대', 'Challenge · Rift · Squad') },
      { k: 'hunt', ac: '#7dffb0', bg: 'fire', ic: 'hunt', ey: L2('사냥', 'HUNTING'), t: L2('사냥터', 'Hunting grounds'), st: L2('경험치 · 장비 · 필드 보스', 'EXP · gear · field bosses') },
      { k: 'pvp', ac: '#ff7a6a', bg: 'seoul', ic: 'pvp', ey: L2('대전', 'PVP'), t: L2('대전', 'PvP'), st: L2('5:5 · 온라인 · 결투', '5v5 · Online · Duel') }
    ];
    var dun = [
      { k: 'chal', ac: '#c58cff', bg: 'sanctum', ic: 'chal', ey: L2('층 돌파', 'FLOORS'), t: L2('도전 던전', 'Challenge Dungeon'), st: s.chal ? L2('최고 ', 'Best ') + s.chal + L2('층', 'F') : L2('다음 ', 'Next ') + s.chalNext + L2('층', 'F') },
      { k: 'rift', ac: '#ff9bf0', bg: 'temple', ic: 'front', ey: L2('5분 돌파', '5-MIN RUN'), t: L2('균열 던전', 'Rift Dungeon'), st: L2('최고 ', 'Best ') + s.rift + L2('단계', '') },
      { k: 'squad', ac: '#9fb7ff', bg: 'ice', ic: 'squad', ey: L2('분대 편성', 'SQUAD'), t: L2('분대 던전', 'Squad Dungeon'), st: L2('최고 단계 ', 'Best stage ') + s.sq }
    ];
    var pv = [
      { k: 'arena', ac: '#ff7a6a', bg: 'station', ic: 'squad', ey: '5 : 5', t: L2('궤도 전선', 'Orbit Front'), st: L2('AI 아군과 함께 5:5 전투', '5v5 with AI allies') },
      { k: 'online', ac: '#7df9ff', bg: 'seoul', ic: 'pvp', ey: L2('온라인', 'ONLINE'), t: L2('온라인 대전', 'Online battle'), st: L2('다른 파일럿과 실시간 대전', 'Live battles with pilots') },
      { k: 'duel', ac: '#ffd166', bg: 'gate', ic: 'hunt', ey: L2('결투', 'DUEL'), t: L2('결투장', 'Duel arena'), st: L2('1:1 결투 점수전', '1v1 ranked duels') }
    ];
    var d = document.createElement('div'); d.id = 'hub';
    d.innerHTML = '<div class="hb-top"><button class="hb-ib" id="hbBack" aria-label="back">' + svg('back') + '</button><div class="hb-tt"><small>SORTIE</small><b>' + L2('출격', 'Sortie') + '</b></div></div>' +
      '<div class="hb-row hb-big">' + big.map(card).join('') + '</div><div class="hb-row hb-sm">' + sm.map(card).join('') + '</div>' +
      '<div class="hb-pv" data-g="pvp"><div class="box"><div class="hd"><b>' + L2('대전 방식 선택', 'Choose PvP mode') + '</b><button class="hb-ib hbX" aria-label="close">' + svg('x') + '</button></div><div class="cards">' + pv.map(card).join('') + '</div></div></div>' +
      '<div class="hb-pv" data-g="dun"><div class="box"><div class="hd"><b>' + L2('던전 선택', 'Choose dungeon') + '</b><button class="hb-ib hbX" aria-label="close">' + svg('x') + '</button></div><div class="cards">' + dun.map(card).join('') + '</div></div></div>';
    document.body.appendChild(d);
    d.querySelector('#hbBack').onclick = close;
    [].forEach.call(d.querySelectorAll('.hbX'), function (x) { x.onclick = function () { x.closest('.hb-pv').classList.remove('on'); }; });
    [].forEach.call(d.querySelectorAll('.hc'), function (b) { b.onclick = function () { var k = b.getAttribute('data-k'); if (k === 'pvp' || k === 'dun') { d.querySelector('.hb-pv[data-g="' + k + '"]').classList.add('on'); return; } close(); try { GO[k](); } catch (e) { } }; });
    var mi = d.querySelector('.hc.story .mech'); if (mi && window.__frHero) { try { window.__frHero(R().mech, function (u) { mi.src = u; mi.onload = function () { mi.classList.add('on'); }; }); } catch (e) { } }
  };
  window.__sortieHub = open; window.__sortieGo = function (k) { var h0 = $('hub'); if (h0) h0.remove(); try { GO[k](); } catch (e) { } };
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('hub')) close(); });
})();
