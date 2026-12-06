/* ascend_navfix.js - v5.44 화면 배치: 전투 기술 진화(#sktOv) 화면의 오른쪽 위 이동 버튼
   문제(측정·사진, 1440x810과 1008x432 둘 다):
   - 진화 화면에는 자기 '이전·처음' 버튼(#sktBack, #sktHome)이 있는데, 모든 화면 공통 이동 버튼(#nav348)이 그 위에 겹쳐 떠서
     1440 크기에서는 자기 버튼 왼쪽 끝이 공통 버튼 옆으로 반쯤 삐져나와 보였다.
   - 더 큰 문제: 보이는 공통 '이전' 버튼을 누르면 진화 화면은 그대로 두고 그 아래 성장 창(gw348)만 닫혔다.
     공통 버튼이 아는 창 목록에 진화 화면이 없어서다. 사용자는 눌러도 화면이 안 바뀌고 버튼만 사라지는 것으로 보인다.
   고침: 진화 화면이 열려 있으면 공통 '이전'은 진화 화면을 닫고(성장 창으로 돌아감), 공통 '처음'은 진화 화면의 처음 버튼을 누른다.
         공통 버튼이 떠 있는 동안 진화 화면 자기 이전·처음 버튼은 자리만 남기고 숨긴다(같은 버튼 두 벌 방지).
   끄기: window.__navfixOff = 1. 오류: window.__navfixErr. 횟수: window.__navfixN. */
(function () {
  if (window.__navfixHk) return; window.__navfixHk = 1;
  var ERR = function (e) { (window.__navfixErr = window.__navfixErr || []).length < 6 && window.__navfixErr.push(String(e).slice(0, 160)); };
  window.__navfixN = 0;
  try {
    var st = document.createElement('style'); st.id = 'navfixCss';
    st.textContent = 'html.nfOn #sktOv #sktBack,html.nfOn #sktOv #sktHome{visibility:hidden!important;pointer-events:none!important}';
    document.head.appendChild(st);
  } catch (e) { ERR(e); }
  var navShown = function () { var n = document.getElementById('nav348'); return !!(n && n.style.display !== 'none' && n.getClientRects().length); };
  function tick() {
    try {
      var on = !window.__navfixOff && !!document.getElementById('sktOv') && navShown();
      var h = document.documentElement; if (h.classList.contains('nfOn') !== on) h.classList.toggle('nfOn', on);
    } catch (e) { ERR(e); }
  }
  setInterval(tick, 200);
  // 공통 버튼의 원래 onclick보다 먼저(문서 잡기 단계) 받는다
  document.addEventListener('click', function (ev) {
    try {
      if (window.__navfixOff) return;
      var t = ev.target && ev.target.closest && ev.target.closest('#navBack,#navHome'); if (!t) return;
      var o = document.getElementById('sktOv'); if (!o) return;
      var mine = o.querySelector(t.id === 'navBack' ? '#sktBack' : '#sktHome'); if (!mine) return;
      ev.stopPropagation(); ev.stopImmediatePropagation(); ev.preventDefault();
      window.__navfixN++; mine.click(); setTimeout(tick, 0);
    } catch (e) { ERR(e); }
  }, true);
  window.__navfix = { tick: tick };
})();
