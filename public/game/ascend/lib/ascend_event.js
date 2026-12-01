/* ASCEND v3.48 — events (loaded after lib/ascend_rank.js)
   · 28-day attendance event: a reward every day, a random Epic frame on day 7, Legendary gear on day 14,
     a Legendary summon ticket on day 21 and a guaranteed random Legendary frame on day 28 (resets every month)
   · daily lucky draw that comes with the check-in (all rates shown on the screen)
   · launch gift for the 33 new frames (once)
   Nothing here is paid. Everything is stored in the RPG save (r.ev). */
(function(){'use strict';
var X=window.__X348=window.__X348||{err:[]};
function L(ko,en){try{return (typeof LANG!=='undefined'&&LANG==='en')?en:ko;}catch(e){return ko;}}
function guard(tag,fn){try{return fn();}catch(e){(X.err=X.err||[]).push(tag+': '+String(e&&e.stack||e).slice(0,200));}}
var A=function(){return window.__A||null;};
var R=function(){var a=A();return a&&a.R?a.R():null;};
var save=function(){try{A().saveP();}catch(e){}};
var fmt=function(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');};
var tx=function(n){return n?L(n.ko,n.en):'';};
var day=function(){return new Date(Date.now()+9*3600e3).toISOString().slice(0,10);};   // Korean date, same as the daily missions
var RC=['#c9d2e3','#7ee787','#5ab4ff','#c58cff','#ffd166','#ff6b6b'];

// ---------- rewards ----------
// t: shard | cred | gear(grade) | ticket | frame(grade)
var CAL=[];(function(){for(var d=1;d<=28;d++){var x;
  /* v4.67 (user: one attendance only): days 1-7 carry the old 7-day check-in rewards; day 7 keeps its Epic frame and adds the old day-7 gold */
  if(d<=7)x=[{t:'cred',v:500},{t:'shard',v:60},{t:'gear',v:2},{t:'cred',v:1000},{t:'shard',v:100},{t:'drone',v:3},{t:'frame',v:3,plus:{t:'shard',v:300}}][d-1];
  else if(d===14)x={t:'gear',v:4};else if(d===21)x={t:'ticket',v:1};else if(d===28)x={t:'frame',v:4};
  else if(d%7===3)x={t:'gear',v:2+Math.floor(d/14)};else if(d%2)x={t:'shard',v:100+Math.floor(d/7)*50};else x={t:'cred',v:800+Math.floor(d/7)*400};CAL.push(x);}})();
// daily lucky draw — published rates (sum 100)
var LUCK=[[2,{t:'frame',v:4}],[8,{t:'frame',v:3}],[30,{t:'shard',v:300}],[60,{t:'cred',v:1500}]];
var label=function(x){if(x.plus)return label0(x)+' + '+label0(x.plus);return label0(x);};
var label0=function(x){return x.t==='drone'?L('드론 ('+x.v+'등급)','Drone (grade '+x.v+')'):x.t==='shard'?L('금화 ','Shards ')+fmt(x.v):x.t==='cred'?'◆ '+fmt(x.v):x.t==='gear'?[L('고급','Uncommon'),L('고급','Uncommon'),L('희귀','Rare'),L('영웅','Epic'),L('전설','Legendary')][x.v]+L(' 장비',' gear'):x.t==='ticket'?L('전설 확정 소환권','Legendary ticket'):(x.v===4?L('전설','Legendary'):L('영웅','Epic'))+L(' 기체 무작위',' frame (random)');};
var icon=function(x){return x.t==='shard'?'<i class="cn" style="margin:0"></i>':x.t==='cred'?'◆':'<span style="display:inline-block;width:14px;height:14px;transform:rotate(45deg);border:2px solid currentColor;border-radius:3px"></span>';};
var colOf=function(x){return x.t==='frame'||x.t==='gear'?RC[x.v]:x.t==='ticket'?RC[4]:'#cfd8e6';};
var framePool=function(g){var M=window.__MECHS||{};return Object.keys(M).filter(function(k){return M[k].r===g&&!M[k].god;});};
// gives the reward and returns the line to show
var give=function(x){if(x&&x.plus){var a1=give1(x),a2=give1(x.plus);return a1+' + '+a2;}return give1(x);};
var give1=function(x){var r=R(),a=A();if(!r)return '';
 if(x.t==='drone'){try{r.inv.push(a.mkDrone(null,x.v));}catch(e){}return label0(x);}
 if(x.t==='shard'){r.shards=(r.shards||0)+x.v;return label(x);}
 if(x.t==='cred'){r.cred=(r.cred||0)+x.v;return label(x);}
 if(x.t==='gear'){try{var it=a.mkItem(x.v);r.inv.push(it);return label(x)+' · '+tx(it.n);}catch(e){return label(x);}}
 if(x.t==='ticket'){r.legTicket=(r.legTicket||0)+x.v;return label(x)+' +'+x.v;}
 if(x.t==='frame'){var pool=framePool(x.v);if(!pool.length){r.shards=(r.shards||0)+600;return L('금화 600','Shards 600');}var k=pool[Math.floor(Math.random()*pool.length)],had=(r.mechs||[]).indexOf(k)>=0;a.addUnit(k,false);var M=window.__MECHS[k];return '<b style="color:'+RC[x.v]+'">'+tx(M.n)+'</b>'+(had?L(' · 이미 보유 → 각성 +1',' · owned → awakening +1'):L(' · 새 기체!',' · NEW!'));}
 return '';};

// ---------- state ----------
var st=function(){var r=R();if(!r)return null;var mon=day().slice(0,7);r.ev=r.ev||{};if(r.ev.mon!==mon){r.ev.mon=mon;r.ev.n=0;r.ev.last='';}r.ev.n=r.ev.n||0;return r;};
var canClaim=X.evCan=function(){var r=st();return !!(r&&r.ev.last!==day()&&r.ev.n<28);};
var giftDue=function(){var r=st();return !!(r&&!r.ev.gift33);};
var claim=function(){var r=st();if(!r||!canClaim())return null;var x=CAL[r.ev.n];r.ev.n++;r.ev.last=day();var out=[L(r.ev.n+'일째 출석: ','Day '+r.ev.n+': ')+give(x)];
 var roll=Math.random()*100,acc=0,lk=LUCK[LUCK.length-1][1];for(var i=0;i<LUCK.length;i++){acc+=LUCK[i][0];if(roll<acc){lk=LUCK[i][1];break;}}
 out.push(L('행운 추첨: ','Lucky draw: ')+give(lk));save();return {lines:out,big:x.t==='frame'||x.t==='ticket'||lk.t==='frame'};};
var gift=function(){var r=st();if(!r||r.ev.gift33)return null;r.ev.gift33=1;var out=[];var mp=framePool(0);if(mp.length){var k=mp[Math.floor(Math.random()*mp.length)];A().addUnit(k,false);out.push(L('양산형 기체 지급: ','Mass-production frame: ')+'<b>'+tx(window.__MECHS[k].n)+'</b>');}r.shards=(r.shards||0)+900;out.push(L('금화 900 (소환 3회분)','900 shards (3 summons)'));save();return out;};

// ---------- screen ----------
var open=X.evOpen=function(){var r=st();if(!r)return;var ov=document.getElementById('ev348');if(ov)ov.remove();ov=document.createElement('div');ov.id='ev348';
 ov.style.cssText='position:fixed;inset:0;z-index:9400;background:radial-gradient(ellipse at 50% 15%,#1a1630,#04050b 75%);color:#e9eef6;font-family:Noto Sans KR,sans-serif;overflow:auto;padding:18px';document.body.appendChild(ov);var notes=[];

 var draw=function(){var n=r.ev.n,can=canClaim();
  /* v4.53 (user: the attendance page was still concept-level): a game-style check-in board — big reward art per day, milestone days
     framed in their grade colour, a stamp on claimed days, a glowing TODAY card, one header row (progress + claim) and the odds/notes
     folded behind an info toggle */
  if(!document.getElementById('evCss')){var cs=document.createElement('style');cs.id='evCss';cs.textContent='#ev348{padding:14px max(16px,env(safe-area-inset-left))!important}#ev348 .ew{max-width:980px;margin:0 auto}'+
   '#ev348 .eh{display:flex;align-items:center;gap:12px;flex-wrap:wrap}#ev348 .eh small{display:block;font:700 11px Rajdhani,sans-serif;letter-spacing:.4em;color:#ffd166}#ev348 .eh b{font:900 22px "Noto Sans KR"}#ev348 .ex{margin-left:auto;width:38px;height:38px;border-radius:19px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#e9eef6;cursor:pointer}'+
   '#ev348 .bar{display:flex;align-items:center;gap:12px;margin:10px 0;padding:10px 14px;border-radius:14px;background:linear-gradient(90deg,rgba(255,209,102,.1),rgba(20,26,44,.7));border:1px solid rgba(255,209,102,.25)}#ev348 .pg{flex:1;min-width:120px}#ev348 .pg b{font:900 18px Rajdhani,"Noto Sans KR"}#ev348 .pg i{display:block;height:6px;margin-top:5px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}#ev348 .pg i em{display:block;height:100%;background:linear-gradient(90deg,#ffd166,#ff9b5a)}'+
   '#ev348 .go{padding:11px 22px;border-radius:12px;border:0;font:900 15px "Noto Sans KR";cursor:pointer;background:linear-gradient(180deg,#ffe08a,#e6a93a);color:#1a1206;box-shadow:0 4px 18px rgba(255,190,80,.35)}#ev348 .go:disabled{background:rgba(255,255,255,.08);color:#8c96a8;box-shadow:none;cursor:default}'+
   '#ev348 .cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}'+
   '#ev348 .d{position:relative;aspect-ratio:1/0.82;min-height:56px;border-radius:12px;background:linear-gradient(180deg,rgba(28,36,58,.95),rgba(12,16,28,.95));border:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}'+
   '#ev348 .d .dn{position:absolute;left:7px;top:4px;font:800 11px Rajdhani,sans-serif;opacity:.65}#ev348 .d .ic{font-size:clamp(13px,min(3.2vw,4.4vh),28px);line-height:1;color:var(--c)}#ev348 .d .ic:empty{display:none}#ev348 .d .lb{font:800 clamp(9px,min(1.15vw,2.7vh),12px) "Noto Sans KR";color:var(--c);margin-top:2px;text-align:center;padding:0 12px;line-height:1.15;max-height:3.5em;overflow:hidden;display:block!important;height:auto!important;min-height:0!important;width:auto!important;position:relative!important;inset:auto!important;background:none!important;border:0!important;box-shadow:none!important}#ev348 .d.today{padding-bottom:13px}'+
   '#ev348 .d.big{border:1px solid var(--c);background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--c) 28%,transparent),rgba(12,16,28,.95) 70%);box-shadow:inset 0 0 14px color-mix(in srgb,var(--c) 35%,transparent)}#ev348 .d.big::after{content:"★";position:absolute;right:6px;top:3px;font-size:11px;color:var(--c)}'+
   '#ev348 .d.got{filter:grayscale(.6) brightness(.55)}#ev348 .d.got .stp{position:absolute;inset:0;display:grid;place-items:center;font:900 clamp(22px,3.6vw,34px) sans-serif;color:#7dffd0;text-shadow:0 0 10px rgba(125,255,208,.6);transform:rotate(-12deg)}'+
   '#ev348 .d.today{border:2px solid #ffd166;animation:evGlow 1.6s ease-in-out infinite}#ev348 .d.today .tg{position:absolute;left:0;right:0;bottom:0;background:#ffd166;color:#1a1206;font:900 9px Rajdhani,sans-serif;letter-spacing:.25em;text-align:center}@keyframes evGlow{50%{box-shadow:0 0 18px rgba(255,209,102,.55)}}'+
   '#ev348 .nt{margin:10px 0;padding:10px 14px;border-radius:12px;background:rgba(125,255,208,.1);border:1px solid rgba(125,255,208,.35);line-height:1.6;font-weight:700}'+
   '#ev348 details{margin-top:10px;font-size:12.5px;line-height:1.65;opacity:.9}#ev348 summary{cursor:pointer;list-style:none;color:#7df9ff;font-weight:800}#ev348 summary::-webkit-details-marker{display:none}#ev348 details .bx{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-top:6px}#ev348 details .bx>div{padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.04)}'+
   '#ev348 .gift{margin:10px 0;padding:10px 14px;border-radius:12px;background:linear-gradient(90deg,rgba(197,140,255,.18),rgba(90,180,255,.08));border:1px solid rgba(197,140,255,.45);display:flex;gap:12px;align-items:center;flex-wrap:wrap}'+
   '@media (max-height:560px){#ev348 .d{aspect-ratio:auto;height:clamp(50px,13.5vh,64px);min-height:0}#ev348 .bar{margin:6px 0;padding:7px 12px}#ev348 .eh b{font-size:18px}}';document.head.appendChild(cs);}
  var big=function(x){return x.t==='frame'||x.t==='ticket'||(x.t==='gear'&&x.v>=4);};
  var bigIc=function(x){return x.t==='shard'?'<i class="cn" style="width:1em;height:1em;margin:0"></i>':x.t==='cred'?'◆':x.t==='ticket'?'🎟':x.t==='frame'?'⬢':'◈';};
  var short=function(x){return x.t==='shard'?fmt(x.v):x.t==='cred'?fmt(x.v):label(x);};
  var cell=function(x,i){var got=i<n,today=i===n&&can;return '<div class="d'+(big(x)?' big':'')+(got?' got':'')+(today?' today':'')+'" style="--c:'+colOf(x)+'" title="'+label(x).replace(/<[^>]+>/g,'')+'"><span class="dn">'+(i+1)+'</span><span class="ic">'+bigIc(x)+'</span><span class="lb">'+short(x)+'</span>'+(got?'<span class="stp">✓</span>':'')+(today?'<span class="tg">TODAY</span>':'')+'</div>';};
  ov.innerHTML='<div class="ew"><div class="eh"><div><small>DAILY CHECK-IN</small><b>'+L('출석 보상','Attendance')+'</b></div><button class="ex" id="evX">✕</button></div>'+
   (notes.length?'<div class="nt">'+notes.join('<br>')+'</div>':'')+
   (giftDue()?'<div class="gift"><div style="flex:1;min-width:200px"><b style="color:#e3c8ff">'+L('신규 기동전사 33종 출시 기념','33 new frames — launch gift')+'</b></div><button id="evGift" class="go" style="background:#c58cff;color:#140a22">'+L('받기','Claim')+'</button></div>':'')+
   '<div class="bar"><div class="pg"><b>'+n+' <span style="opacity:.55">/ 28</span></b> <small style="opacity:.7">'+L('이번 달','this month')+'</small><i><em style="width:'+(n/28*100).toFixed(1)+'%"></em></i></div><button id="evClaim" class="go" '+(can?'':'disabled')+'>'+(can?L('출석 + 행운 추첨','Check in + lucky draw'):n>=28?L('이번 달 완주!','Completed!'):L('내일 다시','Tomorrow'))+'</button></div>'+
   '<div class="cal">'+CAL.map(cell).join('')+'</div>'+
   '<details><summary>ⓘ '+L('행운 추첨 확률 · 안내','Lucky draw odds · notes')+'</summary><div class="bx"><div><b style="color:#ffd166">'+L('행운 추첨 (출석할 때마다 1회)','Lucky draw (once per check-in)')+'</b><br>'+LUCK.map(function(q){return '<span style="color:'+colOf(q[1])+'">'+label(q[1])+'</span> — <b>'+q[0]+'%</b>';}).join('<br>')+'</div><div>'+L('매달 1일 새로 시작 · 하루 한 번 · 빠진 날은 건너뛰지 않고 이어집니다.','Restarts on the 1st · once a day · missed days are not lost.')+'<br>'+L('무작위 기체는 그 등급의 모든 기체 가운데 같은 확률로 나옵니다. 이미 가진 기체는 각성 +1(최대 5).','Random frames are drawn evenly; an owned frame gains +1 awakening (max 5).')+'<br>'+L('전설 확정 소환권은 소환 화면에서 씁니다. 모든 보상은 무료입니다.','Use the Legendary ticket on the Summon screen. All rewards are free.')+'</div></div></details></div>';
  ov.querySelector('#evX').onclick=function(){ov.remove();badge();};
  var c=ov.querySelector('#evClaim');if(c&&can)c.onclick=function(){var o=claim();if(o){notes=o.lines;draw();badge();}};
  var g=ov.querySelector('#evGift');if(g)g.onclick=function(){var o=gift();if(o){notes=o;draw();badge();}};};
 draw();};

// ---------- home button with a dot while something can be claimed ----------
var badge=function(){var b=document.getElementById('mEvent');if(!b)return;if(b.parentNode&&b.parentNode.id==='lbyDock')return;var on=canClaim()||giftDue();b.innerHTML='🎁 '+L('행사','Events')+(on?' <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#ff5a5a;vertical-align:middle;box-shadow:0 0 6px #ff5a5a"></span>':'');};
guard('menuBtn',function(){setInterval(function(){guard('menuTick',function(){var sq=document.getElementById('mRank')||document.getElementById('mSq');if(!sq||!R())return;var b=document.getElementById('mEvent');if(!b){b=sq.cloneNode(false);b.id='mEvent';b.onclick=function(){open();};sq.parentNode.insertBefore(b,sq.nextSibling);}badge();});},1500);});
})();
