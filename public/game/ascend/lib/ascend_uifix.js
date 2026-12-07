/* ascend_uifix.js - v5.62 작은 화면 꾸밈 바로잡기 모음
   1) 임무 진행 막대: 전역 '.bar' 규칙(능력치 표용 3칸 격자 54px 1fr 38px)이 임무 막대에도 걸려,
      다 채운 임무(3/3)도 막대가 앞 54px 칸만 차 보였다(측정: 막대 419px 중 54px). 임무 막대만 원래 한 줄 막대로 되돌린다.
   끄기: window.__uifixOff = 1 (다음 새로고침부터). */
(function () {
  if (window.__uifixHk || window.__uifixOff) return; window.__uifixHk = 1;
  var s = document.createElement('style'); s.id = 'ascUiFix';
  s.textContent = '.m3row .bar{display:block!important;grid-template-columns:none!important;margin:5px 0 0!important}';
  (document.head || document.documentElement).appendChild(s);
})();
