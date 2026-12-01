/* ASCEND v4.62 — pre-battle screens on ONE screen (user 12-01: "왠만한 모든 대기 화면은 한 화면에 다 보여야 한다 · 스크롤 금지 ·
   기존 게임들을 참조해라"). Reference: Blue Archive formation screen (slots + one Sortie button; the unit picker opens only when you
   tap "Edit squad"), NIKKE/HSR pre-battle (enemy + reward info on one side, start button bottom-right).
   · Squad Dungeon: stage, power, 5 squad slots, map line, Sortie. Unit / support / ace pickers live behind "Edit squad" as tabs.
   · Orbit Front 5v5: lane + role on the left, drone set on the right, Start bottom-right. The skin shop is not part of the
     pre-battle screen any more (skins live in the hangar's Paint & marks).
   · Duel arena: header + stats, three opponents side by side, weekly ranking as a narrow column.
   The original screens are restyled in place (their own buttons keep working). No emoji. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var EN = function () { return typeof LANG !== 'undefined' && LANG === 'en'; };
  var L2 = function (k, e) { return EN() ? e : k; };
  var SA = 'max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))';
  var GEAR = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  var css = function () {
    var o = $('scrCss'); if (o && o.getAttribute('data-v') === '489') return; if (o) o.remove(); var s = document.createElement('style'); s.id = 'scrCss'; s.setAttribute('data-v', '489');
    var Q = '#sqOv>div>:nth-child(';
    s.textContent =
      /* ---------------- weekly boss (v4.89: one screen, info left, rewards right) ---------------- */
      '#wb348>div{width:min(880px,94vw)!important;max-height:calc(100vh - 16px)!important;overflow:hidden!important;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:18px;align-content:start;box-sizing:border-box;padding:clamp(10px,2.4vh,18px)!important}' +
      '#wb348>div>:nth-child(1){grid-column:1/-1}#wb348>div>:nth-child(2),#wb348>div>:nth-child(3),#wb348>div>:nth-child(n+9){grid-column:1}#wb348>div>:nth-child(n+4):nth-child(-n+8){grid-column:2}#wb348>div{grid-auto-flow:row dense}' +
      '#wb348>div>:nth-child(2){grid-row:2/span 2;align-self:start}#wb348>div>:nth-child(3){grid-row:4;align-self:center}#wb348>div>:nth-child(9){grid-row:5/span 2;align-self:end}#wb348>div>:nth-child(4){grid-row:2}#wb348>div>:nth-child(5){grid-row:3}#wb348>div>:nth-child(6){grid-row:4}#wb348>div>:nth-child(7){grid-row:5}#wb348>div>:nth-child(8){grid-row:6}#wb348>div>:nth-child(n+4):nth-child(-n+8){margin-top:0!important;margin-bottom:6px;align-self:center}#wb348>div>:nth-child(2){margin-top:4px!important}#wb348>div>:nth-child(n+9){margin-top:12px!important}' +
      '@media (max-aspect-ratio:1/1){#wb348>div{grid-template-columns:minmax(0,1fr)}#wb348>div>*{grid-column:1!important;grid-row:auto!important}}' +
      /* ---------------- settings (v4.75: one screen, two columns) ---------------- */
      '#rpg>.panel>.rh{padding-right:96px!important;padding-top:max(4px,env(safe-area-inset-top))!important}#rpg #rpgT{line-height:1.05!important;font-size:clamp(17px,4.6vh,22px)!important;margin:0!important}#rpg #rpgT::before{font-size:9px!important;line-height:1.3!important;margin:0!important}#rpg #rpgBack{display:none!important}#rpgBody .swd{display:inline-block;width:1em;height:1em;vertical-align:-.12em}' +
      '#settings .panel{position:fixed!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;width:min(980px,calc(100vw - 24px))!important;max-width:none!important;max-height:calc(100vh - 12px)!important;height:auto!important;margin:0!important;overflow:hidden!important;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-auto-flow:row dense;align-content:start;gap:clamp(4px,1.2vh,8px) clamp(12px,2vw,22px);padding:clamp(8px,2.2vh,18px) clamp(12px,2vw,22px)!important;box-sizing:border-box}' +
      '#settings .panel>.row:first-child{grid-column:1/-1;margin:0!important;padding-right:96px}#settings .panel>.row:first-child h2,#settings .panel>.row:first-child b{font-size:clamp(16px,4vh,22px)!important}' +
      '#settings .panel>.setrow{margin:0!important;padding:clamp(3px,1vh,8px) 10px!important;min-height:clamp(34px,9.5vh,52px);box-sizing:border-box;border-radius:10px;background:rgba(255,255,255,.03);font-size:clamp(11px,2.9vh,14px)!important;gap:8px}' +
      '#settings .panel>.setrow:nth-child(-n+5),#settings .panel>.setrow:nth-child(n+11){grid-column:1}#settings .panel>.setrow:nth-child(n+6):nth-child(-n+10){grid-column:2}#settings .panel>.setrow:nth-child(6){grid-row:span 2;flex-wrap:wrap;align-content:center}' +
      '#settings .panel select{padding:clamp(2px,.8vh,6px) 8px!important;font-size:clamp(11px,2.8vh,14px)!important;max-width:58%}#settings .panel .setrow button{padding:clamp(3px,.9vh,7px) 14px!important;font-size:clamp(11px,2.8vh,14px)!important}' +
      '#settings #volBox{margin:2px 0 0!important;width:100%;font-size:clamp(10px,2.6vh,13px)!important;gap:2px 10px!important}#settings #volBox input{height:clamp(14px,4vh,22px)}' +
      '@media (max-aspect-ratio:1/1){#settings .panel{grid-template-columns:minmax(0,1fr)}#settings .panel>.setrow{grid-column:1!important}#settings .panel>.setrow:nth-child(6){grid-row:auto}}' +
      /* ---------------- squad dungeon ---------------- */
      '#sqOv{overflow:hidden!important;padding:' + SA + '!important}' +
      '#sqOv>div{max-width:1180px!important;height:100%;display:flex;flex-direction:column;gap:clamp(4px,1.1vh,9px)}#sqOv>div>*{margin:0!important;flex:0 0 auto}' +
      Q + '1)>div>div{display:none}' + Q + '1) b{font-size:clamp(17px,4vh,22px)!important}' +
      Q + '1){order:1}' + Q + '2){order:2}' + Q + '3){order:3}#sqBar{order:4}' + Q + '6){order:5;flex:1 1 auto;min-height:0;align-content:center;flex-wrap:nowrap!important;overflow:hidden}' + Q + '4){order:6}' + Q + '14){order:9}' +
      Q + '5){display:none!important}' +
      '#sqOv:not(.sqE)>div>:nth-child(n+7):nth-child(-n+13){display:none!important}' +
      Q + '4){white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-top:6px!important;padding-bottom:6px!important}' +
      Q + '6)>div:last-child{flex:1 1 auto;min-width:0;overflow:hidden}' +
      Q + '3){padding-top:clamp(3px,1vh,8px)!important;padding-bottom:clamp(3px,1vh,8px)!important}' + Q + '2) button{width:clamp(30px,7vh,40px)!important;height:clamp(30px,7vh,40px)!important;padding:0!important}' +
      '#sqBar{display:flex;align-items:center;gap:6px}#sqBar small{color:#9fb6cf;margin-right:auto}' +
      '#sqBar button{all:unset;box-sizing:border-box;cursor:pointer;height:clamp(26px,6vh,32px);padding:0 14px;border-radius:8px;font-weight:800;font-size:clamp(11px,2.6vh,13px);border:1px solid rgba(255,255,255,.18);color:#dfe8f5;background:rgba(255,255,255,.04)}' +
      '#sqBar button.on{border-color:#ffd166;color:#ffd166;background:rgba(255,209,102,.1)}#sqBar button.edit{border-color:#7dffd0;color:#7dffd0}' +
      /* edit mode: slots stay visible, one picker tab at a time, the rest folds away */
      '#sqOv.sqE>div>:nth-child(2),#sqOv.sqE>div>:nth-child(3),#sqOv.sqE>div>:nth-child(4),#sqOv.sqE>div>:nth-child(14){display:none!important}' +
      '#sqOv.sqE>div>:nth-child(6){flex:0 0 auto}#sqOv.sqE>div>:nth-child(6)>div{transform:scale(.82);transform-origin:left center;margin-right:-18px!important}#sqOv.sqE>div>:nth-child(6){height:clamp(90px,25vh,124px)}' +
      '#sqOv.sqE>div>:nth-child(n+7):nth-child(-n+13){order:7}' +
      '#sqOv.sqE:not(.t1)>div>:nth-child(7),#sqOv.sqE:not(.t1)>div>:nth-child(8),#sqOv.sqE:not(.t2)>div>:nth-child(9),#sqOv.sqE:not(.t2)>div>:nth-child(10),#sqOv.sqE:not(.t3)>div>:nth-child(11),#sqOv.sqE:not(.t3)>div>:nth-child(12),#sqOv.sqE:not(.t3)>div>:nth-child(13){display:none!important}' +
      '#sqOv.sqE>div>:nth-child(9),#sqOv.sqE>div>:nth-child(11){display:none!important}' +
      '#sqOv.sqE #sqRoster,#sqOv.sqE>div>:nth-child(10){max-height:none!important;overflow:hidden!important;display:grid!important;grid-template-columns:repeat(auto-fill,minmax(clamp(82px,11vw,110px),1fr));gap:6px!important;flex:1 1 auto;min-height:0;align-content:start}' +
      '#sqOv.sqE #sqRoster>div,#sqOv.sqE>div>:nth-child(10)>div{width:auto!important;padding:4px!important}#sqOv.sqE #sqRoster img,#sqOv.sqE>div>:nth-child(10) img{width:clamp(34px,9vh,52px)!important;height:clamp(34px,9vh,52px)!important}' +
      '#sqOv.sqE #sqRoster small,#sqOv.sqE>div>:nth-child(10) small{display:none}' +
      '#sqOv [data-gear]{display:inline-grid!important;place-items:center;color:#cfd8e6}' +
      /* ---------------- hangar: Honkai Star Rail character-screen layout ---------------- */
      'body #garage{--sw:clamp(270px,31vw,380px);--rh:clamp(54px,15vh,96px);--tp:clamp(50px,13vh,72px)}' +
      'body #garage .top{height:var(--tp)!important;padding-left:max(14px,env(safe-area-inset-left))!important;padding-right:max(14px,env(safe-area-inset-right))!important}' +
      'body #garage .roster{left:max(14px,env(safe-area-inset-left))!important;right:calc(var(--sw) + 34px)!important;top:auto!important;bottom:max(10px,env(safe-area-inset-bottom))!important;width:auto!important;height:var(--rh)!important;overflow:hidden!important;padding:0!important;display:grid!important;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;align-items:stretch}' +
      'body #garage .roster .sec{display:none!important}' +
      'body #garage .roster .fc{margin:0!important;padding:0!important;min-width:0;height:100%!important;position:relative;border-radius:10px!important;overflow:hidden;display:block!important;clip-path:none!important;border:1px solid rgba(255,255,255,.12);border-bottom:3px solid var(--g,#9fb0cc)!important;background:radial-gradient(circle at 50% 35%,#1c2c48,#0a1020)!important}' +
      'body #garage .roster .fc img{display:block!important;width:100%!important;height:100%!important;object-fit:contain!important;margin:0!important;border:0!important;background:none!important}' +
      'body #garage .roster .fc>div{display:none!important}body #garage .roster .fc.on{border-color:#ffd166!important;box-shadow:0 0 0 1px #ffd166 inset,0 0 14px rgba(255,209,102,.35)}' +
      'body #garage .roster .fc .tag{position:absolute;top:2px;left:2px;right:auto;font-size:9px!important;padding:0 4px!important}body #garage .roster .fc.lock{filter:grayscale(.8) brightness(.6)}' +
      'body #garage canvas{left:max(14px,env(safe-area-inset-left))!important;right:auto!important;width:calc(100% - var(--sw) - 48px - env(safe-area-inset-left) - env(safe-area-inset-right))!important;top:var(--tp)!important;bottom:auto!important;height:calc(100% - var(--tp) - var(--rh) - 28px)!important}' +
      'body #garage .pose{left:max(14px,env(safe-area-inset-left))!important;right:auto!important;top:calc(var(--tp) + 4px)!important;justify-content:flex-start!important}' +
      'body #garage .name{left:max(14px,env(safe-area-inset-left))!important;right:calc(var(--sw) + 34px)!important;bottom:calc(var(--rh) + 18px)!important;text-align:left!important}' +
      'body #garage .name b{font-size:clamp(20px,6vh,36px)!important}body #garage .name .gd{font-size:clamp(9px,2vh,12px)!important;letter-spacing:.2em!important}' +
      'body #garage .sheet{right:max(14px,env(safe-area-inset-right))!important;left:auto!important;top:var(--tp)!important;bottom:max(10px,env(safe-area-inset-bottom))!important;width:var(--sw)!important;height:auto!important;overflow:hidden!important;gap:clamp(5px,1.2vh,10px)!important;font-size:inherit!important}' +
      'body #garage .sheet>*{flex:0 0 auto;margin:0!important}body #garage .sheet .tabp{flex:1 1 auto!important;min-height:0;overflow:hidden!important;padding:clamp(8px,2vh,16px) clamp(10px,1.4vw,18px)!important}' +
      'body #garage .sheet .seg button{padding:clamp(6px,1.6vh,10px) 4px!important;font-size:clamp(12px,2.8vh,15px)!important}' +
      'body #garage .sheet .act{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(5px,1.2vh,8px)}body #garage .sheet .act>.go{grid-column:1/-1}body #garage .sheet .act .row{display:contents!important}body #garage .sheet .act button:not(.go){margin:0!important;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      'body #garage .sheet .act .go{padding:clamp(8px,2.2vh,14px) 10px!important;font-size:clamp(13px,3.2vh,17px)!important}body #garage .sheet .act .row button{padding:clamp(6px,1.8vh,12px) 6px!important;font-size:clamp(12px,2.8vh,15px)!important}' +
      'body #garage .sheet .bar{margin:clamp(2px,.8vh,6px) 0!important}body #garage .tabp[data-t="spec"]{display:flex!important;flex-direction:column;justify-content:space-evenly}body #garage .tabp[data-t="spec"] .bar span{font-size:clamp(12px,2.6vh,17px)!important}body #garage .tabp[data-t="spec"] .bar i{height:clamp(6px,1.2vh,10px)!important}' +
      'body #garage .tabp .sk{padding:clamp(1px,.6vh,5px) 0!important;margin:0!important;min-height:0!important}body #garage .tabp .sk kbd{min-width:clamp(22px,5.6vh,30px)!important;height:clamp(20px,5.2vh,28px)!important;line-height:clamp(20px,5.2vh,28px)!important;padding:0 4px!important;font-size:clamp(10px,2.4vh,12px)!important}body #garage .tabp details.more{margin:clamp(1px,.6vh,4px) 0 0!important}body #garage .tabp details.more summary{padding:clamp(2px,.8vh,6px) 0!important;font-size:clamp(11px,2.5vh,13px)!important}' +
      /* ---------------- wingmates: NIKKE squad-select style, all pilots as portrait cards on one screen ---------------- */
      '#wingOv{padding:0!important}' +
      '#wingOv>div{width:100vw!important;height:100vh!important;max-height:none!important;border-radius:0!important;border:0!important;overflow:hidden!important;display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));grid-template-rows:auto auto;grid-auto-rows:minmax(0,1fr);gap:clamp(6px,1.2vh,10px) clamp(6px,1vw,10px);padding:' + SA + '!important}' +
      '#wingOv>div>:nth-child(1){grid-column:1/-1}#wingOv>div>:nth-child(1) b{font-size:clamp(16px,3.8vh,22px)!important}#wingOv>div>:nth-child(2){grid-column:1/-1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:clamp(10px,2.3vh,12px)}' +
      '#wingOv [data-wk]{flex-direction:column!important;align-items:stretch!important;margin:0!important;padding:clamp(4px,1vh,8px)!important;gap:2px!important;min-height:0;overflow:hidden;position:relative;border-radius:12px!important}' +
      '#wingOv [data-wk] img{width:100%!important;height:auto!important;flex:1 1 auto;min-height:0;object-fit:contain!important;object-position:50% 100%!important;background:radial-gradient(circle at 50% 70%,#1c2c48,#0a1020)!important}' +
      '#wingOv [data-wk]>div{flex:0 0 auto;line-height:1.25}#wingOv [data-wk]>div>br,#wingOv [data-wk]>div>small:nth-of-type(1),#wingOv [data-wk]>div>small:nth-of-type(3){display:none!important}' +
      '#wingOv [data-wk]>div>b{display:block;font-size:clamp(12px,2.8vh,15px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#wingOv [data-wk]>div>small{display:block;font-size:clamp(10px,2.2vh,12px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#wingOv [data-wk]>b{position:absolute;top:6px;right:6px;font-size:clamp(10px,2.2vh,12px)!important;padding:1px 8px;border-radius:99px;background:rgba(4,8,18,.8);border:1px solid currentColor}' +
      /* ---------------- growth: base growth (left) and this frame's skills (right) side by side, save bar at the bottom ---------------- */
      '#gw348{overflow:hidden!important;padding:' + SA + '!important}' +
      '#gw348>div{max-width:1180px!important;height:100%;margin:0 auto!important;padding:0!important;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto auto minmax(0,1fr) auto;gap:clamp(5px,1.2vh,10px) clamp(10px,1.6vw,18px)}' +
      '#gw348>div>*{margin:0!important;min-width:0;min-height:0}' +
      '#gw348>div>:nth-child(1),#gw348>div>:nth-child(2){grid-column:1/-1}#gw348>div>:nth-child(4),#gw348>div>:nth-child(7){display:none!important}' +
      '#gw348>div>:nth-child(3){grid-column:1;grid-row:3}#gw348>div>:nth-child(6){grid-column:2;grid-row:3;font-size:clamp(12px,2.8vh,15px)!important}' +
      '#gw348>div>:nth-child(5){grid-column:1;grid-row:4;grid-template-columns:repeat(2,minmax(0,1fr))!important;align-content:start;overflow:hidden}' +
      '#gw348>div>:nth-child(8){grid-column:2;grid-row:4;display:grid!important;grid-template-columns:minmax(0,1fr)!important;align-content:start;gap:6px!important;overflow:hidden}' +
      '#gw348 #gwBar{grid-column:1/-1;grid-row:5;position:static!important;width:auto!important;padding:clamp(4px,1vh,8px) 0 0!important;background:none!important;border:0!important;box-shadow:none!important}' +
      '#gw348 .gg>*,#gw348>div>:nth-child(8)>*{padding:clamp(5px,1.4vh,10px) 12px!important;min-height:0!important}' +
      '#gw348>div>:nth-child(1) b{font-size:clamp(17px,4vh,24px)!important}#gw348>div>:nth-child(1)>div>div:first-child{display:none}' +
      /* shared art backdrop behind frame / pilot / android pictures: hangar light instead of empty boxes */
      '#wingOv [data-wk] img,#duOv>div>:nth-child(4)>*>:first-child,body #garage .roster .fc,#pilotDos .pd-card img,#sqOv>div>:nth-child(6)>div>img,#sqRoster img{background:radial-gradient(ellipse at 50% 92%,rgba(255,186,90,.30),transparent 52%),radial-gradient(ellipse at 50% 35%,rgba(90,150,255,.30),transparent 68%),repeating-linear-gradient(90deg,rgba(140,180,255,.05) 0 1px,transparent 1px 28px),repeating-linear-gradient(0deg,rgba(140,180,255,.05) 0 1px,transparent 1px 28px),linear-gradient(180deg,#17223c 0%,#0b1121 72%,#070b16 100%)!important}' +
      '#duOv>div>:nth-child(4)>*>:first-child{border-radius:10px;overflow:hidden}#duOv>div>:nth-child(4) img{mix-blend-mode:lighten}' +
            /* ---------------- expedition tabs (galaxy map / quests / collection / archive): two columns, lists page instead of scrolling ---------------- */
      '#rpg[data-tab] #rpgBody{overflow:hidden!important}' +
      '#rpg[data-tab="map"] #rpgBody{display:grid!important;grid-template-columns:minmax(0,1fr) clamp(240px,33vw,420px);grid-template-rows:auto minmax(0,1fr);gap:8px 12px}' +
      '#rpg[data-tab="map"] #rpgBody>.ns-btn{grid-column:2;grid-row:1;margin:0!important;width:auto!important}#rpg[data-tab="map"] #gmap{grid-column:1;grid-row:1 / span 2;height:auto!important;min-height:0;margin:0!important}#rpg[data-tab="map"] #epiP{grid-column:2;grid-row:2;min-height:0;overflow:hidden;margin:0!important}' +
      '#rpg[data-tab="map"] #epiP .chc{height:100%;box-sizing:border-box;overflow:hidden}' +
      '#rpg[data-tab="quest"] #rpgBody>.hg,#rpg[data-tab="arc"] #rpgBody>.hg{height:100%;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin:0!important;max-width:none!important}' +
      '#rpg[data-tab="arc"] #rpgBody{display:flex!important;flex-direction:column;gap:8px}#rpg[data-tab="arc"] #rpgBody>.hg{flex:1;min-height:0;height:auto}' +
      '#rpg[data-tab="quest"] .hg>div,#rpg[data-tab="arc"] .hg>div{position:relative;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:clamp(4px,1vh,8px);padding-bottom:30px!important;margin:0!important}' +
      '#rpg[data-tab="quest"] .hg>div>*,#rpg[data-tab="arc"] .hg>div>*{margin:0!important;flex:0 0 auto}#rpg[data-tab="quest"] .hg .epi,#rpg[data-tab="arc"] .hg .epi{padding:clamp(5px,1.4vh,10px) 12px!important}' +
      '#rpg[data-tab="arc"] .hg>div>.epi{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
      '#rpg[data-tab="dex"] #rpgBody{display:flex!important;flex-direction:column;gap:8px}#rpg[data-tab="dex"] #rpgBody>*{margin:0!important}#rpg[data-tab="dex"] #rpgBody>h3{display:none}' +
      '#rpg[data-tab="dex"] #rpgBody>.dxOff{display:none!important}#rpg[data-tab="dex"] #rpgBody>.cards{position:relative;flex:1;min-height:0;overflow:hidden;align-content:start;grid-template-columns:repeat(auto-fill,minmax(clamp(70px,9vw,104px),1fr))!important;gap:6px!important;padding-bottom:30px!important}' +
      '#rpg[data-tab="dex"] .cards .cd{padding:4px!important;min-height:0}#rpg[data-tab="dex"] .cards .cd img{height:clamp(44px,12vh,84px)!important;width:100%!important;object-fit:contain!important}#rpg[data-tab="dex"] .cards .cd small,#rpg[data-tab="dex"] .cards .cd div+div{font-size:10px!important}' +
      '#dxTabs{display:flex;gap:6px;flex:0 0 auto}#dxTabs button{all:unset;cursor:pointer;padding:6px 14px;border-radius:99px;font-weight:800;font-size:clamp(11px,2.5vh,13px);color:#9fb0cc;border:1px solid rgba(255,255,255,.16)}#dxTabs button.on{color:#ffd166;border-color:#ffd166;background:rgba(255,209,102,.1)}' +
      '.pgBar{position:absolute;right:6px;bottom:2px;display:flex;align-items:center;gap:8px;font:800 12px Rajdhani,"Noto Sans KR",sans-serif;color:#cfd8ea;z-index:2}.pgBar button{all:unset;cursor:pointer;width:26px;height:24px;display:grid;place-items:center;border-radius:7px;border:1px solid rgba(255,255,255,.2);background:rgba(8,12,22,.8);font-size:15px}.pgBar button[disabled]{opacity:.3;cursor:default}' +
      /* ---------------- missions / mail / records / game info: full screen, rail on the left, two-column lists, no scrolling ---------------- */
      '#m3ov{padding:0!important}#m3ov .m3p{position:fixed!important;inset:0!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important;border-radius:0!important;overflow:hidden!important;box-sizing:border-box;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:min-content;align-content:start;gap:clamp(5px,1.2vh,9px) clamp(8px,1.2vw,14px);padding:' + SA + '!important;padding-left:calc(max(14px,env(safe-area-inset-left)) + clamp(110px,14vw,170px) + 14px)!important}' +
      '#m3ov .m3p>div:first-child{grid-column:1/-1;display:flex;align-items:center;gap:10px;padding-right:96px;margin-left:calc(-1 * (clamp(110px,14vw,170px) + 14px))!important}#m3ov .m3p>div:first-child h3{margin:0!important;font-size:clamp(17px,4vh,24px)!important}#m3ov .m3p>div:first-child #m3x{margin-left:auto}' +
      '#m3ov .m3tabs button{flex:0 0 auto!important;height:auto!important;min-height:0!important}#m3ov .m3p #m3All,body #m3ov #m3All.pri{position:absolute!important;top:auto!important;right:auto!important;left:max(14px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));width:clamp(110px,14vw,170px);margin:0!important;z-index:2}' +
      '#m3ov .m3tabs{position:absolute!important;left:max(14px,env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + clamp(40px,9vh,52px));width:clamp(110px,14vw,170px);display:flex!important;flex-direction:column;gap:6px;margin:0!important}#m3ov .m3tabs button{text-align:left;padding:clamp(7px,2vh,12px) 12px!important}' +
      '#m3ov .m3row{margin:0!important;padding:clamp(4px,1.2vh,9px) 10px!important;min-height:0}#m3ov .m3p>div:last-child:not(.m3row){grid-column:1/-1;font-size:clamp(10px,2.2vh,12px);opacity:.7}#m3ov .m3p>*:not(.m3tabs):not(:first-child):not(.m3row):not(:last-child):not(#m3All){grid-column:1/-1}' +
      '#ml348 .panel>div:first-child,#records .panel>.row,#gi348 .panel>div:first-child,#arLobby>div>:nth-child(1),#duOv>div>:nth-child(1),#wingOv>div>:nth-child(1),#gw348>div>:nth-child(1){padding-right:96px!important}' +
      '#ml348{padding:0!important}#ml348 .panel{position:fixed!important;inset:0!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important;border-radius:0!important;overflow:hidden!important;box-sizing:border-box;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:min-content;align-content:start;gap:clamp(6px,1.4vh,10px) 12px;padding:' + SA + '!important}' +
      '#ml348 .panel>div:nth-child(1),#ml348 .panel>div:nth-child(2){grid-column:1/-1}#ml348 .panel .epi{margin:0!important}#ml348 .panel .epi:has(input){grid-column:1/-1}' +
      '#records .panel{position:fixed!important;inset:0!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important;border-radius:0!important;overflow:hidden!important;box-sizing:border-box;display:flex!important;flex-direction:column;padding:' + SA + '!important}#records{overflow:hidden!important}' +
      '#records #rcBody{flex:1 1 auto;min-height:0;overflow:hidden!important;font-size:clamp(11px,2.4vh,13px)}#records #rcBody h3{margin:clamp(2px,1vh,8px) 0!important;font-size:clamp(13px,3.2vh,18px)!important}#records #rcBody td,#records #rcBody th{padding:clamp(1px,.5vh,5px) 8px!important;font-size:clamp(10px,2.3vh,13px)!important;line-height:1.25!important}' +
      '#gi348{padding:0!important}#gi348 .panel{position:fixed!important;inset:0!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important;border-radius:0!important;overflow:hidden!important;box-sizing:border-box;display:grid!important;grid-template-columns:clamp(110px,15vw,180px) minmax(0,1fr);grid-auto-rows:min-content;align-content:start;gap:clamp(5px,1.2vh,9px) clamp(10px,1.4vw,16px);padding:' + SA + '!important}' +
      '#gi348 .panel>div:nth-child(1),#gi348 .panel>div:nth-child(2){grid-column:1/-1}#gi348 .panel>*:not(:nth-child(1)):not(:nth-child(2)):not(#giRail){grid-column:2;margin:0!important}#gi348 #giRail{grid-column:1;grid-row:3 / span 20;display:flex;flex-direction:column;gap:6px}' +
      '#giRail button,#gi348 .panel>div:nth-child(2) button{cursor:pointer}#giRail button{all:unset;box-sizing:border-box;cursor:pointer;padding:clamp(6px,1.8vh,11px) 12px;border-radius:10px;font-weight:800;font-size:clamp(11px,2.5vh,14px);color:#9fb0cc;border:1px solid transparent}#giRail button.on{color:#fff;background:rgba(255,209,102,.12);border-color:rgba(255,209,102,.35)}' +
      '#gi348 .panel .epi.giOff{display:none!important}#gi348 .panel .epi{font-size:clamp(10px,2.3vh,12px)}#gi348 .panel .epi table{font-size:clamp(10px,2.3vh,12px)}#gi348 .panel .epi>div:last-child{columns:4;column-gap:14px}#gi348 .panel .epi>div:last-child>*{break-inside:avoid}' +
      '#giHelp{grid-column:1/-1!important;font-size:clamp(11px,2.5vh,13.5px);line-height:1.55;columns:2;column-gap:24px}#giHelp b{color:#ffd166}' +
      /* ---------------- orbit front 5v5 ---------------- */
      '#arLobby{overflow:hidden!important;padding:' + SA + '!important;background:linear-gradient(180deg,rgba(6,10,20,.96),rgba(4,7,14,.98))!important}' +
      '#arLobby>div{max-width:1180px!important;height:100%;display:grid!important;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);grid-template-rows:auto auto auto auto minmax(0,1fr) auto auto;gap:clamp(4px,1vh,8px) clamp(12px,2vw,22px)}' +
      '#arLobby>div>*{margin:0!important;min-width:0}' +
      '#arLobby>div>:nth-child(1){grid-column:1/-1;grid-row:1}#arLobby>div>:nth-child(2),#arLobby>div>:nth-child(10),#arLobby>div>:nth-child(11){display:none!important}' +
      '#arLobby>div>:nth-child(3){grid-column:1;grid-row:2}#arLobby>div>:nth-child(4){grid-column:1;grid-row:3}#arLobby>div>:nth-child(5){grid-column:1;grid-row:4}#arLobby>div>:nth-child(4){align-self:start}#arLobby>div>:nth-child(6){grid-column:1;grid-row:5 / span 3;align-self:start}' +
      '#arLobby>div>:nth-child(7){grid-column:2;grid-row:2}#arLobby>div>:nth-child(8){grid-column:2;grid-row:3 / span 3;align-self:start}#arLobby>div>:nth-child(9){grid-column:2;grid-row:6;align-self:start;font-size:clamp(10px,2.3vh,12px)}#arLobby>div>:nth-child(12){grid-column:2;grid-row:7;align-self:end}' +
      '#arLobby h3{font-size:clamp(12px,2.8vh,15px)!important}#arLobby>div>:nth-child(1) b,#arLobby>div>:nth-child(1) h2{font-size:clamp(18px,4.4vh,26px)!important}' +
      '#arLobby [data-ln]{padding:clamp(5px,1.4vh,9px) clamp(8px,1.2vw,14px)!important}' +
      '#arLobby>div>:nth-child(6){grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important}#arLobby [data-rl]{padding:clamp(4px,1.2vh,9px) 10px!important}#arLobby [data-rl] b{font-size:clamp(12px,2.9vh,15px)!important}' +
      '#arLobby [data-rl]>div{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:clamp(10px,2.2vh,11.5px)!important;margin-top:2px!important}' +
      '#arLobby>div>:nth-child(8){flex-direction:column;flex-wrap:nowrap!important;gap:6px!important}#arLobby [data-pr]{min-width:0!important;padding:clamp(5px,1.4vh,10px) 12px!important}#arLobby [data-pr] img{width:clamp(26px,7vh,36px)!important;height:clamp(26px,7vh,36px)!important}' +
      '#arLobby #arGo{width:100%;padding:clamp(9px,2.6vh,14px) 20px!important}' +
      /* ---------------- duel arena ---------------- */
      '#duOv{overflow:hidden!important;padding:' + SA + '!important}' +
      '#duOv>div{max-width:1180px!important;height:100%;display:grid!important;grid-template-columns:minmax(0,1fr) clamp(170px,21vw,250px);grid-template-rows:auto auto minmax(0,1fr);gap:clamp(6px,1.4vh,10px) clamp(10px,1.6vw,18px)}' +
      '#duOv>div>*{margin:0!important;min-width:0;min-height:0}' +
      '#duOv>div>:nth-child(1){grid-column:1/-1}#duOv>div>:nth-child(2){grid-column:1;grid-row:2}#duOv>div>:nth-child(3){grid-column:2;grid-row:2;font-size:clamp(10px,2.1vh,11.5px);line-height:1.35;align-self:center}' +
      '#duOv>div>:nth-child(4){grid-column:1;grid-row:3;display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(6px,1vw,12px)!important}#duOv>div>:nth-child(5){grid-column:2;grid-row:3;overflow:hidden}' +
      '#duOv>div>:nth-child(4)>*{display:flex!important;flex-direction:column;min-height:0;padding:clamp(6px,1.4vh,12px)!important;margin:0!important}#duOv>div>:nth-child(4)>*>:first-child{flex:1 1 auto;min-height:0;height:auto!important}' +
      '#duOv>div>:nth-child(4) img,#duOv>div>:nth-child(4) canvas{width:100%!important;height:100%!important;object-fit:contain}' +
      '#duOv>div>:nth-child(4) button{padding:clamp(6px,1.6vh,12px)!important;margin-top:6px!important}#duOv>div>:nth-child(4) b,#duOv>div>:nth-child(4) h3{font-size:clamp(12px,2.9vh,16px)!important}#duOv>div>:nth-child(4) small,#duOv>div>:nth-child(4) div{font-size:clamp(10px,2.3vh,13px)}';
    document.head.appendChild(s);
  };
  // pictographs out (labels stay); arrows become plain chevrons, the gear becomes a drawn icon
  var EMO = /[\u2600-\u2604\u2606-\u2712\u2717-\u27BF\u2B00-\u2BFF\u25B6\u25C0]\uFE0F?\s?|[\uD83C-\uDBFF][\uDC00-\uDFFF]\uFE0F?\s?/g;
  var clean = function (root) {
    var p = $('sqPrev'), n = $('sqNext'); if (p && p.textContent !== '‹') p.textContent = '‹'; if (n && n.textContent !== '›') n.textContent = '›';
    [].forEach.call(root.querySelectorAll('[data-gear]'), function (g) { if (!g.__ic) { g.__ic = 1; g.innerHTML = GEAR; } });
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), t, L = []; while ((t = tw.nextNode())) { if (EMO.test(t.nodeValue)) L.push(t); EMO.lastIndex = 0; }
    L.forEach(function (x) { x.nodeValue = x.nodeValue.replace(EMO, ''); });
  };
  var squad = function () {
    var ov = $('sqOv'); if (!ov) return; var d = ov.firstElementChild; if (!d) return;
    var bar = $('sqBar'); if (!bar || bar.parentNode !== d) { bar = document.createElement('div'); bar.id = 'sqBar'; d.appendChild(bar); bar.__h = ''; }
    var lab = d.children[4] ? (d.children[4].textContent || '').trim() : '', E = ov.classList.contains('sqE'), T = ov.classList.contains('t2') ? 2 : ov.classList.contains('t3') ? 3 : 1;
    var h = E ? '<small>' + lab + '</small><button data-t="1"' + (T === 1 ? ' class="on"' : '') + '>' + L2('기동전사', 'Frames') + '</button><button data-t="2"' + (T === 2 ? ' class="on"' : '') + '>' + L2('지원 부대', 'Support') + '</button><button data-t="3"' + (T === 3 ? ' class="on"' : '') + '>' + L2('에이스', 'Ace') + '</button><button class="edit" data-t="0">' + L2('완료', 'Done') + '</button>'
      : '<small>' + lab + '</small><button class="edit" data-t="1">' + L2('편성 변경', 'Edit squad') + '</button>';
    if (bar.__h !== h) { bar.__h = h; bar.innerHTML = h; [].forEach.call(bar.querySelectorAll('button'), function (b) { b.onclick = function (e) { e.stopPropagation(); var t = +b.getAttribute('data-t'); ov.classList.remove('t1', 't2', 't3'); if (!t) ov.classList.remove('sqE'); else { ov.classList.add('sqE'); ov.classList.add('t' + t); } squad(); }; }); }
    clean(ov);
  };
  var bolt = function (root) { var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), t, L = []; while ((t = tw.nextNode())) if (t.nodeValue.indexOf('\u26A1') >= 0) L.push(t); L.forEach(function (x) { x.nodeValue = x.nodeValue.replace(/\u26A1\uFE0F?\s?/g, L2('전투력 ', 'Power ')); }); };
  // two different point pools were both called "skill points": name them apart (growth points vs evolution points)
  var names = function (root) { var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), t, L = []; while ((t = tw.nextNode())) if (/남은 기술 포인트|SP \d|기술 강화 · 진화/.test(t.nodeValue)) L.push(t);
    L.forEach(function (x) { x.nodeValue = x.nodeValue.replace('남은 기술 포인트', '성장 포인트').replace(/SP (\d+)/, '진화 포인트 $1').replace('전투 기술 강화 · 진화', '전투 기술 진화'); }); };
  // game info: the probability tables become one banner at a time (rail on the left); the field manual is a tab here (one place for explanations)
  var GIC = 0, GITAB = '';
  var info = function () {
    var o = $('gi348'); if (!o) return; var p = o.querySelector('.panel') || o.firstElementChild; if (!p) return; var tabs = p.children[1];
    if (tabs && !tabs.querySelector('[data-gi="help"]')) { var hb = document.createElement('button'); hb.setAttribute('data-gi', 'help'); hb.textContent = L2('교범', 'Manual'); tabs.appendChild(hb);
      hb.onclick = function () { GITAB = 'help'; [].forEach.call(tabs.querySelectorAll('button'), function (b) { b.classList.toggle('on', b === hb); }); [].forEach.call(p.children, function (c, i) { if (i > 1 && c.id !== 'giHelp') c.style.display = 'none'; }); var hp = $('giHelp'); if (!hp) { hp = document.createElement('div'); hp.id = 'giHelp'; p.appendChild(hp); } var src = $('help'); var body = src ? (src.querySelector('.panel') || src) : null; hp.innerHTML = body ? body.innerHTML : ''; [].forEach.call(hp.querySelectorAll('button, .row:first-child, h2'), function (x) { x.remove(); }); hp.style.display = ''; };
      [].forEach.call(tabs.querySelectorAll('button:not([data-gi="help"])'), function (b) { b.addEventListener('click', function () { GITAB = b.getAttribute('data-gi'); var hp = $('giHelp'); if (hp) hp.style.display = 'none'; }); }); }
    var eps = [].slice.call(p.querySelectorAll(':scope > .epi')).filter(function (e) { return e.querySelector('table'); });
    var rail = $('giRail');
    if (eps.length > 1 && GITAB !== 'help') { if (!rail || rail.parentNode !== p) { rail = document.createElement('div'); rail.id = 'giRail'; p.appendChild(rail); rail.__h = ''; } if (GIC >= eps.length) GIC = 0;
      var hh = eps.map(function (e, i) { return '<button data-i="' + i + '"' + (i === GIC ? ' class="on"' : '') + '>' + ((e.querySelector('b') || e).textContent.trim()) + '</button>'; }).join('');
      if (rail.__h !== hh) { rail.__h = hh; rail.innerHTML = hh; [].forEach.call(rail.querySelectorAll('button'), function (b) { b.onclick = function () { GIC = +b.getAttribute('data-i'); info(); }; }); }
      eps.forEach(function (e, i) { e.classList.toggle('giOff', i !== GIC); }); rail.style.display = '';
      // the whole probability list must be visible (legal requirement): shrink the type until the banner fits the screen
      var cur = eps[GIC]; if (cur && cur.__fitFor !== GIC + ':' + innerWidth + 'x' + innerHeight) { cur.__fitFor = GIC + ':' + innerWidth + 'x' + innerHeight; var fs = 12.5; cur.style.fontSize = fs + 'px'; [].forEach.call(cur.querySelectorAll('*'), function (z) { z.style.fontSize = ''; });
        var lim = innerHeight - 8; for (var g = 0; g < 14 && cur.getBoundingClientRect().bottom > lim && fs > 7.5; g++) { fs -= .5; cur.style.fontSize = fs + 'px'; [].forEach.call(cur.querySelectorAll('table,td,th,small,b,div,span'), function (z) { z.style.fontSize = fs + 'px'; z.style.lineHeight = '1.25'; }); } }
    } else if (rail) rail.style.display = 'none';
  };
  // ---- pager: a list that does not fit its box shows one page at a time with ‹ n/m › (no scrolling)
  var pager = function (box, items) {
    if (!box || !items.length) return; var key = items.length + ':' + box.clientHeight + ':' + box.clientWidth;
    if (box.__pk !== key) { box.__pk = key; box.__pg = 0; items.forEach(function (it) { it.style.display = ''; }); var bar0 = box.querySelector(':scope > .pgBar'); if (bar0) bar0.style.display = 'none';
      var lim = box.getBoundingClientRect().bottom - 30, fit = items.filter(function (it) { return it.getBoundingClientRect().bottom <= lim + 1; }).length; box.__per = fit >= items.length ? 0 : Math.max(1, fit); }
    var per = box.__per, bar = box.querySelector(':scope > .pgBar');
    if (!per) { if (bar) bar.style.display = 'none'; items.forEach(function (it) { if (it.style.display === 'none') it.style.display = ''; }); return; }
    var pages = Math.ceil(items.length / per); if (box.__pg >= pages) box.__pg = pages - 1;
    items.forEach(function (it, i) { var v = Math.floor(i / per) === box.__pg ? '' : 'none'; if (it.style.display !== v) it.style.display = v; });
    if (!bar) { bar = document.createElement('div'); bar.className = 'pgBar'; bar.innerHTML = '<button data-d="-1">‹</button><span></span><button data-d="1">›</button>'; box.appendChild(bar); [].forEach.call(bar.querySelectorAll('button'), function (b) { b.onclick = function (e) { e.stopPropagation(); box.__pg = Math.max(0, Math.min(Math.ceil(box.__n / box.__per) - 1, box.__pg + (+b.getAttribute('data-d')))); expTabs(); }; }); }
    box.__n = items.length; bar.style.display = ''; bar.querySelector('span').textContent = (box.__pg + 1) + ' / ' + pages; bar.children[0].disabled = box.__pg === 0; bar.children[2].disabled = box.__pg >= pages - 1;
  };
  var DXC = 0;
  var expTabs = function () {
    var rp = $('rpg'); if (!rp) return; var B = $('rpgBody');
    if (rp.classList.contains('hidden') || rp.classList.contains('fx') || !B) { if (rp.hasAttribute('data-tab')) rp.removeAttribute('data-tab'); return; }
    var on = [].slice.call(document.querySelectorAll('#rpgTabs button')).filter(function (b) { return b.classList.contains('on'); })[0], t = '';
    if (on) { var tx0 = on.textContent; t = /은하 지도|Galaxy/.test(tx0) ? 'map' : /퀘스트|Quest/.test(tx0) ? 'quest' : /도감|Collection/.test(tx0) ? 'dex' : /기록 보관소|Archive/.test(tx0) ? 'arc' : ''; }
    if (!t) { if (rp.hasAttribute('data-tab')) rp.removeAttribute('data-tab'); return; }
    if (rp.getAttribute('data-tab') !== t) { rp.setAttribute('data-tab', t); if (t === 'map') setTimeout(function () { try { dispatchEvent(new Event('resize')); } catch (e) { } }, 60); }
    if (t === 'quest' || t === 'arc') { [].forEach.call(B.querySelectorAll(':scope > .hg > div'), function (col) { var its = [].slice.call(col.children).filter(function (c) { return !c.classList.contains('pgBar') && !/^H3$/.test(c.tagName) && c.offsetHeight >= 0 && !(c.children.length === 0 && (c.textContent || '').length < 30 && c === col.firstElementChild); }); pager(col, its); }); }
    if (t === 'dex') {
      var hs = [].slice.call(B.querySelectorAll(':scope > h3')), secs = [];
      hs.forEach(function (h) { var nx = h.nextElementSibling; secs.push({ h: h, el: nx }); });
      if (secs.length) { if (DXC >= secs.length) DXC = 0; var bar = $('dxTabs'); if (!bar || bar.parentNode !== B) { bar = document.createElement('div'); bar.id = 'dxTabs'; B.insertBefore(bar, B.firstChild); bar.__h = ''; }
        var hh = secs.map(function (s0, i) { return '<button data-i="' + i + '"' + (i === DXC ? ' class="on"' : '') + '>' + s0.h.textContent.trim().replace(/ · 숨겨진 퀘스트.*/, '') + '</button>'; }).join('');
        if (bar.__h !== hh) { bar.__h = hh; bar.innerHTML = hh; [].forEach.call(bar.querySelectorAll('button'), function (b) { b.onclick = function () { DXC = +b.getAttribute('data-i'); expTabs(); }; }); }
        secs.forEach(function (s0, i) { if (s0.el) s0.el.classList.toggle('dxOff', i !== DXC); });
        var cur = secs[DXC] && secs[DXC].el; if (cur && cur.classList.contains('cards')) pager(cur, [].slice.call(cur.children).filter(function (c) { return !c.classList.contains('pgBar'); })); }
    }
  };
  var run = function () { css(); try { squad(); } catch (e) { } var g = $('garage'); if (g) try { bolt(g); clean(g); } catch (e) { } var gw = $('gw348'); if (gw) try { names(gw); clean(gw); } catch (e) { } var wo = $('wingOv'); if (wo) try { clean(wo); } catch (e) { } try { info(); } catch (e) { } try { expTabs(); } catch (e) { } ['m3ov', 'ml348', 'gi348', 'ev348'].forEach(function (id) { var x = $(id); if (x) try { clean(x); } catch (e) { } }); ['arLobby', 'duOv'].forEach(function (id) { var o = $(id); if (o) try { clean(o); } catch (e) { } }); };
  var pend = false; new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; if ($('sqOv') || $('arLobby') || $('duOv') || $('garage') || $('gw348') || $('wingOv') || $('m3ov') || $('ml348') || $('gi348') || $('ev348')) run(); }); }).observe(document.body, { childList: true, subtree: true });

  // v4.81 emoji-looking glyphs inside the expedition screens (phones draw them as colour emoji): ✔ → ✓, ▶ → ›, ⚔ → drawn swords
  var SWD = '<svg class="swd" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l10 10M20 4L10 14M7 17l-3 3M17 17l3 3M6 14l4 4M18 14l-4 4"/></svg>';
  var glyphs = function () { [].forEach.call(document.querySelectorAll('#rpgBody, #rpgDlg, #rpgTabs'), function (root) { if (!root || !root.isConnected) return; var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, fix = []; while ((n = w.nextNode())) { if (/[\u2714\u25b6\u2694\u2705\u274c\u{1F512}\u{1F513}]/u.test(n.nodeValue)) fix.push(n); }
    fix.forEach(function (t) { var v = t.nodeValue.replace(/\u2714\ufe0f?|\u2705/g, '\u2713').replace(/\u25b6\ufe0f?/g, '\u203a').replace(/\u274c/g, '\u2715').replace(/\u{1F512}|\u{1F513}/gu, '').replace(/\u2694\ufe0f?/g, '\u0000'); if (v.indexOf('\u0000') < 0) { if (v !== t.nodeValue) t.nodeValue = v; return; } var sp = document.createElement('span'); sp.innerHTML = v.split('\u0000').map(function (x) { return x.replace(/[<>&]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]; }); }).join(SWD); t.parentNode.replaceChild(sp, t); }); }); };
  setInterval(function () { try { var rp = document.getElementById('rpg'); if (rp && !rp.classList.contains('hidden')) glyphs(); } catch (e) { } }, 700);
  window.__scrRun = run; setInterval(function () { if ($('sqOv') || $('arLobby') || $('duOv') || $('garage') || $('gw348') || $('wingOv') || $('m3ov') || $('ml348') || $('gi348') || $('ev348')) run(); try { expTabs(); } catch (e) { } }, 400);
  css();
})();
