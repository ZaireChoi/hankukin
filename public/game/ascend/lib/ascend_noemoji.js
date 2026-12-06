// v5.38 화면 글자 속 컬러 이모지 정리 (점검표 화면 배치 19)
// 휴대폰은 🔒·⚡·🏆 같은 글자를 컬러 그림 문자로 그려 게임 화면과 어울리지 않는다.
// - 기본이 컬러인 글자(Emoji_Presentation)는 단색 기호로 바꾼다.
// - 기본은 글자지만 휴대폰이 컬러로 바꿔 그리기 쉬운 글자(⚠ ⚔ ✈ ♥ 등)는 글자 모양 지시(U+FE0E)를 붙인다.
// 끄기: window.__noemojiOff = true (새로고침 전 설정), 오류 기록: window.__noemojiErr, 바꾼 수: window.__noemojiN
(function () {
  'use strict';
  if (window.__noemojiOff) return;
  var MAP = {
    '\u{1F512}': '\u25A3', '\u{1F513}': '\u25A1', '\u2705': '\u2713', '\u274C': '\u2715', '\u26A1': '\u00BB',
    '\u2B1B': '\u25A0', '\u{1F4CA}': '\u25A4', '\u{1F5B1}': '\u25CE', '\u{1F446}': '\u25B2', '\u{1F5E1}': '\u2020',
    '\u{1F6E1}': '\u25C8', '\u{1F3AF}': '\u25CE', '\u{1F3EF}': '\u25A0', '\u{1F465}': '\u2234', '\u{1F680}': '\u25B2',
    '\u{1F4E1}': '\u25C9', '\u{1F681}': '\u25B2', '\u{1F4A5}': '\u2738', '\u{1F916}': '\u25C6', '\u{1F5FA}': '\u25A6',
    '\u{1F3C6}': '\u2605', '\u{1F39F}': '\u25C7', '\u{1F381}': '\u25C6', '\u{1F6A9}': '\u25B6\uFE0E', '\u{1F451}': '\u2605',
    '\u270B': '\u25C7', '\u2B50': '\u2605', '\u{1F525}': '\u25B2', '\u{1F48E}': '\u25C6', '\u{1F4B0}': '\u25C6'
  };
  var reAny, reCol, reTxt;
  try {
    reAny = /[\u{1F5B1}\u{1F5E1}\u{1F6E1}\u{1F5FA}\u{1F39F}]\uFE0F?|\p{Emoji_Presentation}\uFE0F?|\p{Extended_Pictographic}(?!\uFE0E)/u;
    reCol = /[\u{1F5B1}\u{1F5E1}\u{1F6E1}\u{1F5FA}\u{1F39F}]\uFE0F?|\p{Emoji_Presentation}\uFE0F?/gu;
    reTxt = /(\p{Extended_Pictographic})\uFE0F?(?!\uFE0E)/gu;
  } catch (e) { window.__noemojiErr = String(e); return; }
  window.__noemojiN = 0;
  var fixStr = function (s) {
    var v = s.replace(reCol, function (m) { var c = m.replace('\uFE0F', ''); return MAP[c] || '\u25C6'; });
    // ©®™ 같은 숫자·문자 기호는 그대로 둔다
    v = v.replace(reTxt, function (m, c) { if (/[\u00A9\u00AE\u2122\u2190-\u21FF]/.test(c)) return m; return c + '\uFE0E'; });
    return v;
  };
  var fixText = function (t) {
    var s = t.nodeValue; if (!s || !reAny.test(s)) return;
    var p = t.parentNode; if (p && (p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.nodeName === 'TEXTAREA')) return;
    var v = fixStr(s); if (v !== s) { t.nodeValue = v; window.__noemojiN++; }
  };
  var walk = function (root) {
    if (!root) return;
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeName === 'SCRIPT' || root.nodeName === 'STYLE' || root.nodeName === 'CANVAS') return;
    if (!reAny.test(root.textContent || '')) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(fixText);
  };
  // 입력창 안내 글자(placeholder)와 버튼 title 도 정리
  var fixAttr = function (root) {
    if (!root || !root.querySelectorAll) return;
    [].forEach.call(root.querySelectorAll('[placeholder],[title]'), function (el) {
      ['placeholder', 'title'].forEach(function (a) { var s = el.getAttribute(a); if (s && reAny.test(s)) { var v = fixStr(s); if (v !== s) el.setAttribute(a, v); } });
    });
  };
  var pend = [], busy = false;
  var flush = function () {
    busy = false; var q = pend; pend = [];
    try { for (var i = 0; i < q.length; i++) { if (q[i].isConnected !== false) walk(q[i]); } } catch (e) { window.__noemojiErr = String(e && e.stack || e); }
  };
  var mo = new MutationObserver(function (recs) {
    if (window.__noemojiOff) return;
    for (var i = 0; i < recs.length; i++) {
      var r = recs[i];
      if (r.type === 'characterData') pend.push(r.target);
      else for (var j = 0; j < r.addedNodes.length; j++) pend.push(r.addedNodes[j]);
    }
    if (!busy && pend.length) { busy = true; (window.queueMicrotask || setTimeout)(flush); }
  });
  var start = function () {
    try { walk(document.body); fixAttr(document.body); walk(document.head && document.querySelector('title')); } catch (e) { window.__noemojiErr = String(e); }
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.__noemojiFix = fixStr;
  // 확인용: 화면 전체에서 남은 컬러 이모지 수
  window.__noemojiCount = function (root) {
    var s = '', w0 = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT), n0; while ((n0 = w0.nextNode())) { var pn = n0.parentNode && n0.parentNode.nodeName; if (pn !== 'SCRIPT' && pn !== 'STYLE' && pn !== 'TEXTAREA') s += n0.nodeValue; }
    var a = s.match(/\p{Emoji_Presentation}/gu) || [];
    var b = s.match(/\p{Extended_Pictographic}(?!\uFE0E)/gu) || [];
    b = b.filter(function (c) { return !/[\u00A9\u00AE\u2122\u2190-\u21FF]/.test(c); });
    return { color: a.length, bare: b.length, sample: a.concat(b).slice(0, 12).join(' ') };
  };
})();
