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
    pz.innerHTML = '<div class="pb"><h3>' + tx('pause') + '</h3><div class="sub">' + esc(sub) + '</div><button class="bt p" id="polRes">' + tx('resume') + '</button><div class="tg">' + tgl('music', s.music !== false) + tgl('sfx', !(s.sfx === 0 || s.sfx === false)) + tgl('vib', vib) + '</div>' + (B.quit ? '<button class="bt s" id="polQuit">' + tx('quit') + '</button>' : '') + '</div>';
    pz.classList.add('on');
    $('polRes').onclick = closePause;
    pz.querySelectorAll('.tg div').forEach(d => d.onclick = () => { const k = d.dataset.k, s2 = S(); if (k === 'music') { s2.music = s2.music === false; try { if (s2.music) { if (B.ui.music && musKey) { const m = musKey; B.ui.music(''); B.ui.music(m); } } else if (B.ui.music) { const m = musKey; B.ui.music(''); musKey = m; } } catch (e) {} } else if (k === 'sfx') { s2.sfx = (s2.sfx === 0 || s2.sfx === false) ? true : false; } else if (k === 'vib') { try { const off = localStorage.getItem('kz_vib') === '0'; localStorage.setItem('kz_vib', off ? '1' : '0'); } catch (e) {} } snd('click'); openPause(); });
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
  const iv = setInterval(() => { if (hookCtx()) clearInterval(iv); }, 400);
  /* 화면 크기가 바뀌면 다시 배치 */
  addEventListener('resize', () => { const c = $('sgCtx'); if (c && ringOn) { c.__polDone = null; c.classList.remove('polRing'); [...c.querySelectorAll('.polRim')].forEach(e => e.remove()); [...c.children].forEach(k => { if (k.dataset.t != null) k.textContent = k.dataset.t; k.className = k.className.replace(/\bpol\w+/g, '').trim(); }); onCtx(c); } });
})();

















