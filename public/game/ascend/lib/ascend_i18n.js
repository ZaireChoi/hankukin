/* ASCEND v4.30 — 6 languages (사용자 요청 2026-11-30: 메인 화면에 한국어·영어만 있다 → 다른 언어도)
   The game text is written in Korean and English (L(ko,en) everywhere). Japanese, Traditional Chinese, French and Vietnamese
   run the game in English internally and this file swaps the English on screen for the chosen language from lang/<code>.json
   ({ "English source": "translation" }). Same approach as Last Stand.
   · first visit: the phone language decides (ko→한국어, ja→日本語, zh→繁體中文, fr→Français, vi→Tiếng Việt, others→English)
   · the language button on the main screen and the Language row in Settings open a 6-language list; choosing reloads the game
   · text nodes and placeholders/titles are swapped as they appear (cached); canvas labels are swapped when drawn
   · the expedition battles (Last Stand) open in the same language */
(function () {
  'use strict';
  if (window.__ascI18n) return;
  var SUP = ['ko', 'en', 'ja', 'zh-TW', 'fr', 'es', 'pt', 'vi', 'id', 'th', 'ar'];
  var NAMES = { ko: '한국어', en: 'English', ja: '日本語', 'zh-TW': '繁體中文', fr: 'Français', es: 'Español', pt: 'Português', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', th: 'ไทย', ar: 'العربية' };
  var norm = function (l) { l = String(l || '').toLowerCase(); if (!l) return ''; if (l.indexOf('ko') === 0) return 'ko'; if (l.indexOf('ja') === 0) return 'ja'; if (l.indexOf('zh') === 0) return 'zh-TW'; if (l.indexOf('fr') === 0) return 'fr'; if (l.indexOf('vi') === 0) return 'vi'; if (l.indexOf('es') === 0) return 'es'; if (l.indexOf('pt') === 0) return 'pt'; if (l.indexOf('id') === 0 || l.indexOf('in') === 0) return 'id'; if (l.indexOf('th') === 0) return 'th'; if (l.indexOf('ar') === 0) return 'ar'; if (l.indexOf('en') === 0) return 'en'; return ''; };
  var stored = ''; try { stored = norm(localStorage.getItem('asc_lang')); } catch (e) { }
  var cur = stored;
  if (!cur) { try { var pl = (typeof P !== 'undefined' && P && P.lang) ? P.lang : ''; if (pl === 'ko') cur = 'ko'; } catch (e) { } }
  if (!cur) { var ls = navigator.languages || [navigator.language]; for (var i = 0; i < ls.length && !cur; i++) cur = norm(ls[i]); }
  if (!cur) cur = 'en';
  var internal = function () { try { return (typeof LANG !== 'undefined') ? LANG : 'ko'; } catch (e) { return 'ko'; } };
  // internal language must be English for the four dictionary languages, Korean/English as chosen
  var want = (cur === 'ko') ? 'ko' : 'en';
  if (internal() !== want && typeof setLang === 'function') { try { setLang(want); } catch (e) { } try { sessionStorage.setItem('asc_lang_fix', '1'); } catch (e) { } if (!sessionStorage.getItem('asc_lang_rl')) { try { sessionStorage.setItem('asc_lang_rl', '1'); } catch (e) { } location.reload(); return; } }
  window.__ascI18n = { lang: cur, names: NAMES, supported: SUP }; try { if (!window.JZL) window.JZL = cur; } catch (e) { } /* v5.07: the shared account panel (account-core.js lang()) reads window.JZL first, so its notices follow the language chosen in ASCEND */
  try { document.documentElement.lang = cur; } catch (e) { }

  var choose = function (code) {
    if (SUP.indexOf(code) < 0) return; try { localStorage.setItem('asc_lang', code); localStorage.setItem('ls_lang', code); } catch (e) { }
    try { if (typeof setLang === 'function') setLang(code === 'ko' ? 'ko' : 'en'); } catch (e) { }
    try { sessionStorage.removeItem('asc_lang_rl'); } catch (e) { }
    setTimeout(function () { location.reload(); }, 80);
  };
  window.__ascSetLang = choose;
  window.__ascLangMenu = function (a) { openMenu(a); };
  window.__RE = function (r) { return r; };

  // ── language picker (main screen + Settings)
  var css = document.createElement('style');
  css.textContent = '#mLang,#pzLang{display:none!important}' +
    '#langPick{display:inline-flex;align-items:center;gap:6px}' +
    '#langMenu{position:fixed;z-index:9990;display:grid;grid-template-columns:repeat(2,minmax(120px,1fr));gap:3px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow:hidden;background:#0c1424f2;border:1px solid #2b3a58;border-radius:12px;padding:6px;box-shadow:0 10px 40px #000a;font:600 clamp(12px,3.2vh,15px) "Noto Sans KR",sans-serif}' +
    '@media (max-height:520px){#langMenu{grid-template-columns:repeat(3,minmax(112px,1fr))}}' +
    'html[lang=ar] body *:not(svg):not(svg *){unicode-bidi:plaintext}' +
    '#l2 .x2rpg>span:last-child{min-width:0;overflow:hidden}#l2 .x2rpg .ss{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#langMenu button{display:block;width:100%;text-align:left;padding:clamp(6px,1.8vh,10px) 12px;margin:0;border:0;border-radius:8px;background:transparent;color:#e8f0ff;font:inherit;cursor:pointer;white-space:nowrap}' +
    '#rpgLang{display:none!important}' +
    '#langMenu button.on,#langMenu button:hover{background:#1c2a46;color:#ffd166}';
  document.head.appendChild(css);
  var globe = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>';
  var openMenu = function (anchor) {
    var old = document.getElementById('langMenu'); if (old) { old.remove(); return; }
    var m = document.createElement('div'); m.id = 'langMenu';
    m.innerHTML = SUP.map(function (c) { return '<button data-l="' + c + '" class="' + (c === cur ? 'on' : '') + '">' + NAMES[c] + '</button>'; }).join('');
    document.body.appendChild(m);
    var r = anchor.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
    var top0 = r.bottom + 6; if (top0 + h > innerHeight - 8) top0 = r.top - h - 6; if (top0 < 8 || !r.width) top0 = Math.max(8, (innerHeight - h) / 2);
    m.style.left = (r.width ? Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) : Math.max(8, (innerWidth - w) / 2)) + 'px'; m.style.top = top0 + 'px';
    m.querySelectorAll('button').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); choose(b.dataset.l); }; });
    setTimeout(function () { var off = function (e) { if (!m.contains(e.target)) { m.remove(); removeEventListener('pointerdown', off, true); } }; addEventListener('pointerdown', off, true); }, 0);
  };
  var placePicker = function () {
    var ml = document.getElementById('mLang'); if (ml && !document.getElementById('langPick')) {
      var b = document.createElement('button'); b.id = 'langPick'; b.className = ml.className || 'sm'; b.innerHTML = globe + '<span>' + NAMES[cur] + '</span>';
      b.onclick = function (e) { e.stopPropagation(); openMenu(b); }; ml.parentNode.insertBefore(b, ml.nextSibling);
    }
    var pn = document.querySelector('#settings .panel');
    if (pn && !document.getElementById('setLangRow2')) {
      var old = document.getElementById('setLangRow'); if (old) old.remove();
      var row = document.createElement('div'); row.className = 'setrow'; row.id = 'setLangRow2';
      row.innerHTML = '<span>' + (cur === 'ko' ? '언어' : 'Language') + ' · Language</span><select id="setLangSel2" style="padding:8px 10px;border-radius:8px;background:#0e1626;color:#e8f0ff;border:1px solid #2b3a58">' + SUP.map(function (c) { return '<option value="' + c + '">' + NAMES[c] + '</option>'; }).join('') + '</select>';
      var first = pn.querySelector('.setrow'); if (first) pn.insertBefore(row, first); else pn.appendChild(row);
      var sel = row.querySelector('select'); sel.value = cur; sel.onchange = function () { choose(sel.value); };
    }
  };
  setInterval(placePicker, 700); placePicker();
  setInterval(function () { var w2 = (cur === 'ko') ? 'ko' : 'en'; if (internal() !== w2 && typeof setLang === 'function') { try { setLang(w2); } catch (e) { } var c = +(sessionStorage.getItem('asc_lang_fix2') || 0); if (c < 1) { sessionStorage.setItem('asc_lang_fix2', String(c + 1)); location.reload(); } } }, 2500);
  // the old ko/en toggle buttons now open the same list
  document.addEventListener('click', function (e) { var t = e.target && e.target.closest && e.target.closest('#mLang,#pzLang'); if (t) { e.stopImmediatePropagation(); e.preventDefault(); openMenu(t); } }, true);

  if (cur === 'ko' || cur === 'en') return;

  // ── dictionary swap (English → chosen language)
  var D = {};
  try { var x = new XMLHttpRequest(); x.open('GET', 'lang/' + cur + '.json?v=507', false); x.send(); if (x.status === 200) D = JSON.parse(x.responseText) || {}; } catch (e) { }
  var has = function (k) { return Object.prototype.hasOwnProperty.call(D, k) && typeof D[k] === 'string' && D[k]; };
  var NUM = /\d+(?:[.,]\d+)*/g, TPL = {};
  for (var k in D) { if (!has(k) || !/\d/.test(k)) continue; var nums = []; var tk = k.replace(NUM, function (m) { nums.push(m); return '{' + (nums.length - 1) + '}'; }); var tv = D[k], ok = true, pos = 0;
    for (var n = 0; n < nums.length; n++) { var j = tv.indexOf(nums[n], pos); if (j < 0) { ok = false; break; } var mk = '\u0001' + n + '\u0002'; tv = tv.slice(0, j) + mk + tv.slice(j + nums[n].length); pos = j + mk.length; }
    if (ok && !has(tk)) TPL[tk] = tv.replace(/\u0001(\d+)\u0002/g, '{$1}'); }
  for (var k2 in D) if (/\{\d+\}/.test(k2) && has(k2)) TPL[k2] = D[k2];
  // longer phrases inside composed sentences (only phrases of 2+ words or 6+ letters, matched on word edges)
  var keys = Object.keys(D).filter(function (q) { return has(q) && !/[{}<>$]/.test(q) && q.length >= 6 && /[A-Za-z]/.test(q); }).sort(function (a, b) { return b.length - a.length; }).slice(0, 4000);
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  var RX = keys.length ? new RegExp('(^|[^A-Za-z])(' + keys.map(esc).join('|') + ')(?![A-Za-z])', 'g') : null;
  var cache = new Map();
  var T = function (s) {
    if (s == null) return s; s = String(s); if (!/[A-Za-z]/.test(s)) return s; if (cache.has(s)) return cache.get(s);
    var t = s.trim(), pre = s.slice(0, s.indexOf(t)), post = s.slice(s.indexOf(t) + t.length), out = s;
    if (has(t)) out = pre + D[t] + post;
    else { var ns = []; var tk2 = t.replace(NUM, function (m) { ns.push(m); return '{' + (ns.length - 1) + '}'; });
      if (ns.length && TPL[tk2] != null) out = pre + TPL[tk2].replace(/\{(\d+)\}/g, function (_, i2) { return ns[+i2]; }) + post;
      else if (RX && t.length > 6) out = s.replace(RX, function (m, lead, ph) { return lead + D[ph]; }); }
    if (cache.size > 8000) cache.clear(); cache.set(s, out); return out;
  };
  window.__ascI18n.T = T;
  // v4.72 code that finds buttons/cards by their English words also accepts the chosen language (e.g. /Hunting/ also matches the Japanese label)
  var reC = new Map(), esc2 = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\  window.__ascI18n.T = T;'); };
  window.__RE = function (re) { var key = re.source + '/' + re.flags; if (reC.has(key)) return reC.get(key); var out = re; try { var src = re.source.replace(/(^|\||\()([A-Za-z][A-Za-z .'-]*[A-Za-z])(?=\||\)|$)/g, function (m, p, w) { var lw = w.toLowerCase(), ex = []; for (var k in D) { if (!has(k) || k.length > w.length + 24) continue; var lk = k.toLowerCase(); if ((lk === lw || lk.indexOf(lw + ' ') === 0) && ex.indexOf(D[k]) < 0) ex.push(D[k]); if (ex.length > 6) break; } return p + w + ex.map(function (x) { return '|' + esc2(x); }).join(''); }); out = new RegExp(src, re.flags); } catch (e) { out = re; } reC.set(key, out); return out; };
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, NOSCRIPT: 1 };
  var ATTR = ['placeholder', 'title', 'aria-label'];
  var doText = function (n) { var p = n.parentNode; if (!p || SKIP[p.nodeName] || (p.closest && p.closest('#langMenu,#setLangRow2,#langPick'))) return; var v = n.nodeValue; if (!v || !/[A-Za-z]/.test(v)) return; var o = T(v); if (o !== v) n.nodeValue = o; };
  var doEl = function (el) { if (!el || el.nodeType !== 1 || SKIP[el.nodeName]) return; for (var i = 0; i < ATTR.length; i++) { var a = el.getAttribute && el.getAttribute(ATTR[i]); if (a && /[A-Za-z]/.test(a)) { var o = T(a); if (o !== a) el.setAttribute(ATTR[i], o); } } };
  var walk = function (root) { if (!root) return; if (root.nodeType === 3) { doText(root); return; } if (root.nodeType !== 1 || SKIP[root.nodeName]) return; doEl(root); var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); var n; while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); } };
  var queue = [], busy = false;
  var flush = function () { busy = false; var q = queue; queue = []; for (var i = 0; i < q.length; i++) walk(q[i]); };
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var m = ms[i]; if (m.type === 'characterData') queue.push(m.target); else if (m.type === 'attributes') queue.push(m.target); else for (var j = 0; j < m.addedNodes.length; j++) queue.push(m.addedNodes[j]); } if (!busy) { busy = true; (window.queueMicrotask || setTimeout)(flush); } })
    .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  walk(document.body);
  // canvas labels (damage words, names over units, minimap): exact phrases only, cached
  try { var C2 = CanvasRenderingContext2D.prototype; ['fillText', 'strokeText'].forEach(function (fn) { var o = C2[fn]; C2[fn] = function (t) { if (typeof t === 'string' && /[A-Za-z]{2}/.test(t)) { var r = cache.get(t); if (r === undefined) r = T(t); if (r !== t) { var a = Array.prototype.slice.call(arguments); a[0] = r; return o.apply(this, a); } } return o.apply(this, arguments); }; }); } catch (e) { }
})();
