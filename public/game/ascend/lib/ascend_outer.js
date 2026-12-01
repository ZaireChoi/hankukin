/* ASCEND v4.91 - the ground outside the playfield.
   Maps with a terrain picture (hunting fields, the desert front, dungeons) used to stop at the border: the playfield wore the
   picture, everything outside it was one flat colour, so the edge read like a cut-out board. Now:
   1) the outer ground wears the same picture, mirrored at the border, so the land simply continues (no seam, same detail);
      it darkens and fades a little with distance from the border, which tells "out of bounds" without a wall;
   2) maps without a mountain ring get one, coloured from the terrain picture, so the horizon is closed by land, not by a plate. */
(function () {
  'use strict';
  var T = null;
  var outerOf = function (E) { var ch = E.children, inner = null, outer = null, ring = null; for (var i = 0; i < ch.length; i++) { var o = ch[i], g = o.geometry; if (!o.isMesh || !g || g.type !== 'PlaneGeometry' || !g.parameters) continue; var w = g.parameters.width; if (Math.abs(w - WW) < 1 && Math.abs(g.parameters.height - WH) < 1) inner = o; else if (w >= 40000) outer = o; else if (w >= 20000 && g.parameters.widthSegments > 20) ring = o; } return { inner: inner, outer: outer, ring: ring }; };
  var mirrorTex = function (src, outer) {
    var t = src.clone(); t.wrapS = t.wrapT = T.MirroredRepeatWrapping;
    var cx = outer.position.x, cz = outer.position.z, S = outer.geometry.parameters.width;
    t.repeat.set(S / WW, S / WH); t.offset.set((cx - S / 2) / WW, 1 - (cz + S / 2) / WH); t.needsUpdate = true; return t;
  };
  var edgeCol = function (img) { try { var cv = document.createElement('canvas'); cv.width = cv.height = 32; var c2 = cv.getContext('2d'); c2.drawImage(img, 0, 0, 32, 32); var d = c2.getImageData(0, 0, 32, 32).data, r = 0, g = 0, b = 0, n = 0; for (var y = 0; y < 32; y++) for (var x = 0; x < 32; x++) { if (x > 2 && x < 29 && y > 2 && y < 29) continue; var q = (y * 32 + x) * 4; r += d[q]; g += d[q + 1]; b += d[q + 2]; n++; } return [r / n / 255, g / n / 255, b / n / 255]; } catch (e) { return [.5, .45, .38]; } };
  var outerMat = function (gm, outer) {
    var m = new T.MeshStandardMaterial({ map: mirrorTex(gm.map, outer), roughness: gm.roughness, metalness: gm.metalness || 0 });
    if (gm.normalMap) { m.normalMap = mirrorTex(gm.normalMap, outer); m.normalScale.copy(gm.normalScale); }
    var inner = gm.onBeforeCompile, x0 = 0, z0 = 0, x1 = WW, z1 = WH;
    m.onBeforeCompile = function (sh, rd) {
      try { if (inner) inner.call(gm, sh, rd); } catch (e) { }
      if (sh.vertexShader.indexOf('vWP8') < 0) {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP8;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP8=(modelMatrix*vec4(transformed,1.)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP8;');
      }
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 q9=max(vec2(' + x0.toFixed(1) + ',' + z0.toFixed(1) + ')-vWP8.xz,vWP8.xz-vec2(' + x1.toFixed(1) + ',' + z1.toFixed(1) + '));float d9=length(max(q9,0.));float k9=smoothstep(60.,2600.,d9);float l9=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l9),k9*.35)*(1.-k9*.38);} /* v4.91 outside the border: same land, a little darker and greyer with distance */');
    };
    m.customProgramCacheKey = function () { return 'outer491|' + (gm.customProgramCacheKey ? gm.customProgramCacheKey() : '') + '|' + WW + 'x' + WH; };
    m.userData.outer491 = 1; return m;
  };
  // the cliff picture is red-brown (made for the desert): a grey copy lets the vertex colours decide the hue on every planet
  var GREY = null; var greyCliff = function () { if (GREY) return GREY; var cv = document.createElement('canvas'); cv.width = cv.height = 512; GREY = new T.CanvasTexture(cv); GREY.wrapS = GREY.wrapT = T.RepeatWrapping; GREY.repeat.set(30, 30); try { GREY.colorSpace = T.SRGBColorSpace; } catch (e) { }
    var im = new Image(); im.onload = function () { try { var c2 = cv.getContext('2d'); c2.filter = 'grayscale(1) brightness(1.55) contrast(1.15)'; c2.drawImage(im, 0, 0, 512, 512); GREY.needsUpdate = true; } catch (e) { } }; im.src = 'bg/t_cliff.jpg'; return GREY; };
  var lin = function (c) { return [Math.pow(c[0], 2.2), Math.pow(c[1], 2.2), Math.pow(c[2], 2.2)]; };
  // ground colour at the foot, then grass/soil fading into grey-green rock, light tops (snow on cold planets)
  var ringCols = function (col, key) { var e = lin(col), snow = /^(s03|s06|z_crys)$/.test(key), g = (e[0] + e[1] + e[2]) / 3; return { foot: e, rock: [e[0] * .45 + g * .25, e[1] * .45 + g * .25, e[2] * .45 + g * .25], top: snow ? [.85, .88, .95] : [e[0] * .8 + .06, e[1] * .8 + .06, e[2] * .8 + .06] }; };
  var ringPaint = function (h, d, C, out) { if (h <= 2 || d <= 380) { out[0] = C.foot[0]; out[1] = C.foot[1]; out[2] = C.foot[2]; return; } var k = Math.min(1, h / 1300), a = Math.min(1, h / 260), b = Math.max(0, (k - .45) / .55); for (var c = 0; c < 3; c++) { var v = C.foot[c] + (C.rock[c] - C.foot[c]) * a; out[c] = v + (C.top[c] - v) * b; } };
  var makeRing = function (E, col, key) {
    var N = 160, SZ = 26000, g = new T.PlaneGeometry(SZ, SZ, N, N); g.rotateX(-Math.PI / 2);
    var p = g.attributes.position, cl = new Float32Array(p.count * 3), ph = [1.7, 4.2, 2.9], C = ringCols(col, key), o3 = [0, 0, 0];
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i) + WW / 2, z = p.getZ(i) + WH / 2, dx = Math.max(0, -x, x - WW), dz = Math.max(0, -z, z - WH), d = Math.hypot(dx, dz), h = -8;
      if (d > 380) { var t = Math.min(1, (d - 380) / 2800), ridge = Math.abs(Math.sin(x * .0011 + ph[0]) * Math.cos(z * .0013 + ph[1])) + .5 * Math.abs(Math.sin((x + z) * .0027 + ph[2])); h = -8 + t * t * (650 + 850 * ridge) + Math.sin(x * .004) * Math.cos(z * .005) * 55 * t; }
      p.setY(i, h); ringPaint(h, d, C, o3); cl[i * 3] = o3[0]; cl[i * 3 + 1] = o3[1]; cl[i * 3 + 2] = o3[2];
    }
    g.setAttribute('color', new T.BufferAttribute(cl, 3)); g.computeVertexNormals();
    var m = new T.Mesh(g, new T.MeshStandardMaterial({ map: greyCliff(), vertexColors: true, roughness: 1, metalness: 0 }));
    m.position.set(WW / 2, -4, WH / 2); m.userData.ring491 = 1; m.receiveShadow = false; m.castShadow = false; E.add(m); return m;
  };
  // ---- 3) a terrain picture decides the scenery: hunting fields that borrow the city or station map used to show neon towers,
  // a straight canal, black metal pillars and a night sky on top of grass or sand. While the scenery is built, the map is drawn
  // with a natural theme that matches the picture (rules, obstacles and their positions are unchanged - only how they look).
  var DAY = [[.09, .2, .42], [.36, .54, .78], [.82, .87, .9]];
  var NATK = {
    s01: { b: 'dune', rock: 0x77736a, outer: 0x6f8a52, sky: DAY, hemi: [0xdfeaff, 0x4a5a3a, 1.15], sun: [0xfff0dc, 2.6] },
    s02: { b: 'dune', rock: 0x6c675f, outer: 0x5d7a44, sky: [[.1, .16, .34], [.42, .44, .62], [.9, .72, .6]], hemi: [0xffe4d0, 0x4a3a30, 1.05], sun: [0xffc49c, 2.5] },
    s03: { b: 'frost' },
    s04: { b: 'dune', rock: 0x8a7c60, outer: 0x7d8a55, sky: DAY, hemi: [0xfff4dc, 0x5a5038, 1.15], sun: [0xfff0c8, 2.6] },
    s05: { b: 'dune', rock: 0x6a6656, outer: 0x6e7050, sky: [[.08, .08, .22], [.34, .3, .56], [.78, .7, .86]], hemi: [0xe0d4ff, 0x3c3850, 1.05], sun: [0xe0d0ff, 2.3] },
    s06: { b: 'frost', rock: 0xb9a6ff, outer: 0x7c6cbc, sky: [[.05, .03, .14], [.24, .14, .44], [.7, .56, .9]], hemi: [0xe4d8ff, 0x3a2a5a, 1.1], sun: [0xdcc8ff, 2.2], fog: 0x6a5498 },
    s08: { b: 'dune', rock: 0x6e6a56, outer: 0x77795a, sky: [[.08, .2, .36], [.36, .58, .72], [.8, .9, .92]], hemi: [0xdff4ff, 0x45503a, 1.12], sun: [0xe8f6ff, 2.5] },
    s09: { b: 'dune', rock: 0x5f6a52, outer: 0x5a7244, sky: [[.08, .2, .36], [.4, .6, .66], [.84, .92, .84]], hemi: [0xe6ffe0, 0x3a4a30, 1.12], sun: [0xf0ffe0, 2.5] },
    s10: { b: 'dune', rock: 0x6e6450, outer: 0x7c7454, sky: [[.1, .14, .3], [.46, .46, .58], [.94, .8, .64]], hemi: [0xfff0dc, 0x4a4032, 1.1], sun: [0xffdcb0, 2.6] },
    s11: { b: 'volcano', c: 'lava' },
    // v4.93: each hunting ground follows its planet - ruined city, scrap world, crystal ice, the void
    z_ruin: { b: 'dune', c: 'ruin', rock: 0x5a5650, outer: 0x6e6a60, sky: [[.1, .1, .12], [.34, .32, .3], [.72, .64, .54]], hemi: [0xe8e0d8, 0x3a3430, 1.05], sun: [0xffe0c0, 2.3], fog: 0x8a8072 },
    z_scrap: { b: 'dune', c: 'scrap', rock: 0x5a4434, outer: 0x5e4636, sky: [[.08, .06, .06], [.36, .24, .18], [.8, .56, .38]], hemi: [0xffe0c8, 0x3a2a20, 1.05], sun: [0xffc89c, 2.5], fog: 0x7a5a44 },
    z_crys: { b: 'frost', c: 'crystal', rock: 0x9ab8f0, outer: 0x56688c, sky: [[.03, .05, .14], [.18, .26, .46], [.5, .6, .78]], hemi: [0xc8dcff, 0x2a3450, .9], sun: [0xd8e8ff, 1.7], fog: 0x4a5a7c },
    z_void: { b: 'volcano', c: 'void', rock: 0x241a34, outer: 0x1a1426, sky: [[.01, 0, .03], [.08, .03, .16], [.3, .14, .42]], hemi: [0xa890e0, 0x100a1a, .8], sun: [0xc0a0ff, 1.6], fog: 0x1c1228 }
  };
  // ---- planet props: the obstacle circles of the map are dressed as the planet's own scenery ----
  var SCR = null;
  var scrapHeap = function (k, S) {
    if (!SCR) SCR = { m: [0x6b4a36, 0x7a5a44, 0x4a4844, 0x8a6a3a, 0x3a3634].map(function (c, i) { return new T.MeshStandardMaterial({ color: c, roughness: i === 2 ? .55 : .85, metalness: i === 2 ? .7 : .45 }); }), box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 10) };
    var s = 0; var Rn = function () { s = (s * 9301 + 49297 + Math.round(k.x * 13 + k.y * 7)) % 233280; return s / 233280; }; s = Math.round(k.x * 7 + k.y * 3) % 233280;
    var r = k.r, n = 6 + Math.floor(Rn() * 4);
    for (var i = 0; i < n; i++) {
      var pipe = Rn() < .3, m = new T.Mesh(pipe ? SCR.cyl : SCR.box, SCR.m[Math.floor(Rn() * 5)]), a = Rn() * 6.28, d = Rn() * r * .55;
      if (pipe) { var pr = 4 + Rn() * 8; m.scale.set(pr, r * (.6 + Rn() * .8), pr); m.rotation.set(Math.PI / 2 * (.6 + Rn() * .4), Rn() * 3, Rn() * .5); }
      else m.scale.set(r * (.35 + Rn() * .6), 6 + Rn() * r * .5, r * (.25 + Rn() * .5)), m.rotation.set((Rn() - .5) * .9, Rn() * 3, (Rn() - .5) * .9);
      m.position.set(k.x + Math.cos(a) * d, 6 + Rn() * r * .55 * (1 - d / r), k.y + Math.sin(a) * d); m.castShadow = m.receiveShadow = true; S.add(m);
    }
    var big = new T.Mesh(SCR.box, SCR.m[1]); big.scale.set(r * 1.1, 6, r * .8); big.position.set(k.x, r * .45, k.y); big.rotation.set(.5 + Rn() * .4, Rn() * 3, .2); big.castShadow = true; S.add(big);
  };
  var hookProps = function () {
    if (window.__envProp491 || !window.__envProp) return; window.__envProp491 = 1; var ep = window.__envProp;
    window.__envProp = function (k, S, th) {
      var c = th && th.cpt491;
      if (c === 'ruin' && window.__ruinTower) { try { window.__ruinTower.call(window.R3, k, S, Math.abs(Math.round(k.x * 7 + k.y * 3)) % 4); return true; } catch (e) { } }
      if (c === 'scrap') { try { scrapHeap(k, S); return true; } catch (e) { } }
      return ep.apply(this, arguments);
    };
  };
  var natKey = function () { try { if (!G || !MAP || MAP.space || !window.__X348) return null; var k = window.__X348.terrKey(); if (!k || /^sq_/.test(k) || !NATK[k]) return null; var n = NATK[k]; if (MAP.theme === n.b && !n.sky) return null; return k; } catch (e) { return null; } };
  var flav = function () { var k = natKey(); return (typeof MAP !== 'undefined' && MAP ? MAP.id : '') + '|' + (k || ''); };
  var hookEnv = function () {
    try { hookProps(); } catch (e) { }
    var R = window.R3; if (!R || !R.rebuildEnv || R.__nat491) return; R.__nat491 = 1;
    var rb = R.rebuildEnv, sm = R.setupMatch;
    R.rebuildEnv = function () {
      var k = natKey(); R.__flav491 = flav(); if (!k) return rb.apply(this, arguments);
      // the theme table lives inside the renderer: the base theme is read through applyTheme (with the map's theme name
      // swapped for the build), then a copy with this picture's colours replaces it for the rest of the build
      var n = NATK[k], th0 = MAP.theme, self = this, ap = this.applyTheme;
      this.applyTheme = function () {
        ap.apply(self, arguments); var base = self.th || {}, syn = Object.assign({}, base);
        if (n.rock != null) syn.rock = n.rock; if (n.outer != null) syn.outer = n.outer; if (n.sky) syn.sky = n.sky; if (n.hemi) syn.hemi = n.hemi; if (n.sun) syn.sun = n.sun; if (n.fog != null) syn.fog = n.fog;
        if (n.outer != null) { var oc = new THREE.Color(n.outer); syn.high = oc.clone().multiplyScalar(.78).getHex(); syn.mud = oc.clone().multiplyScalar(.62).getHex(); } /* raised ground and mud pools in the picture's colours */
        syn.fn = Math.max(base.fn || 3000, 3600); syn.ff = Math.max(base.ff || 12000, 14000); syn.nat491 = k; syn.cpt491 = n.c || ''; self.th = syn;
        try { var u = self.skyU; if (u && syn.sky) { u.uTop.value.setRGB(syn.sky[0][0], syn.sky[0][1], syn.sky[0][2]); u.uMid.value.setRGB(syn.sky[1][0], syn.sky[1][1], syn.sky[1][2]); u.uHor.value.setRGB(syn.sky[2][0], syn.sky[2][1], syn.sky[2][2]); }
          if (self.scene.fog) { self.scene.fog.color.set(syn.fog); self.scene.fog.near = syn.fn; self.scene.fog.far = syn.ff; }
          if (self.hemi && syn.hemi) { self.hemi.color.set(syn.hemi[0]); self.hemi.groundColor.set(syn.hemi[1]); self.hemi.intensity = syn.hemi[2]; }
          if (self.sun && syn.sun) { self.sun.color.set(syn.sun[0]); self.sun.intensity = syn.sun[1]; } } catch (e) { }
      };
      try { MAP.theme = n.b; return rb.apply(this, arguments); } finally { MAP.theme = th0; this.applyTheme = ap; }
    };
    if (sm) R.setupMatch = function () { if (R.__flav491 !== flav()) this.mapId = null; return sm.apply(this, arguments); };
  };
  // the mountain ring that comes with natural themes is painted for the desert; on other pictures it takes the picture's colours
  var tintRing = function (ring, col, key) {
    var g = ring.geometry, p = g.attributes.position, c = g.attributes.color; if (!c) return; var C = ringCols(col, key), o3 = [0, 0, 0];
    for (var i = 0; i < p.count; i++) { var x = p.getX(i) + ring.position.x, z = p.getZ(i) + ring.position.z, dx = Math.max(0, -x, x - WW), dz = Math.max(0, -z, z - WH); ringPaint(p.getY(i), Math.hypot(dx, dz), C, o3); c.setXYZ(i, o3[0], o3[1], o3[2]); }
    c.needsUpdate = true; try { ring.material.map = greyCliff(); ring.material.color && ring.material.color.setHex(0xffffff); ring.material.needsUpdate = true; } catch (e) { } ring.userData.tint491 = key;
  };
  // ---- 4) glow on snow and ice: the bloom pass treated a whole snowfield as a highlight and washed the screen white.
  // The renderer's own "bloom only on bright highlights" tuning looked for R3.bloom, which was never set, so it never ran:
  // the pass is linked here, and on snow/ice planets its threshold is raised so only real light sources glow.
  var bright = false;
  var bloomFix = function () {
    var R = window.R3; if (!R || !R.composer || !R.composer.passes) return;
    var bp = null; R.composer.passes.forEach(function (p) { if (p && p.highPassUniforms && 'threshold' in p) bp = p; }); if (!bp) return;
    if (R.bloom !== bp) R.bloom = bp;
    if (bp.__br493) return; bp.__br493 = 1; var th = bp.threshold, st = bp.strength;
    Object.defineProperty(bp, 'threshold', { configurable: true, get: function () { return bright ? Math.max(th, 1.55) : th; }, set: function (v) { th = v; } });
    Object.defineProperty(bp, 'strength', { configurable: true, get: function () { return bright ? Math.min(st, .24) : st; }, set: function (v) { st = v; } });
  };
  var apply = function () {
    hookEnv();
    try { var k0 = window.__X348 && window.__X348.terr; bright = !!(typeof G !== 'undefined' && G && typeof MAP !== 'undefined' && MAP && !MAP.space && ((window.R3 && R3.th && R3.th.ice) || /^(s03|z_crys|sq_ice)$/.test(k0 || '') || MAP.theme === 'frost')); bloomFix(); } catch (e) { }
    try { if (typeof G !== 'undefined' && G && !G.over && window.R3 && R3.envG && R3.__nat491 && R3.__flav491 !== flav() && natKey()) { R3.rebuildEnv(); return; } } catch (e) { }
    if (typeof G === 'undefined' || !G || G.over || typeof MAP === 'undefined' || !MAP || MAP.space) return;
    var R = window.R3, X = window.__X348; if (!R || !R.envG || !X) return; T = window.THREE; if (!T) return;
    var E = R.envG, f = outerOf(E); if (!f.inner || !f.outer) return;
    var gm = f.inner.material; if (!gm || Array.isArray(gm) || !gm.userData || !gm.userData.t348 || !gm.map || !gm.map.image || !gm.map.image.width) return;
    var key = gm.userData.t348;
    // desert rock models on snow and ice planets take a cold, frosted look (the models are painted for sand). The model
    // materials are shared with every other map, so each rock gets a frosted copy instead of changing the original.
    try { if (bright && E.userData.ice495 !== key) { E.userData.ice495 = key; var cy = /^z_crys$/.test(key), FM = new Map(); E.traverse(function (o) { if (!o.isMesh || o === f.inner || o === f.outer || o === f.ring) return; var m = o.material; if (!m || Array.isArray(m) || !m.map || m.transparent || m.__ice495) return; var g = o.geometry; if (!g || g.type !== 'BufferGeometry') return; var c2 = FM.get(m); if (!c2) { c2 = m.clone(); c2.__ice495 = 1; if (c2.color) c2.color.setHex(0xffffff); c2.onBeforeCompile = function (sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{float l5=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=vec3(l5)*' + (cy ? 'vec3(.86,.94,1.18)*1.35' : 'vec3(.92,.96,1.06)*1.3') + ';} /* v4.95 frosted rock */'); }; c2.customProgramCacheKey = function () { return 'ice495' + (cy ? 'c' : ''); }; FM.set(m, c2); } o.material = c2; }); } } catch (e) { }
    // the soft hills of natural themes are sand-coloured for the desert: on other pictures they take the picture's raised-ground colour
    try { var th = window.R3 && R3.th; if (th && th.nat491 && th.high != null && E.userData.hill491 !== th.nat491) { E.userData.hill491 = th.nat491; E.children.forEach(function (o) { var g = o.geometry; if (o.isMesh && g && g.type === 'SphereGeometry' && g.parameters && Math.abs(g.parameters.thetaLength - Math.PI / 2) < 1e-3 && o.material && o.material.color && o.material.color.getHex() === 0xb07448) o.material.color.setHex(th.high); }); } } catch (e) { }
    if (!(f.outer.material && f.outer.material.userData && f.outer.material.userData.outer491 === key)) {
      var om = outerMat(gm, f.outer); om.userData.outer491 = key; f.outer.material = om; f.outer.position.y = -1.5;
    }
    if (!/^sq_/.test(key) && !f.ring && E.userData.ring491 !== key) { E.userData.ring491 = key; try { makeRing(E, edgeCol(gm.map.image), key); } catch (e) { } }
    else if (f.ring && !f.ring.userData.ring491 && f.ring.userData.tint491 !== key && key !== 's07' && key !== 's11') { try { tintRing(f.ring, edgeCol(gm.map.image), key); } catch (e) { } }
  };
  window.__outer491 = apply;
  setInterval(function () { try { apply(); } catch (e) { (window.__outerErr = window.__outerErr || []).push(String(e).slice(0, 160)); } }, 500);
})();
