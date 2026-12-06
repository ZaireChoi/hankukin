/* ascend_gfxsafe2.js - v5.51 속도 15: 전투 중 그래픽 단계를 바꿔도 멈추지 않게
   문제(측정): 전투 중 그래픽 단계가 바뀌면 그림자 켜기·끄기, 가벼운 화면 처리로 바꾸기 등 여러 기능이 그 자리에서 바뀌어
   화면 재질을 새로 준비하느라 3.5~11초 멈췄다. 전투 중 바뀌는 길: (1) 초당 16장 아래면 게임이 바로 낮춤 (2) 일시정지 메뉴·설정.
   고침: 전투가 시작될 때의 그래픽 단계를 그 전투가 끝날 때까지 유지한다(gfxMode()가 그 값을 돌려줌).
   새 단계는 저장만 해 두고 다음 전투 시작(출격 카드가 덮고 있는 동안) 또는 전투에서 나갈 때 적용한다.
   끄기: window.__gfxsafeOff = 1. 오류: window.__gfxsafeErr. 미룬 횟수: window.__gfxsafeN */
(function () {
  if (window.__gfxsafeHk) return;
  var ERR = function (e) { (window.__gfxsafeErr = window.__gfxsafeErr || []).length < 6 && window.__gfxsafeErr.push(String(e).slice(0, 160)); };
  var latched = null, told = 0;
  window.__gfxsafeN = 0;
  function inBattle() { try { return typeof G !== 'undefined' && G && !G.over; } catch (e) { return false; } }
  function L(ko, en) { try { return typeof LANG !== 'undefined' && LANG !== 'ko' ? en : ko; } catch (e) { return ko; } }
  function install() {
    if (typeof gfxMode !== 'function' || typeof R3 === 'undefined' || !R3 || typeof R3.applyGfx !== 'function' || typeof newMatch !== 'function' || typeof leaveMatch !== 'function') return false;
    window.__gfxsafeHk = 1;
    var real = gfxMode;
    gfxMode = function () {
      var m = real.apply(this, arguments);
      if (window.__gfxsafeOff || latched == null || !inBattle()) return m;
      return latched;
    };
    var ag = R3.applyGfx;
    R3.applyGfx = function () {
      try {
        if (!window.__gfxsafeOff && latched != null && inBattle() && real() !== latched) {
          window.__gfxDefer = 1; window.__gfxsafeN++;
          if (!told && typeof toast === 'function') { told = 1; setTimeout(function () { try { toast(L('그래픽 변경은 다음 전투부터 적용됩니다', 'Graphics change applies from the next battle'), 3000); } catch (e) { } }, 50); }
          return;   // 전투 중에는 아무것도 다시 잡지 않는다(같은 해상도로 다시 잡기만 해도 0.5초 멈춤 측정)
        }
      } catch (e) { ERR(e); }
      return ag.apply(this, arguments);
    };
    var nm = newMatch;
    newMatch = function () {
      latched = null;
      try { if (window.__gfxDefer) { window.__gfxDefer = 0; R3.applyGfx(); } } catch (e) { ERR(e); }
      try { if (R3.r && R3.sun && (R3.r.shadowMap.enabled !== (real() === 'high') || R3.sun.castShadow !== (real() === 'high'))) R3.applyGfx(); } catch (e) { ERR(e); }   // 그래픽 값과 실제 그림자 상태가 다르면 시작 전에 맞춘다
      var res = nm.apply(this, arguments);
      try { latched = real(); } catch (e) { ERR(e); }
      return res;
    };
    var lm = leaveMatch;
    leaveMatch = function () {
      var res = lm.apply(this, arguments);
      latched = null;
      try { if (window.__gfxDefer) { window.__gfxDefer = 0; R3.applyGfx(); if (typeof syncSettingsUI === 'function') syncSettingsUI(); } } catch (e) { ERR(e); }
      return res;
    };
    window.__gfxsafe = { latched: function () { return latched; }, real: real };
    return true;
  }
  if (!install()) { var n = 0, iv = setInterval(function () { try { if (install() || ++n > 120) clearInterval(iv); } catch (e) { ERR(e); clearInterval(iv); } }, 250); }
})();
