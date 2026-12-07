/* ascend_overpop.js - v5.52 화면 배치: 경기 끝 장면에서 '일일 임무 완료' 글이 가운데를 덮지 않게
   문제(사진, v5.50): 경기가 끝나는 순간 일일 임무가 여러 개 완료되면 '일일 임무 완료: ...' 글 3줄이
   화면 가운데 위(카메라가 승리 장면을 보여 주는 곳)에 큰 글씨로 겹쳐 떴다.
   고침: 경기가 끝난 뒤 나오는 작은 '일일 임무 완료' 알림은 화면에 직접 그리지 않고 모아서,
   점수 막대 아래에 한 줄짜리 작은 띠('일일 임무 3개 완료 · 1승 하기, ...')로 한 번만 보여 준다.
   끄기: window.__overpopOff = 1. 오류: window.__overpopErr. 시험: window.__overpop.stat() */
(function () {
  if (window.__overpopHk) return;
  var ERR = function (e) { (window.__overpopErr = window.__overpopErr || []).length < 6 && window.__overpopErr.push(String(e).slice(0, 160)); };
  var DAILY = /^(일일 임무 완료|Daily done)\s*[:：]\s*/;
  var items = [], el = null, hideT = 0, curG = null, caught = 0;
  function L(ko, en) { try { return typeof LANG !== 'undefined' && LANG !== 'ko' ? en : ko; } catch (e) { return ko; } }
  function gG() { try { return (typeof G !== 'undefined' && G) || (window.__ascend && window.__ascend.G) || null; } catch (e) { return null; } }
  function mob() { return Math.min(innerWidth, innerHeight) < 500; }
  function ensure() {
    if (el && el.isConnected) return el;
    el = document.createElement('div'); el.id = 'ovpop';
    el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);z-index:60;pointer-events:none;display:none;' +
      'max-width:62vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-radius:999px;' +
      'background:rgba(6,20,14,.72);border:1px solid rgba(125,255,176,.55);color:#dfffea;font-weight:700;' +
      'box-shadow:0 2px 10px rgba(0,0,0,.35);transition:opacity .35s;opacity:0';
    document.body.appendChild(el);
    return el;
  }
  function render() {
    var e = ensure(), m = mob();
    e.style.top = (m ? 52 : 66) + 'px';
    e.style.fontSize = (m ? 11 : 13) + 'px';
    e.style.padding = m ? '3px 12px' : '5px 16px';
    var head = L('일일 임무 ' + items.length + '개 완료', items.length + ' daily mission' + (items.length > 1 ? 's' : '') + ' done');
    e.innerHTML = '';
    var b = document.createElement('b'); b.style.color = '#7dffb0'; b.textContent = head;
    var s = document.createElement('span'); s.style.opacity = '.85'; s.textContent = ' · ' + items.join(', ');
    e.appendChild(b); e.appendChild(s);
    e.style.display = 'block';
    requestAnimationFrame(function () { e.style.opacity = '1'; });
    clearTimeout(hideT);
    hideT = setTimeout(hide, 4200);
  }
  function hide() { if (el) { el.style.opacity = '0'; setTimeout(function () { if (el && el.style.opacity === '0') el.style.display = 'none'; }, 400); } }
  function take(txt) {
    var g = gG(); if (g !== curG) { curG = g; items = []; }
    var name = String(txt).replace(DAILY, '').trim();
    if (items.indexOf(name) < 0) items.push(name);
    caught++; render();
  }
  function want(g, txt, big) { return !window.__overpopOff && g && g.over && !big && DAILY.test(String(txt || '')); }
  function install() {
    if (!window.__ascend) return false;
    window.__overpopHk = 1;
    try {
      if (typeof pop === 'function') {
        var orig = pop;
        pop = function (txt, c, big) {
          try { if (want(gG(), txt, big)) { take(txt); return; } } catch (e) { ERR(e); }
          return orig.apply(this, arguments);
        };
      }
    } catch (e) { ERR(e); }
    // 다른 길로 들어온 것도 잡는다(내부에서 원래 pop을 부를 때)
    setInterval(function () {
      try {
        var g = gG(); if (!g || !g.pops) return;
        if (g !== curG && !g.over) { curG = g; items = []; hide(); }
        if (!g.over || window.__overpopOff) return;
        var keep = [], hit = 0;
        for (var i = 0; i < g.pops.length; i++) { var p = g.pops[i]; if (!p.big && DAILY.test(String(p.txt || ''))) { take(p.txt); hit++; } else keep.push(p); }
        if (hit) g.pops = keep;
      } catch (e) { ERR(e); }
    }, 50);
    window.__overpop = { stat: function () { return { items: items.slice(), caught: caught, shown: !!(el && el.style.display === 'block'), rect: el ? el.getBoundingClientRect().toJSON() : null }; } };
    return true;
  }
  if (!install()) { var n = 0, iv = setInterval(function () { try { if (install() || ++n > 120) clearInterval(iv); } catch (e) { ERR(e); clearInterval(iv); } }, 250); }
})();
