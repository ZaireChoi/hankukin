/* ASCEND v4.05 — HANGAR (격납고): the frame screen rebuilt like a console mech game garage (user 2026-11-24:
   "clicking a frame in the hangar does not change the one on top, clicks are slow, the screens look amateur").
   Layout: roster on the left (grade stripe, rank licence, in-service tag) · the frame itself in the middle on a lit bay
   (slow turntable, drag to turn, idle animation) · spec sheet on the right (grade, role, bars, Q/E/R kit, marks) ·
   actions: Sortie with this frame / Paint & marks / Equipment.
   Clicking a frame applies it at once and swaps only the model and the sheet - no full-page redraw.
   Opens from the lobby dock "격납고" button (the old equipment page stays one click away). Wraps once: window.__hkGarage. */
(function () {
  'use strict';
  var A = function () { return window.__A; };
  var EN = function () { return typeof LANG !== 'undefined' && LANG === 'en'; };
  var L2 = function (k, e) { return EN() ? e : k; };
  var tx2 = function (o) { return o ? (EN() ? o.en : o.ko) || o.ko : ''; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); };
  var RK = [0, 2, 4, 7, 10, 15];
  /* frames that borrow another model get the same recolour the battle uses (AX-00: white and black) */
  var GREY = {};
  var paintAs = function (k, i) { try { var m = A().MECHS[k]; if (!m || !m.tint || !window.__axGrey) return; i.obj.traverse(function (o) { if (!o.isMesh || !o.material || o.userData.keep) return; var mat = o.material.clone(); if (mat.map) { var src = mat.map; var gt = GREY[src.uuid] || (GREY[src.uuid] = window.__axGrey(src)); if (gt) { mat.map = gt; mat.color.setScalar(1); } } if (mat.emissive) mat.emissive.multiplyScalar(.4); mat.needsUpdate = true; o.material = mat; }); } catch (e) {} };
  var mkey = function (k) { try { var m = A().MECHS[k]; return (m && m.mdl) || k; } catch (e) { return k; } };   /* some frames reuse another model file (AX-00 = mech3 model, darker) */ // rank licence per grade (rank = level / 3)
  var rankOf = function (r) { return Math.floor((r.lv || 1) / 3); };
  var rkName = function (i) { try { return rankName(i); } catch (e) { return 'R' + i; } };
  var css = function () {
    if (document.getElementById('grCss')) return; var s = document.createElement('style'); s.id = 'grCss';
    s.textContent = '#garage{position:fixed;inset:0;z-index:9300;color:#e8eef7;font-family:"Noto Sans KR",sans-serif;overflow:hidden;background:#05080f}' +
      '#garage .bg{position:absolute;inset:-20px;background:url(bg/hangar.jpg) center/cover;filter:blur(7px) brightness(.32) saturate(.8);transform:scale(1.05)}' +
      '#garage .vg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 58%,rgba(10,20,40,0) 0%,rgba(4,7,14,.55) 55%,rgba(2,4,8,.95) 100%),linear-gradient(180deg,rgba(2,4,8,.7),transparent 18%,transparent 78%,rgba(2,4,8,.9))}' +
      '#garage .scan{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(255,255,255,.018) 0 1px,transparent 1px 3px)}' +
      '#garage .top{position:absolute;left:0;right:0;top:0;height:64px;display:flex;align-items:center;gap:14px;padding:0 26px;z-index:3}' +
      '#garage .ttl{display:flex;flex-direction:column;line-height:1}#garage .ttl small{font:600 11px Rajdhani,sans-serif;letter-spacing:.42em;color:#ffd166;opacity:.9}#garage .ttl b{font:800 24px "Noto Sans KR";letter-spacing:.04em}' +
      '#garage .chip{padding:6px 12px;border:1px solid rgba(255,255,255,.14);background:rgba(8,12,22,.6);clip-path:polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px);font:700 13px Rajdhani,"Noto Sans KR";letter-spacing:.04em}' +
      '#garage .x{all:unset;cursor:pointer;width:40px;height:40px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.2);clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px);background:rgba(8,12,22,.6)}' +
      '#garage .roster{position:absolute;left:22px;top:84px;bottom:22px;width:268px;overflow:auto;z-index:3;padding-right:4px}' +
      '#garage .sec{font:700 11px Rajdhani,"Noto Sans KR";letter-spacing:.3em;color:#8fb2d6;margin:4px 0 8px;display:flex;align-items:center;gap:8px}#garage .sec:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(143,178,214,.4),transparent)}' +
      '#garage .fc{position:relative;display:flex;gap:10px;align-items:center;padding:8px 10px 8px 14px;margin-bottom:8px;cursor:pointer;background:linear-gradient(90deg,rgba(14,22,38,.85),rgba(10,16,28,.6));border:1px solid rgba(255,255,255,.07);clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,0 100%);transition:transform .12s,background .12s}' +
      '#garage .fc:hover{transform:translateX(3px);background:linear-gradient(90deg,rgba(24,36,60,.9),rgba(12,20,34,.7))}#garage .fc:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--g)}' +
      '#garage .fc.on{background:linear-gradient(90deg,rgba(255,209,102,.16),rgba(12,20,34,.7));border-color:rgba(255,209,102,.55)}#garage .fc img{width:52px;height:52px;object-fit:cover;border-radius:4px;background:#0a1020}' +
      '#garage .fc b{display:block;font-size:13px}#garage .fc small{display:block;font-size:11px;opacity:.75}#garage .fc .tag{position:absolute;right:8px;top:6px;font:700 10px Rajdhani,"Noto Sans KR";padding:1px 6px;border:1px solid currentColor;letter-spacing:.06em}' +
      '#garage .lock{filter:grayscale(.7);opacity:.75}' +
      '#garage canvas{position:absolute;left:290px;right:360px;top:64px;bottom:120px;z-index:2;cursor:grab;width:calc(100% - 650px);height:calc(100% - 184px)}' +
      '#garage .pose{position:absolute;left:290px;right:360px;top:72px;z-index:4;display:flex;justify-content:center;gap:6px;flex-wrap:wrap}#garage .pose button{all:unset;cursor:pointer;padding:6px 14px;font:700 12px "Noto Sans KR";border:1px solid rgba(255,255,255,.18);background:rgba(8,12,22,.6);clip-path:polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)}#garage .pose button.on{background:rgba(255,209,102,.2);border-color:#ffd166;color:#ffd166}' +
      '#garage .name{position:absolute;left:290px;right:360px;bottom:28px;z-index:3;text-align:center;pointer-events:none}#garage .name .gd{font:700 12px Rajdhani,"Noto Sans KR";letter-spacing:.35em}#garage .name b{display:block;font:800 34px Rajdhani,"Noto Sans KR";letter-spacing:.03em;text-shadow:0 2px 18px rgba(0,0,0,.8)}#garage .name .nick{font-size:13px;color:#ffd166;letter-spacing:.08em}' +
      '#garage .sheet{position:absolute;right:22px;top:84px;bottom:22px;width:330px;z-index:3;display:flex;flex-direction:column;gap:10px;overflow:auto}' +
      '#garage .pn{background:linear-gradient(180deg,rgba(12,18,32,.88),rgba(8,12,22,.78));border:1px solid rgba(255,255,255,.08);padding:14px 16px;clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px)}' +
      '#garage .bar{display:grid;grid-template-columns:62px 1fr 44px;align-items:center;gap:8px;margin:7px 0;font-size:12px}#garage .bar i{display:block;height:6px;background:rgba(255,255,255,.08);position:relative}#garage .bar i em{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#5ab4ff,#bff0ff)}#garage .bar span{text-align:right;font:700 13px Rajdhani}' +
      '#garage .seg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;background:rgba(8,12,22,.8);border:1px solid rgba(255,255,255,.08)}#garage .seg button{all:unset;cursor:pointer;text-align:center;padding:8px 4px;font:800 13px "Noto Sans KR";letter-spacing:.04em;color:#9fb4d8}#garage .seg button.on{background:linear-gradient(180deg,rgba(125,249,255,.22),rgba(125,249,255,.06));color:#fff;box-shadow:inset 0 -2px 0 #7df9ff}' +
      '#garage .more{margin-top:8px;font-size:12px;line-height:1.5;opacity:.85}#garage .more summary{cursor:pointer;color:#7df9ff;font-weight:700;list-style:none}#garage .more summary::-webkit-details-marker{display:none}#garage .more[open] summary{margin-bottom:4px}' +
      '#garage .sk{display:flex;gap:10px;align-items:center;margin:6px 0;font-size:13px}#garage .sk kbd{min-width:26px;height:26px;display:grid;place-items:center;font:800 13px Rajdhani;border:1px solid rgba(255,209,102,.6);color:#ffd166;background:rgba(255,209,102,.08)}' +
      '#garage .act{display:grid;gap:8px;margin-top:auto}#garage .act button{all:unset;cursor:pointer;text-align:center;padding:12px 10px;font:800 15px "Noto Sans KR";letter-spacing:.04em;clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px)}' +
      '#garage .act .go{background:linear-gradient(180deg,#ffe08a,#e6a93a);color:#141008}#garage .act .sub{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14)}#garage .act .row{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
      '#garage .bpc{all:unset;cursor:pointer;padding:6px 12px;border:1px solid rgba(127,200,255,.55);background:rgba(20,60,120,.45);color:#cfe8ff;clip-path:polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px);font:700 13px Rajdhani,"Noto Sans KR";letter-spacing:.04em;animation:bpg 2.4s ease-in-out infinite}@keyframes bpg{50%{box-shadow:0 0 14px rgba(127,200,255,.55);background:rgba(30,80,150,.6)}}' +
      '#grBp{position:absolute;inset:0;z-index:10;display:grid;place-items:center;background:rgba(2,6,14,.7)}#grBp .pp{position:relative;width:min(1180px,96vw);height:min(720px,90vh);background:#0b3570;background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(rgba(255,255,255,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.13) 1px,transparent 1px);background-size:20px 20px,20px 20px,100px 100px,100px 100px;box-shadow:0 0 0 1px rgba(255,255,255,.25),0 30px 80px rgba(0,0,0,.6);overflow:hidden;font-family:"Noto Sans KR";color:#eaf4ff}' +
      '#grBp .frame{position:absolute;inset:14px;border:2px solid rgba(234,244,255,.75);pointer-events:none}#grBp .frame:after{content:"";position:absolute;inset:6px;border:1px solid rgba(234,244,255,.35)}#grBp canvas{position:absolute;left:24%;right:24%;top:40px;bottom:40px;width:52%;height:calc(100% - 80px)}#grBp .mk span{position:absolute;transform:translate(-50%,-50%);width:22px;height:22px;border-radius:50%;border:2px solid #ffd166;background:rgba(11,53,112,.85);color:#ffd166;font:800 12px Rajdhani;display:grid;place-items:center;pointer-events:none}' +
      '#grBp .hd{position:absolute;left:36px;top:30px}#grBp .hd small{font:700 11px Rajdhani;letter-spacing:.35em;opacity:.8}#grBp .hd b{display:block;font:800 28px Rajdhani,"Noto Sans KR";margin:4px 0}#grBp .hd span{font-size:13px}#grBp .parts{position:absolute;left:36px;top:150px;width:22%}#grBp .parts div{display:flex;gap:8px;align-items:center;margin:9px 0;font-size:13px;border-bottom:1px dashed rgba(234,244,255,.3);padding-bottom:6px}#grBp .parts i{font-style:normal;width:20px;height:20px;border-radius:50%;border:2px solid #ffd166;color:#ffd166;display:grid;place-items:center;font:800 11px Rajdhani;flex:0 0 auto}' +
      '#grBp .dim{position:absolute;left:23%;top:60px;bottom:60px;width:30px}#grBp .dim i{position:absolute;left:14px;top:0;bottom:0;border-left:1px solid #eaf4ff}#grBp .dim i:before,#grBp .dim i:after{content:"";position:absolute;left:-8px;width:16px;border-top:1px solid #eaf4ff}#grBp .dim i:before{top:0}#grBp .dim i:after{bottom:0}#grBp .dim span{position:absolute;left:-6px;top:50%;transform:rotate(-90deg) translate(0,-50%);transform-origin:left;white-space:nowrap;font:700 12px Rajdhani,"Noto Sans KR";background:#0b3570;padding:0 6px}' +
      '#grBp .tb{position:absolute;right:30px;bottom:30px;width:330px;display:grid;grid-template-columns:1fr 1fr;border:1.5px solid rgba(234,244,255,.8);background:rgba(11,53,112,.9)}#grBp .tb div{padding:6px 8px;border:.5px solid rgba(234,244,255,.45)}#grBp .tb small{display:block;font-size:10px;opacity:.75}#grBp .tb b{font:700 13px Rajdhani,"Noto Sans KR"}' +
      '#grBp .dec{position:absolute;right:30px;top:30px;width:300px;display:flex;flex-direction:column;gap:3px}#grBp .dec small{font:700 10.5px Rajdhani,"Noto Sans KR";letter-spacing:.25em;opacity:.85}#grBp .dec b{font:800 24px Rajdhani}#grBp .dec span{font-size:12px;opacity:.85}#grBp .dec .bar{height:8px;border:1px solid rgba(234,244,255,.6);margin-top:6px}#grBp .dec .bar em{display:block;height:100%;background:linear-gradient(90deg,#7fd8ff,#ffffff)}' +
      '#grBp .vw{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);display:flex;gap:6px}#grBp .vw button{all:unset;cursor:pointer;padding:5px 14px;border:1px solid rgba(234,244,255,.6);font:700 12px "Noto Sans KR"}#grBp .vw button.on{background:#eaf4ff;color:#0b3570}#grBp .x{all:unset;cursor:pointer;position:absolute;right:30px;top:-2px;margin-top:0;width:34px;height:34px;display:none}' +
      '@media(max-width:900px){#grBp canvas{left:0;right:0;width:100%}#grBp .parts,#grBp .dim{display:none}#grBp .tb{width:auto;left:20px;right:20px;grid-template-columns:1fr 1fr 1fr}#grBp .dec{left:20px;right:20px;width:auto;top:100px}}' +
      '@media(max-width:900px){#garage .top{height:48px;padding:0 12px}#garage .roster{width:150px;left:8px;top:56px;bottom:8px}#garage .fc img{display:none}#garage canvas{left:160px;right:250px;width:calc(100% - 410px);top:52px;bottom:56px;height:calc(100% - 108px)}#garage .pose{left:160px;right:250px;top:54px;bottom:auto}#garage .name{left:160px;right:250px;bottom:6px}#garage .name b{font-size:20px}#garage .name .gd{font-size:10px;letter-spacing:.2em}#garage .sheet{left:auto;right:8px;top:56px;bottom:8px;width:240px;height:auto;overflow:auto;font-size:12px}#garage .pn{padding:10px 12px}}@media(max-width:600px){#garage .roster{width:104px}#garage .fc b{font-size:11px}#garage canvas{left:110px;right:170px;width:calc(100% - 280px)}#garage .pose,#garage .name{left:110px;right:170px}#garage .sheet{width:164px}}   /* v4.11 (user): on phones the spec sheet sits on the right, the frame stays visible in the middle */';
    document.head.appendChild(s);
  };
  // ------------------------------------------------------------------ 3D bay
  var V = { r: null, s: null, c: null, m: null, mixer: null, key: '', yaw: 0, drag: null, run: false, cv: null, t0: 0, pose: 'still', jet: null, tf: 0, tfDir: 0 };
  var FRONT = Math.PI;   /* measured: the game models' wraps face -z here, so turn them half a turn to face the camera */ window.__grV = V;   /* game models face +x; the hangar camera looks from +z */
  var bay = function (cv) {
    var T = window.THREE; if (!T) return false;
    if (!V.r || V.cv !== cv || V.r.__dead) {
      try { if (V.r) V.r.dispose(); } catch (e) {}
      V.cv = cv; V.r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); V.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); V.r.outputColorSpace = T.SRGBColorSpace; V.r.toneMapping = T.ACESFilmicToneMapping; V.r.toneMappingExposure = .95;
      V.s = new T.Scene(); V.s.add(new T.HemisphereLight(0xbcd4ff, 0x1a1410, 1.4)); try { var X = window.__TX; if (X && X.RoomEnvironment) V.s.environment = new T.PMREMGenerator(V.r).fromScene(new X.RoomEnvironment(), .04).texture; V.s.environmentIntensity = .35; } catch (e) {}
      var key = new T.SpotLight(0xffffff, 260, 0, .5, .7, 1.4); key.position.set(0, 22, 8); key.target.position.set(0, 3, 0); V.s.add(key); V.s.add(key.target);
      var rim = new T.DirectionalLight(0x6fd8ff, 1.6); rim.position.set(-8, 6, -8); V.s.add(rim); var warm = new T.DirectionalLight(0xffb36b, 1.1); warm.position.set(8, 4, 4); V.s.add(warm);
      // platform: dark hex deck with a thin lit edge and hazard ring
      var deck = new T.Mesh(new T.CylinderGeometry(4.6, 4.9, .35, 6), new T.MeshStandardMaterial({ color: 0x1a2230, metalness: .8, roughness: .35 })); deck.position.y = -.18; V.s.add(deck);
      var edge = new T.Mesh(new T.TorusGeometry(4.75, .035, 6, 6), new T.MeshBasicMaterial({ color: 0x7fe8ff })); edge.rotation.x = Math.PI / 2; edge.rotation.z = Math.PI / 6; edge.position.y = .01; V.s.add(edge);
      var cone = new T.Mesh(new T.ConeGeometry(4.2, 16, 32, 1, true), new T.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: .05, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })); cone.position.y = 8; V.s.add(cone);
      V.c = new T.PerspectiveCamera(30, 1, .1, 200);
      cv.addEventListener('pointerdown', function (e) { V.drag = { x: e.clientX, y: V.yaw }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
      cv.addEventListener('pointermove', function (e) { if (V.drag) { V.yaw = V.drag.y + (e.clientX - V.drag.x) * .01; V.touched = performance.now(); } });   /* free turn by hand - the back can be seen only when the player turns it */
      cv.addEventListener('pointerup', function () { V.drag = null; cv.style.cursor = 'grab'; });
    }
    if (!V.run) { V.run = true; var last = performance.now(); var loop = function () { if (!document.getElementById('garage')) { V.run = false; return; } var n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n; if (!V.drag) { V.free = (V.free || 0) + dt; var idle = performance.now() - (V.touched || 0) > 4000; if (idle) { var tgtY = V.pose === 'walk' ? .15 : (Math.sin(V.free * .22) * .3 + .25); V.yaw = Math.atan2(Math.sin(V.yaw), Math.cos(V.yaw)); V.yaw += (tgtY - V.yaw) * Math.min(1, dt * 1.2); } }   /* 4 s after the hand lets go it turns back to face the camera */ var w = cv.clientWidth, h = cv.clientHeight; if (w && h && (cv.width !== Math.round(w * V.r.getPixelRatio()) || cv.height !== Math.round(h * V.r.getPixelRatio()))) { V.r.setSize(w, h, false); V.c.aspect = w / h; V.c.updateProjectionMatrix(); } if (V.m) V.m.wrap.rotation.y = (V.face != null ? -V.face : FRONT) + V.yaw; if (V.jet) V.jet.wrap.rotation.y = FRONT + V.yaw; if (V.mixer && V.pose === 'walk') { V.mixer.update(dt); if (V.hips) { V.hips.position.x = V.h0.x; V.hips.position.z = V.h0.z; } }   /* walk in place: cancel the clip's root motion */ tfTick(dt); var fh = (V.tf > .5 ? 7.6 * ((window.__tf3 && window.__tf3.SCALE && window.__tf3.SCALE[V.key]) || 1) * (window.__tf3 && window.__tf3.SKY && window.__tf3.SKY[V.key] && V.tf < .95 ? 1.5 : 1) : (V.fitH || 7.6)), cd = fh * 2.55 + 4, ly = fh * .5, cy = fh * .62 + .6;
      /* v4.52 (user: in "Transform" view the jet sat too high / too big and was cut off): in flight form the camera fits the jet's real box
         in both height AND width for the current panel shape (the long jet used to overflow a narrow bay), and centres on it */
      if (V.tf > .5) { var J = (V.e && V.e._jet && V.e._jet.grp && V.e._jet.grp.visible) ? V.e._jet.grp : (V.jet && V.jet.wrap.visible ? V.jet.wrap : null);
        if (J && ((V.fitN = (V.fitN || 0) + 1) % 8 === 1 || !V.jb)) { try { var T3 = window.THREE, bb = new T3.Box3().setFromObject(J); if (isFinite(bb.min.y) && bb.max.y > bb.min.y) V.jb = { y0: bb.min.y, y1: bb.max.y, r: Math.max(Math.abs(bb.min.x), Math.abs(bb.max.x), Math.abs(bb.min.z), Math.abs(bb.max.z)) }; } catch (e) { } }
        if (J && V.jb) { var hH = (V.jb.y1 - V.jb.y0) / 2 + .6, mid = (V.jb.y0 + V.jb.y1) / 2, tv = Math.tan(V.c.fov * Math.PI / 360), asp = Math.max(.4, V.c.aspect || 1), dV = hH * 1.35 / tv, dW = (V.jb.r * 1.12) / (tv * asp); cd = Math.max(dV, dW) + V.jb.r * .4 + 2; ly = mid - .3; cy = mid + Math.min(2.2, cd * .12); } }
      else V.jb = null;
      V.cd = (V.cd || cd) + (cd - (V.cd || cd)) * Math.min(1, dt * 4); V.ly = (V.ly == null ? ly : V.ly + (ly - V.ly) * Math.min(1, dt * 4)); V.cy = (V.cy == null ? cy : V.cy + (cy - V.cy) * Math.min(1, dt * 4)); V.c.position.set(0, V.cy, V.cd); V.c.lookAt(0, V.ly, 0); V.r.render(V.s, V.c); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
    return true;
  };
  var showModel = function (k) {
    var T = window.THREE; if (!V.s || !T) return; if (V.key === k && V.m) return; V.key = k;
    if (V.m) { V.s.remove(V.m.wrap); V.m = null; V.mixer = null; } if (V.jet) { V.s.remove(V.jet.wrap); V.jet = null; } if (V.e && V.e._jet && V.e._jet.grp.parent) V.e._jet.grp.parent.remove(V.e._jet.grp); V.e = null; V.useEng = true; V.tf = 0; V.tfDir = 0; V.pose = 'still'; poseBtns(); try { var tb = document.querySelector('#garage .pose button[data-p="tf"]'); if (tb) tb.style.display = jetOf(k) ? '' : 'none'; } catch (e) {}
    var tries = 0; var put = function () { if (V.key !== k) return; var i = null; try { i = mdlInstance(mkey(k), 0, 7.6, 'h'); } catch (e) {} if (!i) { if (++tries < 60) setTimeout(put, 150); return; } V.m = i; V.s.add(i.wrap); paintAs(k, i); custPaint(k, i); V.base = i.wrap.scale.x; frameModel(i);
      /* v4.06 (user): no idle sway in the hangar - the frame stands still (one held pose, chosen per window.__grPose: 'bind' = model pose, 'idle' = first idle frame) */
      try { var c = mdlGet(mkey(k)); if (c && c.g && c.g.animations && c.g.animations.length) { var wk = c.g.animations.find(function (a) { return /walk/i.test(a.name); }); V.rest = []; i.obj.traverse(function (o) { if (o.isBone) V.rest.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]); });   /* rest pose snapshot (skeleton.pose() rebuilt bones from the baked inverse-bind matrices and blew the model up) */
          if (wk) { V.hips = null; i.obj.traverse(function (o) { if (!V.hips && o.isBone && /hips/i.test(o.name)) V.hips = o; }); if (V.hips) V.h0 = V.hips.position.clone(); V.mixer = new T.AnimationMixer(i.obj); V.walkA = V.mixer.clipAction(wk); V.walkA.play(); V.mixer.setTime(0); if (V.pose !== 'walk') { V.mixer.stopAllAction(); restPose(); } } } } catch (e) {}
      try { var r = A().R(), pk = r.psel && r.psel[k]; if (pk && typeof custMat === 'function') {} } catch (e) {} };
    put();
  };
  // ------------------------------------------------------------------ v4.08: pose bar - still / walk / transform
  var JETM = { mech3: 'saberjet', mech4: 'mech4_jet', m_sky: 'm_sky_jet', m_striker: 'm_striker_jet', m_titan: 'm_titan_jet', m_ranger: 'm_ranger_jet', m_artillery: 'm_artillery_jet', m_wizard: 'm_wizard_jet', m_phantom: 'm_phantom_jet', m_samurai: 'm_samurai_jet', m_origin: 'm_origin_jet', m_guardian: 'm_wizard_jet', mech_leg: 'm_origin_jet' };
  /* v4.08: each new frame's OWN transform form (33 designed earlier, now compressed into models/<frame>_alt.glb); ground forms sit on the deck */
  var ALT = 'fed_myth_libertas alp_myth_genesis alp_hero_glyph alp_hero_oracle alp_hero_seeker alp_leg_solaris alp_hero_prism alp_leg_aeon fed_hero_atlas fed_hero_mortar fed_leg_tempest fed_leg_orion fed_leg_astra fed_hero_bastion fed_hero_longshot omg_leg_nocturne omg_hero_venom omg_myth_eclipse omg_hero_wraith omg_hero_crusher omg_hero_hive omg_leg_warlord emp_myth_sol emp_leg_aurelian emp_mp_assault emp_mp_heavy emp_mp_artillery emp_hero_archer emp_hero_inquisitor emp_hero_herald emp_leg_gravis emp_leg_valerian emp_hero_lancer'.split(' ');
  var GROUND = 'fed_hero_mortar fed_leg_astra fed_hero_bastion omg_leg_nocturne omg_hero_venom omg_hero_crusher omg_hero_hive emp_leg_aurelian emp_mp_assault emp_mp_heavy emp_mp_artillery emp_hero_inquisitor emp_leg_gravis alp_hero_prism'.split(' ');
  var JSPEC = {}; ALT.forEach(function (k) { JSPEC[k] = k + '_alt'; });
  var jetOf = function (k) { if (JSPEC[k]) return JSPEC[k]; var mk = mkey(k); if (JETM[mk]) return JETM[mk]; var nm = (window.__NEWMECH || {})[k]; if (nm && JETM[nm] && nm !== 'mech_leg') return JETM[nm]; return null; };   /* null = no transform form for this frame: the button is hidden */
  /* v4.08: every model faces the camera (its own head direction is measured, models differ) and the camera pulls back to fit the whole frame */
  var frameModel = function (i) { var T = window.THREE; V.face = 0; V.fitH = 7.6; try { i.wrap.rotation.set(0, 0, 0); i.wrap.updateMatrixWorld(true); var hd = null, hf = null, ft = null, ft2 = null; i.obj.traverse(function (o) { if (!o.isBone) return; if (o.name === 'Head') hd = o; else if (o.name === 'headfront') hf = o; else if (o.name === 'LeftFoot') ft = o; else if (o.name === 'RightFoot') ft2 = o; });
      var a = new T.Vector3(), b = new T.Vector3(); if (hd && hf) { hd.getWorldPosition(a); hf.getWorldPosition(b); var dx = b.x - a.x, dz = b.z - a.z; if (Math.hypot(dx, dz) > 1e-4) V.face = Math.atan2(dx, dz); }
      if (hd && ft) { hd.getWorldPosition(a); ft.getWorldPosition(b); V.fitH = Math.max(3, (a.y - b.y) * 1.25 + 1); } else { var bb = new T.Box3().setFromObject(i.wrap); if (isFinite(bb.max.y)) V.fitH = Math.max(3, Math.min(14, bb.max.y - bb.min.y)); } } catch (e) {} };
  var custPaint = function (k, i) { try { var r = A().R(); if (r.mech !== k) return; var cg = A().custGet, cm = A().custMat, T = window.THREE; if (!cg || !cm) return; var c = cg(); if (!c || c.orig) return; i.obj.traverse(function (o) { if (!o.isMesh || !o.material || o.userData.keep) return; o.material = cm(o.material, c, T); }); } catch (e) {} };
  var restPose = function () { (V.rest || []).forEach(function (r) { r[0].position.copy(r[1]); r[0].quaternion.copy(r[2]); r[0].scale.copy(r[3]); }); };
  var poseBtns = function () { var b = document.querySelector('#garage .pose'); if (!b) return; b.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.dataset.p === (V.tfDir > 0 || V.tf > .5 ? 'tf' : V.pose)); }); };
  var setPose = function (p) {
    var T = window.THREE; if (!V.m) return;
    if (p === 'tf') { if (V.tf > .5 || V.tfDir > 0) { V.tfDir = -1; } else { V.tfDir = 1; V.pose = 'still'; V.useEng = true; restPose(); if (V.mixer) V.mixer.stopAllAction(); if (!V.jet && !(window.__tfPose && V.m && V.m.obj && (function(){var h=false;V.m.obj.traverse(function(o){if(o.isBone&&o.name==='Hips')h=true;});return h;})())) { var jk = jetOf(V.key), tries = 0; if (!jk) { V.tfDir = 0; return; } var put = function () { var j = null; try { j = mdlInstance(jk, 0, /_alt$/.test(jk) ? 8.5 : 6.5, 'l'); } catch (e) {} if (!j) { try { mdlGet(jk); } catch (e) {} if (++tries < 60) { setTimeout(put, 150); return; } V.tfDir = -1; return; } V.jet = j; V.jetY = GROUND.indexOf(V.key) >= 0 ? 0 : 4.2; j.wrap.scale.setScalar(.001); j.wrap.position.y = V.jetY; V.s.add(j.wrap); paintAs(V.key, j); custPaint(V.key, j); }; put(); } } }
    else { if (V.tf > .02) V.tfDir = -1; V.pose = p; if (V.mixer) { if (p === 'walk') { V.mixer.stopAllAction(); V.walkA.reset().play(); } else { V.mixer.stopAllAction(); restPose(); } } }
    poseBtns();
  };
  /* v4.08 (user): the hangar uses the GAME's staged transform engine (lib/transform.js): crouch, legs fold into a tail, arms lock to the flanks,
     the body pitches forward, the jet's armour pieces launch from head / chest / arms / feet and lock in one after another, the robot
     tucks inside, ignition. Frames without a skeleton fall back to the simple swap below. */
  var engineTf = function () {
    if (!window.__tfPose || !V.m) return false; var T = window.THREE; var jk = jetOf(V.key); if (!jk) return false;
    if (!V.e || V.e.mdl !== V.m) { if (V.e && V.e._jet && V.e._jet.grp.parent) V.e._jet.grp.parent.remove(V.e._jet.grp); V.root = V.root || (function () { var o = new T.Object3D(); V.s.add(o); return o; })(); V.e = { mdl: V.m, root: V.root, fk: V.key }; V.u = { vx: 0, vy: 0, tf: { k: 0, mode: 'jet' } }; V.eng = null; }
    restPose(); var w = V.m.wrap; w.rotation.z = 0; w.rotation.x = 0; w.position.set(0, 0, 0); w.scale.setScalar(V.base || 1); w.visible = true; w.updateMatrixWorld(true);
    try { window.__tfPose(V.e, V.m, V.u, V.tf, { jk: jk, pk: mkey(V.key), H: 7.6, alt: 4.6 }); } catch (er) { window.__grTfErr = String(er).slice(0, 160); return false; }
    if (V.e._jet && !V.e._jet.__painted) { V.e._jet.__painted = 1; paintAs(V.key, { obj: V.e._jet.grp }); custPaint(V.key, { obj: V.e._jet.grp }); }
    if (V.e._jet) V.e._jet.grp.rotation.y = w.rotation.y;
    V.eng = !!V.e._jet; return true;
  };
  var tfTick = function (dt) {
    if (!V.m || (!V.tfDir && !V.tf)) return;
    if (V.tfDir) { var hero = window.__tf3 && window.__tf3.HERO[V.key]; V.tf = Math.max(0, Math.min(1, V.tf + V.tfDir * dt / (hero ? 5.2 : 3.4))); if (V.tf === 0 || V.tf === 1) V.tfDir = 0;
      /* showcase camera: while the parts move the bay turns the frame from a front three-quarter view to its side, like a film transformation shot */ if (performance.now() - (V.touched || 0) > 4000) { var sw = V.tf * V.tf * (3 - 2 * V.tf); V.yaw = .55 - 1.25 * sw; V.touched = 0; V.tfCam = 1; } }
    if (V.useEng !== false && engineTf()) { if (V.jet) V.jet.wrap.visible = false; if (V.flash) V.flash.visible = false; if (V.tf === 0 && V.e && V.e._jet) V.e._jet.grp.visible = false; poseBtns(); return; }
    V.useEng = false; var was = V.tf;
    var t = V.tf, e = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    var a = e(t / .55), b = e((t - .4) / .6);   // robot folds away 0-0.55, jet assembles 0.4-1
    V.m.wrap.scale.setScalar((V.base || 1) * Math.max(.001, 1 - a * .999)); V.m.wrap.position.y = a * 3.5; V.m.wrap.rotation.z = a * .6; V.m.wrap.visible = a < .995;
    if (V.jet) { var sc = Math.max(.001, b); V.jet.wrap.scale.setScalar(sc); V.jet.wrap.position.y = (V.jetY == null ? 4.2 : V.jetY) + (V.jetY ? Math.sin((V.free || 0) * 1.6) * .25 * b : 0); V.jet.wrap.rotation.z = (1 - b) * -1.2; V.jet.wrap.visible = b > .005; }
    if (V.flash) { V.flash.material.opacity = Math.max(0, Math.sin(Math.min(1, t / 1) * Math.PI)) * .55; V.flash.scale.setScalar(2 + t * 6); }
    else { var T = window.THREE; V.flash = new T.Sprite(new T.SpriteMaterial({ map: (function () { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(160,220,255,.5)'); g.addColorStop(1, 'rgba(160,220,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); V.flash.position.set(0, 4.2, 1); V.s.add(V.flash); }
    if ((was < .5) !== (V.tf < .5)) poseBtns();
  };
  // ------------------------------------------------------------------ sheet
  var kitRows = function (k) { var lk = window.__lsKit && window.__lsKit(k), pre = ''; if (lk) pre = '<div style="font:700 11px Rajdhani,\'Noto Sans KR\';letter-spacing:.12em;color:#ffd166;margin:2px 0 4px">' + L2('은하 원정 전투', 'EXPEDITION BATTLES') + '</div><div class="sk"><kbd>' + L2('무기', 'WPN') + '</kbd><span>' + esc(lk.w) + '</span></div><div class="sk"><kbd>E</kbd><span>' + esc(lk.e) + ' <small style="opacity:.6">' + lk.ecd + L2('초', 's') + '</small></span></div><div class="sk"><kbd>Q</kbd><span>' + esc(lk.q) + '</span></div><div class="sk"><kbd>R</kbd><span>' + L2('계열 기술', 'Element art') + '</span></div>' + (lk.pass ? '<details class="more"><summary>ⓘ ' + L2('특성', 'Trait') + '</summary>' + esc(lk.pass) + '</details>' : '') + '<details class="more"><summary>ⓘ ' + L2('진영전 · 온라인 기술', 'Faction / online kit') + '</summary>' + kitRows0(k) + '</details>'; return pre; };
  var kitRows0 = function (k) { var o = (window.__SK2KIT || {})[k] || {}, T2 = window.__SK2T || {}, out = ''; ['q', 'e', 'r'].forEach(function (s) { var id = o[s]; if (!id || !T2[id]) return; out += '<div class="sk"><kbd>' + s.toUpperCase() + '</kbd><span>' + esc(tx2(T2[id].n)) + '</span></div>'; }); if (!out) out = '<div class="sk"><kbd>Q</kbd><span>' + L2('손바닥 레이저', 'Palm laser') + '</span></div><div class="sk"><kbd>E</kbd><span>' + L2('빔 세이버', 'Beam saber') + '</span></div><div class="sk"><kbd>R</kbd><span>' + L2('군집 미사일', 'Missile swarm') + '</span></div>'; return out + '<div class="sk"><kbd>T</kbd><span>' + L2('절대 기술', 'Absolute art') + '</span></div>'; };
  var bar = function (lab, v, max) { var p = Math.max(4, Math.min(100, v / max * 100)); return '<div class="bar"><span style="text-align:left;font:500 12px \'Noto Sans KR\'">' + lab + '</span><i><em style="width:' + p.toFixed(0) + '%"></em></i><span>' + v.toFixed(2) + '</span></div>'; };
  var sheet = function (k) {
    var r = A().R(), M = A().MECHS, m = M[k] || {}, RAR = A().RAR, g = RAR[m.r || 0] || {}, fid = (r.fid || {})[k] || {}, lic = RK[m.r || 0] || 0, ok = !window.__licenceOn || rankOf(r) >= lic || m.r === 0 || k === 'mech3', met = rankOf(r) >= lic || m.r === 0 || k === 'mech3';
    var el = document.querySelector('#garage .sheet'); if (!el) return;
    var seg = V.seg || 'spec';
    el.innerHTML = '<div class="seg"><button data-s="spec">' + L2('제원', 'Specs') + '</button><button data-s="kit">' + L2('기술', 'Skills') + '</button><button data-s="crew">' + L2('안드로이드', 'Android') + '</button></div>' +
      '<div class="pn tabp" data-t="spec"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:15px;color:' + g.c + '">' + esc(tx2(g)) + '</b><span style="font-size:12px;opacity:.75">' + esc(tx2(m.ty)) + '</span></div>' +
      bar(L2('내구', 'Armor'), m.hp || 1, 1.6) + bar(L2('화력', 'Power'), m.dmg || 1, 1.6) + bar(L2('기동', 'Mobility'), m.spd || 1, 1.4) + bar(L2('재사용', 'Recharge'), 2 - (m.cd || 1), 1.3) +
      (met ? '' : '<div style="font-size:12px;margin-top:8px;color:#ffb38a">' + L2('운용 자격', 'Licence') + ': ' + rkName(lic) + ' ' + L2('이상', 'or above') + '</div>') + '</div>' +
      '<div class="pn tabp" data-t="kit">' + kitRows(k) + '</div><div class="pn tabp crewHost" data-t="crew"></div>' +
      '<div class="act"><button class="go" id="grGo">' + (r.mech === k ? L2('출격 기체로 지정됨', 'In service') : L2('이 기체로 출격', 'Sortie with this frame')) + '</button><div class="row"><button class="sub" id="grPaint">' + L2('도색·표식', 'Paint & marks') + '</button><button class="sub" id="grEq">' + L2('장비 정비', 'Equipment') + '</button></div><button class="sub" id="grLad">' + L2('기체 승급', 'Frame ladder') + '</button></div>';
    var segSet = function (s) { V.seg = s; el.querySelectorAll('.seg button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === s); }); el.querySelectorAll('.tabp').forEach(function (p) { p.style.display = p.dataset.t === s ? '' : 'none'; }); };
    el.querySelectorAll('.seg button').forEach(function (b) { b.onclick = function () { segSet(b.dataset.s); }; }); segSet(seg);
    var nm = document.querySelector('#garage .name'); if (nm) nm.innerHTML = '<div class="gd" style="color:' + g.c + '">' + esc(tx2(g)).toUpperCase() + ' · ' + esc(tx2(m.ty)) + '</div><b>' + esc(tx2(m.n)) + '</b><div class="nick">' + (fid.nm ? '「' + esc(fid.nm) + '」 ' : '') + (fid.em || '') + ' ' + (fid.no || '') + '</div>';
    el.querySelector('#grGo').onclick = function () { if (!ok) { try { toast(L2('운용 자격이 부족합니다: ' + rkName(lic) + ' 이상', 'Licence required: ' + rkName(lic)), 2600); } catch (e) {} return; } r.mech = k; A().saveP(); roster(); sheet(k); try { toast(L2('출격 기체: ', 'In service: ') + tx2(m.n), 1800); } catch (e) {} };
    el.querySelector('#grPaint').onclick = function () { try { if (window.__frameLadder) window.__frameLadder(); } catch (e) {} };
    el.querySelector('#grLad').onclick = function () { try { if (window.__frameLadder) window.__frameLadder(); } catch (e) {} };
    el.querySelector('#grEq').onclick = function () { close(); try { var h = document.getElementById('mRpg'); if (h) h.click(); setTimeout(function () { try { A().tab = 'hangar'; A().render(); } catch (e) {} }, 400); } catch (e) {} };
  };
  // ------------------------------------------------------------------ v4.06: roster pictures are rendered from the frame's REAL model (the old thumbnails were concept art and some did not match, e.g. Crimson Striker)
  var TH = { r: null, s: null, c: null, q: [], busy: false };
  var thumbKey = function (k) { return 'grThumb6:' + k; };
  var thumbOf = function (k) { try { return localStorage.getItem(thumbKey(k)); } catch (e) { return null; } };
  window.__frThumb = function (k) { return thumbOf(k) || ('models/thumbs/' + k + '.jpg'); };
  var thumbPump = function () {
    if (TH.busy || !TH.q.length) return; var T = window.THREE; if (!T) return; TH.busy = true; var k = TH.q.shift();
    try { if (!TH.r || TH.r.__dead) { var cv = document.createElement('canvas'); cv.width = cv.height = 192; TH.r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); TH.r.outputColorSpace = T.SRGBColorSpace; TH.r.toneMapping = T.ACESFilmicToneMapping; TH.s = new T.Scene(); TH.s.add(new T.HemisphereLight(0xcfe0ff, 0x202030, 1.6)); var d = new T.DirectionalLight(0xffffff, 2.4); d.position.set(3, 6, 6); TH.s.add(d); var d2 = new T.DirectionalLight(0x7fd8ff, 1); d2.position.set(-5, 3, -4); TH.s.add(d2); TH.c = new T.PerspectiveCamera(28, 1, .1, 100); } } catch (e) { TH.busy = false; return; }
    var tries = 0; var go = function () { var i = null; try { i = mdlInstance(mkey(k), 0, 7.6, 'h'); } catch (e) {} if (!i) { if (++tries < 80) { setTimeout(go, 150); return; } TH.busy = false; thumbPump(); return; }
      try { frameModel(i); var f0 = V.face; i.wrap.rotation.y = -(V.face || 0) + .35; TH.s.add(i.wrap); paintAs(k, i);
        TH.c.position.set(0, 4.2, 17); TH.c.lookAt(0, 3.8, 0); TH.r.render(TH.s, TH.c); var url = TH.r.domElement.toDataURL('image/webp', .85); try { localStorage.setItem(thumbKey(k), url); } catch (e) {} TH.s.remove(i.wrap);
        document.querySelectorAll('#garage .fc[data-k="' + k + '"] img').forEach(function (im) { im.src = url; im.style.visibility = ''; }); } catch (e) {}
      TH.busy = false; setTimeout(thumbPump, 30); };
    go();
  };
  // v4.57: large full-body render of a frame from its real model, for hero art on the pilot screen (one-off renderer, released after use)
  var HERO = {};
  window.__frHero = function (k, cb) {
    if (HERO[k]) { cb(HERO[k]); return; }
    var T = window.THREE; if (!T) return; var tries = 0;
    var go = function () { var i = null; try { i = mdlInstance(mkey(k), 0, 7.6, 'h'); } catch (e) {} if (!i) { if (++tries < 80) setTimeout(go, 150); return; }
      var R = null; try {
        var cv = document.createElement('canvas'); cv.width = 640; cv.height = 860;
        R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .78;
        var S = new T.Scene(); S.add(new T.HemisphereLight(0xcfe0ff, 0x202030, 1.1)); try { var X = window.__TX; if (X && X.RoomEnvironment) { S.environment = new T.PMREMGenerator(R).fromScene(new X.RoomEnvironment(), .04).texture; S.environmentIntensity = .45; } } catch (e) {} var d = new T.DirectionalLight(0xffffff, 1.9); d.position.set(4, 7, 6); S.add(d); var d2 = new T.DirectionalLight(0x7fd8ff, 1.4); d2.position.set(-6, 4, -5); S.add(d2); var d3 = new T.DirectionalLight(0xffd9a0, .8); d3.position.set(-3, 2, 6); S.add(d3);
        var C = new T.PerspectiveCamera(28, 640 / 860, .1, 100);
        frameModel(i); i.wrap.rotation.y = -(V.face || 0) + .42; S.add(i.wrap); paintAs(k, i);
        var bb = new T.Box3().setFromObject(i.wrap), h = Math.max(1, bb.max.y - bb.min.y), cy = (bb.max.y + bb.min.y) / 2, dist = (h * .64) / Math.tan(14 * Math.PI / 180);
        C.position.set(0, cy + h * .02, dist); C.lookAt(0, cy + h * .02, 0); R.render(S, C);
        HERO[k] = R.domElement.toDataURL('image/webp', .9); S.remove(i.wrap);
      } catch (e) {}
      try { if (R) { R.dispose(); R.forceContextLoss(); } } catch (e) {}
      if (HERO[k]) cb(HERO[k]);
    };
    go();
  };
  var thumbNeed = function (ks) { ks.forEach(function (k) { if (!thumbOf(k) && TH.q.indexOf(k) < 0) TH.q.push(k); }); thumbPump(); };
  // ------------------------------------------------------------------ roster
  var sel = null;
  var roster = function () {
    var r = A().R(), M = A().MECHS, RAR = A().RAR, box = document.querySelector('#garage .roster'); if (!box) return;
    var ks = (r.mechs || []).filter(function (k) { return M[k] && !M[k].god; }).sort(function (a, b) { return (M[b].r - M[a].r) || (a < b ? -1 : 1); });
    var h = '<div class="sec">' + L2('보유 기체', 'FRAMES') + ' ' + ks.length + '</div>';
    ks.forEach(function (k) { var m = M[k], g = RAR[m.r] || {}, fid = (r.fid || {})[k] || {}, lic = RK[m.r] || 0, ok = !window.__licenceOn || rankOf(r) >= lic || m.r === 0 || k === 'mech3', met = rankOf(r) >= lic || m.r === 0 || k === 'mech3';
      h += '<div class="fc' + (k === sel ? ' on' : '') + (ok ? '' : ' lock') + '" data-k="' + k + '" style="--g:' + g.c + '"><img src="' + (thumbOf(k) || 'models/thumbs/' + k + '.jpg') + '" style="background:radial-gradient(circle at 50% 40%,#1c2c48,#0a1020)"><div><b>' + esc(tx2(m.n)) + '</b><small style="color:' + g.c + '">' + esc(tx2(g)) + (fid.nm ? ' · 「' + esc(fid.nm) + '」' : '') + '</small>' + (met ? '' : '<small style="color:#ffb38a">' + L2('운용 자격 ', 'Licence ') + rkName(lic) + '</small>') + '</div>' + (k === r.mech ? '<span class="tag" style="color:#ffd166">' + L2('출격', 'ACTIVE') + '</span>' : '') + '</div>'; });
    box.innerHTML = h; thumbNeed(ks);
    box.querySelectorAll('.fc').forEach(function (d) { d.onclick = function () { var k = d.dataset.k; sel = k; var m = M[k], lic = RK[m.r] || 0, ok = !window.__licenceOn || rankOf(r) >= lic || m.r === 0 || k === 'mech3', met = rankOf(r) >= lic || m.r === 0 || k === 'mech3'; if (ok && r.mech !== k) { r.mech = k; A().saveP(); } showModel(k); sheet(k); box.querySelectorAll('.fc').forEach(function (x) { x.classList.toggle('on', x === d); var t = x.querySelector('.tag'); if (t) t.remove(); }); var cur = box.querySelector('.fc[data-k="' + r.mech + '"]'); if (cur && !cur.querySelector('.tag')) { var tg = document.createElement('span'); tg.className = 'tag'; tg.style.color = '#ffd166'; tg.textContent = L2('출격', 'ACTIVE'); cur.appendChild(tg); } }; });
  };
  // ------------------------------------------------------------------ v4.06: BLUEPRINT view (click the blueprint chip) - the frame drawn as a technical drawing
  var BP = { r: null, s: null, c: null, g: null, run: false, yaw: .5, drag: null, marks: [], view: 'spin' };
  var PARTS = [['Head', ['헤드 센서 유닛', 'Head sensor unit']], ['Spine02', ['흉부 반응로', 'Chest reactor']], ['LeftArm', ['견갑 추진 모듈', 'Shoulder thruster']], ['RightHand', ['무장 매니퓰레이터', 'Weapon manipulator']], ['Hips', ['고관절 구동계', 'Hip actuator']], ['LeftFoot', ['각부 완충 장치', 'Leg shock absorber']]];
  var bpBuild = function (k, done) {
    var T = window.THREE; var tries = 0;
    var go = function () { var i = null; try { i = mdlInstance(mkey(k), 0, 7.6, 'h'); } catch (e) {} if (!i) { if (++tries < 80) { setTimeout(go, 150); return; } done(null); return; }
      try { var c = mdlGet(mkey(k)); if (c && c.g && c.g.animations && c.g.animations.length) { var mx = new T.AnimationMixer(i.obj); var cl = c.g.animations.find(function (a) { return /idle/i.test(a.name); }) || c.g.animations[0]; mx.clipAction(cl).play(); mx.update(.3); } } catch (e) {}
        try { i.wrap.updateMatrixWorld(true); var grp = new T.Group(), fill = new T.MeshBasicMaterial({ color: 0x1d5bb0, transparent: true, opacity: .35, depthWrite: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), line = new T.LineBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: .9 }), v = new T.Vector3();
        i.obj.traverse(function (o) { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; var src = o.geometry, n = src.attributes.position.count, pos = new Float32Array(n * 3);
          for (var q = 0; q < n; q++) { if (o.isSkinnedMesh && o.getVertexPosition) o.getVertexPosition(q, v); else v.fromBufferAttribute(src.attributes.position, q); v.applyMatrix4(o.matrixWorld); pos[q * 3] = v.x; pos[q * 3 + 1] = v.y; pos[q * 3 + 2] = v.z; }
          var g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.BufferAttribute(pos, 3)); if (src.index) g2.setIndex(src.index.clone());
          grp.add(new T.Mesh(g2, fill)); try { grp.add(new T.LineSegments(new T.EdgesGeometry(g2, 26), line)); } catch (e) {} });
        var marks = []; PARTS.forEach(function (p, ix) { var b = null; i.obj.traverse(function (o) { if (!b && o.isBone && o.name === p[0]) b = o; }); if (!b) return; var m = new T.Object3D(); b.getWorldPosition(m.position); grp.add(m); marks.push({ o: m, n: ix + 1, t: p[1] }); });
        var bb = new T.Box3().setFromObject(grp); done({ grp: grp, marks: marks, h: bb.max.y - bb.min.y, minY: bb.min.y }); } catch (e) { window.__bpErr = String(e).slice(0, 160); done(null); } };
    go();
  };
  var bpClose = function () { BP.run = false; var o = document.getElementById('grBp'); if (o) o.remove(); try { BP.r && BP.r.dispose(); } catch (e) {} BP.r = null; };
  var blueprint = function (k) {
    var T = window.THREE, r = A().R(), M = A().MECHS, m = M[k] || {}, RAR = A().RAR, g = RAR[m.r || 0] || {}; if (!T) return; bpClose();
    r.fsort = r.fsort || {}; var sorties = r.fsort[k] || 0, dec = Math.min(100, sorties * 10), nx = (r.ftier || 0) + 1, NEED = [0, 30, 60, 100, 160, 250];
    var code = (tx2(m.n).match(/^[A-Z]{2}-[0-9A-Z]{2}/) || ['FR-' + String(k).slice(0, 3).toUpperCase()])[0], hM = (16 + (m.r || 0) * .9 + (m.hp || 1) * 1.4).toFixed(1), wT = Math.round(38 + (m.hp || 1) * 22 + (m.r || 0) * 4);
    var o = document.createElement('div'); o.id = 'grBp';
    o.innerHTML = '<div class="pp"><canvas></canvas><div class="mk"></div>' +
      '<div class="frame"></div><div class="hd"><small>BLUEPRINT · ' + esc(code) + '-BP</small><b>' + esc(tx2(m.n)) + '</b><span style="color:' + g.c + '">' + esc(tx2(g)) + ' · ' + esc(tx2(m.ty)) + '</span></div>' +
      '<div class="dim"><i></i><span>' + L2('전고', 'Height') + ' ' + hM + ' m</span></div>' +
      '<div class="parts"></div>' +
      '<div class="tb"><div><small>' + L2('도면명', 'Title') + '</small><b>' + esc(tx2(m.n)) + '</b></div><div><small>' + L2('도면 번호', 'Drawing') + '</small><b>' + esc(code) + '-001</b></div><div><small>' + L2('축척', 'Scale') + '</small><b>1 : 120</b></div><div><small>' + L2('전고 / 중량', 'Height / Mass') + '</small><b>' + hM + ' m / ' + wT + ' t</b></div><div><small>' + L2('설계', 'Design') + '</small><b>' + L2('연합 기술국', 'United Tech Bureau') + '</b></div><div><small>' + L2('보안 등급', 'Clearance') + '</small><b style="color:' + g.c + '">' + esc(tx2(g)) + '</b></div></div>' +
      '<div class="dec"><small>' + L2('이 기종 설계 해독', 'DECODED FOR THIS FRAME') + '</small><div class="bar"><em style="width:' + dec + '%"></em></div><b>' + dec + '%</b><span>' + (dec >= 100 ? L2('개량 설계 완료 · 설계자 도색 해금', 'Refit plan complete · designer paint unlocked') : L2('이 기체로 출격할 때마다 +10%', '+10% each sortie in this frame') + ' (' + sorties + ')') + '</span>' +
      '<small style="margin-top:10px">' + L2('보유 설계도 조각', 'BLUEPRINTS ON HAND') + '</small><b style="color:#ffd166">' + (r.bp || 0) + (NEED[nx] ? ' / ' + NEED[nx] : '') + '</b><span>' + (NEED[nx] ? L2('다음 ' + tx2(RAR[nx]) + ' 기체 승급까지', 'toward the next ' + tx2(RAR[nx]) + ' frame') : L2('최고 등급', 'Top grade')) + '</span></div>' +
      '<div class="vw"><button data-v="front">' + L2('정면', 'Front') + '</button><button data-v="side">' + L2('측면', 'Side') + '</button><button data-v="spin" class="on">' + L2('회전', 'Rotate') + '</button></div><button class="x" id="bpX">✕</button></div>';
    document.getElementById('garage').appendChild(o);
    var cv = o.querySelector('canvas'); BP.r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); BP.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); BP.s = new T.Scene(); BP.c = new T.OrthographicCamera(-1, 1, 1, -1, .1, 200); BP.view = 'spin';
    o.querySelector('#bpX').onclick = bpClose; o.querySelectorAll('.vw button').forEach(function (b) { b.onclick = function () { BP.view = b.dataset.v; BP.yaw = BP.view === 'front' ? 0 : BP.view === 'side' ? Math.PI / 2 : BP.yaw; o.querySelectorAll('.vw button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    cv.addEventListener('pointerdown', function (e) { BP.drag = { x: e.clientX, y: BP.yaw }; }); addEventListener('pointerup', function () { BP.drag = null; }); cv.addEventListener('pointermove', function (e) { if (BP.drag) { BP.yaw = BP.drag.y + (e.clientX - BP.drag.x) * .01; BP.view = 'free'; } });
    o.querySelector('.parts').innerHTML = PARTS.map(function (p, i) { return '<div><i>' + (i + 1) + '</i>' + esc(tx2({ ko: p[1][0], en: p[1][1] })) + '</div>'; }).join('');
    bpBuild(k, function (res) {
      if (!res || !document.getElementById('grBp')) return; BP.g = new T.Group(); BP.g.add(res.grp); BP.s.add(BP.g); BP.marks = res.marks; var H = res.h, cy = res.minY + H / 2;
      var mk = o.querySelector('.mk'); mk.innerHTML = res.marks.map(function (m) { return '<span data-n="' + m.n + '">' + m.n + '</span>'; }).join('');
      BP.run = true; var last = performance.now(), v = new T.Vector3();
      var loop = function () { if (!BP.run || !document.getElementById('grBp')) return; var n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n; if (BP.view === 'spin' && !BP.drag) BP.yaw += dt * .35;
        var w = cv.clientWidth, h = cv.clientHeight; if (w && h) { BP.r.setSize(w, h, false); var asp = w / h, half = H * .62; BP.c.left = -half * asp; BP.c.right = half * asp; BP.c.top = half; BP.c.bottom = -half; BP.c.position.set(0, cy, 40); BP.c.lookAt(0, cy, 0); BP.c.updateProjectionMatrix(); }
        BP.g.rotation.y = BP.yaw; BP.g.updateMatrixWorld(true); BP.r.render(BP.s, BP.c);
        BP.marks.forEach(function (m) { m.o.getWorldPosition(v); v.project(BP.c); var el = mk.querySelector('span[data-n="' + m.n + '"]'); if (el) { el.style.left = (cv.offsetLeft + (v.x + 1) / 2 * w) + 'px'; el.style.top = (cv.offsetTop + (1 - v.y) / 2 * h) + 'px'; } });
        requestAnimationFrame(loop); };
      requestAnimationFrame(loop); });
  };
  // ------------------------------------------------------------------ open / close
  var close = function () { var g = document.getElementById('garage'); if (g) g.remove(); V.key = ''; V.m = null; };
  var open = function () {
    if (!A() || !A().R) return; css(); close(); var r = A().R(); sel = r.mech || 'saber0';
    var g = document.createElement('div'); g.id = 'garage';
    g.innerHTML = '<div class="bg"></div><div class="vg"></div><div class="scan"></div><div class="top"><div class="ttl"><small>HANGAR · BAY 07</small><b>' + L2('격납고', 'Hangar') + '</b></div><span style="flex:1"></span><span class="chip">' + L2('계급', 'Rank') + ' ' + esc(rkName(rankOf(r))) + ' · Lv' + (r.lv || 1) + '</span><button class="chip bpc" id="grBpBtn" title="' + L2('이 기종의 설계도 보기', 'View this frame\'s blueprint') + '">▦ ' + L2('설계도 보기', 'View blueprint') + '</button><button class="x" id="grX" title="' + L2('닫기', 'Close') + '">✕</button></div><div class="roster"></div><canvas></canvas><div class="pose"><button data-p="still" class="on">' + L2('정지', 'Stand') + '</button><button data-p="walk">' + L2('걷기', 'Walk') + '</button><button data-p="tf">' + L2('변신 보기', 'Transform') + '</button></div><div class="name"></div><div class="sheet"></div>';
    document.body.appendChild(g); g.querySelector('#grX').onclick = close; g.querySelectorAll('.pose button').forEach(function (b) { b.onclick = function () { setPose(b.dataset.p); }; }); g.querySelector('#grBpBtn').onclick = function () { blueprint(sel || r.mech); };
    roster(); sheet(sel); if (bay(g.querySelector('canvas'))) showModel(sel);
  };
  window.__garage = open;
  /* test harness (user: "test the transform of every frame"): renders one frame at given transform stages and returns pictures */
  window.__grShot = function (k, tfs, cb) { var t0 = performance.now(); showModel(k); var jk = jetOf(k); try { if (jk) mdlGet(jk); } catch (e) {}
    var wait = function () { var ready = V.m && V.key === k; var jr = !jk || (window.__AX && window.__AX.mc && window.__AX.mc(jk) && window.__AX.mc(jk).st === 'ok'); if ((!ready || !jr) && performance.now() - t0 < 9000) { setTimeout(wait, 150); return; }
      var out = [], info = { k: k, jet: jk, model: !!V.m, jetLoaded: jr };
      V.yaw = .5; tfs.forEach(function (t) { V.tfDir = 0; V.tf = t; V.useEng = true; window.__grTfErr = null; window.__tfErr = null; try { tfTick(0); } catch (e) { info.e = String(e).slice(0, 100); } if (V.m) V.m.wrap.rotation.y = (V.face != null ? -V.face : FRONT) + V.yaw; if (V.e && V.e._jet) V.e._jet.grp.rotation.y = V.m.wrap.rotation.y; var fh = (t > .5 ? 7.6 * ((window.__tf3 && window.__tf3.SCALE && window.__tf3.SCALE[k]) || 1) * (window.__tf3 && window.__tf3.SKY && window.__tf3.SKY[k] && t < .95 ? 1.5 : 1) : (V.fitH || 7.6)), cd = fh * 2.55 + 4; V.c.position.set(0, fh * .62 + .6, cd); V.c.lookAt(0, fh * .5, 0); V.r.render(V.s, V.c); out.push(V.r.domElement.toDataURL('image/jpeg', .55)); info['eng' + t] = !!V.eng; if (window.__tfErr || window.__grTfErr) info.err = window.__tfErr || window.__grTfErr; });
      V.tf = 0; try { tfTick(0); } catch (e) {} cb(out, info); };
    wait(); };
  /* v4.08 audit (user: "run the simulation yourself"): renders every frame front-on in the hangar light and reports load / height / jet form */
  window.__grAudit = function (keys, done) { var T = window.THREE, M = A().MECHS, out = [], i = 0; keys = keys || Object.keys(M).filter(function (k) { return !M[k].god; });
    var one = function () { if (i >= keys.length) { done && done(out); return; } var k = keys[i++], t0 = performance.now(), tries = 0;
      var go = function () { var inst = null; try { inst = mdlInstance(mkey(k), 0, 7.6, 'h'); } catch (e) {} if (!inst) { if (++tries < 60) { setTimeout(go, 150); return; } out.push({ k: k, ok: 0 }); one(); return; }
        try { if (!TH.r || TH.r.__dead) { TH.r = null; TH.q = []; thumbPump(); } } catch (e) {} if (!TH.r) { setTimeout(go, 200); return; }
        frameModel(inst); inst.wrap.rotation.y = -(V.face || 0) + .35; TH.s.add(inst.wrap); paintAs(k, inst); inst.wrap.updateMatrixWorld(true); var bb = new T.Box3().setFromObject(inst.wrap); TH.c.position.set(0, 4.2, 17); TH.c.lookAt(0, 3.8, 0); TH.r.render(TH.s, TH.c); var url = TH.r.domElement.toDataURL('image/jpeg', .8); TH.s.remove(inst.wrap);
        try { localStorage.setItem(thumbKey(k), url); } catch (e) {} out.push({ k: k, ok: 1, h: +(bb.max.y - bb.min.y).toFixed(1), jet: jetOf(k), url: url, ms: Math.round(performance.now() - t0) }); setTimeout(one, 20); };
      go(); };
    one(); };
  // the lobby dock "격납고" opens the hangar
  var mine = function () { open(); };
  var hook = function () { var b = document.getElementById('mHangar'); if (!b || b.onclick === mine) return; b.onclick = mine; };   /* replace the dock button's own handler (a listener would run after it and open both screens) */
  setInterval(function () { try { hook(); } catch (e) {} }, 800);
  addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (document.getElementById('grBp')) { bpClose(); return; } if (document.getElementById('garage')) close(); });
  document.addEventListener('click', function (e) { var o = document.getElementById('grBp'); if (o && e.target === o) bpClose(); });
})();
