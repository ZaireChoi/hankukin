/* ASCEND v4.52 — screen polish pass (user 12-01: "메인화면이 정리되지 않고 있어", "글자와 버튼 때문에 바탕 로봇이 안 보이고 머리가 잘린다, 로봇 그림을 약간 작게",
   "파일럿 화면은 여백이 너무 많다", "일일 보급 받기 디자인이 통일되지 않는다", screens cut off on the left on the phone)
   · phones in landscape draw under the camera cut-out: every full-screen page now keeps clear of it (safe-area insets) and the page
     background is dark (a white strip showed on the left)
   · wide/short screens (phones): the hangar art shows the WHOLE robot, a little smaller, over a soft blurred copy of itself — the head
     is no longer cut off; the lobby is re-laid like a mobile game lobby: one top bar, logo + reward chips on the left, mode buttons in
     one right column ending above the dock, a full-width dock at the bottom, the duplicate profile card and footer hidden
   · the expedition "daily supply" button uses the same pill style as the other header chips (amber accent)
   · pilot dossier: compact dashboard that fits one screen (3 columns on wide screens, 2 on phones, small stat tiles) */
(function () {
  'use strict';
  if (document.getElementById('ui2Css')) return;
  var s = document.createElement('style'); s.id = 'ui2Css';
  var SA = 'env(safe-area-inset-left)', SR = 'env(safe-area-inset-right)';
  s.textContent = [
    'html,body{background:#04070e}',
    // full-screen pages: keep clear of the camera cut-out
    '#gw348,#ev348,#pilotDos .wrap,#sktOv{padding-left:max(18px,' + SA + ')!important;padding-right:max(18px,' + SR + ')!important}',
    '#garage{left:' + SA + '!important;right:' + SR + '!important}',
    '#rpg{padding-left:' + SA + ';padding-right:' + SR + '}',
    '#menu .lb{margin-left:' + SA + ';margin-right:' + SR + '}',
    // hangar art: whole robot visible on wide screens
    '#homeArt .ha-fg{position:absolute;inset:0;background:url(bg/hangar.jpg) 50% 100%/auto 100% no-repeat;filter:brightness(.86) saturate(1.05);pointer-events:none;display:none}',
    '@media (min-aspect-ratio:185/100){#homeArt .ha-bg{filter:blur(14px) brightness(.45) saturate(1.1)!important}#homeArt .ha-fg{display:block}}',
    // daily supply = header chip style
    '#rpgDaily{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:17px;border:1px solid rgba(255,209,102,.65);background:linear-gradient(180deg,rgba(255,209,102,.16),rgba(255,209,102,.05));color:#ffe3a0;font:800 13px "Noto Sans KR",sans-serif;white-space:nowrap;box-shadow:0 0 12px rgba(255,209,102,.18);animation:dlyPulse 2.4s ease-in-out infinite}',
    '#rpgDaily:hover{background:rgba(255,209,102,.24)}@keyframes dlyPulse{50%{box-shadow:0 0 18px rgba(255,209,102,.38)}}',
    // phone landscape lobby
    '@media (max-height:560px) and (orientation:landscape){' +
      '#menu .lb-top{top:6px!important;left:12px!important;right:12px!important}' +
      '#menu #lbyChip small{display:none!important}#menu #lbyChip{height:36px!important}' +
      '#menu .lb-left{top:50px!important;left:14px!important;right:auto!important;width:auto!important;gap:6px!important}' +
      '#menu .logo .tagl{display:none!important}#menu .logo h1{font-size:30px!important;line-height:1!important;margin:0!important}' +
      '#menu #lbyLoop{flex-wrap:wrap;gap:6px!important;max-width:44vw}#menu #lbyLoop>*{height:26px!important;min-height:0!important;padding:0 10px!important;font-size:11.5px!important;line-height:26px!important}' +
      '#menu .lb-right,#menu .lb-foot{display:none!important}' +
      '#menu .hm-stack{top:50px!important;bottom:70px!important;right:12px!important;left:auto!important;width:min(270px,31vw)!important;gap:6px!important;justify-content:flex-start!important;overflow:visible}' +
      '#menu #lbyMain{gap:6px!important}#menu #lbyMain .lbyCard{min-height:0!important;height:auto!important;padding:7px 12px!important}#menu #lbyMain .lbyCard .ss{display:none!important}#menu #lbyMain .lbyCard .tt{font-size:15px!important}#menu #lbyMain .lbyCard .ic{width:30px!important;height:30px!important}' +
      '#menu #lbySub{grid-template-columns:1fr 1fr!important;gap:6px!important}#menu #lbySub .lbyCard{min-height:0!important;height:34px!important;width:auto!important;padding:0 8px!important;justify-content:center}#menu #lbySub .lbyCard .tt{font-size:12.5px!important;white-space:nowrap}#menu #lbySub .lbyCard .ic,#menu #lbySub .lbyCard .ss{display:none!important}' +
      '#menu #lbyDock{left:12px!important;right:12px!important;width:auto!important;transform:none!important;bottom:6px!important;top:auto!important;height:56px!important;justify-content:space-around!important;padding:2px 6px!important}#menu #lbyDock>*{height:50px!important}' +
    '}',
    // pilot dossier: one-screen dashboard
    '#pilotDos .wrap{max-width:1240px!important;padding-top:12px!important;padding-bottom:16px!important}#pilotDos .top{margin-bottom:8px!important}#pilotDos .top b{font-size:20px!important}',
    '#pilotDos .pn{padding:10px 12px!important}#pilotDos .sec{margin-bottom:6px!important}',
    '#pilotDos .hero{grid-template-columns:96px 1fr minmax(240px,300px)!important;gap:12px!important}#pilotDos .ins{width:96px!important;height:96px!important}#pilotDos .ins svg{width:62px;height:62px}',
    '#pilotDos .cs{font-size:30px!important}#pilotDos .rk{font-size:15px!important;margin:2px 0!important}#pilotDos .xp{margin:6px 0 4px!important;height:6px!important}#pilotDos .stamp{font-size:10px!important;padding:1px 8px!important}#pilotDos .btn{margin-top:6px!important;padding:6px 12px!important;font-size:12px!important}',
    '#pilotDos .card img{width:64px!important;height:64px!important}#pilotDos .cols{margin-top:10px!important;gap:10px!important;grid-template-columns:1.5fr 1fr 1fr!important}',
    '#pilotDos .st{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important}#pilotDos .st div{padding:6px 8px!important}#pilotDos .st b{font-size:18px!important}#pilotDos .st span{font-size:10.5px!important}',
    '#pilotDos .wrap>.pn[style*="margin-top"]{margin-top:10px!important}#pilotDos .ladder .s{width:58px!important;padding:5px 2px!important}#pilotDos .ladder .s svg{width:26px;height:26px}',
    '@media (max-width:900px){#pilotDos .hero{grid-template-columns:72px 1fr!important}#pilotDos .hero>.pn:last-child{grid-column:1/-1}#pilotDos .ins{width:72px!important;height:72px!important}#pilotDos .cs{font-size:24px!important}#pilotDos .cols{grid-template-columns:1fr 1fr!important}#pilotDos .cols>.pn:first-child{grid-column:1/-1}#pilotDos .st{grid-template-columns:repeat(4,minmax(0,1fr))!important}}',
    '@media (max-height:560px) and (orientation:landscape){#pilotDos .hero{grid-template-columns:72px 1fr minmax(220px,280px)!important}#pilotDos .hero>.pn:last-child{grid-column:auto}#pilotDos .ins{width:64px!important;height:64px!important}#pilotDos .cols{grid-template-columns:1.6fr 1fr 1fr!important}#pilotDos .cols>.pn:first-child{grid-column:auto}#pilotDos .card img{width:52px!important;height:52px!important}#pilotDos .st b{font-size:16px!important}}'
  ].join('');
  document.head.appendChild(s);
  // the sharp, whole-robot layer of the hangar art
  setInterval(function () { try { var h = document.getElementById('homeArt'); if (h && !h.querySelector('.ha-fg')) { var f = document.createElement('div'); f.className = 'ha-fg'; var bg = h.querySelector('.ha-bg'); if (bg && bg.nextSibling) h.insertBefore(f, bg.nextSibling); else h.appendChild(f); } } catch (e) { } }, 700);
  // frames whose own model has stubby legs: lengthen the thigh along its bone and keep the feet on the ground
  var LEGS = { emp_mp_assault: 1.32 };
  window.__legFix = LEGS;
  var legFix = function (inst, key) { try { var s = LEGS[key]; if (!s || !inst || !inst.obj || inst.__lf) return; inst.__lf = 1; var T = window.THREE, b = {}; inst.obj.traverse(function (o) { if (o.isBone) b[o.name] = o; }); if (!b.LeftUpLeg || !b.RightUpLeg || !b.LeftFoot) return;
      inst.obj.updateMatrixWorld(true); var v = new T.Vector3(); b.LeftFoot.getWorldPosition(v); var y0 = v.y;
      ['Left', 'Right'].forEach(function (sd) { b[sd + 'UpLeg'].scale.y *= s; if (b[sd + 'Foot']) b[sd + 'Foot'].scale.y /= s; });
      inst.obj.updateMatrixWorld(true); b.LeftFoot.getWorldPosition(v); var p = inst.obj.parent; var k = p ? p.getWorldScale(new T.Vector3()).y : 1; inst.obj.position.y += (y0 - v.y) / (k || 1); } catch (e) { window.__legErr = String(e).slice(0, 120); } };
  var hook = function () { if (typeof mdlInstance !== 'function' || mdlInstance.__lf) return; var mi = mdlInstance; mdlInstance = function (k) { var r = mi.apply(this, arguments); try { var key = k; if (r) legFix(r, key); } catch (e) { } return r; }; mdlInstance.__lf = 1; window.mdlInstance = mdlInstance; };
  setInterval(function () { try { hook(); } catch (e) { } }, 500);
})();
