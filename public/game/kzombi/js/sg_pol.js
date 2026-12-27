/* POL1 세련됨(새 전투 UI 다듬기) — 엔진(sg_battle.js)은 안 고치고 겉에 얹음. 끄기 ?nopol=1 (?nopol=0 다시 켬)
   1) 탑 원형 메뉴: 엔진이 #sgCtx(아래 띠 단추)를 열 때 선택 칸(G.sel)이 있으면 같은 단추(onclick 그대로)를 그 칸 둘레 원 위로 옮김. 조각 놓기(G.sel 없음)는 아래 띠 그대로. */
(function () {
  'use strict';
  try { if (/[?&]nopol=1/.test(location.search)) localStorage.setItem('sg_nopol', '1'); else if (/[?&]nopol=0/.test(location.search)) localStorage.removeItem('sg_nopol'); if (localStorage.getItem('sg_nopol') === '1') return; } catch (e) {}
  const POL = window.SGPOL = { v: 1, log: [] };
  const $ = id => document.getElementById(id);
  const css = `
#sgCtx.polRing{display:block!important;position:absolute!important;left:0!important;top:0!important;right:auto!important;bottom:auto!important;width:0!important;height:0!important;gap:0!important;z-index:3;pointer-events:none}
#sgCtx.polRing .sgB{position:absolute;pointer-events:auto;width:58px!important;height:58px!important;max-width:none!important;flex:none!important;margin:0;padding:0;border-radius:50%!important;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#1B2238;border:2px solid #F5B731;box-shadow:0 3px 0 rgba(0,0,0,.35);color:#F4E9D2;font-size:11px;line-height:1.05;text-align:center;transform:translate(-50%,-50%) scale(0);animation:polPop .26s cubic-bezier(.2,1.4,.4,1) forwards;font-weight:700;white-space:nowrap;overflow:visible}
#sgCtx.polRing .sgB.polE{display:none}
#sgCtx.polRing .sgB.polUp{background:#E0482F;border-color:#F5B731}
#sgCtx.polRing .sgB.polX{width:40px!important;height:40px!important;background:#3A2418;border-color:#9AA3AD}
#sgCtx.polRing .sgB.dis{background:#4a4f58;border-color:#9AA3AD;color:#d7dbe0}
#sgCtx.polRing .sgB.dis .polC{color:#ff8a7a}
#sgCtx.polRing .sgB:active{transform:translate(-50%,-50%) scale(.92)!important;transition:transform .06s}
#sgCtx.polRing .polI{width:24px;height:24px;display:block;margin-bottom:1px}
#sgCtx.polRing .sgB.polBr{width:66px!important;height:66px!important}
#sgCtx.polRing .polPic{width:40px;height:40px;object-fit:contain;margin:-14px 0 0;filter:drop-shadow(0 1px 0 #3A2418)}
#sgCtx.polRing .polN{font-size:11px;max-width:74px;overflow:hidden;text-overflow:ellipsis}
#sgCtx.polRing .polC{position:absolute;bottom:-9px;left:50%;transform:translateX(-50%);background:#3A2418;border:1.5px solid #F5B731;border-radius:9px;padding:1px 6px 1px 4px;font-size:11px;color:#F5B731;display:flex;align-items:center;gap:2px}
#sgCtx.polRing .polC i{width:9px;height:9px;border-radius:50%;background:#F5B731;box-shadow:inset 0 0 0 2px #c48a12;display:inline-block}
#sgCtx.polRing .polRim{position:absolute;border:2px dashed rgba(245,183,49,.55);border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;animation:polFade .2s ease-out}
@keyframes polPop{0%{transform:translate(-50%,-50%) scale(0)}100%{transform:translate(-50%,-50%) scale(1)}}
@keyframes polFade{from{opacity:0}to{opacity:1}}
`;
  const st = document.createElement('style'); st.id = 'sgPolCss'; st.textContent = css; (document.head || document.documentElement).appendChild(st);

  /* 아이콘(코드로 그림, 그림 파일 0) */
  const IC = {
    up: '<svg class="polI" viewBox="0 0 24 24"><path d="M12 3l8 9h-5v8H9v-8H4z" fill="#F4E9D2" stroke="#3A2418" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    sell: '<svg class="polI" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="#F5B731" stroke="#3A2418" stroke-width="1.5"/><rect x="9.5" y="9.5" width="5" height="5" fill="#1B2238" stroke="#3A2418"/></svg>',
    x: '<svg class="polI" viewBox="0 0 24 24" style="width:18px;height:18px;margin:0"><path d="M6 6l12 12M18 6L6 18" stroke="#F4E9D2" stroke-width="3" stroke-linecap="round"/></svg>',
    max: '<svg class="polI" viewBox="0 0 24 24"><path d="M12 2l2.9 6.5 7.1.7-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.7z" fill="#F5B731" stroke="#3A2418" stroke-width="1.3"/></svg>',
    br: '<svg class="polI" viewBox="0 0 24 24"><path d="M12 21V12M12 12L6 5M12 12l6-7" stroke="#F4E9D2" stroke-width="2.6" stroke-linecap="round"/><circle cx="6" cy="5" r="2.4" fill="#F5B731"/><circle cx="18" cy="5" r="2.4" fill="#3FB89A"/></svg>',
    move: '<svg class="polI" viewBox="0 0 24 24"><path d="M12 2v20M2 12h20" stroke="#F4E9D2" stroke-width="2.4" stroke-linecap="round"/><path d="M12 2l-3 3h6zM12 22l-3-3h6zM2 12l3-3v6zM22 12l-3-3v6z" fill="#F4E9D2"/></svg>',
    gen: '<svg class="polI" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="#F4E9D2" stroke="#3A2418" stroke-width="1.5"/></svg>'
  };
  POL.IC = IC;
  const snd = (k, v) => { try { if (window.SGF && SGF.play) SGF.play(k, v); } catch (e) {} };
  POL.snd = snd;

  /* ---------- 1) 원형 메뉴 ---------- */
  let ringOn = false, lastSel = null;
  function layoutRing(ctx) {
    const B = window.SGB, G = B && B.G; if (!G || G.sel == null || !B.ui || !B.ui.root) return false;
    if (ctx.dataset.noring) return false;
    const kids = [...ctx.children].filter(e => e.classList.contains('sgB')); if (!kids.length) return false;
    const i = G.sel, p = B.cellXY(i), s = B.scr(p.x, p.y), rr = B.ui.root.getBoundingClientRect();
    const cs = B.cam().CS * (B.ui.cv.getBoundingClientRect().width / B.cam().W);
    let x = s.x - rr.left, y = s.y - rr.top;
    const isTw = !!(G.tw && G.tw[i]), T0 = isTw ? G.tw[i] : null, branch = !!(T0 && T0.lv >= 3 && (window.SGD || {}).BR && SGD.BR[T0.k] && !T0.br && !kids.some(k => /[+-]\d+%?\s*$/.test(k.textContent.trim())));
    /* 2레벨 탑을 처음 열면 갈래 그림 두 장을 미리 받아 둠(3레벨 메뉴에서 바로 보이게) */
    if (T0 && T0.lv >= 2) { const B = (window.SGD || {}).BR && SGD.BR[T0.k]; if (B && !POL['pre_' + T0.k]) { POL['pre_' + T0.k] = 1; ['a', 'b'].forEach(s => { if (B[s] && B[s].pic) { const im = new Image(); im.src = 'sprites/' + B[s].pic + '.webp'; } }); } }
    const R = Math.max(54, Math.min(70, cs * 1.35));
    /* 화면 밖으로 안 나가게 가운데를 당김 */
    /* 가운데는 탑 그대로, 단추만 화면 안으로(가장자리 34px·위 HUD 70px·아래 카드 줄 위) */
    const botEl = $('sgBot'), botTop = botEl && botEl.offsetHeight ? botEl.getBoundingClientRect().top - rr.top : rr.height - 140;
    const side = x < rr.width / 2 ? 0 : 180;
    /* 화면 끝 탑이면 원 가운데를 안쪽으로 당겨 단추가 겹치지 않게 */
    { const nd = R + 34; x = Math.max(nd, Math.min(rr.width - nd, x)); y = Math.max(72 + R, Math.min(botTop - 34 - R, y)); }
    const real = kids.filter(k => k.textContent.trim()), close = real[real.length - 1], acts = real.slice(0, -1);
    kids.forEach(k => { if (!k.textContent.trim()) k.classList.add('polE'); });
    /* 자리(각도, 위=-90): 탑 = 강화 위·팔기 아래 / 갈래 = 왼위·오른위 / 그 밖 = 왼·오른 */
    /* 자리(각도, 위=-90). 닫기는 화면 가운데 쪽 옆. 탑 = 강화 위·팔기 아래·그 밖(옮기기 등)은 바깥쪽 / 갈래 2 = 왼위·오른위(닫기 아래) / 그 밖 = 고르게 둘레 */
    const n = acts.length, info = acts.map((el, j) => { const t = el.textContent.trim(), mm = /^(.*?)\s*([+-]?\d+%?)$/.exec(t); return { el, j, name: mm ? mm[1] : t, cost: mm ? mm[2] : '', sell: !!(mm && /^\+/.test(mm[2])) }; });
    let closeA = side, Rr = R; const far = side === 0 ? 180 : 0;
    if (n === 1) info[0].a = -90;
    else if (isTw && !branch) { info[0].a = -90; const sl = info.find(o => o.j > 0 && o.sell) || null; if (sl) sl.a = 90; const rest = info.filter(o => o.a == null); const room = true; /* 바깥쪽에 자리가 있으면 닫기 = 안쪽, 그 밖 = 바깥쪽 / 화면 끝이면 그 밖 = 안쪽, 닫기 = 안쪽 아래 비스듬히 */ if (room) { rest.forEach((o, k) => { const off = -50 + 100 * (k + .5) / rest.length; o.a = far + off; }); } else if (rest.length) { rest.forEach((o, k) => { const off = -40 + 50 * (k + .5) / rest.length; o.a = side === 0 ? off : 180 - off; }); closeA = side === 0 ? 45 : 135; } }
    else if (n === 2) { if (branch) Rr = Math.max(R, 70); const lE = false, rE = false; if (lE) { info[0].a = -85; info[1].a = -15; } else if (rE) { info[0].a = -165; info[1].a = -95; } else { info[0].a = -145; info[1].a = -35; } closeA = 90; }
    else { closeA = 90; Rr = Math.max(R, (n + 1) * 64 / (2 * Math.PI)); info.forEach((o, k) => { o.a = 90 + 360 * (k + 1) / (n + 1); }); }
    const put = (el, a, r, d) => { const rad = a * Math.PI / 180; const px = Math.max(34, Math.min(rr.width - 34, x + Math.cos(rad) * r)), py = Math.max(72, Math.min(botTop - 34, y + Math.sin(rad) * r)); el.style.left = px + 'px'; el.style.top = py + 'px'; el.style.animationDelay = d + 's'; };
    info.forEach(o => {
      const el = o.el, dis = el.classList.contains('dis'); let ic = IC.gen, cls = '';
      if (isTw && !branch && o.j === 0) { ic = dis && !o.cost ? IC.max : IC.up; cls = o.cost ? 'polUp' : ''; }
      else if (o.sell) ic = IC.sell;
      else if (branch) { cls = 'polUp polBr'; let pic = ''; try { const B = (window.SGD || {}).BR[T0.k][o.j === 0 ? 'a' : 'b']; if (B && B.pic) pic = 'sprites/' + B.pic + '.webp'; } catch (e) {} ic = pic ? '<img class="polI polPic" alt="" src="' + pic + '" onerror="this.outerHTML=window.SGPOL.IC.br">' : IC.br; }
      else if (/^-/.test(o.cost)) ic = IC.move;
      if (cls) cls.split(' ').forEach(c => el.classList.add(c));
      el.innerHTML = ic + '<span class="polN">' + esc(o.name) + '</span>' + (o.cost ? '<span class="polC"><i></i>' + esc(o.cost) + '</span>' : '');
      put(el, o.a, Rr, o.j * .04);
    });
    if (close) { close.classList.add('polX'); close.innerHTML = IC.x; close.setAttribute('aria-label', close.dataset.t || 'close'); put(close, closeA, Rr * (closeA === 90 ? .9 : 1), n * .04); }
    /* 둘레 점선 */
    const rim = document.createElement('div'); rim.className = 'polRim'; rim.style.left = x + 'px'; rim.style.top = y + 'px'; rim.style.width = rim.style.height = (Rr * 2) + 'px'; ctx.insertBefore(rim, ctx.firstChild);
    return true;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function onCtx(ctx) {
    const shown = ctx.style.display !== 'none' && ctx.children.length > 0;
    if (!shown) { if (ringOn) { ctx.classList.remove('polRing'); ringOn = false; } return; }
    if (ctx.__polDone === ctx.firstElementChild) return;
    /* 엔진이 단추 글자를 넣은 직후: 원래 글자를 data-t 에 보관(자동 시험이 글자로 찾을 수 있게) */
    [...ctx.children].forEach(k => { if (k.classList.contains('sgB')) k.dataset.t = k.textContent; });
    const ok = layoutRing(ctx);
    if (ok) { ctx.classList.add('polRing'); ringOn = true; ctx.__polDone = ctx.firstElementChild; POL.log.push(['ring', window.SGB.G.sel]); }
    else if (ringOn) { ctx.classList.remove('polRing'); ringOn = false; }
  }
  function hookCtx() {
    const ctx = $('sgCtx'); if (!ctx || ctx.__pol) return !!ctx; ctx.__pol = 1;
    new MutationObserver(() => onCtx(ctx)).observe(ctx, { childList: true, attributes: true, attributeFilter: ['style'] });
    return true;
  }

  /* ---------- 공통: 12개 언어 짧은 글(ko,en,zh,zh-TW,ja,vi,fr,es,pt,id,th,ar) ---------- */
  const LG = ['ko', 'en', 'zh', 'zh-TW', 'ja', 'vi', 'fr', 'es', 'pt', 'id', 'th', 'ar'];
  const TX = {
    pause: ['멈춤', 'Paused', '暂停', '暫停', '一時停止', 'Tạm dừng', 'Pause', 'Pausa', 'Pausado', 'Jeda', 'หยุดชั่วคราว', 'إيقاف مؤقت'],
    resume: ['계속하기', 'Resume', '继续', '繼續', '再開', 'Tiếp tục', 'Reprendre', 'Continuar', 'Continuar', 'Lanjutkan', 'เล่นต่อ', 'متابعة'],
    quit: ['포기하고 나가기', 'Give up', '放弃并退出', '放棄並退出', 'あきらめる', 'Bỏ cuộc', 'Abandonner', 'Rendirse', 'Desistir', 'Menyerah', 'ยอมแพ้', 'استسلام'],
    quitQ: ['포기하면 이번 판은 진 것으로 쳐요', 'Giving up counts as a loss', '放弃将记为失败', '放棄將記為失敗', 'あきらめると敗北になります', 'Bỏ cuộc sẽ tính là thua', 'Abandonner compte comme une défaite', 'Rendirse cuenta como derrota', 'Desistir conta como derrota', 'Menyerah dihitung kalah', 'ยอมแพ้จะนับว่าแพ้', 'الاستسلام يُحسب خسارة'],
    yes: ['포기', 'Give up', '放弃', '放棄', 'あきらめる', 'Bỏ cuộc', 'Abandonner', 'Rendirse', 'Desistir', 'Menyerah', 'ยอมแพ้', 'استسلام'],
    no: ['취소', 'Cancel', '取消', '取消', 'キャンセル', 'Hủy', 'Annuler', 'Cancelar', 'Cancelar', 'Batal', 'ยกเลิก', 'إلغاء'],
    music: ['음악', 'Music', '音乐', '音樂', '音楽', 'Nhạc', 'Musique', 'Música', 'Música', 'Musik', 'เพลง', 'الموسيقى'],
    sfx: ['효과음', 'Sound', '音效', '音效', '効果音', 'Âm thanh', 'Sons', 'Sonido', 'Som', 'Suara', 'เสียงประกอบ', 'المؤثرات'],
    vib: ['진동', 'Vibration', '振动', '震動', '振動', 'Rung', 'Vibration', 'Vibración', 'Vibração', 'Getar', 'การสั่น', 'الاهتزاز'],
    speed: ['빠르기', 'Speed', '速度', '速度', '速度', 'Tốc độ', 'Vitesse', 'Velocidad', 'Velocidade', 'Kecepatan', 'ความเร็ว', 'السرعة']
  };
  const li = () => { let l = ''; try { l = localStorage.getItem('kz_lang') || document.documentElement.lang || 'ko'; } catch (e) { l = 'ko'; } let i = LG.indexOf(l); if (i < 0) i = LG.indexOf(String(l).split('-')[0]); if (/^zh-(TW|HK|Hant)/i.test(l)) i = 3; return i < 0 ? 1 : i; };
  const tx = k => { const r = TX[k]; return r ? (r[li()] || r[1]) : k; };
  POL.tx = tx;
  const S = () => { try { return (window.JZMeta && JZMeta.save && JZMeta.save()) || {}; } catch (e) { return {}; } };

  /* ---------- 2) 멈춤 단추 + 멈춤 창, 빠르기 단추(x1→x2→x3), 전투 중 언어 단추 숨김 ---------- */
  const css2 = `
body:has(#sgRoot.on) #kzLangBtn{display:none!important}
#polTop{position:absolute;right:max(8px,env(safe-area-inset-right,0px));top:calc(env(safe-area-inset-top,0px) + 6px);z-index:4;display:flex;flex-direction:column;gap:8px;align-items:flex-end}
#polTop .polRb{width:40px;height:40px;border-radius:50%;background:#1B2238;border:2px solid #F5B731;box-shadow:0 3px 0 rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;color:#F4E9D2;font:800 13px/1 KZBody,var(--kz-font,sans-serif);cursor:pointer;transition:transform .08s}
#polTop .polRb:active{transform:scale(.9)}
#polTop .polRb.s2{background:#E0482F}
#polTop .polRb.s3{background:#7B4BD6}
#polTop .polRb.off{display:none}
#polPz{position:absolute;inset:0;z-index:7;background:rgba(10,12,22,.62);display:none;align-items:center;justify-content:center;backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px)}
#polPz.on{display:flex;animation:polFade .15s}
#polPz .pb{width:min(300px,82vw);background:#1B2238;border:2px solid #F5B731;border-radius:16px;box-shadow:0 4px 0 rgba(0,0,0,.35);padding:18px 18px 16px;text-align:center;animation:polIn .25s cubic-bezier(.2,1.4,.4,1)}
#polPz h3{margin:0 0 2px;font:800 22px/1.2 KZTitle,KZBody,var(--kz-font,sans-serif);color:#F5B731}
#polPz .sub{font-size:13px;color:#cfd5e2;margin-bottom:14px}
#polPz .bt{display:block;width:100%;height:56px;border-radius:14px;border:0;margin:0 0 10px;font:800 18px/1 KZBody,var(--kz-font,sans-serif);cursor:pointer;transition:transform .06s}
#polPz .bt:active{transform:scale(.95)}
#polPz .bt.p{background:linear-gradient(#E0482F,#c23a24);color:#fff;box-shadow:0 4px 0 #7a2416}
#polPz .bt.s{height:44px;font-size:15px;background:#1B2238;color:#F4E9D2;border:2px solid #9AA3AD;box-shadow:0 3px 0 rgba(0,0,0,.35)}
#polPz .tg{display:flex;gap:8px;margin:4px 0 14px}
#polPz .tg div{flex:1;height:44px;border-radius:14px;border:2px solid #F5B731;background:#26304d;color:#F4E9D2;font-size:13px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;line-height:1.2}
#polPz .tg div b{font-size:11px;color:#3FB89A}
#polPz .tg div.off{border-color:#9AA3AD;opacity:.75}
#polPz .tg div.off b{color:#9AA3AD}
#polPz .q{font-size:15px;color:#F4E9D2;margin:6px 0 14px}
@keyframes polIn{0%{transform:scale(.85);opacity:0}70%{transform:scale(1.04);opacity:1}100%{transform:scale(1)}}
`;
  const st2 = document.createElement('style'); st2.textContent = css2; (document.head || document.documentElement).appendChild(st2);
  const PAUSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="5" y="4" width="5" height="16" rx="1.5" fill="#F4E9D2"/><rect x="14" y="4" width="5" height="16" rx="1.5" fill="#F4E9D2"/></svg>';
  let spdOK = null, musKey = '';
  /* 엔진이 빠르기(__sgSpd)를 아는 판인지: sg_battle.js 글에 __sgSpd 가 있으면(캐시된 파일이라 받기 거의 0) */
  function checkSpd() { if (spdOK !== null) return; spdOK = false; try { const s = document.querySelector('script[src*="sg_battle.js"]'); if (s) fetch(s.src).then(r => r.text()).then(t => { spdOK = t.indexOf('__sgSpd') >= 0; upTop(); }).catch(() => {}); } catch (e) {} }
  const spd = () => { const v = +(localStorage.getItem('sg_spd') || 1); return v >= 1 && v <= 3 ? v : 1; };
  function applySpd() { window.__sgSpd = spdOK ? spd() : 1; }
  function upTop() { const b = $('polSpd'); if (!b) return; b.classList.toggle('off', !spdOK); const v = spd(); b.textContent = 'x' + v; b.className = 'polRb s' + v + (spdOK ? '' : ' off'); b.setAttribute('aria-label', tx('speed') + ' x' + v); applySpd(); }
  function buildTop() {
    const B = window.SGB; if (!B || !B.ui || !B.ui.root || $('polTop')) return !!$('polTop');
    const top = document.createElement('div'); top.id = 'polTop';
    top.innerHTML = '<div class="polRb" id="polPause" aria-label="pause">' + PAUSE_SVG + '</div><div class="polRb off" id="polSpd">x1</div>';
    B.ui.root.appendChild(top);
    const pz = document.createElement('div'); pz.id = 'polPz'; B.ui.root.appendChild(pz);
    const stop = e => { e.stopPropagation(); };
    ['pointerdown', 'touchstart', 'mousedown'].forEach(ev => { top.addEventListener(ev, stop, { passive: true }); pz.addEventListener(ev, stop, { passive: true }); });
    $('polPause').onclick = e => { e.stopPropagation(); openPause(); };
    $('polSpd').onclick = e => { e.stopPropagation(); const v = spd() % 3 + 1; try { localStorage.setItem('sg_spd', String(v)); } catch (x) {} upTop(); snd('click'); POL.log.push(['spd', v]); };
    /* 배경음악 이름 기억(멈춤 창에서 음악을 다시 켤 때) */
    if (B.ui.music && !B.ui.music.__pol) { const om = B.ui.music; B.ui.music = function (k) { if (k) musKey = k; return om.apply(this, arguments); }; B.ui.music.__pol = 1; }
    checkSpd(); upTop(); return true;
  }
  function tgl(key, on) { return '<div data-k="' + key + '" class="' + (on ? '' : 'off') + '">' + tx(key) + '<b>' + (on ? 'ON' : 'OFF') + '</b></div>'; }
  function openPause() {
    const B = window.SGB, G = B && B.G; if (!G || G.over || window.__sgBot) return;
    const pz = $('polPz'); if (!pz) return; POL.wasPaused = !!G.paused; G.paused = true; snd('click');
    const s = S(), vib = (() => { try { return localStorage.getItem('kz_vib') !== '0'; } catch (e) { return true; } })();
    let sub = ''; try { const st = B.state(); sub = (window.SGT ? '' : '') + (st ? (st.ch + (li() === 0 ? '장' : '') + ' · ' + (st.phase === 'night' ? st.night : Math.max(1, st.night)) + '/' + st.nights) : ''); } catch (e) {}
    const stc = (() => { const c = $('sgfChal'); const ps = c ? [...c.querySelectorAll('p')] : []; return ps.length ? '<div class="stc">' + ps.map(q => '<p class="' + (/^\s*★/.test(q.textContent) ? 'ok' : '') + '">' + '<b>' + (/^\s*★/.test(q.textContent) ? '★' : '☆') + '</b>' + esc(q.textContent.trim().replace(/^[★☆]\s*/, '')) + '</p>').join('') + '</div>' : ''; })();
    pz.innerHTML = '<div class="pb"><h3>' + tx('pause') + '</h3><div class="sub">' + esc(sub) + '</div>' + stc + '<button class="bt p" id="polRes">' + tx('resume') + '</button><div class="tg">' + tgl('music', s.music !== false) + tgl('sfx', !(s.sfx === 0 || s.sfx === false)) + tgl('vib', vib) + '</div>' + '<button class="bt s" id="polCdx">' + tx('dex') + '</button>' + (B.quit ? '<button class="bt s" id="polQuit">' + tx('quit') + '</button>' : '') + '</div>';
    pz.classList.add('on');
    $('polRes').onclick = closePause;
    pz.querySelectorAll('.tg div').forEach(d => d.onclick = () => { const k = d.dataset.k, s2 = S(); if (k === 'music') { s2.music = s2.music === false; try { if (s2.music) { if (B.ui.music && musKey) { const m = musKey; B.ui.music(''); B.ui.music(m); } } else if (B.ui.music) { const m = musKey; B.ui.music(''); musKey = m; } } catch (e) {} } else if (k === 'sfx') { s2.sfx = (s2.sfx === 0 || s2.sfx === false) ? true : false; } else if (k === 'vib') { try { const off = localStorage.getItem('kz_vib') === '0'; localStorage.setItem('kz_vib', off ? '1' : '0'); } catch (e) {} } snd('click'); openPause(); });
    const cdx = $('polCdx'); if (cdx) cdx.onclick = () => { snd('click'); if (POL.openCodex) POL.openCodex(B.ui.root); };
    const q = $('polQuit'); if (q) q.onclick = () => { pz.querySelector('.pb').innerHTML = '<h3>' + tx('quit') + '</h3><div class="q">' + tx('quitQ') + '</div><button class="bt p" id="polQy">' + tx('yes') + '</button><button class="bt s" id="polQn">' + tx('no') + '</button>'; $('polQn').onclick = () => openPause(); $('polQy').onclick = () => { pz.classList.remove('on'); const G2 = B.G; if (G2) G2.paused = false; try { B.quit(); } catch (e) {} POL.log.push(['quit']); }; };
    POL.log.push(['pause']);
  }
  function closePause() { const B = window.SGB, pz = $('polPz'); if (pz) pz.classList.remove('on'); if (B && B.G) B.G.paused = false; snd('click'); POL.log.push(['resume']); }
  POL.openPause = openPause; POL.closePause = closePause;
  /* 판이 시작될 때마다: 위 단추 만들기·빠르기 다시 적용, 판 밖이면 빠르기 1 */
  setInterval(() => { const B = window.SGB; if (!B || !B.ui || !B.ui.root) return; buildTop(); const on = B.ui.root.classList.contains('on') && B.G; if (!on) { window.__sgSpd = 1; const pz = $('polPz'); if (pz) pz.classList.remove('on'); } else applySpd(); const pb = $('polPause'); if (pb) pb.style.display = (B.G && B.G.over) ? 'none' : ''; }, 500);

  /* ---------- 3) 승리 별 하나씩 '쾅' (새 전투 결과만, 결과 창 단추·누름 막기 시간은 그대로, 단추를 가리지 않음) ---------- */
  Object.assign(TX, {
    cWin: ['승리', 'Victory', '胜利', '勝利', '勝利', 'Chiến thắng', 'Victoire', 'Victoria', 'Vitória', 'Menang', 'ชนะ', 'فوز'],
    cShr: ['사당 80% 지키기', 'Keep shrine 80%', '守住祠堂80%', '守住祠堂80%', '祠堂80%を守る', 'Giữ miếu 80%', 'Garder le sanctuaire à 80%', 'Mantener santuario 80%', 'Manter santuário 80%', 'Jaga kuil 80%', 'รักษาศาลเจ้า 80%', 'حماية المزار 80%']
  });
  const css3 = `
#polStars{position:absolute;left:0;right:0;display:flex;justify-content:center;align-items:flex-end;gap:6px;pointer-events:none;z-index:2}
#polStars .ps{width:54px;height:54px;position:relative}
#polStars .ps:nth-child(2){width:68px;height:68px;margin-bottom:10px}
#polStars .ps svg{width:100%;height:100%;display:block}
#polStars .ps .f{position:absolute;inset:0;opacity:0;transform:scale(2.4) rotate(-25deg)}
#polStars .ps.on .f{animation:polSlam .34s cubic-bezier(.3,1.6,.5,1) forwards}
#polStars .ps.on::after{content:'';position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border-radius:50%;box-shadow:0 0 0 0 rgba(245,183,49,.9);animation:polRingO .5s ease-out .2s forwards}
#polCond{position:absolute;left:0;right:0;display:flex;justify-content:center;gap:6px;pointer-events:none;z-index:2;flex-wrap:wrap;padding:0 12px}
#polCond span{font:700 11px/1 KZBody,var(--kz-font,sans-serif);color:#F4E9D2;background:rgba(27,34,56,.85);border:1.5px solid #9AA3AD;border-radius:10px;padding:4px 8px;opacity:0;animation:polFade .25s forwards}
#polCond span.ok{border-color:#F5B731;color:#F5B731}
@keyframes polSlam{0%{opacity:0;transform:scale(2.4) rotate(-25deg)}60%{opacity:1;transform:scale(.88) rotate(4deg)}100%{opacity:1;transform:scale(1) rotate(0)}}
@keyframes polRingO{to{box-shadow:0 0 0 34px rgba(245,183,49,0)}}
`;
  const st3 = document.createElement('style'); st3.textContent = css3; (document.head || document.documentElement).appendChild(st3);
  const STAR = f => '<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.2.8-5.4 5 1.5 7.1L12 17.7l-6.4 3.6 1.5-7.1-5.4-5 7.2-.8z" fill="' + (f ? '#F5B731' : '#2a2f45') + '" stroke="#3A2418" stroke-width="1.6" stroke-linejoin="round"/>' + (f ? '<path d="M8.6 8.6l1.6-.2" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>' : '') + '</svg>';
  let lastRes = null;
  function showStars() {
    const R = window.SG_RESULT, el = $('s-result'); if (!R || !R.win || !el || R === lastRes) return; lastRes = R;
    const ti = el.querySelector('.rtitle'); if (!ti) return;
    const sb = R.sb; let n = 3; const cond = [];
    if (sb != null) { n = sb === 7 ? 3 : 2; let c3 = ''; try { const q = SGD.CH3[R.ch]; if (q && window.SGT) c3 = SGT('c3_' + q[0], q[1]); } catch (e) {} cond.push([tx('cWin'), !!(sb & 1)], [tx('cShr'), !!(sb & 2)]); if (c3) cond.push([c3, !!(sb & 4)]); }
    /* 제목(승리) 바로 위에 붙임: 제목 안 절대 위치라 결과 창 구조·단추 자리는 그대로 */
    if (getComputedStyle(ti).position === 'static') ti.style.position = 'relative';
    [...document.querySelectorAll('#polStars,#polCond')].forEach(e => e.remove());
    const wrap = document.createElement('div'); wrap.id = 'polStarW'; wrap.style.cssText = 'position:absolute;left:-40px;right:-40px;bottom:calc(100% - 6px);display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;z-index:2';
    const box = document.createElement('div'); box.id = 'polStars'; box.style.position = 'static';
    box.innerHTML = [0, 1, 2].map(i => '<div class="ps">' + STAR(0) + '<div class="f">' + STAR(1) + '</div></div>').join('');
    let cb = null; if (cond.length) { cb = document.createElement('div'); cb.id = 'polCond'; cb.style.position = 'static'; wrap.appendChild(cb); }
    wrap.appendChild(box); const old = $('polStarW'); if (old) old.remove(); ti.appendChild(wrap);
    /* 결과 창이 통째로 줄여 그려지는 화면(720 기준)에서도 실제 화면 크기 그대로: 별 큰 것 약 60px, 글자 11px 이상 */
    { const k = ti.offsetWidth ? ti.getBoundingClientRect().width / ti.offsetWidth : 1; if (k > 0 && Math.abs(k - 1) > .05) { wrap.style.transform = 'scale(' + (1 / k).toFixed(3) + ')'; wrap.style.transformOrigin = '50% 100%'; } }
    const t0 = 1650; /* FEEL2 '승리!' 글자(1.5초) 뒤 */
    const ps = [...box.children];
    for (let i = 0; i < n; i++) setTimeout(() => { if (!ps[i].isConnected) return; ps[i].classList.add('on'); snd(i === n - 1 ? 'rec' : 'star'); snd('thud'); try { if (localStorage.getItem('kz_vib') !== '0' && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(i === n - 1 ? 30 : 15); } catch (e) {} }, t0 + i * 380);
    if (cb) cond.forEach(([s, ok], i) => setTimeout(() => { if (!cb.isConnected) return; const sp = document.createElement('span'); sp.className = ok ? 'ok' : ''; sp.innerHTML = '<svg viewBox="0 0 24 24" style="width:11px;height:11px;vertical-align:-1px;margin-right:3px"><path d="M12 1.8l3.1 6.6 7.2.8-5.4 5 1.5 7.1L12 17.7l-6.4 3.6 1.5-7.1-5.4-5 7.2-.8z" fill="' + (ok ? '#F5B731' : 'none') + '" stroke="' + (ok ? '#F5B731' : '#9AA3AD') + '" stroke-width="2"/></svg>' + esc(s); cb.appendChild(sp); }, t0 + 200 + i * 380));
    if (cb) setTimeout(() => { if (cb.isConnected) { cb.style.transition = 'opacity .4s'; cb.style.opacity = '0'; } }, t0 + 4200); /* 칭찬 띠(FEEL2)와 겹치지 않게 잠깐만 */
    POL.log.push(['stars', n, sb]);
  }
  POL.showStars = showStars;
  setInterval(() => { const el = $('s-result'); if (el && el.classList.contains('on') && window.SG_RESULT && window.SG_RESULT.win && window.SG_RESULT !== lastRes) showStars(); }, 250);

  /* ---------- 4) 누름 손맛: 새 전투 단추·카드 누르면 살짝 줄었다 튐 + 딸깍(효과음 설정 따름, 같은 소리 겹침 막음은 SGF) ---------- */
  const css4 = `
#sgRoot .sgB:not(.dis):active,#sgRoot .sgCard:active,#sgRoot #sgTws>*:active,#sgRoot #sgTals>*:active{transform:scale(.94);transition:transform .06s}
#sgRoot .sgB,#sgRoot #sgTws>*,#sgRoot #sgTals>*{transition:transform .15s cubic-bezier(.2,1.4,.4,1)}
`;
  const st4 = document.createElement('style'); st4.textContent = css4; (document.head || document.documentElement).appendChild(st4);
  document.addEventListener('pointerdown', e => { try { if (window.__sgBot) return; const r = document.getElementById('sgRoot'); if (!r || !r.classList.contains('on')) return; const el = e.target && e.target.closest && e.target.closest('.sgB,.sgCard,#sgTws>*,#sgTals>*'); if (!el || !r.contains(el)) return; if (el.classList.contains('dis')) { snd('thud', .5); return; } snd('click'); } catch (x) {} }, true);

  /* ---------- 5) HUD 정리(⑨): 맨 위 막대·숫자에 뜻 그림(코드로 그린 작은 그림) — 사당 막대=사당 지붕, 엽전=구멍 동전, 밤=달. 사당 30% 아래면 막대 빨강 ---------- */
  const SVGU = s => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + s + '</svg>') + '")';
  const IC_SHR = SVGU('<path d="M2 10 12 3l10 7-2 1H4z" fill="#C8463C" stroke="#3A2418" stroke-width="1.4"/><rect x="6" y="11" width="12" height="9" fill="#E8D4A8" stroke="#3A2418" stroke-width="1.4"/><rect x="10.5" y="14" width="3" height="6" fill="#3A2418"/>');
  const IC_GOLD = SVGU('<circle cx="12" cy="12" r="9" fill="#F5B731" stroke="#8A5A14" stroke-width="1.6"/><rect x="9.3" y="9.3" width="5.4" height="5.4" fill="#8A5A14"/>');
  const IC_MOON = SVGU('<path d="M15 3a9 9 0 1 0 6 14A7.5 7.5 0 0 1 15 3z" fill="#F2DC9A" stroke="#3A2418" stroke-width="1.2"/>');
  const css5 = `
#sgHud>.sgP:nth-child(1)::before,#sgHud>.sgP:nth-child(2)::before,#sgHud>.sgP:nth-child(4)::before{content:"";display:inline-block;width:15px;height:15px;margin-right:4px;vertical-align:-3px;background:center/contain no-repeat}
#sgHud>.sgP:nth-child(1)::before{background-image:${IC_SHR}}
#sgHud>.sgP:nth-child(2)::before{background-image:${IC_GOLD}}
#sgHud>.sgP:nth-child(4)::before{background-image:${IC_MOON}}
#sgHud .sgBarO.polLow i{background:#D9483B!important;animation:polLowB .8s ease-in-out infinite alternate}
@keyframes polLowB{to{opacity:.55}}
`;
  const st5 = document.createElement('style'); st5.textContent = css5; (document.head || document.documentElement).appendChild(st5);
  setInterval(() => { try { const G = window.SGB && SGB.G; const b = document.querySelector('#sgHud .sgBarO'); if (!G || !b || !G.shrMax) return; b.classList.toggle('polLow', G.shr / G.shrMax < .3); } catch (x) {} }, 400);

  /* ---------- 6) 장 시작 카드(③) + '새로운 적!'·적 도감(⑦): 그림은 이미 있는 적 걸음 그림판의 첫 칸(앞모습)을 잘라 씀(새 그림 없음) ---------- */
  Object.assign(TX, {
    chN: ['{n}장', 'Chapter {n}', '第{n}章', '第{n}章', '第{n}章', 'Chương {n}', 'Chapitre {n}', 'Capítulo {n}', 'Capítulo {n}', 'Bab {n}', 'บทที่ {n}', 'الفصل {n}'],
    foes: ['이번 장에 나오는 적', 'Enemies in this chapter', '本章敌人', '本章敵人', 'この章の敵', 'Kẻ địch chương này', 'Ennemis du chapitre', 'Enemigos del capítulo', 'Inimigos do capítulo', 'Musuh bab ini', 'ศัตรูในบทนี้', 'أعداء هذا الفصل'],
    newE: ['새로운 적!', 'New enemy!', '新敌人！', '新敵人！', '新しい敵！', 'Địch mới!', 'Nouvel ennemi !', '¡Nuevo enemigo!', 'Novo inimigo!', 'Musuh baru!', 'ศัตรูใหม่!', 'عدو جديد!'],
    boss: ['우두머리', 'Boss', '首领', '首領', 'ボス', 'Trùm', 'Boss', 'Jefe', 'Chefe', 'Bos', 'บอส', 'الزعيم'],
    ok: ['확인', 'OK', '确定', '確定', 'OK', 'OK', 'OK', 'OK', 'OK', 'OK', 'ตกลง', 'حسناً'],
    stars3: ['별 3개 조건', '3-star goals', '三星条件', '三星條件', '星3つの条件', 'Điều kiện 3 sao', 'Objectifs 3 étoiles', 'Metas de 3 estrellas', 'Metas de 3 estrelas', 'Syarat 3 bintang', 'เงื่อนไข 3 ดาว', 'شروط 3 نجوم'],
    codex: ['적 도감', 'Bestiary', '敌人图鉴', '敵人圖鑑', '敵図鑑', 'Sổ tay kẻ địch', 'Bestiaire', 'Bestiario', 'Bestiário', 'Ensiklopedia musuh', 'สมุดศัตรู', 'موسوعة الأعداء'],
    hp: ['체력', 'HP', '生命', '生命', '体力', 'Máu', 'PV', 'Vida', 'Vida', 'HP', 'พลังชีวิต', 'الصحة'],
    sp: ['빠르기', 'Speed', '速度', '速度', '速さ', 'Tốc độ', 'Vitesse', 'Velocidad', 'Velocidade', 'Kecepatan', 'ความเร็ว', 'السرعة'],
    fly: ['날아옴', 'Flies', '飞行', '飛行', '飛ぶ', 'Bay', 'Vole', 'Vuela', 'Voa', 'Terbang', 'บินได้', 'يطير'],
    ghost: ['유령', 'Ghost', '幽灵', '幽靈', '幽霊', 'Ma', 'Fantôme', 'Fantasma', 'Fantasma', 'Hantu', 'ผี', 'شبح'],
    siege: ['성벽 부숨', 'Breaks walls', '破墙', '破牆', '壁を壊す', 'Phá tường', 'Brise les murs', 'Rompe muros', 'Quebra muros', 'Hancurkan tembok', 'ทำลายกำแพง', 'يهدم الأسوار'],
    unk: ['아직 못 만남', 'Not met yet', '尚未遇见', '尚未遇見', '未遭遇', 'Chưa gặp', 'Pas encore vu', 'Aún no visto', 'Ainda não visto', 'Belum ditemui', 'ยังไม่เคยพบ', 'لم يُصادف بعد'],
    close: ['닫기', 'Close', '关闭', '關閉', '閉じる', 'Đóng', 'Fermer', 'Cerrar', 'Fechar', 'Tutup', 'ปิด', 'إغلاق']
  });
  const css6 = `
#polSc{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;background:rgba(10,12,22,.55);animation:polFade .2s}
#polSc .cd,#polCx .cd{width:min(330px,88vw);max-height:84%;overflow:auto;background:#1B2238;border:2px solid #F5B731;border-radius:16px;box-shadow:0 4px 0 rgba(0,0,0,.35);padding:16px 16px 14px;text-align:center;color:#F4E9D2;font-family:KZBody,var(--kz-font,sans-serif);animation:polIn .28s cubic-bezier(.2,1.4,.4,1)}
#polSc .ch{font-size:13px;color:#9AA3AD;font-weight:700}
#polSc h3{margin:2px 0 6px;font:800 22px/1.2 KZTitle,KZBody,var(--kz-font,sans-serif);color:#F5B731}
#polSc .rule{font-size:13px;line-height:1.4;color:#F4E9D2;background:#26304d;border-radius:10px;padding:7px 10px;margin:0 0 10px;text-align:left}
#polSc .lb,#polCx .lb{font-size:11px;font-weight:700;color:#9AA3AD;margin:4px 0 6px;text-align:left}
#polSc .fs{display:flex;flex-wrap:wrap;gap:8px 6px;justify-content:center;margin-bottom:10px}
.polF{width:58px;display:flex;flex-direction:column;align-items:center;gap:3px;position:relative}
.polF .fc{width:46px;height:46px;border-radius:50%;background:#26304d;border:2px solid #9AA3AD;overflow:hidden;display:flex;align-items:center;justify-content:center}
.polF .fc canvas{width:46px;height:46px;display:block}
.polF.nw .fc{border-color:#E0482F;box-shadow:0 0 0 2px rgba(224,72,47,.35)}
.polF.bs .fc{border-color:#F5B731;box-shadow:0 0 0 2px rgba(245,183,49,.35)}
.polF .nm{font-size:11px;line-height:1.15;color:#F4E9D2;word-break:keep-all}
.polF .tg{position:absolute;top:-6px;left:50%;transform:translateX(-50%);white-space:nowrap;font:800 11px/1 KZBody,var(--kz-font,sans-serif);color:#fff;background:#E0482F;border-radius:8px;padding:2px 5px;animation:polNew .9s ease-in-out infinite alternate}
.polF.bs .tg{background:#F5B731;color:#3A2418;animation:none}
@keyframes polNew{to{transform:translateX(-50%) scale(1.08)}}
#polSc .cn{display:flex;flex-direction:column;gap:4px;margin-bottom:12px;text-align:left}
#polSc .cn span{font-size:13px;color:#F4E9D2}
#polSc .bt,#polCx .bt{display:block;width:100%;height:48px;border-radius:14px;border:0;font:800 18px/1 KZBody,var(--kz-font,sans-serif);cursor:pointer;background:linear-gradient(#E0482F,#c23a24);color:#fff;box-shadow:0 4px 0 #7a2416}
#polCx{position:absolute;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;background:rgba(10,12,22,.62);animation:polFade .15s}
#polCx h3{margin:0 0 4px;font:800 22px/1.2 KZTitle,KZBody,var(--kz-font,sans-serif);color:#F5B731}
#polCx .ct{font-size:13px;color:#9AA3AD;margin-bottom:10px}
#polCx .cd{display:flex;flex-direction:column;overflow:hidden}
#polCx .gr{display:grid;grid-template-columns:repeat(4,1fr);gap:10px 4px;margin-bottom:12px;padding-top:6px;overflow:auto;min-height:0;flex:1}
#polCx .inf,#polCx .bt{flex:none}
#polCx .polF{width:auto;cursor:pointer}
#polCx .polF.un .fc{color:#9AA3AD;font:800 20px/1 KZBody,var(--kz-font,sans-serif)}
#polCx .polF.un .nm{color:#9AA3AD}
#polCx .polF.sel .fc{border-color:#F5B731}
#polCx .inf{min-height:40px;font-size:13px;line-height:1.4;background:#26304d;border-radius:10px;padding:7px 10px;margin-bottom:12px;text-align:left}
#polCx .inf b{color:#F5B731}
#polCx .inf i{font-style:normal;display:inline-block;font-size:11px;font-weight:700;color:#1B2238;background:#3FB89A;border-radius:8px;padding:2px 6px;margin:2px 4px 0 0}
`;
  const st6 = document.createElement('style'); st6.textContent = css6; (document.head || document.documentElement).appendChild(st6);
  let MANP = null; const man = () => MANP || (MANP = Promise.resolve(window.__kzManP || null).then(m => m || fetch('sprites/manifest.json').then(r => r.json())).catch(() => null));
  const imgC = {}; /* new Image() 는 그림 받기 줄(LD1-gate·LD2)에 걸려 늦게 오므로 fetch 로 바로 */
  const loadIm = s => imgC[s] || (imgC[s] = fetch(s).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => createImageBitmap(b)));
  /* 적 종류 → 그림 이름(같은 그림 변형은 하나로) */
  const sprK = k => { try { if (k === 'boarR') return 'zboar'; const D = SGD.EN[k]; return (D && D.spr) || k; } catch (e) { return k; } };
  /* 엔진과 같은 순서: SG.BOSSOF[ch] → JZD.CHAPTERS[ch-1].boss → mujang (판 중이면 G.bossKey) */
  const bossK = ch => { try { const G = window.SGB && SGB.G; if (G && G.ch === ch && G.bossKey) return G.bossKey; const C = (window.JZD && JZD.CHAPTERS && JZD.CHAPTERS[ch - 1]) || {}; return (SGD.BOSSOF && SGD.BOSSOF[ch]) || C.boss || 'mujang'; } catch (e) { return 'mujang'; } };
  function enNm(k, sk) { try { const D = SGD.EN[k]; if (D && D.n && window.SGT) return SGT(D.n); const B = SGD.BOSS && SGD.BOSS[sk]; if (B && B.n && window.SGT) return SGT(B.n); const J = window.JZD && JZD.EN && (JZD.EN[sk] || JZD.EN[k]); return (J && J.n) || sk; } catch (e) { return sk; } }
  /* 얼굴 그리기: 걸음 그림판 첫 칸(앞모습) 윗부분을 둥근 틀에 */
  function face(sk, px) {
    const c = document.createElement('canvas'), d = Math.round(px * Math.min(2, window.devicePixelRatio || 1)); c.width = c.height = d; { const g0 = c.getContext('2d'); g0.fillStyle = '#3a4466'; g0.beginPath(); g0.arc(d / 2, d * .4, d * .2, 0, 7); g0.fill(); g0.beginPath(); g0.ellipse(d / 2, d * .98, d * .34, d * .3, 0, 0, 7); g0.fill(); } /* CV3-h: 그림 받는 동안 실루엣(빈 원 대신) — 받으면 지우고 그림 */
    man().then(M => { const m = (M && M[sk]) || (window.MANIFEST && MANIFEST[sk]); if (!m) throw 0; const src = m.s || m.src; return loadIm('sprites/' + src).then(im => ({ im, m })); }).then(({ im, m }) => {
      const fr = m.frames || 1, cw = im.width / fr, k = cw / (m.cell || cw);
      const H = (m.ch || .8) * (m.cell || cw) * k, top = ((m.anchorY || .9) * (m.cell || cw)) * k - H, ax = (m.anchorX || .5) * cw, side = H * .72;
      const g = c.getContext('2d'); g.clearRect(0, 0, d, d); g.imageSmoothingQuality = 'high'; g.drawImage(im, ax - side / 2, Math.max(0, top - side * .06), side, side, 0, 0, d, d);
    }).catch(() => { const g = c.getContext('2d'); g.clearRect(0, 0, d, d); g.fillStyle = '#9AA3AD'; g.font = '800 ' + (d * .5) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', d / 2, d / 2); });
    return c;
  }
  POL.face = face;
  /* 장마다 나오는 적(그림 기준), 처음 나오는 장 */
  let FIRST = null;
  function chFoes(ch) { const L = []; try { (SGD.NIGHTS[ch] || []).forEach(n => (n || []).forEach(w => { const k = w && w[1]; if (!k || k === 'boss' || /^(house|beacon)$/.test(k)) return; const sk = sprK(k); if (!L.some(x => x.sk === sk)) L.push({ k, sk }); })); } catch (e) {} return L; }
  function first() { if (FIRST) return FIRST; FIRST = {}; for (let c = 1; c <= 30; c++) { chFoes(c).forEach(f => { if (!FIRST[f.sk]) FIRST[f.sk] = { ch: c, k: f.k }; }); const b = bossK(c); if (!FIRST[b]) FIRST[b] = { ch: c, k: 'boss', boss: 1 }; } return FIRST; }
  const seen = () => { try { return JSON.parse(localStorage.getItem('pol_seen') || '{}') || {}; } catch (e) { return {}; } };
  function markSeen(ch) { try { const s = seen(); chFoes(ch).forEach(f => s[f.sk] = 1); s[bossK(ch)] = 1; localStorage.setItem('pol_seen', JSON.stringify(s)); } catch (e) {} }
  POL.markSeen = markSeen;
  function fEl(sk, nm, cls, tag) { const w = document.createElement('div'); w.className = 'polF ' + (cls || ''); w.dataset.sk = sk; const fc = document.createElement('div'); fc.className = 'fc'; if (/\bun\b/.test(cls || '')) fc.textContent = '?'; else fc.appendChild(face(sk, 52)); /* 못 만난 적은 그림을 받지 않음(받기 줄임) */ w.appendChild(fc); const n = document.createElement('div'); n.className = 'nm'; n.textContent = nm; w.appendChild(n); if (tag) { const t = document.createElement('div'); t.className = 'tg'; t.textContent = tag; w.appendChild(t); } return w; }
  let scG = null, scLast = 0;
  function showStartCard(force) {
    const B = window.SGB, G = B && B.G; if (!G || !B.ui || !B.ui.root || (!force && (window.__sgBot || window.__QA48 || G.tut || G.over))) return; /* 자동 시험(run_all __QA48)은 판 위를 바로 누르므로 자동 카드 안 띄움(시험은 showStartCard(true)로 따로) */
    if ($('polSc')) $('polSc').remove();
    const ch = G.ch | 0, F = first(), foes = chFoes(ch), bk = bossK(ch);
    const ttl = window.SGT ? SGT('ttl_' + ch) : ''; const rule = window.SGT ? SGT('new_' + ch) : '';
    const sc = document.createElement('div'); sc.id = 'polSc';
    sc.innerHTML = '<div class="cd"><div class="ch"></div><h3></h3>' + (rule && rule !== 'new_' + ch ? '<div class="rule"></div>' : '') + '<div class="lb">' + tx('foes') + '</div><div class="fs"></div><div class="cnw"></div><button class="bt">' + tx('ok') + '</button></div>';
    sc.querySelector('.ch').textContent = tx('chN').replace('{n}', ch);
    if (ttl && ttl !== 'ttl_' + ch) sc.querySelector('h3').textContent = ttl; else { sc.querySelector('h3').textContent = tx('chN').replace('{n}', ch); sc.querySelector('.ch').remove(); }
    if (sc.querySelector('.rule')) sc.querySelector('.rule').textContent = rule.replace(/^[^:：]{1,14}[:：]\s*/, '');
    const fs = sc.querySelector('.fs'); let nNew = 0;
    foes.sort((a, b) => ((F[b.sk] && F[b.sk].ch === ch) - (F[a.sk] && F[a.sk].ch === ch)));
    foes.forEach(f => { const nw = F[f.sk] && F[f.sk].ch === ch && ch > 1; if (nw) nNew++; fs.appendChild(fEl(f.sk, enNm(f.k, f.sk), nw ? 'nw' : '', nw ? tx('newE') : '')); });
    fs.appendChild(fEl(bk, enNm('boss', bk), 'bs', tx('boss')));
    /* 11장~: 별 3개 조건 미리 */
    if (ch >= 11) { let c3 = ''; try { const q = SGD.CH3[ch]; if (q && window.SGT) c3 = SGT('c3_' + q[0], q[1]); } catch (e) {} const st = ['cWin', 'cShr'].map(tx).concat(c3 ? [c3] : []); const cn = sc.querySelector('.cnw'); cn.className = 'cn'; cn.innerHTML = '<div class="lb">' + tx('stars3') + '</div>' + st.map(s => '<span><svg viewBox="0 0 24 24" style="width:12px;height:12px;vertical-align:-1px;margin-right:4px"><path d="M12 1.8l3.1 6.6 7.2.8-5.4 5 1.5 7.1L12 17.7l-6.4 3.6 1.5-7.1-5.4-5 7.2-.8z" fill="none" stroke="#F5B731" stroke-width="2"/></svg>' + esc(s) + '</span>').join(''); }
    const close = () => { sc.remove(); snd('click'); POL.log.push(['scClose', ch]); };
    sc.querySelector('.bt').onclick = e => { e.stopPropagation(); close(); };
    ['pointerdown', 'touchstart', 'mousedown'].forEach(ev => sc.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
    B.ui.root.appendChild(sc); if (nNew) snd('drum'); POL.log.push(['sc', ch, foes.length, nNew]);
  }
  POL.showStartCard = showStartCard;
  /* 준비 창 안 적 줄 */
  function prepFoes(bx, ch) {
    const F = first(), bk = bossK(ch), foes = chFoes(ch).filter(f => f.sk !== bk); foes.sort((a, b) => ((F[b.sk] && F[b.sk].ch === ch) - (F[a.sk] && F[a.sk].ch === ch)));
    const w = document.createElement('div'); w.className = 'polPrep'; w.style.cssText = 'margin:6px 0 10px;padding:8px 6px;background:rgba(38,48,77,.6);border-radius:12px;font-family:KZBody,var(--kz-font,sans-serif)';
    w.innerHTML = '<div class="lb" style="font-size:12px;font-weight:700;color:#9AA3AD;margin-bottom:8px">' + tx('foes') + '</div><div class="fs" style="display:flex;flex-wrap:wrap;gap:10px 4px;justify-content:center"></div>';
    const fs = w.querySelector('.fs'); let nNew = 0;
    foes.forEach(f => { const nw = F[f.sk] && F[f.sk].ch === ch && ch > 1; if (nw) nNew++; fs.appendChild(fEl(f.sk, enNm(f.k, f.sk), nw ? 'nw' : '', nw ? tx('newE') : '')); });
    fs.appendChild(fEl(bk, enNm('boss', bk), 'bs', tx('boss')));
    
    /* 장 소개 글 바로 뒤(장수 칸 제목 앞) — 창을 열자마자 보이게 */
    const sl = bx.querySelector(':scope > .sgSlots'); let at = sl ? (sl.previousElementSibling || sl) : null;
    if (at && at.parentElement === bx) bx.insertBefore(w, at); else bx.appendChild(w);
    POL.log.push(['prep', ch, foes.length, nNew]);
  }
  POL.prepFoes = prepFoes;
  /* 판이 새로 시작될 때마다(같은 장 다시 하기는 2분 안이면 건너뜀). 봇·자동 시험이 켜지면 바로 닫음 */
  setInterval(() => { try {
    const B = window.SGB, G = B && B.G, on = B && B.ui && B.ui.root && B.ui.root.classList.contains('on');
    const sc = $('polSc'); if (sc && (window.__sgBot || !on || !G || G.over || (() => { try { return B.state().phase === 'night'; } catch (e) { return false; } })())) sc.remove();
    /* 로비 출전 준비 창(#sgOv.prep)이 떠 있으면 그 안에 '이번 장 적' 줄을 넣고 따로 카드는 안 띄움(창 하나로) */
    { const ov = $('sgOv'), bx = $('sgBox'); if (ov && bx && ov.classList.contains('on') && ov.classList.contains('prep')) { let pc = G ? G.ch | 0 : 0; if (!pc) { const m0 = /(\d{1,2})\s*(장|章)|(?:Ch(?:apter)?\.?|Chương|Chapitre|Capítulo|Bab|บทที่)\s*(\d{1,2})/i.exec(bx.textContent || ''); pc = m0 ? +(m0[1] || m0[3]) : (S().sel | 0); } if (pc > 0 && pc <= 30) { if (!bx.querySelector('.polPrep')) prepFoes(bx, pc); POL.prepAt = Date.now(); POL.prepCh = pc; } if (G) scG = G; return; } }
    if (!on || !G || G === scG) return; if (/[?&]nopol=1/.test(location.search)) return;
    if (POL.prepCh === G.ch && Date.now() - (POL.prepAt || 0) < 300000) { scG = G; return; }
    if (G.tut) return; /* 길잡이 판은 그대로 */
    scG = G; const now = Date.now(), same = POL.scCh === G.ch && now - scLast < 120000; scLast = now; POL.scCh = G.ch;
    if (!same) setTimeout(() => { if (window.SGB && SGB.G === G) showStartCard(); }, 350);
  } catch (e) {} }, 300);
  /* 판이 끝나면(이기든 지든) 그 장 적을 도감에 '만남'으로 */
  let seenRes = null; setInterval(() => { const R = window.SG_RESULT, el = $('s-result'); if (R && R !== seenRes && el && el.classList.contains('on')) { seenRes = R; if (R.ch) markSeen(R.ch | 0); } }, 600);
  /* 적 도감: 멈춤 창에서 열기 */
  function openCodex(host) {
    host = host || (window.SGB && SGB.ui && SGB.ui.root) || document.body; if ($('polCx')) $('polCx').remove();
    /* 이미 깬 장(1막 진행)의 적은 만난 것으로(도감 생기기 전부터 하던 사람) */ try { const pc = Math.min(31, S().chap | 0); for (let c = 1; c < pc; c++) markSeen(c); } catch (e) {}
    const F = first(), s = seen(), keys = Object.keys(F).sort((a, b) => F[a].ch - F[b].ch || (F[a].boss | 0) - (F[b].boss | 0)), nS = keys.filter(k => s[k]).length;
    const cx = document.createElement('div'); cx.id = 'polCx';
    cx.innerHTML = '<div class="cd"><h3>' + tx('codex') + '</h3><div class="ct">' + nS + ' / ' + keys.length + '</div><div class="gr"></div><div class="inf"></div><button class="bt">' + tx('close') + '</button></div>';
    const gr = cx.querySelector('.gr'), inf = cx.querySelector('.inf');
    const info = sk => { const f = F[sk]; if (!s[sk]) { inf.innerHTML = '<b>?</b> · ' + esc(tx('chN').replace('{n}', f.ch)) + ' · ' + tx('unk'); return; } let D = {}; try { D = f.boss ? Object.assign({}, (window.JZD && JZD.EN[sk]) || {}, SGD.BOSS[sk] || {}) : (SGD.EN[f.k] || {}); } catch (e) {} const tg = []; if (D.fly) tg.push(tx('fly')); if (D.ghost) tg.push(tx('ghost')); if (D.siege) tg.push(tx('siege')); if (f.boss) tg.push(tx('boss')); inf.innerHTML = '<b>' + esc(enNm(f.boss ? 'boss' : f.k, sk)) + '</b> · ' + esc(tx('chN').replace('{n}', f.ch)) + '<br>' + (D.hp ? tx('hp') + ' ' + D.hp + ' · ' : '') + (D.sp ? tx('sp') + ' ' + D.sp : '') + '<br>' + tg.map(t => '<i>' + esc(t) + '</i>').join(''); };
    keys.forEach(sk => { const f = F[sk], el = fEl(sk, s[sk] ? enNm(f.boss ? 'boss' : f.k, sk) : tx('chN').replace('{n}', f.ch), (s[sk] ? '' : 'un') + (f.boss ? ' bs' : '')); el.onclick = e => { e.stopPropagation(); gr.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); info(sk); snd('click'); }; gr.appendChild(el); });
    const fst = keys.find(k => s[k]) || keys[0]; if (fst) { info(fst); const e0 = gr.querySelector('[data-sk="' + fst + '"]'); if (e0) e0.classList.add('sel'); }
    cx.querySelector('.bt').onclick = e => { e.stopPropagation(); cx.remove(); snd('click'); };
    ['pointerdown', 'touchstart', 'mousedown'].forEach(ev => cx.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
    host.appendChild(cx); POL.log.push(['codex', nS]);
  }
  POL.openCodex = openCodex;


  /* ---------- 7) 물결 미리 부르기(④): 밤에 화면이 한가하고(살아 있는 적 4 이하) 다음 무리까지 3초 넘게 남으면, 오른쪽 위에 '앞당기기 +엽전' 단추.
     누르면 남은 무리 시간표를 통째로 앞당기고(우두머리 무리는 그대로) 아낀 시간만큼 엽전(초당 1.5, 최대 30). 봇·길잡이 판엔 안 뜸 ---------- */
  Object.assign(TX, {
    early: ['앞당기기', 'Call early', '提前召唤', '提前召喚', '早く呼ぶ', 'Gọi sớm', 'Appel anticipé', 'Llamar antes', 'Chamar cedo', 'Panggil awal', 'เรียกก่อน', 'استدعاء مبكر'],
    earlyT: ['다음 무리를 앞당겨 엽전 +{n}', 'Next group comes now: +{n} coins', '下一波提前：铜钱 +{n}', '下一波提前：銅錢 +{n}', '次の群れを前倒し：銭 +{n}', 'Gọi nhóm tiếp: +{n} xu', 'Groupe suivant maintenant : +{n} pièces', 'Siguiente grupo ya: +{n} monedas', 'Próximo grupo já: +{n} moedas', 'Kelompok berikut sekarang: +{n} koin', 'เรียกกลุ่มถัดไป: +{n} เหรียญ', 'المجموعة التالية الآن: +{n} عملة']
  });
  const css7 = `
#polTop .polRb.ec{width:auto;min-width:40px;height:40px;border-radius:20px;padding:0 10px 0 6px;gap:4px;background:#1B2238;border-color:#E0482F;font-size:13px;animation:polEc 1s ease-in-out infinite alternate}
#polTop .polRb.ec b{color:#F5B731;font-weight:800}
@keyframes polEc{to{box-shadow:0 3px 0 rgba(0,0,0,.35),0 0 0 4px rgba(224,72,47,.35)}}
`;
  const st7 = document.createElement('style'); st7.textContent = css7; (document.head || document.documentElement).appendChild(st7);
  const EC_SVG = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 5l8 7-8 7zM12 5l8 7-8 7z" fill="#E0482F" stroke="#3A2418" stroke-width="1.2" stroke-linejoin="round"/></svg>';
  function earlyInfo() {
    const B = window.SGB, G = B && B.G; if (!G || G.over || G.paused || G.tut || window.__sgBot || G.phase !== 'night' || !G.spawns) return null;
    const alive = (G.en || []).filter(e => !e.dead).length; if (alive > 4) return null;
    let nx = Infinity; for (const s of G.spawns) if (s.n > 0 && s.k !== 'boss') nx = Math.min(nx, s.t); if (!(nx > 3) || nx === Infinity) return null;
    return { nx, gold: Math.min(30, Math.round(nx * 1.5)) };
  }
  function callEarly() {
    const inf = earlyInfo(), G = window.SGB && SGB.G; if (!inf || !G) return false;
    for (const s of G.spawns) if (s.n > 0 && s.k !== 'boss') s.t = Math.max(0, s.t - inf.nx + .2);
    G.gold += inf.gold; snd('drum');
    try { if (window.SGF && SGF.toast) SGF.toast(tx('earlyT').replace('{n}', inf.gold)); } catch (e) {}
    POL.log.push(['early', Math.round(inf.nx * 10) / 10, inf.gold]); upEarly(); return true;
  }
  POL.callEarly = callEarly; POL.earlyInfo = earlyInfo;
  function upEarly() {
    const top = $('polTop'); if (!top) return; let b = $('polEc'); const inf = earlyInfo();
    if (!inf) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'polEc'; b.className = 'polRb ec'; b.onclick = e => { e.stopPropagation(); callEarly(); }; top.appendChild(b); }
    const h = EC_SVG + '<b>+' + inf.gold + '</b>'; if (b.__h !== h) { b.innerHTML = h; b.__h = h; b.setAttribute('aria-label', tx('early') + ' +' + inf.gold); }
  }
  setInterval(upEarly, 400);


  /* ---------- 8) 진행 길 지도(②): META 의 모험 지도(#s-map)는 그대로 두고 겉에만 — 지나온 길은 금빛 실선, 지금 장 옆에 처용 얼굴 표시(통통),
     새 장이 열린 뒤 처음 지도를 열면 처용이 앞 장에서 새 장으로 걸어가듯 옮겨 감 ---------- */
  const css8 = `
#s-map .polMk{position:absolute;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:#1B2238;border:3px solid #F5B731;box-shadow:0 4px 0 rgba(0,0,0,.4);overflow:hidden;z-index:3;pointer-events:none;transition:left .9s cubic-bezier(.4,0,.2,1),top .9s cubic-bezier(.4,0,.2,1)}
#s-map .polMk canvas{width:100%;height:100%;display:block}
#s-map .polMk.bob{animation:polMkB 1s ease-in-out infinite alternate}
@keyframes polMkB{to{transform:translateY(-6px)}}
#s-map .polMkT{position:absolute;z-index:3;pointer-events:none;width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-top:12px solid #F5B731;margin:0 0 0 -9px;transition:left .9s cubic-bezier(.4,0,.2,1),top .9s cubic-bezier(.4,0,.2,1)}
`;
  const st8 = document.createElement('style'); st8.textContent = css8; (document.head || document.documentElement).appendChild(st8);
  function decoMap() {
    const m = $('s-map'); if (!m) return; const body = m.querySelector('.mapbody'), svg = m.querySelector('svg.mpath'); if (!body || !svg || body.__pol) return; body.__pol = 1;
    const ns = [...body.querySelectorAll('.node')].map(e => ({ e, v: +e.dataset.v, x: parseFloat(e.style.left), y: parseFloat(e.style.top) })).filter(o => isFinite(o.x) && isFinite(o.y)).sort((a, b) => a.v - b.v);
    const ci = ns.findIndex(o => o.e.classList.contains('cur')); if (ci < 0) return;
    /* 지나온 길(1장 → 지금 장) 금빛 실선: META 와 같은 곡선 공식 */
    if (ci > 0) { let d = 'M' + ns[0].x + ' ' + (ns[0].y + 60); for (let i = 1; i <= ci; i++) { const a = ns[i - 1], b = ns[i]; d += ' C' + a.x + ' ' + (a.y - 90) + ' ' + b.x + ' ' + (b.y + 150) + ' ' + b.x + ' ' + (b.y + 60); }
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#F5B731'); p.setAttribute('stroke-width', '12'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('opacity', '.85'); p.classList.add('polDone');
      const ps = svg.querySelectorAll('path'); if (ps[1]) svg.insertBefore(p, ps[1]); else svg.appendChild(p); }
    /* 처용 표시: 공(118px) 왼쪽 */
    const at = o => ({ x: o.x - 84, y: o.y + 70 });
    const mk = document.createElement('div'); mk.className = 'polMk'; mk.appendChild(face('player', 58));
    const cur = ns[ci], key = 'pol_map_' + ((m.querySelector('.mapbar .t') || {}).textContent || '').trim().slice(0, 12);
    let last = 0; try { last = +localStorage.getItem(key) || 0; } catch (e) {}
    const from = last && last < cur.v ? ns.find(o => o.v === last) : null, p0 = at(from || cur), p1 = at(cur);
    mk.style.left = p0.x + 'px'; mk.style.top = p0.y + 'px'; body.appendChild(mk);
    try { localStorage.setItem(key, String(cur.v)); } catch (e) {}
    if (from) { mk.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { mk.style.transition = ''; setTimeout(() => { mk.style.left = p1.x + 'px'; mk.style.top = p1.y + 'px'; }, 450); setTimeout(() => { mk.classList.add('bob'); snd('star'); }, 1400); })); POL.log.push(['mapWalk', from.v, cur.v]); }
    else mk.classList.add('bob');
    POL.log.push(['map', cur.v]);
  }
  POL.decoMap = decoMap;
  setInterval(() => { const m = $('s-map'); if (m && m.classList.contains('on')) decoMap(); }, 300);


  /* ---------- 9) 도감 하나로(부모 결정): 로비 META '도감' 창 칸 줄(.xtabs)에 '적' 칸을 겉에서 붙임(meta.js 안 고침) → 누르면 이 적 도감을 화면 위에 띄움.
     META 칸 단추와 같은 모양(.btn b), data-act 없음(META 클릭 처리와 안 겹침) ---------- */
  Object.assign(TX, {
    dex: ['도감', 'Collection', '图鉴', '圖鑑', '図鑑', 'Bộ sưu tập', 'Collection', 'Colección', 'Coleção', 'Koleksi', 'สมุดภาพ', 'المجموعة'],
    foe: ['적', 'Enemies', '敌人', '敵人', '敵', 'Kẻ địch', 'Ennemis', 'Enemigos', 'Inimigos', 'Musuh', 'ศัตรู', 'الأعداء']
  });
  const css9 = `body>#polCx{position:fixed;z-index:9500}`;
  const st9 = document.createElement('style'); st9.textContent = css9; (document.head || document.documentElement).appendChild(st9);
  function dexTab() {
    const tabs = [...document.querySelectorAll('.xtabs')].find(x => x.querySelector('[data-act="cdTab"]')); if (!tabs || tabs.querySelector('[data-pol="foe"]')) return;
    const b = document.createElement('div'); b.className = 'btn b'; b.dataset.pol = 'foe'; b.textContent = tx('foe');
    b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); snd('click'); openCodex(document.body); POL.log.push(['dexTab']); });
    const sb = tabs.querySelector('[data-act="storyBook"]'); tabs.insertBefore(b, sb || null);
  }
  setInterval(dexTab, 400);


  /* ---------- 10) UI 소리 세트(⑨): 녹음 파일 없이 코드로 만든 짧은 소리 — 딸깍(누름)·열림(창 뜸)·닫힘·짤랑(보상). 효과음 끔(설정 sfx)이면 조용.
     로비(META 단추·창)와 POL 창에 씀. 전투 단추 딸깍은 그대로 SGF ---------- */
  let AC = null;
  const sfxOn = () => { try { const s = S(); return !(s.sfx === 0 || s.sfx === false); } catch (e) { return true; } };
  function tone(seq, vol) {
    if (!sfxOn() || window.__QA48) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
    POL.sndN = (POL.sndN || 0) + 1;
    const t0 = AC.currentTime + .005, g0 = AC.createGain(); g0.gain.value = vol || .12; g0.connect(AC.destination);
    seq.forEach(([f, at, d, type, f2]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t0 + at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + at + d); g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(1, t0 + at + .006); g.gain.exponentialRampToValueAtTime(.001, t0 + at + d); o.connect(g); g.connect(g0); o.start(t0 + at); o.stop(t0 + at + d + .02); });
  }
  const UIS = {
    tap: () => tone([[1400, 0, .045, 'square', 900]], .05),
    open: () => tone([[520, 0, .09, 'triangle', 700], [780, .06, .12, 'triangle', 1040]], .09),
    close: () => tone([[700, 0, .08, 'triangle', 520], [460, .05, .1, 'triangle', 360]], .07),
    coin: () => tone([[1900, 0, .07, 'sine'], [2530, .05, .16, 'sine']], .08)
  };
  POL.ui = UIS;
  let lastTap = 0;
  document.addEventListener('pointerdown', e => { try { const m = document.getElementById('mroot'); if (!m || !e.target || !e.target.closest) return; const el = e.target.closest('.btn,.sb,.tab,.mini,.arrowbtn,.rpill,.xcell,.gd-btn,.xs-b,.md-go,.patrol,.prof,[data-act]'); if (!el || !m.contains(el)) return; const t = performance.now(); if (t - lastTap < 60) return; lastTap = t; UIS.tap(); } catch (x) {} }, true);
  /* META 창(#mdl) 생김/없어짐 */
  let mdlOn = false; setInterval(() => { const on = !!document.getElementById('mdl'); if (on !== mdlOn) { mdlOn = on; (on ? UIS.open : UIS.close)(); } }, 120);
  /* POL 창 */
  let polOn = ''; setInterval(() => { const k = ['polPz', 'polSc', 'polCx'].map(i => { const e = document.getElementById(i); return e && (i !== 'polPz' || e.classList.contains('on')) ? 1 : 0; }).join(''); if (k !== polOn) { const opened = (k.match(/1/g) || []).length > (polOn.match(/1/g) || []).length; if (polOn) (opened ? UIS.open : UIS.close)(); polOn = k; } }, 120);


  /* ---------- 11) 결과 보상 쏟아짐: 보상 칸(#rewl .rw)이 한꺼번에 튀던 것을 하나씩(0.12초 간격) + 숫자 0→값 올라감 + 칸마다 짤랑·반짝.
     META 결과 구조·단추·2배 받기는 그대로(숫자 글자만 잠깐 바꿨다 원래 글자로 되돌림, 창이 다시 그려지면 손대지 않음) ---------- */
  const css11 = `
#s-result #rewl .rw.polRw{animation-delay:var(--pd,0s)}
#s-result #rewl .rw.polRw::after{content:'';position:absolute;inset:-6px;border-radius:22px;pointer-events:none;opacity:0;background:radial-gradient(circle,rgba(245,183,49,.55),rgba(245,183,49,0) 65%);animation:polRwS .5s ease-out var(--pd,0s) both}
@keyframes polRwS{0%{opacity:0;transform:scale(.6)}40%{opacity:1}100%{opacity:0;transform:scale(1.35)}}
`;
  const st11 = document.createElement('style'); st11.textContent = css11; (document.head || document.documentElement).appendChild(st11);
  function rewSpill() {
    const el = $('s-result'); if (!el || !el.classList.contains('on')) return; const L = el.querySelector('#rewl'); if (!L || L.__pol) return; L.__pol = 1;
    const ws = [...L.querySelectorAll(':scope > .rw')]; if (!ws.length) return; const reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    ws.forEach((w, i) => {
      const d = (window.SGF && !SGF.off ? 1.7 : .25) + i * .15; /* FEEL2 '승리!' 큰 글자(1.5초)가 덮는 동안 말고 그 뒤에 */ w.classList.add('polRw'); w.style.setProperty('--pd', d + 's');
      setTimeout(() => { if (w.isConnected) UIS.coin(); }, d * 1000 + 60);
      const b = w.querySelector('b'); if (!b || reduce || window.__QA48) return; const txt = b.textContent, m = /^(\D*)([\d,]+)(\D*)$/.exec(txt.trim()); if (!m) return;
      const v = +m[2].replace(/,/g, ''); if (!(v > 0) || v > 1e9) return; const tk = {}; b.__polT = tk; const T0 = performance.now() + d * 1000, D = 550;
      const step = () => { if (!b.isConnected || b.__polT !== tk) return; const p = Math.max(0, Math.min(1, (performance.now() - T0) / D)); if (p >= 1) { b.textContent = txt; return; } const c = Math.round(v * (1 - Math.pow(1 - p, 3))); b.textContent = m[1] + (m[2].indexOf(',') >= 0 ? c.toLocaleString('en-US') : c) + m[3]; requestAnimationFrame(step); };
      b.textContent = m[1] + '0' + m[3]; requestAnimationFrame(step);
    });
    POL.log.push(['rew', ws.length]);
  }
  POL.rewSpill = rewSpill;
  setInterval(rewSpill, 200);


  /* ---------- 12) 로비 첫 화면 정리(겉에만): '모험 시작' 숨쉬는 빛(눈이 먼저 가게), 처용 말풍선은 5초 뒤 스르르 사라짐(얼굴 덜 가림) ---------- */
  const css12 = `
#s-lobby .startbtn{animation:polGo 1.6s ease-in-out infinite}
#s-lobby .startbtn:active{animation:none}
@keyframes polGo{0%,100%{filter:brightness(1);box-shadow:0 0 0 0 rgba(245,183,49,0)}50%{filter:brightness(1.08);box-shadow:0 0 0 10px rgba(245,183,49,.28)}}
#s-lobby .polBub{animation:bob 3s infinite,polBubO .6s ease-in 5s forwards!important}
@keyframes polBubO{to{opacity:0;visibility:hidden}}
@media (prefers-reduced-motion:reduce){#s-lobby .startbtn{animation:none}}
`;
  const st12 = document.createElement('style'); st12.textContent = css12; (document.head || document.documentElement).appendChild(st12);
  setInterval(() => { const L = $('s-lobby'); if (!L || !L.classList.contains('on')) return; const hs = L.querySelector('.herostage'); if (!hs) return; [...hs.children].forEach(e => { if (!e.classList.contains('polBub') && e.style && /pointer-events:\s*none/.test(e.getAttribute('style') || '') && /border-radius/.test(e.getAttribute('style') || '') && e.textContent.trim().length > 4) e.classList.add('polBub'); }); }, 500);

  /* ---------- 13) 화면 덜어내기(FUN8): 준비 창은 적 얼굴 줄+장수 칸+출전만(나머지 '자세히' 접기) · 낮 위 안내 한 줄 · 전투 중 별 조건은 작은 별 3개 · 추천 원은 첫 판만 ---------- */
  TX.more = ['자세히', 'More', '详细', '詳細', '詳しく', 'Chi tiết', 'Détails', 'Detalles', 'Detalhes', 'Detail', 'รายละเอียด', 'التفاصيل'];
  TX.less = ['접기', 'Less', '收起', '收起', '閉じる', 'Thu gọn', 'Moins', 'Menos', 'Menos', 'Tutup', 'ย่อ', 'إخفاء'];
  const css13 = `
#sgBox:not(.polOpen) .polHid{display:none!important}
#sgBox .polMore{display:block;margin:4px auto 8px;padding:4px 14px;border:0;background:none;color:#9AA3AD;font:700 12px/1.4 KZBody,var(--kz-font,sans-serif);cursor:pointer}
#sgBox .polPrep.one{padding:2px 6px!important}
#sgBox .polPrep.one .fs{flex-wrap:nowrap!important;justify-content:flex-start!important;overflow-x:auto;scrollbar-width:none;padding:14px 2px 4px;gap:2px!important}
#sgBox .polPrep.one .fs::-webkit-scrollbar{display:none}
#sgBox .polPrep.one .polF{flex:0 0 auto;width:46px}
#sgBox .polPrep.one .polF .fc,#sgBox .polPrep.one .polF .fc canvas{width:40px;height:40px}
#sgBox .polPrep.one .polF .nm{display:none}
#sgBox .polPrep.one .polF.nw,#sgBox .polPrep.one .polF.bs{width:66px}
#sgBox .polPrep.one .polF .tg{font-size:10px;padding:2px 4px}
#sgBox .polPrep.one .lb{display:none}
#sgHint.polH1{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px!important;font-size:14px!important;line-height:1.5!important;padding-top:4px!important;padding-bottom:4px!important;pointer-events:auto;cursor:pointer}
#sgfChal.polHid{display:none!important}
#polSt3{position:absolute;z-index:4;font:800 15px/1 KZBody,var(--kz-font,sans-serif);color:#9AA3AD;letter-spacing:2px;padding:4px 6px;border-radius:10px;background:rgba(14,17,22,.45);cursor:pointer;pointer-events:auto}
#polSt3 b{color:#F5B731;font-weight:800}
#sgHint.polNx{display:none!important}
#polTip{position:absolute;z-index:6;left:50%;transform:translateX(-50%);max-width:240px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:800 14px/1.5 KZBody,var(--kz-font,sans-serif);color:#FFE3D6;background:rgba(120,24,14,.88);border:2px solid #E0482F;border-radius:12px;padding:3px 12px;pointer-events:none;display:none}
#polTip.on{display:block;animation:polTipIn .25s ease-out}
@keyframes polTipIn{from{opacity:0;transform:translate(-50%,-6px)}to{opacity:1;transform:translate(-50%,0)}}
#polPz .stc{margin:6px 0 10px;text-align:left;display:inline-block}
#polPz .stc p{margin:3px 0;font:700 14px/1.4 KZBody,var(--kz-font,sans-serif);color:#9AA3AD}
#polPz .stc p b{display:inline-block;width:18px;color:#9AA3AD;font-weight:400}
#polPz .stc p.ok b{color:#F5B731;font-weight:800}
#polPz .stc p.ok{color:#7CFF9A}
`;
  const st13 = document.createElement('style'); st13.textContent = css13; (document.head || document.documentElement).appendChild(st13);
  let chalT = 0, tipT = 0;
  function trim13() {
    /* 준비 창 */
    const ov = $('sgOv'), bx = $('sgBox');
    if (ov && bx && ov.classList.contains('on') && ov.classList.contains('prep') && bx.querySelector('.polPrep')) {
      const kids = [...bx.children], sl = bx.querySelector(':scope > .sgSlots'), go = kids[kids.length - 1], pp = bx.querySelector('.polPrep');
      pp.classList.add('one'); if (!pp.dataset.ord) { pp.dataset.ord = 1; const fs = pp.querySelector('.fs'), bs = fs && fs.querySelector('.polF.bs'); if (bs) { const nws = fs.querySelectorAll('.polF.nw'); const after = nws.length ? nws[nws.length - 1] : null; if (after) after.after(bs); else fs.prepend(bs); } }
      pp.querySelectorAll('.polF').forEach(f => { if (!f.classList.contains('nw') && !f.classList.contains('bs')) f.classList.add('polHid'); });
      const keep = new Set([bx.querySelector(':scope > h2'), pp, sl, sl && sl.previousElementSibling, go]);
      kids.forEach(e => { if (!keep.has(e) && !e.classList.contains('polMore')) e.classList.add('polHid'); });
      let mb = bx.querySelector(':scope > .polMore');
      if (!mb && sl) { mb = document.createElement('button'); mb.className = 'polMore'; mb.onclick = ev => { ev.stopPropagation(); bx.classList.toggle('polOpen'); mb.textContent = bx.classList.contains('polOpen') ? tx('less') + ' ▴' : tx('more') + ' ▾'; }; sl.after(mb); }
      if (mb) mb.textContent = bx.classList.contains('polOpen') ? tx('less') + ' ▴' : tx('more') + ' ▾';
    } else if (bx && !(ov && ov.classList.contains('prep'))) { bx.classList.remove('polOpen'); }
    const G = window.SGB && SGB.G, inB = !!(G && !G.over && $('sgRoot') && $('sgRoot').classList.contains('on'));
    /* 낮 위 안내: 한 줄(눌러서 펼침), 길잡이 판은 그대로 */
    const h = $('sgHint'); if (h) { const tut = !G || G.tut || (G.planTut | 0) > 0 || (G.ch <= 1 && G.firstCh) || /^\s*[①-⑨]/.test(h.textContent || ''); if (!tut && !h.dataset.polX) h.classList.add('polH1'); else h.classList.remove('polH1'); if (!h.dataset.polB) { h.dataset.polB = 1; h.addEventListener('click', () => { h.dataset.polX = 1; h.classList.remove('polH1'); setTimeout(() => { delete h.dataset.polX; }, 4000); }); } }
    if (h) { let nx = ''; try { nx = window.SGT ? SGT('nextN') : ''; } catch (e) {} h.classList.toggle('polNx', !!(inB && ((nx && (h.textContent || '').indexOf(nx + ' —') >= 0) || Date.now() < tipT))); }
    if (G && inB && G.bigT && G.bigT.s && !window.__QA48 && !G.firstCh) { let rt = ''; try { rt = SGT('h_ropeTip'); } catch (e) {} if (rt && G.bigT.s === rt) G.bigT = null; }
    if (G && inB && G.bigT && G.bigT.s && !window.__QA48) { let tp = $('polTip'); if (!tp) { tp = document.createElement('div'); tp.id = 'polTip'; $('sgRoot').appendChild(tp); } const hr = h && h.getBoundingClientRect(), rr = $('sgRoot').getBoundingClientRect(); tp.style.top = Math.max(30, Math.round((hr && hr.top > 0 ? hr.top : 36) - rr.top)) + 'px'; tp.textContent = G.bigT.s; tp.classList.remove('on'); void tp.offsetWidth; tp.classList.add('on'); tipT = Date.now() + Math.max(1500, (G.bigT.t || 2) * 1000 + 600); POL.log.push(['tip', String(G.bigT.s).slice(0, 30)]); G.bigT = null; }
    { const tp = $('polTip'); if (tp && (Date.now() > tipT || !inB)) tp.classList.remove('on'); }
    /* 별 조건: 전투 중엔 작은 별 3개(누르면 멈춤 창에서 자세히) */
    const ch = $('sgfChal'); let s3 = $('polSt3');
    if (ch && inB) {
      const ps = [...ch.querySelectorAll('p')]; if (ps.length) {
        if (!s3) { s3 = document.createElement('div'); s3.id = 'polSt3'; s3.onclick = ev => { ev.stopPropagation(); try { openPause(); } catch (e) {} }; ch.parentElement.appendChild(s3); }
        const html = ps.map(p => /^\s*★/.test(p.textContent) ? '<b>★</b>' : '☆').join('');
        if (s3.innerHTML !== html) s3.innerHTML = html;
        s3.style.top = ch.style.top || '60px'; s3.style.left = '6px'; s3.style.display = '';
        ch.classList.add('polHid');
      }
    } else if (s3) s3.style.display = 'none';
    /* 추천 원(영웅 자리·금줄 자리): 처음 본 한 판에서만 */
    if (G && inB && G.phase === 'day' && !window.__QA48) {
      const id = String(G.startT | 0), seen = k => { try { if ((S().plays | 0) > 3) return true; const v = localStorage.getItem(k); if (!v) { localStorage.setItem(k, id); return false; } return v !== id; } catch (e) { return false; } };
      if (G.rec && G.rec.some(x => x != null) && seen('pol_recSeen')) G.rec = null;
      const rk = G.night + ':' + (G.ropes || []).length + ':' + Object.keys(G.sk || {}).length, dayId = id + '/' + G.night;
      if (G.ropeSug && String(G.ropeSug.k || '').split(':')[0] === String(G.night) && POL.rsD !== dayId) { POL.rsD = dayId; POL.rsL = (G.ropeSug.L || []).slice(); if (!G.firstCh) POL.rsL = []; /* 그 장 첫 도전에서만 */ }
      if (POL.rsD === dayId && G.ropeSug) { const tw = G.tw || {}, L = POL.rsL.filter(([i, j]) => !tw[i] && !tw[j]); if (G.ropeSug.k !== rk || G.ropeSug.L.length !== L.length) G.ropeSug = { k: rk, L }; }
    }
  }
  setInterval(() => { try { trim13(); } catch (e) { POL.log.push(['trim13', String(e).slice(0, 80)]); } }, 250);
  POL.trim13 = trim13;

  /* ---------- 15) 결과 창 실수 누름 막기(FUN8b): 결과 화면이 '보인 뒤' 1.2초 동안 모든 단추 잠금(승리 연출 덮개 sgfGuard 가 있으면 사라진 뒤부터 1.2초), 창 뜨기 전에 눌린 손은 무시, 풀릴 때 단추가 살짝 커짐 ---------- */
  const css15 = `
#s-result.polRL .rbtns .btn,#s-result.polRL .rx2w .btn,#s-result.polRL [data-act]{pointer-events:none!important}
#s-result.polRL .rbtns .btn,#s-result.polRL .rx2w .btn{opacity:.45;filter:grayscale(.7)}
#s-result .polPop{animation:polPop .38s cubic-bezier(.2,1.5,.4,1)}
@keyframes polPop{0%{transform:scale(1)}55%{transform:scale(1.08)}100%{transform:scale(1)}}
`;
  const st15 = document.createElement('style'); st15.textContent = css15; (document.head || document.documentElement).appendChild(st15);
  let rsOn = false, rsUnlock = 0, rsDown = 0;
  const inRes = e => { const r = $('s-result'); return !!(r && e && e.target && r.contains(e.target)); };
  const resVis = () => { const r = $('s-result'); if (!r || !r.classList.contains('on')) return false; const B = window.SGB, G = B && B.G, sr = $('sgRoot'); if (sr && sr.classList.contains('on') && G && !G.over) return false; return true; };
  const lock15 = () => { const r = $('s-result'); if (resVis() && !rsOn) { rsOn = true; rsUnlock = Date.now() + 1200; r.classList.add('polRL'); POL.log.push(['rsLock']); } };
  const eat15 = e => { if (!inRes(e)) return; lock15(); const now = Date.now(); if (e.type === 'pointerdown' || e.type === 'touchstart' || e.type === 'mousedown') rsDown = now;
    if (now < rsUnlock || (e.type !== 'pointerdown' && e.type !== 'touchstart' && e.type !== 'mousedown' && rsDown && rsDown < rsUnlock)) { e.stopImmediatePropagation(); e.stopPropagation(); if (e.cancelable) e.preventDefault(); POL.log.push(['rsEat', e.type, rsUnlock - now]); } };
  for (const k of ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'mousedown', 'mouseup']) document.addEventListener(k, eat15, { capture: true, passive: false });
  { const r0 = $('s-result'); if (r0 && window.MutationObserver) new MutationObserver(lock15).observe(r0, { attributes: true, attributeFilter: ['class'] }); }
  setInterval(() => { const r = $('s-result'); const on = resVis();
    if (on && !rsOn) lock15();
    if (!on && rsOn) { rsOn = false; rsUnlock = 0; if (r) r.classList.remove('polRL'); }
    if (on) { const g = $('sgfGuard'); if (g && getComputedStyle(g).opacity !== '0') rsUnlock = Math.max(rsUnlock, Date.now() + 1200);
      if (r.classList.contains('polRL') && Date.now() >= rsUnlock) { r.classList.remove('polRL'); r.querySelectorAll('.rbtns .btn,.rx2w .btn').forEach(b => { b.classList.remove('polPop'); void b.offsetWidth; b.classList.add('polPop'); }); POL.log.push(['rsOpen']); } } }, 50);
  POL.rsState = () => ({ on: rsOn, left: Math.max(0, rsUnlock - Date.now()) });
  const iv = setInterval(() => { if (hookCtx()) clearInterval(iv); }, 400);
  /* 화면 크기가 바뀌면 다시 배치 */
  addEventListener('resize', () => { const c = $('sgCtx'); if (c && ringOn) { c.__polDone = null; c.classList.remove('polRing'); [...c.querySelectorAll('.polRim')].forEach(e => e.remove()); [...c.children].forEach(k => { if (k.dataset.t != null) k.textContent = k.dataset.t; k.className = k.className.replace(/\bpol\w+/g, '').trim(); }); onCtx(c); } });
})();













































