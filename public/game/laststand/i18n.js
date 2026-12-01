/* ASCEND 라스트 스탠드 다국어 (게임 코드는 한국어 그대로, 화면 글자만 사전으로 바꾼다)
 * 언어: ko(원문) en ja zh-TW fr vi. 순서: ?lang=xx → localStorage ls_lang → 휴대폰 언어 → en
 * 사전: lang/<코드>.json  { "한국어 원문": "번역" }  ({0},{1}… 은 숫자 자리)
 */
(function () {
  const SUP = ['ko', 'en', 'ja', 'zh-TW', 'fr', 'es', 'pt', 'vi', 'id', 'th', 'ar'];
  const NAMES = { ko: '한국어', en: 'English', ja: '日本語', 'zh-TW': '繁體中文', fr: 'Français', es: 'Español', pt: 'Português', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', th: 'ไทย', ar: 'العربية' };
  const norm = (l) => { l = String(l || '').toLowerCase(); if (!l) return ''; if (l.startsWith('ko')) return 'ko'; if (l.startsWith('ja')) return 'ja'; if (l.startsWith('fr')) return 'fr'; if (l.startsWith('vi')) return 'vi'; if (l.startsWith('es')) return 'es'; if (l.startsWith('pt')) return 'pt'; if (l.startsWith('id') || l.startsWith('in')) return 'id'; if (l.startsWith('th')) return 'th'; if (l.startsWith('ar')) return 'ar'; if (l.startsWith('en')) return 'en';
    if (l.startsWith('zh')) return /hant|tw|hk|mo/.test(l) ? 'zh-TW' : 'zh-TW'; return ''; };
  let lang = '';
  try { const q = new URLSearchParams(location.search).get('lang'); if (q && norm(q)) { lang = norm(q); localStorage.setItem('ls_lang', lang); } } catch (e) { }
  if (!lang) try { lang = norm(localStorage.getItem('ls_lang')); } catch (e) { }
  if (!lang) { for (const l of (navigator.languages || [navigator.language])) { lang = norm(l); if (lang) break; } }
  // 사이트 공통 계정 창(로그인·기록 저장)도 같은 언어로: 그 창은 ko·ja·zh·en만 있다
  try { const hk = { ko: 'ko', ja: 'ja', 'zh-TW': 'zh' }[lang] || 'en'; if (lang && localStorage.getItem('hk_play_lang') !== hk) localStorage.setItem('hk_play_lang', hk); } catch (e) { }
  if (!lang) lang = 'en';
  const HAN = /[가-힣]/;
  let D = {}, TPL = {}, RX = null;
  const api = { lang, names: NAMES, supported: SUP, T: (s) => s, setLang(l) { try { localStorage.setItem('ls_lang', l); } catch (e) { } const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); } };
  window.LSI18N = api;
  try { document.documentElement.lang = lang; if (lang === 'ar') { const st = document.createElement('style'); st.textContent = 'html[lang=ar] body *:not(svg):not(svg *){unicode-bidi:plaintext}'; document.head.appendChild(st); } } catch (e) { }
  if (lang === 'ko') return;
  // 사전은 게임보다 먼저 있어야 해서 동기로 받는다(작은 파일, 브라우저 캐시)
  // 그 언어 사전이 없거나 비어 있으면 영어 사전으로 대신 보여 준다
  const load = (l) => { try { const x = new XMLHttpRequest(); x.open('GET', 'lang/' + l + '.json?v=4', false); x.send(); if (x.status === 200) { const o = JSON.parse(x.responseText); if (o && Object.keys(o).length) return o; } } catch (e) { console.warn('[i18n] 사전 없음', l, e); } return null; };
  D = load(lang) || (lang !== 'en' && load('en')) || {};
  const NUM = /\d+(?:[.,]\d+)*/g;
  // 숫자가 든 키 → {0},{1}… 틀(값에서도 같은 숫자를 앞에서부터 찾아 자리표로)
  const has = (k) => Object.prototype.hasOwnProperty.call(D, k) && typeof D[k] === 'string';   // 빈 값("")도 번역으로 인정(단위 글자를 지울 때)
  // 사전에 {0} 자리표가 직접 든 키는 틀로 바로 쓴다. 문장 안에서도 찾아 바꾼다(예: "적 {0}기" → "{0} enemies")
  const INL = [];
  for (const k in D) { if (!/\{\d+\}/.test(k) || !has(k)) continue; TPL[k] = D[k]; if (!HAN.test(k)) continue; const order = []; const src = k.replace(/[.*+?^${}()|[\]\\]/g, (c) => '\\' + c).replace(/\\\{(\d+)\\\}/g, (_, i) => { order.push(+i); return '(\\d[\\d,.:]*)'; });
    INL.push({ len: k.length, re: new RegExp('(^|[^가-힣0-9])' + src + '(?![가-힣])', 'g'), order, v: D[k] }); }
  INL.sort((a, b) => b.len - a.len);
  for (const k in D) { if (!/\d/.test(k) || /\{\d+\}/.test(k)) continue; const nums = []; const tk = k.replace(NUM, (m) => '{' + (nums.push(m) - 1) + '}'); let tv = D[k], ok = true, pos = 0;
    nums.forEach((n, i) => { const j = tv.indexOf(n, pos); if (j < 0) { ok = false; return; } const mk = '\u0001' + i + '\u0002'; tv = tv.slice(0, j) + mk + tv.slice(j + n.length); pos = j + mk.length; });
    if (ok && !(tk in D)) TPL[tk] = tv.replace(/\u0001(\d+)\u0002/g, '{$1}'); }
  const keys = Object.keys(D).filter((k) => HAN.test(k) && !/\{\d+\}/.test(k) && has(k) && D[k] !== k).sort((a, b) => b.length - a.length);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (keys.length) RX = new RegExp(keys.map(esc).join('|'), 'g');
  const cache = new Map();
  // 숫자 틀(문장 속) → 조각 치환, 또는 반대 순서. 한글이 덜 남는 쪽을 쓴다(같으면 숫자 틀 먼저)
  const inline = (s) => { let x = s; if (!INL.length || !/\d/.test(x)) return x; for (const p of INL) { if (!HAN.test(x)) break; p.re.lastIndex = 0; x = x.replace(p.re, (m, lead, ...g) => { const vals = g.slice(0, p.order.length); return lead + p.v.replace(/\{(\d+)\}/g, (_, i) => vals[p.order.indexOf(+i)] ?? ''); }); } return x; };
  const pieces = (x) => (RX && HAN.test(x) ? x.replace(RX, (m, off, all) => { if (m.length <= 2) { const a = all[off - 1], b = all[off + m.length]; if ((a && HAN.test(a)) || (b && HAN.test(b))) return m; } return D[m]; }) : x);
  const hc = (x) => (x.match(/[가-힣]/g) || []).length;
  const best = (a, b) => (hc(b) < hc(a) ? b : a);
  function T(s) {
    if (s == null) return s; s = String(s); if (!HAN.test(s)) return s;
    if (cache.has(s)) return cache.get(s);
    let out; const t = s.trim(), pre = s.slice(0, s.indexOf(t)), post = s.slice(s.indexOf(t) + t.length);
    if (has(t)) out = pre + D[t] + post;
    else { const nums = []; const tk = t.replace(NUM, (m) => '{' + (nums.push(m) - 1) + '}'); if (nums.length && TPL[tk] != null) out = pre + TPL[tk].replace(/\{(\d+)\}/g, (_, i) => nums[+i]) + post;
      else if (RX || INL.length) { out = best(pieces(inline(s)), inline(pieces(s))); }
      else out = s; }
    if (cache.size > 6000) cache.clear(); cache.set(s, out); return out;
  }
  api.T = T;
  // ── 화면 바꾸기
  const done = new WeakMap(), ATTR = ['placeholder', 'title', 'aria-label', 'alt'];
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, svg: 1, CANVAS: 1 };
  const INLINE = { EM: 1, B: 1, STRONG: 1, I: 1, SPAN: 1, SMALL: 1, U: 1 };
  // 강조 표시(<em> 등)로 토막 난 문장: 줄 전체를 한 번에 번역해서 한글이 남지 않으면 그걸로 바꾼다(강조는 빠진다)
  function wholeLine(n) { const p = n.parentElement; if (!p || done.get(p) === 1) return false; let el = INLINE[p.nodeName] && p.parentElement ? p.parentElement : p; if (!el || el.children.length > 6 || [...el.children].some((c) => !INLINE[c.nodeName])) return false; const full = el.textContent; if (!full || full.length > 240 || !HAN.test(full)) return false; const o = T(full); if (o === full || HAN.test(o)) return false; done.set(el, 1); el.textContent = o; return true; }
  const ACC = (n) => { const e = n.nodeType === 1 ? n : n.parentElement; return !!(e && e.closest && e.closest('[class*="hkacc"],[id^="hkacc"]')); };   // 사이트 공통 계정 창은 스스로 번역하므로 건드리지 않는다
  function doText(n) { const v = n.data; if (!v || !HAN.test(v) || ACC(n)) return; const r = done.get(n); if (r && r === v) return; const o = T(v); if (o !== v && !HAN.test(o)) { done.set(n, o); n.data = o; return; } if (wholeLine(n)) return; if (o !== v) { done.set(n, o); n.data = o; } else done.set(n, v); }
  function doEl(el) { if (ACC(el)) return; for (const a of ATTR) { const v = el.getAttribute && el.getAttribute(a); if (v && HAN.test(v)) { const o = T(v); if (o !== v) el.setAttribute(a, o); } } }
  function walk(root) { if (!root) return; if (root.nodeType === 3) { doText(root); return; } if (root.nodeType !== 1 || SKIP[root.nodeName]) return; if (root.isContentEditable) return; doEl(root);
    const w = document.createTreeWalker(root, 5, { acceptNode: (n) => (n.nodeType === 1 ? (SKIP[n.nodeName] || /hkacc/.test(n.className && n.className.baseVal === undefined ? n.className : '') ? 2 : 3) : 1) }); let n; while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); } }
  let Q = new Set(), sched = false;
  const flush = () => { sched = false; let c = 0; for (const n of Q) { Q.delete(n); if (n.isConnected) walk(n); if (++c > 600) { schedule(); break; } } };
  const schedule = () => { if (!sched) { sched = true; requestAnimationFrame(flush); } };
  const mo = new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'characterData') { const v = m.target.data; if (v && HAN.test(v)) doText(m.target); continue; } if (m.type === 'attributes') { if (m.target.nodeType === 1) doEl(m.target); continue; } for (const n of m.addedNodes) { if (n.nodeType === 3) { if (HAN.test(n.data)) doText(n); } else if (n.nodeType === 1) Q.add(n); } } if (Q.size) schedule(); });
  const start = () => { walk(document.body); try { document.title = T(document.title); } catch (e) { } mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  // prompt·alert·confirm 문구도
  for (const f of ['alert', 'confirm', 'prompt']) { const o = window[f]; if (o) window[f] = function (m, ...r) { return o.call(window, T(m), ...r); }; }
})();
