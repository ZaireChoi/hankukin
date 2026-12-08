/* ascend_armed.js - v5.67 (사용자 2026-12-08: 모든 기체는 총 또는 무기를 들고 시작. 한 손으로 레이저 쏘는 동작은 빼라)
   1) 손바닥 레이저 손 없애기: 무기 배치표(LOADOUT)에서 왼손이 'palm'(빈손 레이저)인 기체를
      한 손 총(gun1)은 'grip'(왼손도 총을 받침), 한 손 칼(sword1)은 'none' 으로 바꾼다. 쏘는 것은 들고 있는 무기에서 나간다.
   2) 배치표에 없는 기체는 같은 역할 기체의 무기를 받는다(맨손 출격 없음). 역할을 모르면 레이저 소총 + 두 손 받침.
   3) 동료 기체 'AX-01 세이버'의 '손바닥 레이저' 기술: 팔 뻗는 자세(palmT)를 끄고 이름을 '빔 라이플 집중 사격'으로.
   ascend_palm.js(모든 기체 기본 공격을 빈 왼손 레이저로 바꾸던 파일)는 index 에서 빠졌다.
   끄기: window.__armedOff = 1 (다음 새로고침부터). 기록: window.__armedLog */
(function () {
  if (window.__armedHk || window.__armedOff) return; window.__armedHk = 1;
  var LOG = window.__armedLog = { palm: [], filled: [] };
  var fix = function () {
    var LO = window.__LOADOUT; if (!LO) return false;
    for (var k in LO) { var l = LO[k]; if (l && l.off === 'palm') { l.off = l.kind === 'gun1' ? 'grip' : 'none'; LOG.palm.push(k + '->' + l.off); } }
    var M = window.__MECHS || {};
    var byTy = function (ty) {
      ty = ty || '';
      if (/근접|검|칼|세이버|Melee|Blade/i.test(ty)) return 'm_samurai';
      if (/저격|Sniper/i.test(ty)) return 'm_ranger';
      if (/포격|Artillery/i.test(ty)) return 'm_artillery';
      if (/방어|Defen|Guard|Tank/i.test(ty)) return 'm_guardian';
      if (/초중량|중량|Heavy/i.test(ty)) return 'm_titan';
      if (/비트|지원|Support|Bit/i.test(ty)) return 'm_wizard';
      if (/비행|기동|Mobil|Flight|은신|Stealth/i.test(ty)) return 'm_sky';
      return 'm_striker_gun';
    };
    for (var id in M) {
      if (LO[id] || !window.__armedFill) continue;
      var m = M[id], src = byTy(m && m.ty && (m.ty.ko || m.ty.en));
      LO[id] = src === 'm_striker_gun' ? { main: 'w_laserrifle', kind: 'gun2', off: 'grip' } : Object.assign({}, LO[src] || { main: 'w_laserrifle', kind: 'gun2', off: 'grip' });
      LOG.filled.push(id + '<-' + src);
    }
    try { if (typeof AB !== 'undefined' && AB.palmlaser) AB.palmlaser = { ko: '빔 라이플 집중 사격', en: 'Beam Rifle Focus Fire' }; } catch (e) { }
    return true;
  };
  var tries = 0; (function go() { if (!fix() && ++tries < 40) setTimeout(go, 250); })();
  // 팔 뻗는 손바닥 자세 끄기(기술 효과·피해는 그대로)
  var hk = 0; var hook = function () {
    try {
      if (hk || typeof step !== 'function') return; hk = 1; var s0 = step;
      step = function (dt) { s0(dt); try { if (G && G.units) for (var i = 0; i < G.units.length; i++) { var u = G.units[i]; if (u.palmT > 0) u.palmT = 0; if (u._lzCh) u._lzCh = 0; u._lzShot = null; } } catch (e) { } };
    } catch (e) { }
  };
  var t2 = setInterval(function () { hook(); if (hk) clearInterval(t2); }, 500);
  // 4) 새 기체(연방·제국·알파·오메가) 중 모델에 무기가 없어 맨손으로 서 있던 기체: 바탕 기체의 무기를 손에 쥐여 준다
  //    (2026-12-08 사진 검사로 고름. 모델에 칼·창·활·총이 이미 붙은 기체는 그대로)
  var EMPTY = { fed_leg_astra: 1, fed_hero_bastion: 1, fed_hero_mortar: 1, fed_leg_orion: 1, fed_leg_tempest: 1, fed_myth_libertas: 1,
    emp_leg_aurelian: 1, emp_mp_heavy: 1, emp_mp_artillery: 1, emp_hero_inquisitor: 1, emp_leg_gravis: 1,
    alp_hero_prism: 1, alp_hero_seeker: 1, alp_hero_oracle: 1, alp_hero_glyph: 1, alp_myth_genesis: 1,
    omg_leg_nocturne: 1, omg_hero_venom: 1, omg_hero_wraith: 1, omg_hero_crusher: 1, omg_myth_eclipse: 1 };
  var NOSHIELD = { alp_hero_glyph: 1 };   // 모델에 방패가 이미 있음
  window.__armedEmpty = EMPTY;
  // 무기 계획(eqPlan)은 index 안쪽 함수라, index 의 own 판정에서 __armedEmpty 를 본다(v5.67 한 줄).
  var t3 = setInterval(function () { var LO = window.__LOADOUT; if (!LO) return; for (var k in NOSHIELD) if (LO[k] && LO[k].off === 'shield') LO[k] = Object.assign({}, LO[k], { off: 'none' }); clearInterval(t3); }, 300);
})();
