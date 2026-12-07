/* ascend_uifix.js - v5.62 작은 화면 꾸밈 바로잡기 모음
   1) 임무 진행 막대: 전역 '.bar' 규칙(능력치 표용 3칸 격자 54px 1fr 38px)이 임무 막대에도 걸려,
      다 채운 임무(3/3)도 막대가 앞 54px 칸만 차 보였다(측정: 막대 419px 중 54px). 임무 막대만 원래 한 줄 막대로 되돌린다.
   2) v5.63 전투 일시정지 메뉴: 휴대폰 가로(높이 432)에서 단추 8개가 한 줄씩 쌓여 메뉴 높이 528px > 화면 432px,
      '전장 이탈'이 잘리고 '홈으로'가 안 보였다. 낮은 화면에서는 단추를 두 줄로 놓는다(계속은 한 줄 전체).
      또 오른쪽 기술 단추가 어두운 바탕 위로 올라와 있어 일시정지 화면을 기술 단추보다 위로 올린다.
   3) v5.64 로그인 알림('로그인하면 기록이 저장돼요'): 낮은 화면에서 왼쪽 아래로 옮겨져 있어 아래 단추(격납고·동료·성장) 글자를
      약 5초 가렸다. 위쪽 줄 가운데(상점 단추와 오른쪽 아이콘 사이 빈 곳)로 옮긴다.
   끄기: window.__uifixOff = 1 (다음 새로고침부터). */
(function () {
  if (window.__uifixHk || window.__uifixOff) return; window.__uifixHk = 1;
  var s = document.createElement('style'); s.id = 'ascUiFix';
  s.textContent =
    '.m3row .bar{display:block!important;grid-template-columns:none!important;margin:5px 0 0!important}' +
    '#pause{z-index:8000}' +
    '@media (max-height:520px){body .hkacc-toast{top:12px!important;bottom:auto!important;left:59%!important;transform:translateX(-50%)!important}}' +
    '@media (max-height:520px){' +
      '#pause .panel{max-width:640px!important;padding:14px 18px}' +
      '#pause .panel h2{margin:0}' +
      '#pause .col{display:grid!important;grid-template-columns:1fr 1fr;gap:7px;margin-top:8px!important}' +
      '#pause .col>button{min-height:38px;padding:7px 10px}' +
      '#pause #pzResume{grid-column:1/-1}' +
    '}';
  (document.head || document.documentElement).appendChild(s);
})();
