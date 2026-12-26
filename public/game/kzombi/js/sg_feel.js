/* FEEL2 sg_feel.js — 새 전투(?sg=1) 연출·보상·리듬. 규칙은 바꾸지 않음(보기·소리만).
   - sg_battle.js 의 SGB.on(사건) 훅을 쓰고, 훅에 없는 것(처용무·다시 쌓기·큰 물결·금줄 긋기)은 SGB.G 상태를 읽음.
   - 끄기: ?nofeel=1 (?nofeel=0 다시 켬, 기기에 기억)
   - 지킬 것: 머리 위 아이콘·화면 가운데 긴 띠 없음, 느린 화면 1초 1번 이하, 흔들림·진동은 설정 따름, 모의 판(봇 noMeta)에는 아무것도 안 함. */
(function () {
  'use strict';
  if (window.SGF) return;
  try { if (/[?&]nofeel=1/.test(location.search)) localStorage.setItem('sg_nofeel', '1'); else if (/[?&]nofeel=0/.test(location.search)) localStorage.removeItem('sg_nofeel'); } catch (e) {}
  try { if (localStorage.getItem('sg_nofeel') === '1') { window.SGF = { off: 1 }; return; } } catch (e) {}

  const S = () => (window.JZMeta && JZMeta.S) || {};
  const SIM = () => !!(window.__sgBot && window.__sgBot.noMeta);
  const sfxOn = () => { const s = S(); return !(s.sfx === 0 || s.sfx === false || s.mute); };
  const shakeOn = () => { const s = S(); return !(s.shake === 0 || s.shake === false); };
  const vibOn = () => { const s = S(); return !(s.vib === 0 || s.vib === false || s.vibe === 0 || s.haptic === 0); };
  const vib = ms => { try { const ua = navigator.userActivation; if (vibOn() && navigator.vibrate && !window.__sgBot && (!ua || ua.hasBeenActive)) navigator.vibrate(ms); } catch (e) {} };   /* 손대기 전·봇 판에는 안 떪(브라우저 경고 막기) */
  const now = () => performance.now();
  const SG = () => window.SGB;
  const GG = () => { const s = SG(); return s && s.G; };

  /* ---------- 소리: 하나의 AudioContext, 짧은 합성음(파일 0, 기존 snd 와 같은 방식) ---------- */
  let AC = null, MG = null; const lastS = {};
  function ac() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended' && !(window.OfflineAudioContext && AC instanceof OfflineAudioContext)) AC.resume(); if (!MG) { MG = AC.createGain(); MG.gain.value = .5; MG.connect(AC.destination); } return AC; } catch (e) { return null; } }
  let tone = function (f0, f1, dur, type, vol, delay) { const a = ac(); if (!a) return; const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(MG); o.start(t); o.stop(t + dur + .02); };
  let NB = null; let noise = function (dur, vol, hp, delay) { const a = ac(); if (!a) return; if (!NB) { const n = a.sampleRate | 0; NB = a.createBuffer(1, n, a.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    const t = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = hp ? 'highpass' : 'lowpass'; f.frequency.value = hp || 600; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.buffer = NB; s.connect(f); f.connect(g); g.connect(MG); s.start(t); s.stop(t + dur + .02); };
  const SND = {
    jing: () => { tone(196, 190, 1.4, 'sine', .26); tone(392, 384, 1.1, 'sine', .1); tone(588, 580, .8, 'triangle', .04); noise(.05, .08, 1500); },   /* 징 */
    pop: n => { const f = 260 * Math.pow(1.0595, Math.min(n || 1, 16)); tone(f, f * .6, .07, 'triangle', .045); noise(.03, .05, 2400); },   /* FEEL3 처치음: 몰아칠수록 높아짐 */
    chain: n => { const f = 440 * Math.pow(1.0595, Math.min(n, 18)); tone(f, f * 1.02, .1, 'triangle', .08); },                                     /* 높아지는 처치음(반음씩) */
    drum: v => { tone(120, 48, .3, 'sine', v || .34); noise(.07, .14, 0); },                                                                       /* 북 */
    dawn: () => { tone(523, 523, 1, 'sine', .07); tone(659, 659, 1, 'sine', .06, .12); tone(784, 784, 1.2, 'sine', .06, .24); },
    boss: () => { tone(70, 35, 1.0, 'sawtooth', .14); tone(104, 52, .9, 'sawtooth', .08); noise(.5, .14, 0); },
    hammer: () => { for (const d of [0, .13]) { tone(1100, 800, .05, 'square', .07, d); noise(.06, .12, 2500, d); } tone(1568, 1568, .35, 'sine', .05, .26); },
    thud: () => { tone(150, 55, .18, 'sine', .34); noise(.14, .2, 0); noise(.25, .05, 3000, .04); },                                              /* 돌 '턱' + 먼지 */
    twang: () => { tone(294, 290, .45, 'triangle', .12); tone(588, 560, .3, 'sine', .05); tone(1175, 1175, .15, 'sine', .03, .02); },              /* 줄 튕김 */
    click: () => { tone(2200, 1400, .025, 'square', .05); tone(500, 300, .05, 'sine', .08); },                                                     /* 딸깍 */
    heart: () => { tone(82, 52, .13, 'sine', .3); tone(82, 52, .11, 'sine', .22, .19); },   /* 역신 곡 큰북(40~60Hz)과 안 겹치게 조금 높게(MUS1) */
    snare: v => { noise(.07, (v || .3) * .7, 1800); tone(380, 240, .05, 'triangle', (v || .3) * .35); },   /* 큰 물결 전 작은북(배경 큰북과 구분) */
    bird: () => { const f = 2600 + Math.random() * 900; tone(f, f * 1.35, .07, 'sine', .022); tone(f * 1.1, f * .85, .06, 'sine', .018, .1); if (Math.random() < .5) tone(f * 1.2, f * 1.5, .05, 'sine', .015, .2); },
    star: () => { tone(1046, 1568, .16, 'triangle', .07); tone(2093, 2093, .25, 'sine', .03, .1); },
    rec: () => { tone(659, 659, .1, 'triangle', .07); tone(880, 880, .16, 'triangle', .07, .1); tone(1175, 1175, .22, 'triangle', .06, .2); },
    near: () => { tone(1700, 1700, .03, 'sine', .04); }
  };
  function play(k, a) { if (!sfxOn()) return; const t = now(); if (k !== 'chain' && t - (lastS[k] || 0) < 90) return; lastS[k] = t; if (window.__sgfLog && __sgfLog.length < 4000) __sgfLog.push([k, a, t]); try { SND[k](a); } catch (e) {} }
  /* 시험 영상용: 소리 기록을 그대로 다시 합성해 WAV(base64)로(실제 판에는 안 쓰임) */
  async function renderLog(log, t0, dur) { const sr = 44100, O = new OfflineAudioContext(1, Math.ceil(sr * dur), sr), keep = [AC, MG, NB]; AC = O; MG = O.createGain(); MG.gain.value = .5; MG.connect(O.destination); NB = null;
    let off = 0;
    try { for (const [k, a, t] of log) { off = (t - t0) / 1000; if (off < 0 || off > dur) continue; const tn = tone, nz = noise; tone = (f0, f1, d, ty, v, dl) => tn.call(null, f0, f1, d, ty, v, (dl || 0) + off); noise = (d, v, hp, dl) => nz.call(null, d, v, hp, (dl || 0) + off); try { SND[k](a); } catch (e) {} tone = tn; noise = nz; } } finally { }
    const buf = await O.startRendering(); [AC, MG, NB] = keep; const d = buf.getChannelData(0), n = d.length, ab = new ArrayBuffer(44 + n * 2), v = new DataView(ab), w = (o, s2) => { for (let i = 0; i < s2.length; i++) v.setUint8(o + i, s2.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true); let bin = ''; const u = new Uint8Array(ab); for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(bin); }

  /* ---------- 화면: 전투 캔버스 위 덮개 캔버스 1장 + 가장자리 글자 ---------- */
  let L = null, X = null, edge = null, chal = null, mk = null, fxs = [], dpr = 1, rect = null, drawn = false;
  function cvEl() { const s = SG(); return (s && s.ui && s.ui.cv) || document.getElementById('sgCv'); }
  function ensure() {
    const cv = cvEl(); if (!cv || !cv.isConnected) { if (L) L.style.display = 'none'; return false; }
    if (!L || !L.isConnected || L.parentNode !== cv.parentNode) {
      css(); for (const el of [L, edge, chal, mk]) if (el) el.remove();
      /* 전투 캔버스 바로 뒤(위 글자·아래 카드 줄보다는 아래), 가장자리 글자는 sgRoot 안 창(z 5) 아래 */
      L = document.createElement('canvas'); L.id = 'sgFeel'; L.style.cssText = 'position:fixed;pointer-events:none;left:0;top:0';
      edge = document.createElement('div'); edge.id = 'sgfEdge';
      chal = document.createElement('div'); chal.id = 'sgfChal';
      mk = document.createElement('div'); mk.id = 'sgfMk';
      cv.after(L); for (const el of [edge, chal, mk]) cv.parentNode.appendChild(el); X = L.getContext('2d'); rect = null;
    }
    const r = cv.getBoundingClientRect(); dpr = Math.min(1.25, window.devicePixelRatio || 1);
    if (!rect || r.width !== rect.width || r.height !== rect.height || r.left !== rect.left || r.top !== rect.top) {
      rect = { left: r.left, top: r.top, width: r.width, height: r.height }; L.style.left = r.left + 'px'; L.style.top = r.top + 'px'; L.style.width = r.width + 'px'; L.style.height = r.height + 'px';
      L.width = Math.round(r.width * dpr); L.height = Math.round(r.height * dpr); drawn = true;
    }
    const vis = !!(r.width && GG());
    const dsp = vis ? '' : 'none'; if (edge.style.display !== dsp) { edge.style.display = chal.style.display = mk.style.display = dsp; } if (!vis) L.style.display = 'none';
    return vis;
  }
  function css() { if (document.getElementById('sgfCss')) return; const s = document.createElement('style'); s.id = 'sgfCss';
    s.textContent =
      '#sgfEdge{position:fixed;pointer-events:none;z-index:4;right:4px;top:34%;font:900 17px/1.1 sans-serif;color:#ffe9a8;text-shadow:0 2px 3px #000,0 0 8px #c07010;text-align:right;opacity:0;transition:opacity .35s}' +
      '#sgfEdge small{display:block;font-size:10px;font-weight:700;color:#f3d79a}#sgfEdge .n{display:inline-block;animation:sgfPop .22s ease-out}' +
      '@keyframes sgfPop{0%{transform:scale(1.7)}100%{transform:scale(1)}}' +
      '#sgfChal{position:fixed;pointer-events:none;z-index:4;left:3px;font:700 9px/1.2 sans-serif;color:#e9dfc6;text-shadow:0 1px 2px #000;opacity:.72}' +
      '#sgfChal p{margin:0 0 2px;padding:1px 5px;border-radius:7px;background:rgba(20,14,8,.45);white-space:nowrap}#sgfChal p.ok{color:#9dffb0}#sgfChal p.no{color:#c9a090;text-decoration:line-through;opacity:.7}' +
      '#sgfChal p.fl{animation:sgfFl 1s ease-out}@keyframes sgfFl{0%{transform:scale(1.5);background:rgba(255,220,120,.9);color:#3a2000}100%{transform:scale(1)}}' +
      '#sgfMk{position:fixed;pointer-events:none;z-index:4}#sgfMk i{position:absolute;top:-3px;width:4px;height:calc(100% + 6px);margin-left:-2px;background:#ff6a3a;border-radius:2px;box-shadow:0 0 4px #ff3a10}#sgfMk i.go{animation:sgfBeat .5s ease-in-out infinite}#sgfMk i.done{background:#8a7a6a;box-shadow:none}' +
      '@keyframes sgfBeat{50%{transform:scaleY(1.6);background:#ffd040}}' +
      '.sgfToast{position:fixed;pointer-events:none;z-index:2147483000;left:50%;transform:translateX(-50%);padding:6px 14px;border-radius:14px;background:rgba(36,22,8,.9);border:1px solid #d9b25a;color:#ffe9a8;font:800 14px sans-serif;white-space:nowrap;max-width:86vw;overflow:hidden;text-overflow:ellipsis;transition:opacity .5s;animation:sgfPopT .3s ease-out}@keyframes sgfPopT{0%{transform:translateX(-50%) scale(1.4)}100%{transform:translateX(-50%) scale(1)}}' +
      '.sgfCut{position:fixed;pointer-events:none;z-index:4;display:flex;align-items:center;gap:6px;padding:4px 30px 4px 8px;background:linear-gradient(90deg,rgba(40,0,10,.92),rgba(40,0,10,0));border-top:3px solid #c0303a;border-bottom:3px solid #c0303a;transition:transform .22s ease-out,opacity .3s;transform:translateX(-110%)}' +
      '.sgfCut canvas{width:84px;height:84px;filter:brightness(1.35) contrast(1.1);border-radius:50%;border:3px solid #e04050;background:#1a0004;box-shadow:0 0 18px #c00}.sgfCut b{font:900 20px sans-serif;color:#ffd0d0;text-shadow:0 2px 4px #000}' +
      /* 손맛: 탑 카드·아래 단추 누르면 살짝 들림 */
      '@keyframes sgfWin{0%{transform:scale(2.2);opacity:0}100%{transform:scale(1);opacity:1}}' +
      '.sgfHold{position:fixed;pointer-events:none;z-index:4;left:50%;top:38%;transform:translate(-50%,-50%);text-align:center;font:900 54px/1 sans-serif;color:#fff4d0;text-shadow:0 4px 0 #8a1000,0 0 22px #ff6010;animation:sgfHoldA 3.2s ease-out forwards}.sgfHold small{display:block;margin-top:6px;font:800 15px sans-serif;color:#ffe9a8;text-shadow:0 2px 3px #000}' +
      '@keyframes sgfHoldA{0%{transform:translate(-50%,-50%) scale(2);opacity:0}8%{transform:translate(-50%,-50%) scale(1);opacity:1}18%,38%,58%{transform:translate(-50%,-50%) scale(1.1)}28%,48%,68%{transform:translate(-50%,-50%) scale(1)}75%{transform:translate(-50%,-50%) scale(1);opacity:1;top:38%}100%{transform:translate(-50%,-50%) scale(.5);opacity:0;top:72%}}' +
      '.sgfHoldB{position:fixed;inset:0;pointer-events:none;z-index:3;animation:sgfHoldB 3.2s ease-in-out forwards}@keyframes sgfHoldB{0%{box-shadow:inset 0 0 0 0 rgba(255,200,60,0)}10%,35%,60%,85%{box-shadow:inset 0 0 60px 14px rgba(255,205,70,.95)}22%,47%,72%{box-shadow:inset 0 0 36px 8px rgba(255,190,50,.6)}100%{box-shadow:inset 0 0 0 0 rgba(255,200,60,0)}}' +
      '.sgfTip{position:fixed;pointer-events:none;z-index:4;transform:translate(-50%,-100%);padding:5px 12px;border-radius:12px;background:#c0202a;color:#fff;font:900 18px sans-serif;box-shadow:0 0 14px #ff4030;animation:sgfTipA .5s ease-in-out infinite alternate}.sgfTip:after{content:\'\';position:absolute;left:50%;bottom:-8px;margin-left:-8px;border:8px solid transparent;border-top-color:#c0202a;border-bottom:0}@keyframes sgfTipA{from{transform:translate(-50%,-100%) scale(1)}to{transform:translate(-50%,-112%) scale(1.08)}}' +
      '#sgfS2{position:fixed;pointer-events:none;z-index:4;display:flex;align-items:center;gap:4px;padding:2px 6px;border-radius:8px;background:rgba(20,14,8,.6);font:800 10px sans-serif;color:#ffe9c0}#sgfS2 i{display:block;width:64px;height:7px;background:#3a2418;border-radius:3px;overflow:hidden}#sgfS2 u{display:block;height:100%;background:#3FB89A}#sgfS2.r1 u{background:#F5B731}#sgfS2.r2 u{background:#E0482F}#sgfS2.r2{animation:sgfS2p .6s ease-in-out infinite alternate}@keyframes sgfS2p{to{box-shadow:0 0 10px 3px rgba(255,40,30,.8)}}' +
      '#sgGo.sgfOn{animation:sgfOnA .45s ease-in-out 2}@keyframes sgfOnA{50%{box-shadow:0 0 18px 6px rgba(255,220,120,.9);transform:scale(1.06)}}' +
      '#sgTws [data-tw]{transition:transform .08s}#sgTws [data-tw]:active,#sgTals>*:active,#sgGo:active{transform:translateY(-6px) scale(1.06)!important;filter:brightness(1.15)}';
    document.head.appendChild(s); }
  /* 게임 좌표 → 덮개 좌표(픽셀) */
  function P(x, y) { const s = SG(); if (!s || !s.scr || !rect) return { x: 0, y: 0 }; const p = s.scr(x, y); return { x: (p.x - rect.left) * dpr, y: (p.y - rect.top) * dpr }; }
  const k2 = () => (rect ? rect.width / 600 : 1) * dpr;   /* 게임 1 단위 → 덮개 픽셀 */
  const add = o => { if (o.k === 'edge') return vign(o.col, o.a || .6, o.life); if (fxs.length < 40) fxs.push(Object.assign({ t: 0 }, o)); };
  /* 가장자리 빛: 화면(보이는 곳) 테두리 안쪽 그림자 한 겹(CSS) */
  let VG = null; function vign(col, a, life) { if (!L || !L.parentNode) return; if (!VG || !VG.isConnected) { VG = document.createElement('div'); VG.id = 'sgfVig'; VG.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity .12s ease-out'; L.parentNode.appendChild(VG); }
    VG.style.boxShadow = 'inset 0 0 ' + Math.round(innerWidth * .12) + 'px ' + Math.round(innerWidth * .03) + 'px rgba(' + col + ',' + a + ')'; VG.style.transition = 'opacity .12s ease-out'; VG.style.opacity = '1'; clearTimeout(VG._t); VG._t = setTimeout(() => { VG.style.transition = 'opacity ' + Math.max(.2, life * .8).toFixed(2) + 's ease-in'; VG.style.opacity = '0'; }, Math.max(80, life * 200)); }
  const TOASTS = []; function toast(txt, sec, top) { const d = document.createElement('div'); d.className = 'sgfToast'; d.textContent = txt; const base = (rect ? rect.top : 0) + (top || 64); let y = base; for (const o of TOASTS) if (o.isConnected && Math.abs(parseFloat(o.style.top) - y) < 30) y += 36; /* 겹치면 아래로 한 줄씩 */ d.style.top = y + 'px'; document.body.appendChild(d); TOASTS.push(d); if (TOASTS.length > 8) TOASTS.shift(); setTimeout(() => { d.style.opacity = '0'; }, (sec || 2.4) * 1000); setTimeout(() => d.remove(), (sec || 2.4) * 1000 + 600); }
  let edgeT = 0; function edgeTxt(html, sec) { if (!edge) return; edge.innerHTML = html; edge.style.opacity = '1'; edgeT = now() + (sec || 1.6) * 1000; }

  /* 느린 화면: SGB.timeScale(엔진 dt 에 곱함). 1초에 1번 이하 */
  let slowT = -9e9; function slow(k, sec) { const s = SG(); const t = now(); if (t - slowT < 1000 || !s || !('timeScale' in s)) return false; slowT = t; try { s.timeScale = k; setTimeout(() => { try { s.timeScale = 1; } catch (e) {} }, sec * 1000); } catch (e) {} return true; }

  /* ---------- 판 기록(칭찬·새 기록) ---------- */
  let R = null; const fresh = () => ({ chainT: [], chainBest: 0, towerKills: 0, danceN: -1, kills: 0, noDmgN: 0, barMax: 0, rebuild: 0, retie: 0, ups: 0, maxPath: 0, chainRec: 0, pathRec: 0, ch: 0, shrMin: 1, chal: null, noDmgRun: 0, milSeen: new WeakSet(), milGone: new WeakSet(), milLive: [], bcn: {}, s2: { b50: 0, b25: 0, down: 0 }, wallRun: 0, closeN: 0, holdN: -1, nShrMin: 1, xSeen: new WeakSet(), xT: 0 });
  let rec = {}; try { rec = JSON.parse(localStorage.getItem('sg_feel_rec') || '{}'); } catch (e) { rec = {}; }
  const saveRec = () => { try { localStorage.setItem('sg_feel_rec', JSON.stringify(rec)); } catch (e) {} };

  /* ---------- 결계 둘레(실제 칸 경계를 이어 고리로) ---------- */
  function loops(cells) { const set = new Set(cells.map(([c, r]) => c + ',' + r)), has = (c, r) => set.has(c + ',' + r), E = new Map(), push = (a, b) => { const k = a.join(','); (E.get(k) || E.set(k, []).get(k)).push(b); };
    for (const [c, r] of cells) { if (!has(c, r - 1)) push([c, r], [c + 1, r]); if (!has(c + 1, r)) push([c + 1, r], [c + 1, r + 1]); if (!has(c, r + 1)) push([c + 1, r + 1], [c, r + 1]); if (!has(c - 1, r)) push([c, r + 1], [c, r]); }
    const out = []; for (const k0 of [...E.keys()]) { while (E.get(k0) && E.get(k0).length) { let cur = k0.split(',').map(Number); const pts = [cur]; for (let g = 0; g < 400; g++) { const k = cur.join(','), l = E.get(k); if (!l || !l.length) break; cur = l.shift(); pts.push(cur); if (cur.join(',') === k0) break; } if (pts.length > 2) out.push(pts); } }
    return out; }

  /* ================= FEEL3 '시원한 맛' (보기만: 규칙·수치는 CV3) =================
     ① 처치 손맛: 시체가 폭발 반대쪽으로 날아감, 조각·먼지, 처치음 음높이가 몰아칠수록 올라감
     ② 한꺼번에: 0.6초 안 8마리+ 처치 수 큰 숫자, 20마리+ '일소!'·0.3초 느림·북·흔들림, 엽전 쏟아짐
     ③ 기술 한 방: 큰 충격파 고리, 벼락은 쓰러진 적끼리 번개가 튐, 화륜은 불이 번짐
     ④ 판 안 성장: 밤마다 탑 발밑 빛이 커지고 마지막 밤엔 불티가 오름 + 짧은 '마지막 밤!'
     ⑤ 우두머리 처치: 큰 폭발·빛 기둥·0.6초 느림·엽전 비 */
  const PT = [], BL = [], KW = [], ARC = [];
  let gtLast = 0, sweepT = -9e9, coinT = -9e9, popT = 0, f3Night = 0, f3Tot = 1;
  function f3shake(ms, amp) { if (!shakeOn()) return; const a = amp || 4, kf = []; for (let i = 0; i < 6; i++) kf.push({ translate: ((i % 2 ? -a : a) * (1 - i / 6)).toFixed(1) + 'px ' + ((i % 3 - 1) * a * .6 * (1 - i / 6)).toFixed(1) + 'px' }); kf.push({ translate: '0px 0px' });
    for (const el of [document.getElementById('sgCv'), L]) try { el && el.animate && el.animate(kf, { duration: ms, easing: 'ease-out' }); } catch (e) {} }
  function slowF(k, sec) { const s = SG(); if (!s || !('timeScale' in s)) return; slowT = now(); try { s.timeScale = k; clearTimeout(slowF._t); slowF._t = setTimeout(() => { try { s.timeScale = 1; } catch (e) {} }, sec * 1000); } catch (e) {} }
  let fEma = 16; function part(o) { if (PT.length < (fEma > 22 ? 90 : 200) && !(fEma > 22 && o.c === 'dust') && !(fEma > 26 && Math.random() < .5)) PT.push(o); }   /* 느린 기계면 조각 줄임 */
  function burst(x, y, n, col, sp, up) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = sp * (.4 + Math.random() * .8); part({ x, y, z: 6 + Math.random() * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5, vz: (up || 160) * (.5 + Math.random()), t: 0, life: .5 + Math.random() * .4, c: col, s: 2 + Math.random() * 3 }); } }
  function coins(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 90; part({ x, y, z: 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5, vz: 220 + Math.random() * 160, t: 0, life: .9 + Math.random() * .4, c: 'coin', s: 4 }); } }
  function f3kill(d) { const G = GG(); if (!G) return; const gt = G.t, big = d.src === 'skill' || d.src === 'hero';
    /* 시체: 엔진은 사람이 할 때만 만듦(봇 판 없음) → 봇 판에도 보이게 같은 모양으로 하나 넣음(보기 전용) */
    let c = null; if (G.corpse) { for (let i = G.corpse.length - 1; i >= 0 && i >= G.corpse.length - 4; i--) { const q = G.corpse[i]; if (q.x === d.x && q.y === d.y && q.t < .05) { c = q; break; } }
      if (!c && !d.boss && window.__sgBot && G.corpse.length < 60) { const E = (window.SG && SG.EN && SG.EN[d.type]) || {}; c = { k: (E.spr || d.type) + (E.tint ? '#' + E.tint : ''), x: d.x, y: d.y, t: 0, ang: Math.PI / 2, h: null }; G.corpse.push(c); } }
    let bx = d.x, by = d.y + 30, best = 1e9; for (const b of BL) if (gt - b.gt < .9) { const dd = Math.hypot(d.x - b.x, d.y - b.y); if (dd < 260 && dd < best) { best = dd; bx = b.x; by = b.y; } }
    let dx = d.x - bx, dy = d.y - by; const ln = Math.hypot(dx, dy) || 1; dx /= ln; dy /= ln; const v = big ? 150 + Math.random() * 120 : 40 + Math.random() * 40;
    if (c && !d.boss) { c._vx = dx * v; c._vy = dy * v * .6; c._z = 0; c._vz = big ? 260 + Math.random() * 120 : 110; c._by = c.y; c._f = 1; }
    burst(d.x, d.y, big ? 5 : 3, big ? '255,170,80' : '120,90,70', big ? 120 : 70, big ? 220 : 140); part({ x: d.x, y: d.y, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: .45, c: 'dust', s: 14 });
    KW.push([gt, d.x, d.y]); while (KW.length && gt - KW[0][0] > .6) KW.shift(); const n = KW.length;
    const t = now(); if (t - popT > 55) { popT = t; play('pop', n); }
    if (big) { const b = BL.length && BL[BL.length - 1]; if (b && gt - b.gt < 1.2) { if (b.id === 'thunder' || b.id === 'ult') { if (b.lx != null) ARC.push({ ax: b.lx, ay: b.ly - 30, bx: d.x, by: d.y - 30, t: 0, life: .28 }); b.lx = d.x; b.ly = d.y; } else if (/hwaryun|fire|bul/.test(b.id)) burst(d.x, d.y, 4, '255,120,30', 90, 120); } }
    if (d.boss) return f3boss(d);
    if (n >= 8) { let sx = 0, sy = 0; for (const k of KW) { sx += k[1]; sy += k[2]; } sx /= n; sy /= n; const cur = fxs.find(f => f.k === 'cnt' && f.t < f.life);
      if (cur) { cur.n = n; cur.t = Math.min(cur.t, .15); } else add({ k: 'cnt', n, x: sx, y: sy - 60, life: 1 });
      if (gt - coinT > .8) { coinT = gt; coins(sx, sy, Math.min(14, n)); }
      if (n >= 20 && t - sweepT > 3000) { sweepT = t; { const c2 = fxs.find(f => f.k === 'cnt'); if (c2) c2.t = c2.life; } add({ k: 'big', txt: '일소!', x: 300, y: sy - 140, life: 1.1, sz: 46 }); slow(.3, .3); play('drum', .5); f3shake(260, 5); vib(60); R.sweeps = (R.sweeps || 0) + 1; } }
    if (n > (R.burstBest || 0)) R.burstBest = n; }
  function f3boss(d) { add({ k: 'boom', x: d.x, y: d.y, life: 1.1 }); add({ k: 'pillar', x: d.x, y: d.y + 20, life: 1.4, big: 1 }); burst(d.x, d.y, 30, '255,210,120', 260, 360); coins(d.x, d.y, 24); slowF(.25, .6); play('boss'); setTimeout(() => play('drum', .6), 120); f3shake(420, 8); vib(120); add({ k: 'big', txt: '역신 퇴치!', x: 300, y: d.y - 170, life: 1.4, sz: 40 }); }
  function f3blast(id, x, y) { const G = GG(); if (!G || x == null) return; BL.push({ id, x, y, gt: G.t }); while (BL.length > 6) BL.shift(); const last = f3Night && f3Night >= f3Tot && f3Tot > 1;
    add({ k: 'wave', x, y, life: .55, r: (id === 'thunder' ? 110 : 130) * (last ? 1.35 : 1), col: id === 'thunder' ? '190,220,255' : '255,150,60' }); f3shake(140, 2.5); }
  function f3step(G) { const gt = G.t, dt = Math.max(0, Math.min(.1, gt - gtLast)); gtLast = gt; if (!dt) return;
    if (G.corpse) for (const c of G.corpse) if (c._f) { c._vz -= 900 * dt; c._z = Math.max(0, c._z + c._vz * dt); c.x += c._vx * dt; c._by += c._vy * dt; if (c._z <= 0 && c._vz < 0) { c._vz = 0; c._f = 0; } c.y = c._by - c._z; }
    for (let i = PT.length - 1; i >= 0; i--) { const p = PT[i]; p.t += dt; if (p.t >= p.life) { PT.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.float) p.z += p.vz * dt; else if (p.vz || p.z > 0) { p.vz -= 700 * dt; p.z = Math.max(0, p.z + p.vz * dt); if (!p.z) { p.vz *= -.3; p.vx *= .6; p.vy *= .6; } } }
    for (let i = ARC.length - 1; i >= 0; i--) { ARC[i].t += dt; if (ARC[i].t >= ARC[i].life) ARC.splice(i, 1); }
    /* ④ 마지막 밤 불티: 탑마다 가끔 위로 오르는 불티 */
    if (G.phase === 'night' && G.tw && f3Night >= f3Tot && f3Tot > 1 && Math.random() < dt * 8) { const s = SG(), ks = Object.keys(G.tw); if (ks.length && s.cx) { const i = +ks[(Math.random() * ks.length) | 0], C = s.cam().COLS; part({ x: s.cx(i % C) + (Math.random() - .5) * 30, y: s.cy((i / C) | 0), z: 30, vx: 0, vy: 0, vz: 60, t: 0, life: 1.2, c: '255,190,90', s: 2.5, float: 1 }); } } }
  const f3glow = G => G && G.tw && G.phase === 'night' && f3Tot > 1 && f3Night >= f3Tot && Object.keys(G.tw).length;   /* 마지막 밤만(성능) */
  let GLW = null; function glowSpr() { if (GLW) return GLW; GLW = document.createElement('canvas'); GLW.width = GLW.height = 64; const g = GLW.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,210,110,.55)'); gr.addColorStop(1, 'rgba(255,210,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return GLW; }
  function f3draw(X, K, G) { const s = SG();
    /* 탑 발밑 빛: 밤이 지날수록 커짐 */
    if (f3glow(G) && s.cx) { const C = s.cam().COLS, im = glowSpr(), pul = .85 + .15 * Math.sin(now() / 160); for (const i in G.tw) { const p = P(s.cx(i % C), s.cy((i / C) | 0) + 18), r = 48 * K * pul; X.drawImage(im, p.x - r, p.y - r * .5, r * 2, r); } }
    for (const p of PT) { const q = P(p.x, p.y - (p.z || 0)), a = 1 - p.t / p.life;
      if (p.c === 'dust') { X.fillStyle = 'rgba(150,130,110,' + a * .45 + ')'; X.beginPath(); X.ellipse(q.x, q.y, (p.s + 26 * p.t / p.life) * K, (p.s * .5 + 10 * p.t / p.life) * K, 0, 0, 6.29); X.fill(); }
      else if (p.c === 'coin') { X.fillStyle = 'rgba(255,214,90,' + Math.min(1, a * 2) + ')'; X.strokeStyle = 'rgba(140,90,10,' + Math.min(1, a * 2) + ')'; X.lineWidth = 1.2 * K; X.beginPath(); X.ellipse(q.x, q.y, p.s * K * Math.abs(Math.cos(p.t * 14)) + K, p.s * K, 0, 0, 6.29); X.fill(); X.stroke(); }
      else { X.fillStyle = 'rgba(' + p.c + ',' + (p.float ? a * .8 : Math.min(1, a * 1.6)) + ')'; X.fillRect(q.x - p.s * K / 2, q.y - p.s * K / 2, p.s * K, p.s * K); } }
    if (ARC.length) { X.lineCap = 'round'; for (const r of ARC) { const A = P(r.ax, r.ay), B = P(r.bx, r.by), a = 1 - r.t / r.life; X.strokeStyle = 'rgba(200,230,255,' + a + ')'; X.lineWidth = 2.5 * K; X.beginPath(); X.moveTo(A.x, A.y); for (let i = 1; i < 6; i++) { const u = i / 6; X.lineTo(A.x + (B.x - A.x) * u + (Math.random() - .5) * 16 * K, A.y + (B.y - A.y) * u + (Math.random() - .5) * 16 * K); } X.lineTo(B.x, B.y); X.stroke(); } } }

  /* ---------- 사건 처리 ---------- */
  let barQ = null, lastBar = -9e9, wallQ = null, HOLDEVT = 0;
  const H = {
    barrierClosed(d) { barQ = d; },
    kill(d) { try { f3kill(d); } catch (e) {} R.kills++; const G = GG(); if (d.src === 'building') { R.towerKills++; const t = now(); R.chainT.push(t); while (R.chainT.length && t - R.chainT[0] > 2000) R.chainT.shift(); const n = R.chainT.length;
        if (n >= 5) { play('chain', n - 4); if (n > R.chainBest) R.chainBest = n; edgeTxt('<span class="n">연쇄 ' + n + '</span><small>길 모으기</small>', 1.3);
          if (n >= 8 && n > (rec.chain || 0)) { rec.chain = n; saveRec(); if (!R.chainRec) { R.chainRec = 1; setTimeout(() => { toast('새 기록! 최다 연쇄 ' + rec.chain, 2.2, 104); play('rec'); }, 700); } } } }
      if (G && G.phase === 'night' && !d.boss && G.spawns.every(s => s.n <= 0) && !G.en.some(e => !e.dead)) slow(.3, .4); },
    skill(d) { try { f3blast(d.id, d.x, d.y); } catch (e) {} },
    ultimate(d) { const G = GG(); if (!G) return; let x = 300, y = 700; try { const h = (G.heroes || []).find(q => q.id === d.hero) || (G.allies || []).find(q => q.id === d.hero); if (h) { x = h.x; y = h.y - 60; } } catch (e) {} f3blast('ult', x, y); },
    lastKill(d) { add({ k: 'dawn', life: 1.8 }); play('dawn'); },
    bossPhase(d) { play('boss'); vib(d.phase >= 2 ? 80 : 40); bossCut(d.phase); },
    towerLv(d) { R.ups++; add({ k: 'pillar', x: SG().cx(d.c), y: SG().cy(d.r) + 20, life: .8 }); play('hammer'); },
    towerBuilt(d) { add({ k: 'bounce', x: SG().cx(d.c), y: SG().cy(d.r), w: 1, h: 1, life: .28 }); play('click'); },
    wallBuilt(d) { if (d.rebuild) return; (wallQ = wallQ || []).push([d.c, d.r]); },
    ropeTied(d) { if (d.retie) R.retie++; const s = SG(); try { const A = s.stakeXY(d.a), B = s.stakeXY(d.b); add({ k: 'ropeFx', ax: A.x, ay: A.y - 34, bx: B.x, by: B.y - 34, life: .7 }); } catch (e) {} play('twang'); if (d.retie) vib(15); },
    nightStart(d) { f3Night = d.night; f3Tot = d.total || 1; if (d.night >= f3Tot && f3Tot > 1) { add({ k: 'big', txt: '마지막 밤!', x: 300, y: 330, life: 1.3, sz: 34 }); add({ k: 'edge', col: '255,190,80', life: 1, a: .6 }); play('drum', .4); } R.nightN = d.night; R.shr0 = (GG() || {}).shr; R.rush = null; R.nShrMin = 1; },
    /* FUN3-4: 밤 끝 칭찬을 그 밤 모습에 따라 다르게(무피해 3밤 연속 '철벽!', 50% 아래까지 갔다 막으면 '간신히 막았다!') */
    nightEnd(d) { const G = GG(); if (G && !G.over) inGuard(1500); /* FUN4-3·FUN5-3: 밤 끝 연타가 새벽 카드를 골라 버리지 않게 1.5초 */ if (!d.shrineDmg) { R.noDmgN++; R.noDmgRun++; } else R.noDmgRun = 0;
      if (G && G.over) return; if (R.noDmgRun === 3) { R.wallRun++; setTimeout(() => { toast('철벽! 사당 무피해 밤 3번 연속', 2.4, 96); play('rec'); }, 500); }
      else if (R.nShrMin < .5 && G && G.shr > 0) { R.closeN++; setTimeout(() => { toast('간신히 막았다! 사당 ' + Math.round(G.shr / G.shrMax * 100) + '%', 2.4, 96); play('star'); }, 500); } },
    /* FUN5-2: 사당 30% 아래면 지금 사당을 때린 적에 붉은 고리(누가 때리는지) */
    shrineHit(d) { const G = GG(); if (!G || G.phase !== 'night' || !G.shrMax || G.shr / G.shrMax >= .3 || !d.by) return; const t = now(); if (t - (R.redT || 0) < 350) return; R.redT = t; const s = SG(), SX = 300, SY = (s.cam ? s.cam().GY : 106) + 15 * 60 + 90;
      let best = null, bd = 1e9; for (const e of G.en) { if (e.dead || (e.k !== d.by && !(d.by === 'boss' && /^boss/.test(e.k)))) continue; const q = Math.hypot(e.x - SX, e.y - SY); if (q < bd && q < 320) { bd = q; best = e; } } /* 닿은 적은 사라지므로(CV3) 같은 종류로 다음에 닿을 적을 표시 */ if (best && !fxs.some(f => f.k === 'redRing' && f.e === best)) add({ k: 'redRing', e: best, life: 1.2 }); add({ k: 'shrPulse', red: 1, x: 300, y: SY - 166, life: .5 }); },
    /* FUN7-3: 금줄 끊김 — 끊긴 자리 번쩍 + '금줄 끊김!' 글(2초에 1번) */
    ropeCut(d) { const s = SG(); try { const A = s.stakeXY(d.a), B = s.stakeXY(d.b), x = (A.x + B.x) / 2, y = (A.y + B.y) / 2 - 34; add({ k: 'cutFx', x, y, life: .6 }); const t = now(); if (t - (R.cutT || 0) > 2000) { R.cutT = t; add({ k: 'ctxt', x, y: y - 26, life: 1.4 }); play('near'); vib(30); } } catch (e) {} },
    /* FUN6-1: 결계가 적을 막은 순간(엔진 'shrineBlocked' {x,y}) 튕김 + '결계가 막았다!' */
    shrineBlocked(d) { const s = SG(), GY = s.cam ? s.cam().GY : 106, x = d.x != null ? d.x : 300, y = d.y != null ? d.y : GY + 15 * 60 + 20; add({ k: 'block', x, y, life: .5 }); play('click'); const t = now(); if (t - (R.blkT || 0) > 1500) { R.blkT = t; add({ k: 'btxt', x: 300, y: GY + 15 * 60 - 30, life: 1.2 }); } },
    shrineHold(d) { HOLDEVT = 1; const G = GG(); if (G && R.holdN !== G.night && !G.over) { R.holdN = G.night; hold(); } },   /* CV3-f4 사건(있으면 이것이 먼저, 없으면 50% 상태 읽기) */
    win(d) { endGuard(true); praise(true); }, lose(d) { endGuard(false); praise(false); }
  };
  function on(k, d) { if (SIM() || !R) return; try { if (H[k]) H[k](d || {}); } catch (e) { if (window.__sgfDbg) console.warn('sgf', k, e); } }

  /* 처용무: 가장자리 붉은 빛 + 북 + 0.15초 느려짐(밤 1번) */
  function dance() { const G = GG(); const n = G ? G.night : 0; play('drum', .4); setTimeout(() => play('drum', .3), 170); setTimeout(() => play('drum', .36), 340);
    add({ k: 'edge', col: '230,30,30', life: R.danceN === n ? .5 : .9, a: R.danceN === n ? .45 : .85 }); if (R.danceN !== n) { R.danceN = n; slow(.35, .15); } }
  /* 성벽 조각 놓기: 같은 틀 칸을 한 덩어리로 묶어 '딸깍' 튕김 */
  function wallPlaced(cells) { const s = SG(), left = cells.slice(), groups = []; /* 붙어 있는 칸끼리 한 조각으로(봇이 한 틀에 여러 곳에 놓아도 따로) */
    while (left.length && groups.length < 4) { const g = [left.shift()]; for (let i = 0; i < g.length; i++) for (let j = left.length - 1; j >= 0; j--) if (Math.abs(left[j][0] - g[i][0]) + Math.abs(left[j][1] - g[i][1]) === 1) g.push(left.splice(j, 1)[0]); groups.push(g); }
    for (const g of groups) { let c0 = 99, r0 = 99, c1 = -1, r1 = -1; for (const [c, r] of g) { c0 = Math.min(c0, c); r0 = Math.min(r0, r); c1 = Math.max(c1, c); r1 = Math.max(r1, r); }
      add({ k: 'bounce', x: (s.cx(c0) + s.cx(c1)) / 2, y: (s.cy(r0) + s.cy(r1)) / 2, w: c1 - c0 + 1, h: r1 - r0 + 1, life: .28 }); } play('click'); }
  function barrierFx(d) { const G = GG(); if (!G || ((G.barN | 0) < d.cells.length && !window.__sgfTest)) return; const t = now(); if (t - lastBar < 800) return; lastBar = t; R.barMax = Math.max(R.barMax, d.cells.length);
    const s = SG(), cam = s.cam ? s.cam() : { CS: 60, GY: 106 }, CS = cam.CS, GY = cam.GY;
    const Ls = loops(d.cells).map(pts => { const w = pts.map(([c, r]) => [c * CS, GY + r * CS]); let len = 0; for (let i = 1; i < w.length; i++) len += Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]); return { w, len }; });
    add({ k: 'bring', L: Ls, life: 2.0 }); for (const e of (d.enemiesInside || []).slice(0, 14)) add({ k: 'flinch', e, life: .35 });
    play('jing'); vib(25); }

  /* 우두머리 컷인: 왼쪽 가장자리에서 짧게. 얼굴은 새 그림을 받지 않고 전투 화면에 지금 그려진 우두머리 머리 부분을 잘라 씀(풀기 비용 0) */
  function grabFace(G) { const s = SG(), cv = cvEl(); const e = G.en.find(q => !q.dead && /^boss/.test(q.k)); if (!e || !cv || !rect) return null; const h = (e.k === 'boss2' ? G.boss2Def : e.k === 'boss3' ? G.boss3Def : G.bossDef || {}).h || 150;
    const sz = h * .62, A = s.scr(e.x - sz / 2, e.y - h * .98), B = s.scr(e.x + sz / 2, e.y - h * .98 + sz), kx = cv.width / rect.width, ky = cv.height / rect.height; const c = document.createElement('canvas'); c.width = c.height = 168;
    try { c.getContext('2d').drawImage(cv, (A.x - rect.left) * kx, (A.y - rect.top) * ky, (B.x - A.x) * kx, (B.y - A.y) * ky, 0, 0, 168, 168); } catch (err) { return null; } return c; }
  function bossCut(ph) { const G = GG(); if (!G) return; const key = G.bossKey || 'yeoksin'; setTimeout(() => { const c = grabFace(G); if (!c && ph > 1) return; const d = document.createElement('div'); d.className = 'sgfCut'; const cv = document.createElement('canvas'); cv.width = cv.height = 168; if (c) cv.getContext('2d').drawImage(c, 0, 0);
      const nm = (window.JZD && JZD.EN && JZD.EN[key] && JZD.EN[key].n) || ''; const b = document.createElement('b'); b.textContent = ph >= 3 ? nm + ' · 마지막 모습' : ph === 2 ? nm + ' · 본모습' : nm; d.appendChild(cv); d.appendChild(b);
      d.style.left = (Math.max(0, rect ? rect.left : 0) - 4) + 'px'; d.style.top = ((rect ? rect.top + rect.height * .2 : 140)) + 'px'; (L && L.parentNode || document.body).appendChild(d);
      requestAnimationFrame(() => requestAnimationFrame(() => { d.style.transform = 'translateX(0)'; })); setTimeout(() => { d.style.opacity = '0'; d.style.transform = 'translateX(-30%)'; }, 1300); setTimeout(() => d.remove(), 1700); }, ph === 1 ? 1400 : 60);
    add({ k: 'edge', col: '150,20,190', life: .8, a: .7 }); }

  function inGuard(ms) { try { const b = document.createElement('div'); b.style.cssText = 'position:fixed;inset:0;z-index:2147481000;pointer-events:auto;touch-action:none;background:transparent'; const eat = e => { e.stopPropagation(); e.preventDefault(); }; for (const k of ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'mousedown', 'mouseup']) b.addEventListener(k, eat, { capture: true, passive: false }); document.body.appendChild(b); setTimeout(() => b.remove(), ms); } catch (e) {} }
  let S2 = null; function shr2Bar(G) { const k = Math.max(0, G.shr2) / G.shr2Max; if (!S2 || !S2.isConnected) { S2 = document.createElement('div'); S2.id = 'sgfS2'; S2.innerHTML = '<b>작은 사당</b><i><u></u></i><em></em>'; (L && L.parentNode || document.body).appendChild(S2); }
    if (chal && rect) { const r = chal.getBoundingClientRect(); S2.style.left = (Math.max(0, rect.left) + 3) + 'px'; S2.style.top = (r.bottom + 4) + 'px'; }
    S2.querySelector('u').style.width = Math.round(k * 100) + '%'; S2.querySelector('em').textContent = Math.round(k * 100) + '%'; S2.className = k < .25 ? 'r2' : k < .5 ? 'r1' : '';
    const st = R.s2; if (G.phase === 'night' && !G.over) { if (!st.b50 && k < .5) { st.b50 = 1; toast('작은 사당이 위험해요! ' + Math.round(k * 100) + '%', 2.2, 150); add({ k: 'edge', col: '230,40,20', life: .9, a: .7 }); play('drum', .4); }
      if (!st.b25 && k < .25) { st.b25 = 1; toast('작은 사당 25% 아래!', 2.2, 150); add({ k: 'edge', col: '230,20,20', life: 1.2, a: .85 }); play('heart'); vib(50); } }
    if (!st.down && G.shr2 <= 0) { st.down = 1; R.s2down = 1; } }  /* FUN3-1: 승리·패배 순간 1.5초 동안 손 입력을 막고 큰 글자(마지막 기술 연타가 결과 창을 넘기지 않게) */
  function endGuard(won) { try { const b = document.createElement('div'); b.id = 'sgfGuard'; b.style.cssText = 'position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;background:radial-gradient(circle,' + (won ? 'rgba(255,200,90,.28)' : 'rgba(120,0,0,.3)') + ',rgba(0,0,0,0) 60%)';
      const w = document.createElement('b'); w.textContent = won ? '승리!' : (R && (R.s2down || (GG() && GG().shr2Max && GG().shr2 <= 0)) ? '작은 사당이 무너졌다' : '사당이 무너졌다'); w.style.cssText = 'font:900 ' + (won ? 64 : 40) + 'px sans-serif;color:' + (won ? '#ffe27a' : '#ffb0a0') + ';text-shadow:0 4px 0 #6a3a00,0 0 24px ' + (won ? '#ffb030' : '#a00000') + ';animation:sgfWin .5s cubic-bezier(.2,1.6,.4,1)';
      b.appendChild(w); const eat = e => { e.stopPropagation(); e.preventDefault(); }; for (const k of ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'mousedown', 'mouseup']) b.addEventListener(k, eat, { capture: true, passive: false });
      document.body.appendChild(b); if (won) { play('rec'); vib(40); } setTimeout(() => { b.style.transition = 'opacity .3s'; b.style.opacity = '0'; b.style.pointerEvents = 'none'; }, 1500); setTimeout(() => b.remove(), 1900); } catch (e) {} }
  /* FUN3-2: 그 밤 사당이 처음 50% 아래로 가면 3초 '버텨라!'(사당 옆, 가운데 띠 아님) */
  function hold() { const s = SG(); play('drum', .45); setTimeout(() => play('drum', .4), 200); setTimeout(() => play('jing'), 420); vib(60);
    /* FUN4-2: 3초 동안 화면 전체 금빛 테두리(결계) + 사당 띠 둘레 깜빡임 + '버텨라!' 가운데 2.4초 뒤 사당 쪽으로 */
    try { const root = (L && L.parentNode) || document.body;
      const bd = document.createElement('div'); bd.className = 'sgfHoldB'; root.appendChild(bd); setTimeout(() => bd.remove(), 3300);
      const d = document.createElement('div'); d.className = 'sgfHold'; d.innerHTML = '버텨라!<small>' + (HOLDEVT ? '사당 결계 4초 · 피해 없음' : '사당을 지켜라') + '</small>'; root.appendChild(d); setTimeout(() => d.remove(), 3200);
      const GY = s.cam ? s.cam().GY : 106; add({ k: 'shrPulse', x: 300, y: GY + 15 * 60 + 90 - 166, life: 3 }); if (HOLDEVT) add({ k: 'dome', x: 300, y: GY + 15 * 60 + 60, life: 4 }); /* FUN6-1: 결계 4초 동안 사당 위 금빛 둥근 막이 보이게 */ } catch (e) {} }  /* FUN3-3: 원귀가 금줄 없는 성벽을 넘는 순간 그 자리에 빨간 X + '여기로 넘어왔어요' 1초 */
  function ghostX(G, s) { const E = (window.SGD && SGD.EN) || {}, g = s.grid; if (!g) return; const t = now(); if (t - R.xT < 1500) return;
    for (const e of G.en) { if (e.dead || e.r < 0 || R.xSeen.has(e)) continue; const d = E[e.k]; if (!(d && d.ghost) && e.k !== 'boss2') continue; const i = e.r * s.COLS + e.c; if (g[i] !== 1) continue;
      R.xSeen.add(e); R.xT = t; add({ k: 'xmark', x: s.cx(e.c), y: s.cy(e.r), life: 1.2 }); if (!R.xTxt || t - R.xTxt > 6000) { R.xTxt = t; add({ k: 'xtxt', x: s.cx(e.c), y: s.cy(e.r) + 34, life: 1.2 }); } play('near'); break; } }  /* 오늘의 칭찬 — 판 기록에서 가장 돋보이는 한 줄 */
  function praise(won) { const G = GG() || {}; const st = G.st || {}; const C = [];
    if (R.chainBest >= 5) C.push([R.chainBest * 2.2, '길 모으기로 ' + R.chainBest + '마리를 한 번에!']);
    if (R.towerKills >= 30) C.push([R.towerKills / 4, '탑 앞에서 ' + R.towerKills + '마리를 쓰러뜨림']);
    if (R.barMax >= 2) C.push([R.barMax * 2.5, '결계 ' + R.barMax + '칸을 금줄로 닫음']);
    if (R.noDmgN >= 2) C.push([R.noDmgN * 8, '사당 무피해 밤 ' + R.noDmgN + '번']);
    if (R.wallRun) C.push([30, '철벽 수비 · 무피해 밤 3번 연속']);
    if (won && R.shrMin < .5) C.push([28 + (1 - R.shrMin) * 20, '사당 ' + Math.round(R.shrMin * 100) + '%까지 몰렸다가 끝내 지켜 냄']);
    if (!won && R.nightN) C.push([4, R.nightN + '번째 밤까지 버팀']);
    if (R.maxPath >= 20) C.push([R.maxPath / 2, '적이 ' + R.maxPath + '칸을 돌아오게 만든 길']);
    if (R.rebuild >= 3) C.push([R.rebuild * 3, '무너진 성벽을 ' + R.rebuild + '번 다시 쌓음']);
    if (R.retie >= 2) C.push([R.retie * 1.6, '끊긴 금줄을 ' + R.retie + '번 다시 묶음']);
    if (R.ups >= 3) C.push([R.ups * 2, '탑을 ' + R.ups + '번 강화']);
    C.push([1, (st.kills || R.kills) + '마리를 물리침']); C.sort((a, b) => b[0] - a[0]);
    const msg = (won ? '오늘의 칭찬 · ' : '잘한 점 · ') + C[0][1]; SGF.lastPraise = msg; try { localStorage.setItem('sg_feel_praise', msg); } catch (e) {}
    setTimeout(() => toast(msg, 4, 70), 700);
    if (R.maxPath >= 15 && R.maxPath > (rec.path || 0)) { rec.path = R.maxPath; saveRec(); setTimeout(() => { toast('새 기록! 가장 긴 길 ' + rec.path + '칸', 2.6, 110); play('rec'); }, 1900); } }

  /* ---------- 판 중 작은 도전 3개(왼쪽 가장자리): 달성 순간 반짝 ---------- */
  const CHAL = [
    { id: 'shr', t: '사당 80% 지키기', ok: (G) => G.over === 'win' && R.shrMin >= .8, fail: () => R.shrMin < .8 },
    { id: 'bar', t: '결계 닫기', ok: () => R.barMax >= 1 },
    { id: 'ch', t: '연쇄 8', ok: () => R.chainBest >= 8 }
  ];
  function chalDraw(G) { if (!chal || !rect) return; if (!R.chal) { R.chal = {}; chal.innerHTML = CHAL.map(c => '<p data-c="' + c.id + '">☆ ' + c.t + '</p>').join(''); }
    { /* FUN3: 아래 '놓기' 단추 줄(#sgCtx)을 가려서 위쪽 글자 줄(#sgHud) 바로 아래 왼쪽으로 */ const hud = document.getElementById('sgHud'), hb = hud ? hud.getBoundingClientRect().bottom : 0; chal.style.bottom = 'auto'; chal.style.top = Math.max(hb + 4, Math.max(0, rect.top) + 60) + 'px'; chal.style.left = (Math.max(0, rect.left) + 3) + 'px'; }
    for (const c of CHAL) { const st = R.chal[c.id]; if (st === 'ok') continue; const el = chal.querySelector('[data-c="' + c.id + '"]'); if (!el) continue;
      if (c.ok(G)) { R.chal[c.id] = 'ok'; el.className = 'ok fl'; el.textContent = '★ ' + c.t; play('star'); }
      else if (c.fail && c.fail(G) && st !== 'no') { R.chal[c.id] = 'no'; el.className = 'no'; } } }

  /* ---------- 큰 물결: 밤 진행 막대 위 표시 + 3초 전 북 빨라짐 ---------- */
  function rushScan(G) { if (G.phase !== 'night') { R.rush = null; return; } const rs = G.spawns.filter(s => s.rush); if (!rs.length) return; R.rush = R.rush || [];
    for (const s of rs) { if (R.rush.some(q => q.s === s)) continue; const at = G.t + Math.max(0, s.t); /* 막대 위치: 큰 물결 전에 나올 적 수 / 전체 */
      const left = G.spawns.reduce((a, q) => a + Math.max(0, q.n), 0) + G.en.filter(e => !e.dead).length, tot = G.nTot || left, gone = tot - left;
      let before = 0; for (const q of G.spawns) { if (q.rush || q.n <= 0) continue; const dt = s.t - Math.max(0, q.t); if (dt >= 0) before += Math.min(q.n, Math.floor(dt / Math.max(.1, q.gap || 1)) + 1); }
      R.rush.push({ s, at, f: Math.min(.97, Math.max(.03, (gone + before) / Math.max(1, tot))), beat: 0 }); } }
  function rushDraw(G) { if (!mk) return; const bar = document.querySelector('#sgHud .sgNb'); if (!bar || !R.rush || !R.rush.length || G.phase !== 'night') { if (mk.childElementCount) mk.innerHTML = ''; return; }
    const r = bar.getBoundingClientRect(); mk.style.left = r.left + 'px'; mk.style.top = r.top + 'px'; mk.style.width = r.width + 'px'; mk.style.height = r.height + 'px';
    if (mk.childElementCount !== R.rush.length) mk.innerHTML = R.rush.map(q => '<i style="left:' + (q.f * 100).toFixed(1) + '%"></i>').join('');
    R.rush.forEach((q, i) => { const el = mk.children[i]; if (!el) return; const tl = q.at - G.t, cn = tl < -2 ? 'done' : tl < 3 ? 'go' : ''; if (el.className !== cn) el.className = cn; }); rushBeat(G); }
  function rushBeat(G) { if (G.phase !== 'night' || !R.rush) return; for (const q of R.rush) { const tl = q.at - G.t; if (tl <= 3 && tl > -.2) { const gap = .22 + .38 * Math.max(0, tl / 3); if (G.t >= q.beat) { q.beat = G.t + gap; play('snare', .2 + .2 * (1 - tl / 3)); } } } }

  /* ---------- 금줄 긋는 동안: 손끝을 따라 실 흔들림, 장승에 닿으면 짧은 진동 ---------- */
  let nearS = null;
  function ropeDrag(G) { const s = SG(), pd = s && s.ui && s.ui.pd; if (!pd || pd.s == null || !pd.moved || G.phase === 'card') { nearS = null; return null; }
    let t = null; try { t = s.ui.stakeNear ? s.ui.stakeNear(pd.x, pd.y, 80, pd.s) : null; } catch (e) {}
    if (t != null && t !== nearS) { vib(12); play('near'); } nearS = t; const A = s.stakeXY(pd.s); const B = t != null ? s.stakeXY(t) : null; return { ax: A.x, ay: A.y - 34, bx: B ? B.x : pd.x, by: B ? B.y - 34 : pd.y, snap: B != null }; }

  /* ---------- 리듬: 낮 새소리, 밤 사당 30% 아래 심장 박동 ---------- */
  let birdT = 0, heartT = 0;
  function rhythm(G, t) { if (G.over) return;
    if (G.phase === 'day' && t > birdT) { birdT = t + 3500 + Math.random() * 6000; if (birdT && Math.random() < .75) play('bird'); }
    let heart = true; try { heart = localStorage.getItem('sg_heart') !== '0'; } catch (e) {}
    if (heart && G.phase === 'night' && G.shrMax && G.shr > 0 && G.shr / G.shrMax < .3 && t > heartT) { const q = G.shr / G.shrMax / .3; heartT = t + 480 + 380 * q; play('heart'); if (shakeOn()) add({ k: 'edge', col: '200,0,0', life: .45, a: .35 }); const GY = SG().cam ? SG().cam().GY : 106; if (!fxs.some(f => f.k === 'shrPulse')) add({ k: 'shrPulse', red: 1, x: 300, y: GY + 15 * 60 + 90 - 166, life: .9 }); }
    /* FUN5-5: 처용무가 다 찼는데 사당이 50% 아래면 단추 위 '처용무!' 말풍선(밤 1번) */
    if (G.phase === 'night' && G.dance >= 1 && G.shrMax && G.shr / G.shrMax < .5 && R.danceTipN !== G.night) { R.danceTipN = G.night; const go = document.getElementById('sgGo'); if (go) { const r = go.getBoundingClientRect(), b = document.createElement('div'); b.className = 'sgfTip'; b.textContent = '처용무!'; b.style.left = (r.left + r.width / 2) + 'px'; b.style.top = (r.top - 6) + 'px'; (L && L.parentNode || document.body).appendChild(b); setTimeout(() => b.remove(), 2600); } } }

  /* ---------- 상태 읽기(훅에 없는 것) ---------- */
  let P0 = null, hookedOn = null;
  function hook() { const s = SG(); if (!s || typeof s.on !== 'function' || hookedOn === s) return; hookedOn = s;
    ['kill', 'lastKill', 'barrierClosed', 'bossPhase', 'towerLv', 'towerBuilt', 'wallBuilt', 'ropeTied', 'nightStart', 'nightEnd', 'win', 'lose', 'shrineHold', 'shrineHit', 'shrineBlocked', 'ropeCut', 'skill', 'ultimate'].forEach(k => s.on(k, d => on(k, d))); }
  function poll(G) { const s = SG();
    if (!P0 || P0.G !== G) { R = fresh(); R.ch = G.ch; P0 = { G, dance: G.st.dance | 0, ruins: ruins(s), phase: G.phase, over: G.over }; if (chal) chal.innerHTML = ''; if (mk) mk.innerHTML = ''; return; }
    if ((G.st.dance | 0) > P0.dance) dance(); P0.dance = G.st.dance | 0;
    if ((G.st.fixes | 0) !== P0.fixes) { const now2 = ruins(s); for (const i of P0.ruins) if (!now2.has(i) && s.grid[i] === 1) { R.rebuild++; add({ k: 'dust', x: s.cx(i % s.COLS), y: s.cy((i / s.COLS) | 0), life: .7 }); play('thud'); } P0.ruins = now2; P0.fixes = G.st.fixes | 0; }
    else if (G.phase !== P0.phase) P0.ruins = ruins(s);
    if (!hookedOn && G.over && !P0.over) praise(G.over === 'win');
    /* FUN7-2 의병: 밤 시작에 나타나면 깃발 + '의병 N명 합류!', 쓰러지면 그 자리 '의병 쓰러짐!' */
    if (G.allies) { const mil = G.allies.filter(a => a.mil); for (const a of mil) if (!R.milSeen.has(a)) { R.milSeen.add(a); R.milNew = (R.milNew || 0) + 1; add({ k: 'flag', x: a.x + 14, y: a.y - 4, life: 4, big: 1 }); add({ k: 'pillar', x: a.x, y: a.y + 10, life: .7 }); add({ k: 'dust', x: a.x, y: a.y + 6, life: .6 }); }
      /* FEEL3-2: 합류 글자는 엔진 띠(h_milCome)가 이미 말하므로 빼고, 의병 자리에 빛기둥·먼지·큰 깃발만(사당 띠와 겹침 줄이기) */ if (R.milNew) { R.milNew = 0; play('drum', .3); }
      for (const a of R.milLive) if ((a.dead || a.hp <= 0 || !G.allies.includes(a)) && !R.milGone.has(a)) { R.milGone.add(a); add({ k: 'gtxt', txt: '의병 쓰러짐!', x: a.x, y: a.y - 40, life: 1.4 }); }
      R.milLive = mil.filter(a => !a.dead && a.hp > 0); }
    /* FUN7-5 봉화대: 50% 아래 첫 번 '봉화대가 꺼져 간다!(왼쪽/오른쪽)', 꺼지면 연기 + '봉화대가 꺼졌다!' */
    if (G.posts && G.phase === 'night') for (const i in G.posts) { const o = G.posts[i]; if (!o || o.k !== 'beacon') continue; const st = R.bcn[i] || (R.bcn[i] = { half: 0, out: 0 }); const P2 = s.cellXY(+i), side = P2.x < 200 ? '왼쪽' : P2.x > 400 ? '오른쪽' : '가운데';
      if (!st.half && o.hp > 0 && o.hp < o.max * .5) { st.half = 1; toast('봉화대가 꺼져 간다! (' + side + ')', 2.2, 150); play('heart'); add({ k: 'edge', col: '230,120,20', life: .8, a: .6 }); }
      if (!st.out && (!o.lit || o.hp <= 0)) { st.out = 1; add({ k: 'smoke', x: P2.x, y: P2.y, life: 2.5 }); toast('봉화대가 꺼졌다! (' + side + ')', 2.4, 150); play('boss'); vib(50); } }
    /* FUN7-1 작은 사당: 띠 + 50%/25% 경고 + 무너지면 큰 글자 */
    if (G.shr2Max) shr2Bar(G); else if (S2) { S2.remove(); S2 = null; }    /* FUN5-3: 새벽 카드 — 고른 카드 이름을 기억해 낮 시작에 2초 보여 주고, 낮 시작 0.8초 손 입력 막기 */
    if (G.phase === 'card' && G.offer) for (const o of G.offer) { const b = o && o.b; if (b && typeof b.f === 'function' && !b.__sgf) { const f0 = b.f; b.f = function () { R.picked = b.n; return f0.apply(this, arguments); }; b.__sgf = 1; } }
    if (P0.phase === 'card' && G.phase === 'day' && !G.over) { inGuard(800); { /* FUN7-4: 낮 '밤 맞이' 단추(밤 처용무 자리)는 2초 뒤 켜지고 켜질 때 빛남 */ const go = document.getElementById('sgGo'); if (go) { go.style.pointerEvents = 'none'; go.style.opacity = '.5'; setTimeout(() => { go.style.pointerEvents = ''; go.style.opacity = ''; go.classList.add('sgfOn'); setTimeout(() => go.classList.remove('sgfOn'), 900); }, 2000); } } if (R.picked) { const n = R.picked; R.picked = null; setTimeout(() => toast('고른 카드 · ' + n, 2, 150), 60); } }
    P0.phase = G.phase; P0.over = G.over;
    if (G.shrMax) { const k = Math.max(0, G.shr) / G.shrMax; R.shrMin = Math.min(R.shrMin, k); if (G.phase === 'night') { R.nShrMin = Math.min(R.nShrMin, k); if (!HOLDEVT && k < .5 && k > 0 && R.holdN !== G.night && !G.over) { R.holdN = G.night; hold(); }   /* 엔진이 shrineHold(피해 x0.3)를 보내면 그것만 따름(연출과 규칙을 같은 때에) */ } }
    if (G.phase === 'night') ghostX(G, s);
    const pl = G.st.path || G.st.pathMax || G.pathLen || G.plen || 0; if (pl > R.maxPath) R.maxPath = pl;
    if (barQ) { const d = barQ; barQ = null; barrierFx(d); }
    if (wallQ) { const q = wallQ; wallQ = null; wallPlaced(q); } }
  function ruins(s) { const o = new Set(); const g = s && s.grid; if (g) for (let i = 0; i < g.length; i++) if (g[i] === 3) o.add(i); return o; }

  /* ---------- 그리기 ---------- */
  let lastF = now();
  function draw(t, drag) { const dt = Math.min(.05, (t - lastF) / 1000); lastF = t; fEma = fEma * .9 + Math.min(100, t - lastF) * .1; if (!X) return; const G3 = GG(); if (G3) try { f3step(G3); } catch (e) {} if (!fxs.length && !drag && !PT.length && !ARC.length && !f3glow(G3)) { if (drawn) { X.clearRect(0, 0, L.width, L.height); drawn = false; L.style.display = 'none'; /* 할 일 없으면 층을 빼서 합성 비용 0 */ } return; }
    if (L.style.display === 'none') L.style.display = ''; X.clearRect(0, 0, L.width, L.height); drawn = true; const Wd = L.width, Hd = L.height, K = k2(); const out = [];
    for (const f of fxs) { f.t += dt; const k = f.t / f.life; if (k >= 1) continue; out.push(f); X.save();
      if (f.k === 'bring') { const a = k < .75 ? 1 : 1 - (k - .75) / .25, prog = Math.min(1, k / .6); X.lineCap = X.lineJoin = 'round';
        for (const lp of f.L) { const want = lp.len * prog; X.beginPath(); let acc = 0, head = null; const p0 = P(lp.w[0][0], lp.w[0][1]); X.moveTo(p0.x, p0.y);
          for (let i = 1; i < lp.w.length; i++) { const A = lp.w[i - 1], B = lp.w[i], sl = Math.hypot(B[0] - A[0], B[1] - A[1]); if (acc + sl <= want) { const p = P(B[0], B[1]); X.lineTo(p.x, p.y); acc += sl; head = p; } else { const u = (want - acc) / sl, p = P(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u); X.lineTo(p.x, p.y); head = p; break; } }
          X.strokeStyle = 'rgba(255,200,80,' + a * .45 + ')'; X.lineWidth = 9 * K; X.stroke(); X.strokeStyle = 'rgba(255,244,190,' + a + ')'; X.lineWidth = 3.5 * K; X.stroke();
          if (head && prog < 1) { X.fillStyle = 'rgba(255,255,230,' + a + ')'; X.beginPath(); X.arc(head.x, head.y, 6 * K, 0, 6.29); X.fill(); } }
        if (k > .55) { /* 다 돈 뒤 안쪽이 한 번 환하게 */ const g = Math.sin((k - .55) / .45 * Math.PI) * .22; X.fillStyle = 'rgba(255,220,120,' + g + ')'; for (const lp of f.L) { X.beginPath(); lp.w.forEach(([x, y], i) => { const p = P(x, y); i ? X.lineTo(p.x, p.y) : X.moveTo(p.x, p.y); }); X.fill(); } } }
      else if (f.k === 'shrPulse') { const p = P(f.x, f.y), on = (Math.floor(f.t * 5) % 2) === 0, a = k < .9 ? 1 : (1 - k) * 10, w = 250 * K, h = 34 * K; X.strokeStyle = (f.red ? 'rgba(255,50,40,' : 'rgba(255,215,80,') + (on ? a : a * .35) + ')'; X.lineWidth = (on ? 5 : 3) * K; X.shadowColor = f.red ? '#ff2010' : '#ffcc40'; X.shadowBlur = 16 * K; X.strokeRect(p.x - w / 2, p.y - h / 2, w, h); }
      else if (f.k === 'cnt') { const p = P(f.x, f.y - 20 * k), a = k < .7 ? 1 : (1 - k) / .3, pop = f.t < .12 ? 1 + (.12 - f.t) * 4 : 1, sz = Math.round((18 + Math.min(20, f.n)) * K * pop); X.font = '900 ' + sz + 'px sans-serif'; X.textAlign = 'center'; { const w2 = X.measureText(f.n + '마리!').width / 2, m = 40 * dpr, mt = 120 * dpr, W = X.canvas.width, H = X.canvas.height; p.x = Math.max(m + w2, Math.min(W - m - w2, p.x)); p.y = Math.max(mt + sz * .8, Math.min(H - m, p.y)); } X.lineWidth = 5 * K; X.strokeStyle = 'rgba(60,20,0,' + a + ')'; X.strokeText(f.n + '마리!', p.x, p.y); X.fillStyle = 'rgba(255,' + (f.n >= 20 ? 120 : 220) + ',80,' + a + ')'; X.fillText(f.n + '마리!', p.x, p.y); }
      else if (f.k === 'big') { const p = P(f.x, f.y), a = k < .75 ? 1 : (1 - k) / .25, pop = k < .12 ? .5 + k / .12 * .7 : k < .22 ? 1.2 - (k - .12) * 2 : 1, sz = Math.round(f.sz * K * pop); X.font = '900 ' + sz + 'px serif'; X.textAlign = 'center'; { const w2 = X.measureText(f.txt).width / 2, m = 40 * dpr, mt = 120 * dpr, W = X.canvas.width, H = X.canvas.height; p.x = Math.max(m + w2, Math.min(W - m - w2, p.x)); p.y = Math.max(mt + sz * .8, Math.min(H - m, p.y)); } X.lineWidth = 7 * K; X.strokeStyle = 'rgba(40,10,0,' + a + ')'; X.strokeText(f.txt, p.x, p.y); X.fillStyle = 'rgba(255,224,120,' + a + ')'; X.fillText(f.txt, p.x, p.y); }
      else if (f.k === 'wave') { const p = P(f.x, f.y), a = 1 - k, r = f.r * (.2 + .8 * Math.sqrt(k)) * K; X.strokeStyle = 'rgba(' + f.col + ',' + a + ')'; X.lineWidth = (8 * (1 - k) + 2) * K; X.beginPath(); X.ellipse(p.x, p.y, r, r * .55, 0, 0, 6.29); X.stroke(); X.fillStyle = 'rgba(' + f.col + ',' + a * .18 + ')'; X.fill(); }
      else if (f.k === 'boom') { const p = P(f.x, f.y); for (let w = 0; w < 3; w++) { const kk = Math.max(0, Math.min(1, (k - w * .12) / .7)); if (!kk || kk >= 1) continue; const r = (60 + 200 * kk) * K; X.strokeStyle = 'rgba(255,' + (220 - w * 50) + ',120,' + (1 - kk) + ')'; X.lineWidth = (14 * (1 - kk) + 2) * K; X.beginPath(); X.ellipse(p.x, p.y, r, r * .6, 0, 0, 6.29); X.stroke(); } if (k < .3) { X.fillStyle = 'rgba(255,250,220,' + (1 - k / .3) * .7 + ')'; X.beginPath(); X.arc(p.x, p.y - 20 * K, (40 + 120 * k) * K, 0, 6.29); X.fill(); } }
      else if (f.k === 'cutFx') { const p = P(f.x, f.y), a = 1 - k; X.fillStyle = 'rgba(255,120,60,' + a * .55 + ')'; X.beginPath(); X.arc(p.x, p.y, (10 + 40 * k) * K, 0, 6.29); X.fill(); X.strokeStyle = 'rgba(255,230,160,' + a + ')'; X.lineWidth = 3 * K; for (let i = 0; i < 6; i++) { const an = i * 1.047 + .3, r0 = 8 * K, r1 = (16 + 34 * k) * K; X.beginPath(); X.moveTo(p.x + Math.cos(an) * r0, p.y + Math.sin(an) * r0); X.lineTo(p.x + Math.cos(an) * r1, p.y + Math.sin(an) * r1); X.stroke(); } }
      else if (f.k === 'ctxt' || f.k === 'gtxt') { const p = P(f.x, f.y - 16 * k), a = k < .8 ? 1 : (1 - k) / .2, tx = f.k === 'ctxt' ? '금줄 끊김! 다시 이어요' : f.txt; X.font = '900 ' + Math.round(16 * K) + 'px sans-serif'; X.textAlign = 'center'; X.lineWidth = 4 * K; X.strokeStyle = 'rgba(50,0,0,' + a + ')'; X.strokeText(tx, p.x, p.y); X.fillStyle = (f.col || 'rgba(255,200,170,') + a + ')'; X.fillText(tx, p.x, p.y); }
      else if (f.k === 'smoke') { const p = P(f.x, f.y); for (let i = 0; i < 6; i++) { const r = (10 + 16 * k + i * 3) * K; X.fillStyle = 'rgba(70,70,70,' + (.45 * (1 - k)) + ')'; X.beginPath(); X.arc(p.x + Math.sin(i * 2 + f.t * 2) * 10 * K, p.y - (20 + 60 * k + i * 8) * K, r, 0, 6.29); X.fill(); } }
      else if (f.k === 'flag') { const p = P(f.x, f.y), a = k < .85 ? 1 : (1 - k) / .15, up = Math.min(1, k * 4); X.strokeStyle = 'rgba(80,50,20,' + a + ')'; X.lineWidth = 3 * K; X.beginPath(); X.moveTo(p.x, p.y); const H = (f.big ? 60 : 56) * K * up, W2 = (f.big ? 34 : 26) * K, h2 = (f.big ? 13 : 10) * K; /* FEEL3-3: 엔진 '의병 N · 막음 M' 글(머리 위)을 가리지 않게 머리 높이까지만 */ X.lineTo(p.x, p.y - H); X.stroke(); X.fillStyle = 'rgba(220,40,40,' + a + ')'; X.beginPath(); X.moveTo(p.x, p.y - H); X.lineTo(p.x + W2 + 5 * K * Math.sin(f.t * 8), p.y - H + h2); X.lineTo(p.x, p.y - H + 2 * h2); X.fill(); }
      else if (f.k === 'dome') { const p = P(f.x, f.y), a = (k < .1 ? k / .1 : k > .85 ? (1 - k) / .15 : 1) * (.75 + .25 * Math.sin(f.t * 9)), rx = 170 * K, ry = 120 * K; const g = X.createRadialGradient(p.x, p.y, rx * .2, p.x, p.y, rx); g.addColorStop(0, 'rgba(255,230,140,0)'); g.addColorStop(.7, 'rgba(255,215,90,' + .26 * a + ')'); g.addColorStop(1, 'rgba(255,215,90,' + .6 * a + ')'); X.fillStyle = g; X.beginPath(); X.ellipse(p.x, p.y, rx, ry, 0, Math.PI, 0); X.closePath(); X.fill(); X.strokeStyle = 'rgba(255,240,160,' + a + ')'; X.lineWidth = 4.5 * K; X.shadowColor = '#ffd040'; X.shadowBlur = 14 * K; X.beginPath(); X.ellipse(p.x, p.y, rx, ry, 0, Math.PI, 0); X.stroke(); }
      else if (f.k === 'block') { const p = P(f.x, f.y), r = (14 + 30 * k) * K, a = 1 - k; X.strokeStyle = 'rgba(255,240,170,' + a + ')'; X.lineWidth = 5 * K * (1 - k * .6); X.beginPath(); X.arc(p.x, p.y, r, Math.PI * 1.1, Math.PI * 1.9); X.stroke(); X.fillStyle = 'rgba(255,250,210,' + a + ')'; for (let i = 0; i < 5; i++) { const an = Math.PI * (1.15 + i * .17); X.beginPath(); X.arc(p.x + Math.cos(an) * r * 1.2, p.y + Math.sin(an) * r * 1.2, 2.2 * K, 0, 6.29); X.fill(); } }
      else if (f.k === 'btxt') { const p = P(f.x, f.y - 20 * k), a = k < .8 ? 1 : (1 - k) / .2; X.font = '900 ' + Math.round(17 * K) + 'px sans-serif'; X.textAlign = 'center'; X.lineWidth = 4 * K; X.strokeStyle = 'rgba(60,30,0,' + a + ')'; X.strokeText('결계가 막았다!', p.x, p.y); X.fillStyle = 'rgba(255,236,150,' + a + ')'; X.fillText('결계가 막았다!', p.x, p.y); }
      else if (f.k === 'redRing') { const e = f.e; if (!e.dead) { const p = P(e.x, e.y - 22), a = k < .8 ? 1 : (1 - k) / .2; X.strokeStyle = 'rgba(255,40,30,' + a + ')'; X.lineWidth = 3.5 * K; X.shadowColor = '#ff0000'; X.shadowBlur = 10 * K; X.beginPath(); X.ellipse(p.x, p.y, 22 * K, 30 * K, 0, 0, 6.29); X.stroke(); } }
      else if (f.k === 'xmark') { const p = P(f.x, f.y), r = 16 * K * (k < .15 ? 1.6 - 4 * k : 1), a = k < .8 ? 1 : (1 - k) / .2; X.strokeStyle = 'rgba(255,40,30,' + a + ')'; X.lineWidth = 6 * K; X.lineCap = 'round'; X.beginPath(); X.moveTo(p.x - r, p.y - r); X.lineTo(p.x + r, p.y + r); X.moveTo(p.x + r, p.y - r); X.lineTo(p.x - r, p.y + r); X.stroke(); }
      else if (f.k === 'xtxt') { const p = P(f.x, f.y), a = k < .8 ? 1 : (1 - k) / .2; X.font = '800 ' + Math.round(13 * K) + 'px sans-serif'; X.textAlign = 'center'; X.lineWidth = 4 * K; X.strokeStyle = 'rgba(40,0,0,' + a + ')'; X.strokeText('여기로 넘어왔어요', p.x, p.y); X.fillStyle = 'rgba(255,210,200,' + a + ')'; X.fillText('여기로 넘어왔어요', p.x, p.y); }
      else if (f.k === 'flinch') { const e = f.e; if (!e.dead) { const p = P(e.x, e.y - 26); X.strokeStyle = 'rgba(255,236,160,' + (1 - k) + ')'; X.lineWidth = 2.5 * K; X.beginPath(); X.arc(p.x + Math.sin(f.t * 60) * 2 * K, p.y, (10 + 16 * k) * K, 0, 6.29); X.stroke(); } }
      else if (f.k === 'dawn') { const g = X.createLinearGradient(0, 0, 0, Hd * .7); const a = Math.sin(k * Math.PI) * .5; g.addColorStop(0, 'rgba(255,196,120,' + a + ')'); g.addColorStop(.5, 'rgba(255,170,110,' + a * .35 + ')'); g.addColorStop(1, 'rgba(255,170,110,0)'); X.fillStyle = g; X.fillRect(0, 0, Wd, Hd * .7); }
      else if (f.k === 'pillar') { const p = P(f.x, f.y), a = k < .15 ? k / .15 : 1 - (k - .15) / .85, w = (f.big ? 90 : 34) * K * (1 - k * .5), h = (f.big ? 900 : 260) * K; const g = X.createLinearGradient(0, p.y - h, 0, p.y); g.addColorStop(0, 'rgba(255,240,170,0)'); g.addColorStop(1, 'rgba(255,240,170,' + a * .85 + ')'); X.fillStyle = g; X.fillRect(p.x - w / 2, p.y - h, w, h); X.fillStyle = 'rgba(255,255,230,' + a * .9 + ')'; X.fillRect(p.x - w * .12, p.y - h, w * .24, h); }
      else if (f.k === 'dust') { const p = P(f.x, f.y + 18); for (let i = 0; i < 9; i++) { const an = i * .7 + 1, r = (8 + 38 * Math.sqrt(k)) * K; X.fillStyle = 'rgba(196,178,140,' + (.6 * (1 - k)) + ')'; X.beginPath(); X.arc(p.x + Math.cos(an) * r, p.y + Math.sin(an) * r * .4 - 10 * k * K, (7 + 9 * k) * K, 0, 6.29); X.fill(); } }
      else if (f.k === 'bounce') { /* 자석처럼 붙는 '딸깍': 테두리가 조여들며 튕김 */ const p = P(f.x, f.y), s = 1 + .18 * Math.sin(Math.min(1, k * 1.6) * Math.PI) * (1 - k), hw = f.w * 30 * K * s + 3 * K, hh = f.h * 30 * K * s + 3 * K; X.strokeStyle = 'rgba(255,250,220,' + (1 - k) + ')'; X.lineWidth = 3 * K; X.strokeRect(p.x - hw, p.y - hh, hw * 2, hh * 2); }
      else if (f.k === 'ropeFx') { const A = P(f.ax, f.ay), B = P(f.bx, f.by), dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, amp = 12 * K * (1 - k) * Math.sin(f.t * 45);
        X.strokeStyle = 'rgba(255,236,150,' + (1 - k) + ')'; X.lineWidth = 3 * K; X.beginPath(); X.moveTo(A.x, A.y); X.quadraticCurveTo((A.x + B.x) / 2 + nx * amp, (A.y + B.y) / 2 + ny * amp, B.x, B.y); X.stroke();
        X.fillStyle = 'rgba(255,250,200,' + (1 - k) + ')'; for (let i = 0; i < 8; i++) { const u = (i + .5) / 8, r = (2 + 2 * Math.sin(i * 2 + f.t * 20)) * K; X.beginPath(); X.arc(A.x + dx * u + nx * (10 * K * k) * (i % 2 ? 1 : -1), A.y + dy * u + ny * (10 * K * k) * (i % 2 ? 1 : -1), Math.max(.5, r), 0, 6.29); X.fill(); } }
      X.restore(); }
    fxs = out; try { X.save(); f3draw(X, K, G3); X.restore(); } catch (e) {}
    if (drag) { const A = P(drag.ax, drag.ay), B = P(drag.bx, drag.by), dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, w = drag.snap ? 0 : 9 * K;
      X.save(); X.lineCap = 'round'; X.strokeStyle = drag.snap ? 'rgba(255,240,160,.95)' : 'rgba(255,226,140,.8)'; X.lineWidth = (drag.snap ? 4 : 2.5) * K; X.beginPath(); X.moveTo(A.x, A.y);
      for (let i = 1; i <= 16; i++) { const u = i / 16, wob = Math.sin(u * Math.PI) * Math.sin(t / 70 + u * 9) * w; X.lineTo(A.x + dx * u + nx * wob, A.y + dy * u + ny * wob); } X.stroke();
      if (drag.snap) { X.strokeStyle = 'rgba(255,250,210,' + (.6 + .4 * Math.sin(t / 60)) + ')'; X.lineWidth = 3 * K; X.beginPath(); X.arc(B.x, B.y, 16 * K, 0, 6.29); X.stroke(); } X.restore(); } }

  /* FUN6-3: '이걸로 할래요'(#sgCardGo)는 나타난 뒤 0.6초 못 누름, 결과 화면(#s-result)은 뜬 뒤 1.2초 손 입력 막기 */
  let cgVis = false, resOn = false, lastOver = 0, cardOv = false;
  function uiGuards() { const cg = document.getElementById('sgCardGo'); const v = !!(cg && cg.style.display !== 'none' && cg.offsetParent); if (v && !cgVis) { cg.style.pointerEvents = 'none'; cg.style.opacity = '.45'; setTimeout(() => { cg.style.pointerEvents = ''; cg.style.opacity = ''; }, 600); } cgVis = v;
    /* FUN7-4: 새벽 카드 창이 '보이는 순간'부터 1.5초 카드·단추 모두 반투명·무시 */ const G0 = GG(), ov = document.getElementById('sgOv'), cv0 = !!(G0 && G0.phase === 'card' && ov && ov.offsetParent); if (cv0 && !cardOv) { inGuard(1500); const bx = document.getElementById('sgBox'); if (bx) { bx.style.transition = 'opacity .2s'; bx.style.opacity = '.5'; setTimeout(() => { bx.style.opacity = ''; }, 1500); } } cardOv = cv0;
    const rs = document.getElementById('s-result'), on = !!(rs && rs.classList.contains('on')); if (on && !resOn && now() - lastOver < 20000) inGuard(1200); resOn = on; }
  let busy = false, fr = 0, vis = false;
  function loop() { requestAnimationFrame(loop); if (busy) return; busy = true; const t = now(); fr++;
    try { const G = GG(); if (fr % 30 === 1) hook();
      if (fr % 3 === 0) uiGuards(); if (G && G.over) lastOver = now();
      if (G && G.st && !SIM()) { if (fr % 15 === 1 || !L) vis = ensure(); poll(G); if (vis) { if (fr % 15 === 2) { rhythm(G, t); rushScan(G); rushDraw(G); chalDraw(G); } else if (R.rush && R.rush.length) rushBeat(G); const dg = ropeDrag(G); draw(t, dg); } }
      else if (X && drawn) { X.clearRect(0, 0, L.width, L.height); drawn = false; fxs = []; L.style.display = 'none'; }
      if (edge && edgeT && t > edgeT) { edge.style.opacity = '0'; edgeT = 0; } } catch (e) { if (window.__sgfDbg) console.warn('sgf', e); }
    busy = false; }
  window.SGF = { on, renderLog, R: () => R, rec: () => rec, play, toast, slow, ver: 'FEEL3-3' };
  requestAnimationFrame(loop);
})();
