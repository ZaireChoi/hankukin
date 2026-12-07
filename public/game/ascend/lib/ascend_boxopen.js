/* ascend_boxopen.js - v5.61 재미 13: 승리 상자 여는 연출
   전에는 하루 첫 3승 보상 상자가 글자 띠 한 줄로만 나왔다. 이제 상자가 흔들리고 뚜껑이 열리며 빛이 터진 뒤 보상이 떠오른다.
   보상 등급마다 색이 다르다(금화 금색, 희귀 파랑, 영웅 보라, 전설 주황 금색 + 빛줄기 더 큼). 약 2.8초, 화면 누르기를 막지 않는다.
   기존 글자 띠(#lp348)에 '승리 상자'가 뜨는 순간을 보고 그 띠는 숨기고 이 연출을 대신 보여 준다. 보상 계산은 그대로.
   끄기: window.__boxopenOff = 1. 오류: window.__boxopenErr */
(function () {
  if (window.__boxopenHk) return; window.__boxopenHk = 1;
  var ERR = function (e) { (window.__boxopenErr = window.__boxopenErr || []).length < 6 && window.__boxopenErr.push(String(e).slice(0, 160)); };
  var css = document.createElement('style');
  css.textContent =
    '#bxo{position:fixed;left:50%;top:26%;transform:translateX(-50%);z-index:9705;pointer-events:none;text-align:center;font-family:"Noto Sans KR",sans-serif;width:min(92vw,420px);padding:14px 0 18px;background:radial-gradient(ellipse at 50% 55%,rgba(4,8,16,.82) 0,rgba(4,8,16,.55) 45%,transparent 72%)}' +
    '#bxo .cap{display:inline-block;margin-bottom:14px;padding:3px 12px;border-radius:10px;background:rgba(8,12,22,.85);border:1px solid rgba(207,224,242,.35);color:#cfe0f2;font:700 12px "Noto Sans KR",sans-serif;letter-spacing:.2em;opacity:0;animation:bxoIn .3s ease-out forwards}' +
    '#bxo .stage{position:relative;height:96px;margin:4px auto 0;width:120px}' +
    '#bxo .ray{position:absolute;left:50%;top:58px;width:220px;height:220px;margin:-110px 0 0 -110px;border-radius:50%;opacity:0;transform:scale(.2);background:repeating-conic-gradient(var(--c) 0 9deg,transparent 9deg 30deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 68%);mask:radial-gradient(circle,#000 18%,transparent 68%);animation:bxoRay 1.6s ease-out .95s forwards}' +
    '#bxo .glow{position:absolute;left:50%;top:58px;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;background:radial-gradient(circle,var(--c),transparent 70%);opacity:0;animation:bxoGlow 1.2s ease-out .9s forwards}' +
    '#bxo .box{position:absolute;left:50%;bottom:6px;width:64px;height:44px;margin-left:-32px;animation:bxoShake .75s ease-in-out .15s 1}' +
    '#bxo .body{position:absolute;inset:10px 0 0 0;border-radius:4px;background:linear-gradient(#2c3a52,#16202f);border:2px solid #c9a24a;box-shadow:inset 0 -6px 0 rgba(0,0,0,.25)}' +
    '#bxo .body:after{content:"";position:absolute;left:50%;top:-2px;bottom:-2px;width:10px;margin-left:-5px;background:#c9a24a}' +
    '#bxo .lid{position:absolute;left:-4px;right:-4px;top:0;height:14px;border-radius:4px 4px 2px 2px;background:linear-gradient(#3b4d6b,#24324a);border:2px solid #e0bb5c;transform-origin:10% 100%;animation:bxoLid .55s cubic-bezier(.3,1.4,.5,1) .9s forwards}' +
    '#bxo .lid:after{content:"";position:absolute;left:50%;top:-2px;bottom:-2px;width:10px;margin-left:-5px;background:#e0bb5c}' +
    '#bxo .rw{margin-top:6px;display:flex;flex-direction:column;gap:3px;align-items:center}' +
    '#bxo .it{opacity:0;transform:translateY(10px) scale(.8);padding:5px 14px;border-radius:10px;background:rgba(8,12,22,.88);border:1px solid var(--c);color:#fff;font:800 15px "Noto Sans KR",sans-serif;box-shadow:0 0 14px var(--c);animation:bxoUp .45s cubic-bezier(.2,1.5,.5,1) forwards}' +
    '#bxo .it i.cn{display:none}' +
    '#bxo.out{transition:opacity .45s;opacity:0}' +
    '@keyframes bxoIn{to{opacity:1}}' +
    '@keyframes bxoShake{0%,100%{transform:rotate(0)}15%{transform:rotate(-7deg)}30%{transform:rotate(6deg)}45%{transform:rotate(-5deg) translateY(-2px)}60%{transform:rotate(4deg)}75%{transform:rotate(-2deg)}}' +
    '@keyframes bxoLid{to{transform:translate(-6px,-20px) rotate(-38deg)}}' +
    '@keyframes bxoRay{0%{opacity:0;transform:scale(.2) rotate(0)}25%{opacity:.85}100%{opacity:0;transform:scale(1) rotate(40deg)}}' +
    '@keyframes bxoGlow{0%{opacity:0;transform:scale(.4)}30%{opacity:1}100%{opacity:0;transform:scale(1.6)}}' +
    '@keyframes bxoUp{to{opacity:1;transform:none}}' +
    '@media (min-height:501px){#bxo .stage{height:120px}#bxo .box{transform-origin:50% 100%;scale:1.45}#bxo .it{font-size:17px}}' +
    '@media (max-height:500px){#bxo{top:12%}#bxo .stage{height:80px}#bxo .it{font-size:14px;padding:4px 12px}}';
  document.head.appendChild(css);
  var tier = function (t) {
    if (/전설|Legendary/.test(t)) return ['#ffb347', 2];
    if (/영웅|Epic/.test(t)) return ['#c58cff', 1];
    if (/희귀|Rare/.test(t)) return ['#6fc3ff', 1];
    return ['#ffd66b', 0];
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var tm = 0;
  var play = function (cap, items) {
    var o = document.getElementById('bxo'); if (o) o.remove(); clearTimeout(tm);
    var best = ['#ffd66b', 0]; items.forEach(function (t) { var q = tier(t); if (q[1] >= best[1]) best = q; });
    o = document.createElement('div'); o.id = 'bxo'; o.style.setProperty('--c', best[0]);
    var h = '<div class="cap">' + esc(cap) + '</div><div class="stage"><div class="ray"' + (best[1] >= 2 ? ' style="width:300px;height:300px;margin:-150px 0 0 -150px"' : '') + '></div><div class="glow"></div><div class="box"><div class="body"></div><div class="lid"></div></div></div><div class="rw">';
    items.forEach(function (t, i) { h += '<div class="it" style="--c:' + tier(t)[0] + ';animation-delay:' + (1.15 + i * .18).toFixed(2) + 's">' + esc(t) + '</div>'; });
    o.innerHTML = h + '</div>'; document.body.appendChild(o);
    window.__boxopenN = (window.__boxopenN || 0) + 1;
    tm = setTimeout(function () { o.classList.add('out'); setTimeout(function () { o.remove(); }, 500); }, 2800 + items.length * 180);
  };
  var last = '', lastT = 0;
  var check = function (b) {
    try {
      if (window.__boxopenOff || !b) return;
      var txt = b.textContent || '';
      if (!/승리 상자|VICTORY BOX/.test(txt)) { b.style.visibility = ''; return; }
      if (b.innerHTML === last && Date.now() - lastT < 1500) { b.style.visibility = 'hidden'; return; }
      last = b.innerHTML; lastT = Date.now();
      var sm = b.querySelector('small'), cap = sm ? sm.textContent.trim() : '';
      var rest = txt.replace(cap, '').trim();
      var items = rest.split(/\s*·\s*/).filter(function (s) { return s; });
      if (!items.length) return;
      b.style.visibility = 'hidden';
      play(cap, items);
    } catch (er) { ERR(er); }
  };
  var mo = null, hook = function () {
    try {
      var b = document.getElementById('lp348'); if (!b || b.__bxo) return; b.__bxo = 1;
      mo = new MutationObserver(function () { check(b); }); mo.observe(b, { childList: true, characterData: true, subtree: true });
      check(b);
    } catch (er) { ERR(er); }
  };
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) if (ms[i].addedNodes[j].id === 'lp348') { var n = ms[i].addedNodes[j]; setTimeout(function () { hook(); check(n); }, 0); return; } }).observe(document.body, { childList: true });
  setInterval(hook, 2000);
})();
