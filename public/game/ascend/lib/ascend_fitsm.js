/* ascend_fitsm.js - v5.43 화면 배치: 낮은 화면(휴대폰 가로 1008x432 등)에서 한 화면에 들어가게
   - 출석 보상(#ev348): 달력 네 번째 줄이 아래로 잘려 스크롤이 생겼다(측정 432/500, 사진). 달력 칸 높이를 남은 높이에 맞춰 나눈다.
   - 격납고 제원 칸의 기체 설명(#mlDesc2): 글이 길어 아래 '재사용' 막대가 가려졌다(사진). 낮은 화면에서는 두 줄로 줄인다.
   끄기: window.__fitsmOff = 1. 오류: window.__fitsmErr. */
(function () {
  if (window.__fitsmHk) return; window.__fitsmHk = 1;
  var ERR = function (e) { (window.__fitsmErr = window.__fitsmErr || []).length < 6 && window.__fitsmErr.push(String(e).slice(0, 160)); };
  function fitEvent() {
    var ov = document.getElementById('ev348'); if (!ov || !ov.getClientRects().length) return;   // 화면 고정(fixed) 칸은 offsetParent가 비어 있어 이것으로 본다
    var cal = ov.querySelector('.cal'); if (!cal) return;
    var ds = cal.querySelectorAll('.d'); if (!ds.length) return;
    var small = innerHeight < 620;
    var bars = ov.querySelectorAll('.bar');
    for (var i = 0; i < bars.length; i++) { bars[i].style.margin = small ? '6px 0' : ''; bars[i].style.padding = small ? '6px 12px' : ''; }
    var eh = ov.querySelector('.eh b'); if (eh) eh.style.fontSize = small ? '18px' : '';
    // 원래 크기로 되돌린 뒤 넘치는지 잰다
    for (i = 0; i < ds.length; i++) { ds[i].style.height = ''; ds[i].style.aspectRatio = ''; ds[i].style.minHeight = ''; }
    var rows = Math.ceil(ds.length / 7), gap = parseFloat(getComputedStyle(cal).rowGap) || 6;
    var top = cal.getBoundingClientRect().top, cb = cal.getBoundingClientRect().bottom, endB = cb, kid = cal.nextElementSibling;
    while (kid) { endB = Math.max(endB, kid.getBoundingClientRect().bottom); kid = kid.nextElementSibling; }
    var tail = endB - cb, avail = innerHeight - top - 12 - tail;
    if (endB <= innerHeight - 8) return;
    var h = Math.max(34, Math.floor((avail - gap * (rows - 1)) / rows));
    for (i = 0; i < ds.length; i++) { ds[i].style.height = h + 'px'; ds[i].style.aspectRatio = 'auto'; ds[i].style.minHeight = '0'; }
    ov.dataset.fit = h;
  }
  function fitDesc() {
    var d = document.getElementById('mlDesc2'); if (!d) return;
    var small = innerHeight < 620, t = d.firstElementChild;
    d.style.margin = small ? '4px 0 2px' : ''; d.style.padding = small ? '4px 8px' : ''; d.style.fontSize = small ? '11px' : ''; d.style.lineHeight = small ? '1.35' : '';
    if (t) { t.style.display = small ? '-webkit-box' : ''; t.style.webkitLineClamp = small ? '2' : ''; t.style.webkitBoxOrient = small ? 'vertical' : ''; t.style.overflow = small ? 'hidden' : ''; }
  }
  /* 은하 지도 장 카드(.chc): 휴대폰 가로에서 오른쪽 칸이 화면 밖(오른쪽 끝 1042>1008)으로 나가고 '이야기 계속' 버튼이 아래로 잘렸다(측정·사진).
     낮은 화면에서는 두 칸 너비를 카드 안에 맞추고, 행성 기록 글(v5.36)을 두 줄로 줄이고, 그래도 넘치면 숨긴다. */
  function fitRpg() {
    var c = document.querySelector('#epiP .chc'); if (!c || !c.getClientRects().length) return;
    var small = innerHeight < 620 || innerWidth < 1100, art = c.querySelector('.chc-art'), side = c.querySelector('.chc-side'), lore = c.querySelector('.loreP');
    if (!small) { c.style.removeProperty('grid-template-columns'); return; }
    if (getComputedStyle(c).display === 'grid') c.style.setProperty('grid-template-columns', 'minmax(0,42%) minmax(0,1fr)', 'important');   // 원래 156px 220px 고정이라 카드 폭(333)을 넘었다
    if (side) { side.style.minWidth = '0'; side.style.overflow = 'hidden'; }
    if (lore) { lore.style.display = '-webkit-box'; lore.style.webkitLineClamp = '2'; lore.style.webkitBoxOrient = 'vertical'; lore.style.overflow = 'hidden'; lore.style.marginTop = '4px'; lore.style.marginBottom = '4px'; }
    var go = c.querySelector('#epiGo'), cr = c.getBoundingClientRect();
    if (go && lore && (go.getBoundingClientRect().bottom > Math.min(cr.bottom, innerHeight) - 2 || lore.getBoundingClientRect().bottom > go.getBoundingClientRect().top - 4)) lore.style.display = 'none';
  }
  /* v5.44 상점 '재화·보급' 탭: 휴대폰 가로(1008x432)에서 맨 아래 안내 글(확률·천장 설명)이 아래로 12px 잘렸다(측정 bottom 444>432, 사진).
     칸 사이 간격 22px를 낮은 화면에서만 10px로 줄인다. */
  var shopCss = null;
  try { shopCss = document.createElement('style'); shopCss.id = 'fitsmShop'; shopCss.textContent = '@media (max-height:620px){#rpg.fx-shop #rpgBody .hg{row-gap:10px!important}}'; document.head.appendChild(shopCss); } catch (e) { ERR(e); }
  var busy = false;
  function run() { busy = false; if (shopCss) shopCss.disabled = !!window.__fitsmOff; if (window.__fitsmOff) return; try { fitEvent(); } catch (e) { ERR(e); } try { fitDesc(); } catch (e) { ERR(e); } try { fitRpg(); } catch (e) { ERR(e); } }
  function kick() { if (busy) return; busy = true; requestAnimationFrame(run); }
  try { new MutationObserver(function () { if (document.getElementById('ev348') || document.getElementById('mlDesc2') || document.getElementById('epiP')) kick(); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { ERR(e); }
  addEventListener('resize', kick);
  window.__fitsm = { run: run };
})();
