/* 처용, 조선좀비 바깥 화면: 첫 화면, 로비(상점/장비/모험/동료/신력), 챕터 지도, 결과, 저장
   전투와의 약속은 CONTRACT.md 를 따른다. */
window.JZMETA = true;
window.IS_EN = window.JZL ? window.JZL !== 'ko' /* I18N2m 한국어 아니면 영어 문구 → 사전이 그 언어로 */ : /[?&]lang=en/.test(location.search) || (!/[?&]lang=ko/.test(location.search) && !/^ko/i.test(navigator.language || 'ko'));
if (window.IS_EN) document.title = 'K Zombi';
(function () {
  'use strict';
  const W = 720, H = 1280;
  const $ = (q, r) => (r || document).querySelector(q);
  const fmt = n => { n = Math.floor(n); if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M'; if (n >= 1e4) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'K'; return n.toLocaleString('ko-KR'); };
  const now = () => Date.now();
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  /* ---------------- 그림 기호(SVG) ---------------- */
  const I = {
    coin: '<circle cx="32" cy="32" r="27" fill="#b8790f"/><circle cx="32" cy="30" r="26" fill="url(#gCoin)" stroke="#7a4a05" stroke-width="3"/><circle cx="32" cy="30" r="19" fill="none" stroke="#a86a0a" stroke-width="2.5"/><rect x="24" y="22" width="16" height="16" rx="2" fill="#4a2a05" stroke="#ffe9a0" stroke-width="2"/><path d="M14 22a20 20 0 0 1 12-10" stroke="#fff6c8" stroke-width="4" fill="none" stroke-linecap="round"/>',
    jade: '<path d="M38 6c13 2 21 14 18 27-3 14-17 25-31 23-9-1-14-9-11-16 2-6 9-8 14-6 6 2 9-2 8-7-1-6-6-9-10-9 3-8 7-13 12-12z" fill="#0e7a44"/><path d="M37 4c13 2 21 14 18 27-3 14-17 24-31 22-9-1-14-9-11-16 2-6 9-8 14-6 6 2 9-2 8-7-1-6-6-9-10-9 3-8 7-12 12-11z" fill="url(#gJade)" stroke="#06502b" stroke-width="2.5"/><circle cx="42" cy="18" r="5" fill="#06502b"/><path d="M30 10c4-3 9-3 12-2" stroke="#d6ffe6" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
    torch: '<path d="M27 30h10l-2 28h-6z" fill="#7a4520" stroke="#3a1d0a" stroke-width="2.5"/><rect x="24" y="27" width="16" height="7" rx="2" fill="#c08a3a" stroke="#3a1d0a" stroke-width="2"/><path d="M32 4c6 8 12 12 11 19-1 6-5 8-11 8s-10-2-11-8c-1-6 4-9 6-14 1 4 3 5 5 6-1-4-1-7 0-11z" fill="#ff7a1a" stroke="#8a2a00" stroke-width="2"/><path d="M32 14c3 5 6 7 5 11-1 3-3 4-5 4s-5-1-5-4c0-3 2-5 3-8 0 2 1 3 2 3 0-2 0-4 0-6z" fill="#ffe14a"/>',
    stone: '<path d="M32 4l22 14v28L32 60 10 46V18z" fill="url(#gStone)" stroke="#3a1670" stroke-width="3"/><path d="M32 4v56M10 18l22 14 22-14" stroke="#e8d4ff" stroke-width="2" fill="none" opacity=".6"/><path d="M20 20l8-5" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    sword: '<path d="M44 6l14 0 0 14-26 26-14-14z" fill="#dfe8f5" stroke="#2a3350" stroke-width="3" stroke-linejoin="round"/><path d="M22 34l8 8" stroke="#2a3350" stroke-width="2"/><path d="M12 36l16 16-5 5-16-16z" fill="#f0b030" stroke="#5a3a00" stroke-width="3"/><path d="M14 50l-8 8" stroke="#7a4520" stroke-width="7" stroke-linecap="round"/>',
    heart: '<path d="M32 56C14 42 6 32 6 21 6 12 13 6 21 6c5 0 9 3 11 7 2-4 6-7 11-7 8 0 15 6 15 15 0 11-8 21-26 35z" fill="#ff4a5a" stroke="#7a0a14" stroke-width="3"/><path d="M14 18c1-4 4-6 8-6" stroke="#ffd0d6" stroke-width="4" fill="none" stroke-linecap="round"/>',
    power: '<path d="M8 50L40 8l4 4-28 40z" fill="#e6eefc" stroke="#2a3350" stroke-width="2.5"/><path d="M56 50L24 8l-4 4 28 40z" fill="#e6eefc" stroke="#2a3350" stroke-width="2.5"/><circle cx="14" cy="52" r="6" fill="#f0b030" stroke="#5a3a00" stroke-width="2.5"/><circle cx="50" cy="52" r="6" fill="#f0b030" stroke="#5a3a00" stroke-width="2.5"/>',
    lock: '<rect x="12" y="28" width="40" height="30" rx="6" fill="#ffd36b" stroke="#5a3a00" stroke-width="3"/><path d="M20 28v-8a12 12 0 0 1 24 0v8" fill="none" stroke="#c9d3e6" stroke-width="6"/><circle cx="32" cy="42" r="5" fill="#5a3a00"/><rect x="30" y="44" width="4" height="8" fill="#5a3a00"/>',
    star: '<path d="M32 4l8 18 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2z" fill="#ffd23a" stroke="#8a5200" stroke-width="3" stroke-linejoin="round"/><path d="M24 22l6-1" stroke="#fff6c0" stroke-width="3" stroke-linecap="round"/>',
    star0: '<path d="M32 4l8 18 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2z" fill="#3a3f5a" stroke="#1a1d2e" stroke-width="3" stroke-linejoin="round"/>',
    chest: '<path d="M6 28h52v26a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#a0521c" stroke="#3a1a05" stroke-width="3"/><path d="M6 28c0-12 10-20 26-20s26 8 26 20z" fill="#c8692a" stroke="#3a1a05" stroke-width="3"/><path d="M6 28h52" stroke="#ffd36b" stroke-width="5"/><path d="M14 10v48M50 10v48" stroke="#ffd36b" stroke-width="4"/><rect x="26" y="26" width="12" height="14" rx="2" fill="#ffd36b" stroke="#3a1a05" stroke-width="2.5"/>',
    chestOpen: '<path d="M6 32h52v22a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#a0521c" stroke="#3a1a05" stroke-width="3"/><path d="M8 30L14 6h36l6 24z" fill="#5a2a0a" stroke="#3a1a05" stroke-width="3"/><circle cx="32" cy="28" r="12" fill="#ffe27a"/><path d="M6 32h52" stroke="#ffd36b" stroke-width="5"/>',
    gift: '<rect x="8" y="24" width="48" height="34" rx="4" fill="#e8434a" stroke="#5a0a10" stroke-width="3"/><rect x="5" y="18" width="54" height="12" rx="3" fill="#ff6a6a" stroke="#5a0a10" stroke-width="3"/><path d="M32 18v40" stroke="#ffd36b" stroke-width="8"/><path d="M32 18c-6-12-20-12-18-2 1 4 10 3 18 2zM32 18c6-12 20-12 18-2-1 4-10 3-18 2z" fill="#ffd36b" stroke="#7a4a00" stroke-width="2.5"/>',
    scroll: '<rect x="12" y="10" width="40" height="44" rx="3" fill="#f3e2b8" stroke="#6a4a1a" stroke-width="3"/><rect x="8" y="6" width="48" height="8" rx="4" fill="#b03a2a" stroke="#4a0a05" stroke-width="2.5"/><rect x="8" y="50" width="48" height="8" rx="4" fill="#b03a2a" stroke="#4a0a05" stroke-width="2.5"/><path d="M20 24h24M20 32h24M20 40h16" stroke="#6a4a1a" stroke-width="3" stroke-linecap="round"/>',
    mail: '<rect x="6" y="14" width="52" height="38" rx="5" fill="#f5f0e0" stroke="#3a3a5a" stroke-width="3"/><path d="M8 17l24 19 24-19" fill="none" stroke="#3a3a5a" stroke-width="3"/><circle cx="32" cy="38" r="6" fill="#d0283a"/>',
    gear: '<path d="M27 4h10l2 8 7 3 7-5 7 7-5 7 3 7 8 2v10l-8 2-3 7 5 7-7 7-7-5-7 3-2 8H27l-2-8-7-3-7 5-7-7 5-7-3-7-8-2V27l8-2 3-7-5-7 7-7 7 5 7-3z" fill="#aab8d8" stroke="#2a3350" stroke-width="3" transform="scale(.94) translate(2 2)"/><circle cx="32" cy="32" r="9" fill="#2a3350"/>',
    back: '<path d="M40 10L18 32l22 22" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
    arrowL: '<path d="M44 6L12 38l32 32z" fill="#ffd36b" stroke="#6b4a12" stroke-width="4" stroke-linejoin="round"/>',
    arrowR: '<path d="M20 6l32 32-32 32z" fill="#ffd36b" stroke="#6b4a12" stroke-width="4" stroke-linejoin="round"/>',
    note: '<path d="M24 46V12l28-6v34" fill="none" stroke="#fff" stroke-width="5"/><circle cx="18" cy="46" r="8" fill="#fff"/><circle cx="46" cy="40" r="8" fill="#fff"/>',
    noteOff: '<path d="M24 46V12l28-6v34" fill="none" stroke="#889" stroke-width="5"/><circle cx="18" cy="46" r="8" fill="#889"/><circle cx="46" cy="40" r="8" fill="#889"/><path d="M8 8l48 48" stroke="#e33" stroke-width="6" stroke-linecap="round"/>',
    /* 탭 */
    tShop: '<path d="M6 26L12 8h40l6 18z" fill="#e8434a" stroke="#4a0a10" stroke-width="3"/><path d="M6 26h52v4a8 8 0 0 1-13 0 8 8 0 0 1-13 0 8 8 0 0 1-13 0 8 8 0 0 1-13 0z" fill="#fff" stroke="#4a0a10" stroke-width="3"/><rect x="10" y="34" width="44" height="24" rx="3" fill="#c8823a" stroke="#4a2a05" stroke-width="3"/><rect x="26" y="40" width="12" height="18" fill="#5a2a0a"/>',
    tEquip: '<ellipse cx="32" cy="44" rx="28" ry="9" fill="#2a2a3a" stroke="#0a0a14" stroke-width="3"/><path d="M20 44V20a12 6 0 0 1 24 0v24" fill="#3a3a52" stroke="#0a0a14" stroke-width="3"/><ellipse cx="32" cy="20" rx="12" ry="5" fill="#4a4a66" stroke="#0a0a14" stroke-width="2.5"/><path d="M20 38h24" stroke="#d0283a" stroke-width="4"/><path d="M14 46c4 2 8 3 14 3" stroke="#8a8aa8" stroke-width="2.5" fill="none"/>',
    tAdv: '<circle cx="32" cy="32" r="29" fill="url(#gAdv)" stroke="#6b2a00" stroke-width="3"/><circle cx="32" cy="32" r="22" fill="none" stroke="#ffe9a0" stroke-width="2.5" stroke-dasharray="4 4"/><path d="M20 46L44 14M44 46L20 14" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M20 46L44 14M44 46L20 14" stroke="#2a3350" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="30" r="6" fill="#ffd36b" stroke="#6b2a00" stroke-width="2.5"/>',
    tComp: '<circle cx="22" cy="24" r="11" fill="#7fd36a" stroke="#1a4a10" stroke-width="3"/><path d="M18 13l4-8 4 8" fill="#f0e0c0" stroke="#1a4a10" stroke-width="2"/><path d="M4 56c0-12 8-18 18-18s18 6 18 18z" fill="#ff8a2a" stroke="#5a2a00" stroke-width="3"/><circle cx="44" cy="22" r="10" fill="#8fa8d8" stroke="#1a2a5a" stroke-width="3"/><path d="M28 56c0-10 7-16 16-16s16 6 16 16z" fill="#4a7ad8" stroke="#1a2a5a" stroke-width="3"/>',
    tPower: '<rect x="14" y="4" width="36" height="56" rx="3" fill="#ffe27a" stroke="#8a4a00" stroke-width="3"/><path d="M32 12c5 7 9 10 8 16-1 5-4 7-8 7s-8-2-8-7c0-5 3-8 4-12 1 3 2 4 4 5-1-3-1-6 0-9z" fill="#e8343a"/><path d="M22 42h20M22 48h20M26 54h12" stroke="#b02a1a" stroke-width="3" stroke-linecap="round"/>',
    /* 장비 칸 */
    bow: '<path d="M18 6c22 6 30 26 24 52" fill="none" stroke="#7a4520" stroke-width="7" stroke-linecap="round"/><path d="M18 6c22 6 30 26 24 52" fill="none" stroke="#c8823a" stroke-width="3" stroke-linecap="round"/><path d="M18 6L42 58" stroke="#eee" stroke-width="2"/><path d="M8 44L50 18" stroke="#5a3a1a" stroke-width="4"/><path d="M50 18l-10 0 6 6z" fill="#ccd" stroke="#333" stroke-width="2"/><path d="M8 44l2 8 6-4z" fill="#e33"/>',
    hat: '<ellipse cx="32" cy="42" rx="29" ry="9" fill="#2a2a3a" stroke="#0a0a14" stroke-width="3"/><path d="M21 42V18a11 5 0 0 1 22 0v24" fill="#3a3a52" stroke="#0a0a14" stroke-width="3"/><path d="M21 36h22" stroke="#d0283a" stroke-width="4"/><path d="M26 44c-2 6-3 10-2 16M38 44c2 6 3 10 2 16" stroke="#d0283a" stroke-width="2.5" fill="none"/>',
    robe: '<path d="M22 6h20l14 12-6 8-6-4v36H20V22l-6 4-6-8z" fill="#f2f4fa" stroke="#3a4060" stroke-width="3" stroke-linejoin="round"/><path d="M22 6l10 14 10-14" fill="none" stroke="#3a4060" stroke-width="3"/><path d="M20 34h24" stroke="#d0283a" stroke-width="6"/><path d="M34 34l6 16" stroke="#d0283a" stroke-width="4"/>',
    arm: '<path d="M14 14h30l8 36H20z" fill="#7a4a2a" stroke="#2a1505" stroke-width="3" stroke-linejoin="round"/><path d="M16 24h31M18 34h31M19 44h31" stroke="#c8a06a" stroke-width="3"/><rect x="12" y="8" width="34" height="8" rx="3" fill="#c8823a" stroke="#2a1505" stroke-width="2.5"/>',
    shoes: '<path d="M6 40c0-8 6-12 12-12h14c6 0 8 6 14 8l10 4c3 1 3 6 0 8H10c-3 0-4-3-4-8z" fill="#2a2a3a" stroke="#0a0a14" stroke-width="3"/><path d="M6 46h50" stroke="#e8e0c8" stroke-width="4"/><path d="M50 38c4-6 8-6 10-4" fill="none" stroke="#2a2a3a" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="36" r="3" fill="#d0283a"/>',
    norigae: '<circle cx="32" cy="12" r="6" fill="none" stroke="#d0283a" stroke-width="3"/><path d="M32 18v6" stroke="#d0283a" stroke-width="3"/><path d="M32 24l10 10-10 10-10-10z" fill="#ff5a6a" stroke="#6a0a14" stroke-width="3"/><circle cx="32" cy="34" r="4" fill="#ffd36b"/><path d="M26 44l-2 16M32 44v18M38 44l2 16" stroke="#d0283a" stroke-width="3" stroke-linecap="round"/>',
    /* 원소 */
    elFire: '<circle cx="32" cy="32" r="28" fill="#c0301b" stroke="#fff" stroke-width="3"/><path d="M32 10c8 10 14 14 13 24-1 8-6 12-13 12s-12-4-13-12c-1-8 5-12 7-18 1 5 4 7 6 8-1-5-1-10 0-14z" fill="#ffb02a"/><path d="M32 26c3 5 6 7 5 11-1 3-3 5-5 5s-5-2-5-5c0-3 2-5 3-8 0 2 1 3 2 3z" fill="#fff3a0"/>',
    elWater: '<circle cx="32" cy="32" r="28" fill="#1d62c9" stroke="#fff" stroke-width="3"/><path d="M32 10c8 12 16 20 16 28a16 16 0 0 1-32 0c0-8 8-16 16-28z" fill="#7fd0ff"/><path d="M24 38c0 5 3 8 7 9" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
    elSun: '<circle cx="32" cy="32" r="28" fill="#d48a00" stroke="#fff" stroke-width="3"/><circle cx="32" cy="32" r="11" fill="#fff3a0"/><path d="M32 8v8M32 48v8M8 32h8M48 32h8M15 15l6 6M43 43l6 6M49 15l-6 6M21 43l-6 6" stroke="#fff3a0" stroke-width="4" stroke-linecap="round"/>',
    /* 신력 */
    skArrow: '<path d="M8 56L50 14" stroke="#7a4520" stroke-width="5" stroke-linecap="round"/><path d="M56 8l-4 16-12-12z" fill="#dfe8f5" stroke="#2a3350" stroke-width="2.5"/><path d="M8 56l2-12 6 6zM14 50l-2-10 8 4z" fill="#e33" stroke="#600" stroke-width="2"/><path d="M20 30L38 12M30 50l18-18" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>',
    skGun: '<rect x="8" y="24" width="40" height="16" rx="6" fill="#5a5a6a" stroke="#1a1a24" stroke-width="3"/><rect x="44" y="20" width="10" height="24" rx="3" fill="#7a7a8a" stroke="#1a1a24" stroke-width="3"/><circle cx="20" cy="48" r="8" fill="#7a4520" stroke="#2a1505" stroke-width="3"/><path d="M56 32h6" stroke="#ffb02a" stroke-width="6" stroke-linecap="round"/><path d="M14 28h26" stroke="#9a9aaa" stroke-width="3"/>',
    skFire: '<rect x="16" y="6" width="32" height="52" rx="3" fill="#ffe27a" stroke="#8a4a00" stroke-width="3"/><path d="M32 14c6 8 11 12 10 19-1 6-5 9-10 9s-9-3-10-9c-1-6 4-10 5-14 1 4 3 5 5 6-1-4-1-7 0-11z" fill="#e8343a"/><path d="M24 50h16" stroke="#b02a1a" stroke-width="3"/>',
    skIce: '<path d="M32 4v56M8 18l48 28M56 18L8 46" stroke="#bfefff" stroke-width="5" stroke-linecap="round"/><path d="M32 4v56M8 18l48 28M56 18L8 46" stroke="#3aa0e8" stroke-width="2" stroke-linecap="round"/><path d="M26 10l6 6 6-6M26 54l6-6 6 6" fill="none" stroke="#bfefff" stroke-width="3.5"/><circle cx="32" cy="32" r="6" fill="#fff"/>',
    skThunder: '<path d="M36 4L12 36h16l-6 24 30-36H34z" fill="#ffe14a" stroke="#6a4a00" stroke-width="3" stroke-linejoin="round"/><path d="M30 14l-8 14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    skTurtle: '<ellipse cx="32" cy="36" rx="22" ry="16" fill="#2a6a4a" stroke="#0a2a1a" stroke-width="3"/><path d="M22 30l10-8 10 8-4 10H26z" fill="#4a9a6a" stroke="#0a2a1a" stroke-width="2"/><circle cx="54" cy="30" r="6" fill="#4a9a6a" stroke="#0a2a1a" stroke-width="2.5"/><path d="M10 36c-6-10 0-24 14-24" stroke="#5a7a2a" stroke-width="5" fill="none" stroke-linecap="round"/>',
    skPhoenix: '<path d="M32 54c-4-10-2-20 0-24 2 4 4 14 0 24z" fill="#ff7a1a"/><path d="M32 30C20 26 8 30 4 16c10 4 18 2 26 8zM32 30c12-4 24 0 28-14-10 4-18 2-26 8z" fill="#e8343a" stroke="#6a0a00" stroke-width="2.5"/><circle cx="32" cy="22" r="8" fill="#ff9a2a" stroke="#6a0a00" stroke-width="2.5"/><path d="M38 20l8 2-8 3z" fill="#ffd36b"/><path d="M26 56c2-8 4-6 6-2 2-4 4-6 6 2" fill="none" stroke="#ffd36b" stroke-width="3"/>',
    skTiger: '<circle cx="32" cy="34" r="22" fill="#f4f4f0" stroke="#2a2a2a" stroke-width="3"/><path d="M12 22l-2-12 12 6M52 22l2-12-12 6" fill="#f4f4f0" stroke="#2a2a2a" stroke-width="3"/><path d="M32 14v8M24 16l2 7M40 16l-2 7M12 34h8M44 34h8" stroke="#2a2a2a" stroke-width="3.5" stroke-linecap="round"/><circle cx="24" cy="32" r="3.5" fill="#3a9ae8"/><circle cx="40" cy="32" r="3.5" fill="#3a9ae8"/><path d="M26 44c4 4 8 4 12 0" stroke="#2a2a2a" stroke-width="3" fill="none"/><path d="M29 40h6l-3 3z" fill="#e88"/>',
    skGhost: '<path d="M32 6c12 0 20 10 20 22v28l-6-5-7 6-7-6-7 6-7-6-6 5V28C12 16 20 6 32 6z" fill="#c890ff" stroke="#3a0a70" stroke-width="3"/><circle cx="25" cy="28" r="5" fill="#2a0050"/><circle cx="39" cy="28" r="5" fill="#2a0050"/><path d="M18 18c3-5 8-7 12-7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
    skMeteor: '<path d="M6 6l26 18M14 4l22 22M4 14l22 16" stroke="#ffb02a" stroke-width="5" stroke-linecap="round" opacity=".8"/><circle cx="40" cy="40" r="18" fill="#5a2a8a" stroke="#1a0530" stroke-width="3"/><path d="M30 34l8 4 4-8M36 48l6-6 8 2" stroke="#ffd36b" stroke-width="3" fill="none"/>',
    skFan: '<path d="M32 56L6 22a34 34 0 0 1 52 0z" fill="#ff8aa8" stroke="#6a0a2a" stroke-width="3" stroke-linejoin="round"/><path d="M32 56L14 14M32 56L32 8M32 56L50 14" stroke="#6a0a2a" stroke-width="2.5"/><circle cx="32" cy="54" r="4" fill="#ffd36b" stroke="#6a0a2a" stroke-width="2"/>',
    skVortex: '<path d="M32 32m-4 0a4 4 0 1 1 8 0a10 10 0 1 1-20 0a16 16 0 1 1 32 0a22 22 0 1 1-44 0" fill="none" stroke="#ffb02a" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="32" r="3" fill="#fff3a0"/>',    skDragon: '<path d="M8 50c10-4 10-16 20-18s14 8 22 2 6-18 6-18" fill="none" stroke="#2a8ad8" stroke-width="10" stroke-linecap="round"/><path d="M8 50c10-4 10-16 20-18s14 8 22 2 6-18 6-18" fill="none" stroke="#9fe0ff" stroke-width="3" stroke-dasharray="3 6" stroke-linecap="round"/><circle cx="54" cy="12" r="7" fill="#2a8ad8" stroke="#0a3a6a" stroke-width="2.5"/><circle cx="14" cy="18" r="7" fill="#fff6c0" stroke="#d4a000" stroke-width="3"/>'
  };
  const DEFS = '<svg width="0" height="0" style="position:absolute"><defs>' +
    '<linearGradient id="gCoin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#ffc83a"/><stop offset="1" stop-color="#e08a10"/></linearGradient>' +
    '<linearGradient id="gJade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9dffc8"/><stop offset=".5" stop-color="#2ad07a"/><stop offset="1" stop-color="#0a8a4a"/></linearGradient>' +
    '<linearGradient id="gStone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d0ff"/><stop offset=".5" stop-color="#b070ff"/><stop offset="1" stop-color="#6a20c0"/></linearGradient>' +
    '<radialGradient id="gAdv" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffd66a"/><stop offset=".6" stop-color="#f08a10"/><stop offset="1" stop-color="#b04a00"/></radialGradient>' +
    '</defs></svg>';
  const icL = (k, cls) => '<img class="ic lobic ' + (cls || '') + '" src="img/ui/lob_' + k + '.webp?v=1" alt="" draggable="false">';   /* LOBIC1 로비 아이콘 그림 */
  const ic = (n, cls) => '<svg class="ic ' + (cls || '') + '" viewBox="0 0 64 64">' + (I[n] || '') + '</svg>';

  /* ---------------- 자료 ---------------- */
  const CH_NAMES = ['역병 도는 마을', '버려진 장터', '눈 덮인 고개', '불타는 관아', '안개 낀 나루', '무너진 산성', '귀신 나는 서원', '얼어붙은 궁궐 뒤뜰', '황천 다리', '역병 든 궁궐'];
  const CH_THEME = ['village', 'market', 'snow', 'fire', 'mist', 'fort', 'ghost', 'ice', 'hell', 'palace'];
  const chapters = () => {
    const J = (window.JZB && window.JZB.CHAPTERS) || (window.JZD && window.JZD.CHAPTERS);
    if (J && J.length) return J.map((c, i) => ({ n: c.n || i + 1, name: c.name || CH_NAMES[i] || ('챕터 ' + (i + 1)), theme: c.theme || CH_THEME[i], waves: c.waves || c.nights || 4 }));
    return CH_NAMES.map((name, i) => ({ n: i + 1, name, theme: CH_THEME[i], waves: 4 + Math.floor(i / 2) }));
  };
  const GR = [
    { n: '일반', c: '#a7adb8' }, { n: '고급', c: '#7df06a' }, { n: '희귀', c: '#6cc6ff' },
    { n: '영웅', c: '#e39bff' }, { n: '전설', c: '#ffd36b' }, { n: '유니크', c: '#4cff9a' }, { n: '신화', c: '#ff3a3a' }];
  /* 장비 개편(11-27): 등급은 7개로 끝. 긴 성장은 티어(T1~T10, 30장마다)·품질·강화·별로. 등급마다 나오는 장(1막 1~30, 악몽 2막 31~60 …) */
  const GATE = [1, 5, 15, 30, 90, 120, 200]; /*ECO1-gate 전설 정식 90장(권장안 D)*/
  const progCh = () => Math.max(1, (S.chap || 1) - 1, S.nm && S.nm.chap > 1 ? 30 + S.nm.chap - 1 : 0, S.nm && S.nm.stars && (S.nm.stars[30] || 0) >= 1 ? 60 : 0, S.a3 && S.a3.chap > 1 ? 60 + S.a3.chap - 1 : 0, S.ax ? Math.max(0, ...Object.keys(S.ax).map(k => S.ax[k] && S.ax[k].stars && (S.ax[k].stars[30] || 0) >= 1 ? 30 * k : S.ax[k] && S.ax[k].chap > 1 ? 30 * (k - 1) + S.ax[k].chap - 1 : 0)) : 0);   /* 3막 = 61~90장 */
  const maxG = c => { let g = 0; for (let i = 0; i < GATE.length; i++) if (GATE[i] <= c) g = i; return g; };
  const curTier = c => Math.min(10, 1 + Math.floor(((c || progCh()) - 1) / 30));
  /* '가끔' 단계(사용자 11-27: 전설은 가끔 나와야): [등급, 시작장, 정식장, {box:우두머리 상자, gacha:뽑기, nem:숙적}] */
  const RARE = [[3, 15, 30, { box: 0.08 }], [4, 10, 30, { box: 0.005, nem: 0.03, gacha: 0.005 }], [4, 30, 90, { box: 0.01, nem: 0.03, gacha: 0.01 }], [5, 90, 120, { box: 0.015, nem: 0.02 }], [6, 160, 200, { nem: 0.01 }]]; /*ECO1-rare*/
  let RARE_HIT = null;
  function rareUp(g, c, kind) { for (const [rg, a, b, p] of RARE) if (c >= a && c < b && rg > g && Math.random() < (p[kind] || 0)) { g = rg; RARE_HIT = rg; } return g; }
  function rareShow(it) { if (!it || !RARE_HIT || it.g < 3) return; RARE_HIT = null; it.rare = 1; setTimeout(() => { try { if (window.KZSFX && it.g >= 4) KZSFX.play('legend'); toast('✨ ' + GR[it.g].n + ' 획득! · ' + itemName(it)); const b = document.createElement('div'); b.className = 'rarebeam g' + it.g; b.innerHTML = '<b>' + GR[it.g].n + ' 획득!</b><span>' + itemName(it) + '</span>'; document.body.appendChild(b); setTimeout(() => b.remove(), 2600); } catch (e) {} }, 300); }
  /* 부가 옵션 13종·고유 효과 15종: 전투에는 기존 fx 키로 넘긴다(afxSum) */
  const AFX = { atkP: ['공격력', 2, 6, '%'], hpP: ['체력', 3, 8, '%'], crit: ['치명 확률', 1, 4, '%'], critD: ['치명 피해', 5, 15, '%'], aspd: ['공격 속도', 2, 6, '%'], mspd: ['이동 속도', 2, 5, '%'], cdr: ['기술 대기 감소', 2, 6, '%'], towerP: ['시설 피해', 3, 9, '%'], heroP: ['영웅 피해', 3, 9, '%'], gold: ['엽전 획득', 4, 12, '%'], ls: ['피흡', 0.5, 2, '%'], eliteP: ['정예·우두머리 피해', 3, 9, '%'], dmgCut: ['받는 피해 감소', 1, 4, '%'] };
  const AFX_FX = { crit: ['crit10', 10], critD: ['critDmg30', 30], aspd: ['haste10', 10], mspd: ['speed10', 10], cdr: ['skillCd10', 10], towerP: ['build20', 20], heroP: ['compDmg30', 30], gold: ['coin30', 30], ls: ['ls', 1], eliteP: ['eliteDmg25', 25], dmgCut: ['dmgCut10', 10] };
  const UQ = { cgArrow: ['천궁의 세 화살', '화살이 세 갈래로 나가 적을 둘씩 꿰뚫는다', { tripleArrow: 1, pierce1: 2, multi1: 1 }], cgHunt: ['하늘 사냥', '정예·우두머리 피해 +60%, 치명 피해 +60%', { eliteDmg25: 2.4, critDmg30: 2 }], cheoyong: ['처용의 분노', '처치한 적이 폭발한다', { killBlast: 1 }], haechi: ['해치의 불씨', '쏘는 속도 +15%, 치명 피해 +30%', { haste15: 1, critDmg30: 1 }], jeoseung: ['저승사자의 낫', '체력 10% 아래 일반 적은 바로 쓰러진다', { execute: 1 }], cheolgap: ['철갑 반사', '가까이서 때린 적에게 피해를 돌려준다', { thorns: 1 }], okhwang: ['옥황의 축복', '5초마다 체력 3% 회복', { regen: 1 }], sabang: ['사방신의 가호', '체력 30% 아래 2초 무적', { lastStand: 1 }], sinmyeong: ['신명', '큰 기술 대기 -20%', { ultCd20: 1 }], janggun: ['장군의 기백', '시설 위력 +20%', { build20: 1 }], heuphyeol: ['흡혈 부적', '피흡 +3%', { ls: 3 }], baram: ['바람신', '이동 +10%, 10% 회피', { speed10: 1, dodge10: 1 }], geumdukkeobi: ['금두꺼비', '엽전 +60%', { coin30: 2 }], gwisin: ['귀신잡이', '정예·우두머리 피해 +50%', { eliteDmg25: 2 }], ssanggeom: ['쌍검무', '쏘는 속도 +25%', { haste10: 2.5 }], cheondung: ['천둥 부적', '치명 확률 +15%', { crit5: 3 }], dokkaebi: ['도깨비 방망이', '동료 피해 +40%', { compDmg30: 1.35 }] };
  function rollAffix(it) { const g = it.g || 0, n = [0, 1, 1 + (Math.random() < 0.5 ? 1 : 0), 2, 3, 3 + (Math.random() < 0.5 ? 1 : 0), 4][g], gm = [1, 1, 1.2, 1.4, 1.7, 2, 2.4][g], ks = Object.keys(AFX).sort(() => Math.random() - 0.5).slice(0, n); it.af = ks.map(k => { const A = AFX[k], v = (A[1] + Math.random() * (A[2] - A[1])) * gm; return [k, Math.round(v * 10) / 10]; }); const uk = Object.keys(UQ).sort(() => Math.random() - 0.5); it.uq = g >= 6 ? uk.slice(0, 2) : g === 5 ? uk.slice(0, 1) : g === 4 && Math.random() < 0.3 ? uk.slice(0, 1) : []; }
  function afxSum(eqList) { const fx = {}, add = (k, v) => { fx[k] = (fx[k] || 0) + v; }; for (const it of eqList || Object.values(S.equip).map(byUid).filter(Boolean)) { for (const [k, v] of (it.af || [])) if (AFX_FX[k]) add(AFX_FX[k][0], v / AFX_FX[k][1]); for (const u of (it.uq || [])) if (UQ[u]) for (const k in UQ[u][2]) add(k, UQ[u][2][k]); } return fx; }
  const afPct = (k) => { let s = 0; for (const it of Object.values(S.equip).map(byUid).filter(Boolean)) for (const [kk, v] of (it.af || [])) if (kk === k) s += v; return s; };
  function powerWith(it) { const old = S.equip[it.slot]; S.equip[it.slot] = it.uid; const st = stats(); S.equip[it.slot] = old; return st; }
  const afHtml = it => (it.af && it.af.length ? '<p style="font-size:var(--fs-tag);color:#9fe0ff">' + it.af.map(([k, v]) => AFX[k][0] + ' +' + v + AFX[k][3]).join(' · ') + '</p>' : '') + (it.uq && it.uq.length ? it.uq.map(u => '<p style="font-size:var(--fs-tag);color:' + (it.g >= 6 ? '#ff7a5a' : it.g === 5 ? '#4cff9a' : '#ffd36b') + '">★ ' + UQ[u][0] + ' · ' + UQ[u][1] + '</p>').join('') : '') + '<p style="font-size:var(--fs-tag);opacity:.75">품질 ' + (it.q || 100) + '% · T' + (it.mg ? curTier() : it.t || 1) + '</p>';
  const GMUL = [1, 1.6, 2.6, 4.2, 7, 9.5, 12];
  const SLOTS = [
    { id: 'weapon', n: '무기', ic: 'bow', st: 'atk', base: 20, names: ['나무 활', '각궁', '흑각궁', '용각궁', '천궁', '청룡궁', '신궁'] },
    { id: 'hat', n: '갓', ic: 'hat', st: 'hp', base: 70, names: ['삿갓', '흑립', '옥로립', '주립', '금관립', '비취 금관립', '신령 갓'] },
    { id: 'robe', n: '도포', ic: 'robe', st: 'hp', base: 100, names: ['무명 도포', '비단 도포', '청 도포', '자색 도포', '금실 도포', '봉황 도포', '신선 도포'] },
    { id: 'arm', n: '토시', ic: 'arm', st: 'atk', base: 12, names: ['가죽 토시', '쇠 토시', '은 토시', '자개 토시', '금 토시', '비취 토시', '용 토시'] },
    { id: 'shoes', n: '신', ic: 'shoes', st: 'hp', base: 55, names: ['짚신', '미투리', '가죽신', '태사혜', '운혜', '청운혜', '구름신'] },
    { id: 'norigae', n: '노리개', ic: 'norigae', st: 'atk', base: 15, names: ['매듭 노리개', '호박 노리개', '산호 노리개', '비취 노리개', '금 노리개', '옥룡 노리개', '삼작 신물'] }];
  const SLOT = Object.fromEntries(SLOTS.map(s => [s.id, s]));
  /* 영웅: g 는 등급 번호 (0 일반, 2 희귀, 3 영웅, 4 전설) */
  const COMPS = [
    { id: 'sumunjang', n: '강쇠 · 수문장', g: 2, el: 'sword', eln: '극 · 철벽', img: 'img/ui/hero_sumunjang.webp?v=1', role: '방어 · 막기', ult: '철벽', desc: '성문을 지키는 금빛 갑옷의 수문장이에요. 극을 크게 휘두르고 받는 피해가 적어요. 큰 기술 철벽은 방패 벽으로 적 화살을 막아요.', bonus: 'hp' },
    { id: 'hwawon', n: '김홍도 · 화원', g: 2, el: 'tPower', eln: '붓 · 그림', img: 'img/ui/hero_hwawon.webp?v=1', role: '소환 · 원거리', ult: '풍속화', desc: '단원 김홍도, 도화서의 화원이에요. 먹물 붓 획을 날리고, 그림 병사가 가끔 튀어나와 도와요. 큰 기술 풍속화는 그림 속 사람들을 불러내요.', bonus: 'atk' },
    { id: 'uibyeong', n: '곽재우 · 의병장', g: 2, el: 'elFire', eln: '칼 · 의병', img: 'img/ui/hero_uibyeong.webp?v=1', role: '돌격 · 역전', ult: '홍의장군', desc: '임진왜란 때 홍의장군으로 이름난 의병장이에요. 사당이 위험할수록 더 세게 싸워요. 큰 기술 홍의장군은 의병 여섯과 함께 돌격해요.', bonus: 'atk' },
    { id: 'haenyeo', n: '김만덕 · 해녀', g: 1, el: 'elWater', eln: '물질 · 빗창', img: 'img/ui/hero_haenyeo.webp?v=1', role: '느리게 · 되돌이', ult: '물질', desc: '굶주린 제주 사람들을 도운 제주의 의인이에요. 빗창을 던지면 되돌아오고, 맞은 적은 물에 젖어 느려져요. 큰 기술 물질은 물살로 적을 띄워요.', bonus: 'hp' },
    { id: 'daejang', n: '최무선 · 화약 장인', g: 1, el: 'elFire', eln: '망치 · 담금질', img: 'img/ui/hero_daejang.webp?v=1', role: '탑·병사 강화', ult: '담금질', desc: '화약과 화포를 만든 장인이에요. 망치로 내려찍고, 곁의 탑과 병사를 단련해 공격을 높여요. 큰 기술 담금질은 8초 동안 탑·병사 공격을 크게 올려요.', bonus: 'atk' },
    { id: 'posu', n: '홍범도 · 포수', g: 1, el: 'skGun', eln: '사냥 · 화승총', img: 'img/ui/hero_posu.webp?v=1', role: '원거리 저격', ult: '호랑이 사냥', desc: '범 잡던 산포수 출신의 명사수예요. 화승총은 멀리 있는 적일수록 더 아프게 맞혀요. 큰 기술 호랑이 사냥은 가장 강한 적에게 큰 한 발을 쏴요.', bonus: 'atk' },
    { id: 'dosa', n: '이지함 · 도사', g: 1, el: 'skFan', eln: '부적 · 바람', img: 'img/ui/hero_dosa.webp?v=1', role: '밀어내기', ult: '회오리 부적', desc: '토정비결로 이름난 토정 선생이에요. 부적이 붙은 적은 2초 뒤 바람에 밀려나요. 큰 기술 회오리 부적은 회오리 셋이 적을 쫓아다녀요.', bonus: 'hp' },
    { id: 'gwangdae', n: '바우덕이 · 줄타기 광대', g: 1, el: 'skFan', eln: '부채 · 줄타기', img: 'img/ui/hero_gwangdae.webp?v=1', role: '회피 · 부메랑', ult: '줄타기', desc: '남사당패의 이름난 줄타기 명인이에요. 부채를 던지면 되돌아오고, 날랜 몸으로 공격을 가끔 피해요. 큰 기술 줄타기는 공중 줄 위에서 부채 비를 내려요.', bonus: 'atk' },
    { id: 'bobusang', n: '백달원 · 보부상', g: 0, el: 'tPower', eln: '장사 · 엽전', img: 'img/ui/hero_bobusang.webp?v=1', role: '엽전 벌이', ult: '장날', desc: '보부상의 시조로 전해지는 장꾼이에요. 엽전 꾸러미를 던져 적 사이를 튕기고, 맞힐 때 가끔 엽전을 얻어요. 큰 기술 장날은 엽전 비를 내려요.', bonus: 'atk' },
    { id: 'dongja', n: '무념 · 동자승', g: 0, el: 'tPower', eln: '목탁 · 염주', img: 'img/ui/hero_dongja.webp?v=1', role: '둘레 공격', ult: '백팔 염주', desc: '산사의 꼬마 스님이에요. 목탁 소리로 둘레의 적을 쳐요. 큰 기술 백팔 염주는 빛나는 염주 고리를 세 번 퍼뜨려요.', bonus: 'hp' },
    { id: 'podol', n: '장붕익 · 포도대장', g: 0, el: 'sword', eln: '포박 · 방망이', img: 'img/ui/hero_podol.webp?v=1', role: '포박', ult: '오랏줄', desc: '영조 때 한양의 도적을 잡던 이름난 포도대장이에요. 육모방망이로 찌르고, 가끔 포승줄로 적을 잠깐 묶어요. 큰 기술 오랏줄은 앞의 적 여럿을 3초 동안 묶어요.', bonus: 'hp' },
    { id: 'heojun', n: '허준', g: 4, el: 'tPower', eln: '의술 · 침', img: 'img/ui/hero_heojun.webp?v=1', role: '치유 · 침술', ult: '동의보감: 역병 치료', desc: '조선의 명의예요. 금빛 침을 부채꼴로 날려 적을 늦추고, 곁의 아군을 치료해요. 침을 여러 번 맞은 적은 맥이 짚혀 더 아파요. 큰 기술 역병 치료는 넓은 범위의 좀비를 치료해 사람으로 되돌려요.', bonus: 'hp' },
    { id: 'jangyeongsil', n: '장영실', g: 4, el: 'skGun', eln: '발명 · 화포', img: 'img/ui/hero_jangyeongsil.webp?v=4', role: '장치 설치', ult: '자격루의 종', desc: '조선 최고의 발명가예요. 작은 화포 장치를 세워 한동안 저절로 쏘게 해요. 큰 기술 자격루의 종은 아군 공격 속도를 크게 올려요. 화차와 짝이면 장치가 더 세고 오래가요.', bonus: 'atk' },
    { id: 'kimchungseon', n: '김충선', g: 4, el: 'sword', eln: '암살 · 왜검', img: 'img/ui/hero_kimchungseon.webp?v=4', role: '암살', ult: '귀순의 칼', desc: '임진왜란 때 조선에 귀화한 사무라이 사야가예요. 적진의 원거리·마법 좀비만 노려 뒤로 순간이동해 베어요. 큰 기술 귀순의 칼은 화면 안 원거리·마법 적을 차례로 벱니다.', bonus: 'atk' },
    { id: 'daejanggeum', n: '대장금', g: 4, el: 'tPower', eln: '치유 · 약선', img: 'img/ui/hero_daejanggeum.webp?v=4', role: '회복', ult: '어의의 탕약', desc: '조선 최초의 어의녀예요. 약재 주머니를 던지며 처용과 동료를 치유해요. 큰 기술 어의의 탕약은 사당과 시설을 크게 회복하고 받는 피해를 줄여요.', bonus: 'hp' },
    { id: 'jeonwoochi', n: '전우치', g: 4, el: 'skThunder', eln: '도술 · 검기', img: 'img/ui/hero_jeonwoochi.webp?v=5', role: '도술 검객', ult: '화중병', desc: '도술을 부리는 검객이에요. 칼을 휘둘러 적을 꿰뚫는 검기를 날려요. 큰 기술 화중병은 그림 속 먹물 병사 여섯을 불러내요.', bonus: 'atk' },
    { id: 'bari', n: '바리공주', g: 4, el: 'skGhost', eln: '혼령술', img: 'img/ui/hero_bari.webp?v=4', role: '혼령 소환', ult: '저승길 인도', desc: '저승길을 안내하는 무조신이에요. 곁에서 쓰러진 좀비의 혼을 인도해 잠시 아군 혼령으로 싸우게 해요.', bonus: 'atk' },
    { id: 'imugi', n: '이무기', g: 4, el: 'elFire', eln: '비행 · 불', img: 'img/ui/hero_imugi.webp?v=4', role: '비행 화염', ult: '승천', desc: '승천을 꿈꾸는 비룡이에요. 하늘을 날며 불길을 뿜어요. 큰 기술 승천은 날아오르며 불덩이 비를 쏟아요.', bonus: 'atk' },
    { id: 'sadaham', n: '화랑 사다함', g: 3, el: 'sword', eln: '근거리 · 검무', img: 'img/ui/hero_sadaham.webp?v=4', role: '근거리', ult: '화랑 검무', desc: '열다섯에 대가야를 친 신라 화랑이에요. 적 사이를 오가며 세 번 연달아 베어요.', bonus: 'atk' },
    { id: 'samyeong', n: '사명대사', g: 3, el: 'tPower', eln: '권법 · 승병', img: 'img/ui/hero_samyeong.webp?v=4', role: '권법', ult: '승병 봉기', desc: '임진왜란의 승병장이에요. 권법 연타로 적을 기절시키고, 큰 기술로 승병을 불러 앞을 막아요.', bonus: 'hp' },
    { id: 'yisunsin', n: '이순신', g: 4, el: 'skArrow', eln: '원거리 · 활', img: 'img/ui/hero_yisunsin.webp?v=4', role: '원거리', ult: '학익진', desc: '멀리서 화살을 쏟아부어요. 큰 기술 학익진은 학의 날개처럼 펼친 화살비로 적 무리를 덮어요.', bonus: 'atk' },
    { id: 'gangamchan', n: '강감찬', g: 4, el: 'skThunder', eln: '번개', img: 'img/ui/hero_gangamchan.webp?v=4', role: '번개', ult: '귀주대첩', desc: '칼끝에서 번개를 내리쳐요. 큰 기술 귀주대첩은 넓은 땅에 벼락을 연달아 떨어뜨려요.', bonus: 'atk' },
    { id: 'eulji', n: '을지문덕', g: 3, el: 'sword', eln: '근거리 · 검', img: 'img/ui/hero_eulji.webp?v=4', role: '근거리', ult: '살수대첩', desc: '앞장서서 검으로 적을 베어요. 큰 기술 살수대첩은 거센 물살로 적을 쓸어 버려요.', bonus: 'hp' },
    { id: 'wonhyo', n: '원효대사', g: 3, el: 'tPower', eln: '법사 · 염주', img: 'img/ui/hero_wonhyo.webp?v=4', role: '법사', ult: '정화 결계', desc: '염주에서 빛줄기를 쏘아요. 큰 기술 정화 결계는 둘레의 역병을 씻어 내고 아군을 지켜요.', bonus: 'hp' },
    { id: 'gumiho', n: '구미호', g: 3, el: 'skGhost', eln: '여우불', img: 'img/ui/hero_gumiho.webp?v=4', role: '유도탄', ult: '홀림', desc: '여우불이 적을 쫓아가 터져요. 큰 기술 홀림은 적들을 잠시 멍하게 만들어요.', bonus: 'atk' },
    { id: 'honggildong', n: '홍길동', g: 2, el: 'skFan', eln: '분신', img: 'img/ui/hero_honggildong.webp?v=4', role: '분신', ult: '둔갑 연속베기', desc: '비수로 싸워요. 큰 기술 둔갑 연속베기는 순식간에 여러 적을 베고, 분신 둘을 7초 동안 불러 함께 싸워요.' /* HGD9t3 */, bonus: 'atk' },
    { id: 'dokkaebi', n: '도깨비', g: 0, el: 'elWater', eln: '도깨비불', img: 'img/ui/hero_dokkaebi.webp?v=4', role: '돌격', ult: '방망이 지진', desc: '도깨비방망이를 던지면 적을 뚫고 되돌아와요. 큰 기술은 방망이 지진이에요.', bonus: 'atk' }];
  const COMP = Object.fromEntries(COMPS.map(c => [c.id, c]));
  const SKILLS = [
    { id: 'ghost', n: '귀화탄', ic: 'skGhost', c: '#6a2ab0', d: '보랏빛 귀신불이 적을 쫓아가요.' },
    { id: 'meteor', n: '별똥불', ic: 'skMeteor', c: '#b0401a', d: '불타는 운석이 떨어져 불바다를 남겨요.' },
    { id: 'thunder', n: '벼락', ic: 'skThunder', c: '#a07a00', d: '하늘에서 벼락이 내리꽂혀요.' },
    { id: 'ice', n: '얼음송곳', ic: 'skIce', c: '#1d62c9', d: '얼음송곳을 부채꼴로 쏘아 얼려요.' },
    { id: 'dance', n: '처용무', ic: 'skFan', c: '#b02a5a', d: '부채가 처용 둘레를 돌며 베어요.' },
    { id: 'talisman', n: '벽사부', ic: 'skFire', c: '#a06a00', d: '부적이 날아가 터져요.' },
    { id: 'beam', n: '신궁 광선', ic: 'skArrow', c: '#a01a1a', d: '붉은 광선이 이어지며 적을 꿰뚫어요.' },
    { id: 'vortex', n: '불회오리', ic: 'skVortex', c: '#b06a00', d: '불회오리가 적을 빨아들이며 태워요.' }];

  /* ---------------- 저장 ---------------- */
  const KEY = 'jz_save';
  const TORCH_MAX = 30, TORCH_SEC = 360, PATROL_MAX = 16 * 3600 * 1000;
  const fresh = () => ({
    v: 1, name: '처용', lv: 1, exp: 0, gold: 2000, jade: 300, torch: TORCH_MAX, torchT: now(), stone: 20,
    chap: 1, sel: 1, stars: {}, best: {}, chest: {}, equip: {}, inv: [], uid: 1,
    comps: {},
    team: ['dokkaebi'], skills: Object.fromEntries(SKILLS.map(s => [s.id, 1])),
    patrolT: now() - 2 * 3600 * 1000, day: '', att: 0, attDay: '', quests: {}, qday: '', mail: false, freeGold: '', music: true, plays: 0
  });
  let S;
  function load() {
    { let raw = null, p = null, rec = ''; try { raw = localStorage.getItem(KEY); } catch (e) {} try { p = JSON.parse(raw || 'null'); } catch (e) { p = null; }   /* SEC1-load 깨진 저장: 원문 보관 → 1분 백업으로 되살림 → 계정 기록을 조용히 덮지 않게 동기 표시 지움 */
      if (raw && (!p || typeof p !== 'object' || Array.isArray(p))) { rec = 'broken'; try { localStorage.setItem('kz_save_broken', raw.slice(0, 400000)); } catch (e) {} try { const b = JSON.parse(localStorage.getItem('kz_save_bak') || 'null'); p = b && typeof b === 'object' && !Array.isArray(b) ? b : null; if (p) rec = 'bak'; } catch (e) { p = null; } try { localStorage.removeItem('hk_sync_kzombi'); } catch (e) {} }
      S = Object.assign(fresh(), p && typeof p === 'object' && !Array.isArray(p) ? p : {}); const F = fresh(); let fx = 0;
      for (const k of ['inv', 'team']) if (!Array.isArray(S[k])) { S[k] = F[k]; fx++; }
      for (const k of ['comps', 'equip', 'stars', 'best', 'chest', 'skills', 'quests']) if (!S[k] || typeof S[k] !== 'object' || Array.isArray(S[k])) { S[k] = F[k]; fx++; }
      for (const k of ['nm', 'a3', 'ax', 'pass', 'plans', 'st', 'wk', 'codex', 'fr', 'ev']) if (S[k] != null && (typeof S[k] !== 'object' || Array.isArray(S[k]))) { delete S[k]; fx++; }
      for (const k of ['gold', 'jade', 'stone', 'torch', 'lv', 'exp', 'chap', 'sel', 'uid']) if (typeof S[k] !== 'number' || !isFinite(S[k])) { const n = +S[k]; S[k] = typeof S[k] === 'string' && isFinite(n) && S[k] !== '' ? n : F[k]; fx++; }
      S.inv = S.inv.filter(i => i && typeof i === 'object'); S.team = S.team.filter(x => typeof x === 'string');
      if (rec || fx) { try { (window.__kzRec = window.__kzRec || []).push(rec || 'type' + fx); } catch (e) {} if (rec) setTimeout(() => { try { toast(rec === 'bak' ? '저장이 깨져 최근 백업으로 되살렸어요' : '저장이 깨져 처음 상태로 열었어요. 로그인했다면 계정 기록을 고를 수 있어요'); } catch (e) {} }, 2500); } }
    fixComps();
    if (!S.paceV) { try { const g = {}, st = o => o || {}; if (!localStorage.getItem(KEY)) throw 0; let pv = (S.stars && S.stars[30] || 0) >= 2; if (pv) g.nm = 1; pv = pv && (st(S.nm && S.nm.stars)[30] || 0) >= 1; if (pv) g[3] = 1; for (let N = 4; N <= 10 && pv; N++) { const P = N - 1 === 3 ? S.a3 : S.ax && S.ax[N - 1]; pv = !!(P && (st(P.stars)[30] || 0) >= 1); if (pv) g[N] = 1; } S.gOld = g; } catch (e) { S.gOld = {}; } S.paceV = 1; }   /* PACE12: 진행 속도 개편 전 열린 막은 계속 열림(소급 금지) */
    if ((S.gearV || 0) < 2) { for (const i of (S.inv || [])) { if (i.g === 5) i.g = 6; if (i.t == null) i.t = 1; } S.gearV = 2; }   /* 장비 개편: 옛 신화(5)→새 신화(6), 가진 장비는 그대로(T1) */
    if (!S.rmHero2) { const RG = { samjoko: 4, haetae: 2 }; let jd = 0, gd = 0; for (const id in RG) { const c = S.comps && S.comps[id]; if (!c) continue; const g = RG[id], rate = g >= 4 ? 40 : 20; let sh = (c.sh || 0) + (c.own ? 10 : 0); for (let s = 1; s < (c.star || 1); s++) sh += s * 10; for (const k of ['skl', 'ull']) for (let l = 1; l < (c[k] || 1); l++) { sh += l * 3; gd += Math.round(1500 * l * (g + 1) * (1 + 0.5 * (l - 1))); } for (let l = 1; l < (c.lv || 1); l++) gd += 300 * l * (g + 1); jd += (c.own ? 300 : 0) + sh * rate; c.own = false; c.sh = 0; c.lv = 1; c.star = 1; c.skl = 1; c.ull = 1; } S.team = (S.team || []).filter(id => !RG[id]); if (jd || gd) { S.jade = (S.jade || 0) + jd; S.gold = (S.gold || 0) + gd; S.rmHero2Got = { jd, gd }; { let tries = 0; const iv = setInterval(() => { tries++; const mt = document.getElementById('meta'); if (tries > 400) { clearInterval(iv); return; } const en = document.querySelector('[data-act="enter"]'); if ((en && en.getClientRects().length) || document.getElementById('mdl') || !mt || getComputedStyle(mt).display === 'none' || (document.getElementById('kzop') && getComputedStyle(document.getElementById('kzop')).display !== 'none')) return; clearInterval(iv); try { const EN = !!window.IS_EN; modal('<h3 class="stroke" style="color:#ffd36b">' + (EN ? 'Hero change' : '영웅 변경 안내') + '</h3><div style="margin:10px 4px;line-height:1.5">' + (EN ? 'Haetae and Samjoko have become enemy bosses, so they left your hero list. You received a refund for them.' : '해태·삼족오가 적 보스로 바뀌어 영웅 목록에서 빠졌어요. 키운 만큼 보상을 드렸어요.') + '<br><b>' + (EN ? 'Jade' : '옥') + ' +' + jd + ' · ' + (EN ? 'Coins' : '엽전') + ' +' + gd + '</b></div><div class="btn y" data-act="close">' + (EN ? 'OK' : '확인') + '</div>'); } catch (e) { try { toast((window.IS_EN ? 'Refund: jade +' : '해태·삼족오 보상: 옥 +') + jd); } catch (e2) {} } }, 700); } } S.rmHero2 = 1; try { save(); } catch (e) { setTimeout(() => { try { save(); } catch (e2) {} }, 500); } }   /* 삼족오·해태 영웅 빼기 보상 1회(사용자 11-29) */
    if (!S.rmHero3) { const RG = { kkachi: 0, jindo: 0, aegiho: 1 }; let jd = 0, gd = 0; for (const id in RG) { const c = S.comps && S.comps[id]; if (!c) continue; const g = RG[id], rate = g >= 4 ? 40 : 20; let sh = (c.sh || 0) + (c.own ? 10 : 0); for (let s = 1; s < (c.star || 1); s++) sh += s * 10; for (const k of ['skl', 'ull']) for (let l = 1; l < (c[k] || 1); l++) { sh += l * 3; gd += Math.round(1500 * l * (g + 1) * (1 + 0.5 * (l - 1))); } for (let l = 1; l < (c.lv || 1); l++) gd += 300 * l * (g + 1); jd += (c.own ? 300 : 0) + sh * rate; c.own = false; c.sh = 0; c.lv = 1; c.star = 1; c.skl = 1; c.ull = 1; } S.team = (S.team || []).filter(id => !RG[id]); if (jd || gd) { S.jade = (S.jade || 0) + jd; S.gold = (S.gold || 0) + gd; S.rmHero3Got = { jd, gd }; { let tries = 0; const iv = setInterval(() => { tries++; const mt = document.getElementById('meta'); if (tries > 400) { clearInterval(iv); return; } const en = document.querySelector('[data-act="enter"]'); if ((en && en.getClientRects().length) || document.getElementById('mdl') || !mt || getComputedStyle(mt).display === 'none' || (document.getElementById('kzop') && getComputedStyle(document.getElementById('kzop')).display !== 'none')) return; clearInterval(iv); try { const EN = !!window.IS_EN; modal('<h3 class="stroke" style="color:#ffd36b">' + (EN ? 'Hero change' : '영웅 변경 안내') + '</h3><div style="margin:10px 4px;line-height:1.5">' + (EN ? 'The Magpie, Baekgu and Beomi have joined the enemy side, so they left your hero list. You received a refund for them.' : '까치·백구·범이가 적 진영으로 바뀌어 보상을 드렸어요. 키운 만큼 옥과 엽전으로 돌려드려요.') + '<br><b>' + (EN ? 'Jade' : '옥') + ' +' + jd + ' · ' + (EN ? 'Coins' : '엽전') + ' +' + gd + '</b></div><div class="btn y" data-act="close">' + (EN ? 'OK' : '확인') + '</div>'); } catch (e) { try { toast((window.IS_EN ? 'Refund: jade +' : '까치·백구·범이 보상: 옥 +') + jd); } catch (e2) {} } }, 700); } } S.rmHero3 = 1; try { save(); } catch (e) { setTimeout(() => { try { save(); } catch (e2) {} }, 500); } }   /* 까치·백구·범이 영웅 빼기 보상 1회(사용자 11-29) */
    if (!S.mountRf) { let rf = 0; const MP = { pony: 800, haetae: 1500 }; for (const k in (S.mounts || {})) if (MP[k]) rf += MP[k]; if (rf) S.jade = (S.jade || 0) + rf; S.mountRf = 1; S.mount = null; }   /* 탈것 빼기(11-28): 옥으로 산 탈것은 옥 돌려주기 */
    if (!S.plans) S.plans = { weapon: 3, hat: 3, robe: 3, arm: 3, shoes: 3, norigae: 3 };
    if (!S.nm) S.nm = { chap: 1, stars: {}, best: {}, first: {} };
    if (!S.a3) S.a3 = { chap: 1, stars: {}, best: {}, first: {} };
    try { const fx = o => { if (!o) return; const mx = Object.keys(o.stars || {}).filter(k => (+o.stars[k] || 0) >= 1).reduce((a, k) => Math.max(a, +k || 0), 0); const want = Math.min(30, mx + 1); if (!((o.chap | 0) >= want)) o.chap = Math.max(1, want); }; fx(S.nm); fx(S.a3); for (const k in (S.ax || {})) fx(S.ax[k]); const m1 = Object.keys(S.stars || {}).filter(k => (+S.stars[k] || 0) >= 1).reduce((a, k) => Math.max(a, +k || 0), 0); if (!((S.chap | 0) >= Math.min(30, m1 + 1))) S.chap = Math.max(1, Math.min(30, m1 + 1)); } catch (e) {}   /* UG1-fix 옛 저장: 깬 장 +1 이 다음 장 */
    for (const it of S.inv) if (it.s == null) it.s = 0;
    if (!S.inv.length && !Object.keys(S.equip).length) { // 첫 장비
      ['weapon', 'hat', 'robe'].forEach(sl => { const it = mkItem(sl, 0, 'bow'); it.src = '처음 장비'; it.nw = 0; S.inv.push(it); S.equip[sl] = it.uid; });
    }
  }
  function fixComps() { for (const c of COMPS) { if (!S.comps[c.id]) S.comps[c.id] = { own: c.id === 'dokkaebi', lv: 1, sh: 0, star: 1 }; if (!S.comps[c.id].star) S.comps[c.id].star = 1; } S.team = S.team.filter(id => COMP[id]); }
  function kzDevId() { try { let d = localStorage.getItem('kz_dev_id'); if (!d) { d = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); localStorage.setItem('kz_dev_id', d); } return d; } catch (e) { return 'x'; } }   /* SEC3-devid 이 기기 번호(계정 동기 대상 아님) */
  let svBak = 0, svWarn = 0;   /* SEC1-save 1분마다 백업(kz_save_bak, 계정 동기 대상 아님) · 용량 초과면 백업 지우고 다시 · 그래도 안 되면 한 번 알림 */
  function save() { if (window.__kzSyncHold) return; S.svAt = Date.now(); S.svDev = kzDevId(); /* SEC2-hold SEC3-svdev */ let s = ''; try { s = JSON.stringify(S); localStorage.setItem(KEY, s); } catch (e) { if (!s) return; try { localStorage.removeItem('kz_save_bak'); localStorage.removeItem('kz_save_broken'); localStorage.setItem(KEY, s); } catch (e2) { if (!svWarn++) setTimeout(() => { try { toast('저장 공간이 꽉 차 저장하지 못했어요. 브라우저 저장 공간을 비워 주세요'); } catch (e3) {} }, 0); } return; }
    if (Date.now() - svBak > 60000) { svBak = Date.now(); try { localStorage.setItem('kz_save_bak', s); } catch (e) {} } }
  const WKIND = ['bow', 'nogi', 'jochong', 'seungja'], WN = { bow: '각궁', nogi: '수노기', jochong: '조총', seungja: '승자총통' };
  const SETS = { cheoyong: { n: '처용 세트', c: '#ff8a6a', b: ['공격력 +8%', '처용 진노 대기 -20%', '처용무로 시작'] }, mugwan: { n: '무관 세트', c: '#8ac8ff', b: ['체력 +10%', '받는 피해 -10%', '병영 병사 +2'] }, seonbi: { n: '선비 세트', c: '#b9f08a', b: ['경험치 +10%', '카드 다시 뽑기 +1', '공격 기술 하나로 시작'] } };
  const SG = { manpa: { slot: 'weapon', w: 'manpa', n: '만파식적', img: 's_manpa', d: '피리 소리가 부채꼴 음파로 퍼져 적을 밀어내고 뚫어요.' }, chilji: { slot: 'weapon', w: 'chilji', n: '칠지도', img: 's_chilji', d: '일곱 갈래 검기를 한꺼번에 날려요.' }, cheonbu: { slot: 'norigae', n: '천부인', img: 's_cheonbu', d: '모든 능력치가 크게 오르는 하늘의 신물이에요.' } };
  const STAR_MAX = g => g === 4 ? 2 : g === 5 ? 3 : g === 6 ? 5 : 0;
  const LV_CAP = it => [10, 20, 30, 40, 50, 55, 60][it.g] + 10 * (it.s || 0) + (it.sg ? 20 : 0);
  function mkItem(slot, g, w, sg) { const it = { uid: S.uid++, slot, g, lv: 1, s: 0, src: ITEM_SRC || '', nw: 1, t: curTier(ITEM_CH || 0), q: Math.round(85 + Math.random() * 30 * (1 - [0, 0, 0.05, 0.1, 0.17, 0.27, 0.37][g || 0])) + Math.round(30 * [0, 0, 0.05, 0.1, 0.17, 0.27, 0.37][g || 0]) }; setTimeout(() => { try { if (!/뽑기|처치|처음|승급/.test(it.src || '') && S.inv.includes(it)) gotItem(it); } catch (e) {} }, 80); if (sg && SG[sg]) { it.sg = sg; it.slot = SG[sg].slot; if (SG[sg].w) it.w = SG[sg].w; it.g = Math.max(4, g); } else if (slot === 'weapon') it.w = w || rnd(WKIND); if (it.g >= 2) it.set = rnd(Object.keys(SETS)); try { rollAffix(it); } catch (e) {} return it; }
  const IMGG = g => g >= 6 ? 5 : g === 5 ? 4 : g;   /* 유니크는 전설 그림+초록 테두리, 신화는 옛 신화 그림 */
  const itemSrc = it => 'img/items/' + (it.sg ? SG[it.sg].img : it.slot === 'weapon' ? (it.w && it.w !== 'bow' ? 'w_' + it.w : 'weapon_g' + IMGG(it.g)) : it.slot === 'arm' ? 'arm_g' + IMGG(it.g) : it.slot + '_g' + IMGG(it.g)) + '.webp';
  const itemImg = it => '<img class="iimg" src="' + itemSrc(it) + '" style="width:78%;height:78%;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(0,0,0,.5))" onerror="this.style.display=\'none\'">' + ((it.s || 0) > 0 ? '<div class="st stroke-s" style="position:absolute;right:4px;top:2px;font-size:var(--fs-tag);color:#ffe27a">+' + it.s + '</div>' : '') + (it.sg ? '<div class="stroke-s" style="position:absolute;left:4px;top:2px;font-size:var(--fs-tag);color:#ff6a6a">독보</div>' : '');
  function setsOf() { const c = {}; for (const sl in S.equip) { const it = byUid(S.equip[sl]); if (it && it.set) c[it.set] = (c[it.set] || 0) + 1; } return c; }
  const itemIc = it => it.slot === 'weapon' && (it.w === 'jochong' || it.w === 'seungja') ? 'skGun' : SLOT[it.slot].ic;
  const itemVal = it => Math.round(SLOT[it.slot].base * GMUL[it.g] * (1 + 0.15 * (it.lv - 1)) * (1 + 0.15 * (it.s || 0)) * (it.sg ? 1.6 : 1) * (1 + 0.35 * ((it.mbow ? curTier() + 1 : it.mg ? curTier() : (it.t || 1)) - 1)) * ((it.q || 100) / 100) * (it.mbow ? 1.35 : 1));
  const itemName = it => 'T' + (it.mbow ? curTier() + 1 : it.mg ? curTier() : (it.t || 1)) + ' ' + (it.mbow ? '신화 활 · 천궁' : itemName0(it));
  const itemName0 = it => it.sg ? SG[it.sg].n : it.slot === 'weapon' ? (it.w && it.w !== 'bow' ? GR[it.g].n + ' ' + WN[it.w] : SLOT.weapon.names[it.g]) : SLOT[it.slot].names[it.g];
  const byUid = u => S.inv.find(i => i.uid === u);
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  function stats() {
    let atk = 100 + 8 * (S.lv - 1), hp = 1000 + 60 * (S.lv - 1);
    for (const sl in S.equip) { const it = byUid(S.equip[sl]); if (!it) continue; if (SLOT[sl].st === 'atk') atk += itemVal(it); else hp += itemVal(it); }
    { let ap = 0, hpq = 0; for (const sl in S.equip) { const it = byUid(S.equip[sl]); if (it && it.af) for (const [k, v] of it.af) { if (k === 'atkP') ap += v; if (k === 'hpP') hpq += v; } } atk = Math.round(atk * (1 + ap / 100)); hp = Math.round(hp * (1 + hpq / 100)); }
    let cp = 0;
    for (const id of S.team) { const c = S.comps[id]; if (!c || !c.own) continue; const b = (1 + COMP[id].g * 0.5 + c.lv * 0.3) * (1 + (c.star - 1) * 0.25); if (COMP[id].bonus === 'atk') atk += Math.round(6 * b); else hp += Math.round(60 * b); cp += c.lv * 60 * (COMP[id].g + 1) * c.star; }
    try { const BB = window.KZBOND && window.KZBOND.bonus(S); if (BB) { atk = Math.round(atk * (1 + BB.atk / 100)); hp = Math.round(hp * (1 + BB.hp / 100)); } } catch (e) {} /*BD1-st 영웅 인연 작은 보너스(합계 최대 25%+두 영웅 3%)*/
    const sk = Object.values(S.skills).reduce((a, b) => a + b, 0);
    const power = Math.round(atk * 9 + hp * 0.9 + cp + sk * 40);
    return { atk, hp, power };
  }
  const needExp = lv => 100 + lv * 60;
  function addExp(e) { S.exp += e; let up = false; while (S.exp >= needExp(S.lv)) { S.exp -= needExp(S.lv); S.lv++; up = true; } return up; }
  function tickTorch() {
    if (S.torch >= TORCH_MAX) { S.torchT = now(); return; }
    const n = Math.floor((now() - S.torchT) / 1000 / TORCH_SEC);
    if (n > 0) { S.torch = Math.min(TORCH_MAX, S.torch + n); S.torchT += n * TORCH_SEC * 1000; }
  }
  function patrol() {
    const ms = Math.min(PATROL_MAX, now() - S.patrolT), h = ms / 3600000, c = Math.max(1, S.chap);
    return { ms, h, gold: Math.floor(h * 240 * c), exp: Math.floor(h * 40 * c), stone: Math.floor(h * 2.5), jade: Math.floor(h * 3) };
  }
  function dailyReset() {
    const d = today();
    if (S.qday !== d) { S.qday = d; S.quests = { battle: 0, gacha: 0, up: 0, got: {} }; }
  }
  const QUESTS = [{ id: 'battle', n: '챕터 1번 도전하기', need: 1, r: 40 }, { id: 'up', n: '장비 1번 강화하기', need: 1, r: 30 }, { id: 'gacha', n: '뽑기 1번 하기', need: 1, r: 30 }];
  const qDot = () => QUESTS.some(q => (S.quests[q.id] || 0) >= q.need && !(S.quests.got || {})[q.id]);
  const attDot = () => S.attDay !== today();

  /* ---------------- 소리 ---------------- */
  /*BGM1-guard 음악 관리자(사용자 11-30): 배경음악·승리/패배 짧은 곡은 언제나 하나만.
     - 새 곡 시작 전 앞 곡을 0.4초 줄이고 멈춘 뒤 시작 (전투 kz2_/kz3_·로비 kz2_lobby 모두 포함)
     - 짧은 곡(sting_)이 나오는 동안 배경음악은 미뤘다가 끝나면 튼다
     - 화면 숨김·끔·접힘(visibilitychange·pagehide·freeze·blur·큰 크기 바뀜)이면 모든 음악 멈춤 + 잠금화면 음악 조절 막기
     - 다시 보이면 소리 켜 둔 경우에만 마지막 배경음악 하나만 이어서 */
  const AUD = new Set(); let pendBgm = null, lastBgm = null, hidOn = false, stingWait = null;
  let bgm2Yield = false, bgm2Watch = null, bgm2Skip = null;   /*BGM2-vars*/
  const isBgm = a => /audio\/(bgm_|kz\d*_)/.test(a.src || ''), isSting = a => /audio\/sting_/.test(a.src || '');
  /*MUS1b-mute 기기 쪽 자동 재개(JS play 없이)로 멈춘 곡이 되살아나면 'play' 신호가 오기 전 잠깐 두 곡이 겹침(u1 실패 12-07 20:08) → 관리자가 멈춘 배경음악은 소리를 0.0001 로 두고, 페이지가 정식으로 play() 할 때만 되돌림(곡 이름과 무관: 옛 음악 선택도 같음)*/ const kzMute = a => { try { if (!isBgm(a) || a._kzMV != null) return; a._kzV = a.volume; a.volume = 0.0001; a._kzMV = a.volume; } catch (e) {} }, kzUnmute = a => { try { if (a._kzMV == null) return; if (Math.abs(a.volume - a._kzMV) < 1e-6) a.volume = a._kzV; a._kzMV = null; } catch (e) {} };
  const isLobbyM = a => a._kzScene === 'lobby' || /audio\/(bgm_|kz2_lobby)/.test(a.src || '');   /*MUS1b-scene 로비·첫 화면 곡은 장면 종류 표시(_kzScene)로 판정*/
  const stingOn = () => { if (stingWait) return stingWait; for (const a of AUD) if (isSting(a) && !a.paused && !a.ended) return a; return null; };
  const BGM2 = !/[?&]nobgm2=1/.test(location.search), MSH = {};   /*BGM2-ms 음악 겹침 재발(사용자 12-07) 고침. 긴급 해제 ?nobgm2=1 */
  const msOff = () => { try { const m = navigator.mediaSession; if (!m) return; m.metadata = null; m.playbackState = 'none'; ['play', 'pause', 'stop', 'seekbackward', 'seekforward', 'previoustrack', 'nexttrack', 'seekto'].forEach(k => { try { m.setActionHandler(k, (BGM2 && MSH[k]) || null); } catch (e) {} }); } catch (e) {} };
  (function guard() {
    const P = HTMLMediaElement.prototype; if (P.__kzGuard) return; P.__kzGuard = 1;
    const oPlay = P.play, oPause = P.pause;
    const others = t => { const o = []; for (const a of AUD) if (a !== t && !a.paused) o.push(a); return o; };
    const fadeOut = a => { if (a.paused || a._kzFo) return; a._kzFo = 1; clearInterval(a._kzFd); const v0 = a.volume, t0 = performance.now(); a._kzFd = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 400); try { a.volume = Math.max(0, v0 * (1 - k)); } catch (e) {} if (k >= 1) { clearInterval(a._kzFd); a._kzFo = 0; oPause.call(a); try { a.volume = v0; } catch (e) {} kzMute(a); /*MUS1b-fo*/ } }, 40); };
    const runAfter = (t, fn) => { const o = others(t), tok = t._kzTok = (t._kzTok || 0) + 1; if (!o.length) return fn(); o.forEach(fadeOut); return new Promise(res => setTimeout(() => { if (t._kzTok !== tok || hidOn || document.hidden) return res(); for (const a of others(t)) { clearInterval(a._kzFd); a._kzFo = 0; oPause.call(a); kzMute(a); /*MUS1b-ra*/ } res(fn()); }, 420)); };
    P.play = function () {
      if (!isBgm(this) && !isSting(this)) return oPlay.call(this);
      AUD.add(this);
      if (BGM2) { this._kzWant = true; bgm2Yield = false; if (bgm2Watch) bgm2Watch(this); if (isBgm(this) && bgm2Skip && bgm2Skip(this)) { this._kzWant = false; return Promise.resolve(); } } kzUnmute(this); /*MUS1b-un*/   /*BGM2-want 페이지가 부른 곡 표시·감시. 전투 화면 중 로비·첫 화면 곡 요청은 무시 */
      if (isSting(this)) {
        if (hidOn || document.hidden || (S && S.music === false)) return Promise.resolve();
        stingWait = this; return runAfter(this, () => { if (stingWait === this) stingWait = null; msOff(); return oPlay.call(this); });
      }
      if (S && S.music === false) return Promise.resolve();
      lastBgm = this;
      if (hidOn || document.hidden) return Promise.resolve();
      const st = stingOn();
      if (st && st !== this) { pendBgm = this; let tm = 0; const go = () => { clearTimeout(tm); st.removeEventListener('ended', go); st.removeEventListener('pause', go); if (pendBgm === this && lastBgm === this) { pendBgm = null; if (stingWait === st) stingWait = null; if (!st.paused) oPause.call(st); const pp = P.play.call(this); if (pp && pp.catch) pp.catch(() => {}); /*MUS1c-st 짧은 곡 뒤 미뤄 둔 곡: 약속 거절 조용히*/ } }; st.addEventListener('ended', go); st.addEventListener('pause', go); tm = setTimeout(go, Math.min(30, Math.max(1, (isFinite(st.duration) ? st.duration : 25) - (st.currentTime || 0) + 1)) * 1000); return Promise.resolve(); }
      if (!this.paused && !others(this).length) return Promise.resolve();
      return runAfter(this, () => { if (lastBgm !== this || stingOn()) return; msOff(); return oPlay.call(this); });
    };
    P.pause = function () { if (BGM2) this._kzWant = false; /*BGM2-pause*/ if (this === pendBgm) pendBgm = null; if (this === stingWait) stingWait = null; this._kzTok = (this._kzTok || 0) + 1; if (isBgm(this) && this === lastBgm && !hidOn) lastBgm = null; const r = oPause.call(this); kzMute(this); /*MUS1b-p*/ return r; };
    const kzHide = why => { if (hidOn) return; hidOn = true; pendBgm = null; stingWait = null; for (const a of AUD) { a._kzTok = (a._kzTok || 0) + 1; clearInterval(a._kzFd); if (a._kzFo) { a._kzFo = 0; } if (!a.paused) oPause.call(a); kzMute(a); /*MUS1b-hide*/ } msOff(); try { dispatchEvent(new CustomEvent('kz:hide', { detail: why })); } catch (e) {} };
    const kzShow = () => { if (!hidOn || document.hidden) return; hidOn = false; msOff(); try { dispatchEvent(new CustomEvent('kz:show')); } catch (e) {} if (lastBgm && !(S && S.music === false) && window.__kzBgmOff !== true && !(BGM2 && lastBgm._kzWant === false)) { /*BGM2-show*/ const p = P.play.call(lastBgm); if (p && p.catch) p.catch(() => {}); } };
    /*MUS1c-rj 배경음악 play() 가 pause()·자동재생 막힘에 끊겨 나는 약속 거절(AbortError·NotAllowedError)은 소리 문제 아님 → 콘솔에 안 남김*/ addEventListener('unhandledrejection', e => { try { const r = e.reason; if (r && (r.name === 'AbortError' || r.name === 'NotAllowedError') && /play\(\)|pause\(\)|interact|media/i.test(String(r.message || ''))) e.preventDefault(); } catch (x) {} });
    window.KZMUS = { hide: kzHide, show: kzShow, get hidden() { return hidOn; }, playing: () => [...AUD].filter(a => !a.paused).map(a => (a.src || '').split('/').pop()) };
    /*BGM2-one 음악 관리자 강제(사용자 12-07 '전투 중 음악 2가지'): 배경음악은 언제나 1곡.
       원인: 안드로이드 크롬·앱 안 브라우저는 카톡 알림음·전화 같은 '잠깐 소리 뺏김' 때 곡을 스스로 멈췄다가, 끝나면 JS play() 없이 스스로 다시 튼다.
       그 사이 전투가 밤·보스로 바뀌어 새 곡이 시작됐으면 옛 곡이 되살아나 두 곡(지킴이 BGM1 은 play() 만 감싸서 못 막음). 알림창·이어폰 단추 재생, 같은 기기 두 탭도 같음.
       → 곡마다 'play' 신호를 지켜 '지금 틀어도 되는 곡'(짧은 곡 > 마지막 요청 곡) 말고는 바로 멈춤 + 1초마다 한 번 더 확인 + 다른 탭이 틀면 이 탭은 양보 */
    if (BGM2) {
      const okNow = () => { if (hidOn || document.hidden || bgm2Yield || (S && S.music === false) || window.__kzBgmOff === true) return null; if (stingWait) return stingWait; for (const a of AUD) if (isSting(a) && !a.paused && !a.ended && a._kzWant !== false) return a; return lastBgm && lastBgm._kzWant !== false ? lastBgm : null; };
      const one = why => { let ok = okNow(); if (ok && !isSting(ok) && isLobbyM(ok) && bgm2Skip && bgm2Skip(ok)) ok = null; /*MUS1b-one 전투 화면에선 로비 곡은 '틀어도 되는 곡'이 아님*/ let n = 0; for (const a of AUD) { if (a.paused || a.ended || a === ok || a._kzFo) { if (a.paused && a !== ok) kzMute(a); continue; } clearInterval(a._kzFd); oPause.call(a); kzMute(a); n++; } if (n) { KZMUS.fixed = (KZMUS.fixed || 0) + n; KZMUS.lastFix = why + ' ' + new Date().toTimeString().slice(0, 8); } return n; };
      const PID = Math.random().toString(36).slice(2); let bc = null; try { bc = new BroadcastChannel('kz_bgm'); bc.onmessage = e => { const d = e.data || {}; if (d.id && d.id !== PID && d.k === 'play') { bgm2Yield = true; one('tab'); } }; } catch (e) {}
      bgm2Watch = a => { if (a._kzW2) return; a._kzW2 = 1; a.addEventListener('play', () => { if (!one('play') && a === okNow() && bc && !document.hidden) try { bc.postMessage({ k: 'play', id: PID }); } catch (e) {} }); };
      for (const a of AUD) bgm2Watch(a);
      bgm2Skip = a => { try { const m = document.getElementById('meta'), sg = document.getElementById('sgRoot'); return isLobbyM(a) && !!((m && m.classList.contains('off')) || (sg && sg.classList.contains('on'))); /*MUS1b-skip*/ } catch (e) { return false; } };
      setInterval(() => one('tick'), 1000);
      addEventListener('pointerdown', () => { if (bgm2Yield) { bgm2Yield = false; if (lastBgm && lastBgm._kzWant !== false && !hidOn && !document.hidden) { const p = P.play.call(lastBgm); if (p && p.catch) p.catch(() => {}); } } }, true);
      MSH.play = () => { if (!hidOn && !document.hidden && lastBgm && lastBgm._kzWant !== false) { const p = P.play.call(lastBgm); if (p && p.catch) p.catch(() => {}); } }; MSH.pause = MSH.stop = () => { for (const a of AUD) if (!a.paused) oPause.call(a); };
      ['seekbackward', 'seekforward', 'previoustrack', 'nexttrack', 'seekto'].forEach(k => { MSH[k] = () => {}; });
      KZMUS.count = () => [...AUD].filter(a => !a.paused && !a.ended).length; KZMUS.one = one;
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) kzHide('hidden'); else kzShow(); });
    addEventListener('pagehide', () => kzHide('pagehide')); addEventListener('pageshow', () => setTimeout(kzShow, 50));
    document.addEventListener('freeze', () => kzHide('freeze')); document.addEventListener('resume', () => setTimeout(kzShow, 50));
    addEventListener('blur', () => setTimeout(() => { try { const ae = document.activeElement; if (ae && ae.tagName === 'IFRAME') return; if (!document.hasFocus()) kzHide('blur'); } catch (e) {} }, 250));
    addEventListener('focus', () => kzShow());
    /* 폴드 접힘·펼침·화면 돌림: 폭이 크게 바뀌거나 방향이 바뀌면 멈춤, 다음 터치 때 다시 */
    let w0 = innerWidth, rzT = 0; const bigChange = () => { const w = innerWidth; if (Math.abs(w - w0) / Math.max(1, w0) > 0.2) { w0 = w; kzHide('resize'); const tap = () => { removeEventListener('pointerdown', tap, true); kzShow(); }; addEventListener('pointerdown', tap, true); } else w0 = w; };
    addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(bigChange, 150); });
    try { if (screen.orientation) screen.orientation.addEventListener('change', () => { w0 = -1e9; bigChange(); }); } catch (e) {}
  })();
  const BGM = {};
  let curBgm = null;
  /* 첫 화면·로비 음악: 직접 편곡한 아리랑 */
  const BGM_FILE = { bgm_title: 'bgm_arirang', bgm_lobby: 'kz2_lobby' };   /* 로비: Suno 국악곡 반복 이음(11-30) */   /* 로비: 국악 합성곡 굿거리(11-27), 첫 화면은 아리랑 그대로 */
  function music(k) {
    const f = k && (BGM_FILE[k] || k);
    if (curBgm && curBgm !== f && BGM[curBgm]) { BGM[curBgm].pause(); }
    if (f && curBgm === f && BGM[f] && !BGM[f].paused) return;
    curBgm = f;
    if (!f || !S.music) return;
    try {
      if (!BGM[f]) { const a = new Audio(); a.src = 'audio/' + f + (f === 'bgm_arirang' ? '.wav' : '.mp3'); a.loop = true; a.volume = 0.5 * (function () { const v = parseFloat(localStorage.getItem('kz_bgmv')); return isNaN(v) ? 1 : v; })(); a._kzScene = 'lobby'; /*MUS1b-tag*/ BGM[f] = a; }
      const p = BGM[f].play(); if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  }
  function stopMusic() { for (const k in BGM) BGM[k].pause(); curBgm = null; if (BGM2) for (const a of AUD) if (isSting(a) && !a.paused) a.pause(); /*BGM2-stop*/ }
  window.KZVOLM = v => { try { localStorage.setItem('kz_bgmv', v); for (const k in BGM) BGM[k].volume = 0.5 * v; if (window.KZBGMV) window.KZBGMV(v); } catch (e) {} };
  window.KZVOLS = v => { try { localStorage.setItem('kz_sfxv', v); if (window.KZSFX) { KZSFX.vol(v); KZSFX.play('coin'); } } catch (e) {} };

  /* ---------------- 화면 틀 ---------------- */
  let root, meta, tab = 'home';
  function build() {
    meta = document.createElement('div'); meta.id = 'meta';
    meta.innerHTML = DEFS + '<div id="mroot">' +
      '<div class="m-scr" id="s-title"></div>' +
      '<div class="m-scr" id="s-lobby"></div>' +
      '<div class="m-scr" id="s-map"></div>' +
      '<div class="m-scr" id="s-result"></div>' +
      '</div>';
    document.body.appendChild(meta);
    root = $('#mroot');
    root.addEventListener('click', onClick);
    addEventListener('resize', fit); fit();
  }
  function fit() {
    if (window.KZV) { const V = KZV.calc(), s2 = Math.min(innerWidth / V.W, innerHeight / V.H); root.style.width = V.W + 'px'; root.style.height = V.H + 'px'; root.style.transform = 'translate(' + ((innerWidth - V.W * s2) / 2) + 'px,' + ((innerHeight - V.H * s2) / 2) + 'px) scale(' + s2 + ')'; return; } /* UI4-fit 바깥 화면도 화면 끝까지 */
    const s = Math.min(innerWidth / W, innerHeight / H);
    root.style.transform = 'translate(' + ((innerWidth - W * s) / 2) + 'px,' + ((innerHeight - H * s) / 2) + 'px) scale(' + s + ')';
  }
/* UI4-mfn 전체 느낌 4단계 */
  const UI4TX = { free: ['무료', 'Free', '免费', '免費', '無料', 'Miễn phí', 'Gratuit', 'Gratis', 'Grátis', 'Gratis', 'ฟรี', 'مجاني'], freeS: ['매일 받기', 'Every day', '每日领取', '每日領取', '毎日受け取り', 'Nhận mỗi ngày', 'Chaque jour', 'Cada día', 'Todo dia', 'Setiap hari', 'รับทุกวัน', 'كل يوم'], day: ['오늘의 상품', "Today's Deals", '今日商品', '今日商品', '本日の商品', 'Ưu đãi hôm nay', 'Offres du jour', 'Ofertas del día', 'Ofertas do dia', 'Penawaran hari ini', 'ดีลวันนี้', 'عروض اليوم'], pay: ['유료 상품', 'Premium', '付费商品', '付費商品', '有料商品', 'Gói trả phí', 'Offres payantes', 'De pago', 'Pagos', 'Berbayar', 'แพ็กเกจเติมเงิน', 'عروض مدفوعة'] };
  const ui4L = k => { const I = { ko: 0, en: 1, zh: 2, 'zh-CN': 2, 'zh-TW': 3, ja: 4, vi: 5, fr: 6, es: 7, pt: 8, 'pt-BR': 8, id: 9, th: 10, ar: 11 }[window.JZL || (window.IS_EN ? 'en' : 'ko')]; return UI4TX[k][I == null ? 1 : I]; };
  function ui4Shop(h) { try { const tp = document.createElement('template'); tp.innerHTML = h; const sh = tp.content.querySelector('.shop'); if (!sh) return h;
    const gs = []; let cur = null; for (const k of [...sh.children]) { if (k.classList.contains('sect')) { cur = [k]; gs.push(cur); } else if (k.classList.contains('banner')) { gs.push([k]); cur = null; } else if (cur) cur.push(k); else gs.push([k]); }
    const has = (g, q) => g.some(n => n.matches(q) || n.querySelector(q));
    const mb = gs.find(g => g[0].classList.contains('mbowbn')), sp = gs.find(g => has(g, '[data-act=mythBuy],[data-act=monGet]')), lsh = gs.find(g => has(g, '.lsh')), leg = gs.find(g => has(g, '[data-act=buyLeg]')), gd = gs.find(g => g !== sp && has(g, '[data-act=buy]')), ga = gs.filter(g => g !== mb && g[0].classList.contains('banner'));
    if (!gd) return h; const gw = gd.find(n => n.classList.contains('goods')); if (!gw) return h;
    const fr = [], dy = [], py = []; for (const c of [...gw.children]) { const b = c.querySelector('[data-act=buy]'), v = (b && b.dataset.v) || ''; (v === 'freeGold' ? fr : v === 'starterPk' || /^j\d+$/.test(v) ? py : dy).push(c); }
    const used = new Set([mb, sp, lsh, leg, gd, ...ga]), rest = gs.filter(g => !used.has(g));
    const sect = (k, sub) => { const d = document.createElement('div'); d.className = 'sect stroke ui4sect ' + k; d.textContent = ui4L(k) + ' '; if (sub) { const m = document.createElement('small'); m.textContent = ui4L(sub); d.appendChild(m); } return d; };
    const box = L => { const d = document.createElement('div'); d.className = 'goods'; L.forEach(c => d.appendChild(c)); return d; };
    const out = []; if (fr.length) out.push(sect('free', 'freeS'), box(fr)); if (dy.length || lsh || leg) { out.push(sect('day')); if (dy.length) out.push(box(dy)); } if (lsh) out.push(...lsh); if (leg) out.push(...leg);
    ga.forEach(g => out.push(...g)); out.push(sect('pay'));
    if (mb) { const nw = Date.now() - (+S.born || Date.now()) < 7 * 864e5; if (nw) mb[0].classList.add('ui4fold'); out.push(...mb); } if (sp) out.push(...sp); if (py.length) out.push(box(py)); rest.forEach(g => out.push(...g));
    sh.replaceChildren(...out); return tp.innerHTML; } catch (e) { console.warn('ui4Shop', e); return h; } }
  function ui4Result(el, win) { try { el.classList.add('ui4r'); const sn = window.__ui4Snap || ''; window.__ui4Snap = '';
    const bg = document.createElement('div'); bg.className = 'ui4rbg' + (sn ? '' : ' nosn'); if (sn) bg.style.backgroundImage = 'url(' + sn + ')'; el.insertBefore(bg, el.firstChild);
    const hero = document.createElement('div'); hero.className = 'ui4hero ' + (win ? 'w' : 'l'); hero.innerHTML = '<i></i><img src="img/ui4/' + (win ? 'cy_win' : 'cy_lose') + '.webp?v=1" alt="">'; const t = el.querySelector('.rtitle'); if (t) el.insertBefore(hero, t);
    const rw = el.querySelector('.rew'), dm = el.querySelector('.dmg'); if (rw && dm) dm.before(rw);
    { const L = window.JZL || 'ko', fx = { zh: [/章 (\d+)/, '第$1章'], 'zh-CN': [/章 (\d+)/, '第$1章'], 'zh-TW': [/章 (\d+)/, '第$1章'], ja: [/章 (\d+)/, '第$1章'], th: [/บท (\d+)/, 'บทที่ $1'] }[L]; const rs = el.querySelector('.rsub'); if (fx && rs && window.MutationObserver) { const run = () => { const w = document.createTreeWalker(rs, 4); let n; while ((n = w.nextNode())) if (fx[0].test(n.data) && !/第\d+章|บทที่/.test(n.data)) n.data = n.data.replace(fx[0], fx[1]); }; const mo = new MutationObserver(run); mo.observe(rs, { childList: true, subtree: true, characterData: true }); run(); setTimeout(() => mo.disconnect(), 4000); } } /* UI4-jang2 결과 '장' 말을 로비와 같게(zh·ja 第N章, th บทที่ N) */
  } catch (e) { console.warn('ui4Result', e); } }
  let ui4LT = null;
  function ui4Show(id) { try { const de = document.documentElement; de.classList.toggle('ui4title', id === 's-title');
    if (!window.__ui4MO && window.MutationObserver) { window.__ui4MO = new MutationObserver(rs => { for (const r of rs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains('hkacc-toast') && !n.__ui4 && de.classList.contains('ui4title')) { ui4LT = { t: n.textContent, c: n.onclick }; n.remove(); } }); window.__ui4MO.observe(document.body, { childList: true }); } /* UI4-login 타이틀의 '로그인하면 기록이 저장돼요' 띠는 로비로 */
    if (id === 's-lobby' && ui4LT) { const L = ui4LT; ui4LT = null; setTimeout(() => { try { const d = document.createElement('div'); d.className = 'hkacc-toast ui4lt'; d.__ui4 = 1; d.textContent = L.t; if (L.c) d.onclick = L.c; document.body.appendChild(d); setTimeout(() => { d.style.opacity = '0'; setTimeout(() => d.remove(), 500); }, 4500); } catch (e) {} }, 1000); }
    if (!window.IS_EN && (!window.JZL || window.JZL === 'ko') && !window.__ui4KO && window.MutationObserver) { window.__ui4KO = 1; /* UI4-jang 한국어: '챕터' → '장' 말 통일 */
      const fx = v => v.replace(/챕터 (\d+)/g, '$1장').replace(/챕터(를|는|가|와|로)?/g, (m, j) => '장' + ({ 를: '을', 는: '은', 가: '이', 와: '과', 로: '으로' }[j] || ''));
      const walk = n => { if (n.nodeType === 3) { if (n.data.indexOf('챕터') >= 0) n.data = fx(n.data); return; } if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(n.tagName)) return; for (const c of n.childNodes) walk(c); };
      const tg = document.body; walk(tg); new MutationObserver(rs => { for (const r of rs) { if (r.type === 'characterData') { if (r.target.data.indexOf('챕터') >= 0) r.target.data = fx(r.target.data); } else for (const n of r.addedNodes) walk(n); } }).observe(tg, { childList: true, subtree: true, characterData: true }); }
  } catch (e) {} }
  function show(id) { ui4Show(id); /* UI4-show */ ui1Hand(); /* UI1-hand 바깥 화면으로 오면 전투 조이스틱 손가락(ocHand)은 지움 — 안내 손가락은 한 번에 하나 */ ui1Watch(); /* UI1-cnt 보상 숫자 세어 올라감 */ root.querySelectorAll('.m-scr').forEach(e => e.classList.toggle('on', e.id === id)); }
  function toast(t) { const d = document.createElement('div'); d.className = 'toast stroke-s'; d.textContent = t; root.appendChild(d); setTimeout(() => d.remove(), 1700); }
  function modal(html, cls) { closeModal(1); /* UI1-md 창 바꿈은 닫힘 움직임 없이 */ const m = document.createElement('div'); m.className = 'modal'; m.id = 'mdl'; m.innerHTML = '<div class="mbox box gold-frame ' + (cls || '') + '">' + html + '<div class="btn r x" data-act="close">✕</div></div>'; root.appendChild(m); }
  function closeModal(q) { const m = $('#mdl', root); if (m) { if (!q) ui1Out(m); /* UI1-cl 창 닫힘 0.12초 */ m.remove(); try { if ($('#s-lobby').classList.contains('on')) renderLobby(); } catch (e) {} } } /* RD-BADGE */

  /* ---------------- 이야기 (세계관: 이야기\세계관_스토리.md) ---------------- */
  const OP_CUTS = [
    ['19세기 조선. 이상한 역병을 실은 검은 배가 남쪽 바다에 닿았다.', 'Joseon, 19th century. A black ship carrying a strange plague reached the southern sea.'],
    ['배에서 내린 역병 든 무리가 마을과 장터를 덮쳤다.', 'A plague-stricken horde poured off the ship and swept over villages and markets.'],
    ['쌓인 죽음 속에서 잠들어 있던 어둠의 세력, 역신이 깨어나 좀비에게 의식을 불어넣었다.', 'From all that death, the Plague God awoke and gave the zombies a will of their own.'],
    ['그때, 사당의 처용 탈이 빛나기 시작했다. 신라의 수호자 처용이 다시 깨어난다!', 'Then the old Cheoyong mask in the shrine began to glow. The guardian Cheoyong rises again!'],
    ['잠들어 있던 나라의 수호자들도 하나둘 깨어났다. 낮에는 지키고, 밤에는 막아라. 조선을 되찾자!', "Joseon's sleeping guardians wake one by one. Build by day, hold by night. Take Joseon back!"]
  ];
  const CH_STORY = ['검은 배에서 내린 무리가 마을을 덮쳤다. 사당의 처용 탈이 빛난다!', '장꾼들이 떠난 장터, 산에서 내려온 곰마저 역병에 물들었다.', '피란길 고개에 눈보라와 함께 범의 울음소리가 들린다.', '관아가 불탄다. 고을을 지키던 장수가 적이 되어 돌아왔다.', '안개 속 나루에 검은 배가 또 닿았다.', '산성이 무너졌다. 남은 병사들과 성문을 다시 세우자.', '서원에서 이상한 굿 소리. 좀비가 생각하고 움직이기 시작했다.', '궁궐 뒤뜰이 얼어붙었다. 왕비마저 역병에 물들었다.', '죽은 이들이 건너는 다리를 거꾸로 건너오는 자가 있다.', '임금이 역병에 물들었다. 궁궐을 되찾아야 한다.',
    '성곽을 따라 역병 군대가 밀려온다.', '포구 물빛이 검게 변했다. 바다 밑에서 독룡이 깨어났다.', '광산 깊은 곳, 검은 무녀가 다시 굿판을 열었다.', '대숲이 운다. 숲의 짐승들이 모두 어둠에 물들었다.', "동굴 벽화에 그려진 이름, 역병의 신 '역신'이 모습을 드러낸다.", '쇠를 먹는 괴물 불가사리가 탑을 갉아먹고 있다.', '붉은 단풍 사이, 산사를 지키던 범이 적이 되었다.', '옛 왕들의 무덤이 열렸다. 염라가 다시 돌아왔다.', '저잣거리에서 아는 사람 목소리가 들린다. 장산범의 흉내다!', '역신이 군영을 세웠다. 처용과 역신의 첫 맞대결.',
    '검은 배의 주인, 흑룡 대장이 섬에 진을 쳤다.', '늪에 빠진 쇳덩이를 먹고 불가사리가 더 커졌다.', '고개를 막은 바위가 움직인다. 두꺼비 거인이다.', '저승 문턱에서 독룡이 길을 막는다.', '해골로 쌓은 성채, 장산범의 울음이 메아리친다.', '백두의 얼음 아래 어둠의 뿌리가 뻗어 있다.', '궁궐 지하에 숨은 임금의 그림자를 되돌려야 한다.', '구름 위 다리, 처음 마을을 덮쳤던 무장이 다시 나타났다.', '종묘를 차지한 흑룡 대장과의 마지막 싸움.', '역신의 옥좌. 처용의 춤으로 역병을 걷어 내자!'];
  const CH_STORY_EN = ['A horde from the black ship falls on the village. The Cheoyong mask glows!', 'The market is empty, and even the mountain bear has caught the plague.', 'Snow, wind, and a tiger\'s roar on the refugee pass.', 'The magistrate\'s hall burns. Its own general has come back as the enemy.', 'Another black ship lands at the misty ferry.', 'The fortress has fallen. Rebuild the gate with the last soldiers.', 'Strange chanting at the academy. The zombies have started to think.', 'The palace garden is frozen, and the queen has caught the plague.', 'Someone is crossing the River of the Dead the wrong way.', 'The king has caught the plague. Take back the palace!',
    'The plague army marches along the walls.', 'The harbor turns black. A poison dragon wakes beneath the sea.', 'Deep in the mine, the Black Shaman begins another ritual.', 'The bamboo forest weeps. Its beasts have all turned dark.', 'A name on the cave wall: the Plague God shows himself.', 'Bulgasari, the iron-eating beast, is gnawing at the pagoda.', 'Among red maples, the temple tiger has turned.', 'The royal tombs are open. Yeomra is back.', 'A familiar voice in the streets... it is the Jangsan Tiger mimicking it!', 'The Plague God builds a war camp. First clash with Cheoyong.',
    'The Black Dragon Captain camps on the island.', 'Fed on sunken iron, Bulgasari grows even larger.', 'The rock blocking the pass moves. It is the Toad Giant!', 'The poison dragon blocks the threshold of the underworld.', 'A fortress of skulls echoes with the Jangsan Tiger\'s cry.', 'Under Baekdu\'s ice, the roots of darkness spread.', 'Bring back the king\'s shadow from beneath the palace.', 'On the bridge above the clouds, the first warlord returns.', 'The last battle with the Black Dragon Captain at the royal shrine.', 'The Plague God\'s throne. End the plague with Cheoyong\'s dance!'];
  const GUARD = { dokkaebi: ['마을 뒷산의 장난꾸러기. 놀던 마을이 사라질까 봐 방망이를 들었다.', 'The mischief-maker of the village hill. He took up his club to save the village he loves.'], haetae: ['궁궐 앞을 지키던 불의 수호수. 나쁜 기운을 가려내는 눈으로 어둠을 알아챘다.', 'The fire beast that guarded the palace gate. Its eyes sensed the darkness first.'], honggildong: ['백성을 지키던 의적. 억울한 사람이 늘자 다시 부채를 폈다.', 'The outlaw hero of the people. He opened his fan again when the innocent suffered.'], yisunsin: ['바다를 지킨 장군. 검은 배가 오자 거북선 방패를 들었다.', 'The admiral who guarded the sea. When the black ship came, he raised his turtle-ship shield.'], gumiho: ['천 년 묵은 여우. 사람이 되고 싶은 마음으로 사람들을 지킨다.', 'A thousand-year fox who protects people because she longs to be one.'], gangamchan: ['별이 떨어진 날 태어난 장군. 다시 큰 군대를 막는다.', 'The general born under a falling star, ready to stop a great army again.'], eulji: ['살수에서 대군을 물리친 지략가. 꾀로 역병 군대를 무너뜨린다.', 'The strategist who beat a vast army at Salsu, now outwitting the plague horde.'], wonhyo: ['마음의 빛을 깨친 스님. 의식을 빼앗긴 좀비들의 마음을 일깨운다.', 'The awakened monk whose light stirs the stolen minds of zombies.'], bari: ['저승을 다녀온 공주. 뒤집힌 황천 다리를 바로잡으러 왔다.', 'The princess who returned from the underworld to set its bridge right.'], jeonwoochi: ['도술을 부리는 선비. 그림 속 병사를 불러내 싸운다.', 'A scholar-wizard who summons soldiers from his paintings.'], samyeong: ['승병을 이끈 스님. 산사가 위험해지자 지팡이를 들었다.', 'The warrior monk who took up his staff when the temples fell.'], daejanggeum: ['조선 최고의 의녀. 역병을 고칠 약을 찾으며 동료를 치료한다.', "Joseon's finest healer, seeking a cure while tending her friends."], sadaham: ['열다섯에 싸움터에 나선 신라 화랑. 칼춤으로 앞장선다.', 'The Silla hwarang who went to war at fifteen, leading with his sword dance.'], kimchungseon: ['바다를 건너와 조선 편에 선 무사. 역병에 물든 옛 동료를 구하려 칼을 든다.', 'A warrior who crossed the sea to stand with Joseon, fighting to free his plagued comrades.'], jangyeongsil: ['조선 최고의 발명가. 발명품으로 성을 지킨다.', "Joseon's greatest inventor, defending the walls with his machines."], imugi: ['용이 되기를 기다리던 아기 용. 여의주를 지키려 함께 싸운다.', 'A baby dragon waiting to ascend, fighting to protect its pearl.'], samjoko: ['해 속에 사는 세 발 까마귀. 어둠을 햇빛으로 걷어 낸다.', 'The three-legged crow of the sun, clearing darkness with sunlight.'] };
  const HERO_Q = {"dokkaebi":["방망이 준비 완료! 뚝딱!","Club ready! Bonk!"],"honggildong":["동에 번쩍 서에 번쩍, 오늘도 간다!","Flash east, flash west, here I go!"],"haetae":["크르릉… 정의의 불꽃이 깨어났다.","Grrr… the flame of justice wakes."],"yisunsin":["신에게는 아직 화살이 남아 있소.","I still have arrows left."],"eulji":["적을 유인해 한 번에 무찌르겠소.","Lure them in, crush them at once."],"gangamchan":["귀주의 바람이 다시 분다!","The wind of Guiju blows again!"],"gumiho":["후후, 오늘 밤은 사냥하기 좋겠네.","Heh, a fine night for a hunt."],"bari":["저승길에서 돌아온 몸, 두렵지 않아요.","I returned from the underworld. I fear nothing."],"wonhyo":["마음 하나에 모든 길이 있소.","All paths lie in one mind."],"jeonwoochi":["그림 속 병사들도 준비됐소.","My painted soldiers are ready."],"samyeong":["승병들이여, 나라를 구하러 가자.","Warrior monks, let us save the land."],"daejanggeum":["다치면 바로 말씀하세요.","Tell me the moment you are hurt."],"sadaham":["화랑의 칼은 물러서지 않는다!","A Hwarang blade never retreats!"],"kimchungseon":["귀순한 칼, 이제 조선을 위해 쓰리라.","My blade now serves Joseon."],"jangyeongsil":["장치 점검 끝, 언제든 가동!","Gadgets checked, ready to go!"],"imugi":["천 년을 기다린 몸, 오늘도 싸운다.","A thousand years waiting, still I fight."],"samjoko":["해가 뜨기 전까지 비추리라.","I will shine until the dawn."]}; /* 영웅 고를 때 한 줄 대사(세계관) */
  function guardLine(id) { const g = GUARD[id]; return g ? (window.IS_EN ? g[1] : g[0]) : ''; }


  /* 세계관: 지도 숙적·결전 표식, 로비 처용 대사(진행 막 따라) */
  function loreMark(n, A) {
    const D = window.JZD, NA = D && D.NEM_ACT && D.NEM_ACT[A];
    const nm = A === 1 ? TT('역신', 'Plague God') : A === 2 ? TT('몽마', 'Nightmare Lord') : NA ? TT(NA.name, NA.nameEn || NA.name) : '';
    const st = 'position:absolute;left:50%;top:-30px;transform:translateX(-50%);white-space:nowrap;padding:2px 9px;border-radius:12px;font:800 15px/20px Pretendard,sans-serif;color:#fff;border:2px solid #fff3;box-shadow:0 2px 6px #0008;pointer-events:none;';
    if (n === 30) return '<div style="' + st + 'background:linear-gradient(#b8231b,#6a0d0a)">⚔ ' + TT('결전', 'Final') + (nm ? ' · ' + nm : '') + '</div>';
    if ((n === 7 || n === 14 || n === 22) && nm) return '<div style="' + st + 'background:linear-gradient(#6b2a8c,#33124a)">👹 ' + nm + '</div>';
    return '';
  }
  const LOBBY_SAY = { 1: ['역병이 번진다. 오늘 밤도 마을을 지키자.', 'The plague spreads. We guard the village tonight.'], 2: ['꿈속까지 어둠이 스며들었군. 잠들면 안 돼.', 'Darkness has seeped into dreams. Stay awake.'], 3: ['검은 나침반이 바다를 가리킨다. 출항이다!', 'The black compass points to sea. Set sail!'], 4: ['안개 너머에 역병을 만든 자가 있다.', 'Beyond the fog waits the one who made the plague.'], 5: ['흩어진 어둠의 씨앗, 하나도 남기지 않겠다.', 'Not one seed of darkness will remain.'], 6: ['하늘마저 물들었다. 사방신이여, 함께해 다오.', 'Even heaven is stained. Four Guardians, fly with me.'], 7: ['저승의 문이 열렸다. 죽은 이들을 돌려보내자.', 'The underworld gate is open. Let us lead the dead home.'], 8: ['산 자가 간 적 없는 땅… 그래도 간다.', 'No living soul has gone there… yet I go.'], 9: ['거울 속의 나… 저것도 나인가.', 'That one in the mirror… is that me?'], 10: ['모두 함께, 처음의 춤을!', 'Everyone, together — the First Dance!'] };
  function loreLobbySay() {
    try { loreFragCheck(); } catch (e) {}
    let A = 1; for (let N = 10; N >= 2; N--) { try { if (loreReached(N)) { A = N; break; } } catch (e) {} }
    const L = LOBBY_SAY[A]; if (!L) return '';
    return '<div style="position:absolute;left:50%;top:6%;transform:translateX(-50%);max-width:78%;padding:8px 14px;border-radius:16px;background:rgba(20,16,36,.78);border:2px solid #ffd36b88;color:#fff4d6;font:800 17px/1.4 Pretendard,sans-serif;text-align:center;pointer-events:none;animation:bob 3s infinite">' + TT(L[0], L[1]) + '</div>';
  }

  /* 고문서 조각: 장 첫 클리어마다 1장, 10장마다 고문서 한 편(300장 = 30편) */
  const LORE_DOCS = [["처용 탈","The Cheoyong Mask","신라의 처용은 춤과 노래로 역신을 물리쳤다. 사람들은 그 얼굴을 탈로 만들어 문에 걸었다.","Cheoyong of Silla drove off the Plague God with dance and song. People carved his face into masks for their doors."],["검은 배","The Black Ship","돛도 깃발도 없는 배가 남쪽 바다에 닿았다. 배 밑창에는 봉인된 항아리가 가득했다.","A ship with no flag reached the southern sea. Its hold was full of sealed jars."],["깨어난 수호자들","The Guardians Wake","처용의 춤이 울리자 사당과 비석, 옛이야기 속에 잠든 이들이 하나둘 눈을 떴다.","When Cheoyong danced, those asleep in shrines, steles and old tales opened their eyes."],["역신의 귀환","The Plague God Returns","천 년 전 쫓겨난 역병의 신은 사라진 것이 아니었다. 쌓인 죽음 속에서 다시 숨을 쉬었다.","The plague god banished a thousand years ago never truly vanished. He breathed again amid the dead."],["검은 무녀들","The Black Shamans","좀비에게 의식을 불어넣는 굿. 무녀는 하나가 아니었다.","A ritual that gives the dead a will. There was more than one shaman."],["역신의 마지막 말","The Last Whisper","\"어둠은 꿈속에도 있다.\" 역신은 웃으며 흩어졌다.","\"Darkness lives in dreams, too.\" The Plague God laughed as he scattered."],["악몽의 밤","Nights of Nightmare","백성들이 같은 꿈을 꾸었다. 꿈속 마을에서 좀비가 다시 일어섰다.","Everyone dreamed the same dream. In the dream village, the dead rose again."],["몽마","The Nightmare Lord","꿈을 다스리는 군주는 고백했다. \"역신도 나도 그분의 목소리를 들었을 뿐.\"","The lord of dreams confessed: \"The Plague God and I only heard His voice.\""],["검은 나침반","The Black Compass","몽마의 몸에서 나온 나침반은 늘 서쪽 바다를 가리켰다.","The compass from the Nightmare Lord always pointed to the western sea."],["다시 띄운 거북선","The Turtle Ship Sails","이순신은 말했다. \"배를 띄우자. 역병이 온 길을 거슬러 간다.\"","Admiral Yi said, \"Launch the ship. We sail back the way the plague came.\""],["유령 함대","The Ghost Fleet","바다에 잠긴 배들이 다시 떠올랐다. 그 앞에 수귀 제독이 서 있었다.","Sunken ships rose again, led by the Drowned Admiral."],["역병 항아리","Plague Jars","검은 배 조선소에서 찾은 항아리. 역병은 누군가 만들어 보낸 것이었다.","Jars found in the black shipyard. Someone had made the plague and sent it."],["안개의 나라","The Land of Fog","서쪽 끝, 시계탑과 성당이 안개에 잠긴 나라. 그곳 백성도 피해자였다.","Far west, a land of clocktowers drowned in fog. Its people were victims too."],["검은 장미회","The Black Rose","죽지 않는 약을 꿈꾸던 연금술 결사. 그들의 약이 역병이 되었다.","An alchemists' circle that dreamed of immortality. Their elixir became the plague."],["흑천의 이름","The Name of Black Heaven","모르간이 처음 말했다. \"흑천께서 문을 여시리라.\" 모든 일 뒤에 그가 있었다.","Morgan first spoke it: \"The Black Heaven shall open the gate.\" He was behind everything."],["어둠의 씨앗","Seeds of Darkness","검은 달의 문이 열리며 흑천의 조각 일곱이 세상에 떨어졌다.","When the Black Moon Gate opened, seven fragments of the Black Heaven fell to earth."],["모래의 왕","The Sand King","천 년 전 묻힌 사막의 왕이 씨앗의 힘으로 되살아났다.","A desert king buried a thousand years ago rose by the seeds' power."],["하늘의 열쇠","The Key of Heaven","장영실이 별을 읽었다. \"문을 닫을 열쇠는 옥황의 궁에 있다.\"","Jang Yeong-sil read the stars: \"The key to close the gate lies in the Jade Palace.\""],["사방신","The Four Guardians","본진 귀퉁이의 돌 석상은 잠든 하늘의 수호신이었다. 이제 진짜 모습으로 날아오른다.","The stone statues were sleeping guardians of heaven. Now they rise in true form."],["타락한 뇌공","The Fallen Thunder Lord","번개를 다스리던 하늘 장수가 씨앗에 마음을 먹혔다.","The heavenly lord of thunder had his heart eaten by a seed."],["저승이 무너진 까닭","Why the Underworld Fell","죽은 이들이 저승에 들지 못하고 이승으로 쏟아졌다. 좀비의 진짜 이유였다.","The dead could not enter the underworld and spilled into our world. That was the true cause."],["진짜 염라","The True Yeomra","1막의 역병 염라는 가짜였다. 진짜 염라대왕은 사슬에 묶여 있었다.","The Plague Yeomra was a fake. The true King Yeomra lay in chains."],["강림 도령","Gangnim","저승사자를 붙잡았던 사람이 처용의 편에 섰다.","The man who once caught a reaper joined Cheoyong."],["마계","The Demon Realm","하늘이 보라색인 곳. 산 자가 간 적 없는 흑천의 영토.","A land of violet skies. The Black Heaven's realm, where no living soul has gone."],["꼬물이","Kkomul","빛을 좋아하는 꼬마 마물. 마계에도 흑천을 미워하는 이들이 있었다.","A little demon who loves light. Even in the realm, some hated the Black Heaven."],["텅 빈 성","The Empty Castle","사천왕을 쓰러뜨린 성 안에는 거울 하나뿐이었다. 거울 속은 조선이었다.","Past the Four Kings, the castle held only a mirror. Inside it was Joseon."],["그림자 처용","Shadow Cheoyong","처용이 오래전 버린 분노가 흑천의 손에서 자랐다.","The anger Cheoyong cast off long ago grew in the Black Heaven's hands."],["받아들임","Acceptance","처용은 그림자를 베지 않고 춤으로 껴안았다. 거울이 깨졌다.","Cheoyong did not strike his shadow. He embraced it in dance, and the mirror broke."],["처음의 춤","The First Dance","세상이 처음 생길 때 추었던 춤. 모든 수호자가 한 동작씩 배운다.","The dance from the world's beginning. Every guardian learns one step."],["첫 아침","The First Morning","흑천은 빛 속으로 녹아들었다. 아이가 처용 탈을 쓰고 춤을 따라 춘다.","The Black Heaven melted into light. A child dons the Cheoyong mask and dances."]];
  function loreFrags() { let n = 0; const c = o => { if (o) for (const k in o) if ((o[k] || 0) >= 1) n++; }; c(S.stars); c(S.nm && S.nm.stars); c(S.a3 && S.a3.stars); if (S.ax) for (const k in S.ax) c(S.ax[k] && S.ax[k].stars); try { n += Math.floor((+localStorage.getItem('kz_hj_cured') || 0) / 20); } catch (er) {} return Math.min(300, n); }   /* 허준이 치료한 좀비 20마리마다 조각 +1 */
  function loreFragCheck() {
    const n = loreFrags(), was = S.loreFS == null ? n : S.loreFS; if (n === S.loreFS) return; S.loreFS = n; save(); if (n <= was) return;
    const opened = Math.floor(n / 10) > Math.floor(was / 10), D = LORE_DOCS[Math.floor(n / 10) - 1];
    setTimeout(() => { try { if (opened && D) modal('<h3 class="stroke" style="color:#ffd36b">📜 ' + TT('새 고문서가 열렸어요', 'A new old document opened') + '</h3><div style="margin:8px auto;padding:14px 16px;max-width:520px;border-radius:12px;background:linear-gradient(#f3e6c4,#e0cd9f);color:#3a2410;box-shadow:inset 0 0 18px #a07a3a88"><b style="font-size:var(--fs-tag)">' + TT(D[0], D[1]) + '</b><p style="font-size:var(--fs-tag);line-height:1.6;margin:8px 0 0">' + TT(D[2], D[3]) + '</p></div><p style="text-align:center;opacity:.8">' + TT('고문서 조각 ', 'Fragments ') + n + ' / 300</p>'); else toast('📜 ' + TT('고문서 조각 +' + (n - was) + ' (' + n % 10 + '/10)', 'Old document fragment +' + (n - was) + ' (' + n % 10 + '/10)')); } catch (e) {} }, 900);
  }
  function loreDocs() {
    const n = loreFrags(), got = Math.floor(n / 10);
    let h = '<h4 style="margin:12px 0 8px">📜 ' + TT('고문서', 'Old Documents') + ' <span style="font-size:var(--fs-tag);opacity:.8">' + TT('조각 ', 'Fragments ') + n + '/300 · ' + TT('장을 처음 깰 때마다 1장, 10장마다 한 편', '1 per first clear, 1 document per 10') + '</span></h4>';
    h += '<div style="height:8px;border-radius:5px;background:#0006;margin:0 0 8px"><div style="height:100%;width:' + (n % 10) * 10 + '%;border-radius:5px;background:#ffd36b"></div></div>';
    LORE_DOCS.forEach((D, i) => { const ok = i < got; h += '<div style="margin:6px 0;padding:8px 10px;border-radius:10px;' + (ok ? 'background:linear-gradient(#f3e6c4,#e0cd9f);color:#3a2410' : 'background:#0003;color:#aaa') + '"><b>' + (i + 1) + '. ' + (ok ? TT(D[0], D[1]) : '???') + '</b>' + (ok ? '<div style="font-size:var(--fs-tag);line-height:1.5;margin-top:3px">' + TT(D[2], D[3]) + '</div>' : '<div style="font-size:var(--fs-tag)">' + TT('조각 ' + (i + 1) * 10 + '장에 열려요', 'Opens at ' + (i + 1) * 10 + ' fragments') + '</div>') + '</div>'; });
    return h;
  }
  function loreTimeline() {
    const E = window.IS_EN; let h = '<h4 style="margin:8px 0">' + (E ? 'Chronicle' : '이야기 연대기') + '</h4>';
    for (let N = 1; N <= 10; N++) { const L = LORE_ACTS[N], ok = loreReached(N), cl = ok && loreCleared(N);
      h += '<div style="display:flex;gap:10px;align-items:flex-start;padding:7px 4px;border-bottom:1px solid rgba(255,255,255,.12)' + (ok ? '' : ';opacity:.45') + '">' +
        '<div style="flex:0 0 30px;height:30px;border-radius:50%;background:' + (cl ? '#ffd36b' : ok ? '#6ad0ff' : '#555') + ';color:#1a1020;font:900 15px/30px var(--kz-fb);text-align:center">' + N + '</div>' +
        '<div style="flex:1"><b style="color:' + (ok ? '#ffd36b' : '#aaa') + '">' + (ok ? (E ? L[1] : L[0]) : (E ? 'Act ' + N + ' · ???' : N + '막 · ???')) + '</b>' + (cl ? ' <span style="color:#9ef0c0;font-size:var(--fs-tag)">✓</span>' : '') +
        '<br><span style="font-size:var(--fs-tag);color:#d9d2ff">' + (ok ? (E ? L[3] : L[2]) : (E ? 'Clear the previous act to unlock.' : '앞 막을 깨면 열려요.')) + '</span>' +
        (ok ? '<div style="margin-top:4px;display:flex;gap:12px;font-size:var(--fs-tag)"><span data-act="actCard" data-v="' + N + '" style="cursor:pointer;color:#8fd4ff">🎬 ' + (E ? 'Title' : '막 타이틀') + '</span>' + (cl ? '<span data-act="actEndV" data-v="' + N + '" style="cursor:pointer;color:#ffcf8a">📜 ' + (E ? 'Act ending' : '막 끝 장면') + '</span>' : '') + '</div>' : '') + '</div></div>'; }
    return h;
  }
  function storyBook() {
    const E = window.IS_EN, C = chapters(), open = S.chap || 1;
    const chs = C.map((c, i) => '<div style="padding:6px 4px;border-bottom:1px solid rgba(255,255,255,.12)"><b style="color:#ffd36b">' + (i + 1) + '. ' + c.name + '</b>' + (i < open && CH_DLG[i + 1] ? ' <span data-act="dlg" data-v="' + (i + 1) + '" style="cursor:pointer;color:#8fd4ff;font-size:var(--fs-tag)">💬 ' + (window.IS_EN ? 'replay' : '대화 보기') + '</span>' : '') + '<br>' + (i < open ? chStory(i + 1) : '???') + '</div>').join('');
    const gs = COMPS.map(c => (S.comps[c.id] && S.comps[c.id].own) ? '<div style="padding:6px 4px;border-bottom:1px solid rgba(255,255,255,.12)"><b style="color:#9ef0c0">' + c.n + '</b> · ' + guardLine(c.id) + '</div>' : '').join('');
    modal('<h3 class="stroke">' + (E ? 'Story' : '이야기') + '</h3><p style="text-align:center">' + (E ? 'A plague ship lands in 19th-century Joseon. The Plague God wakes, and Joseon\'s sleeping guardians rise to stop him.' : '19세기 조선, 역병을 실은 검은 배가 닿자 어둠의 세력 역신이 깨어났다. 잠들어 있던 수호자들이 다시 일어선다.') + '</p>' +
      '<div class="row"><div class="btn y" data-act="opening">' + (E ? 'Opening' : '오프닝') + '</div>' + ((S.seenEnd10 || (actOpen(10) && (actSt(10).stars[30] || 0) >= 1)) ? '<div class="btn y" data-act="gameEnd">' + enL('btn') + '</div>' : '') /* META4-btn 이야기 창에서 다시 보기 */ + (S.seenEnd1 ? '<div class="btn y" data-act="ending">' + (E ? 'Act 1 Ending' : '1막 엔딩') + '</div>' : '') + '</div>' +
      '<div class="xscroll" style="text-align:left;font-size:var(--fs-tag)">' + loreTimeline() + loreDocs() + '<h4 style="margin:8px 0">' + (E ? 'Chapters' : '장 이야기') + '</h4>' + chs + (gs ? '<h4 style="margin:12px 0 8px">' + (E ? 'Awakened Guardians' : '깨어난 수호자') + '</h4>' + gs : '') + '</div>', 'xwide');
  }

  /* 세계관 보여주기(사용자 11-29): 막 타이틀 카드 · 이야기 연대기 · 막 끝 다시 보기 */
  const LORE_ACTS = {
    1: ['1막 · 역병의 조선', 'Act 1 · Plague Joseon', '검은 배가 남쪽 바다에 닿았다. 사당의 탈이 빛나고, 처용이 깨어나 역병의 신 역신에 맞선다.', 'A black ship lands in the south. The shrine mask glows, and Cheoyong wakes to face the Plague God.'],
    2: ['2막 · 악몽의 조선', 'Act 2 · Nightmare Joseon', '역신이 남긴 저주로 조선의 밤이 악몽이 되었다. 꿈의 군주 몽마를 쫓아라.', "The Plague God's curse turned Joseon's nights into nightmares. Hunt the Lord of Nightmares."],
    3: ['3막 · 바다 너머로', 'Act 3 · Beyond the Sea', '거북선을 띄워 검은 배가 온 바다로 나간다. 유령 함대의 수귀 제독이 기다린다.', 'The turtle ship sails where the black ships came from. The Drowned Admiral waits.'],
    4: ['4막 · 안개의 나라', 'Act 4 · Land of Fog', '역병이 만들어진 서쪽 끝 나라. 대연금술사 모르간의 탑으로 간다.', 'The far-west land where the plague was made. On to the tower of Morgan.'],
    5: ['5막 · 모래와 비단의 길', 'Act 5 · Road of Sand and Silk', '흩어진 어둠의 씨앗을 찾아 사막과 초원, 눈 덮인 산맥을 건넌다.', 'Across desert, steppe and snowy peaks to gather the seeds of darkness.'],
    6: ['6막 · 무너지는 하늘', 'Act 6 · Falling Heaven', '어둠이 하늘까지 물들였다. 사방신과 함께 옥황의 궁으로 날아오른다.', 'Darkness has stained the heavens. Fly with the Four Guardians to the Jade Palace.'],
    7: ['7막 · 저승 원정', 'Act 7 · Into the Underworld', '죽은 이들이 쏟아져 나온 까닭은 저승에 있었다. 열 대왕의 재판정으로.', 'The dead pour out because the underworld fell. To the courts of the Ten Kings.'],
    8: ['8막 · 마계', 'Act 8 · The Demon Realm', '산 자가 간 적 없는 흑천의 영토. 마계 사천왕의 네 성을 무너뜨려라.', 'The Black Heaven\'s realm, where no living soul has gone. Break the four demon castles.'],
    9: ['9막 · 뒤집힌 조선', 'Act 9 · Mirror Joseon', '거울 속 어둠의 조선. 처용 앞에 그림자 처용이 선다.', 'A dark Joseon inside the mirror. Shadow Cheoyong stands in the way.'],
    10: ['10막 · 태초의 춤', 'Act 10 · The First Dance', '모든 일의 원흉, 흑천. 모든 수호자가 함께 처음의 춤을 춘다.', 'The Black Heaven, root of all evil. Every guardian joins the First Dance.']
  };
  const loreReached = N => N === 1 ? true : N === 2 ? nmOpen() : actOpen(N);
  const loreCleared = N => N === 1 ? (!!S.seenEnd1 || nmOpen()) : N === 2 ? a3Open() : actOpen(N) && (actSt(N).stars[30] || 0) >= 1;
  const loreBg = N => N <= 2 ? 'img/ui/map_bg.jpg' : N === 3 ? 'img/ui/map_bg_a3.jpg' : 'img/acts/act' + N + '/bg_map.webp';
  function actTitleCard(N, done) {
    const L = LORE_ACTS[N]; if (!L) { done && done(); return; }
    const E = window.IS_EN, ov = document.createElement('div'); ov.id = 'kzact';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .35s';
    ov.innerHTML = '<div style="position:relative;height:100%;max-width:100vw;aspect-ratio:9/16;background:url(' + loreBg(N) + ') center/cover;overflow:hidden">' +
      '<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,.15),rgba(0,0,0,.78) 75%)"></div>' +
      '<div style="position:absolute;left:0;right:0;top:34%;text-align:center;color:#fff;font-family:Pretendard,\'Malgun Gothic\',sans-serif;text-shadow:0 3px 6px #000">' +
      '<div style="font-weight:900;font-size:22px;line-height:1;letter-spacing:8px;color:#ffd36b;opacity:.9">' + (E ? 'ACT ' + N : '제 ' + N + ' 막') + '</div>' +
      '<div style="margin:14px 0 18px;font-weight:900;font-size:42px;line-height:1.15">' + (E ? L[1] : L[0]).replace(/^.*·\s*/, '') + '</div>' +
      '<div style="width:60%;height:2px;margin:0 auto 18px;background:linear-gradient(90deg,transparent,#ffd36b,transparent)"></div>' +
      '<div style="padding:0 34px;font-weight:700;font-size:19px;line-height:1.6;color:#f3e7cf">' + (E ? L[3] : L[2]) + '</div></div>' +
      '<div style="position:absolute;bottom:26px;left:0;right:0;text-align:center;color:#fff;opacity:.6;font:600 13px var(--kz-fb)">' + (E ? 'Tap to continue' : '화면을 누르면 넘어가요') + '</div></div>';
    let gone = false; const end = () => { if (gone) return; gone = true; ov.style.opacity = '0'; setTimeout(() => { ov.remove(); try { done && done(); } catch (e) {} }, 320); };
    ov.addEventListener('click', end); document.body.appendChild(ov); requestAnimationFrame(() => { ov.style.opacity = '1'; }); setTimeout(end, 3600);
  }
  function maybeActCard(N) { S.actSeen = S.actSeen || {}; if (!N || S.actSeen[N] || !LORE_ACTS[N]) return; S.actSeen[N] = 1; save(); setTimeout(() => actTitleCard(N), 250); }
  function actEndCuts(N, done) { /* META4-cut 끝나면 done(게임 엔딩이 이어 씀) */
    const D = window.JZD, AE = D && D.ACT_END && D.ACT_END[N], nx = LORE_ACTS[N + 1];
    if (N === 1) { storyCuts(END_CUTS, i => 'end' + (i + 1), done || null); return; } /* META4-cut1 */
    const C = [AE || [LORE_ACTS[N][2], LORE_ACTS[N][3]], ['수호자들은 쉬지 않는다. 어둠의 뿌리는 아직 남아 있다.', 'The guardians do not rest. The root of darkness remains.'], nx ? [nx[0] + ' — ' + nx[2], nx[1] + ' — ' + nx[3]] : ['조선에 첫 아침이 왔다. "어둠이 오면, 우리가 다시 춤출 거야."', 'The first morning comes to Joseon. "When darkness returns, we will dance again."']];
    storyCuts(C, i => 'act' + N + '_end' + (i + 1) + '.jpg', done || null); /* META4-cut2 */
  }
  /* META4-fn 게임 엔딩(10막 30장 = 300장 첫 승리, 결과 화면 '확인' 뒤): 막 끝 그림 3장(img/story/act10_end1~3.jpg + ACT_END[10], 오프닝·막 끝과 같은 storyCuts 틀) → '조선에 첫 아침' 마무리(막 타이틀 카드 틀) → 크레딧(개발·음악 MUS1·수호자) → '엔딩 뒤에도 계속' 안내(악몽·모드·랭킹). 다시 보기: 이야기 창 '게임 엔딩'. 새 글은 12개 언어(ko,en,zh,zh-TW,ja,vi,fr,es,pt,id,th,ar) */
  const END_T = {
    endw: ['끝', 'THE END', '完', '完', '完', 'HẾT', 'FIN', 'FIN', 'FIM', 'TAMAT', 'จบ', 'النهاية'],
    fin: ['조선에 첫 아침', 'The First Morning of Joseon', '朝鲜的第一个早晨', '朝鮮的第一個早晨', '朝鮮に最初の朝', 'Buổi sáng đầu tiên của Joseon', 'Le premier matin de Joseon', 'La primera mañana de Joseon', 'A primeira manhã de Joseon', 'Pagi pertama di Joseon', 'รุ่งเช้าแรกของโชซอน', 'الصباح الأول في جوسون'],
    fin2: ['열 개의 막이 끝났다. 역병도, 악몽도, 흑천도 물러갔다.', 'Ten acts are over. The plague, the nightmares and the Black Heaven are gone.', '十幕落下。瘟疫、噩梦与黑天都已退去。', '十幕落下。瘟疫、噩夢與黑天都已退去。', '十の幕が終わった。疫病も悪夢も黒天も去った。', 'Mười hồi đã khép lại. Dịch bệnh, ác mộng và Hắc Thiên đều đã lui.', 'Les dix actes sont terminés. La peste, les cauchemars et le Ciel noir ont disparu.', 'Los diez actos han terminado. La plaga, las pesadillas y el Cielo Negro se han ido.', 'Os dez atos terminaram. A peste, os pesadelos e o Céu Negro se foram.', 'Sepuluh babak telah usai. Wabah, mimpi buruk, dan Langit Hitam telah pergi.', 'สิบองก์จบลงแล้ว โรคระบาด ฝันร้าย และฟ้าดำได้จากไป', 'انتهت الفصول العشرة. رحل الوباء والكوابيس والسماء السوداء.'],
    tap: ['화면을 누르면 넘어가요', 'Tap to continue', '点击继续', '點擊繼續', 'タップで続ける', 'Chạm để tiếp tục', 'Touchez pour continuer', 'Toca para continuar', 'Toque para continuar', 'Ketuk untuk lanjut', 'แตะเพื่อไปต่อ', 'اضغط للمتابعة'],
    cred: ['만든 사람들', 'Credits', '制作人员', '製作人員', 'クレジット', 'Đội ngũ thực hiện', 'Générique', 'Créditos', 'Créditos', 'Kredit', 'เครดิต', 'الشارة'],
    dev: ['기획·개발', 'Design & Development', '策划与开发', '企劃與開發', '企画・開発', 'Thiết kế & Phát triển', 'Conception et développement', 'Diseño y desarrollo', 'Design e desenvolvimento', 'Desain & Pengembangan', 'ออกแบบและพัฒนา', 'التصميم والتطوير'],
    mus: ['음악', 'Music', '音乐', '音樂', '音楽', 'Âm nhạc', 'Musique', 'Música', 'Música', 'Musik', 'ดนตรี', 'الموسيقى'],
    own: ['첫 화면·로비·옛 음악: 자체 제작(Suno)', 'Title, lobby and classic music: original (Suno)', '标题、大厅与经典音乐：原创（Suno）', '標題、大廳與經典音樂：原創（Suno）', 'タイトル・ロビー・クラシック音楽：オリジナル（Suno）', 'Nhạc tiêu đề, sảnh và nhạc cũ: tự sản xuất (Suno)', 'Titre, lobby et musique classique : originale (Suno)', 'Título, vestíbulo y música clásica: original (Suno)', 'Título, saguão e música clássica: original (Suno)', 'Judul, lobi, dan musik klasik: buatan sendiri (Suno)', 'เพลงหน้าแรก ล็อบบี้ และเพลงเดิม: ทำเอง (Suno)', 'موسيقى الشاشة الأولى والردهة والموسيقى الكلاسيكية: أصلية (Suno)'],
    grd: ['함께한 수호자들', 'The Guardians', '并肩的守护者', '並肩的守護者', '共に戦った守護者', 'Những người bảo hộ', 'Les gardiens', 'Los guardianes', 'Os guardiões', 'Para penjaga', 'เหล่าผู้พิทักษ์', 'الحراس'],
    you: ['그리고 끝까지 조선을 지켜 준 당신', 'And you, who guarded Joseon to the very end', '还有守护朝鲜到最后的你', '還有守護朝鮮到最後的你', 'そして最後まで朝鮮を守ってくれたあなた', 'Và bạn, người đã bảo vệ Joseon đến cuối cùng', "Et vous, qui avez protégé Joseon jusqu'au bout", 'Y tú, que protegiste Joseon hasta el final', 'E você, que protegeu Joseon até o fim', 'Dan kamu, yang menjaga Joseon sampai akhir', 'และคุณ ผู้ปกป้องโชซอนจนถึงที่สุด', 'وأنت، يا من حميت جوسون حتى النهاية'],
    thx: ['플레이해 주셔서 고마워요!', 'Thank you for playing!', '感谢游玩！', '感謝遊玩！', 'プレイしてくれてありがとう！', 'Cảm ơn bạn đã chơi!', "Merci d'avoir joué !", '¡Gracias por jugar!', 'Obrigado por jogar!', 'Terima kasih sudah bermain!', 'ขอบคุณที่เล่น!', 'شكرًا على اللعب!'],
    cont: ['엔딩 뒤에도 계속', 'The story goes on', '结局之后仍在继续', '結局之後仍在繼續', 'エンディングの後も続く', 'Sau kết thúc vẫn còn tiếp', "Après la fin, l'aventure continue", 'La aventura sigue tras el final', 'A aventura continua depois do final', 'Petualangan berlanjut setelah tamat', 'หลังฉากจบยังมีต่อ', 'تستمر المغامرة بعد النهاية'],
    c1: ['악몽의 조선: 더 강한 적이 나오는 2막에 도전해요', 'Nightmare Joseon: take on Act 2 with tougher foes', '噩梦朝鲜：挑战敌人更强的第2幕', '噩夢朝鮮：挑戰敵人更強的第2幕', '悪夢の朝鮮：より強い敵が出る第2幕に挑戦', 'Joseon Ác Mộng: thử thách hồi 2 với kẻ thù mạnh hơn', "Joseon des cauchemars : affrontez l'acte 2 et ses ennemis plus forts", 'Joseon de pesadilla: enfréntate al acto 2 con enemigos más duros', 'Joseon dos pesadelos: enfrente o ato 2 com inimigos mais fortes', 'Joseon Mimpi Buruk: tantang babak 2 dengan musuh lebih kuat', 'โชซอนฝันร้าย: ท้าทายองก์ 2 ที่ศัตรูแข็งแกร่งกว่า', 'جوسون الكوابيس: واجه الفصل 2 بأعداء أقوى'],
    c2: ['모드: 오늘의 도전·무한·던전·월드 보스', 'Modes: daily challenge, endless, dungeon, world boss', '模式：每日挑战·无尽·地下城·世界首领', '模式：每日挑戰·無盡·地下城·世界首領', 'モード：今日の挑戦・エンドレス・ダンジョン・ワールドボス', 'Chế độ: thử thách ngày, vô tận, hầm ngục, trùm thế giới', 'Modes : défi du jour, sans fin, donjon, boss mondial', 'Modos: reto diario, infinito, mazmorra, jefe mundial', 'Modos: desafio diário, infinito, masmorra, chefe mundial', 'Mode: tantangan harian, tanpa akhir, dungeon, bos dunia', 'โหมด: ภารกิจประจำวัน ไม่สิ้นสุด ดันเจี้ยน บอสโลก', 'الأوضاع: تحدي اليوم، بلا نهاية، الزنزانة، زعيم العالم'],
    c3: ['랭킹: 시즌마다 새 순위에 이름을 올려요', 'Ranking: climb a new board every season', '排行榜：每个赛季冲击新排名', '排行榜：每個賽季衝擊新排名', 'ランキング：シーズンごとに新しい順位へ', 'Bảng xếp hạng: leo hạng mỗi mùa', 'Classement : grimpez à chaque saison', 'Clasificación: sube en cada temporada', 'Ranking: suba a cada temporada', 'Peringkat: naik di setiap musim', 'อันดับ: ไต่อันดับใหม่ทุกซีซัน', 'التصنيف: تسلق لوحة جديدة كل موسم'],
    ok: ['확인', 'OK', '确定', '確定', 'OK', 'OK', 'OK', 'Aceptar', 'OK', 'OK', 'ตกลง', 'حسنًا'],
    btn: ['게임 엔딩', 'Game ending', '游戏结局', '遊戲結局', 'ゲームエンディング', 'Kết thúc game', 'Fin du jeu', 'Final del juego', 'Final do jogo', 'Akhir permainan', 'ฉากจบเกม', 'نهاية اللعبة'] };
  const enLang = () => window.JZL || (window.IS_EN ? 'en' : 'ko');
  const enL = k => { const I = { ko: 0, en: 1, zh: 2, 'zh-CN': 2, 'zh-TW': 3, ja: 4, vi: 5, fr: 6, es: 7, pt: 8, 'pt-BR': 8, id: 9, th: 10, ar: 11 }[enLang()]; const a = END_T[k] || []; return a[I == null ? 1 : I] || a[1] || ''; };
  function endOv(id, inner, auto, done) {
    const ov = document.createElement('div'); ov.id = id; if (enLang() === 'ar') ov.setAttribute('dir', 'rtl');
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .35s;touch-action:manipulation';
    ov.innerHTML = '<div style="position:relative;height:100%;max-width:100vw;aspect-ratio:9/16;overflow:hidden">' + inner + '<div style="position:absolute;bottom:26px;left:0;right:0;text-align:center;color:#fff;opacity:.6;font:600 13px var(--kz-fb)">' + enL('tap') + '</div></div>';
    let gone = false; const t0 = Date.now(); const end = f => { if (gone || (!f && Date.now() - t0 < 600)) return; gone = true; ov.style.opacity = '0'; setTimeout(() => { ov.remove(); try { done && done(); } catch (e) { console.warn(e); } }, 320); };
    ov.addEventListener('click', () => end()); document.body.appendChild(ov); requestAnimationFrame(() => { ov.style.opacity = '1'; }); if (auto) setTimeout(() => end(1), auto);
  }
  function gameEnding(done) {
    S.seenEnd10 = 1; save(); try { window.kzStep && kzStep('ending', 300, 'act10'); } catch (e) {}
    const FONT = 'font-family:Pretendard,\'Malgun Gothic\',sans-serif;text-shadow:0 3px 6px #000';
    const dawn = () => endOv('kzend', '<div style="position:absolute;inset:0;background:url(img/story/act10_end3.jpg) center/cover"></div><div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(255,214,140,.10),rgba(0,0,0,.80) 78%)"></div>' +
      '<div style="position:absolute;left:0;right:0;top:30%;text-align:center;color:#fff;' + FONT + '">' +
      '<div style="font-weight:900;font-size:22px;line-height:1;letter-spacing:8px;color:#ffd36b;opacity:.9">' + enL('endw') + '</div>' +
      '<div style="margin:14px 0 18px;padding:0 20px;font-weight:900;font-size:40px;line-height:1.2">' + enL('fin') + '</div>' +
      '<div style="width:60%;height:2px;margin:0 auto 18px;background:linear-gradient(90deg,transparent,#ffd36b,transparent)"></div>' +
      '<div style="padding:0 34px;font-weight:700;font-size:19px;line-height:1.6;color:#f3e7cf">' + enL('fin2') + '</div></div>', 0, cred);
    const MUSL = [['Atlas • North Korea', 'Vadim_Makes_Sound'], ['Atlas • South Korea', 'Vadim_Makes_Sound'], ['Korean-inspired cinematic action', 'RibhavAgrawal'], ['Primitive battle groove with rhythmic Taiko drums, handclaps', 'DesiFreeMusic'], ['Dramatic Asian Cinematic Trailer', 'alexrockbeat']];   /* MUS1-cred 설정 > 음악 크레딧과 같은 목록 */
    const H = t => '<div style="margin:34px 0 10px;font-weight:900;font-size:17px;letter-spacing:3px;color:#ffd36b">' + t + '</div>', R = (a, b) => '<div style="margin:6px 0;font-weight:700;font-size:16px;line-height:1.45">' + a + (b ? '<div style="font-size:13px;font-weight:600;opacity:.72">' + b + '</div>' : '') + '</div>';
    const cred = () => {
      if (!document.getElementById('kzcrCss')) { const st = document.createElement('style'); st.id = 'kzcrCss'; st.textContent = '@keyframes kzcr{from{transform:translateY(0)}to{transform:translateY(-100%)}}'; document.head.appendChild(st); }
      const body = '<div style="font-weight:900;font-size:30px;line-height:1.2;color:#fff">' + (enLang() === 'ko' ? '처용, 조선좀비' : 'K-ZOMBIE · Cheoyong') + '</div>' + H(enL('cred')) +
        H(enL('dev')) + R('HANKUKIN', 'hankuk-in.com') +
        H(enL('mus')) + MUSL.map(m => R(m[0], m[1] + ' · Pixabay')).join('') + R('', 'Pixabay Content License') + R(enL('own')) +
        H(enL('grd')) + COMPS.map(c => R(c.n)).join('') +
        '<div style="margin:54px 0 0;font-weight:900;font-size:21px;line-height:1.5;color:#ffe3a3">' + enL('you') + '</div><div style="margin:18px 0 0;font-weight:900;font-size:26px;color:#fff">' + enL('thx') + '</div>';
      endOv('kzcred', '<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 0%,#2a1d3e,#07060c 70%)"></div><div style="position:absolute;left:0;right:0;top:100%;text-align:center;color:#fff;padding:0 26px;' + FONT + ';animation:kzcr 26s linear forwards">' + body + '<div style="height:60vh"></div></div>', 26500, more);
    };
    const more = () => { modal('<h3 class="stroke">' + enL('cont') + '</h3><div style="text-align:left;line-height:1.55;margin:6px 4px 10px">' + ['c1', 'c2', 'c3'].map(k => '<p style="margin:8px 0">' + enL(k) + '</p>').join('') + '</div><div class="row"><div class="btn y" data-act="close">' + enL('ok') + '</div></div>'); setTimeout(() => kzWhenQuiet(() => { try { done && done(); } catch (e) { console.warn(e); } }), 600); };
    actEndCuts(10, dawn);
  }
  window.KZ_ENDING = gameEnding;   /* 시험용(자동 시험이 12개 언어로 엔딩을 띄워 봄) */

  function chStory(n) { const a = window.IS_EN ? CH_STORY_EN : CH_STORY; return a[(n - 1) % 30] || ''; }
  const END_CUTS = [
    ['역신의 옥좌. 처용이 마지막 춤을 추자, 역병의 신이 빛 속으로 흩어졌다.', 'At the throne, Cheoyong danced one last time, and the Plague God scattered into the light.'],
    ['아침이 왔다. 역병이 걷히고, 사람들이 마을로 돌아온다. 수호자들 덕분이다!', 'Morning came. The plague lifted and people returned home, thanks to the guardians!'],
    ['그러나 역신이 남긴 마지막 말. "어둠은 꿈속에도 있다." 악몽의 조선(2막)이 열렸다!', 'But the Plague God left a last whisper: "Darkness lives in dreams, too." Act 2, Nightmare Joseon, is open!']
  ];
  function storyOpening(done) { storyCuts(OP_CUTS, i => 'op' + (i + 1), done); }
  function ocHand() { /* OC1-hand 조이스틱 손가락 몸짓(글 없음): 움직이면 사라짐 */ try { if (document.getElementById('ocHand')) return; const st = document.createElement('style'); st.textContent = '@keyframes ochm{0%{transform:translate(-50%,0)}25%{transform:translate(-20%,-30%)}50%{transform:translate(-50%,-55%)}75%{transform:translate(-80%,-30%)}100%{transform:translate(-50%,0)}}@keyframes ochr{0%,100%{opacity:.25;transform:translate(-50%,-50%) scale(.8)}50%{opacity:.6;transform:translate(-50%,-50%) scale(1.1)}}'; document.head.appendChild(st); const d = document.createElement('div'); d.id = 'ocHand'; d.style.cssText = 'position:fixed;left:50%;bottom:13%;width:0;height:0;z-index:9000;pointer-events:none'; d.innerHTML = '<div style="position:absolute;left:0;top:0;width:120px;height:120px;border-radius:50%;border:4px solid rgba(255,255,255,.7);animation:ochr 1.4s infinite"></div><div style="position:absolute;left:0;top:-10px;font-size:54px;filter:drop-shadow(0 3px 3px #000);animation:ochm 1.6s ease-in-out infinite">👆</div>'; document.body.appendChild(d); const t0 = Date.now(); const kill = () => { if (Date.now() - t0 < 500) return; d.remove(); removeEventListener('pointerdown', kill, true); removeEventListener('keydown', kill, true); }; addEventListener('pointerdown', kill, true); addEventListener('keydown', kill, true); setTimeout(() => d.remove(), 12000); } catch (e) {} }
  function storyCuts(CUTS, imgOf, done) {
    let i = 0; const ov = document.createElement('div'); ov.id = 'kzop';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:manipulation';
    const draw = () => { const c = CUTS[i], t = window.IS_EN ? c[1] : c[0];
      ov.innerHTML = '<div style="position:relative;height:100%;max-width:100vw;aspect-ratio:9/16;background:url(img/story/' + (/\./.test(String(imgOf(i))) ? imgOf(i) : imgOf(i) + '.webp?v=2') + ') center/cover">' +
        '<div style="position:absolute;left:0;right:0;bottom:0;padding:22px 20px 34px;background:linear-gradient(transparent,rgba(0,0,0,.85) 35%);color:#fff;font:800 19px/1.5 Pretendard,\'Malgun Gothic\',sans-serif;text-align:center;text-shadow:0 2px 3px #000">' + t +
        '<div style="margin-top:10px;font-size:13px;opacity:.7">' + (i + 1) + ' / ' + CUTS.length + (window.IS_EN ? ' · tap to continue' : ' · 화면을 누르면 넘어가요') + '</div></div>' +
        '<div id="kzopSkip" style="position:absolute;top:14px;right:14px;padding:8px 16px;border-radius:20px;background:rgba(0,0,0,.55);color:#fff;font:700 15px var(--kz-fb);border:1px solid rgba(255,255,255,.4)">' + (window.IS_EN ? 'Skip' : '건너뛰기') + '</div></div>'; };
    const end = () => { ov.remove(); try { done && done(); } catch (e) { console.warn(e); } };
    ov.addEventListener('click', e => { if (e.target && e.target.id === 'kzopSkip') return end(); i++; if (i >= CUTS.length) end(); else draw(); });
    draw(); document.body.appendChild(ov);
  }

  /* ---------------- 첫 화면 ---------------- */
  function renderTitle() {
    $('#s-title').innerHTML =
      '<div class="ui4cy"><div class="sw"><img src="img/ui4/title_cy.webp?v=1" alt=""></div></div><img class="ui4logo" src="img/ui4/logo_' + (!window.IS_EN && (!window.JZL || window.JZL === 'ko') ? 'ko' : 'en') + '.webp?v=1" alt="">' + /* UI4-logo 큰 로고 그림(한국어/그 밖 언어 영문) + 처용 숨쉬기 */ (false && window.IS_EN ? '<div class="logo logo-left-en"><div class="t" data-t="K Zombi">K Zombi</div></div>' : '<div class="logo logo-left"><div class="t2"><span data-t="처">처</span><span data-t="용">용</span></div></div>') + '<div class="kzmark"><i class="seal">K</i><b>K-ZOMBIE</b><small>JOSEON SURVIVAL</small></div>' +
      '<div class="tap stroke" data-act="enter">' + (window.IS_EN ? 'Tap to Start' : '터치하여 시작') + '</div>' +
      '<div class="cpy stroke-s">' + (window.IS_EN ? 'A night of plague. Cheoyong guards the village.' : '역병 든 밤, 처용이 마을을 지킨다') + '</div>';   /* UI1-fs 글자 크기 6단계 변수(--fs-*) · UI1-ver 타이틀 '시제품 0.4'·결과 '시제품: 광고 없이 바로' 글자 뺌 */
    $('#s-title').setAttribute('data-act', 'enter');
    show('s-title');
  }

  /* ---------------- 로비 ---------------- */
  function topbar() {
    const st = stats(); tickTorch();
    const left = S.torch >= TORCH_MAX ? '가득' : (() => { const r = TORCH_SEC - Math.floor((now() - S.torchT) / 1000) % TORCH_SEC; return String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0'); })();
    return '<div class="topbar">' +
      '<div class="prof" data-act="profile"><div class="lv stroke-s">' + S.lv + '</div></div>' +
      '<div class="pname stroke-s">' + S.name + ' <span style="font-size:var(--fs-tag);color:#bfe">' + Math.floor(S.exp / needExp(S.lv) * 100) + '%</span></div>' +
      '<div class="power stroke-s">' + ic('power').replace('class="ic ', 'style="width:34px;height:34px" class="ic ') + fmt(st.power) + '</div>' +
      (accOnline() ? '<div class="xchip stroke-s" data-act="acc">' + (accUser() ? '☁ 저장 중' : '<i class="g"></i>로그인') + '</div>' : '') +
      '<div class="res">' +
      '<div class="rpill stroke-s" data-act="buyTorch">' + ic('torch') + '<span class="tv"><b id="torchv">' + S.torch + '/' + TORCH_MAX + '</b><small id="torcht">' + left + '</small></span><div class="plus">+</div></div>' +
      '<div class="rpill stroke-s" data-act="goShop">' + ic('coin') + fmt(S.gold) + '<div class="plus">+</div></div>' +
      '</div><div class="res2"><div class="rpill stroke-s" data-act="goShop">' + ic('jade') + fmt(S.jade) + '<div class="plus">+</div></div>' +
      '<div class="rpill stroke-s rstone" data-act="tab" data-v="power" title="신력석">' + ic('stone') + fmt(S.stone) + '<div class="plus">+</div></div></div>' +
      '</div>';
  }
  function tabsBar() {
    const T = [['shop', '상점', 'tShop', false], ['equip', '장비', 'tEquip', false], ['home', '모험', 'tAdv', true], ['comp', '영웅', 'tComp', false], ['power', '신력', 'tPower', false]];
    const dots = { shop: S.freeGold !== today(), equip: canMerge() || S.inv.some(i => i.nw), comp: COMPS.some(c => { const x = S.comps[c.id]; return (!x.own && x.sh >= 10) || (x.own && x.star < 5 && x.sh >= x.star * 10); }), power: false, home: false }; if (window.KZBOND && window.KZBOND.anyNew()) dots.comp = true; /*BD1-dot*/ dgrDots(dots); /*DGR1-dot*/
    return '<div class="tabs">' + T.map(([id, n, i, big]) => '<div class="tab ' + (big ? 'big ' : '') + (tab === id ? 'on' : '') + '" data-act="tab" data-v="' + id + '">' + icL(i) + '<span class="stroke-s">' + n + '</span>' + (dots[id] ? '<i class="dot' + (dgrHas(id) ? ' dgr-new' : '') /*DGR1-dotc*/ + '"></i>' : '') + '</div>').join('') + '</div>';
  }
  function renderLobby() { try { lvFetch(false); } catch (e) {} /* LIVE1-fetch 로비 복귀 때 30분 간격 */ try { clearTimeout(window.__kzPreT); window.__kzPreT = setTimeout(() => { try { if (window.JZB && JZB.preComp) JZB.preComp((S.team || []).slice(0, 2)); } catch (e) {} }, 1200); } catch (e) {} /*SM1-pre3 로비에서 동료 그림 미리*/
    const el = $('#s-lobby');
    el.innerHTML = topbar() + '<div class="panel">' +
      '<div class="pg ' + (tab === 'home' ? 'on' : '') + '">' + pgHome() + '</div>' +
      '<div class="pg ' + (tab === 'equip' ? 'on' : '') + '">' + pgEquip() + '</div>' +
      '<div class="pg ' + (tab === 'comp' ? 'on' : '') + '">' + pgComp() + '</div>' +
      '<div class="pg ' + (tab === 'power' ? 'on' : '') + '">' + pgPower() + '</div>' +
      '<div class="pg ' + (tab === 'shop' ? 'on' : '') + '">' + pgShop() + '</div>' +
      '</div>' + tabsBar(); ui1Gate(el); /* UI1-lob 첫 로비 단순화 */
    show('s-lobby');
  }
  function refresh() { save(); if ($('#s-lobby').classList.contains('on')) renderLobby(); }
  /* RD-BADGE: 빨간 점 '오늘 봤음' 기록과 자동 다시 계산 */
  function rdSeen(k) { return !!(S.rdSeen && S.rdSeen[k] === today()); }
  function rdMark(k) { S.rdSeen = S.rdSeen || {}; if (S.rdSeen[k] !== today()) { S.rdSeen[k] = today(); save(); } }
  function rdTick(force) { try { if (document.hidden || !$('#s-lobby').classList.contains('on') || $('#mdl', root)) return; let ph = 0; try { ph = patrol().h >= 1 ? 1 : 0; } catch (e) {} const k = today() + '|' + ph + '|' + (S.freeGold === today()) + '|' + (S.attDay === today()); if (force || k !== window.__kzRdK) { window.__kzRdK = k; renderLobby(); } } catch (e) {} }
  setInterval(() => rdTick(false), 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => rdTick(true), 400); });
  window.addEventListener('storage', e => { if (e.key === KEY) setTimeout(() => { try { load(); rdTick(true); } catch (x) {} }, 200); });

  /* UI1-gate 첫 로비 단순화(진단 5번): 처음(1~2장)엔 옆 단추 출석·임무·설정만(아래 탭 상점·장비·영웅·신력은 그대로).
     나머지는 장(S.chap)에 닿으면(우편·초심자 3장, 패스·이벤트 4장, 업적·도감·탐험 5장, 랭킹·친구 6장, 월드보스·아레나 7장, 문파 8장) '새로 열림'(빛 + NEW 딱지 + 가운데 알림). 이미 판을 한 옛 저장은 모두 열린 채로.
     빨간 점은 '지금 받을 수 있는 것'만(월드보스·아레나·탐험 남은 횟수, 초심자 상품 광고 점은 뺌), 한 번에 3개까지 */
  function ui1Gate(el) { try {
    const OPEN = { att: 1, quest: 1, settings: 1, mailbox: 3, starter: 3, pass: 4, event: 4, ach: 5, codex: 5, dg: 5, rank: 6, friend: 6, wb: 7, ar: 7, guild: 8 };
    const NODOT = { wb: 1, ar: 1, dg: 1, starter: 1 };
    if (!S.ui1o) { S.ui1o = {}; const old = (S.plays | 0) >= 3 || (S.chap | 0) >= 3; /* 첫 로비는 첫 판 뒤(2장) — 그보다 앞선 저장은 옛 사용자로 보고 모두 열어 둠 */ for (const k in OPEN) if (old || OPEN[k] <= 1) S.ui1o[k] = 1; save(); }
    if (!window.__ui1Clk) { window.__ui1Clk = 1; root.addEventListener('click', e => { try { const b = e.target && e.target.closest && e.target.closest('.sb.ui1new'); if (b && S.ui1o && S.ui1o[b.dataset.act] === 2) { S.ui1o[b.dataset.act] = 1; save(); b.classList.remove('ui1new'); } } catch (x) {} }, true); }
    const ch = S.chap | 0, nw = [];
    el.querySelectorAll('.sidebtns .sb[data-act]').forEach(b => { const k = b.dataset.act, need = OPEN[k];
      if (need && !S.ui1o[k]) { if (ch >= need) { S.ui1o[k] = 2; nw.push(b); } else { b.remove(); return; } }
      if (S.ui1o[k] === 2) b.classList.add('ui1new');
      if (NODOT[k]) b.querySelectorAll('.dot').forEach(d => d.remove()); });
    if (nw.length) { save(); ui1NewBanner(nw); }
    let nd = 0; el.querySelectorAll('.sidebtns .sb .dot').forEach(d => { if (++nd > 3) d.remove(); });
    el.querySelectorAll('.sidebtns').forEach(c => { const n = c.querySelectorAll('.sb').length; c.classList.remove('n7', 'n8'); if (n >= 8) c.classList.add('n8'); else if (n >= 7) c.classList.add('n7'); c.classList.toggle('ui1few', n <= 5); });
  } catch (e) {} }
  function ui1NewBanner(list) { try { const d = document.createElement('div'); d.className = 'ui1nb'; d.innerHTML = '<b class="stroke-s">NEW!</b>' + list.slice(0, 4).map(b => { const ic = b.querySelector('img,svg'); return '<span>' + (ic ? ic.outerHTML : '') + '<i class="stroke-s">' + ((b.querySelector('.lb') || {}).textContent || '') + '</i></span>'; }).join(''); root.appendChild(d); setTimeout(() => d.remove(), 2700); try { window.KZSFX && KZSFX.play && KZSFX.play('legend'); } catch (e) {} } catch (e) {} }
  /* UI1-anim 창 닫힘: 복제본이 0.12초 줄며 사라짐(진짜 창은 바로 지워서 다른 코드는 그대로) · 보상 숫자 0.6초 세어 올라감 + 끝에 1.15배 튐 */
  function ui1Out(m) { try { if (!m.querySelector('.mbox')) return; const g = m.cloneNode(true); g.removeAttribute('id'); g.className = 'ui1-ghost'; g.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); g.querySelectorAll('[data-act]').forEach(x => x.removeAttribute('data-act')); root.appendChild(g); setTimeout(() => g.remove(), 140); } catch (e) {} }
  function ui1Count(box) { try { box.querySelectorAll('.rw b').forEach((b, i) => { const tn = b.firstChild; if (!tn || tn.nodeType !== 3 || b.childNodes.length !== 1 || b.__ui1) return; const m = /^(\D*?)(\d[\d,]*)(.*)$/.exec(tn.nodeValue); if (!m || /^\./.test(m[3])) return; const to = +m[2].replace(/,/g, ''); if (!(to > 1)) return; b.__ui1 = 1; const cm = m[2].indexOf(',') >= 0, t0 = performance.now() + i * 80 + 120, D = 600; const fm = v => cm ? v.toLocaleString('en-US') : String(v); tn.nodeValue = m[1] + '0' + m[3];
      const st = now => { if (!tn.parentNode) return; const k = Math.max(0, Math.min(1, (now - t0) / D)); tn.nodeValue = m[1] + fm(Math.round(to * (1 - Math.pow(1 - k, 3)))) + m[3]; if (k < 1) requestAnimationFrame(st); else b.classList.add('ui1bump'); }; requestAnimationFrame(st); }); } catch (e) {} }
  function ui1Hand() { try { const h = document.getElementById('ocHand'); if (h) h.remove(); } catch (e) {} }   /* UI1-hand2 */
  function ui1Watch() { try { if (window.__ui1MO || !root || !window.MutationObserver) return; window.__ui1MO = new MutationObserver(rs => { for (const r of rs) for (const n of r.addedNodes) { if (n.nodeType !== 1) continue; const L = n.classList.contains('rewl') ? [n] : n.parentNode && n.parentNode.closest && n.parentNode.closest('.rewl') ? [n.parentNode.closest('.rewl')] : n.querySelectorAll('.rewl'); for (const x of L) ui1Count(x); } }); window.__ui1MO.observe(root, { childList: true, subtree: true }); } catch (e) {} }
  function pgHome() {
    const LB = lobSel(), LM = LB.M, LP = LB.P, C = lobC(LM), c = C[S.sel - 1] || C[0], st = stats(), p = patrol(), LST = lobST(LM);   /* UG1-lob 막에 맞는 장 카드 */
    const team = [0, 1].map(i => { const id = S.team[i]; return id ? '<div class="mini" style="background-image:url(' + COMP[id].img + ')" data-act="tab" data-v="comp"></div>' : '<div class="mini empty" data-act="tab" data-v="comp">+</div>'; }).join('');
    const stars = [1, 2, 3].map(k => ic((LST[c.n] || 0) >= k ? 'star' : 'star0')).join('');   /* UG1-lobst */
    return '' +
      (S.sel > 1 ? '<svg class="arrowbtn l" viewBox="0 0 64 76" data-act="chap" data-v="-1">' + I.arrowL + '</svg>' : '') +
      (S.sel < LP /* UG1-arr */ ? '<svg class="arrowbtn r" viewBox="0 0 64 76" data-act="chap" data-v="1">' + I.arrowR + '</svg>' : '') +
      '<div class="chapcard gold-frame" data-act="map"><div class="bg"></div><div class="n stroke-s">' + (LM >= 2 ? '<span style="color:' + (LM >= 3 ? actCol(LM) : '#ff7a6a') + '">' + (LM >= 3 ? TT(LM + '막', 'Act ' + LM) : '악몽') + '</span> ' : '') + '챕터 ' + (c.gn || c.n) /* UG1-card */ + ' · 밤 ' + c.waves + '번</div><div class="nm stroke">' + c.name + '</div>' +
      '<div class="arr stroke-s">지도 ▸</div><div class="best stroke-s" style="display:flex;gap:2px;align-items:center">' + stars.replace(/class="ic /g, 'style="width:26px;height:26px" class="ic ') + '</div></div>' +
      '<div class="sidebtns l n7">' +
      '<div class="sb" data-act="att">' + icL('att') + '<div class="lb stroke-s">출석</div>' + (attDot() ? '<i class="dot"></i>' : '') + '</div>' +
      '<div class="sb" data-act="quest">' + icL('quest') + '<div class="lb stroke-s">임무</div>' + (qDot() ? '<i class="dot"></i>' : '') + '</div>' +
      '<div class="sb" data-act="pass">' + icL('pass') + '<div class="lb stroke-s">패스</div>' + (passDot() ? '<i class="dot"></i>' : '') + '</div>' +
      '<div class="sb" data-act="event">' + icL('event') + '<div class="lb stroke-s">이벤트</div>' + (evDot() || raceDot() || lvDot() ? '<i class="dot"></i>' : '') + (raceLeft().on ? '<i class="rcb stroke-s">레이스 ' + raceLeft().short + '</i>' : lvBadge()) + '</div>' + /* LIVE1-icon */
      '<div class="sb" data-act="rank">' + icL('rank') + '<div class="lb stroke-s">랭킹</div></div>' +
      '<div class="sb wbsb" data-act="wb">' + icL('wb') + '<div class="lb stroke-s">월드보스</div>' + (wbDay().n < 3 && !rdSeen('wb') ? '<i class="dot"></i>' : '') + '</div>' +
      '<div class="sb arsb" data-act="ar">' + icL('ar') + '<div class="lb stroke-s">아레나</div>' + (arDay().n < AR_FREE && !rdSeen('ar') ? '<i class="dot"></i>' : '') + '</div>' +
      '</div><div class="sidebtns r' + (stShow() ? ' n8' : ' n7') + '">' + (stShow() ? '<div class="sb stsb" data-act="starter">' + icL('starter') + '<div class="lb stroke-s">초심자</div>' + (rdSeen('st') ? '' : '<i class="dot"></i>') + '<i class="rcb stroke-s">' + stDays() + '일</i></div>' : '') +
      '<div class="sb dgsb" data-act="dg">' + icL('dg') + '<div class="lb stroke-s">' + TT('탐험', 'Cavern') + '</div>' + ((dgSt().keys || 0) > 0 && !rdSeen('dg') ? '<i class="dot"></i>' : '') + '</div>' +
      '<div class="sb" data-act="mailbox">' + icL('mailbox') + '<div class="lb stroke-s">우편</div>' + (!S.mail || lvMailDot() ? '<i class="dot"></i>' : '') + '</div>' + /* LIVE1-mdot */
      '<div class="sb" data-act="settings">' + icL('settings') + '<div class="lb stroke-s">설정</div></div>' +
      '<div class="sb" data-act="ach">' + icL('ach') + '<div class="lb stroke-s">업적</div>' + (achDot() ? '<i class="dot"></i>' : '') + '</div>' +
      '<div class="sb" data-act="codex">' + icL('codex') + '<div class="lb stroke-s">도감</div>' + (cdDot() ? '<i class="dot"></i>' : '') + '</div>' +
      '<div class="sb" data-act="friend">' + icL('friend') + '<div class="lb stroke-s">친구</div></div>' +
      '<div class="sb" data-act="guild">' + icL('guild') + '<div class="lb stroke-s">문파</div></div>' +
      '</div>' +
      '<div class="herostage"><div class="glow"></div><div class="hero" data-act="tab" data-v="equip"' + skinFull() + '></div>' + loreLobbySay() + '</div>' +
      '<div class="statline"><div class="stat stroke-s">' + ic('sword') + fmt(st.atk) + '</div><div class="stat stroke-s">' + ic('heart') + fmt(st.hp) + '</div></div>' +
      '<div class="teamrow">' + team + '</div>' +
      '<div class="patrol" data-act="patrol">' + icL('patrol', 'chest') + '<div class="lb stroke-s">순찰 보상</div><div class="bar"><i style="width:' + (p.ms / PATROL_MAX * 100) + '%"></i><span class="stroke-s">' + hm(p.ms) + '</span></div>' + (p.h >= 1 ? '<i class="dot"></i>' : '') + '</div>' +
      '<div class="startwrap"><div class="btn y startbtn" data-act="start"><span>모험 시작</span><small>' + ic('torch') + '5</small></div>' + mdLobBtn() /*MD1-lob*/ + (isApp() || !window.KZ_RBX_ON ? '' : '<a class="rbxlink stroke-s" href="https://www.roblox.com/games/97862450605218/K-Zombie-Cheoyong-Defense" target="_blank" rel="noopener" style="display:block;text-align:center;margin-top:6px;font-size:var(--fs-tag);font-weight:800;color:#fff;text-decoration:underline;opacity:.9">' + (window.IS_EN ? 'Play on Roblox ↗' : '로블록스에서 하기 ↗') + '</a>') + '</div>';
  }
  const hm = ms => { const m = Math.floor(ms / 60000); return Math.floor(m / 60) + '시간 ' + String(m % 60).padStart(2, '0') + '분'; };

  /* ---------- 장비 편의: 정련석 강화·잠금·입수 경로·NEW·거르기·일괄 분해 ---------- */
  var ITEM_SRC = '', eqF = 'all', eqSortK = 'g', eqBig = false;
  function eqx() { if (S.ore == null) { S.ore = Object.values(S.plans || {}).reduce((a, b) => a + (b || 0), 0); for (const k in (S.plans || {})) S.plans[k] = 0; } if (!S.bsG) S.bsG = [1, 1, 0, 0]; }
  const isEq = it => Object.values(S.equip).includes(it.uid);
  const upCost = it => ({ gold: 150 * it.lv * (it.g + 1), ore: 1 + Math.floor(it.lv / 5) });
  const salvVal = it => ({ gold: 100 * (it.g + 1) + it.lv * 40, ore: 2 + it.g * 3 + Math.floor(it.lv / 5) });
  const bsList = () => S.inv.filter(it => !isEq(it) && !it.lk && !it.sg && it.g <= 3 && S.bsG[it.g]);
  function gotItem(it) { try { const d = document.createElement('div'); d.className = 'gotit'; d.style.borderColor = GR[it.g].c; d.innerHTML = '<div class="gi slot g' + it.g + '">' + itemImg(it) + '</div><div><b class="stroke-s" style="color:' + GR[it.g].c + '">장비 획득! ' + itemName(it) + '</b><br><small class="stroke-s">' + GR[it.g].n + ' · 입수: ' + (it.src || '보상') + '</small></div>'; root.appendChild(d); setTimeout(() => d.remove(), 2800); } catch (e) {} }
  function upItem(it, times) { eqx(); let n = 0; while (n < times) { if (it.lv >= LV_CAP(it)) break; const c = upCost(it); if (S.gold < c.gold || S.ore < c.ore) break; S.gold -= c.gold; S.ore -= c.ore; it.lv++; n++; }
    if (n) { S.quests.up = (S.quests.up || 0) + n; try { xinit(); S.st.upg += n; } catch (e) {} save(); toast('강화 +' + n + ' · 레벨 ' + it.lv); } else toast(it.lv >= LV_CAP(it) ? '최대 레벨이에요. 승급으로 등급을 올려요' : '엽전이나 정련석이 모자라요'); return n; }
  function bulkSalvModal() { eqx(); const L = bsList(); let gold = 0, ore = 0; for (const it of L) { const v = salvVal(it); gold += v.gold; ore += v.ore; }
    modal('<h3 class="stroke">일괄 분해</h3><p style="text-align:center">고른 등급을 한 번에 분해해요. 착용 중·잠금·특수 장비는 빠져요.</p>' +
      '<div class="xbsg">' + [0, 1, 2, 3].map(g => '<div class="btn ' + (S.bsG[g] ? 'y' : 'b') + '" data-act="bsTog" data-v="' + g + '" style="box-shadow:0 0 0 3px ' + GR[g].c + '">' + (S.bsG[g] ? '✔ ' : '') + GR[g].n + '</div>').join('') + '</div>' +
      '<p class="stroke-s" style="text-align:center;font-size:var(--fs-sub)">' + L.length + '개 → ' + ic('coin').replace('class="ic ', 'style="width:26px;height:26px" class="ic ') + fmt(gold) + ' · 정련석 ' + fmt(ore) + '</p>' +
      '<div class="row"><div class="btn r ' + (L.length ? '' : 'dis') + '" data-act="bulkGo">분해하기</div></div>');
  }
  function canMerge() { const cnt = {}; for (const it of S.inv) { if (it.g >= 6 || it.g + 1 > maxG(progCh())) continue; const k = it.slot + (it.w || '') + it.g; cnt[k] = (cnt[k] || 0) + 1; } return Object.values(cnt).some(v => v >= 3); }
  function pgEquip() {
    const st = stats();
    const slot = s => { const it = byUid(S.equip[s.id]); return it ? '<div class="slot g' + it.g + '" data-act="item" data-v="' + it.uid + '">' + itemImg(it) + '<div class="lv stroke-s">' + it.lv + '</div><div class="nm stroke-s">' + itemName(it) + '</div></div>' : '<div class="slot emp">' + ic(s.ic) + '<div class="nm stroke-s">' + s.n + '</div></div>'; };
    eqx(); const SORTF = { g: (a, b) => b.g - a.g || b.lv - a.lv, lv: (a, b) => b.lv - a.lv || b.g - a.g, new: (a, b) => b.uid - a.uid };
    const inv = S.inv.filter(it => eqF === 'all' || it.slot === eqF).sort(SORTF[eqSortK] || SORTF.g).map(it => {
      const eq = S.equip[it.slot] === it.uid;
      const up = eq ? 0 : (() => { try { return Math.sign(Math.round(powerWith(it).power - stats().power)); } catch (e) { return 0; } })(); return '<div class="it g' + it.g + '" data-act="item" data-v="' + it.uid + '">' + itemImg(it) + '<div class="lv stroke-s">' + it.lv + '</div>' + (eq ? '<div class="eqd stroke-s">착용</div>' : up > 0 ? '<div class="upar" style="position:absolute;left:3px;bottom:2px;color:#7df06a;font-weight:900;font-size:var(--fs-tag);text-shadow:0 0 3px #000">▲</div>' : up < 0 ? '<div class="upar" style="position:absolute;left:3px;bottom:2px;color:#ff6a5a;font-weight:900;font-size:var(--fs-tag);text-shadow:0 0 3px #000">▼</div>' : '') + (it.nw ? '<div class="nwd stroke-s">NEW</div>' : '') + (it.lk ? '<div class="lkd">🔒</div>' : '') + '</div>';
    }).join('');
    return '<div class="hdr stroke">장비<span class="sub">강화: 엽전+정련석 · 승급: 같은 장비 3개(전설·신화는 2개) · 정련석 ' + fmt(S.ore || 0) + '</span></div>' + (() => { const c = setsOf(); const t = Object.keys(c).filter(k => c[k] >= 2).map(k => '<span style="color:' + SETS[k].c + '">' + SETS[k].n + ' ' + c[k] + '부위</span>').join(' · '); return t ? '<div class="stroke-s" style="position:absolute;left:0;right:0;top:300px;text-align:center;font-size:var(--fs-tag);z-index:3;pointer-events:none">' + t + '</div>' : ''; })() +
      '<div class="eqwrap"><div class="eqhero"' + skinFull() + '></div><div class="btn p eqskin" data-act="skins">의상</div><div class="slots l">' + SLOTS.slice(0, 3).map(slot).join('') + '</div><div class="slots r">' + SLOTS.slice(3).map(slot).join('') + '</div></div>' +
      '<div class="eqstats"><div class="stat stroke-s">' + ic('sword') + '공격 ' + fmt(st.atk) + '</div><div class="stat stroke-s">' + ic('heart') + '체력 ' + fmt(st.hp) + '</div></div>' +
      '<div class="eqbtns"><div class="btn b" data-act="autoEq">일괄 착용</div><div class="btn p ' + (canMerge() ? '' : 'dis') + '" data-act="merge">일괄 승급' + (canMerge() ? '<i class="dot" style="right:-8px;top:-8px"></i>' : '') + '</div><div class="btn r" data-act="bulkSalv">일괄 분해</div></div>' +
      '<div class="bagbar' + (eqBig ? ' bx' : '') + '">' + [['all', '전체']].concat(SLOTS.map(s => [s.id, s.n])).map(f => '<div class="bf stroke-s' + (eqF === f[0] ? ' on' : '') + '" data-act="eqF" data-v="' + f[0] + '">' + f[1] + '</div>').join('') + '<div class="bf stroke-s sort" data-act="eqSort">' + ({ g: '등급순', lv: '레벨순', new: '새것순' })[eqSortK] + '</div><div class="bf stroke-s bxx" data-act="eqBig">' + (eqBig ? '▼ 접기' : '▲ 크게') + '</div></div>' +
      '<div class="inv box' + (eqBig ? ' bx' : '') + '">' + (inv || '<div style="grid-column:1/-1;text-align:center;opacity:.7;font-size:var(--fs-sub);padding:30px">가진 장비가 없어요. 상점에서 뽑아 보세요.</div>') + '</div>';
  }
  function pgComp() {
    const stars = (n, sz) => [1, 2, 3, 4, 5].map(k => '<svg class="ic" viewBox="0 0 64 64" style="width:' + sz + 'px;height:' + sz + 'px">' + I[n >= k ? 'star' : 'star0'] + '</svg>').join('');
    const compOrd = c => { const x = S.comps[c.id]; return !x.own && x.sh >= 10 ? 0 : x.own ? 1 : 2; };
    const cards = [...COMPS].sort((a, b) => compOrd(a) - compOrd(b) || b.g - a.g).map(c => {
      const s = S.comps[c.id], inTeam = S.team.includes(c.id), need = s.own ? s.star * 10 : 10;
      return '<div class="card ' + (s.own ? '' : 'lock') + (selComp === c.id ? ' sel' : '') + '" style="border-color:' + GR[c.g].c + '" data-act="comp" data-v="' + c.id + '">' +
        '<div class="art" style="background-image:url(' + c.img + ')"></div>' +
        '<div class="gr stroke-s" style="background:' + GR[c.g].c + ';color:#2a1a00;text-shadow:none">' + GR[c.g].n + '</div>' +
        '<svg class="ic el" viewBox="0 0 64 64">' + I[c.el] + '</svg>' +
        (inTeam ? '<div class="team stroke-s">출전</div>' : '') + (() => { const D = window.JZD; if (!D || !D.chEl || !D.COMP || !D.COMP[c.id]) return ''; const x = D.chEl(S.sel || 1, typeof isNM === 'function' && isNM(), lobMode() /* UG1-el9 */); return D.COMP[c.id].el === x.el ? '<div class="xadv stroke-s" style="background:' + D.EL[x.el].c + '">' + S.sel + '장 유리</div>' : ''; })() +
        (s.own ? '' : '<svg class="ic lk" viewBox="0 0 64 64">' + I.lock + '</svg>') +
        '<div class="nm stroke">' + c.n + '</div><div class="lv stroke-s">' + (s.own ? '<span class="cst">' + stars(s.star, 16) + '</span> 레벨 ' + s.lv : '조각 ' + s.sh + '/10') + '</div>' +
        '<div class="shard"><i style="width:' + Math.min(100, s.sh / need * 100) + '%"></i></div>' + (window.KZBOND ? window.KZBOND.card(c.id) : '') /*BD1-card*/ +
        ((!s.own && s.sh >= 10) || (s.own && s.star < 5 && s.sh >= need) ? '<i class="dot" style="right:6px;top:60px"></i>' : '') + '</div>';
    }).join('');
    const slots = [0, 1].map(i => { const id = S.team[i]; return id ? '<div class="mini" style="background-image:url(' + COMP[id].img + ');border-color:' + GR[COMP[id].g].c + '" data-act="unteam" data-v="' + id + '"></div>' : '<div class="mini empty">+</div>'; }).join('');
    const sel = COMP[selComp] || COMPS[0], ss = S.comps[sel.id];
    const maxLv = ss.star * 10, lvCost = 300 * ss.lv * (sel.g + 1), stCost = ss.star * 10;
    return '<div class="hdr stroke">영웅' + (comboTxt() ? '<div class="combohd">' + comboTxt() + '</div>' : '<span class="sub">함께 싸울 영웅을 2명까지 데려가요</span>') + '</div>' +
      '<div class="comps' + (infoFold ? ' tall' : '') + '">' + cards + '</div>' +
      (infoFold ? '<div class="infotab stroke-s" data-act="infoFold" data-v="0">▲ ' + sel.n + ' 정보 열기</div>' : '<div class="compinfo box">' +
      '<div class="xfold" data-act="infoFold" data-v="1" title="닫기">✕</div>' +
      '<div class="tsl"><div class="lbl stroke-s">출전</div>' + slots + '</div>' +
      '<h3 class="stroke" style="color:' + GR[sel.g].c + '">' + sel.n + (window.KZBOND ? window.KZBOND.pill(sel.id) : '') /*BD1-btn 영웅 이름 옆 '인연' 탭*/ + '</h3><div class="tags"><span style="background:' + GR[sel.g].c + ';color:#2a1a00">' + GR[sel.g].n + '</span><span>' + sel.eln + '</span><span>큰 기술 · ' + sel.ult + '</span></div>' +
      '<p>' + sel.desc + '</p>' + (guardLine(sel.id) ? '<p style="color:#ffe3a3;font-size:var(--fs-tag);margin-top:-4px">' + (window.IS_EN ? 'Awakened guardian: ' : '깨어난 수호자 · ') + guardLine(sel.id) + '</p>' : '') + (HERO_Q[sel.id] ? '<p style="font-size:var(--fs-tag);font-style:italic;color:#bfe6ff;margin-top:-6px">“' + (window.IS_EN ? HERO_Q[sel.id][1] : HERO_Q[sel.id][0]) + '”</p>' : '') +
      (ss.own ? '<p style="font-size:var(--fs-tag)">' + stars(ss.star, 22) + ' 레벨 ' + ss.lv + '/' + maxLv + ' · 조각 ' + ss.sh + '</p>' +
        '<div class="row"><div class="btn ' + (S.team.includes(sel.id) ? 'r' : 'b') + '" data-act="team" data-v="' + sel.id + '">' + (S.team.includes(sel.id) ? '출전 빼기' : '출전하기') + '</div>' +
        '<div class="btn g ' + (S.gold >= lvCost && ss.lv < maxLv ? '' : 'dis') + '" data-act="compUp" data-v="' + sel.id + '" style="flex-direction:column;gap:0"><span>레벨업</span><small style="font-size:var(--fs-tag)">' + (ss.lv < maxLv ? '엽전 ' + fmt(lvCost) : '별을 올려야 해요') + '</small></div>' +
        '<div class="btn y ' + (ss.sh >= stCost && ss.star < 5 ? '' : 'dis') + '" data-act="compStar" data-v="' + sel.id + '" style="flex-direction:column;gap:0"><span>별 올리기</span><small style="font-size:var(--fs-tag);color:#7a3300">' + (ss.star < 5 ? '조각 ' + stCost : '최고') + '</small></div></div>' + heroSkRow(sel, ss)
        : '<p>조각 10개를 모으면 함께할 수 있어요. 상점의 영웅 뽑기에서 얻어요.</p><div class="row"><div class="btn y ' + (ss.sh >= 10 ? '' : 'dis') + '" data-act="compUnlock" data-v="' + sel.id + '">맞이하기 (조각 ' + ss.sh + '/10)</div><div class="btn p" data-act="tab" data-v="shop">뽑으러 가기</div></div>') +
      '</div>');
  }  let selComp = 'dokkaebi', infoFold = false;
  function pgPower() {
    /* 신력 화면 갱신(사용자 11-29: 기술이 늘어난 만큼 이 화면도) — 탭: 기술 별 / 진화 / 처용 기운 숙련 */
    const JD = window.JZD || {}, ALL = (JD.SKILLS || []).filter(s => s.kind === 'atk'), ELS = JD.EL || {};
    const tab = S._pwTab || 'star';
    const aOk = a => !a || a <= 1 || (a === 2 ? progCh() >= 30 : (typeof actOpen === 'function' && actOpen(a)));
    const actNm = a => a === 2 ? TT('2막 악몽', 'Act 2 Nightmare') : TT(a + '막', 'Act ' + a);
    const chip = el => { const E = ELS[el]; return E ? '<span style="display:inline-block;padding:0 7px;border-radius:9px;font-size:var(--fs-tag);line-height:20px;background:rgba(0,0,0,.35);border:1px solid ' + E.c + ';color:' + E.c + '">' + E.i + ' ' + E.n + '</span>' : ''; };
    const loc = (SKILLS.find(o => o.id === 'x') || null);
    const card = s => {
      const L = SKILLS.find(o => o.id === s.id) || {}, act = s.act || 1, ok = aOk(act);
      const lv = S.skills[s.id] || 1, cost = lv * 15, gc = lv * 400;
      const stars = [1, 2, 3, 4, 5].map(k => ic(lv >= k ? 'star' : 'star0')).join('');
      const d = L.d || (typeof s.d === 'function' ? s.d(1) : (s.d || ''));
      return '<div class="sk box"' + (ok ? '' : ' style="opacity:.45"') + '><div class="ico" style="background:' + (L.c || s.c || '#333') + ';overflow:hidden">' + (L.ic ? ic(L.ic) : '') + '<img src="' + KZSK(s.id) /* UI3-mk1 */ + '?v=3" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:17px" onerror="this.remove()"></div><h4 class="stroke-s">' + s.n + '</h4><p style="margin:2px 0">' + chip(s.el) + '</p><p class="skd">' + d + '</p>' +
        '<p style="color:#ffe27a">' + TT('위력 ', 'Power ') + (100 + (lv - 1) * 25) + '%' + '' + '</p><div class="stars">' + stars + '</div>' +
        (lv >= 5 ? '<div class="btn y dis">' + TT('최고', 'MAX') + '</div>' : '<div class="btn g ' + (ok && S.stone >= cost && S.gold >= gc ? '' : 'dis') + '" data-act="skUp" data-v="' + s.id + '">' + ic('stone').replace('class="ic ', 'style="width:26px;height:26px" class="ic ') + cost + '</div>') + '</div>';
    };
    const head = t => '<div class="stroke" style="grid-column:1/-1;font-size:var(--fs-sub);margin:14px 0 4px">' + t + '</div>';
    const isK = s => /^k_/.test(s.id);
    let body = '';
    if (tab === 'star') {
      const groups = {}; for (const s of ALL) { const g = isK(s) ? 'k' : (s.act || 1); (groups[g] = groups[g] || []).push(s); }
      for (const g of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) if (groups[g]) body += head(g === 1 ? TT('기본 기술', 'Basic skills') : actNm(g) + TT(' 기술', ' skills') + (aOk(g) ? '' : ' 🔒')) + groups[g].map(card).join('');
      if (groups.k) body += head(TT('처용 계열 기술', 'Cheoyong element skills') + ' <span style="font-size:var(--fs-tag);opacity:.8">' + TT('(그 계열 영웅을 데려가면 나와요)', '(appear with a hero of that element)') + '</span>') + groups.k.map(card).join('');
    } else if (tab === 'evo') {
      const EVO = JD.EVO || {}; const SN = id => ((JD.SKILLS || []).find(s => s.id === id) || {}).n || id;
      const ord = id => { const s = (JD.SKILLS || []).find(o => o.id === id) || {}; return (isK(s) ? 100 : (s.act || 1)) * 10 + Object.keys(ELS).indexOf(s.el || ''); };
      body = '<div style="grid-column:1/-1">' + Object.keys(EVO).sort((a, b) => ord(a) - ord(b)).map(id => { const s = (JD.SKILLS || []).find(o => o.id === id) || {}, ok = aOk(s.act || 1);
        return '<div class="box" style="display:flex;gap:10px;align-items:center;padding:8px;margin:6px 0' + (ok ? '' : ';opacity:.45') + '"><img src="' + KZSK(id) /* UI3-mk2 */ + '?v=3" style="width:54px;height:54px;border-radius:10px;background:#2a2f5a" onerror="this.style.visibility=\'hidden\'"><span class="stroke-s" style="font-size:var(--fs-tag)">+</span><img src="' + KZSK(EVO[id].pair) /* UI3-mk3 */ + '" style="width:54px;height:54px;border-radius:10px"><span class="stroke-s" style="font-size:var(--fs-sub)">→</span><img src="img/skills/ev_' + id + '.webp?v=3" style="width:48px;height:70px;border-radius:8px;object-fit:cover;background:#2a2f5a"><div style="font-size:var(--fs-tag);line-height:1.3;min-width:0"><b style="color:#ffe27a">' + EVO[id].n + '</b> ' + chip(s.el) + '<br>' + SN(id) + TT(' 5단계 + ', ' Lv5 + ') + SN(EVO[id].pair) + (ok ? '' : ' <b style="color:#ffb0a0">🔒 ' + actNm(s.act) + '</b>') + '</div></div>'; }).join('') + '</div>';
    } else body = '<div style="grid-column:1/-1">' + kiunRows() + '</div>';
    const tb = (k, t) => '<div class="btn ' + (tab === k ? 'y' : 'b') + ' sm" style="flex:1;font-size:var(--fs-tag);padding:6px 0" data-act="pwTab" data-v="' + k + '">' + t + '</div>';
    return '<div class="hdr stroke">' + TT('신력', 'Spirit') + '<span class="sub">' + TT('신력석 ', 'Spirit stones ') + S.stone + TT('개 · 별을 올리면 전투 속 기술이 세져요', ' · Stars power up your skills in battle') + '</span></div><div class="skills" style="top:96px"><div style="grid-column:1/-1;display:flex;gap:6px;margin:2px 0 4px">' + tb('star', TT('기술 별', 'Skill stars')) + tb('evo', TT('진화', 'Evolutions')) + tb('kiun', TT('처용 기운', 'Elements')) + '</div>' + body + '</div>';
  }
  /* ---------------- 월드 보스 · 문파 보스 (ADSCEND 거대 보스를 조선풍으로) ---------------- */
  const WBS = [{ id: 'wb_stone', n: '돌장승 거신', d: '돌을 쌓아 만든 거대한 장승. 단단해서 방어를 깎는 공격이 좋아요' }, { id: 'wb_fire', n: '화마', d: '불을 두른 거인. 불길을 흩뿌려요' }, { id: 'wb_plague', n: '역병 대장군', d: '돌진하며 내려찍는 좀비 대장군' }];
  const GB_HP2 = 350000 /*MODE-gb3 새 전투 문파 보스 단계 기준(사람 봇 1판 평균 피해 약 4,800 x 약 70, 12-08 잼)*/, GB_HP = 20000000, GB_STAGE = [[0.25, 'jade', 60], [0.5, 'jade', 120], [0.75, 'stone', 40], [1, 'jade', 300]];
  const wkNum = () => { const m = /(\d+)\D+(\d+)/.exec(S.wk && S.wk.key || ''); return m ? (+m[1]) * 60 + (+m[2]) : 0; };
  const wbNow = () => WBS[wkNum() % WBS.length];
  const gbNow = () => WBS[(wkNum() + 1) % WBS.length];
  const sprBg = (k, sz, fr) => '<div class="wbspr" style="width:' + sz + 'px;height:' + sz + 'px;background-image:url(sprites/' + k + '_idle.webp);background-size:' + ((fr || 6) * 100) + '% 800%;background-position:0 0"></div>';
  function wbDay() { xinit(); const d = today(); if (!S.wb || S.wb.day !== d) S.wb = Object.assign({}, S.wb || {}, { day: d, n: 0, gn: 0 }); { const s2 = ms2('wb'); S.wb.s2p = !!S.wb.s2; if (S.wb.wk === S.wk.key && S.wb.s2p !== s2) { S.wb.best = 0; S.wb.gtot = 0; } S.wb.s2 = s2; } /*MODE-wb3 전투 방식 바뀌면 이번 주 기록 다시(단계 보상 받은 것은 그대로)*/ if (!S.wb.wk || S.wb.wk !== S.wk.key) { if (S.wb.wk && S.wb.best > 0) S.wb.prev = { wk: S.wb.wk, best: S.wb.best, got: false, s2: !!S.wb.s2p }; S.wb.wk = S.wk.key; S.wb.best = 0; S.wb.gtot = 0; S.wb.gGot = {}; } return S.wb; }
  function wbRecord(W, dmg) {
    const s = wbDay(); S.wbTries = (S.wbTries || 0) + 1;
    if (W.kind === 'wb') { if (dmg > s.best) s.best = dmg; save(); toast('월드 보스 피해 ' + fmt(dmg) + (dmg >= s.best ? ' · 이번 주 최고!' : '')); try { if (accUser()) putEntry((s.s2 ? 'kzwb-s2-' : 'kzwb-') + S.wk.key, accName(), s.best).catch(() => {}); } catch (e) {} } /*MODE-wb1*/
    else { s.gtot = (s.gtot || 0) + dmg; save(); toast('문파 보스에 ' + fmt(dmg) + ' 피해!'); try { if (accUser() && S.guild) putEntry('kzgb-' + S.guild.id + (s.s2 ? '-s2-' : '-') + S.wk.key, accName(), s.gtot) /*MODE-wb2*/.catch(() => {}); } catch (e) {} }
  }
  function wbGo(kind) { const s = wbDay(); if (kind === 'wb' && s.n >= 3) { toast('오늘 도전을 다 했어요 (하루 3번)'); return; } if (kind === 'gb' && s.gn >= 2) { toast('오늘 도전을 다 했어요 (하루 2번)'); return; }
    if (kind === 'wb') s.n++; else s.gn++; const B = kind === 'wb' ? wbNow() : gbNow(); S.nextMode = 'boss'; S.nextWB = { kind, boss: B.id, name: (kind === 'wb' ? '월드 보스 · ' : '문파 보스 · ') + B.n }; save(); startBattle(Math.max(1, Math.min(S.chap, chapters().length))); }
  async function wbModal() {
    const s = wbDay(), B = wbNow();
    modal('<h3 class="stroke">월드 보스</h3><div class="box wbhd">' + sprBg(B.id, 200) + '<div><b class="stroke" style="font-size:var(--fs-body);color:#ffb07a">' + B.n + '</b><p>' + B.d + '</p><p>' + (s.s2 ? '<b style="color:#7df06a">' + mdT('s2new') + '</b><br>' + mdT('wbDesc2') + ' (' + S.wk.key + ')' : '90초 동안 준 피해로 이번 주(' + S.wk.key + ') 순위를 겨뤄요. 보스는 매주 바뀌어요.') /*MODE-wb7*/ + '</p><p>내 최고 <b style="color:#ffe27a">' + fmt(s.best || 0) + '</b> · 오늘 ' + s.n + '/3</p></div></div>' +
      '<div class="row"><div class="btn r" data-act="wbGo" data-v="wb">' + (s.n >= 3 ? '내일 다시' : '도전 (횃불 없음)') + '</div></div>' +
      '<p style="text-align:center;font-size:var(--fs-tag)">주간 보상: 1위 옥 1000 · 2~3위 600 · 4~10위 300 · 11~50위 150 · 참여 50 (다음 주 첫 접속 때)</p><div class="xscroll" id="wbbox"><p style="text-align:center">순위 불러오는 중...</p></div>', 'xwide');
    const box = () => $('#wbbox', root); const st = await socialReady(); if (!box()) return;
    if (st !== 'ok') { box().innerHTML = st === 'login' ? loginBox('구글 로그인하면 내 피해가 순위표에 올라가요.') : st === 'offline' ? offBox : errBox(); return; }
    try { const me = accUser().uid;
      if (s.prev && !s.prev.got) { const pl = (await listBoard((s.prev.s2 ? 'kzwb-s2-' : 'kzwb-') + s.prev.wk, 300) /*MODE-wb4*/).sort((a, b) => b.score - a.score); const rk = pl.findIndex(e => e.id === me) + 1; const j = rk === 1 ? 1000 : rk && rk <= 3 ? 600 : rk && rk <= 10 ? 300 : rk && rk <= 50 ? 150 : 50; S.jade += j; S.stone += rk === 1 ? 60 : rk && rk <= 3 ? 45 : rk && rk <= 10 ? 35 : rk && rk <= 50 ? 25 : 15; s.prev.got = true; save(); toast('지난주 월드 보스 ' + (rk ? rk + '위' : '참여') + ' 보상: 옥 ' + j); refresh(); }
      if (s.best > 0) await putEntry((s.s2 ? 'kzwb-s2-' : 'kzwb-') + S.wk.key, accName(), s.best); /*MODE-wb5*/
      const L = (await listBoard((s.s2 ? 'kzwb-s2-' : 'kzwb-') + S.wk.key, 300)) /*MODE-wb6*/.sort((a, b) => b.score - a.score).slice(0, 50); if (!box()) return;
      box().innerHTML = L.length ? L.map((e, i) => '<div class="xrk' + (e.id === me ? ' me' : '') + '"><b class="stroke-s">' + (i + 1) + '</b><span class="stroke-s">' + esc(e.name) + '</span><em class="stroke-s">' + fmt(e.score || 0) + '</em></div>').join('') : '<p style="text-align:center">아직 이번 주 기록이 없어요. 첫 번째가 되어 보세요!</p>';
    } catch (e) { if (box()) box().innerHTML = errBox(); }
  }
  async function gbBox(g, me) {
    const s = wbDay(), B = gbNow(), L = await listBoard('kzgb-' + g.id + (s.s2 ? '-s2-' : '-') + S.wk.key, 60), tot = L.reduce((a, r) => a + (r.score || 0), 0), GBH = s.s2 ? GB_HP2 : GB_HP, k = Math.min(1, tot / GBH); /*MODE-gb1*/
    return '<div class="box gbbox">' + sprBg(B.id, 120) + '<div style="flex:1"><b class="stroke-s" style="font-size:var(--fs-sub);color:#ffb07a">문파 보스 · ' + B.n + '</b><div class="xbar"><i style="width:' + (k * 100) + '%"></i><span class="stroke-s">' + fmt(tot) + ' / ' + fmt(GBH) /*MODE-gb2*/ + '</span></div>' +
      '<div class="gbst">' + GB_STAGE.map(([p, kk, v], i) => { const ok = k >= p, got = (s.gGot || {})[i]; return '<div class="gbs' + (ok ? ' ok' : '') + '"' + (ok && !got ? ' data-act="gbGet" data-v="' + i + '"' : '') + '>' + Math.round(p * 100) + '%<br>' + (got ? '✔' : rwBox(kk, v, 3, 1)) + '</div>'; }).join('') + '</div>' +
      '<small>문파원 모두의 피해를 더해요 · 내 피해 ' + fmt(s.gtot || 0) + ' · 오늘 ' + s.gn + '/2</small></div><div class="btn r" data-act="wbGo" data-v="gb">도전</div></div>';
  }
  /* ---------------- 탈것: 이동이 빨라지는 꾸미기 (힘은 그대로) ---------------- */
  const MOUNTS = [
    { id: 'pony', n: '제주 조랑말', d: '이동 속도 +10%', sp: 0.10, price: 800, g: 2 },
    { id: 'tiger', n: '아기 백호', d: '이동 속도 +15% · 챕터 10을 열면 무료', sp: 0.15, free: () => S.chap >= 10, g: 4 },
    { id: 'haetae', n: '아기 해태', d: '이동 속도 +15%', sp: 0.15, price: 1500, g: 4 },
    { id: 'crane', n: '선학', d: '이동 속도 +20% · 월드 보스에 5번 도전하면 무료', sp: 0.20, free: () => (S.wbTries || 0) >= 5, g: 5 }];
  const mOwn = id => !!(S.mounts && S.mounts[id]) || !!(MOUNTS.find(m => m.id === id) || {}).free && MOUNTS.find(m => m.id === id).free();
  function mountModal() {
    modal('<h3 class="stroke">탈것</h3><p style="text-align:center">타면 전투에서 처용이 더 빨리 움직여요 (공격·체력은 그대로)</p><div class="skins">' + MOUNTS.map(m => { const own = mOwn(m.id), on = S.mount === m.id;
      return '<div class="skin box' + (on ? ' wear' : '') + '" style="border-color:' + GR[m.g].c + '"><div class="si" style="background:#3a2a1a">' + sprBg('mount_' + m.id, 170, 1) + '</div><div class="gn stroke-s">' + m.n + '</div><div class="sd">' + m.d + '</div>' +
        (on ? '<div class="btn b" data-act="mountOff">내리기</div>' : own ? '<div class="btn g" data-act="mountOn" data-v="' + m.id + '">타기</div>' : m.price ? '<div class="btn y" data-act="mountBuy" data-v="' + m.id + '">' + ic('jade') + fmt(m.price) + '</div>' : '<div class="btn b dis">조건 미달성</div>') + '</div>'; }).join('') + '</div>', 'wide');
  }
  /* ---------------- 의상(스킨): 모습만 바뀌고 능력치는 같다 ---------------- */
  const SKINS = [
    { id: 'base', n: '기본 처용', d: '흰 도포에 갓을 쓴 처용', price: 0, g: 1 },
    { id: 'amhaeng', n: '암행어사', d: '낡은 도포에 마패를 찬 비밀 어사', price: 1200, g: 3 },
    { id: 'jeoseung', n: '저승사자', d: '검은 도포와 흑립, 이름 적힌 두루마리', price: 1800, g: 4 },
    { id: 'janggun', n: '장수복', d: '붉은 두정갑과 투구를 갖춘 조선 장수', price: 2400, g: 4 },
    { id: 'gonryong', n: '곤룡포', d: '금빛 용무늬 붉은 곤룡포와 익선관', price: 3000, g: 5 },
    { id: 'seonbi', n: '선비', d: '유생 도포와 유건, 책을 든 선비', price: 1500, g: 3 },
    { id: 'podo', n: '포도청 포졸', d: '검은 전립과 붉은 철릭, 육모방망이', price: 2000, g: 3 }];
  const skinOwn = id => id === 'base' || !!(S.skins && S.skins[id]);
  const skinCard = id => id === 'base' ? 'img/ui2/cy_face.webp' /* UI3-cy1 */ : 'img/skins/' + id + '.png';
  const skinFull = () => (!S.skin || S.skin === 'base') ? '' : ' style="background-image:url(img/skins/' + S.skin + '_full.png)"';
  function skinRow() {
    return '<div class="skins">' + SKINS.map(s => { const own = skinOwn(s.id), wear = (S.skin || 'base') === s.id;
      return '<div class="skin box' + (wear ? ' wear' : '') + '" style="border-color:' + GR[s.g].c + '"><div class="si" style="background-image:url(' + skinCard(s.id) + ')"></div>' +
        '<div class="gn stroke-s">' + s.n + '</div><div class="sd">' + s.d + '</div>' +
        (wear ? '<div class="btn b dis">착용 중</div>' : own ? '<div class="btn g" data-act="skinWear" data-v="' + s.id + '">착용</div>' : '<div class="btn y" data-act="skinBuy" data-v="' + s.id + '">' + ic('jade') + fmt(s.price) + '</div>') + '</div>'; }).join('') + '</div>';
  }
  function skinModal() { modal('<h3 class="stroke">의상</h3><p style="text-align:center">모습만 바뀌고 능력치는 같아요</p>' + skinRow(), 'wide'); }
  /* 주간 전설 무기(사용자 11-27: 유료로 전설 무기 일부 구매). 옥 확정 구매, 주 1개, 장 문 예외 */
  const LWK = () => Math.floor((Date.now() / 864e5 + 3) / 7), LEG_PRICE = 6000; /*ECO1-leg*/
  const legWeek = () => { const w = LWK(), ks = WKIND; return [ks[w % 4], ks[(w + 1) % 4]]; };
  function legShopHtml() { const done = S.legWk === LWK(); return '<div class="sect stroke">이번 주 전설 무기 <small>확정 구매 · 주 1개</small></div><div class="goods">' + legWeek().map(w => { const it = { slot: 'weapon', w, g: 4, lv: 1, t: curTier(), q: 98 }; return '<div class="good box"><div class="tag stroke-s">전설</div><div class="gi slot g4" style="width:64px;height:64px;margin:auto">' + itemImg(it) + '</div><div class="gn stroke-s">' + itemName(it) + '</div><div style="font-size:var(--fs-tag);color:#ffe9a8">고유 효과 1개 확정 · 품질 90~105%</div><div class="btn ' + (done ? 'b dis' : 'y') + '" data-act="buyLeg" data-v="' + w + '">' + (done ? '이번 주 구매함' : ic('jade') + '<span>' + fmt(LEG_PRICE) + '</span>') + '</div></div>'; }).join('') + '</div>'; }
  function pgShop() { return ui4Shop(pgShop0()); } /* UI4-shop 무료 → 오늘의 상품 → 뽑기 → 유료(가격·상품은 그대로, 배치만) */
  function pgShop0() {
    const free = S.freeGold !== today();
    const goods = [
      ['freeGold', '무료 엽전', 'coin', '엽전 500', free ? '무료' : '내일 다시', free ? 'g' : 'b dis', free ? '매일' : ''],
      ['starterPk', '초심자 세트', 'gift', '전설 무기 + ' + hgLbl(1), S.starter || S.st2 ? '받음' : stShow() ? payPriceTxt('starter2') : '기간 끝남', S.starter || S.st2 || !stShow() ? 'b dis' : 'p', S.starter || S.st2 || !stShow() ? '' : '1회'],   /*ECO1-shop*/ /* PROB1-hg2 */
      ['gold3k', '엽전 꾸러미', 'coin', '엽전 5,000', '옥 50', 'b', ''],
      ['stone20', '신력석 상자', 'stone', '신력석 20', '옥 80', 'p', '인기'],
      ['torch30', '횃불 묶음', 'torch', '횃불 30', '옥 40', 'r', ''],
      ['lsh10', '전설 조각 10', 'star', '2주에 1번', S.lshShop === LSH_WK() ? '이번에 교환함' : '옥 2,000', S.lshShop === LSH_WK() ? 'b dis' : 'p', ''],   /*ECO1-shopj 옥 묶음(옛 옥 주머니·옥 상자 판매 끝)*/
      ...JADE_PK.map(([id, n]) => [id, '옥 묶음', 'jade', '옥 ' + n.toLocaleString('ko-KR'), payPriceTxt(id), 'y', (S.jadeFirst || {})[id] ? '' : '첫 구매 2배'])];
    return '<div class="hdr stroke">상점<span class="sub">옥으로 장비와 동료를 뽑아요</span></div><div class="shop" style="top:96px">' +
      (S.mbow ? '' : '<div class="banner gold-frame mbowbn" data-act="mbow"><div class="art" style="background-image:url(img/items/weapon_g5.webp);background-size:contain;background-repeat:no-repeat;background-position:right 10px center"></div><h3 class="stroke" style="color:#ff7a5a">신화 활 · 천궁</h3><div class="d stroke-s">계정당 한 번 · 진행할수록 함께 강해지는 성장형 신화 활이에요.</div><div class="bb">' + (mbowItem() === 'mbowL' ? '<div class="mbowtag">출시 기념 · ' + mbowDays() + '일 남음 <s>1,900원</s></div>' : '') + '<div class="btn y" data-act="mbow"><span>' + payPriceTxt(mbowItem()) + '</span></div></div></div>') +
      ecoShopHtml() + /*ECO1-shopx*/ '<div class="banner gold-frame"><div class="art" style="background-image:url(img/ui2/cy_gear.webp?v=1)/*UI3-cy3*/;background-position:right center"></div><h3 class="stroke">장비 뽑기</h3><div class="d stroke-s">10번 뽑으면 희귀 이상 1개 보장. 전설, 신화 장비가 나올 수 있어요.</div>' +
      '<div class="prob" data-act="prob" data-v="eq">확률 안내</div><div class="bb"><div class="btn b" data-act="gacha" data-v="eq1"><span>1번</span><small>' + ic('jade') + '60</small></div><div class="btn y" data-act="gacha" data-v="eq10"><span>10번</span><small>' + ic('jade') + '540</small></div></div></div>' +
      '<div class="banner gold-frame"><div class="art" style="background-image:url(img/ui/hero_yisunsin.webp?v=4);background-position:center 30%"></div><h3 class="stroke">영웅 뽑기</h3><div class="d stroke-s">' + cpBanner() + '</div>' + /* PROB1-bn */
      '<div class="prob" data-act="prob" data-v="cp">확률 안내</div>' + hgPityHtml() /*ECO1-hgui*/ + '<div class="bb"><div class="btn p" data-act="gacha" data-v="cp1"><span>1번</span><small>' + ic('jade') + '100</small></div><div class="btn y" data-act="gacha" data-v="cp10"><span>10번</span><small>' + ic('jade') + '900</small></div></div></div>' +
      lshHtml() + legShopHtml() + '<div class="sect stroke">의상 <small>모습만 바뀌어요</small></div>' + skinRow() + '<div class="sect stroke">물건</div><div class="goods">' + goods.map(([id, n, i, what, price, c, tag]) =>
        '<div class="good box">' + (tag ? '<div class="tag stroke-s">' + tag + '</div>' : '') + '<div class="gi">' + ic(i) + '</div><div class="gn stroke-s">' + n + '</div><div style="font-size:var(--fs-tag);color:#ffe9a8">' + what + '</div><div class="btn ' + c + '" data-act="buy" data-v="' + id + '">' + price + '</div></div>').join('') + '</div></div>';
  }

  /* ---------------- 뽑기 ---------------- */
  const EQP = [45, 30, 17, 6.5, 1.3, 0.15, 0.05];
  const CPP = [['g4', 2], ['g3', 12], ['g2', 20], ['g0', 15], ['stone', 25], ['gold', 26]], HG_PITY = 120, HG_MYTH = [0.2, 300]; window.KZ_HG = { CPP, pity: HG_PITY, pityQty: 10, myth: HG_MYTH };   /*ECO1-hg 전설 영웅 조각 3→2%, 120회마다 전설 영웅 선택 조각 10(천장), 신화 영웅(g6)이 생기면 0.2%·300회 천장. 확률표는 이 값에서 */
  /* PROB1-tab 확률 공개(게임산업법 2024-03): 확률표는 손으로 쓰지 않고 위·아래 값(CPP·COMPS·EQP·RARE·EQPITY·SLOTS·SG)에서 만든다. 뽑기도 같은 값·함수를 쓴다(자동 시험 run_all 'p') */
  const CP_ETC = { stone: 5, gold: 800 }, EQPITY = { n: 50, legCh: 30, legFrom: 10, legP: 0.1, sgP: 0.12, ten: 2 };
  const cpQty = gg => gg >= 4 ? 2 : gg === 3 ? 3 : 5, cpPool = gg => COMPS.filter(c => c.g === gg), cpIsG = k => /^g\d$/.test(k);
  function cpRoll() { let r = Math.random() * 100, pick = 'gold'; for (const [k, p] of CPP) { if (r < p) { pick = k; break; } r -= p; } return pick; }
  const eqTop = c => c >= EQPITY.legCh ? 4 : Math.min(4, maxG(c));
  function gDist(min, cap) { cap = Math.min(6, cap); min = Math.min(min || 0, cap); let t = 0; for (let g = 0; g <= cap; g++) t += EQP[g]; const d = [0, 0, 0, 0, 0, 0, 0]; for (let g = 0; g <= cap; g++) d[Math.max(min, g)] += EQP[g] / t; return d; }
  function rareDist(d, c, kind) { d = d.slice(); for (const [rg, a, b, p] of RARE) { const q = p[kind] || 0; if (!(c >= a && c < b) || !q) continue; for (let g = 0; g < rg; g++) { const m = d[g] * q; d[g] -= m; d[rg] += m; } } return d; }
  const eqDist = c => rareDist(gDist(0, maxG(c)), c, 'gacha');
  const pct = x => (Math.round(x * 10000) / 100).toFixed(2) + '%', psp = s => '<span>' + s + '</span>';
  const hgLbl = sh => { const h = COMP.honggildong, c = GR[h.g].c; return '<span style="color:' + c + '">' + GR[h.g].n + '</span> ' + (sh ? '' : TT('등급 영웅', 'grade hero') + ' ') + '<b style="color:' + c + '">' + h.n + '</b>'; };   /* PROB1-hg 홍길동 등급 = 실제 등급 */
  function cpBanner() { const tg = Math.max(...CPP.filter(([k]) => cpIsG(k)).map(([k]) => +k.slice(1))), L = cpPool(tg); return psp(GR[tg].n) + ' ' + TT('등급 영웅', 'grade heroes') + ' <b>' + L.length + '</b>' + TT('명', '') + ' (' + L.slice(-2).map(c => psp(c.n)).join(', ') + ' …) ' + TT('조각이 나와요. 조각으로 영웅을 맞이하고 별을 올려요.', ': shards can drop. Recruit heroes with shards and raise their stars.'); }
  const PTB = '<table style="width:100%">', PBD = '<div style="max-height:58vh;overflow:auto;margin:6px 0;padding-right:4px">', PTH = (a, b, c) => '<tr style="color:#ffe9a8"><th>' + a + '</th><th>' + b + '</th><th>' + c + '</th></tr>';
  function cpProbHtml() {
    let tot = 0, rows = ''; const inG = new Set(), KH = window.KZ_HG || {}, HP = +KH.pity || 0, HQ = +KH.pityQty || 10, tg = Math.max(...CPP.filter(([k]) => cpIsG(k)).map(([k]) => +k.slice(1)));   /* PROB1-pity 영웅 천장은 ECO1 의 window.KZ_HG.pity 를 읽음(없으면 '천장 없음') */
    for (const [k, p] of CPP) { tot += p;
      if (cpIsG(k)) { const gg = +k.slice(1), L = cpPool(gg), q = cpQty(gg), c = GR[gg].c; inG.add(gg);
        rows += '<tr><td style="color:' + c + '">' + psp(GR[gg].n) + '</td><td>' + TT('영웅 조각', 'Hero shards') + ' ×' + q + '</td><td><b>' + pct(p / 100) + '</b></td></tr>' +
          L.map(h => '<tr style="font-size:var(--fs-tag)" data-ph="' + h.id + '"><td></td><td style="color:' + c + '">· ' + psp(h.n) + ' ×' + q + '</td><td>' + pct(p / 100 / L.length) + '</td></tr>').join(''); }
      else rows += '<tr><td></td><td>' + psp(k === 'stone' ? '신력석' : '엽전') + ' ' + CP_ETC[k] + '</td><td><b>' + pct(p / 100) + '</b></td></tr>'; }
    const out = COMPS.filter(c => !inG.has(c.g));
    return '<h3 class="stroke">' + TT('영웅 뽑기 확률', 'Hero Summon Odds') + '</h3>' + PBD + PTB + PTH(TT('등급', 'Grade'), TT('항목', 'Item'), TT('확률', 'Chance')) + rows + '<tr><td></td><td>' + TT('합계', 'Total') + '</td><td><b>' + pct(tot / 100) + '</b></td></tr></table>' +
      '<p style="font-size:var(--fs-tag)">' + (HP > 0 ? '<b style="color:#ffd36b">' + TT('천장', 'Pity') + '</b>: <b>' + HP + '</b>' + TT('번 뽑을 때마다', 'summons each give') + ' ' + psp(GR[tg].n) + ' ' + TT('등급 영웅 선택 조각', 'grade hero selector shards') + ' ×' + HQ + ' (' + TT('지금 쌓인 횟수', 'Current count') + ' ' + ((S.hgp | 0) % HP) + ' / ' + HP + ')' : '<b style="color:#ffd36b">' + TT('천장 없음', 'No pity') + '</b>') + ' · ' + TT('10번 뽑기는 1번 뽑기를 10번 한 것과 같아요(보장 없음).', 'A 10x summon equals 10 single summons (no guarantee).') + ' ' + TT('같은 등급 안의 영웅은 똑같은 확률이에요.', 'Heroes in the same grade share the same chance.') + '</p>' +
      (out.length ? '<p style="font-size:var(--fs-tag)">' + TT('이 뽑기에 나오지 않는 영웅', 'Heroes not in this summon') + ': ' + out.map(c => psp(c.n)).join(', ') + '</p>' : '') +
      '<p style="font-size:var(--fs-tag);opacity:.8">' + TT('확률은 소수점 셋째 자리에서 반올림했어요(합이 100.00%와 조금 다를 수 있어요).', 'Chances are rounded to 2 decimals (the sum may differ slightly from 100.00%).') + '</p></div>'; }
  function eqProbHtml() {
    const c = progCh(), cap = maxG(c), d = eqDist(c), ns = SLOTS.length, sgK = Object.keys(SG), P = EQPITY;
    const rows = GR.map((g, i) => '<tr data-pg="' + i + '"><td style="color:' + g.c + '">' + psp(g.n) + '</td><td><b>' + pct(d[i]) + '</b>' + (i > cap && !(d[i] > 0) ? ' <small>(' + TT('열리는 장', 'Unlocks at Ch.') + ' ' + GATE[i] + ')</small>' : '') + '</td><td>' + pct(i >= 4 ? d[i] * (1 - P.sgP) / ns : d[i] / ns) + '</td></tr>' +
      (i >= 4 && d[i] > 0 ? '<tr style="font-size:var(--fs-tag)"><td></td><td colspan="2">' + TT('특수 장비', 'Special gear') + ' (' + sgK.map(k => psp(SG[k].n)).join(', ') + ') ' + TT('하나당', 'each one') + ' ' + pct(d[i] * P.sgP / sgK.length) + '</td></tr>' : '')).join('');
    const rr = kind => RARE.filter(r => r[3][kind]).map(([rg, a, b, p]) => '<tr><td>' + (kind === 'gacha' ? TT('장비 뽑기', 'Gear summon') : kind === 'box' ? TT('우두머리 상자', 'Boss chest') : TT('숙적 상자', 'Nemesis chest')) + '</td><td style="color:' + GR[rg].c + '">' + psp(GR[rg].n) + ' · ' + a + '~' + (b - 1) + '</td><td>' + pct(p[kind]) + '</td></tr>').join('');
    return '<h3 class="stroke">' + TT('장비 뽑기 확률', 'Gear Summon Odds') + '</h3><p style="text-align:center">' + TT('지금 진행 장', 'Current chapter') + ': ' + c + ' · ' + TT('장비 단계', 'Gear tier') + ' T' + curTier() + '</p>' + PBD +
      PTB + PTH(TT('등급', 'Grade'), TT('확률', 'Chance'), TT('부위 하나당', 'Per slot')) + rows + '<tr><td>' + TT('합계', 'Total') + '</td><td><b>' + pct(d.reduce((a, b) => a + b, 0)) + '</b></td><td></td></tr></table>' +
      '<p style="font-size:var(--fs-tag)"><b style="color:#ffd36b">' + TT('천장', 'Pity') + '</b>: ' + TT('장비 뽑기', 'Gear summon') + ' <b>' + P.n + '</b>' + TT('번 동안 지금 열린 가장 높은 등급(최대 전설)이 안 나오면 마지막 번에 그 등급을 줘요.', 'times without the highest open grade (max Legendary): the last one becomes that grade.') + ' <b>' + P.legCh + '</b>' + TT('장부터는 천장 등급이 전설이에요.', 'chapters on: the pity grade is Legendary.') + ' <b>' + P.legFrom + '~' + (P.legCh - 1) + '</b>' + TT('장에는 천장 때', 'chapters: at pity,') + ' <b>' + pct(P.legP) + '</b> ' + TT('확률로 전설이 나와요.', 'chance of Legendary.') + ' (' + TT('지금 쌓인 횟수', 'Current count') + ' ' + (S.pity | 0) + ' / ' + P.n + ')</p>' +
      '<p style="font-size:var(--fs-tag)">' + TT('10번 뽑기', '10x summon') + ': ' + psp(GR[P.ten].n) + ' ' + TT('이상이 하나도 없으면 마지막 1개를 그 등급으로 바꿔 줘요(그 등급이 열린 뒤).', 'or higher missing: the last one becomes that grade (once unlocked).') + ' ' +
      TT('부위', 'Slots') + ' (' + SLOTS.map(s => psp(s.n)).join('·') + ') ' + TT('는 똑같은 확률이에요. 무기 종류', 'are equally likely. Weapon types') + ' (' + WKIND.map(w => psp(WN[w])).join('·') + ') ' + TT('도 똑같아요.', 'are equal too.') + ' ' + TT('등급마다 열리는 장이 있어요(악몽 2막은 31장부터 이어서 셉니다).', 'Each grade unlocks at a set chapter (Nightmare Act 2 continues from Ch. 31).') + '</p>' +
      '<p style="font-size:var(--fs-tag);margin-bottom:2px">' + TT('가끔 나오는 높은 등급(진행 장에 따라 다름 · 위 표에는 지금 진행 장 값이 이미 들어 있어요)', 'Occasional higher grades by chapter (the table above already includes your current chapter)') + '</p>' +
      '<table style="width:100%;font-size:var(--fs-tag)">' + PTH(TT('어디서', 'Where'), TT('등급 · 진행 장', 'Grade · Chapter'), TT('확률', 'Chance')) + rr('gacha') + '</table>' +
      '<p style="font-size:var(--fs-tag);margin-bottom:2px">' + TT('보상 상자(판매하지 않음)의 가끔 나오는 등급', 'Occasional grades in reward chests (not sold)') + '</p><table style="width:100%;font-size:var(--fs-tag)">' + rr('box') + rr('nem') + '</table>' + lshNote() + '</div>'; }
  /* PROB1-api 자동 시험용(읽기만): 표를 만든 값과 실제 뽑기 함수 */
  window.JZPROB = { cpp: () => CPP.map(x => x.slice()), pool: gg => cpPool(gg).map(c => c.id), qty: cpQty, cpRoll, eqDist, ch: () => progCh(), pity: () => Object.assign({}, EQPITY), hg: () => ({ g: COMP.honggildong.g, n: GR[COMP.honggildong.g].n }), eqRoll: c => { const k = RARE_HIT, g = rareUp(rollGrade(0, maxG(c)), c, 'gacha'); RARE_HIT = k; return g; }, html: k => k === 'eq' ? eqProbHtml() : cpProbHtml() };
  function rollGrade(min, cap) { cap = Math.min(6, cap == null ? maxG(progCh()) : cap); min = Math.min(min || 0, cap); let tot = 0; for (let g = 0; g <= cap; g++) tot += EQP[g]; let r = Math.random() * tot, g = 0; for (; g < cap; g++) { if (r < EQP[g]) break; r -= EQP[g]; } return Math.max(min, Math.min(cap, g)); }
  let ITEM_CH = 0;
  function doGacha(kind) {
    const cost = { eq1: 60, eq10: 540, cp1: 100, cp10: 900 }[kind], n = kind.endsWith('10') ? 10 : 1;
    if (S.jade < cost) { toast('옥이 부족해요'); return; }
    S.jade -= cost; S.quests.gacha = (S.quests.gacha || 0) + 1; xinit(); S.st.gacha += 1;
    const res = [];
    if (kind.startsWith('eq')) {
      ITEM_SRC = '장비 뽑기'; for (let i = 0; i < n; i++) { const topG = eqTop(progCh()); /* PROB1-eq */ let g0 = rareUp(rollGrade(0), progCh(), 'gacha'); S.pity = (S.pity || 0) + 1; if (S.pity >= EQPITY.n && g0 < topG) { g0 = topG; if (progCh() >= EQPITY.legFrom && Math.random() < EQPITY.legP) { g0 = Math.max(g0, 4); RARE_HIT = 4; } } if (g0 >= topG) S.pity = 0; const sg = g0 >= 4 && Math.random() < EQPITY.sgP ? rnd(Object.keys(SG)) : null; const it = mkItem(rnd(SLOTS).id, g0, null, sg); rareShow(it); res.push({ g: it.g, img2: itemSrc(it), t: itemName(it) }); S.inv.push(it); }
      if (n === 10 && maxG(progCh()) >= EQPITY.ten && !res.some(r => r.g >= EQPITY.ten)) { const it = S.inv[S.inv.length - 1]; it.g = EQPITY.ten; res[9].g = EQPITY.ten; res[9].t = itemName(it); }
    } else {
      for (let i = 0; i < n; i++) {
        S.hgp = (S.hgp || 0) + 1; if (S.hgp >= HG_PITY) { S.hgp = 0; S.hsel = (S.hsel || 0) + 10; res.push({ g: 4, icon: 'star', t: '전설 영웅 선택 조각 10' }); continue; }   /*ECO1-hgp 천장(뽑기 확률 함수는 그대로)*/
        const MY = COMPS.filter(c => c.g >= 6); if (MY.length) { S.hgm = (S.hgm || 0) + 1; if (S.hgm >= HG_MYTH[1]) { S.hgm = 0; S.hselM = (S.hselM || 0) + 10; res.push({ g: 6, icon: 'star', t: '신화 영웅 선택 조각 10' }); continue; } if (Math.random() * 100 < HG_MYTH[0]) { const h = rnd(MY); if (S.comps[h.id]) S.comps[h.id].sh += 1; res.push({ g: 6, img: h.img, t: h.n + ' 조각 1' }); continue; } }
        const pick = cpRoll(); /* PROB1-cp 표와 같은 함수 */
        if (cpIsG(pick)) { const gg = +pick.slice(1), h = rnd(cpPool(gg)), q = cpQty(gg); S.comps[h.id].sh += q; res.push({ g: h.g, img: h.img, t: h.n + ' 조각 ' + q }); }
        else if (pick === 'stone') { S.stone += CP_ETC.stone; res.push({ g: 2, icon: 'stone', t: '신력석 ' + CP_ETC.stone }); }
        else { S.gold += CP_ETC.gold; res.push({ g: 0, icon: 'coin', t: '엽전 ' + CP_ETC.gold }); }
      }
    }
    save();
    const g = document.createElement('div'); g.className = 'gacha'; g.id = 'gacha';
    g.innerHTML = '<div class="rays"></div><div class="stroke" style="font-size:var(--fs-h2);margin-bottom:30px;position:relative">' + (kind.startsWith('eq') ? '장비 뽑기' : '영웅 뽑기') + '</div><div class="gcards ' + (n === 1 ? 'one' : '') + '">' +
      res.map(r => '<div class="gc ' + (r.g >= 4 ? 'hi' : '') + '"><div class="in"><div class="f g' + r.g + '" style="border-color:' + GR[r.g].c + '">' + (r.img ? '<div style="width:80%;aspect-ratio:1;border-radius:12px;background:url(' + r.img + ') center/cover"></div>' : r.img2 ? '<img src="' + r.img2 + '" style="width:80%;aspect-ratio:1;object-fit:contain">' : ic(r.icon)) + '<b class="stroke-s">' + r.t + '</b></div><div class="bk">' + ic('jade') + '</div></div></div>').join('') +
      '</div><div class="gres"><div class="btn b" data-act="gclose">확인</div><div class="btn y" data-act="gacha" data-v="' + kind + '">한 번 더</div></div>';
    const old = $('#gacha', root); if (old) old.remove();
    root.appendChild(g);
    g.querySelectorAll('.gc').forEach((c, i) => setTimeout(() => c.classList.add('open'), 250 + i * 160));
  }
  function probModal(k) { modal(k === 'eq' ? eqProbHtml() : cpProbHtml()); }   /* PROB1-modal 손으로 쓴 표 없앰 */


  /* ---------------- 지도 ---------------- */
  const NX = [360, 210, 490, 250, 480, 220, 470, 260, 470, 360];
  /* ---------------- 2막: 악몽의 조선 (노멀 30장을 깨면 열림) ---------------- */
  const sumSt2 = o => Object.values(o || {}).reduce((a, b) => a + ((+b || 0) >= 1 ? Math.max(2, +b || 0) : 0), 0);   /* AD4 막 문 별: 4막부터 별 3은 어려운 도전이라, 다음 막 문(별 60)은 깬 장을 별 2개 이상으로 셈 */
  const STAR_GATE = 60, sumSt = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0), gOld = k => !!(S.gOld && S.gOld[k]);   /* PACE12: 다음 막 = 이전 막 30장 + 별 60/90 */
  const nmOpen = () => (S.stars[30] || 0) >= 2 && (gOld('nm') || sumSt(S.stars) >= STAR_GATE);
  const a3Open = () => nmOpen() && !!(S.nm && S.nm.stars && (S.nm.stars[30] || 0) >= 1) && (gOld(3) || sumSt(S.nm && S.nm.stars) >= STAR_GATE);   /* 3막 '바다 너머로': 악몽 30장을 깨면 열림 */
  const isA3 = () => curAct() >= 3;   /* 3~10막 중 아무 막(막확장 11-27) */
  const isNM = () => nmOpen() && S.mapNM === true && !isA3();
  const actSt = N => N === 3 ? (S.a3 = S.a3 || { chap: 1, stars: {}, best: {}, first: {} }) : ((S.ax = S.ax || {})[N] = S.ax[N] || { chap: 1, stars: {}, best: {}, first: {} });
  const actOpen = N => N === 3 ? a3Open() : N >= 4 && N <= 10 && !!(window.JZD && window.JZD.actC) && actOpen(N - 1) && (actSt(N - 1).stars[30] || 0) >= 1 && (gOld(N) || (N - 1 >= 4 ? sumSt2(actSt(N - 1).stars) : sumSt(actSt(N - 1).stars)) >= STAR_GATE);   /* 이전 막 30장 클리어 */
  const curAct = () => { const a = (S.mapAct | 0) || (S.mapA3 === true ? 3 : 0); return a >= 3 && actOpen(a) ? a : 0; };
  const actChapters = N => { const D = window.JZD, L = D && D.actC ? D.actC(N) : N === 3 && D ? D.ACT3C : null; return (L || []).map(c => ({ n: c.n, gn: c.gn, name: c.name, theme: c.theme, waves: c.nights || 6, story: c.story })); };
  const actTT = N => { const D = window.JZD, t = D && D.actTitle ? D.actTitle(N) : ['3막 · 바다 너머로', 'Act 3 · Beyond the Sea']; return TT(t[0], t[1]); };
  const actCol = N => window.JZD && window.JZD.actCol ? window.JZD.actCol(N) : '#6ad0ff';
  const actDesc = (N, n) => { const D = window.JZD, NA = D.NEM_ACT && D.NEM_ACT[N] || {}, RU = D.actRule ? D.actRule(N, n) : null, RT = { solo: TT('재판정 규칙: 처용 홀로 싸워요(동료 없음).', 'Court rule: Cheoyong fights alone.'), longnight: TT('재판정 규칙: 밤이 1.5배 길어요.', 'Court rule: nights last 1.5x longer.'), nogold: TT('재판정 규칙: 엽전 없이 시작해요.', 'Court rule: start with no coins.'), towers: TT('재판정 규칙: 탑만 싸워요(동료·병영 없음, 처용 공격 약함).', 'Court rule: towers only (no companions or barracks, weak Cheoyong).'), heroes: TT('재판정 규칙: 영웅만 싸워요(건설 불가).', 'Court rule: heroes only (no building).'), equal: TT('재판정 규칙: 모두 같은 힘으로 싸워요.', 'Court rule: everyone fights at equal strength.'), sandstorm: TT('모래폭풍: 앞이 잘 안 보이고 처용이 느려져요.', 'Sandstorm: poor sight and Cheoyong moves slower.'), mirror: TT('거울 판: 모든 것이 뒤집혀 있어요.', 'Mirror stage: everything is reversed.') }; return TT('숙적 ' + NA.name + '이(가) 이 막 곳곳에 나타나고, 30장에서 결전해요.', NA.nameEn + ' haunts this act; the final duel is at stage 30.') + (RT[RU] ? ' <b style="color:#ffd36b">' + RT[RU] + '</b>' : ''); };
    const lobMode = () => { const A = curAct(); return A >= 3 ? A : isNM() ? 2 : 1; };   /* UG1-lobh 로비 카드: 지금 고른 막(1 · 2=악몽 · 3~10) */
  const lobPCH = M => Math.max(1, M >= 3 ? actSt(M).chap | 0 : M === 2 ? (S.nm && S.nm.chap) | 0 : S.chap | 0);
  const lobC = M => M >= 3 ? actChapters(M) : chapters();
  const lobST = M => M >= 3 ? actSt(M).stars : M === 2 ? ((S.nm && S.nm.stars) || {}) : S.stars;
  const lobSel = () => { const M = lobMode(), P = lobPCH(M); if (S.selM !== M || !(S.sel >= 1 && S.sel <= P)) { S.sel = P; S.selM = M; } return { M, P }; };   /* 막이 바뀌었거나 옛 저장이면 그 막의 다음 장 */
  window.KZ_lob = () => { const o = lobSel(), C = lobC(o.M), c = C[S.sel - 1] || {}; return { mode: o.M, pch: o.P, sel: S.sel, gn: c.gn || (o.M >= 3 ? 30 * (o.M - 1) + S.sel : S.sel), name: c.name, n: C.length }; };
  const a3chapters = () => { const D = window.JZD; return (D && D.ACT3C || []).map(c => ({ n: c.n, gn: c.gn, name: c.name, theme: c.theme, waves: c.nights || 6, story: c.story })); };
  function renderMap() {
    if (!S.nm) S.nm = { chap: 1, stars: {}, best: {}, first: {} };
    if (!S.a3) S.a3 = { chap: 1, stars: {}, best: {}, first: {} };
    const AXN = curAct(), A3m = AXN >= 3, NMm = isNM(), PCH = A3m ? actSt(AXN).chap : NMm ? S.nm.chap : S.chap, PST = A3m ? actSt(AXN).stars : NMm ? S.nm.stars : S.stars;
    const C = A3m ? actChapters(AXN) : chapters(), HB = 2100;
    const pos = C.map((c, i) => [NX[i % 10], HB - 235 - i * 195]);   /* 맨 아래 별이 잘리지 않게(점검 11-30) */
    let d = 'M' + pos[0][0] + ' ' + (pos[0][1] + 60);
    for (let i = 1; i < pos.length; i++) { const [x0, y0] = pos[i - 1], [x1, y1] = pos[i]; d += ' C' + x0 + ' ' + (y0 - 90) + ' ' + x1 + ' ' + (y1 + 150) + ' ' + x1 + ' ' + (y1 + 60); }
    const nodes = C.map((c, i) => {
      const lock = c.n > PCH, done = (PST[c.n] || 0) >= 1 && c.n < PCH || (PST[c.n] || 0) >= 3, cur = c.n === PCH;
      const st = [1, 2, 3].map(k => ic((PST[c.n] || 0) >= k ? 'star' : 'star0')).join('');
      const chest = !NMm && !A3m && (S.stars[c.n] || 0) >= 3 && !S.chest[c.n] ? '<svg class="ch" viewBox="0 0 64 64" data-act="chest" data-v="' + c.n + '" style="animation:bob 1.4s infinite">' + I.chest + '</svg>' : '';
      return '<div class="node ' + (lock ? 'lock' : done ? 'done' : '') + (cur ? ' cur' : '') + '" style="left:' + pos[i][0] + 'px;top:' + pos[i][1] + 'px" data-act="node" data-v="' + c.n + '">' +
        '<div class="ball stroke">' + (lock ? ic('lock').replace('class="ic ', 'style="width:60px;height:60px" class="ic ') : (c.gn || c.n)) + chest + '</div>' + loreMark(c.n, A3m ? curAct() : NMm ? 2 : 1) + (A3m && AXN >= 4 && window.JZD && JZD.isGate && JZD.isGate(AXN, c.n) ? '<div class="stroke-s" title="' + TT("관문 · 성장하고 다시 도전", "Gate · Grow stronger, then try again") + '" style="position:absolute;left:50%;top:-30px;transform:translateX(-50%);display:flex;align-items:center;gap:3px;padding:1px 8px;border-radius:10px;background:rgba(60,20,10,.85);border:2px solid #ffb35a;color:#ffd36b;font-size:var(--fs-tag);white-space:nowrap"><svg viewBox="0 0 24 24" style="width:18px;height:18px"><path d="M3 21V9l9-6 9 6v12h-6v-6a3 3 0 0 0-6 0v6z" fill="#ffb35a" stroke="#3a1a08" stroke-width="1.5"/></svg>' + TT("관문", "Gate") + '</div>' : '') +
        '<div class="lab stroke-s">' + c.name + '</div><div class="st">' + st + '</div></div>';
    }).join('');
    $('#s-map').innerHTML = '<div class="mapscroll" id="mapscroll"><div class="mapbody"><svg class="mpath" width="720" height="' + HB + '"><path d="' + d + '" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="22" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#ffe9a8" stroke-width="10" stroke-dasharray="2 22" stroke-linecap="round"/></svg>' + nodes + '</div></div>' +
      '<div class="mapbar"><div class="btn b back" data-act="lobby">' + ic('back').replace('class="ic ', 'style="width:40px;height:40px" class="ic ') + '</div><div class="t stroke">' + (A3m ? actTT(AXN) : NMm ? '2막 · 악몽의 조선' : '모험 지도') + '</div>' +
      (nmOpen() ? '<div class="nmsw"><div class="' + (NMm || A3m ? '' : 'on') + '" data-act="mapNM" data-v="0">평범</div><div class="' + (NMm ? 'on nm' : '') + '" data-act="mapNM" data-v="1">악몽</div>' + (() => { const OA = [3, 4, 5, 6, 7, 8, 9, 10].filter(actOpen); if (!OA.length) return ''; const showN = AXN >= 3 ? AXN : OA[OA.length - 1]; return '<div class="' + (AXN >= 3 ? 'on a3' : '') + '" data-act="actPick" data-v="' + showN + '">' + TT(showN + '막', 'Act ' + showN) + (OA.length > 1 ? ' ▾' : '') + '</div>'; })() + '</div>' : '') +
      '<div style="margin-left:auto" class="rpill stroke-s">' + ic('torch') + S.torch + '/' + TORCH_MAX + '</div></div>' + (() => { const cur = A3m ? AXN : NMm ? 2 : 1; if (cur >= 10) return ''; const nx = cur + 1, open = nx === 2 ? nmOpen() : actOpen(nx); if (open) return ''; const P = A3m ? PST : NMm ? S.nm.stars : S.stars, have = (cur >= 4 ? sumSt2(P) : sumSt(P)), c30 = (P[30] || 0) >= (cur === 1 ? 2 : 1); return '<div class="stroke-s" style="position:absolute;left:50%;transform:none;left:0;right:0;bottom:0;text-align:center;z-index:6;white-space:nowrap;padding:8px 10px 10px;border-radius:0;background:linear-gradient(180deg,rgba(40,20,8,.75),rgba(30,14,6,.97));border:0;border-top:2px solid #f3d27a;font-size:var(--fs-tag);pointer-events:none;color:#ffe9a8">' + TT((nx === 2 ? '악몽' : nx + '막') + ' 열기', 'Unlock ' + (nx === 2 ? 'Nightmare' : 'Act ' + nx)) + ' · ' + (c30 ? '✔ ' : '') + TT('30장' + (cur === 1 ? ' 별2' : ''), 'Ch.30' + (cur === 1 ? ' ★2' : '')) + ' · ' + (have >= STAR_GATE ? '✔ ' : '') + '★ ' + Math.min(have, 999) + '/' + STAR_GATE + '</div>'; })();
    $('#s-map').classList.toggle('nmmap', NMm); $('#s-map').classList.toggle('a3map', A3m); for (let N = 4; N <= 10; N++) $('#s-map').classList.toggle('actmap' + N, AXN === N);   /* 4~10막 지도 그림(css: data_acts.js) */
    show('s-map');
    const sc = $('#mapscroll'); const y = pos[Math.min(PCH, C.length) - 1][1]; sc.scrollTop = Math.max(0, y - 640);
  }
  /* 장별 원소 약점·새 건물 안내 */
  function elInfo(n, nm, a) { const D = window.JZD; if (!D || !D.chEl) return ''; const x = D.chEl(n, nm, a), E = D.EL[x.el], F = x.foe && D.EL[x.foe];   /* UG1-el 막 번호까지 넘겨 적 계열과 같은 약점 */ const heroes = COMPS.filter(c => D.COMP && D.COMP[c.id] && D.COMP[c.id].el === x.el && S.comps[c.id] && S.comps[c.id].own).map(c => c.n);
    const nb = !nm && D.TUR_UNLOCK ? Object.keys(D.TUR_UNLOCK).filter(k => D.TUR_UNLOCK[k] === n).map(k => D.TUR[k].name) : [];
    return '<div class="xel" style="border-color:' + E.c + '"><b style="color:' + E.c + '">이 장의 좀비 약점 · ' + E.n + ' 속성 피해 +' + Math.round(x.k * 100) + '%</b>' + (F ? '<div>' + TT('이번 장 적 계열', 'Enemy element') + ' · <b style="color:' + F.c + '">' + (F.i || '') + TT(F.n, F.en) + '</b> ' + TT('많음 →', 'mostly →') + ' <b style="color:' + E.c + '">' + (E.i || '') + TT(E.n, E.en) + '</b></div>' : '') /* UG1-el2 */ + '<div>' + (heroes.length ? '유리한 내 영웅: ' + heroes.join(', ') : E.n + ' 속성 영웅·기술을 데려가면 유리해요') + '</div>' + (nb.length ? '<div style="color:#9ef0c0">새 건물 열림: ' + nb.join(', ') + '</div>' : '') + '</div>'; }
  function skSet() { try { const L = JSON.parse(localStorage.getItem('kz_skset') || 'null'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  function skSetBtn() { const L = skSet(); return '<p><span class="btn sm" data-act="skset" style="display:inline-block;padding:6px 14px">⚔ ' + TT('기술 묶음', 'Skill set') + ' · ' + (L.length ? L.length + TT('개 고름', ' picked') : TT('자동', 'Auto')) + '</span></p>'; }
  function foeElTxt(a, n) { const D = window.JZD; if (!D || !D.chEl) return ''; const x = D.chEl(n, a === 2, a); if (!x.foe) return ''; const F = D.EL[x.foe], W = D.EL[x.el]; return '<p>' + TT('이번 장 적 계열', 'Enemy element') + ' · <b style="color:' + F.c + '">' + (F.i || '') + TT(F.n, F.en) + '</b> ' + TT('많음 →', 'mostly →') + ' <b style="color:' + W.c + '">' + (W.i || '') + TT(W.n, W.en) + '</b> ' + TT('추천 (×1.5)', 'recommended (x1.5)') + '</p>'; }
  function kiunRows() { const D = window.JZD; if (!D || !D.KIUN) return ''; S.kiunLv = S.kiunLv || {}; return Object.keys(D.KIUN).map(e => { const K0 = D.KIUN[e], lv = S.kiunLv[e] || 1, cost = 3000 * lv, st = 2 * lv; return '<div style="display:flex;align-items:center;gap:10px;margin:6px 0;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.06)"><b style="font-size:var(--fs-sub);width:28px;text-align:center;color:' + D.EL[e].c + '">' + (D.EL[e].i || '') + '</b><div style="flex:1;font-size:var(--fs-tag)"><b>' + TT(K0.n, K0.en) + ' Lv' + lv + '/5</b> · ' + TT(K0.ult, K0.ulte) + '<br><small style="opacity:.75">' + TT('공격 +' + 6 * (lv - 1) + '% · 3단계 궁극기 범위 +25% · 5단계 궁극기 두 번', 'Atk +' + 6 * (lv - 1) + '% · Lv3 ult range +25% · Lv5 ult twice') + '</small></div>' + (lv < 5 ? '<div class="btn sm y" data-act="kiunUp" data-v="' + e + '" style="padding:6px 10px;font-size:var(--fs-tag)">' + fmt(cost) + TT('엽전', ' coins') + ' + ' + st + TT('신력석', ' stones') + '</div>' : '<b style="color:#ffd36b">MAX</b>') + '</div>'; }).join(''); }
  function comboTxt() { const D = window.JZD; if (!D || !D.COMP || !D.KIUN) return ''; const ids = (S.team || []).filter(id => D.COMP[id]); if (!ids.length) return ''; const main = [], sub = []; for (const id of ids) { const C0 = D.COMP[id]; if (C0.el && main.indexOf(C0.el) < 0) main.push(C0.el); } for (const id of ids) { const e2 = D.COMP[id].el2; if (e2 && main.indexOf(e2) < 0 && sub.indexOf(e2) < 0) sub.push(e2); } const tag = (e, big) => '<b style="color:' + D.EL[e].c + ';font-size:' + (big ? 17 : 12) + 'px">' + (D.EL[e].i || '') + TT(D.EL[e].n, D.EL[e].en) + '</b>'; const K0 = D.KIUN[main[0]]; return '<div style="margin:4px 10px 8px;padding:8px 12px;border-radius:12px;background:rgba(0,0,0,.35);font-size:var(--fs-tag);line-height:1.5">' + TT('이 조합', 'This team') + ' · ' + main.map(e => tag(e, 1)).join(' + ') + ' ' + TT('기술 위주', 'skills mostly') + (sub.length ? ' <span style="opacity:.8">(' + sub.map(e => tag(e, 0)).join(' ') + ')</span>' : '') + '<br>' + TT('처용 궁극기', 'Cheoyong ultimate') + ' = <b style="color:#ffd36b">' + (K0 ? TT(K0.ult, K0.ulte) : '') + '</b> · ' + TT('평소 공격', 'Attack') + ': ' + (K0 ? TT(K0.atk, K0.atke) : '') + '</div>'; }
  function recEls() { const D = window.JZD; if (!D || !D.COMP) return []; const ids = Object.keys(S.comps || {}).filter(k => S.comps[k] && S.comps[k].team), E = {}; for (const k of (S.team || ids)) { const C0 = D.COMP[k]; if (!C0) continue; for (const e of [C0.el, C0.el2]) if (e) E[e] = 1; } return Object.keys(E); }
  function recElTxt() { const D = window.JZD, E = recEls(); return E.length ? '<p style="font-size:var(--fs-tag)">' + TT('추천 계열', 'Best elements') + ' · ' + E.map(e => '<b style="color:' + D.EL[e].c + '">' + (D.EL[e].i || '') + TT(D.EL[e].n, D.EL[e].en || e) + '</b>').join(' ') + ' ' + TT('(출전 영웅과 같은 계열 기술은 위력 +20%, 둘 다면 +35%)', '(same element as your heroes: +20%, both +35%)') + '</p>' : ''; }
  function skSetModal() {
    const L = skSet(), SK = (window.JZD && JZD.SKILLS || []).filter(s => s.kind === 'atk' && !s.hero);
    const cell = s => { const on = L.indexOf(s.id) >= 0; return '<div data-act="skTog" data-v="' + s.id + '" style="display:inline-flex;flex-direction:column;align-items:center;width:74px;margin:4px;padding:6px 2px;border-radius:12px;cursor:pointer;background:' + (on ? 'rgba(255,210,90,.25)' : 'rgba(255,255,255,.06)') + ';border:2px solid ' + (on ? '#ffd24a' : 'transparent') + '"><img src="' + KZSK(s.id) /* UI3-mk4 */ + '" style="width:48px;height:48px;border-radius:10px;pointer-events:none"><b style="font-size:var(--fs-tag);margin-top:3px;pointer-events:none">' + TT(s.n, s.n) + '</b>' + (window.JZD && JZD.EL[s.el] ? '<small style="font-size:var(--fs-tag);pointer-events:none;color:' + JZD.EL[s.el].c + '">' + (JZD.EL[s.el].i || '') + TT(JZD.EL[s.el].n, JZD.EL[s.el].en || s.el) + (recEls().indexOf(s.el) >= 0 ? ' ↑' : '') + '</small>' : '') + (s.act ? '<small style="font-size:var(--fs-tag);opacity:.7;pointer-events:none">' + TT(s.act + '막부터', 'Act ' + s.act + '+') + '</small>' : '') + '</div>'; };
    modal('<h3 class="stroke">' + TT('기술 묶음', 'Skill set') + '</h3><p style="font-size:var(--fs-tag)">' + TT('이번 판 카드에 나올 공격 기술을 고르세요 (4~8개). 안 고르면 자동이에요. 아직 열리지 않은 기술은 빠져요.', 'Pick 4-8 attack skills for this run. None = auto. Locked skills are skipped.') + '</p>' + recElTxt() + '<div style="text-align:center;max-height:52vh;overflow:auto">' + SK.map(cell).join('') + '</div><p style="text-align:center">' + TT('고른 수', 'Picked') + ' <b>' + L.length + '</b>/8</p><div class="row"><div class="btn" data-act="skAuto">' + TT('자동으로', 'Auto') + '</div><div class="btn y" data-act="skDone">' + TT('확인', 'OK') + '</div></div>');
  }
  function chapModal(n) {
    window.__lastChap = n;
    const c = chapters()[n - 1], rec = Math.round(900 * Math.pow(n, 1.6)), st = stats();
    if (isA3()) { const AXN = curAct(), a = actChapters(AXN)[n - 1] || {}, nr = Math.round(900 * Math.pow(n + 30 * (AXN - 1) - 1, 1.6) * 1.9); modal('<h3 class="stroke" style="color:' + actCol(AXN) + '">' + TT(AXN + '막 ', 'Act ' + AXN + ' · ') + a.gn + TT('장 · ', ' · ') + a.name + '</h3>' + '<p style="text-align:center;color:#cfeeff;font-weight:700;margin:-4px 0 10px">' + (a.story || '') + '</p>' + (AXN >= 4 && window.JZD && JZD.isGate && JZD.isGate(AXN, n) ? '<p class="stroke-s" style="text-align:center;color:#ffd36b;font-weight:700;margin:-4px 0 10px;display:flex;gap:6px;align-items:center;justify-content:center"><svg viewBox="0 0 24 24" style="width:22px;height:22px"><path d="M3 21V9l9-6 9 6v12h-6v-6a3 3 0 0 0-6 0v6z" fill="#ffb35a" stroke="#3a1a08" stroke-width="1.5"/></svg>' + TT("관문 · 성장하고 다시 도전", "Gate · Grow stronger, then try again") + '</p>' : '') +
      '<div style="height:200px;border-radius:16px;background:url(' + (AXN >= 4 ? 'img/acts/act' + AXN + '/bg_map.webp' : 'img/ui/map_bg_a3.jpg') + ') center ' + (100 - (n - 1) * 3) + '%/cover;border:3px solid ' + actCol(AXN) + ';margin-bottom:14px"></div>' +
      elInfo(n, true, AXN) /* UG1-el3 */ + '<p>' + (AXN >= 4 ? actDesc(AXN, n) : TT('바다 너머 원정. 적이 악몽보다 세고, 바다 좀비는 물에 젖은 푸른빛이에요. 숙적 수귀 제독이 7·14·22장에 나타나요.', 'The voyage beyond the sea. Foes are stronger than Nightmare, and sea zombies glow a drowned blue. Admiral Drowned appears in stages 7, 14 and 22.')) + '</p>' +
      '<p>' + TT('보상: 엽전·경험치 ' + (2.5 + 0.5 * (AXN - 3)) + '배, 장비 단계 T' + AXN + ', 첫 클리어 옥 ', 'Rewards: coins & XP x' + (2.5 + 0.5 * (AXN - 3)) + ', gear tier T' + AXN + ', first clear jade ') + (150 + 10 * (n + 30 * (AXN - 3))) + '</p>' +
      /* UG1-el4 약점 상자에 합침 */ skSetBtn() + (window.JZD && JZD.traitOf && JZD.traitOf(AXN, n) ? (T0 => '<p>' + TT('장 특성', 'Trait') + ' · <b style="color:#7fd0ff">' + TT(T0.n, T0.en) + '</b> — ' + TT(T0.d, T0.de) + '</p>')(JZD.TRAITS[JZD.traitOf(AXN, n)]) : '') + '<p>' + TT('권장 전투력', 'Recommended power') + ' <b style="color:' + (st.power >= nr ? '#7df06a' : '#ff8e8e') + '">' + fmt(nr) + '</b> · ' + TT('내 전투력', 'My power') + ' ' + fmt(st.power) + '</p>' +
      '<div class="row"><div class="btn b" data-act="go" data-v="' + n + '" style="flex-direction:column;gap:0"><span>' + TT('출항', 'Set sail') + '</span><small style="font-size:var(--fs-tag)">' + TT('횃불 5', 'Torch 5') + '</small></div></div>'); return; }
    if (isNM()) { const nr = Math.round(900 * Math.pow(n + 29, 1.6) * 1.6); modal('<h3 class="stroke" style="color:#ff7a6a">악몽 ' + n + ' · ' + c.name + '</h3>' +
      '<div style="height:200px;border-radius:16px;background:url(img/ui/map_bg.jpg) center ' + (100 - (n - 1) * 11) + '%/cover;border:3px solid #ff5a4a;margin-bottom:14px;filter:hue-rotate(-30deg) saturate(1.6) brightness(.75)"></div>' +
      elInfo(n, true, 2) /* UG1-el5 */ + '<p>적이 훨씬 세고 많아요. 우두머리는 일찍 분노하고, 역병 걸린 좀비는 죽으며 독 웅덩이를 남겨요.</p>' +
      '<p>보상: 엽전·경험치 2배, 신화 장비 확률, 첫 클리어 옥 ' + (100 + 10 * n) + '</p>' +
      /* UG1-el6 */ skSetBtn() + (window.JZD && JZD.traitOf && JZD.traitOf(2, n) ? (T0 => '<p>' + TT('장 특성', 'Trait') + ' · <b style="color:#7fd0ff">' + TT(T0.n, T0.en) + '</b> — ' + TT(T0.d, T0.de) + '</p>')(JZD.TRAITS[JZD.traitOf(2, n)]) : '') + 
      '<p>권장 전투력 <b style="color:' + (st.power >= nr ? '#7df06a' : '#ff8e8e') + '">' + fmt(nr) + '</b> · 내 전투력 ' + fmt(st.power) + '</p>' +
      '<div class="row"><div class="btn r" data-act="go" data-v="' + n + '" style="flex-direction:column;gap:0"><span>악몽 도전</span><small style="font-size:var(--fs-tag)">횃불 5</small></div></div>'); return; }
    modal('<h3 class="stroke">챕터 ' + n + ' · ' + c.name + '</h3>' + '<p style="text-align:center;color:#ffe3a3;font-weight:700;margin:-4px 0 10px">' + chStory(n) + '</p>' +
      '<div style="height:200px;border-radius:16px;background:url(img/ui/map_bg.jpg) center ' + (100 - (n - 1) * 11) + '%/cover;border:3px solid #ffd36b;margin-bottom:14px"></div>' +
      elInfo(n, false, 1) /* UG1-el7 */ + '<p>밤 ' + c.waves + '번을 버티면 이겨요. 마지막 밤에는 우두머리가 나와요.</p>' +
/* UG1-el8 */ skSetBtn() + (window.JZD && JZD.traitOf && JZD.traitOf(1, n) ? (T0 => '<p>' + TT('장 특성', 'Trait') + ' · <b style="color:#7fd0ff">' + TT(T0.n, T0.en) + '</b> — ' + TT(T0.d, T0.de) + '</p>')(JZD.TRAITS[JZD.traitOf(1, n)]) : '') + (window.JZD && JZD.mobWin && n > 1 && JZD.EN[JZD.mobWin(n)[3]] ? '<p>' + TT('이번 장 새 몹', 'New zombie') + ' · <b style="color:#ffb35a">' + JZD.EN[JZD.mobWin(n)[3]].n + '</b></p>' : '') +   /* 몹 사다리: 장마다 새 몹 1종 */
      '<p>권장 전투력 <b style="color:' + (st.power >= rec ? '#7df06a' : '#ff8e8e') + '">' + fmt(rec) + '</b> · 내 전투력 ' + fmt(st.power) + '</p>' +
      '<p>최고 기록: ' + (S.best[n] ? '밤 ' + S.best[n] + '/' + c.waves : '없음') + '</p>' +
      '<div class="row"><div class="btn y" data-act="go" data-v="' + n + '" style="flex-direction:column;gap:0"><span>도전하기</span><small style="font-size:var(--fs-tag);display:flex;gap:4px;align-items:center;color:#7a3300">' + ic('torch').replace('class="ic ', 'style="width:26px;height:26px" class="ic ') + '5</small></div></div>' +
      '<p style="margin-top:16px;color:#ffe27a">다른 방식으로 도전하기</p><div class="row" style="flex-wrap:wrap;gap:10px">' +
      [['challenge', '극한 도전', '미션 3개 별 3개'], ['endless', '무한 방어선', '끝없이 버티기'], ['gold', '엽전 던전', '엽전 3배'], ['xp', '경험치 던전', '경험치 3배'], ['boss', '우두머리 토벌', '피해량 기록']].map(m => '<div class="btn ' + (m[0] === 'boss' ? 'r' : 'b') + '" data-act="mode" data-v="' + m[0] + ':' + n + '" style="flex-direction:column;gap:0;min-width:180px"><span>' + m[1] + '</span><small style="font-size:var(--fs-tag)">' + m[2] + (S.modeBest && S.modeBest[m[0] + n] ? ' · 최고 ' + S.modeBest[m[0] + n] : '') + '</small></div>').join('') + '</div>');
  }

  /* ---------------- 전투 시작과 결과 ---------------- */
  let lastCh = 1;

  /* 장 사이 대화 (사용자 11-27) — 처음 한 번, 도감 이야기에서 다시 보기 */
  const CH_DLG = {"1":[["bs","처용님! 바다에서 온 검은 배에서 역병이 번지고 있어요!","Cheoyong! A plague spreads from the black ship!"],["cy","걱정 마시오. 이 마을은 내가 지키겠소.","Do not fear. I will guard this village."],["hero","함께 싸우겠소, 처용!","I will fight beside you, Cheoyong!"]],"3":[["cy","좀비들이 무리를 지어 움직인다… 누군가 부리고 있어.","They move in packs… someone commands them."],["hero","그냥 역병이 아니란 말이오?","So this is no ordinary plague?"]],"6":[["bs","밤마다 굿판이 벌어지더니 죽은 이들이 일어났어요!","Every night a rite was held, and the dead rose!"],["cy","어둠의 세력이 깨어났군. 서둘러야겠소.","The dark powers have awakened. We must hurry."]],"7":[["cy","오늘 밤은 공기가 다르다… 무언가 지켜보고 있어.","The air feels different tonight… something is watching."],["hero","등골이 서늘하오. 조심합시다.","A chill runs down my spine. Stay alert."]],"9":[["hero","처용, 그 그림자는 누구였소?","Cheoyong, who was that shadow?"],["cy","역신. 옛날 내 춤에 쫓겨난 역병의 귀신이오.","Yeoksin. The plague spirit my dance once drove out."],["cy","놈이 돌아왔다면… 이번엔 끝을 봐야 하오.","If he is back… this time it must end."]],"12":[["bs","궁궐 쪽 하늘이 보랏빛으로 물들었어요…","The sky over the palace has turned purple…"],["cy","놈이 힘을 모으고 있다.","He is gathering power."]],"14":[["ys","처용, 오늘 밤엔 직접 상대해 주마.","Cheoyong, tonight I face you myself."],["cy","바라던 바다. 이번엔 놓치지 않겠다!","Just what I wanted. You will not escape!"],["hero","수호자들이 모두 함께하겠소!","All the guardians stand with you!"]],"15":[["hero","놈이 물러났소. 하지만 끝이 아니오.","He retreated. But this is not over."],["cy","다음엔 반드시 끝을 내겠다.","Next time I will finish it."]],"18":[["bs","얼어붙은 성에서 북소리가 들려요… 무서워요.","Drums echo from the frozen fortress…"],["cy","두려워 마시오. 수호자들이 깨어나고 있소.","Fear not. The guardians are awakening."]],"21":[["cy","흑룡 대장… 역신의 오른팔이 나섰군.","The Black Dragon General… Yeoksin's right hand."],["hero","오른팔을 꺾으면 몸통도 흔들리겠지!","Break the arm and the body will shake!"]],"22":[["ys","또 만났구나. 이번엔 지난번과 다를 것이다.","We meet again. This time will be different."],["cy","나도 지난번의 처용이 아니다.","Nor am I the Cheoyong you met before."]],"24":[["hero","궁궐까지 얼마 남지 않았소!","The palace is close now!"],["cy","사당을 하나씩 지키며 나아가자.","We push on, shrine by shrine."]],"27":[["bs","임금님마저 역병에 쓰러지셨대요…","They say even the king has fallen ill…"],["cy","아직 늦지 않았다. 역신만 쓰러뜨리면 된다.","It is not too late. We only need to defeat Yeoksin."]],"30":[["ys","여기가 네 무덤이다, 처용!","This is your grave, Cheoyong!"],["cy","천 년 전처럼, 춤으로 너를 몰아내리라!","As long ago, my dance will drive you out!"],["hero","조선의 수호자들이여, 마지막 밤이다!","Guardians of Joseon, this is the final night!"]]};
  function chDlg(n, done, force) { const AKm = String(n).match(/^a(\d+)_(\d+)$/), A3k = !!AKm, L = A3k ? (window.JZD && window.JZD.ACT_DLG_UI ? window.JZD.ACT_DLG_UI(+AKm[1], +AKm[2]) : AKm[1] === '3' && window.JZD && window.JZD.ACT3_DLG_UI ? window.JZD.ACT3_DLG_UI(+AKm[2]) : null) : CH_DLG[n]; S.dlg = S.dlg || {}; if (!L || (!force && S.dlg[n])) return false; S.dlg[n] = 1; save();
    const hid = (S.team || []).find(id => S.comps[id] && S.comps[id].own) || 'dokkaebi', EN = !!window.IS_EN;
    const SP = { cy: ['img/ui2/cy_face.webp' /* UI3-cy2 */, EN ? 'Cheoyong' : '처용', '#ffcf6a'], ys: ['img/story/op3.webp', EN ? 'Yeoksin' : '역신', '#c98aff'], bs: ['img/story/op2.webp', EN ? 'Villager' : '백성', '#cfe8b0'], hero: ['img/ui/hero_' + hid + '.webp?v=4', (COMP[hid] && COMP[hid].n) || hid, '#8fd4ff'] };
    let i = 0; const ov = document.createElement('div'); ov.id = 'kzdlg';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(4,6,12,.78);display:flex;flex-direction:column;justify-content:flex-end;align-items:center;touch-action:manipulation';
    const ch = (A3k ? actChapters(+AKm[1])[+AKm[2] - 1] : chapters()[n - 1]) || {};
    const draw = () => { const l = L[i], s = l[3] || SP[l[0]]; ov.innerHTML = '<div style="position:absolute;top:12%;left:0;right:0;text-align:center;color:#ffe3a3;font-weight:900;font-size:20px;text-shadow:0 2px 6px #000">' + (EN ? 'Chapter ' : '') + (ch.gn || n) + (EN ? '' : '장') + ' · ' + (ch.name || '') + '</div>' +
      '<div style="position:absolute;top:10px;right:12px;padding:8px 14px;border-radius:99px;background:rgba(255,255,255,.12);color:#fff;font-weight:800;font-size:14px" data-skip="1">' + (EN ? 'Skip ▶▶' : '건너뛰기 ▶▶') + '</div>' +
      '<div style="width:min(94vw,480px);margin:0 0 7vh;display:flex;gap:12px;align-items:flex-end">' +
      '<div style="flex:none;width:92px;height:92px;border-radius:50%;border:4px solid ' + s[2] + ';background:#222 url(' + s[0] + ') center 30%/cover;box-shadow:0 6px 18px rgba(0,0,0,.6)"></div>' +
      '<div style="flex:1;background:linear-gradient(180deg,#2a2018,#18120d);border:3px solid ' + s[2] + ';border-radius:16px;padding:10px 14px 14px;color:#fff6e0;box-shadow:0 8px 24px rgba(0,0,0,.5)">' +
      '<div style="font-weight:900;color:' + s[2] + ';font-size:16px;margin-bottom:4px">' + s[1] + '</div><div style="font-size:17px;line-height:1.45;font-weight:700">' + (EN ? l[2] : l[1]) + '</div>' +
      '<div style="text-align:right;font-size:12px;opacity:.6;margin-top:4px">' + (i + 1) + '/' + L.length + ' ▼</div></div></div>'; };
    const end = () => { ov.remove(); if (done) done(); };
    ov.addEventListener('click', ev => { if (ev.target.closest('[data-skip]')) return end(); i++; if (i >= L.length) end(); else draw(); });
    draw(); document.body.appendChild(ov); return true; }
  window.KZ_chDlg = chDlg;
  window.KZBOND_CTX = { S: () => S, save: () => save(), refresh: () => refresh(), toast: t => toast(t), COMP: COMP }; (function () { try { if (window.KZBOND || document.getElementById('kzBondJs')) return; const m = ((document.querySelector('script[src*="meta.js"]') || {}).src || '').match(/[?&]v=(\w+)/); const e = document.createElement('script'); e.id = 'kzBondJs'; e.src = 'js/bond.js' + (m ? '?v=' + m[1] : ''); e.onload = () => { try { if (S && $('#s-lobby').classList.contains('on')) renderLobby(); } catch (x) {} }; document.head.appendChild(e); } catch (e) {} })(); /*BD1-load 영웅 인연 이야기(js/bond.js) 불러오기*/
  function startBattle(n) { if (lvBlock()) return; /* LIVE1-maint */
    if (!S.nextWB && S.nextMode !== 'arena' && S.nextMode !== 'boss' && S.nextMode !== 'dungeon' && !S.nextMD /*MD1-dlg*/ && (!S.nextMode && isA3() ? chDlg('a' + curAct() + '_' + n, () => startBattle(n)) : chDlg(n, () => startBattle(n)))) return;
    tickTorch(); const WBX = S.nextWB || null, ARX = S.nextMode === 'arena' ? S.nextAR || null : null, DGX = S.nextMode === 'dungeon' ? (S.nextDG || {}) : null, MDX = S.nextMD || null; /*MD1-x*/
    if (!WBX && !ARX && !DGX && !MDX /*MD1-t1*/ && S.torch < 5) { modal('<h3 class="stroke">횃불이 모자라요</h3><p>챕터에 들어가려면 횃불 5개가 필요해요. 횃불은 6분마다 1개씩 차요.</p><div class="row"><div class="btn r" data-act="buy" data-v="torch30">옥 40으로 30개 채우기</div></div>'); return; }
    if (!WBX && !ARX && !DGX && !MDX /*MD1-t2*/ && S.torch >= TORCH_MAX) S.torchT = now();
    if (!WBX && !ARX && !DGX && !MDX /*MD1-t3*/) S.torch -= 5; S.quests.battle = (S.quests.battle || 0) + 1; S.plays++; lastCh = n; window.__kzLastA = { ch: n, act: !S.nextMode && isA3() ? curAct() : 0, nm: !S.nextMode && isNM() }; /* META4-sga 시작한 막 기억(새 전투 결과는 act 0 으로 옴) */ if (S.ftG && S.ftG < 9 && n === 2 && !S.nextMode && !isNM() && !isA3()) { S.ftG = 9; try { window.kzStep && kzStep('ft_ch2', 2, Math.round((Date.now() - (S.ftT || Date.now())) / 1000) + 's'); } catch (e) {} } /* META1-ft2 2장 시작 = 안내 끝(새 전투엔 JZB.G 가 없어 안 끝나고 '2장 시작' 글자가 계속 남던 것) */ save();
    closeModal();
    const st = stats();
    const cfg = { afx: afxSum(), skin: S.skin && S.skin !== 'base' ? S.skin : null, chapter: n, heroLv: S.lv, atk: st.atk / 100, hp: st.hp / 1000, companions: (() => { const c = S.team.filter(id => S.comps[id] && S.comps[id].own).slice(0, 2); if (((S.plays | 0) <= 1 || (!S.nextMode && !isNM() && !isA3() && n <= 3)) && c.length < 2) { /* META1-cp 1막 1~3장은 다시 도전에도 체험 장수 유지(2명 → 1명으로 줄던 것) */ const tr = ['honggildong'].concat(COMPS.filter(y => (y.g | 0) <= 1).map(y => y.id), COMPS.map(y => y.id)).find(x => c.indexOf(x) < 0 && COMPS.some(y => y.id === x));   /* T7 지금 영웅 목록(COMPS)에 있는 영웅만 */ if (tr) c.push(tr); } return c; })(),   /* P4 첫 판 체험 영웅(영웅 두 명 출전 기본) */ heroG: Object.fromEntries(S.team.map(id => [id, (COMP[id] || {}).g || 0])), heroLS: Object.fromEntries(S.team.map(id => [id, [(S.comps[id] || {}).lv || 1, (S.comps[id] || {}).star || 1]])), /* HHP1 영웅 레벨·별 → 영웅 체력 */ heroSk: Object.fromEntries(S.team.map(id => [id, [(S.comps[id] || {}).skl || 1, (S.comps[id] || {}).ull || 1]])), skillStars: Object.assign({}, S.skills), weapon: (byUid(S.equip.weapon) || {}).w || 'bow', items: Object.values(S.equip).map(byUid).filter(Boolean).map(it => ({ id: jziId(it), grade: (it.g === 5 ? 4 : it.g >= 6 ? 5 : it.g), lv: it.lv })).filter(x => x.id), itemsFxOnly: true, mode: S.nextMode || 'adventure', hqLv: 1, sets: setsOf(), nightmare: !S.nextMode && isNM(), act: !S.nextMode && isA3() ? curAct() : 0, mount: null, wbBoss: WBX ? WBX.boss : null, wbName: WBX ? WBX.name : null, arena: ARX, firstPlay: (S.plays | 0) <= 1 }; { const rk = (cfg.nightmare ? 'n' : 'c') + n; cfg.retryLv = !S.nextMode && S.loseSt && S.loseSt.k === rk ? (S.loseSt.n >= 3 ? 2 : S.loseSt.n >= 2 ? 1 : 0) : 0; if (cfg.retryLv) setTimeout(() => { try { toast(TT('재도전 응원: 시작 엽전 +20%' + (cfg.retryLv >= 2 ? ' · 사당 체력 +10%' : ''), 'Retry boost: +20% starting coins' + (cfg.retryLv >= 2 ? ' · +10% shrine HP' : ''))); } catch (e) {} }, 1200); }   /* RT1 재도전 응원(같은 장 2패부터) */ { const gk2 = (cfg.nightmare ? 'n' : 'c') + n, gL = !S.nextMode && S.loseSt && S.loseSt.k === gk2 ? S.loseSt.n : 0; cfg.guardLv = (cfg.act >= 4 && window.JZD && JZD.isGate && JZD.isGate(cfg.act, n)) ? (gL >= 5 ? 1 : 0) : (gL >= 7 ? 3 : gL >= 5 ? 2 : gL >= 3 ? 1 : 0); if (cfg.guardLv) setTimeout(() => { try { toast(cfg.guardLv >= 3 ? TT("수호신의 가호 · 다음 도전 적 -35%", "Guardian's Blessing · next try enemies -35%") : cfg.guardLv >= 2 ? TT("수호신의 가호 · 다음 도전 적 -20%", "Guardian's Blessing · next try enemies -20%") : TT("수호신의 가호 · 다음 도전 적 -10%", "Guardian's Blessing · next try enemies -10%")); } catch (e) {} }, 2600); }   /* AD1 수호신의 가호(같은 장 3연패 적 체력·공격 -10%, 5연패 -20%, 7연패 -35%, 관문 장은 5연패 -10%만, 이기면 초기화) */ if (MDX) mdCfg(cfg, MDX); /*MD1-cfg*/ if (DGX) { cfg.dgKind = DGX.kind; try { cfg.dgRel = dgRelFx(); cfg.dgFloor = ((dgSt().run || {}).f) | 0; } catch (e) {} /*MODE-dgc 유물 목록·층(새 전투 모드가 읽음)*/ cfg.dgHpK = DGX.hpK; cfg.dgHpF = DGX.hpF; cfg.atk *= DGX.atkK || 1; cfg.hp *= DGX.hpMul || 1; } S.nextDG = null; S.nextMD = null; /*MD1-cl*/ S.nextMode = null; S.nextWB = null; S.nextAR = null; lastWB = WBX;
    stopMusic();
    try { if (!WBX && !ARX && (cfg.mode || 'adventure') === 'adventure') { const A = cfg.act | 0, cc = A >= 3 ? (actChapters(A)[n - 1] || {}) : (chapters()[n - 1] || {}), st = A >= 3 ? cc.story : chStory(n); cfg.storyLine = Array.isArray(st) ? TT(st[0], st[1]) : (st || ''); cfg.storyName = (A >= 3 ? (30 * (A - 1) + n) : cfg.nightmare ? TT('악몽 ', 'NM ') + n : n) + '. ' + (cc.name || ''); } } catch (e) {} /* 판 시작 이야기 띠(세계관) */
    const J = window.JZB;
    if (J && typeof J.start === 'function') {
      J.onEnd = onEnd;
      meta.classList.add('off');
      try { J.start(cfg); } catch (e) { console.error(e); meta.classList.remove('off'); toast('전투를 열지 못했어요'); }
    } else fakeBattle(cfg);
  }
  function fakeBattle(cfg) {
    const f = document.createElement('div'); f.className = 'fakebattle'; f.innerHTML = '<div class="stroke">시험 전투 중... (챕터 ' + cfg.chapter + ')</div><div class="bar2"><i></i></div>';
    root.appendChild(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.querySelector('i').style.width = '100%'; }));
    const C = chapters()[cfg.chapter - 1];
    setTimeout(() => { f.remove(); onEnd({ win: Math.random() < 0.8, chapter: cfg.chapter, wave: C.waves, waves: C.waves, dmg: { skill: 52000, hero: 21000, building: 34000, player: 18000 }, kills: 240 + cfg.chapter * 30, gold: 300, time: 412 }); }, 3000);
  }
  let lastWB = null;
  /* RT2 패배 힌트 문구 */
  function loseHintHtml(H) { try { if (!H) return ''; const D = window.JZD || {}, E = H.el && D.EL && D.EL[H.el] ? D.EL[H.el] : null, en = E ? (E.i || '') + TT(E.n, E.en || E.n) : '';
    const t = { shrine: TT('사당이 먼저 무너졌어요 · 성벽과 탑을 사당 앞 길목에 세워 보세요', 'The shrine fell first · Build walls and towers on the path in front of it') + (E ? TT(' · 이 장 좀비는 ' + en + '에 약해요', ' · Enemies here are weak to ' + en) : ''),
      boss: TT('우두머리가 남았어요 (체력 ' + H.bhp + '%) · 붉은 예고선을 피하고, 우두머리에 강한 기술을 골라 보세요', 'The boss survived (' + H.bhp + '% HP) · Dodge the red warning lines and pick strong single-target skills'),
      bossClose: TT('우두머리를 거의 잡았어요 (남은 체력 ' + H.bhp + '%) · 장비를 조금 강화하고 한 번 더!', 'So close! The boss had ' + H.bhp + '% HP left · Upgrade a little and try again'),
      nem: TT('숙적이 버텼어요 (체력 ' + H.bhp + '%) · 숙적은 한 방 피해가 작게 들어가요. 연타·지속 피해 기술이 좋아요', 'The nemesis held on (' + H.bhp + '% HP) · Big hits are capped on nemeses; rapid hits and damage-over-time work better'),
      el: TT('이 장 좀비는 ' + en + '에 약해요 · ' + en + ' 계열 영웅이나 기술을 데려가 보세요', 'Enemies here are weak to ' + en + ' · Bring ' + en + ' heroes or skills'),
      player: TT('처용이 쓰러졌어요 · 떼에 둘러싸이지 않게 움직이고, 체력·방어 장비를 올려 보세요', 'Cheoyong fell · Keep moving so the horde cannot surround you, and upgrade HP/defense gear') }[H.k];
    return t ? '<div class="stroke-s" style="margin:8px 4px 0;padding:7px 10px;border-radius:10px;background:rgba(255,200,90,.14);color:#ffe3a3;font-size:var(--fs-tag);line-height:1.35;text-align:center">💡 ' + t + '</div>' : ''; } catch (e) { return ''; } }
  const FTL = { /* FT1-l10 첫 10분 안내·알림 12개 언어(ko,en,zh,zh-TW,ja,vi,fr,es,pt,id,th,ar) */
    newGear: ['새 장비가 생겼어요', 'You got new gear', '获得了新装备', '獲得了新裝備', '新しい装備を手に入れた', 'Bạn có trang bị mới', 'Nouvel équipement !', '¡Equipo nuevo!', 'Equipamento novo!', 'Perlengkapan baru!', 'ได้อุปกรณ์ใหม่', 'حصلت على عتاد جديد'],
    tapGear: ['새 장비를 눌러요', 'Tap the new gear', '点击新装备', '點擊新裝備', '新しい装備をタップ', 'Chạm vào trang bị mới', 'Touchez le nouvel équipement', 'Toca el equipo nuevo', 'Toque no equipamento novo', 'Ketuk perlengkapan baru', 'แตะอุปกรณ์ใหม่', 'اضغط على العتاد الجديد'],
    tapEquip: ['눌러서 착용!', 'Tap to equip!', '点击装备！', '點擊裝備！', 'タップして装備！', 'Chạm để trang bị!', 'Touchez pour équiper !', '¡Toca para equipar!', 'Toque para equipar!', 'Ketuk untuk memakai!', 'แตะเพื่อสวมใส่!', 'اضغط للتجهيز!'],
    toAdv: ['모험으로!', 'To adventure!', '去冒险！', '去冒險！', '冒険へ！', 'Đi phiêu lưu!', "À l'aventure !", '¡A la aventura!', 'Para a aventura!', 'Ayo bertualang!', 'ไปผจญภัย!', 'إلى المغامرة!'],
    go2: ['2장 시작!', 'Start chapter 2!', '开始第2章！', '開始第2章！', '第2章スタート！', 'Bắt đầu chương 2!', 'Lancer le chapitre 2 !', '¡Empieza el capítulo 2!', 'Começar o capítulo 2!', 'Mulai bab 2!', 'เริ่มบทที่ 2!', 'ابدأ الفصل 2!'],
    btn2: ['2장 시작', 'Start Ch. 2', '开始第2章', '開始第2章', '第2章へ', 'Chương 2', 'Chapitre 2', 'Capítulo 2', 'Capítulo 2', 'Bab 2', 'บทที่ 2', 'الفصل 2'],
    tmr: ['내일 오면: 출석 {d}일째 {r} · 순찰 보상이 밤새 쌓여요(최대 16시간)', 'Come back tomorrow: day {d} check-in {r} · patrol rewards pile up (up to 16h)', '明天再来：签到第{d}天 {r} · 巡逻奖励持续累积（最多16小时）', '明天再來：簽到第{d}天 {r} · 巡邏獎勵持續累積（最多16小時）', '明日また来てね：出席{d}日目 {r}・巡回報酬がたまるよ（最大16時間）', 'Mai quay lại: điểm danh ngày {d} {r} · thưởng tuần tra tích lũy (tối đa 16 giờ)', 'Revenez demain : jour {d} {r} · la patrouille s’accumule (16 h max)', 'Vuelve mañana: día {d} {r} · la patrulla se acumula (máx. 16 h)', 'Volte amanhã: dia {d} {r} · a patrulha acumula (até 16h)', 'Kembali besok: absen hari ke-{d} {r} · hadiah patroli bertambah (maks 16 jam)', 'พรุ่งนี้กลับมา: เช็กอินวันที่ {d} {r} · รางวัลลาดตระเวนสะสม (สูงสุด 16 ชม.)', 'عد غدًا: تسجيل اليوم {d} {r} · مكافآت الدورية تتراكم (حتى 16 ساعة)'],
    coin: ['엽전', 'coins', '铜钱', '銅錢', '銭', 'xu', 'pièces', 'monedas', 'moedas', 'koin', 'เหรียญ', 'عملات'],
    jade: ['옥', 'jade', '玉', '玉', '玉', 'ngọc', 'jade', 'jade', 'jade', 'giok', 'หยก', 'يشم'],
    stone: ['신력석', 'power stones', '神力石', '神力石', '神力石', 'đá thần lực', 'pierres de pouvoir', 'piedras de poder', 'pedras de poder', 'batu kekuatan', 'หินพลัง', 'أحجار القوة'],
    ch10: ['{m}장 첫 클리어: 전설 조각 +10', 'Ch {m} cleared: Legend shards +10', '第{m}章首次通关：传说碎片 +10', '第{m}章首次通關：傳說碎片 +10', '第{m}章 初クリア：伝説のかけら +10', 'Lần đầu qua chương {m}: Mảnh huyền thoại +10', 'Chapitre {m} terminé : Fragments légendaires +10', 'Capítulo {m} superado: Fragmentos legendarios +10', 'Capítulo {m} concluído: Fragmentos lendários +10', 'Bab {m} selesai: Fragmen Legendaris +10', 'ผ่านบทที่ {m} ครั้งแรก: เศษตำนาน +10', 'إنهاء الفصل {m}: شظايا أسطورية +10'],
    nextAct: ['다음 막으로 넘어갔어요', 'Moved on to the next act', '已进入下一幕', '已進入下一幕', '次の幕へ進みました', 'Đã sang hồi tiếp theo', 'Acte suivant !', '¡Siguiente acto!', 'Próximo ato!', 'Lanjut ke babak berikutnya', 'ไปองก์ถัดไปแล้ว', 'انتقلت إلى الفصل التالي'] };
  const ftL = (k, o) => { const I = { ko: 0, en: 1, zh: 2, 'zh-CN': 2, 'zh-TW': 3, ja: 4, vi: 5, fr: 6, es: 7, pt: 8, 'pt-BR': 8, id: 9, th: 10, ar: 11 }[window.JZL || (window.IS_EN ? 'en' : 'ko')]; let s = (FTL[k] || [])[I == null ? 1 : I] || (FTL[k] || [])[1] || ''; for (const q in (o || {})) s = s.split('{' + q + '}').join(o[q]); return s; };
  function ftToast(t) { toast(t); try { const d = root.lastElementChild; if (d && d.classList.contains('toast')) { d.style.whiteSpace = 'pre-line'; d.style.width = 'max-content'; d.style.maxWidth = '86%'; d.style.textAlign = 'center'; d.style.lineHeight = '1.35'; } } catch (e) {} }   /* FT1-toast 긴 알림(10·20장 첫 클리어 둘 겹침)이 화면보다 넓어 양옆이 잘리던 것 → 줄바꿈·폭 제한 */
  /* FT1-act 막 끝(30장)을 이긴 뒤 다음 막(1→악몽, 악몽→3막, N막→N+1막)이 열려 있으면 로비 카드를 다음 막으로 한 번 넘김. 예전엔 지도에서 막을 직접 눌러야 해서 30장이 다시 나왔음. 이미 그렇게 꼬인 저장도 로비에서 한 번 자동으로 넘어감(막마다 한 번, S.ftAx) */
  function ftNextM(M, pch, st30, sel, done, openF) { if (done || !(pch >= 30) || !(st30 >= 1) || sel !== 30) return 0; const N = M === 1 ? 2 : M + 1; return N <= 10 && openF(N) ? N : 0; }
  function ftActTick() { try { const M = lobMode(), P = lobPCH(M), ST = lobST(M) || {}; S.ftAx = S.ftAx || {}; const N = ftNextM(M, P, +ST[30] || 0, S.sel, S.ftAx[M], n => n === 2 ? nmOpen() : actOpen(n)); if (!N) return; S.ftAx[M] = 1; if (N === 2) { S.mapNM = true; S.mapA3 = false; S.mapAct = 0; } else { S.mapNM = false; S.mapA3 = true; S.mapAct = N; } lobSel(); save(); renderLobby(); ftToast(ftL('nextAct')); try { window.kzStep && kzStep('ft_act', N, 'from' + M); } catch (e) {} } catch (e) {} }
  window.__ftNextM = ftNextM;  /* FT1-lob 첫 10분 로비 안내(12-03): 1장 첫 승리 뒤 로비에서 ① 장비 탭 ② 새 장비 ③ 착용 단추를 손가락으로 → ④ '2장 시작' 단추 반짝. 그날 하루 '내일 받을 것' 한 줄(출석 다음 날 보상·순찰 보상 쌓임). 단계 기록 ft_guide(착용)·ft_ch2(2장 시작)·ft_tmr. S.ftG: 1~4 진행, 9 끝 */
  function ft1Lob() { try {
    const L = document.getElementById('s-lobby'), on = L && L.classList.contains('on') && !meta.classList.contains('off'), mdl = document.getElementById('mdl');
    const fg = document.getElementById('ft1Fg'), hideF = () => { if (fg) fg.style.display = 'none'; };
    if (!S.ftG && (S.chap | 0) === 2 && (S.plays | 0) <= 2 && !(S.stars && S.stars[2])) { const it = S.inv.find(i => !Object.values(S.equip).includes(i.uid)); S.ftG = it ? 1 : 4; S.ftU = it ? it.uid : 0; S.ftDay = today(); S.ftT = Date.now(); save(); }
    if (on && !mdl) ftActTick();
    if (!S.ftG || S.ftG >= 9) { hideF(); ft1Tmr(on && !mdl); return; }
    if (!on) { hideF(); if (S.ftG >= 1 && meta.classList.contains('off') && window.JZB && JZB.G && JZB.G.ch === 2 && !JZB.G.ended) { S.ftG = 9; save(); try { window.kzStep && kzStep('ft_ch2', 2, Math.round((Date.now() - (S.ftT || Date.now())) / 1000) + 's'); } catch (e) {} } return; }
    const it = byUid(S.ftU); if (S.ftG < 4 && (!it || S.equip[it.slot] === it.uid)) { S.ftG = 4; save(); try { window.kzStep && kzStep('ft_guide', 1, Math.round((Date.now() - (S.ftT || Date.now())) / 1000) + 's'); } catch (e) {} }
    let tg = null, say = '';
    if (S.ftG < 4) { if (mdl) { tg = mdl.querySelector('[data-act="equip"][data-v="' + S.ftU + '"]'); say = ftL('tapEquip'); if (!tg) { hideF(); return; } }
      else if (tab === 'home') { tg = L.querySelector('.tabs [data-act="tab"][data-v="equip"]'); say = ftL('newGear'); } else if (tab !== 'equip') { hideF(); ft1Tmr(false); return; }   /* UI1-ft 안내 손가락은 모험·장비 탭에서만(상점·영웅·신력 탭까지 따라다니며 단추를 가리던 것) */
      else { tg = L.querySelector('.inv [data-act="item"][data-v="' + S.ftU + '"]'); say = ftL('tapGear'); } }
    else { if (mdl) { hideF(); return; } if (tab !== 'home') { if (tab !== 'equip') { hideF(); ft1Tmr(false); return; } /* UI1-ft2 */ tg = L.querySelector('.tabs [data-act="tab"][data-v="home"]'); say = ftL('toAdv'); } else { tg = L.querySelector('.startbtn'); /* META1-ft 단추 글자 '2장 시작'·손가락은 지금 고른 장이 1막 2장일 때만(1장 다시·지도에서 고른 장이면 원래 글자). 2장을 이미 깼거나 더 갔으면 안내 끝 */ if ((S.stars && S.stars[2]) || (S.chap | 0) > 2) { S.ftG = 9; save(); } if (S.ftG >= 9 || lobMode() !== 1 || (S.sel | 0) !== 2) { if (tg) { tg.classList.remove('ft1p'); const sp = tg.querySelector('span'); if (sp && sp.dataset.o0 != null) sp.textContent = sp.dataset.o0; } hideF(); ft1Tmr(true); return; } say = ftL('go2'); if (tg && !tg.classList.contains('ft1p')) { tg.classList.add('ft1p'); const sp = tg.querySelector('span'); if (sp) { if (sp.dataset.o0 == null) sp.dataset.o0 = sp.textContent; sp.textContent = ftL('btn2'); } } } ft1Tmr(true); }
    if (!tg || !tg.offsetParent) { hideF(); return; }
    let f = fg; if (!f) { f = document.createElement('div'); f.id = 'ft1Fg'; f.style.cssText = 'position:fixed;z-index:99995;pointer-events:none;transform:translate(-50%,0);text-align:center;font:900 15px var(--kz-fb);color:#fff;text-shadow:0 2px 3px #000'; f.innerHTML = '<div style="font-size:52px;filter:drop-shadow(0 3px 3px #000);animation:ft1h 0.9s ease-in-out infinite">👆</div><div class="t" style="background:rgba(20,16,40,.88);border:2px solid #ffe27a;border-radius:12px;padding:3px 10px;white-space:nowrap"></div>'; document.body.appendChild(f);
      if (!document.getElementById('ft1Css')) { const st = document.createElement('style'); st.id = 'ft1Css'; st.textContent = '@keyframes ft1h{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}.ft1p{animation:ft1pp 1s ease-in-out infinite}@keyframes ft1pp{0%,100%{box-shadow:0 0 0 0 rgba(255,226,122,0)}50%{box-shadow:0 0 0 8px rgba(255,226,122,.85),0 0 34px 10px rgba(255,200,80,.9);filter:brightness(1.25)}}'; document.head.appendChild(st); } }
    ui1Hand(); /* UI1-hand3 로비 안내 손가락이 보일 땐 다른 손가락 없음 */ window.__ft1Tg = tg; const r = tg.getBoundingClientRect(), up = r.bottom + 96 > innerHeight; f.style.display = 'flex'; f.style.flexDirection = up ? 'column-reverse' : 'column'; f.style.alignItems = 'center'; f.firstChild.firstChild.textContent = up ? '👇' : '👆'; f.style.left = Math.round(r.left + r.width / 2) + 'px'; f.style.top = Math.round(up ? r.top - 96 : r.bottom - 6) + 'px'; f.querySelector('.t').textContent = say; /* 화면 아래쪽 단추(탭)는 위에서 아래로 가리킴 */
  } catch (e) {} }
  function ft1Tmr(show) { try { let el = document.getElementById('ft1Tm'); const ok = show && S.ftG && S.ftDay === today() && tab === 'home'; if (!ok) { if (el) el.style.display = 'none'; return; }
    const R = (attModal && attModal.R) || [['coin', 1000], ['jade', 50], ['stone', 10], ['coin', 3000], ['jade', 100], ['stone', 30], ['jade', 300]], nx = (S.att | 0) + (S.attDay === today() ? 0 : 1), d = nx % 7, nm = ftL(R[d][0]);
    const txt = ftL('tmr', { d: d + 1, r: nm + ' ' + fmt(R[d][1]) });
    const host = document.querySelector('#s-lobby .pg.on .startwrap'); if (!host) return; if (!el || el.parentNode !== host) { if (el) el.remove(); el = document.createElement('div'); el.id = 'ft1Tm'; el.className = 'stroke-s'; el.style.cssText = 'position:absolute;left:50%;bottom:100%;transform:translate(-50%,-6px);white-space:nowrap;font:800 15px var(--kz-fb);color:#ffe9a8;background:rgba(10,10,30,.72);border:2px solid #ffd36b;border-radius:12px;padding:4px 12px;pointer-events:none'; if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; /* .startwrap 은 이미 absolute — 덮으면 단추가 위로 튐 */ host.appendChild(el); }
    el.textContent = txt; el.style.display = 'block'; if (!S.ftTm) { S.ftTm = 1; save(); try { window.kzStep && kzStep('ft_tmr', 1, 'att' + (d + 1)); } catch (e) {} }
  } catch (e) {} }
  { const st = document.createElement('style'); st.id = 'ft1Css0'; st.textContent = '#s-lobby .sidebtns.r .sb .rcb{right:auto!important;left:-30px!important}'; document.head.appendChild(st); }   /* FT1-rcb 오른쪽 줄 '스타트팩 N일' 표시가 화면 오른쪽 끝에서 잘리던 것 → 아이콘 왼쪽 위로 */
  setInterval(ft1Lob, 350);
  /*QW1-x2 결과 '2배 받기': 광고 없이 하루 10번 무료(예전 '광고 보고 2배'는 광고가 없는데 광고 글자만 있었음) */
  const QW_DBL_MAX = 10;
  const qwDblLeft = () => { if (S.dblD !== today()) { S.dblD = today(); S.dblN = 0; } return Math.max(0, QW_DBL_MAX - (S.dblN | 0)); };
  const qwDblBtn = () => { const L = qwDblLeft(); return L > 0 ? '<div class="btn p" data-act="adx2" id="adx2"><span>2배 받기</span><small>' + L + '/' + QW_DBL_MAX + '</small></div>' : '<div class="btn p dis" id="adx2"><span>오늘 2배 끝</span></div>'; };
  /*QW1-rv 평점 요청(구글 인앱 리뷰). 앱 새 껍데기(시작 주소에 apprv=1)에서만. 좋은 순간(10·20·30…장 첫 승리, 5장 이후 첫 별 3) 결과에서 '확인'을 누를 때 한 번.
    계정당 60일에 1번, 최근 3판 중 2판 이상 지면 안 함. 질문·평가 단추 없음(구글 정책). 웹·원스토어는 아무것도 안 함. 긴급 끔: ?norv=1 */
  const QW_RV = { pend: '', gap: 60 * 864e5 };
  try { if (/(^|[?&])apprv=1/.test(location.search)) sessionStorage.setItem('kz_apprv', '1'); if (/(^|[?&])norv=1/.test(location.search)) sessionStorage.setItem('kz_norv', '1'); } catch (e) {}
  const qwRvApp = () => { try { return sessionStorage.getItem('kz_apprv') === '1' && sessionStorage.getItem('kz_norv') !== '1' && (typeof isApp === 'function' ? isApp() : true); } catch (e) { return false; } };
  const qwRvMark = (win, first, first3, ch) => { const h = (S.rvH || []).concat(win ? 1 : 0).slice(-3); S.rvH = h; QW_RV.pend = ''; if (!win || !ch) return; if (first && ch >= 10 && ch % 10 === 0) QW_RV.pend = 'ch' + ch; else if (first3 && ch >= 5) QW_RV.pend = 'star3'; };
  const qwRvFire = () => { try { const why = QW_RV.pend; QW_RV.pend = ''; if (!why || !qwRvApp()) return; const h = S.rvH || [], lose = h.filter(x => !x).length; let ls = 0; try { ls = +localStorage.getItem('kz_rvAt') || 0; } catch (e) {} const last = Math.max(+S.rvAt || 0, ls); if (lose >= 2 || Date.now() - last < QW_RV.gap) return; S.rvAt = Date.now(); S.rvN = (S.rvN | 0) + 1; save(); try { localStorage.setItem('kz_rvAt', String(S.rvAt)); } catch (e) {} try { window.kzStep && kzStep('rv_ask', 0, why); } catch (e) {} window.__qwRvLast = why; location.href = 'intent://review#Intent;scheme=kzreview;package=com.hankukin.kzombi;end'; } catch (e) { console.warn(e); } };
  window.KZ_RV = { st: () => ({ pend: QW_RV.pend, app: qwRvApp(), at: S.rvAt || 0, h: S.rvH || [] }) };
  function onEnd(r) {
    if (S.ocFirst && !(r && r.mode && r.mode !== 'adventure')) { /* OC1-end 첫 판 뒤에 오프닝 */ /* META1-op 진 판 뒤엔 이야기 안 띄움(이긴 판 뒤로 미룸 — 예전엔 진 판도 결과보다 이야기가 먼저). 이긴 판은 결과 화면 먼저, '확인' 때 이야기 → 로비 */ if (r && r.win) { S.ocFirst = 0; S.opPend = 1; save(); } }
    if (r && r.mdk) { try { mdEnd(r); } catch (e) { console.warn(e); meta.classList.remove('off'); } return; }   /* MD1-end */
    if (r && r.mode === 'dungeon') { try { dgEnd(r); } catch (e) { console.warn(e); meta.classList.remove('off'); } return; }
    if (r && r.mode === 'arena') { try { arEnd(r); } catch (e) { console.warn(e); meta.classList.remove('off'); } return; }
    try { if (lastWB && r && r.mode === 'boss') { wbRecord(lastWB, Math.round(r.bossDmg || 0)); } } catch (e) { console.warn(e); } lastWB = null;
    try { xOnEnd(r || {}); } catch (e) { console.warn(e); }
    try { runSync(r); } catch (e) { console.warn(e); }
    try { if (arguments[0] && arguments[0].mode && arguments[0].mode !== 'adventure') { const r0 = arguments[0]; S.modeBest = S.modeBest || {}; const key = r0.mode + r0.chapter, val = r0.mode === 'endless' ? r0.wave + '밤' : r0.mode === 'boss' ? fmt(r0.bossDmg || 0) : r0.mode === 'challenge' ? '★' + (r0.stars || 0) : (r0.win ? '완료' : '실패'); S.modeBest[key] = val; } } catch (e) {}
    r = r || {};
    meta.classList.remove('off');
    try { window.JZB && window.JZB.hide && window.JZB.hide(); } catch (e) {}
    try { const LA = window.__kzLastA; if (r.sg && (!r.mode || r.mode === 'adventure') && LA && (r.chapter | 0) === LA.ch && !(r.act | 0) && !r.nightmare && (LA.act || LA.nm)) { r.act = LA.act; r.nightmare = LA.nm; } } catch (e) {} /* META4-sgb 새 전투(sg)는 결과를 act 0·nightmare false 로 돌려줌 → 시작한 막으로 되돌림(10막 30장이 1막 30장으로 셈 되는 것 막기) */ const RAN = r.act | 0, A3r = RAN >= 3, n = r.chapter || lastCh, C = A3r ? actChapters(RAN) : chapters(), c = C[n - 1] || C[0], waves = r.waves || c.waves, wave = Math.min(r.wave || 0, waves);
    const win = !!r.win, NMr = !!r.nightmare;
    { const ckey = (r.nightmare ? 'n' : 'c') + (r.chapter || lastCh); if (win) S.loseSt = null; else { S.loseSt = S.loseSt && S.loseSt.k === ckey ? { k: ckey, n: S.loseSt.n + 1 } : { k: ckey, n: 1 }; if (S.loseSt.n >= 2 && S.growAsk !== today()) { S.growAsk = today(); S.growPend = 1; /*ECO2-lose 신궁 권유 대신 무료로 강해지는 방법*/   /* BF3 신화 활 창: 결과 화면을 가리지 않게 로비 복귀 때 */ } } }   /* 같은 장 2연패: 신화 활 제안(하루 1번) */ if (!S.nm) S.nm = { chap: 1, stars: {}, best: {}, first: {} }; if (!S.a3) S.a3 = { chap: 1, stars: {}, best: {}, first: {} }; const wasA3 = a3Open(), wasNext = A3r && RAN < 10 ? actOpen(RAN + 1) : true;
    const STb = A3r ? actSt(RAN).stars : NMr ? S.nm.stars : S.stars, BSb = A3r ? actSt(RAN).best : NMr ? S.nm.best : S.best, wasOpen = nmOpen();
    const S3c = A3r && RAN >= 4 && (!r.mode || r.mode === 'adventure') ? (() => { const q = r.st3 || {}, ok2 = win && (q.shr == null ? (r.php || 0) > 0 : q.shr >= 0.7), lim = (q.bl > 0 ? q.bl : 16) /* AD5 */, ok3 = win && !q.rez && (q.pMin == null ? 0 : q.pMin) >= 0.85 && (q.bk == null || q.bk <= lim); return { c: [win, ok2, ok3], bits: (win ? 1 : 0) | (ok2 ? 2 : 0) | (ok3 ? 4 : 0), lim }; })() : null;   /* AD4 별 3개 도전(4~10막): 별1 승리, 별2 사당 체력 70% 이상, 별3 부활 없이 처용 체력 85% 아래로 안 떨어지고 우두머리를 나온 뒤 16초 안에 처치. 조건별로 모임 */
    const stars = win ? (wave >= waves ? 3 : 2) : 0;   /* META1-st 진 판은 별 0(예전: 버틴 밤만큼 별 1~2 → 다음 접속 때 UG1-fix 가 '별 있음 = 깬 장'으로 보고 다음 장을 열어 버림). 버틴 밤은 best 에 그대로 */
    if (!S3c) { if (stars > (STb[n] || 0)) STb[n] = stars; }
    const S3w = S3c ? (() => { const X = actSt(RAN), SB = X.sb = X.sb || {}, had = SB[n] != null ? SB[n] : ((STb[n] || 0) >= 3 ? 7 : (STb[n] || 0) >= 1 ? 1 : 0), nb = had | S3c.bits, cnt = ((nb & 1) ? 1 : 0) + ((nb & 2) ? 1 : 0) + ((nb & 4) ? 1 : 0), first3 = !(had & 4) && (nb & 4); SB[n] = nb; if (cnt > (STb[n] || 0)) STb[n] = cnt; return { cnt, first3 }; })() : null;   /* AD4 별 저장(조건별 모음) */
    if (wave > (BSb[n] || 0)) BSb[n] = wave;
    const unlocked = A3r ? (win && n === actSt(RAN).chap && actSt(RAN).chap < C.length) : NMr ? (win && n === S.nm.chap && S.nm.chap < C.length) : (win && n === S.chap && S.chap < C.length);
    if (unlocked) { if (A3r) actSt(RAN).chap++; else if (NMr) S.nm.chap++; else S.chap++; S.sel = A3r ? actSt(RAN).chap : NMr ? S.nm.chap : S.chap; S.selM = A3r ? RAN : NMr ? 2 : 1; }   /* UG1-next 3막·악몽도 다음 장으로 */
    { const lg = unlocked && n % 2 === 0 ? 1 : 0; /*ECO1-new 새 장 2장에 1*/ if (lg) { S.lsh = (S.lsh || 0) + lg; setTimeout(() => { try { toast(TT('새 장 첫 클리어: 전설 조각 +1', 'New chapter cleared: Legend shard +1')); } catch (e) {} }, 2200); } try { msCheck(); } catch (e) {} setTimeout(() => { try { rkPost(true); } catch (e) {} }, 2500); }
    const nmFirst = NMr && win && !S.nm.first[n] ? 100 + 10 * n : 0; if (nmFirst) S.nm.first[n] = 1; const a3First = A3r && win && !actSt(RAN).first[n] ? 150 + 10 * (n + 30 * (RAN - 3)) : 0; if (a3First) actSt(RAN).first[n] = 1;
    if (A3r && win && !wasNext && actOpen(RAN + 1)) setTimeout(() => { try { modal('<h3 class="stroke" style="color:' + actCol(RAN + 1) + '">' + actTT(RAN + 1) + TT(' 열림!', ' is open!') + '</h3><div style="display:flex;gap:6px;margin:4px 0 10px">' + [1, 2, 3].map(k => '<img src="img/story/act' + RAN + '_end' + k + '.jpg" style="width:33%;border-radius:10px" onerror="this.remove()">').join('') + '</div>' + (window.JZD && window.JZD.ACT_END && window.JZD.ACT_END[RAN] ? '<p style="text-align:center;color:#ffe3a3;font-weight:700">' + TT(window.JZD.ACT_END[RAN][0], window.JZD.ACT_END[RAN][1]) + '</p>' : '') + '<p style="text-align:center">' + TT('지도 위 「' + (RAN + 1) + '막」을 눌러 떠나세요.', 'Tap "Act ' + (RAN + 1) + '" on the map to continue.') + '</p>'); } catch (e) {} }, 2600);   /* 다음 막 열림 */
    if (A3r && RAN === 10 && n === 30 && win && a3First && (!r.mode || r.mode === 'adventure')) { S.endPend = 1; } /* META4-end 300장 첫 승리 → 결과 '확인' 뒤 게임 엔딩 */ if (NMr && win && !wasA3 && a3Open()) setTimeout(() => { try { modal('<h3 class="stroke" style="color:#6ad0ff">' + TT('3막 · 바다 너머로 열림!', 'Act 3 · Beyond the Sea is open!') + '</h3><p style="text-align:center">' + TT('몽마가 남긴 검은 나침반이 바다 너머 서쪽을 가리킨다. 지도 위 「3막」을 눌러 출항하세요.', 'The black compass left by the Lord of Nightmares points west across the sea. Tap "Act 3" on the map to set sail.') + '</p>'); } catch (e) {} }, 2600);
    if (!NMr && win && n === C.length && !S.seenEnd1 && (!r.mode || r.mode === 'adventure') /*MODE-e1*/) { S.seenEnd1 = 1; setTimeout(() => { try { storyCuts(END_CUTS, i => 'end' + (i + 1), null); } catch (e) {} }, 1500); }
    const act2 = !NMr && !wasOpen && nmOpen(), nmTitle = NMr && win && n === 30 && !S.title; if (nmTitle) S.title = '악몽을 넘은 자';
    const cuRec = 341 + 2.9 * (30 * (RAN - 1) + n - 91), cuK = A3r && RAN >= 4 && (!r.mode || r.mode === 'adventure') ? 1 + 2 * Math.min(1, Math.max(0, (cuRec - (S.lv | 0)) / (0.5 * cuRec))) : 1, nR = cuK > 1 ? Math.max(n, 15 + (n - 1) * 15 / 29) : n;   /* AD2 따라잡기: 4~10막에서 영웅 레벨이 그 장 권장(하루 1시간 계정 약 341+2.9x(통산장-91))보다 낮으면 경험치·엽전 최대 x3, 또 앞 장 보상을 장 번호 1 대신 15부터 셈(4막 1장 반복 보상이 3막 30장보다 훨씬 적던 것). 권장 이상 계정은 그대로 */
    const lp = win || (r.mode && r.mode !== 'adventure') ? 1 : Math.max(0, Math.min(1, (+r.time || 0) / Math.max(60, (r.st3 && r.st3.durT > 0 ? r.st3.durT : waves * 60)), wave / Math.max(1, waves)));   /* UG1-lp 포기·패배: 버틴 시간·도달 밤 비례(5초 포기 = 거의 0) */
    const tk = Math.min(2.4, Math.max(1, +r.tierK || 1)) * (A3r ? 2.5 + 0.5 * (RAN - 3) : NMr ? 2 : 1), gold = Math.round(((r.gold || 0) * lp + (win ? 400 : 150 * lp) * nR * cuK + (r.kills || 0) * 2) * tk * lvMul('gold')); /* UG1-lpg */ /* LIVE1-x2g */   /* 판 등급만큼 보상도 */
    const exp = Math.round((win ? 90 : 40 * lp) * nR * tk * cuK * lvMul('exp') * Math.min(3, Math.max(1, +r.xpK || 1))); /*MODE-xp*/ /* UG1-lpe */ /* LIVE1-x2e */
    const stone = win ? 3 + Math.round(n * 1.4) : Math.floor(n * lp * 1.4); /* UG1-lps */   /* PACE12: 판 신력석 -30%(시간형으로 이동) */
    ITEM_SRC = (NMr && !A3r ? '악몽 ' : '') + (A3r ? 30 * (RAN - 1) + n : n) + '장 우두머리 처치'; ITEM_CH = A3r ? 30 * (RAN - 1) + n : NMr ? 30 + n : n; const capD = maxG(ITEM_CH), drop = win ? mkItem(rnd(SLOTS).id, rareUp(Math.min(capD, (g9 => g9 + (Math.random() < 0.3 && g9 + 1 <= 3 ? 1 : 0))(rollGrade(Math.max(0, capD - 3), capD))), ITEM_CH, 'box')) /*ECO1-box 바닥 문-3, 한 단계 올림은 영웅까지*/ : null; ITEM_CH = 0; rareShow(drop);   /* 우두머리 상자: 그 장 문(GATE)을 넘지 않음, 확률만 조금 높음 */ ITEM_SRC = '';
    const ob = r.objective || null, obK = (A3r ? 'a' + RAN + '-' : NMr ? 'n' : 'c') + n, obRep = !!(S.obF && S.obF[obK]), obJade = ob && ob.ok ? (obRep ? Math.round((20 + 5 * n) * 0.15) : 20 + 5 * n) : 0; if (ob && ob.ok) { S.obF = S.obF || {}; S.obF[obK] = 1; }   /*ECO1-ob 그 장 첫 성공만 전액, 다시 하면 15%*/
    const rw = { gold, exp, stone, drop, jade: (win && unlocked ? 50 : 0) + obJade + nmFirst + a3First, dbl: false };
    S.gold += gold; S.stone += stone; S.jade += rw.jade; if (drop) S.inv.push(drop);
    /* SUR1-meta 깜짝 재미 보상: 보물 도깨비 전설 조각, 운명의 부적(보물 지킴이) 승리 때 장비 상자 하나 더(50%) */ try { const SU = r.sur; if (SU && (!r.mode || r.mode === 'adventure')) { if (SU.lsh > 0) { const n5 = Math.min(3, SU.lsh | 0); S.lsh = (S.lsh || 0) + n5; setTimeout(() => { try { toast(TT('보물 도깨비 보상: 전설 조각 +', 'Treasure goblin: Legend shard +') + n5); } catch (e) {} }, 2600); } if (SU.box && win && Math.random() < (+SU.boxP || 0.5)) { ITEM_SRC = TT('운명의 부적', 'Charm of Fate'); ITEM_CH = A3r ? 30 * (RAN - 1) + n : NMr ? 30 + n : n; const d5 = mkItem(rnd(SLOTS).id, rareUp(Math.min(capD, rollGrade(Math.max(0, capD - 2), capD) + (Math.random() < 0.3 ? 1 : 0)), ITEM_CH, 'box')); /* SUR1-box2 */ ITEM_CH = 0; ITEM_SRC = ''; if (d5) { S.inv.push(d5); setTimeout(() => { try { toast(TT('운명의 부적: 장비 상자 하나 더!', 'Charm of Fate: one more gear chest!')); } catch (e) {} }, 3200); } } } } catch (e) { console.warn(e); }
    const S3r = S3w ? (() => { const got = []; if (S3w.first3) { rw.jade += 20; S.jade += 20; S.lsh = (S.lsh || 0) + 1; S.st3n = (S.st3n || 0) + 1; got.push(TT('별 3개! 옥 +20 · 전설 조각 +1', '3 stars! Jade +20 · Legend shard +1')); if (S.st3n % 30 === 0) { const tl = ['별을 모은 자', '별빛 수호자', '별의 주인', '은하의 처용'][Math.min(3, S.st3n / 30 - 1)]; S.title = tl; got.push(TT('칭호 획득: ', 'Title: ') + tl); } } const X = actSt(RAN), tot = Object.values(X.stars || {}).reduce((s, v) => s + (+v || 0), 0), MG = X.stM = X.stM || {}; [[30, 100, 0, 0], [60, 200, 2, 0], [90, 300, 3, 1]].forEach(([m, j, sh, bx]) => { if (tot >= m && !MG[m]) { MG[m] = 1; S.jade += j; S.lsh = (S.lsh || 0) + sh; if (bx) S.lbox = (S.lbox || 0) + bx; got.push(TT(RAN + '막 별 ' + m + '개 보상: 옥 +' + j + (sh ? ' · 전설 조각 +' + sh : '') + (bx ? ' · 전설 장비 선택 상자 +1' : ''), 'Act ' + RAN + ' ' + m + ' stars: Jade +' + j + (sh ? ' · Legend shard +' + sh : '') + (bx ? ' · Legendary gear chest +1' : ''))); } }); if (got.length) setTimeout(() => { try { got.forEach((g, i) => setTimeout(() => toast(g), i * 1600)); } catch (e) {} }, 1200); return { tot }; })() : null;   /* AD4 별 보상: 장 별 3 처음 = 옥 20·전설 조각 1·칭호 진행(별3 장 30개마다), 막별 별 30/60/90 = 옥 100/200/300·조각 0/2/3·90은 전설 상자 */
    if (win && ((r.nemBox | 0) > 0 || (n === 30 && !NMr))) { ITEM_SRC = '숙적 보상 상자'; ITEM_CH = A3r ? 30 * (RAN - 1) + n : NMr ? 30 + n : n; const capN = maxG(ITEM_CH); for (let k = 0; k < Math.max(1, r.nemBox | 0); k++) { const nb = mkItem(rnd(SLOTS).id, rareUp(rollGrade(Math.max(0, capN - 1), capN), ITEM_CH, 'nem')); S.inv.push(nb); rareShow(nb); rw.nemDrop = nb; } ITEM_CH = 0; ITEM_SRC = ''; }   /* 숙적(14·22장 퇴장, 30장 처치) 장비 상자: 가끔 확률 nem */
    const lvUp = addExp(exp); save();
    lastRw = rw;
    try { qwRvMark(win, unlocked, !!(S3w && S3w.first3), A3r ? 30 * (RAN - 1) + n : NMr ? 0 : n); } catch (e) {} /*QW1-rvm*/ window.__kzWinR = win && (!r.mode || r.mode === 'adventure') ? 1 : 0; /* META2-win 별점 창은 이긴 모험 판 확인 뒤에만 */
    const d = r.dmg || {}, tot = Math.max(1, (d.skill || 0) + (d.hero || 0) + (d.building || 0) + (d.player || 0));
    const rows = [['skill', '신력', 'tPower', '#9a4ef0', 'linear-gradient(90deg,#b070ff,#6a20c0)'], ['hero', '영웅', 'tComp', '#2b9520', 'linear-gradient(90deg,#9df27a,#2b9520)'], ['building', '건물', 'skGun', '#1d62c9', 'linear-gradient(90deg,#7fd0ff,#1d62c9)'], ['player', '처용', 'bow', '#c0301b', 'linear-gradient(90deg,#ffb02a,#e0401b)']];
    const el = $('#s-result'); el.className = 'm-scr ' + (win ? '' : 'lose');
    el.innerHTML = '<div class="rays"></div><div class="rtitle"><span>' + (win ? '승리' : '패배') + '</span></div>' +
      '<div class="rsub stroke-s">' + (A3r ? '<span style="color:' + actCol(RAN) + '">' + TT(RAN + '막', 'Act ' + RAN) + '</span> ' + (30 * (RAN - 1) + n) : (NMr ? '<span style="color:#ff7a6a">악몽</span> ' : '챕터 ') + n) + ' · ' + c.name + (unlocked ? ' · 다음 챕터 열림!' : '') + (nmFirst || a3First ? ' · 첫 클리어 옥 +' + (nmFirst || a3First) : '') + '</div>' +
      (S3c ? '<div class="rst3" style="margin:2px auto 0;max-width:600px;font-size:var(--fs-tag);line-height:1.3">' + [[TT('승리', 'Win')], [TT('사당 체력 70% 이상 지킴', 'Keep shrine HP at 70% or more')], [TT('처용 부활 없이 체력 85% 위 유지 + 우두머리 ' + S3c.lim + '초 안 처치', 'No revive, Cheoyong HP above 85%, boss down within ' + S3c.lim + 's') /* AD5 문구 */]].map((x, i) => '<div class="stroke-s" style="display:flex;gap:8px;align-items:center;color:' + (S3c.c[i] ? '#ffe27a' : 'rgba(255,255,255,.55)') + '"><b style="font-size:var(--fs-tag);color:' + (S3c.c[i] ? '#ffd23a' : '#777') + '">★</b><span>' + x[0] + '</span>' + (x[1] ? '<span>' + x[1] + '</span>' : '') + '<span style="margin-left:auto">' + (S3c.c[i] ? TT('달성', 'Done') : TT('미달성', 'Not yet')) + '</span></div>').join('') + (S3w ? '<div class="stroke-s" style="text-align:center;font-size:var(--fs-tag);color:#cdd6ff">' + TT('이 장 별 ', 'Stars here ') + S3w.cnt + '/3' + (S3r ? TT(' · 막 별 ', ' · Act stars ') + S3r.tot + '/90' : '') + '</div>' : '') + '</div>' : '') +   /* AD4 결과 별 조건 3줄 */
      (ob ? '<div class="robj stroke-s ' + (ob.ok ? 'ok' : 'no') + '">목표 · ' + String(ob.name || '').replace(/[<>&]/g, '') + ' — ' + (ob.ok ? '달성! 옥 +' + obJade : '실패') + '</div>' : '') +
      '<div class="rinfo"><div class="stat stroke-s">밤 ' + wave + '/' + waves + '</div><div class="stat stroke-s">물리친 좀비 ' + fmt(r.kills || 0) + '</div><div class="stat stroke-s">' + Math.floor((r.time || 0) / 60) + '분 ' + ((r.time || 0) % 60) + '초</div></div>' +
      (!win && (!r.mode || r.mode === 'adventure') && ((S.loseSt && S.loseSt.n >= 3 && A3r && RAN >= 4 && window.JZD && JZD.isGate && JZD.isGate(RAN, n)) || S.growPend /* META1-gr ECO2 '이렇게 강해지세요'를 로비 창 대신 결과 화면 안에 */) ? '<div style="text-align:center;margin:6px 0"><b class="stroke-s" style="color:#ffd36b">' + TT("이렇게 강해지세요", "Get stronger like this") + '</b><div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap;justify-content:center"><div class="btn b" data-act="tab" data-v="comp" style="min-width:150px"><span>' + TT("영웅 키우기", "Train heroes") + '</span></div><div class="btn b" data-act="tab" data-v="equip" style="min-width:150px"><span>' + TT("장비 강화", "Upgrade gear") + '</span></div><div class="btn b" data-act="map" style="min-width:150px"><span>' + TT("지난 장 다시 하기", "Replay earlier stages") + '</span></div></div></div>' : '') + '<div class="dmg box"><h4 class="stroke-s">피해 비율</h4>' + rows.map(([k, nm, i, bg, grad]) => { const p = Math.round((d[k] || 0) / tot * 100); return '<div class="drow"><div class="ic2" style="background:' + bg + '">' + ic(i) + '</div><div class="nm stroke-s">' + nm + '</div><div class="bar"><i data-w="' + p + '" style="background:' + grad + '"></i></div><div class="pc stroke-s">' + p + '%</div></div>'; }).join('') +
      '<div style="text-align:center;font-size:var(--fs-tag);color:#cdd6ff;margin-top:6px">전체 피해 ' + fmt(tot) + '</div></div>' +
      '<div class="rew box"><h4 class="stroke-s">보상' + (lvUp ? ' · <span style="color:#7df06a">레벨 올라감! ' + S.lv + '</span>' : '') + '</h4><div class="rewl" id="rewl">' + rewHtml(rw) + '</div>' + '<div class="rx2w">' + qwDblBtn() + '</div>' /* META3-x2b 보상 숫자 바로 아래 */ + (!win ? loseHintHtml(r.hint) : '') + (() => { if (win || (r.mode && r.mode !== 'adventure') || !S.loseSt) return ''; const L = S.loseSt.n, gt = A3r && RAN >= 4 && window.JZD && JZD.isGate && JZD.isGate(RAN, n); let h = ''; if (gt ? L >= 5 : L >= 3) h += '<div class="stroke-s" style="text-align:center;font-size:var(--fs-tag);color:#ffe27a;margin-top:6px">' + (!gt && L >= 7 ? TT("수호신의 가호 · 다음 도전 적 -35%", "Guardian's Blessing · next try enemies -35%") : !gt && L >= 5 ? TT("수호신의 가호 · 다음 도전 적 -20%", "Guardian's Blessing · next try enemies -20%") : TT("수호신의 가호 · 다음 도전 적 -10%", "Guardian's Blessing · next try enemies -10%")) + '</div>'; return h; })() + '</div>' +
      '<div class="rbtns">' + /*QW1-x2*/ /* META3-x2 '2배 받기'는 보상 칸 안으로(밤 기술 줄·처용무 자리와 겹치는 아래 단추 줄에서 뺌 — FUN6 연타가 눌렀음) */ (!win && (!r.mode || r.mode === 'adventure') ? '<div class="btn r" data-act="retryGo" data-v="' + n + '"><span>' + TT('다시 도전', 'Retry') + '</span></div>' : '') + '<div class="btn y" data-act="rok"><span>확인</span></div></div>';   /* RT3 다시 도전 */
    try { const r3 = el.querySelector('.rst3'); if (r3) { el.classList.add('has3'); const o3 = el.querySelector('.robj'); if (o3) { r3.appendChild(o3); el.classList.add('has3o'); } } } catch (e) {} /*SM1-r3 별 3줄은 제목 아래 칸으로(CSS)*/
    ui4Result(el, win); /* UI4-res */
    show('s-result'); music('bgm_lobby'); try { if (!document.getElementById('meta3Css')) { const st3 = document.createElement('style'); st3.id = 'meta3Css'; st3.textContent = "#s-result .rx2w{display:flex;justify-content:center;margin-top:10px}#s-result .rx2w .btn{width:auto;min-width:230px;max-width:100%;height:64px;flex-direction:row;gap:12px;padding:0 24px;font-size:var(--fs-sub)}#s-result .rx2w .btn span{white-space:nowrap}#s-result .rx2w .btn small{font-size:var(--fs-tag);font-weight:700;white-space:nowrap}#s-result .rlock .btn{opacity:.4;filter:grayscale(.75)}"; document.head.appendChild(st3); } for (const rb0 of el.querySelectorAll('.rbtns,.rx2w')) { rb0.style.pointerEvents = 'none'; rb0.classList.add('rlock'); setTimeout(() => { rb0.style.pointerEvents = ''; rb0.classList.remove('rlock'); }, 1200); } } catch (e) {} /* META1-tap META3-lock 결과 단추(아래 줄 + 보상 칸 '2배 받기')는 뜬 뒤 1.2초 흐림·안 눌림(예전 0.8초·안 보임) */ /* META1-tap 결과 단추 0.8초 누름 막기(밤 중 누르던 손가락이 '확인'·'다시 도전'에 바로 닿던 것) */
    /* QA1-fit 결과 화면 맞춤: 별 3줄 칸이 있으면 부제를 한 줄로 줄임 / 단추 글이 넘치면 글자 줄임 / 보상 칸이 단추와 겹치면 피해 비율 칸을 좁히고 보상 칸을 올림 */
    { const qaFit = () => { try { if (!el.classList.contains('on')) return; const rs = el.querySelector('.rsub'); if (rs && el.classList.contains('has3')) { rs.style.whiteSpace = 'nowrap'; rs.style.paddingLeft = rs.style.paddingRight = '14px'; let f = 30; rs.style.fontSize = f + 'px'; while (f > 15 && rs.scrollWidth > rs.clientWidth + 1) { f--; rs.style.fontSize = f + 'px'; } }
      for (const b of el.querySelectorAll('.rbtns .btn,.rx2w .btn')) { /* META3-fit */ const ts = [...b.querySelectorAll('span,small')]; let g = 0; while (g++ < 16 && (b.scrollHeight > b.clientHeight + 1 || ts.some(t => t.scrollWidth > b.clientWidth))) for (const t of ts) t.style.fontSize = Math.max(12, parseFloat(getComputedStyle(t).fontSize) - 1) + 'px'; }
      const rw = el.querySelector('.rew'), rb = el.querySelector('.rbtns'), dm = el.querySelector('.dmg'); if (rw && rb && dm && rw.offsetTop + rw.offsetHeight > rb.offsetTop - 6) { el.classList.add('qa1t'); const t0 = rw.offsetTop, t1 = Math.min(t0, dm.offsetTop + dm.offsetHeight + 8); rw.style.top = t1 + 'px'; const ov = rw.offsetTop + rw.offsetHeight - (rb.offsetTop - 6); if (ov > 0) rb.style.bottom = Math.max(14, 90 - ov) + 'px'; } } catch (e) {} };
      qaFit(); setTimeout(qaFit, 150); setTimeout(qaFit, 800); }
    if (act2) setTimeout(() => modal('<div class="act2"><div class="a2t stroke">2막 열림</div><h3 class="stroke" style="color:#ff6a5a">악몽의 조선</h3><p>역신을 물리쳤지만 조선의 밤은 끝나지 않았다. 더 강한 좀비와 역병이 몰려온다.</p><p>지도에서 <b>악몽</b>을 눌러 2막에 도전하세요. 신화 장비와 칭호가 기다려요.</p><div class="row"><div class="btn r" data-act="map">악몽 지도로</div></div></div>'), 900);
    if (nmTitle) setTimeout(() => modal('<h3 class="stroke" style="color:#ffd36b">칭호 획득!</h3><p style="text-align:center;font-size:var(--fs-body);color:#ff7a6a">악몽을 넘은 자</p><p style="text-align:center">프로필에 칭호가 새겨졌어요.</p>'), 900);
    setTimeout(() => el.querySelectorAll('.drow .bar i').forEach(i => { i.style.width = i.dataset.w + '%'; }), 120);
  }
  let lastRw = null;
  function rewHtml(rw) {
    const m = rw.dbl ? 2 : 1;
    const box = (i, v, g) => '<div class="rw" style="border-color:' + GR[g].c + ';background:rgba(0,0,0,.4)">' + ic(i) + '<b class="stroke-s">' + fmt(v) + '</b></div>';
    return box('coin', rw.gold * m, 4) + box('stone', rw.stone * m, 3) + '<div class="rw" style="border-color:#7df06a;background:rgba(0,0,0,.4);font-size:var(--fs-sub);flex-direction:column"><span class="stroke-s" style="color:#7df06a">경험</span><b class="stroke-s" style="position:static">' + fmt(rw.exp) + '</b></div>' +
      (rw.jade ? box('jade', rw.jade, 4) : '') +
      (rw.drop ? '<div class="rw rwdrop g' + rw.drop.g + '" style="--gc:' + GR[rw.drop.g].c + '">' + itemImg(rw.drop) + '<b class="stroke-s" style="font-size:var(--fs-tag);left:4px;right:4px;text-align:center">' + itemName(rw.drop) + '</b></div><div class="rwsrc stroke-s">새 장비 <b style="color:' + GR[rw.drop.g].c + '">' + GR[rw.drop.g].n + ' ' + itemName(rw.drop) + '</b> · 입수: ' + (rw.drop.src || '전투 보상') + '</div>' : '');
  }

  /* ---------------- 모달들 ---------------- */
  const JZI_MAP = { hat: 'h_jeonrip', robe: 'r_dujeong', arm: 'g_gauntlet', shoes: 's_mituri', norigae: 'a_tiger' };
  const jziId = it => it.slot === 'weapon' ? 'w_' + (it.w || 'bow') : JZI_MAP[it.slot];
  /* 등급별 특수 효과 목록: [필요 등급, 설명, 열림 여부] */
  function itemFx(it) { const J = window.JZI && JZI.ITEMS[jziId(it)]; if (!J) return []; const gq = it.g === 5 ? 4 : it.g >= 6 ? 5 : it.g; return [3, 4, 5].map(g => [g, J.fx[g][1], gq >= g]); }
  function fxHtml(it) { const GN = ['일반', '우수', '희귀', '영웅', '전설', '신화']; return itemFx(it).map(f => '<p style="font-size:var(--fs-tag);margin:2px 0;color:' + (f[2] ? '#ffe27a' : 'rgba(255,255,255,.45)') + '">' + (f[2] ? '★ ' : '잠김 ') + GN[f[0]] + ': ' + f[1] + '</p>').join(''); }
  let IUP = false;
  function itemModal(uid) {
    eqx(); const it = byUid(uid); if (!it) return; if (it.nw) { it.nw = 0; save(); try { renderLobby(); } catch (e) {} }
    const s = SLOT[it.slot], cur = byUid(S.equip[it.slot]), eq = cur && cur.uid === it.uid, c = upCost(it), cap = LV_CAP(it);
    const stN = s.st === 'atk' ? '공격력' : '체력', v0 = itemVal(it), v1 = it.lv < cap ? itemVal(Object.assign({}, it, { lv: it.lv + 1 })) : v0, q = it.q || 100;
    const canUp = it.lv < cap && S.gold >= c.gold && (S.ore || 0) >= c.ore;
    const sgn = x => (x >= 0 ? '+' : '') + x;
    const cmp = eq ? '' : (() => { const a = stats(), b = powerWith(it), dp = Math.round(b.power - a.power), da = a.atk ? Math.round((b.atk / a.atk - 1) * 1000) / 10 : 0, dh = a.hp ? Math.round((b.hp / a.hp - 1) * 1000) / 10 : 0;
      return '<div class="gd-cmp"><div class="gd-cp"><span>전투력</span><b>' + fmt(Math.round(a.power)) + '</b><i>→</i><b class="' + (dp >= 0 ? 'up' : 'dn') + '">' + fmt(Math.round(b.power)) + '</b><em class="' + (dp >= 0 ? 'up' : 'dn') + '">' + (dp >= 0 ? '▲ ' : '▼ ') + fmt(Math.abs(dp)) + '</em></div>' +
        '<div class="gd-cs"><span>공격력 <b class="' + (da >= 0 ? 'up' : 'dn') + '">' + sgn(da) + '%</b></span><span>체력 <b class="' + (dh >= 0 ? 'up' : 'dn') + '">' + sgn(dh) + '%</b></span><span class="gd-cur">' + (cur ? '지금 착용 · ' + itemName(cur) + ' Lv' + cur.lv : '빈 칸') + '</span></div></div>'; })();
    const af = (it.af || []).map(([k, v]) => '<div class="gd-af"><span>' + AFX[k][0] + '</span><b>+' + v + AFX[k][3] + '</b></div>').join('');
    const uq = (it.uq || []).map(u => UQ[u] ? '<div class="gd-uq"><b>★ ' + UQ[u][0] + '</b><span>' + UQ[u][1] + '</span></div>' : '').join('');
    const GNX = { 3: '영웅', 4: '전설', 5: '신화' }, fxA = itemFx(it), fxOn = fxA.filter(f => f[2]), fxNext = fxA.find(f => !f[2]), fxTop = fxOn[fxOn.length - 1]; /* 지금 등급 효과 하나 + 다음 등급 하나만(사용자 11-27: 신화에 영웅·전설 설명 불필요) */
  const fx = (fxTop ? '<div class="gd-fx on"><i>◆</i><em>' + GNX[fxTop[0]] + '</em><span>' + fxTop[1] + '</span></div>' + '' : ''); /* 자기 등급 효과만(사용자 11-27) */
    const extra = (it.w && window.JZD && JZD.WEAPON && JZD.WEAPON[it.w] ? '<div class="gd-note">' + JZD.WEAPON[it.w].d + '</div>' : '') + (it.set ? '<div class="gd-note" style="color:' + SETS[it.set].c + '">' + SETS[it.set].n + ' ' + (setsOf()[it.set] || 0) + '/6 · 2부위 ' + SETS[it.set].b[0] + ' · 4부위 ' + SETS[it.set].b[1] + ' · 6부위 ' + SETS[it.set].b[2] + '</div>' : '') + (it.sg ? '<div class="gd-note" style="color:#ff9a8a">' + SG[it.sg].d + '</div>' : '');
    const up = IUP ? '<div class="gd-upp">' + (it.lv < cap ? '<div class="gd-upl">Lv ' + it.lv + ' → ' + (it.lv + 1) + ' · ' + stN + ' ' + fmt(v0) + ' → <b>' + fmt(v1) + '</b> <em>(+' + fmt(v1 - v0) + ')</em></div><div class="gd-cost">엽전 ' + fmt(c.gold) + ' · 정련석 ' + c.ore + ' <small>(보유 ' + fmt(S.ore || 0) + ')</small></div><div class="gd-chips"><div class="gd-chip ' + (canUp ? '' : 'dis') + '" data-act="itemUp" data-v="' + uid + '">강화</div><div class="gd-chip ' + (canUp ? '' : 'dis') + '" data-act="itemUp10" data-v="' + uid + '">×10</div><div class="gd-chip ' + (canUp ? '' : 'dis') + '" data-act="itemUpMax" data-v="' + uid + '">최대</div></div>' : '<div class="gd-upl">최대 레벨이에요. 같은 장비로 승급하면 더 올라가요</div>') + '</div>' : '';
    const subB = eq ? '<div class="gd-btn sub" data-act="unequip" data-v="' + uid + '">해제</div>' : it.lk ? '<div class="gd-btn sub dis">잠김</div>' : '<div class="gd-btn sub" data-act="salvage" data-v="' + uid + '">분해 <small>+' + salvVal(it).ore + '</small></div>';
    const mainB = eq ? '<div class="gd-btn main" data-act="swap" data-v="' + it.slot + '">교체</div>' : '<div class="gd-btn main" data-act="equip" data-v="' + uid + '">' + (cur ? '착용 (교체)' : '착용') + '</div>';
    modal('<div class="gd gq' + it.g + '" style="--gc:' + GR[it.g].c + '">' +
      '<div class="gd-hd"><span class="gd-badge">' + GR[it.g].n + '</span><span class="gd-t">' + itemName(it) + '</span><span class="gd-lk' + (it.lk ? ' on' : '') + '" data-act="lock" data-v="' + uid + '">' + (it.lk ? '🔒' : '🔓') + '</span></div>' +
      '<div class="gd-top"><div class="gd-pic slot g' + it.g + '">' + itemImg(it) + (it.lv > 1 ? '<div class="gd-plus">+' + (it.lv - 1) + '</div>' : '') + '</div><div class="gd-main"><div class="gd-stat"><span>' + stN + '</span><b>' + fmt(v0) + '</b></div><div class="gd-q"><i style="width:' + Math.max(6, Math.min(100, (q - 85) / 30 * 100)) + '%"></i><span>품질 ' + q + '%</span></div><div class="gd-meta">' + s.n + ' · Lv ' + it.lv + '/' + cap + ' · T' + (it.mbow ? curTier() + 1 : it.mg ? curTier() : (it.t || 1)) + (it.mbow ? ' · 성장형' : '') + (eq ? ' · <b>착용 중</b>' : '') + '</div></div></div>' +
      cmp + (af ? '<div class="gd-sec">' + af + '</div>' : '') + (uq ? '<div class="gd-sec">' + uq + '</div>' : '') + '<div class="gd-sec">' + fx + extra + '</div>' + up +
      '<div class="gd-src">입수 · ' + (it.src || (it.nw === undefined ? '이전 기록 없음' : '보상')) + '</div>' +
      '<div class="gd-foot">' + subB + '<div class="gd-btn up' + (IUP ? ' on' : '') + '" data-act="itemUpTog" data-v="' + uid + '">강화</div>' + mainB + '</div></div>');
  }
  function patrolModal() {
    const p = patrol();
    modal('<h3 class="stroke">순찰 보상</h3><p style="text-align:center">처용 일행이 ' + hm(p.ms) + ' 동안 마을을 돌았어요. (최대 16시간)</p>' +
      '<div class="rewl" style="margin:16px 0">' + [['coin', p.gold, 4], ['stone', p.stone, 3], ['jade', p.jade, 4]].map(([i, v, g]) => '<div class="rw" style="border-color:' + GR[g].c + ';background:rgba(0,0,0,.4)">' + ic(i) + '<b class="stroke-s">' + fmt(v) + '</b></div>').join('') +
      '<div class="rw" style="border-color:#7df06a;background:rgba(0,0,0,.4);flex-direction:column"><span class="stroke-s" style="color:#7df06a;font-size:var(--fs-tag)">경험</span><b class="stroke-s" style="position:static">' + fmt(p.exp) + '</b></div></div>' +
      '<p style="text-align:center;font-size:var(--fs-tag)">챕터를 깰수록 한 시간에 얻는 양이 늘어요.</p>' +
      '<div class="row"><div class="btn y ' + (p.ms >= 60000 ? '' : 'dis') + '" data-act="patrolGet">받기</div><div class="btn r" data-act="patrolFast" style="flex-direction:column;gap:0"><span>빠른 순찰</span><small style="font-size:var(--fs-tag)">횃불 5 · 2시간치</small></div></div>');
  }
  function attModal() {
    const d = today(), can = S.attDay !== d, day = (S.att % 7) + 1;
    const R = [['coin', 1000], ['jade', 50], ['stone', 10], ['coin', 3000], ['jade', 100], ['stone', 30], ['jade', 300]];
    modal('<h3 class="stroke">7일 출석</h3><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">' + R.map(([i, v], k) => {
      const got = k < (S.att % 7) || (!can && k === (S.att - 1) % 7);
      return '<div class="box" style="height:150px;text-align:center;padding-top:6px;' + (k === day - 1 && can ? 'border-color:#ffd36b;box-shadow:0 0 18px #ffd36b' : '') + (got ? ';opacity:.45' : '') + '"><div class="stroke-s" style="font-size:var(--fs-tag)">' + (k + 1) + '일</div>' + ic(i).replace('class="ic ', 'style="width:60px;height:60px" class="ic ') + '<div class="stroke-s" style="font-size:var(--fs-tag)">' + fmt(v) + '</div>' + (k === 6 ? '<div class="stroke-s" style="font-size:var(--fs-tag);color:#ffb04a">+전설 조각 10</div>' : k === 1 && !S.hook1 && S.att < 2 ? '<div class="stroke-s" style="font-size:var(--fs-tag);color:#ffd36b">+전설 무기</div>' : '') + (got ? '<div style="color:#7df06a;font-size:var(--fs-tag)">받음</div>' : '') + '</div>';
    }).join('') + '</div><div class="row"><div class="btn y ' + (can ? '' : 'dis') + '" data-act="attGet">' + (can ? day + '일째 받기' : '내일 또 와요') + '</div></div>');
    attModal.R = R;
  }
  /* 모두 받기: 받을 수 있는 보상을 한 번에 */
  const allBtn = (act, n) => n > 0 ? '<div class="btn y xall" data-act="' + act + '">모두 받기 (' + n + ')</div>' : '';
  const achReady = () => ACH.filter(a => !S.ach[a.id] && a.v() >= a.need);
  const passReady = () => { const lv = Math.min(PASS_N, Math.floor(S.pass.xp / PASS_XP)), o = []; for (let i = 0; i < lv; i++) { if (!S.pass.f[i]) o.push('f' + i); if (S.pass.paid && !S.pass.p[i]) o.push('p' + i); } return o; };
  const cdReady = () => { const o = [], keep = cdTab; for (const t of ['hero', 'zom', 'item']) { cdTab = t; for (const x of codexItems()) if (x.own && !S.codex[t][x.k]) o.push([t, x]); } cdTab = keep; return o; };
  const qReady = () => QUESTS.filter(q => (S.quests[q.id] || 0) >= q.need && !(S.quests.got || {})[q.id]);
  function questModal() {
    modal('<h3 class="stroke">오늘의 임무</h3>' + allBtn('qAll', qReady().length) + QUESTS.map(q => {
      const v = Math.min(q.need, S.quests[q.id] || 0), got = (S.quests.got || {})[q.id];
      return '<div class="box" style="display:flex;align-items:center;gap:14px;padding:14px 16px;margin:10px 0"><div style="flex:1"><div class="stroke-s" style="font-size:var(--fs-sub)">' + q.n + '</div><div style="font-size:var(--fs-tag);color:#cdd6ff">' + v + '/' + q.need + '</div></div>' +
        '<div style="display:flex;align-items:center;gap:4px;font-size:var(--fs-sub)" class="stroke-s">' + ic('jade').replace('class="ic ', 'style="width:34px;height:34px" class="ic ') + q.r + '</div>' +
        '<div class="btn ' + (got ? 'b dis' : v >= q.need ? 'y' : 'b dis') + '" style="height:60px;width:120px;font-size:var(--fs-sub)" data-act="qGet" data-v="' + q.id + '">' + (got ? '완료' : '받기') + '</div></div>';
    }).join(''));
  }
  function mailModal() {
    modal('<h3 class="stroke">우편</h3>' + /* LIVE1-mail */ lvMailHtml() + (S.mail ? (lvMailDot() ? '' : '<p style="text-align:center">새 우편이 없어요.</p>') :
      '<div class="box" style="padding:18px"><div class="stroke-s" style="font-size:var(--fs-body)">처용, 조선좀비에 오신 것을 반겨요!</div><p>마을을 지켜 줄 처용님께 첫 선물을 보내요.</p><div class="rewl">' +
      [['jade', 500, 4], ['coin', 5000, 4], ['stone', 30, 3]].map(([i, v, g]) => '<div class="rw" style="border-color:' + GR[g].c + ';background:rgba(0,0,0,.4)">' + ic(i) + '<b class="stroke-s">' + fmt(v) + '</b></div>').join('') +
      '</div><div class="row"><div class="btn y" data-act="mailGet">받기</div></div></div>'));
  }
  /* ---------------- 쿠폰(행사 코드) ----------------
     SEC2-cpn(12-02) 쿠폰 판정은 서버(/api/kzcoupon/redeem, Firestore kz_coupon 사용 기록)만 한다. 게임 코드에는 쿠폰 표·해시가 없다. 로그인 필요. */
  /* 신규 스타트팩(990원, 계정당 1회): 홍길동 + 영웅 장비 4점 + 옥 300 + 횃불 20. 결제 전에는 시험 쿠폰으로만 받는다 */
  const stBorn = () => { if (!S.born) S.born = Date.now(); return S.born; };
  const stShow = () => !S.starter && !S.st2 && Date.now() - stBorn() < 7 * 864e5;   /*ECO1-st*/
  const stDays = () => Math.max(1, Math.ceil((stBorn() + 7 * 864e5 - Date.now()) / 864e5));
  function grantStarter() {
    if (S.starter) return; S.starter = Date.now();
    const hc = S.comps.honggildong; if (hc) { if (hc.own) hc.sh += 10; else hc.own = true; }
    ITEM_SRC = '신규 스타트팩'; const got = ['weapon', 'hat', 'robe', 'arm'].map(sl => { const it = mkItem(sl, 3, 'bow'); S.inv.push(it); return it; }); ITEM_SRC = '';
    S.jade += 300; S.torch = Math.min(99, (S.torch || 0) + 20); save(); closeModal(); refresh();
    modal('<h3 class="stroke">신규 스타트팩을 받았어요!</h3><div style="text-align:center;font-size:var(--fs-tag);line-height:1.6">' + hgLbl() + /* PROB1-hg3 */ '' + (hc && hc.sh >= 10 && hc.own ? ' (이미 있어 조각 10개)' : '') + '<br>영웅 등급 장비 ' + got.length + '점 (무기·갓·도포·토시)<br>옥 300 · 횃불 20</div><div class="row"><div class="btn y" data-act="tab" data-v="equip">장비 끼러 가기</div></div>');
  }

  /* ---------------- 결제 (웹: 토스페이먼츠 결제창 v2 / 앱: 구글 플레이 결제) ----------------
     지금은 '시험 결제'(토스 문서의 공개 시험 키) — 실제 돈은 나가지 않는다. 실결제는 PAY_CK 를 live_ck 로, 서버 환경변수 TOSS_SECRET_KEY 를 live_sk 로 바꾸면 된다.
     승인은 /api/kzpay/confirm (Cloudflare Pages Functions) 에서 하고, 받은 영수증(kz_pay_rcpt)의 주문번호마다 한 번만 지급한다. */
  /* SEC2-pay 공개 시험 키 제거(12-02). 실결제 클라이언트 키(live_ck_)를 받으면 PAY_LIVE_CK 에 넣고 PAY_WEB_ON 을 켠다. 시험 키는 localhost 에서만(localStorage kz_pay_ck_test).
     서버(/api/kzpay/confirm)도 실키가 아니면 localhost·관리자 말고는 승인하지 않고, 시험 영수증(test:1)은 실서버 게임이 지급하지 않는다. */
  const PAY_LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), PAY_LIVE_CK = '';
  const PAY_CK = PAY_LIVE_CK || (PAY_LOCAL ? (function () { try { return localStorage.getItem('kz_pay_ck_test') || ''; } catch (e) { return ''; } })() : ''), PAY_TEST = !/^live_/.test(PAY_CK);
  /* 웹 결제 켜기: 사장님 토스 키(시험/실결제)를 받으면 true. 문서 공개 시험 키는 토스가 거부해 지금은 '결제 준비 중'으로 둔다. */
  const PAY_WEB_ON = false;
  const PLAY_PRICE = {}; /* 앱: 구글 플레이에서 읽은 실제 가격 표시 문자열 */
  /*FX1-tab 웹 가격표: 2026-12-03 환율(1원 = USD 0.000754 · JPY 0.121324 · CNY 0.005026)로 확정, 매일 안 바뀜. 달러는 소수 셋째 자리 올림, 엔 10엔·위안 1위안 단위 올림. 다시 만들기: 58_현지가격\make_price_table.js */ const FX1_DAY = "2026-12-03", FX1_K = [1900,3300,4900,9900,29900], FX1_T = {"USD":[1.44,2.49,3.7,7.47,22.55],"JPY":[240,410,600,1210,3630],"CNY":[10,17,25,50,151]}; let PLAY_ST = 0; /* 0 받기 전 · 1 받음 · -1 실패 */ const fxCur = (() => { let c = null; try { const q = (location.search.match(/[?&]cur=(KRW|USD|JPY|CNY)\b/) || [])[1]; if (q) c = q; } catch (e) {} if (c) return () => c; const L = window.JZL || "ko"; let R = ""; try { for (const t of [].concat(navigator.languages || [], navigator.language || [])) { const m = String(t).match(/^[a-z]{2,3}(?:-[A-Za-z]{4})?-([A-Za-z]{2})\b/); if (m) { R = m[1].toUpperCase(); break; } } } catch (e) {} c = L === "ko" || R === "KR" ? "KRW" : L === "ja" || R === "JP" ? "JPY" : L === "zh" || R === "CN" ? "CNY" : "USD"; return () => c; })(); const fxLoc = () => { const L = window.JZL || "ko"; return L === "ar" ? "ar-u-nu-latn" : L; }; const fxFmt = (v, c) => { let t; const d = c === "USD" ? 2 : (c === "KRW" || c === "JPY" || c === "CNY") ? 0 : undefined; try { t = new Intl.NumberFormat(fxLoc(), Object.assign({ style: "currency", currency: c }, d != null && c !== "USD" ? { minimumFractionDigits: d, maximumFractionDigits: d } : {}, c === "USD" ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {})).format(v); } catch (e) { t = c + " " + v; } return fxWrap(t); }; const fxWrap = t => window.JZL === "ar" ? "<bdi dir=\"ltr\">" + String(t).replace(/[\u200e\u200f\u061c]/g, "") + "</bdi>" : "<bdi>" + t + "</bdi>"; const fxWeb = item => { const P = PAY_ITEMS[item]; if (!P) return ""; const c = fxCur(), i = FX1_K.indexOf(P[0]); if (c === "KRW" || i < 0) return (window.JZL || "ko") === "ko" ? P[0].toLocaleString("ko-KR") + "원" : fxFmt(P[0], "KRW"); return fxFmt(FX1_T[c][i], c); }; window.KZFX = { cur: () => fxCur(), day: FX1_DAY, web: it => fxWeb(it), play: PLAY_PRICE, st: () => PLAY_ST };   /* 시험용 */
  const PAY_ITEMS = { jade300: [500, '옥 주머니 (옥 300)'], jade1k: [990, '옥 상자 (옥 1,000)'], starter: [990, '신규 스타트팩'], pass: [990, '황금 패스'], mbow: [4900, '신화 활 · 천궁'], mbowL: [990, '신화 활 · 천궁 (출시 기념)'],
    /*ECO1-pay 가격표 추천안(사용자 12-03). 옛 상품(jade300·jade1k·starter·pass·mbowL)은 판매 끝 — 이미 산 영수증 지급용으로만 남김. 신궁 1,900 → 4,900원 */
    starter2: [1900, '초심자 세트'], month: [3300, '월정액'], pass2: [4900, '황금 패스'], mythW: [4900, '신화 무기'], mythA: [4900, '신화 방어구'], j1900: [1900, '옥 2,000'], j4900: [4900, '옥 5,500'], j9900: [9900, '옥 12,000'], j29900: [29900, '옥 40,000'] };
  const PAY_OLD = ['jade300', 'jade1k', 'starter', 'pass', 'mbowL'], PAY_AMT_OK = { mbow: [1900, 4900] };   /* 값 올리기 전(1,900원) 신궁 영수증도 지급 */
  const PAY_PLAY = { jade300: 'kz_jade_s', jade1k: 'kz_jade_m', starter: 'kz_starter', pass: 'kz_pass', mbow: 'kz_mythic_bow', mbowL: 'kz_mythic_bow_launch', starter2: 'kz_starter_v2', month: 'kz_month', pass2: 'kz_pass_v2', mythW: 'kz_myth_weapon', mythA: 'kz_myth_armor', j1900: 'kz_jade_1900', j4900: 'kz_jade_4900', j9900: 'kz_jade_9900', j29900: 'kz_jade_29900' };
  const JADE_PK = [['j1900', 2000], ['j4900', 5500], ['j9900', 12000], ['j29900', 40000]], MYTH_ARM = ['hat', 'robe', 'arm', 'shoes', 'norigae'];
  const MBOW_END = 0, mbowItem = () => 'mbow', mbowDays = () => 0;   /* 신궁 출시 기념가 판매 끝(이미 산 사람 그대로) */
  const isApp = () => { try { return /(^|[?&])src=app/.test(location.search) || sessionStorage.getItem('hk_src') === 'app' || document.referrer.indexOf('android-app://') === 0; } catch (e) { return false; } };
  /*SM1-back 앱(Play TWA·설치 앱)에서만 휴대폰 뒤로 가기 처리(사용자 12-01). 웹 브라우저는 아무것도 안 바꿈(뒤로 가기 그대로).
     - 전투 중: 일시정지 메뉴 / 창(모달)이 열려 있으면: 그 창 닫기 / 지도·결과: 로비로 / 로비 다른 탭: 홈으로
     - 로비(홈)·첫 화면: "게임을 종료할까요?" 예 → window.close 시도 + 쌓인 기록을 처음까지 되돌림(그다음 뒤로 가기는 Android 가 앱을 닫음)
     - 첫 터치(사용자 활성화) 뒤에만 기록 한 칸(pushState)을 쌓아 뒤로 가기를 받음 */
  const kzAppMode = () => { try { if (sessionStorage.getItem('kz_app') === '1') return true; const on = isApp() || /(^|[?&])src=(app|twa)\b/.test(location.search) || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && /(^|[?&])src=pwa\b/.test(location.search)); if (on) sessionStorage.setItem('kz_app', '1'); return on; } catch (e) { return false; } };
  let kzArmed = false, kzExiting = false;
  const kzArm = () => { if (kzExiting || kzArmed) return; try { history.pushState({ kzTrap: 1 }, ''); kzArmed = true; } catch (e) {} };
  function kzExitAsk() { modal('<h3 class="stroke">게임을 종료할까요?</h3><div class="row" style="gap:16px"><div class="btn r" data-act="exitYes" style="min-width:150px">예</div><div class="btn g" data-act="close" style="min-width:150px">아니오</div></div>'); }
  function kzExitApp() {
    kzExiting = true; try { if (window.KZMUS) KZMUS.hide('exit'); } catch (e) {}
    try { window.close(); } catch (e) {}
    setTimeout(() => { if (document.hidden) return; try { const n = history.length - 1; if (n > 0) history.go(-n); } catch (e) {} setTimeout(() => { if (!document.hidden) toast('뒤로 가기를 한 번 더 누르면 닫혀요'); }, 400); }, 250);
  }
  function kzBack() {
    const st = document.getElementById('stage'), B = window.JZB, ovOn = id => { const e = document.getElementById(id); return !!(e && e.classList.contains('on')); };
    if (B && B.G && st && st.style.display !== 'none') { if (!B.paused && !ovOn('ovLevel') && !ovOn('ovEnd')) B.pause(true); return 'pause'; }
    const md = root && root.querySelector('#mdl'); if (md) { const x = md.querySelector('.btn.x[data-act="close"]') || md.querySelector('[data-act="close"]'); if (x) x.click(); else closeModal(); return 'close'; }
    if (root && root.querySelector('.gacha,.fakebattle')) return 'busy';
    const on = id => { const e = $('#' + id); return !!(e && e.classList.contains('on')); };
    if (on('s-map')) { const b = root.querySelector('#s-map [data-act="lobby"]'); if (b) b.click(); else renderLobby(); return 'map'; }
    if (on('s-result')) { const b = root.querySelector('#s-result [data-act="rok"]'); if (b) b.click(); else { tab = 'home'; renderLobby(); } return 'result'; }
    if (on('s-lobby') && tab !== 'home') { tab = 'home'; renderLobby(); return 'home'; }
    kzExitAsk(); return 'ask';
  }
  if (kzAppMode()) {
    const first = () => { removeEventListener('pointerdown', first, true); removeEventListener('keydown', first, true); kzArm(); };
    addEventListener('pointerdown', first, true); addEventListener('keydown', first, true);
    addEventListener('popstate', () => { if (kzExiting) return; if (!kzArmed) return; kzArmed = false; let r = ''; try { r = kzBack(); } catch (e) { console.warn(e); } window.__kzBackLast = r; kzArm(); });
  }
  window.KZBACK = { app: kzAppMode, back: () => kzBack(), armed: () => kzArmed };   /* 시험용 */
  const payNote = () => isApp() ? '구글 플레이' : (!PAY_WEB_ON ? '결제 준비 중' : (PAY_TEST ? '시험 결제' : ''));
  const payPriceTxt = item => { /*FX1-txt 앱: Play 현지 가격 문자열 그대로(받기 전 '…', 실패면 웹 방식) · 웹: 원·엔·위안·달러 확정표 */ if (isApp() && 'getDigitalGoodsService' in window && PLAY_ST >= 0) { if (PLAY_PRICE[item]) return PLAY_PRICE[item]; if (PLAY_ST === 0 && PAY_PLAY[item]) return '<span class="kzpp" data-pp="' + item + '">…</span>'; } return fxWeb(item); };
  /* 앱이면 시작할 때 구글 플레이 가격을 미리 읽어 둔다 */
  const fxPlayLoad = async (n) => { /*FX1-play Play getDetails price.value/currency → Intl(사용자 언어) 문자열. 화면의 '…' 칸을 바로 채움 */ if (!isApp() || !('getDigitalGoodsService' in window)) return; let got = 0; try { const svc = await window.getDigitalGoodsService('https://play.google.com/billing'); const det = await svc.getDetails(Object.values(PAY_PLAY)); for (const d of det || []) { const it = Object.keys(PAY_PLAY).find(k => PAY_PLAY[k] === d.itemId); if (it && d.price && d.price.currency && d.price.value != null) { const c = d.price.currency, v = Number(d.price.value); let t; try { t = new Intl.NumberFormat(fxLoc(), { style: 'currency', currency: c }).format(v); } catch (e) { t = c + ' ' + d.price.value; } PLAY_PRICE[it] = c === 'KRW' && (window.JZL || 'ko') === 'ko' ? v.toLocaleString('ko-KR') + '원' : fxWrap(t); got++; } } } catch (e) { console.warn('play price', e); } window.__kzPlayPriceN = got; if (got) PLAY_ST = 1; else if (PLAY_ST === 0) PLAY_ST = -1; try { for (const e of document.querySelectorAll('.kzpp')) { const it = e.dataset.pp; e.outerHTML = PLAY_PRICE[it] || fxWeb(it); } } catch (e) {} if (!got && n < 2) setTimeout(() => fxPlayLoad(n + 1), n ? 20000 : 6000); };
  setTimeout(() => fxPlayLoad(0), 1500);
  function payModal(item) {
    const P = PAY_ITEMS[item]; if (!P) return;
    if (item === 'starter' && S.starter) { toast('스타트팩은 계정당 한 번이에요'); return; }
      if ((item === 'mbow' || item === 'mbowL') && S.mbow) { toast('신화 활은 계정당 한 번이에요'); return; }
    if (item === 'pass' && S.pass && S.pass.paid) { toast('이미 황금 패스를 열었어요'); return; }
    if (PAY_OLD.includes(item)) { toast('판매가 끝난 상품이에요'); return; }   /*ECO1-paym*/
    if (item === 'pass2') { xinit(); if (S.pass.paid) { toast('이미 황금 패스를 열었어요'); return; } }
    if (item === 'starter2' && (S.st2 || S.starter || !stShow())) { toast('초심자 세트는 계정당 한 번, 첫 설치 후 7일만 살 수 있어요'); return; }
    if (item === 'mythW' && mythOwn('weapon')) { toast('신화 무기는 이미 받았어요'); return; }
    if (item === 'mythA' && !MYTH_ARM.some(s => !mythOwn(s))) { toast('신화 방어구는 모든 부위를 받았어요'); return; }
    const webOff = !isApp() && !PAY_WEB_ON;
    modal('<h3 class="stroke">' + P[1] + '</h3><p style="text-align:center;font-size:var(--fs-body);margin:6px 0;color:#ffd36b"><b>' + payPriceTxt(item) + '</b></p>' +
      (webOff ? '<p style="text-align:center;color:#ffcf8a;font-size:var(--fs-tag)">웹 결제는 준비 중이에요. 앱(구글 플레이)에서 살 수 있어요.</p>' : '') +
      (PAY_TEST && PAY_WEB_ON && !isApp() ? '<p style="text-align:center;color:#8fe0ff;font-size:var(--fs-tag)">지금은 시험 결제예요. 실제 돈은 나가지 않아요.</p>' : '') +
      '<p style="font-size:var(--fs-tag);line-height:1.55;color:#d8cdef;margin:8px 4px">결제 즉시 지급되는 디지털 상품이에요. 결제 후 7일 이내, 쓰지 않은 상품은 환불(청약 철회)할 수 있어요. 지급된 상품을 쓰면 환불이 제한될 수 있어요.</p>' +
      (webOff ? '<div class="row"><div class="btn g dis" style="min-width:260px">결제 준비 중</div></div>' : '<div class="row"><div class="btn y" data-act="payGo" data-v="' + item + '" style="min-width:260px">' + (isApp() ? '구글 플레이로 결제' : '결제하기') + '</div></div>') +
      '<p style="text-align:center;margin-top:8px"><a href="pay/terms.html" target="_blank" style="color:#f0c35a;font-size:var(--fs-tag)">유료 상품 이용 안내 · 환불 정책</a></p>');
  }
  async function payGo(item) {
    const P = PAY_ITEMS[item]; if (!P) return;
    if (isApp()) return payPlay(item);
    if (!PAY_WEB_ON || !PAY_CK) { toast('웹 결제는 준비 중이에요'); return; }   /* SEC2-paygo */
    try {
      if (!window.TossPayments) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://js.tosspayments.com/v2/standard'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
      S.payCid = S.payCid || ('kzc_' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36)); save();
      const orderId = 'kz-' + item.toLowerCase() + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      const base = location.origin + location.pathname.replace(/[^/]*$/, '');
      const pay = window.TossPayments(PAY_CK).payment({ customerKey: S.payCid });
      await pay.requestPayment({ method: 'CARD', amount: { currency: 'KRW', value: P[0] }, orderId, orderName: '조선좀비 ' + P[1], successUrl: base + 'pay/success.html', failUrl: base + 'pay/fail.html', card: { useEscrow: false, flowMode: 'DEFAULT', useCardPoint: false, useAppCardOnly: false } });
    } catch (e) { if (e && e.code === 'USER_CANCEL') toast('결제를 취소했어요'); else { console.warn(e); toast('결제창을 열지 못했어요'); } }
  }
  /* 앱(TWA): Digital Goods API + Payment Request → 서버(/api/kzpay/play-verify)가 구글에 확인·소모 → 서명 영수증 → payClaim 지급 */
  let payBusy = false;
  async function payPlay(item) {
    if (payBusy) return; payBusy = true;
    let res = null;
    try {
      if (!('getDigitalGoodsService' in window) || !window.PaymentRequest) { toast('이 기기에서는 앱 결제를 쓸 수 없어요'); return; }
      const sku = PAY_PLAY[item]; if (!sku) return;
      const req = new PaymentRequest([{ supportedMethods: 'https://play.google.com/billing', data: { sku } }], { total: { label: 'Total', amount: { currency: 'KRW', value: '0' } } });
      try { res = await req.show(); } catch (e) { toast(e && e.name === 'AbortError' ? '결제를 취소했어요' : '결제창을 열지 못했어요'); return; }
      const token = res.details && res.details.purchaseToken;
      if (!token) { await res.complete('fail'); toast('결제 정보를 받지 못했어요'); return; }
      try { const pend = JSON.parse(localStorage.getItem('kz_play_pend') || '[]'); pend.push({ sku, token, t: Date.now() }); localStorage.setItem('kz_play_pend', JSON.stringify(pend.slice(-10))); } catch (e) {}
      const out = await playVerify(sku, token);
      await res.complete(out === 'ok' ? 'success' : 'fail').catch(() => {});
      if (out === 'not_configured') toast('앱 결제 확인을 준비 중이에요. 결제는 나중에 자동으로 지급돼요');
      else if (out === 'pending') toast('결제가 아직 처리 중이에요. 완료되면 지급돼요');
      else if (out !== 'ok') toast('결제 확인에 실패했어요. 다시 접속하면 자동으로 다시 확인해요');
    } catch (e) { console.warn(e); if (res) res.complete('fail').catch(() => {}); toast('앱 결제 중 문제가 생겼어요'); }
    finally { payBusy = false; }
  }
  /* 서버 확인 → 영수증 저장 → 지급. 성공하면 보류 목록에서 지운다 */
  async function playVerify(sku, token) {
    let r, j = {};
    try { r = await fetch('/api/kzpay/play-verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId: sku, purchaseToken: token, packageName: 'com.hankukin.kzombi' }) }); j = await r.json().catch(() => ({})); } catch (e) { return 'network'; }
    if (r.status === 503 || j.code === 'not_configured') return 'not_configured';
    if (!j.ok || !j.receipt) return j.code === 'PENDING' ? 'pending' : 'fail';
    try { const a = JSON.parse(localStorage.getItem('kz_pay_rcpt') || '[]'); a.push(j.receipt); localStorage.setItem('kz_pay_rcpt', JSON.stringify(a.slice(-50))); } catch (e) {}
    try { const pend = JSON.parse(localStorage.getItem('kz_play_pend') || '[]').filter(p => p.token !== token); localStorage.setItem('kz_play_pend', JSON.stringify(pend)); } catch (e) {}
    payClaim(); return 'ok';
  }
  /* 앱을 다시 열면: 확인 못 한 구매(보류)와 구글에 남은 미소모 구매를 다시 확인 */
  setTimeout(async () => {
    if (!isApp()) return;
    let pend = []; try { pend = JSON.parse(localStorage.getItem('kz_play_pend') || '[]'); } catch (e) {}
    try { if ('getDigitalGoodsService' in window) { const svc = await window.getDigitalGoodsService('https://play.google.com/billing'); const ex = await svc.listPurchases(); for (const p of ex || []) if (p.purchaseToken && !pend.some(x => x.token === p.purchaseToken)) pend.push({ sku: p.itemId, token: p.purchaseToken }); } } catch (e) { console.warn('listPurchases', e); }
    for (const p of pend) { try { await playVerify(p.sku, p.token); } catch (e) {} }
  }, 3000);
  /* 영수증 처리: 결제 성공 페이지가 남긴 영수증을 주문번호마다 한 번만 지급 */
  function payClaim() {
    let a = []; try { a = JSON.parse(localStorage.getItem('kz_pay_rcpt') || '[]'); } catch (e) {}
    S.paidIds = S.paidIds || []; let got = '';
    for (const r of a) {
      if (!r || !r.orderId || !r.sig || (r.test && !PAY_LOCAL) /* SEC2-claim 시험 영수증은 localhost 만 */ || S.paidIds.indexOf(r.orderId) >= 0 || !PAY_ITEMS[r.item] || (r.amount !== PAY_ITEMS[r.item][0] && !(PAY_AMT_OK[r.item] || []).includes(r.amount))) continue;
      S.paidIds.push(r.orderId);
      if (r.item === 'jade300') S.jade += 300; else if (r.item === 'jade1k') S.jade += 1000;
      else if (r.item === 'starter') { if (!S.starter) grantStarter(); else S.jade += 300; }
      else if (r.item === 'pass') { S.pass = S.pass || {}; S.pass.paid = 1; }
      else if (r.item === 'mbow' || r.item === 'mbowL') { if (!S.mbow) grantMbow(); else S.jade += 1000; }
      else ecoGrant(r);   /*ECO1-claim*/
      got = PAY_ITEMS[r.item][1];
    }
    if (got) { S.paidIds = S.paidIds.slice(-200); save(); toast(got + ' 지급 완료!'); try { refresh(); } catch (e) {} }
  }
  setTimeout(() => { try { payClaim(); } catch (e) { console.warn(e); } }, 1200);
  window.addEventListener('storage', e => { if (e.key === 'kz_pay_rcpt') try { payClaim(); } catch (e2) {} });
  /* 신화 활 · 천궁 (유료 990원, 계정당 1회, 성장형: 장비 단계 = 진행 단계 + 1) */
  /*ECO1-fn 가격표 추천안(사용자 12-03): 초심자 세트·월정액·신화 무기/방어구·옥 묶음·영웅 선택 조각 */
  const kstDay = ms => new Date(ms + 9 * 36e5).toISOString().slice(0, 10);
  async function srvNow() { try { const r = await fetch('/api/kzpay/play-verify', { cache: 'no-store' }); const d = Date.parse(r.headers.get('date') || ''); if (d > 0) return d; } catch (e) {} return 0; }   /* 서버 시각(응답 Date 머리글) — 기기 시계를 바꿔도 하루 1번 */
  const monLeft = () => S.mon && S.mon.end ? Math.max(0, Math.ceil((S.mon.end - Date.now()) / 864e5)) : 0;
  let monBusy = 0;
  async function monClaim(auto) {
    if (monBusy || !S.mon || !(S.mon.end > 0)) return; monBusy = 1;
    try {
      const t = await srvNow(); if (!t) { if (!auto) toast('서버 시각을 확인하지 못했어요. 잠시 뒤 다시 해 주세요'); return; }
      if (t >= S.mon.end) { if (!auto) toast('월정액 기간이 끝났어요'); return; }
      const d = kstDay(t); if (S.mon.last === d) { if (!auto) toast('오늘 월정액 옥은 이미 받았어요'); return; }
      S.mon.last = d; S.jade += 150; /*ECO2-mon 매일 옥 150*/ S.mon.got = (S.mon.got || 0) + 1; save(); toast('월정액: 오늘의 옥 +150'); try { refresh(); } catch (e) {}
    } finally { monBusy = 0; }
  }
  setTimeout(() => { try { monClaim(true); } catch (e) {} }, 4000);
  const mythOwn = sl => !!(S.mythOwn && S.mythOwn[sl]);
  function grantMyth(item) {
    S.mythOwn = S.mythOwn || {}; const pk = S.mythPick || {};
    const slot = item === 'mythW' ? 'weapon' : (MYTH_ARM.includes(pk.A) && !mythOwn(pk.A) ? pk.A : MYTH_ARM.find(s => !mythOwn(s)));
    if (!slot || mythOwn(slot)) { S.jade += 5000; setTimeout(() => toast('이미 받은 부위라 옥 5,000으로 바꿔 드렸어요'), 1800); return; }
    S.mythOwn[slot] = 1; ITEM_SRC = '신화 장비(확정 구매)'; ITEM_CH = progCh(); const it = mkItem(slot, 6, slot === 'weapon' ? (WKIND.includes(pk.W) ? pk.W : 'bow') : null); ITEM_CH = 0; ITEM_SRC = '';
    it.mg = 1; it.q = 100; it.lk = 1; S.inv.push(it); save(); RARE_HIT = 6; rareShow(it); try { refresh(); } catch (e) {}
  }
  function mythModal(k) {
    const W = k === 'W', pk = S.mythPick = S.mythPick || {};
    const opts = W ? WKIND.map(w => [w, itemSrc({ slot: 'weapon', g: 6, w }), WN[w], false]) : MYTH_ARM.map(s => [s, itemSrc({ slot: s, g: 6 }), SLOT[s].n, mythOwn(s)]);
    if (!pk[k] || (!W && mythOwn(pk[k]))) pk[k] = (opts.find(o => !o[3]) || opts[0])[0];
    const own = W ? mythOwn('weapon') : !opts.some(o => !o[3]), item = W ? 'mythW' : 'mythA';
    modal('<h3 class="stroke">' + (W ? '신화 무기' : '신화 방어구') + '</h3><p class="rk-msg">' + (W ? '무기 종류를 골라요' : '부위를 골라요') + '</p><div class="lbox-grid">' + opts.map(([v, src, n, o]) => '<div class="lbox-c" data-act="mythPick" data-v="' + k + ':' + v + '" style="' + (pk[k] === v && !own ? 'box-shadow:0 0 0 3px #ff3a3a;' : '') + (o ? 'opacity:.4' : '') + '"><img src="' + src + '" onerror="this.style.display=\'none\'"><b>' + n + '</b>' + (o ? '<small>이미 있어요</small>' : '') + '</div>').join('') + '</div>' +
      '<p style="text-align:center;font-size:var(--fs-tag);color:#ffe9a8;margin:8px 0 2px">품질 100% · 지금 장비 단계로 함께 성장 · 옵션은 보통 굴림</p><p style="text-align:center;font-size:var(--fs-tag);color:#d8cdef;margin:2px 0 8px">부위마다 계정당 1개 · 확정 구매(확률 상품 아님)</p>' +
      '<div class="row">' + (own ? '<div class="btn b dis">이미 받았어요</div>' : '<div class="btn y" data-act="payBuy" data-v="' + item + '" style="min-width:260px">' + payPriceTxt(item) + '</div>') + '</div>');
  }
  function ecoShopHtml() {
    const mo = monLeft(), today0 = S.mon && S.mon.last === kstDay(Date.now()), wOwn = mythOwn('weapon'), aAll = !MYTH_ARM.some(s => !mythOwn(s));
    const box = (tag, img, name, what, btns) => '<div class="good box">' + (tag ? '<div class="tag stroke-s">' + tag + '</div>' : '') + '<div class="gi slot' + (img.indexOf('<img') >= 0 ? ' g6" style="width:64px;height:64px;margin:auto;position:relative">' : '">') + img + '</div><div class="gn stroke-s">' + name + '</div><div style="font-size:var(--fs-tag);color:#ffe9a8">' + what + '</div>' + btns + '</div>';
    return '<div class="sect stroke">특별 상품 <small>계정당 · 부위마다 1개</small></div><div class="goods">' +
      box('', ic('jade'), '월정액', '즉시 옥 300 + 30일 동안 매일 옥 150', (mo > 0 ? '<div style="font-size:var(--fs-tag);color:#7df06a"><b>' + mo + '</b> <span>일 남음</span></div><div class="btn ' + (today0 ? 'b dis' : 'g') + '" data-act="monGet">' + (today0 ? '오늘 받음' : '오늘 받기') + '</div>' : '') + '<div class="btn y" data-act="payBuy" data-v="month">' + payPriceTxt('month') + '</div>') +
      box('', itemImg({ slot: 'weapon', g: 6, w: 'bow' }), '신화 무기', '품질 100 · 성장형', '<div class="btn ' + (wOwn ? 'b dis' : 'y') + '" data-act="mythBuy" data-v="W">' + (wOwn ? '받음' : payPriceTxt('mythW')) + '</div>') +
      box('', itemImg({ slot: 'robe', g: 6 }), '신화 방어구', '품질 100 · 성장형', '<div class="btn ' + (aAll ? 'b dis' : 'y') + '" data-act="mythBuy" data-v="A">' + (aAll ? '받음' : payPriceTxt('mythA')) + '</div>') + '</div>';
  }
  function starterModal2() {
    const own = S.st2 || S.starter, can = !own && stShow();
    modal('<h3 class="stroke">초심자 세트</h3><div style="text-align:center"><div style="display:flex;gap:12px;justify-content:center"><div style="width:150px;height:150px;border-radius:18px;background:#2a1a3a url(img/ui/hero_honggildong.webp?v=4) center/cover;box-shadow:0 0 0 4px #6cc6ff"></div><div class="slot g4" style="width:150px;height:150px;border-radius:18px;position:relative;display:flex;align-items:center;justify-content:center">' + itemImg({ slot: 'weapon', g: 4, w: 'bow' }) + '</div></div>' +
      '<p style="font-size:var(--fs-tag);line-height:1.6;margin:10px 0"><span style="color:#ffd36b">전설 무기 1개 (지금 장비 단계 · 품질 95% · 고유 효과 1개)</span><br><span style="color:#6cc6ff">희귀 영웅 홍길동 바로 합류</span><br><small style="color:#ffd36b">계정당 한 번 · 첫 설치 후 7일</small>' + (can ? '<br><b>' + stDays() + '</b> <small>일 남음</small>' : '') + '</p></div>' +
      '<div class="row">' + (own ? '<div class="btn b dis">받음</div>' : !can ? '<div class="btn b dis">기간 끝남</div>' : '<div class="btn p" data-act="payBuy" data-v="starter2" style="flex-direction:column;gap:0;min-width:300px"><span>' + payPriceTxt('starter2') + '</span><small style="font-size:var(--fs-tag)">' + payNote() + '</small></div>') + '</div>' +
      '<div class="row"><div class="btn b" data-act="coupon">쿠폰 입력</div></div>');
  }
  function grantStarter2() {
    if (S.st2) return; S.st2 = Date.now();
    const hc = S.comps.honggildong, had = !!(hc && hc.own); if (hc) { if (hc.own) hc.sh += 10; else hc.own = true; }
    ITEM_SRC = '초심자 세트'; ITEM_CH = progCh(); const it = mkItem('weapon', 4, 'bow'); ITEM_CH = 0; ITEM_SRC = ''; it.q = 95; if (!it.uq || !it.uq.length) it.uq = [rnd(Object.keys(UQ).filter(k => k !== 'cgArrow' && k !== 'cgHunt'))];
    S.inv.push(it); save(); closeModal(); refresh();
    modal('<h3 class="stroke">초심자 세트를 받았어요!</h3><div style="text-align:center;font-size:var(--fs-tag);line-height:1.6"><span style="color:#ffd36b">' + itemName(it) + '</span><br><span style="color:#6cc6ff">희귀 영웅 홍길동</span>' + (had ? '<br><small>이미 있어 조각 10개</small>' : '') + '</div><div class="row"><div class="btn y" data-act="tab" data-v="equip">장비 끼러 가기</div></div>');
  }
  function ecoGrant(r) {
    const it = r.item;
    if (it === 'starter2') { if (!S.st2) grantStarter2(); else S.jade += 2000; }
    else if (it === 'month') { const st = +r.at > 0 ? +r.at : Date.now(); S.mon = S.mon || { end: 0, last: '' }; S.mon.end = Math.max(S.mon.end || 0, st) + 30 * 864e5; S.mon.n = (S.mon.n || 0) + 1; S.jade += 300; setTimeout(() => { try { monClaim(true); } catch (e) {} }, 1500); }
    else if (it === 'pass2') { xinit(); S.pass.paid = 1; S.pass.end = (+r.at > 0 ? +r.at : Date.now()) + 30 * 864e5; }   /*ECO2-passg*/
    else if (it === 'mythW' || it === 'mythA') grantMyth(it);
    else { const j = JADE_PK.find(x => x[0] === it); if (j) { S.jadeFirst = S.jadeFirst || {}; const dbl = !S.jadeFirst[it]; S.jadeFirst[it] = 1; S.jade += j[1] * (dbl ? 2 : 1); } }
  }
  const hgPityHtml = () => '<div class="hgp stroke-s" style="position:absolute;right:18px;top:68px;font-size:var(--fs-tag);background:rgba(0,0,0,.45);padding:4px 10px;border-radius:12px;color:#ffe9a8;z-index:2;display:flex;flex-direction:column;align-items:flex-end;gap:6px"><span>천장</span> <b>' + (S.hgp || 0) + '/' + HG_PITY + '</b>' + ((S.hsel || 0) >= 10 ? '<span class="btn y" data-act="hselPick" data-v="L" style="height:40px;font-size:var(--fs-tag);padding:0 10px">전설 영웅 고르기</span>' : '') + ((S.hselM || 0) >= 10 ? '<span class="btn y" data-act="hselPick" data-v="M" style="height:40px;font-size:var(--fs-tag);padding:0 10px">신화 영웅 고르기</span>' : '') + '</div>';
  function hselModal(k) { const G = k === 'M' ? 6 : 4, L = COMPS.filter(c => c.g === G);
    modal('<h3 class="stroke">' + (k === 'M' ? '신화 영웅 고르기' : '전설 영웅 고르기') + '</h3><p class="rk-msg">고른 영웅의 조각 10개를 받아요</p><div class="lbox-grid">' + L.map(c => '<div class="lbox-c" data-act="hselGo" data-v="' + k + ':' + c.id + '"><img src="' + c.img + '" style="border-radius:10px"><b>' + c.n + '</b></div>').join('') + '</div>'); }
  /*ECO2-grow 같은 장 2연패(하루 1번): 돈 없이 강해지는 방법 먼저, 상점은 맨 끝 작은 줄로만(돈 벽 금지 원칙) */
  function growModal() {
    modal('<h3 class="stroke">이렇게 강해지세요</h3><p class="rk-msg">돈 없이도 강해지는 방법이에요</p>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;justify-content:center"><div class="btn b" data-act="tab" data-v="comp" style="min-width:150px"><span>영웅 키우기</span></div><div class="btn b" data-act="tab" data-v="equip" style="min-width:150px"><span>장비 강화</span></div><div class="btn b" data-act="growMap" style="min-width:150px"><span>지난 장 다시 하기</span></div></div>' +
      '<p style="text-align:center;font-size:var(--fs-tag);color:#ffe27a;margin:10px 4px">같은 장에서 계속 지면 수호신의 가호로 다음 도전의 적이 약해져요 (최대 -35%)</p>' +
      '<div class="row"><div class="btn y" data-act="close" style="min-width:200px">확인</div></div>' +
      '<p style="text-align:center;font-size:var(--fs-tag);opacity:.55;margin-top:6px"><span data-act="tab" data-v="shop" style="text-decoration:underline;cursor:pointer">상점</span></p>');
  }
  function grantMbow() { if (S.mbow) return; S.mbow = 1; ITEM_SRC = '신화 활 · 천궁(확정 구매)'; const it = mkItem('weapon', 6, 'bow'); ITEM_SRC = ''; it.mbow = 1; it.q = 110; it.lk = 1; it.af = [['atkP', 30], ['crit', 10], ['aspd', 15], ['eliteP', 25]]; it.uq = ['cgArrow', 'cgHunt']; S.inv.push(it); S.equip.weapon = it.uid; save(); RARE_HIT = 6; rareShow(it); try { refresh(); } catch (e) {} }
  function mbowModal(fromLose) { const it = { slot: 'weapon', w: 'bow', g: 6, lv: 1, t: curTier() + 1, q: 110, mbow: 1 };
    modal('<div class="gd gq6" style="--gc:#ff3a3a"><div class="gd-hd"><span class="gd-badge">신화</span><span class="gd-t">신화 활 · 천궁</span></div>' +
      '' /*ECO2-mbm*/ +
      '<div class="gd-top"><div class="gd-pic slot g6">' + itemImg(it) + '</div><div class="gd-main"><div class="gd-stat"><span>공격력</span><b>' + fmt(itemVal(it)) + '</b></div><div class="gd-meta">신화 무기 · 품질 110% · 장비 단계 T' + it.t + ' (진행에 따라 함께 오름)</div></div></div>' +
      '<div class="gd-sec"><div class="gd-uq"><b>★ ' + UQ.cgArrow[0] + '</b><span>' + UQ.cgArrow[1] + '</span></div><div class="gd-uq"><b>★ ' + UQ.cgHunt[0] + '</b><span>' + UQ.cgHunt[1] + '</span></div>' +
      '<div class="gd-af"><span>공격력</span><b>+30%</b></div><div class="gd-af"><span>치명 확률</span><b>+10%</b></div><div class="gd-af"><span>공격 속도</span><b>+15%</b></div><div class="gd-af"><span>정예·우두머리 피해</span><b>+25%</b></div></div>' +
      '<div class="gd-src">계정당 한 번 · 확정 구매(확률 상품 아님) · 결제 즉시 지급되는 디지털 상품이에요. 환불·청약 철회는 유료 상품 이용 안내를 따라요.</div>' +
      (mbowItem() === 'mbowL' && !S.mbow ? '<div class="gd-note" style="margin:6px 12px 0;font-size:var(--fs-tag)"><b style="color:#ffd36b">출시 기념 990원</b> <s style="opacity:.6">1,900원</s> · 남은 기간 ' + mbowDays() + '일</div>' : '') +
      '<div class="gd-foot">' + (S.mbow ? '<div class="gd-btn main dis">이미 받았어요</div>' : '<div class="gd-btn sub" data-act="coupon">쿠폰</div><!--SEC2-lbl--><div class="gd-btn main" data-act="payBuy" data-v="' + mbowItem() + '" style="flex:2.4;flex-direction:column;display:flex;justify-content:center;align-items:center"><span>' + payPriceTxt(mbowItem()) + '</span><small style="font-size:var(--fs-tag)">' + payNote() + '</small></div>') + '</div></div>'); }
  function starterModal() { return starterModal2(); }   /*ECO1-stm 초심자 세트로 바꿈(옛 창은 아래에 남김)*/
  function starterModalOld() {
    modal('<h3 class="stroke">신규 스타트팩</h3><div style="text-align:center"><div style="width:220px;height:220px;margin:0 auto;border-radius:20px;background:#2a1a3a url(img/ui/hero_honggildong.webp?v=4) center/cover;box-shadow:0 0 0 4px ' + GR[COMP.honggildong.g].c + '"></div>' + /* PROB1-hg4 */
      '<p style="font-size:var(--fs-tag);line-height:1.6;margin:10px 0">' + hgLbl() + ' 바로 합류<br>영웅 등급 장비 4점 (무기·갓·도포·토시)<br>옥 300 · 횃불 20<br><small style="color:#ffd36b">계정당 한 번 · ' + (S.starter ? '이미 받았어요' : '남은 기간 ' + stDays() + '일') + '</small></p></div>' +
      '<div class="row">' + (S.starter ? '<div class="btn b dis">받음</div>' : '<div class="btn p" data-act="payBuy" data-v="starter" style="flex-direction:column;gap:0;min-width:300px"><span>990원</span><small style="font-size:var(--fs-tag)">' + payNote() + '</small></div>') + '</div>' +
      '<div class="row"><div class="btn b" data-act="coupon">쿠폰 입력</div><!--SEC2-lbl2--></div>');
  }
  /* 영웅 고유 기술·궁극기 강화 Lv1~5 (사용자 11-29) */
  function hsCost(l, g) { return { gold: Math.round(1500 * l * (g + 1) * (1 + 0.5 * (l - 1))), sh: l * 3 }; }
  function heroSkRow(sel, ss) {
    const EN = !!window.IS_EN, sl = ss.skl || 1, ul = ss.ull || 1, g = sel.g || 0;
    const skTxt = l => { const k = Math.round(((1 + 0.15 * (l - 1)) * (l >= 5 ? 1.2 : 1) - 1) * 100); let s = (EN ? 'Dmg +' : '피해 +') + k + '%'; if (l >= 3) s += sel.id === 'jangyeongsil' ? (EN ? ', +1 turret' : ', 포탑 +1') : (EN ? ', attack speed +18%' : ', 공격 빠르기 +18%'); if (l >= 5) s += sel.id === 'jangyeongsil' ? (EN ? ', +1 big turret' : ', 큰 포탑 +1') : (EN ? ', awakened ×1.2' : ', 각성 ×1.2'); return s; };
    const ulTxt = l => { const k = Math.round(((1 + 0.2 * (l - 1)) * (l >= 5 ? 1.25 : 1) - 1) * 100); let s = (EN ? 'Power +' : '위력 +') + k + '%'; if (l >= 3) s += EN ? ', cooldown −15%' : ', 대기 −15%'; if (l >= 5) s += EN ? ', awakened ×1.25' : ', 각성 ×1.25'; return s; };
    const btn = (act, l, txt) => { if (l >= 5) return '<div class="btn dis" style="flex-direction:column;gap:0;flex:1"><span>' + txt + ' Lv5</span><small style="font-size:var(--fs-tag)">' + (EN ? 'MAX' : '최고') + '</small></div>'; const c = hsCost(l, g), ok = S.gold >= c.gold && ss.sh >= c.sh; return '<div class="btn p ' + (ok ? '' : 'dis') + '" data-act="' + act + '" data-v="' + sel.id + '" style="flex-direction:column;gap:0;flex:1"><span>' + txt + ' Lv' + l + '→' + (l + 1) + '</span><small style="font-size:var(--fs-tag)">' + (EN ? 'Coin ' : '엽전 ') + fmt(c.gold) + (EN ? ' · Shards ' : ' · 조각 ') + c.sh + '</small></div>'; };
    const GRK = { 0: 0.75, 1: 0.82, 2: 0.9, 3: 1.05, 4: 1.35 }, pw = Math.round(100 * (GRK[g] || 1) * (1 + 0.3 * ((ss.lv || 1) - 1)) * (1 + 0.25 * ((ss.star || 1) - 1)) * (1 + 0.15 * (sl - 1)) * (sl >= 5 ? 1.2 : 1));
    return '<div style="margin-top:8px;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.25);font-size:var(--fs-tag);line-height:1.45">' + '<div style="font-size:var(--fs-tag)"><b style="color:#fff">' + (EN ? 'Attack ' : '공격력 ') + fmt(pw) + '</b> <span style="opacity:.7">(' + (EN ? 'grade ×' : '등급 ×') + (GRK[g] || 1) + ')</span></div>' +
      '<div><b style="color:#ffd36b">' + (EN ? 'Signature skill' : '고유 기술') + ' Lv' + sl + '</b> · ' + skTxt(sl) + (sl < 5 ? ' <span style="color:#9fe39f">→ ' + skTxt(sl + 1) + '</span>' : '') + '</div>' +
      '<div><b style="color:#ff9f7a">' + (EN ? 'Ultimate' : '궁극기') + ' · ' + sel.ult + ' Lv' + ul + '</b> · ' + ulTxt(ul) + (ul < 5 ? ' <span style="color:#9fe39f">→ ' + ulTxt(ul + 1) + '</span>' : '') + '</div></div>' +
      '<div class="row" style="gap:8px">' + btn('hsk', sl, EN ? 'Skill' : '고유 기술') + btn('hul', ul, EN ? 'Ultimate' : '궁극기') + '</div>';
  }

  /* ===== 역병 굴 탐험 (던전 반복 콘텐츠, 11-30) — 갈림길 방 고르기 · 유물 · 3층마다 굴 주인 · 하루 열쇠 2개 ===== */
  const DG_KEYS = 2, DG_ELI = { fire: '<img src="img/dg/dgr_fire.webp?v=1" alt="" style="width:22px;height:auto;vertical-align:middle;border-radius:6px">', water: '<img src="img/dg/dgr_water.webp?v=1" alt="" style="width:22px;height:auto;vertical-align:middle;border-radius:6px">', thunder: '<img src="img/dg/dgr_thunder.webp?v=1" alt="" style="width:22px;height:auto;vertical-align:middle;border-radius:6px">', light: '<img src="img/dg/dgr_light.webp?v=1" alt="" style="width:22px;height:auto;vertical-align:middle;border-radius:6px">', metal: '<img src="img/dg/dgr_metal.webp?v=1" alt="" style="width:22px;height:auto;vertical-align:middle;border-radius:6px">', wind: '<img src="img/dg/dgr_wind.webp?v=1" alt="" style="width:22px;height:auto;vertical-align:middle;border-radius:6px">', dark: '<img src="img/dg/dgr_dark.webp?v=1" alt="" style="width:22px;height:auto;vertical-align:middle;border-radius:6px">', nature: '<img src="img/dg/dgr_nature.webp?v=1" alt="" style="width:22px;height:auto;vertical-align:middle;border-radius:6px">' }; /*DG3-eli*/
  const DG_ACT = [['역병의 조선', 'Plagued Joseon'], ['악몽의 조선', 'Nightmare Joseon'], ['바다 너머로', 'Beyond the Sea'], ['안개의 나라', 'Land of Fog'], ['모래와 비단의 길', 'Sand & Silk Road'], ['무너지는 하늘', 'Falling Heaven'], ['저승 원정', 'Underworld'], ['마계', 'Demon Realm'], ['뒤집힌 조선', 'Mirror Joseon'], ['태초의 춤', 'Primordial Dance']];
  const DG_REL = [
    ['r1', '불씨 부적', 'Ember Charm', 'fire', 0.08, 0], ['r2', '화로 숯', 'Brazier Coal', 'fire', 0.12, -0.04], ['r3', '해치 갈기', 'Haechi Mane', 'fire', 0.06, 0.06],
    ['r4', '우물 물병', 'Well Flask', 'water', 0, 0.12], ['r5', '얼음 구슬', 'Frost Bead', 'water', 0.06, 0.04], ['r6', '용왕 비늘', 'Dragon Scale', 'water', 0.04, 0.1],
    ['r7', '천둥 북채', 'Thunder Stick', 'thunder', 0.1, 0], ['r8', '번개 쇠못', 'Lightning Nail', 'thunder', 0.14, -0.06], ['r9', '뇌공 깃', 'Thunder Plume', 'thunder', 0.07, 0.03],
    ['r10', '해 거울', 'Sun Mirror', 'light', 0.06, 0.06], ['r11', '연등', 'Lotus Lantern', 'light', 0.03, 0.1], ['r12', '삼족오 깃털', 'Samjoko Feather', 'light', 0.1, 0.02],
    ['r13', '장수 칼집', "General's Sheath", 'metal', 0.1, 0.02], ['r14', '놋쇠 방패', 'Brass Shield', 'metal', 0, 0.14], ['r15', '화살촉 꾸러미', 'Arrowhead Pack', 'metal', 0.12, 0],
    ['r16', '바람 부채', 'Wind Fan', 'wind', 0.08, 0.02], ['r17', '축지 짚신', 'Swift Sandals', 'wind', 0.05, 0.05], ['r18', '회오리 매듭', 'Whirl Knot', 'wind', 0.11, -0.03],
    ['r19', '혼불 등', 'Soulfire Lamp', 'dark', 0.1, 0], ['r20', '저승 명패', 'Underworld Tag', 'dark', 0.13, -0.05], ['r21', '바리 방울', "Bari's Bell", 'dark', 0.04, 0.08],
    ['r22', '약초 주머니', 'Herb Pouch', 'nature', 0, 0.12], ['r23', '덩굴 팔찌', 'Vine Bangle', 'nature', 0.06, 0.06], ['r24', '대장금 침통', "Janggeum's Needles", 'nature', 0.05, 0.08],
    ['r25', '처용 탈 조각', 'Cheoyong Mask Shard', 'light', 0.09, 0.09], ['r26', '도깨비 방망이', 'Goblin Club', 'metal', 0.12, 0.03], ['r27', '여우 구슬', 'Fox Bead', 'fire', 0.08, 0.05],
    ['r28', '이무기 여의주', 'Imugi Pearl', 'water', 0.1, 0.06], ['r29', '고문서 두루마리', 'Ancient Scroll', 'dark', 0.07, 0.07], ['r30', '사방신 인장', 'Four Gods Seal', 'nature', 0.1, 0.1]
  ].map(a => ({ id: a[0], n: a[1], en: a[2], el: a[3], a: a[4], h: a[5] }));
  const DG_RELM = Object.fromEntries(DG_REL.map(r => [r.id, r]));
  const DG_EV = [
    [['길 잃은 백성', '굴속에서 겁에 질린 백성을 만났다.'], ['A Lost Villager', 'A frightened villager hides in the cave.'], [['데려간다 (체력 −10%, 엽전 +300)', 'Escort (HP −10%, coins +300)', { hp: -0.1, gold: 300 }], ['길만 알려 준다 (체력 +10%)', 'Show the way (HP +10%)', { hp: 0.1 }]]],
    [['역신의 낙서', '벽에 역병의 주문이 새겨져 있다.'], ["Plague God's Scrawl", 'A plague spell is carved on the wall.'], [['지운다 (유물 하나)', 'Erase it (gain a relic)', { relic: 1, hp: -0.15 }], ['지나친다', 'Pass by', {}]]],
    [['무녀의 굿판', '버려진 굿판에 촛불이 아직 탄다.'], ["Shaman's Altar", 'Candles still burn on an abandoned altar.'], [['절한다 (체력 +25%)', 'Bow (HP +25%)', { hp: 0.25 }], ['제물을 챙긴다 (엽전 +500, 체력 −15%)', 'Take offerings (coins +500, HP −15%)', { gold: 500, hp: -0.15 }]]],
    [['도깨비 노름판', '도깨비가 내기를 건다.'], ["Goblin's Wager", 'A goblin offers a bet.'], [['건다 (반반: 유물 / 체력 −20%)', 'Bet (50%: relic / HP −20%)', { gamble: 1 }], ['사양한다', 'Decline', {}]]],
    [['고문서 상자', '이끼 낀 상자에 옛 기록이 있다.'], ['Old Chest', 'A mossy chest holds old records.'], [['연다 (신력석 +15)', 'Open (+15 god stones)', { stone: 15 }], ['그냥 둔다 (체력 +8%)', 'Leave it (HP +8%)', { hp: 0.08 }]]]
  ];
  function dgSt() { if (!S.dg) S.dg = { keys: DG_KEYS, day: today(), best: 0, wk: '', wkBest: 0, runs: 0, run: null }; const d = S.dg; if (d.day !== today()) { d.day = today(); d.keys = Math.max(d.keys || 0, DG_KEYS); } const wk = (() => { const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return t.toISOString().slice(0, 10); })(); if (d.wk !== wk) { d.wk = wk; d.wkBest = 0; } { const s2 = ms2('dg'); if (!!d.s2 !== s2) { d.s2 = s2; d.wkBest = 0; } } /*MODE-dgs*/ return d; }
  const dgAct = f => Math.min(10, 1 + Math.floor((f - 1) / 3));
  const dgRelNm = r => TT(r.n, r.en);
  function dgNodes(f) {
    if (f % 3 === 0) return [{ k: 'boss' }];
    const pool = ['fight', 'fight', 'elite', 'treasure', 'shrine', 'merchant', 'event', 'fight'], out = [];
    while (out.length < 3) { const k = pool[(Math.random() * pool.length) | 0]; if (out.filter(x => x.k === k).length < (k === 'fight' ? 2 : 1)) out.push({ k }); }
    if (!out.some(x => x.k === 'fight' || x.k === 'elite')) out[0] = { k: 'fight' };
    return out;
  }
  const DG_NODE = { fight: ['⚔', '전투', 'Battle'], elite: ['💀', '정예', 'Elite'], boss: ['👹', '굴 주인', 'Cave Lord'], treasure: ['🎁', '보물', 'Treasure'], shrine: ['⛩', '사당', 'Shrine'], merchant: ['🏮', '상인', 'Merchant'], event: ['❓', '사건', 'Event'] };
  /* MODE-dgr 새 전투: 유물 계열별 효과(불 탑 피해·물 금줄·번개 탑 속도·빛 장수 공격·쇠 성벽·바람 사거리·어둠 기술·자연 장수 체력), h = 사당 최대 체력 */
  function dgRelFx() { const run = dgSt().run; if (!run) return []; const els = S.team.map(id => (COMP[id] || {}).el); return run.rel.map(id => { const r = DG_REL_M(id); return r ? { id, el: r.el, a: r.a, h: r.h, k: els.includes(r.el) ? 1.5 : 1 } : null; }).filter(Boolean); }
  function dgRelTx(r) { return (r.a ? mdT('fx_' + r.el) + ' +' + Math.round(r.a * 100) + '%' : '') + (r.a && r.h ? ' · ' : '') + (r.h ? mdT('shrine') + ' ' + (r.h > 0 ? '+' : '') + Math.round(r.h * 100) + '%' : ''); }
  function dgFxSum(run) { const els = S.team.map(id => (COMP[id] || {}).el), m = {}; for (const id of run.rel) { const r = DG_REL_M(id); if (!r || !r.a) continue; m[r.el] = (m[r.el] || 0) + r.a * (els.includes(r.el) ? 1.5 : 1); } return Object.keys(m).map(e => mdT('fx_' + e) + ' +' + Math.round(m[e] * 100) + '% · ').join(''); }
  function dgBonus(run) { let a = 0, h = 0; const els = S.team.map(id => (COMP[id] || {}).el); for (const id of run.rel) { const r = DG_REL_M(id); if (!r) continue; const k = els.includes(r.el) ? 1.5 : 1; a += r.a * k; h += r.h * k; } return { a, h }; }
  function DG_REL_M(id) { return DG_RELM[id]; }
  function dgRandRel(run, n) { const own = new Set(run.rel), c = DG_REL.filter(r => !own.has(r.id)); const out = []; while (out.length < n && c.length) out.push(c.splice((Math.random() * c.length) | 0, 1)[0]); return out; }
  function dgNew() { const d = dgSt(); if (d.run) return dgModal(); if ((d.keys || 0) <= 0) { toast(TT('오늘 탐험 열쇠를 다 썼어요 (내일 2개)', 'No keys left today (2 tomorrow)')); return; } d.keys--; d.runs = (d.runs || 0) + 1; d.run = { f: 1, hpF: 1, rel: [], coin: 0, loot: { gold: 0, ore: 0, stone: 0, lsh: 0, hsh: 0 }, nodes: dgNodes(1) }; save(); dgModal(); }
  function dgModal() {
    const d = dgSt(), run = d.run;
    const head = '<style>.mbox:has(.dgbg){background:linear-gradient(rgba(14,10,28,.72),rgba(14,10,28,.82)),url(img/dg/dg_map.webp?v=1) center/cover!important}</style><i class="dgbg"></i><div style="text-align:center"><img src="img/dg/dg_gate.webp?v=1" alt="" style="width:64px;border-radius:10px"></div><h3 class="stroke">' + TT('역병 굴 탐험', 'Plague Cavern') + '</h3>'; /*DG3-head*/
    if (!run) {
      modal(head + '<p style="text-align:center;line-height:1.5">' + TT('갈림길에서 방을 골라 깊이 내려가요. 유물을 모으고, 3층마다 굴 주인을 쓰러뜨리세요. 체력은 층을 넘어 이어져요.', 'Pick rooms at each fork and go deeper. Collect relics; defeat a Cave Lord every 3 floors. HP carries over.') + '</p>' +
        '<div class="box" style="padding:10px;margin:8px 0;text-align:center">' + TT('최고 기록 ', 'Best ') + '<b style="color:#ffe27a">' + (d.best || 0) + TT('층', 'F') + '</b> · ' + TT('이번 주 ', 'This week ') + '<b>' + (d.wkBest || 0) + TT('층', 'F') + '</b> · ' + TT('열쇠 ', 'Keys ') + '<b>' + (d.keys || 0) + '/' + DG_KEYS + '</b></div>' +
        '<p style="font-size:var(--fs-tag);opacity:.85;text-align:center">' + '층마다 보상: 엽전·정련석, 3층마다 신력석·영웅 조각, 12층마다 전설 조각' + '</p>' +
        '<div class="row"><div class="btn ' + ((d.keys || 0) > 0 ? 'y' : 'dis') + '" data-act="dgNew">' + TT('탐험 시작 (열쇠 1)', 'Enter (1 key)') + '</div></div>' + (((d.buyDay === today() ? d.buyN : 0) || 0) < 2 ? '<p style="text-align:center;font-size:var(--fs-tag);opacity:.85;margin-top:8px">' + TT('열쇠 더 사기 (하루 2개) · 오늘 ', 'Buy keys (2/day) · today ') + ((d.buyDay === today() ? d.buyN : 0) || 0) + '/2</p><div class="row"><div class="btn r" data-act="dgKey" data-v="t">' + ic('torch') + ' 30</div><div class="btn b" data-act="dgKey" data-v="j">' + ic('jade') + ' 50</div></div>' : '')); /*DG2-keyui*/
      return;
    }
    const A = dgAct(run.f), b = dgBonus(run);
    const rel = run.rel.length ? run.rel.map(id => { const r = DG_REL_M(id); return '<span' + (id === run.nrel ? ' class="dgr-flash"' : '') /*DGR1-relnew*/ + ' title="' + dgRelNm(r) + '" style="display:inline-block;margin:2px;padding:2px 6px;border-radius:8px;background:rgba(255,255,255,.1);font-size:var(--fs-tag)">' + DG_ELI[r.el] + ' ' + dgRelNm(r) + '</span>'; }).join('') : '<span style="opacity:.6">' + TT('아직 유물이 없어요', 'No relics yet') + '</span>';
    const nodes = run.nodes.map((nd, i) => { const N = DG_NODE[nd.k]; return '<div class="btn ' + (nd.k === 'boss' ? 'r' : nd.k === 'elite' ? 'b' : 'g') + '" data-act="dgGo" data-v="' + i + '" style="flex:1;min-width:0;flex-direction:column;min-height:120px;font-size:var(--fs-tag);gap:2px"><img src="img/dg/dg_' + nd.k + '.webp?v=1" alt="" style="width:54px;height:auto;border-radius:8px;margin-bottom:4px;box-shadow:0 2px 6px rgba(0,0,0,.5)"><!--DG3-node-->' + TT(N[1], N[2]) + '</div>'; }).join('');
    modal(head + '<div style="text-align:center;font-size:var(--fs-tag)">' + TT('제 ' + run.f + ' 층 · ', 'Floor ' + run.f + ' · ') + TT(DG_ACT[A - 1][0], DG_ACT[A - 1][1]) + (run.f % 3 === 0 ? ' · <b style="color:#ff8a7a">' + TT('굴 주인', 'Cave Lord') + '</b>' : '') + '</div>' +
      '<div style="margin:8px 0"><div style="height:12px;border-radius:6px;background:rgba(0,0,0,.4);overflow:hidden"><i style="display:block;height:100%;width:' + Math.round(run.hpF * 100) + '%;background:linear-gradient(90deg,#5ee05a,#b8f27a)"></i></div><div style="font-size:var(--fs-tag);text-align:center;margin-top:2px">' + (ms2('dg') ? mdT('shrine') + ' ' + Math.round(run.hpF * 100) + '% · ' + dgFxSum(run) + mdT('shrine') + ' +' + Math.round(b.h * 100) : TT('체력 ', 'HP ') + Math.round(run.hpF * 100) + '% · ' + TT('공격 ', 'ATK ') + '+' + Math.round(b.a * 100) + '% · ' + TT('체력 ', 'HP ') + '+' + Math.round(b.h * 100)) /*MODE-dgh*/ + '% · ' + TT('엽전 ', 'Coins ') + fmt(run.coin) + '</div></div>' +
      '<div style="font-size:var(--fs-tag);margin:4px 0">' + TT('유물', 'Relics') + ' (' + run.rel.length + ')<br>' + rel + dgrRelNote(run) /*DGR1-rlist*/ + '</div>' +
      '<div style="font-size:var(--fs-tag);margin:8px 0 4px">' + TT('갈림길 · 방 하나를 고르세요', 'Fork · choose a room') + '</div><div class="row" style="gap:8px">' + nodes + '</div>' +
      '<div class="row"><div class="btn" data-act="dgQuit" style="background:#555">' + TT('탐험 끝내고 보상 받기', 'End run & claim') + '</div></div>');
  }
  function dgFloorLoot(run, f) { const L = run.loot; L.gold += 300 + 60 * f; L.ore += Math.round((2 + Math.floor(f / 2)) * 1.6); if (f % 3 === 0) { L.stone += Math.round((5 + f) * 1.6); L.hsh += 1; } if (f % 12 === 0) L.lsh += 1; /*ECO1-dg*/ }
  function dgNext(run) { dgFloorLoot(run, run.f); run.f++; run.nodes = dgNodes(run.f); const d = dgSt(); d.best = Math.max(d.best || 0, run.f - 1); d.wkBest = Math.max(d.wkBest || 0, run.f - 1); save(); }
  function dgGo(i) {
    const d = dgSt(), run = d.run; if (!run) return; const nd = run.nodes[i]; if (!nd) return;
    if (nd.k === 'fight' || nd.k === 'elite' || nd.k === 'boss') {
      const b = dgBonus(run), A = dgAct(run.f), chMax = Math.max(1, Math.min(S.chap || 1, chapters().length)), ch = Math.max(1, chMax - [2, 1, 0][run.f % 3]); /*DG4-floor: 내 진행 근처 장, 굴 주인 층은 2장 아래*/
      S.nextMode = 'dungeon'; S.nextDG = { kind: nd.k, ch, hpK: nd.k === 'boss' ? (1 + 0.1 * (run.f - 1)) * 0.7 : (1 + 0.11 * (run.f - 1)) * (nd.k === 'elite' ? 1.25 : 1) /*DG5*/, hpF: run.hpF, atkK: 1 + b.a, hpMul: 1 + b.h }; save(); closeModal(); startBattle(ch); return;
    }
    if (nd.k === 'treasure') { const c = dgRandRel(run, 3); modal('<h3 class="stroke">' + '<img src="img/dg/dg_treasure.webp?v=1" alt="" style="width:40px;vertical-align:middle;border-radius:6px;margin-right:6px">' + TT('보물 · 유물 하나', 'Treasure · pick a relic') /*DG4-t*/ + '</h3>' + c.map(r => '<div class="btn g" data-act="dgRel" data-v="' + r.id + '" style="margin:6px 0;flex-direction:column">' + DG_ELI[r.el] + ' ' + dgRelNm(r) + '<small>' + (ms2('dg') ? dgRelTx(r) : TT('공격 ', 'ATK ') + '+' + Math.round(r.a * 100) + '% · ' + TT('체력 ', 'HP ') + (r.h >= 0 ? '+' : '') + Math.round(r.h * 100) + '%') /*MODE-dgt*/ + '</small></div>').join('') + '<p style="font-size:var(--fs-tag);opacity:.8;text-align:center">' + TT('출전 영웅과 같은 계열이면 효과 1.5배', '×1.5 if a deployed hero shares the element') + '</p>' + dgrRelNote() /*DGR1-tr*/); return; }
    if (nd.k === 'shrine') { modal('<h3 class="stroke">' + '<img src="img/dg/dg_shrine.webp?v=1" alt="" style="width:40px;vertical-align:middle;border-radius:6px;margin-right:6px">' + TT('사당', 'Shrine') /*DG4-s*/ + '</h3><div class="row"><div class="btn g" data-act="dgShrine" data-v="heal">' + TT('기도 (체력 +40%)', 'Pray (HP +40%)') + '</div></div><div class="row"><div class="btn b" data-act="dgShrine" data-v="bless">' + TT('축복 (무작위 유물)', 'Blessing (random relic)') + '</div></div>' + dgrRelNote() /*DGR1-sh*/); return; }
    if (nd.k === 'merchant') { const c = dgRandRel(run, 3); dgGo.sale = c; modal('<h3 class="stroke">' + '<img src="img/dg/dg_merchant.webp?v=1" alt="" style="width:40px;vertical-align:middle;border-radius:6px;margin-right:6px">' + TT('떠돌이 상인', 'Wandering Merchant') /*DG4-m*/ + '</h3><p style="text-align:center">' + TT('탐험 엽전 ', 'Run coins ') + fmt(run.coin) + '</p>' + c.map((r, k) => { const p = 400 + 100 * k; return '<div class="btn ' + (run.coin >= p ? 'y' : 'dis') + '" data-act="dgBuy" data-v="' + r.id + ':' + p + '" style="margin:6px 0">' + DG_ELI[r.el] + ' ' + dgRelNm(r) + ' · ' + fmt(p) + '</div>'; }).join('') + dgrRelNote() /*DGR1-mc*/ + '<div class="row"><div class="btn" data-act="dgSkip" style="background:#555">' + TT('지나간다', 'Leave') + '</div></div>'); return; }
    if (nd.k === 'event') { const E = DG_EV[(Math.random() * DG_EV.length) | 0]; dgGo.ev = E; modal('<h3 class="stroke">❓ ' + TT(E[0][0], E[1][0]) + '</h3><p style="text-align:center;line-height:1.5">' + TT(E[0][1], E[1][1]) + '</p>' + E[2].map((o, k) => '<div class="btn b" data-act="dgEv" data-v="' + k + '" style="margin:6px 0">' + TT(o[0], o[1]) + '</div>').join('')); return; }
  }
  function dgAfterRoom(msg) { const run = dgSt().run; if (!run) return; dgNext(run); if (msg) toast(msg); dgModal(); }
  function dgGain(id) { const run = dgSt().run; if (run && id && !run.rel.includes(id)) { run.rel.push(id); run.nrel = id; /*DGR1-gain*/ } }
  function dgEnd(r) {
    meta.classList.remove('off'); try { window.JZB && window.JZB.hide && window.JZB.hide(); } catch (e) {}
    const d = dgSt(), run = d.run; if (!run) { refresh(); return; }
    run.coin += Math.round((r.gold || 0) * 0.6) + (r.win ? 150 : 0);
    if (r.win) { run.hpF = Math.max(0.2, Math.min(1, (r.php != null ? r.php : run.hpF) + 0.15)); const boss = run.nodes.some(n => n.k === 'boss'); if (boss) { const c = dgRandRel(run, 1)[0]; if (c) dgGain(c.id); } dgNext(run); refresh(); toast(TT('층 돌파! 제 ' + (run.f - 1) + ' 층', 'Floor ' + (run.f - 1) + ' cleared!')); dgModal(); }
    else { refresh(); dgFinish(true); }
  }
  function dgFinish(dead) {
    const d = dgSt(), run = d.run; if (!run) return; const L = run.loot, f = run.f - 1;
    S.gold += L.gold; eqx(); S.ore = (S.ore || 0) + L.ore; S.stone += L.stone; S.lsh = (S.lsh || 0) + L.lsh;
    const dgrH = {}; if (L.hsh) { const own = COMPS.filter(c => S.comps[c.id] && S.comps[c.id].own); for (let i = 0; i < L.hsh * 2 && own.length; i++) { const hid = own[(Math.random() * own.length) | 0].id; S.comps[hid].sh += 1; dgrH[hid] = (dgrH[hid] || 0) + 1; } } dgrMark(L, dgrH); /*DGR1-fin 누가 몇 개 받았나 기록, 탭 새로 받음 점*/
    d.run = null; save(); refresh(); setTimeout(() => { try { rkPost(true); } catch (e) {} }, 1500); /*DG2-fin*/
    dgrModal(dead, f, L, dgrH, run.rel.length); /*DGR1-modal 받은 것 + 어디에 있나 + 바로가기*/
  }
  /* DGR1-fn 던전 보상 창 '받은 것 + 어디에 있나', 탭 '새로 받음' 점, 유물 설명 */
  function dgrCss() { if (document.getElementById('dgrCss')) return; const st = document.createElement('style'); st.id = 'dgrCss';
    st.textContent = '.dgr-h{font-size:var(--fs-tag);margin:10px 0 2px;color:#ffe27a;text-align:left}.dgr-row{display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:6px 8px;margin:5px 0;text-align:left}' +
      '.dgr-ic{flex:0 0 38px;height:38px;display:flex;align-items:center;justify-content:center}.dgr-ic .ic,.dgr-ic svg{width:34px;height:34px}.dgr-tx{flex:1;min-width:0;line-height:1.25}.dgr-tx b.dgr-n{color:#ffe27a;font-size:var(--fs-tag)}.dgr-tx span{font-size:var(--fs-tag)}.dgr-tx small{display:block;font-size:var(--fs-tag);opacity:.85;margin-top:1px}' +
      '.btn.dgr-go{flex:0 0 auto;min-height:0;height:auto;padding:7px 9px;font-size:var(--fs-tag);margin:0;white-space:nowrap;width:auto;min-width:0}.dgr-hs{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.dgr-hs span{display:inline-flex;align-items:center;gap:3px;background:rgba(255,255,255,.1);border-radius:14px;padding:2px 7px 2px 2px;font-size:var(--fs-tag)}' +
      '.dgr-hs i{display:inline-block;width:24px;height:24px;border-radius:50%;background:#333 center/cover;border:1px solid rgba(255,255,255,.5)}.dgr-hs b{color:#9fe870}.dgr-lb{display:flex;align-items:center;gap:5px;margin-top:3px;font-size:var(--fs-tag)}.dgr-lb i{flex:1;height:7px;border-radius:4px;background:rgba(0,0,0,.45);overflow:hidden;max-width:110px}.dgr-lb i i{display:block;height:100%;background:linear-gradient(90deg,#ffb04a,#ffe27a);max-width:none}' +
      '.dgr-rn{font-size:var(--fs-tag);opacity:.85;color:#bfe3ff;margin-top:3px}.dgr-rn.on{opacity:1;color:#ffe27a}.dgr-hint{font-size:var(--fs-tag);opacity:.75;text-align:center;margin:4px 0 0}' +
      '@keyframes dgrDot{0%,100%{box-shadow:0 0 0 0 rgba(255,70,50,.9)}50%{box-shadow:0 0 0 5px rgba(255,70,50,.15),0 0 10px 4px rgba(255,120,60,.8)}}.dot.dgr-new{animation:dgrDot 1.1s ease-in-out infinite}' +
      '@keyframes dgrF{0%,100%{box-shadow:0 0 0 0 rgba(255,226,122,0)}50%{box-shadow:0 0 0 4px rgba(255,226,122,.95),0 0 18px 6px rgba(255,200,80,.7)}}.dgr-flash{animation:dgrF .75s ease-in-out 4}';
    document.head.appendChild(st); }
  function dgrHas(k) { return !!(S.dgNew && S.dgNew[k]); }
  function dgrDots(dots) { dgrCss(); const n = S.dgNew; if (n) for (const k in n) if (n[k]) dots[k] = true; }
  function dgrSeen(k) { if (S.dgNew && S.dgNew[k]) { delete S.dgNew[k]; save(); } }
  function dgrMark(L, H) { const n = S.dgNew = S.dgNew || {}; if (L.ore > 0) n.equip = 1; if (L.stone > 0) n.power = 1; if (L.lsh > 0) n.shop = 1; if (Object.keys(H).length) n.comp = 1; dgrGo.h = Object.keys(H); }
  function dgrRelNote(run) { dgrCss(); const nw = run && run.nrel; if (run) delete run.nrel; return '<div class="dgr-rn' + (nw ? ' on' : '') + '">' + TT('이번 탐험 동안만 효과가 있어요', 'Only works during this run') + '</div>'; }
  function dgrGo(v) { closeModal(); tab = v; dgrSeen(v); renderLobby();
    setTimeout(() => { try { const pg = document.querySelector('#s-lobby .pg.on'); if (!pg) return; let els = []; if (v === 'shop') els = [pg.querySelector('.lsh')]; else if (v === 'comp') els = (dgrGo.h || []).map(id => pg.querySelector('.card[data-v="' + id + '"]')); els = els.filter(Boolean); if (!els.length) els = [pg.querySelector('.hdr')].filter(Boolean);
      if (els[0]) els[0].scrollIntoView({ block: 'center', behavior: 'smooth' }); els.forEach(e => { e.classList.remove('dgr-flash'); void e.offsetWidth; e.classList.add('dgr-flash'); setTimeout(() => e.classList.remove('dgr-flash'), 3300); }); } catch (e) {} }, 150); }
  function dgrModal(dead, f, L, H, nRel) { dgrCss();
    const ORE = '<svg class="ic" viewBox="0 0 64 64"><path d="M12 40 L22 16 L44 10 L56 32 L42 54 L18 52 Z" fill="#8fb4d8" stroke="#22324a" stroke-width="4" stroke-linejoin="round"/><path d="M22 16 L32 33 L44 10 M32 33 L18 52 M32 33 L56 32 M32 33 L42 54" stroke="#e2f2ff" stroke-width="2.5" fill="none" opacity=".8"/></svg>';
    const row = (icon, n, nm, where, go, extra) => '<div class="dgr-row"><div class="dgr-ic">' + icon + '</div><div class="dgr-tx"><div><b class="dgr-n">+' + fmt(n) + '</b> <span>' + nm + '</span></div><small>' + where + '</small>' + (extra || '') + '</div>' + (go ? '<div class="btn ' + go[2] + ' dgr-go" data-act="dgrGo" data-v="' + go[0] + '">' + go[1] + '</div>' : '') + '</div>';
    const hs = Object.keys(H).sort((a, b) => H[b] - H[a]), hn = hs.reduce((a, k) => a + H[k], 0), ln = S.lsh || 0;
    let rows = '';
    if (L.gold > 0) rows += row(ic('coin'), L.gold, TT('엽전', 'Coins'), TT('위쪽 엽전 칸 · 어디서나 써요', 'Top bar · spend anywhere'));
    if (L.ore > 0) rows += row(ORE, L.ore, TT('정련석', 'Ore'), TT('장비 탭 · 장비 강화에 써요', 'Equip tab · used to upgrade gear'), ['equip', TT('장비 탭 열기', 'Open Equip'), 'b']);
    if (L.stone > 0) rows += row(ic('stone'), L.stone, TT('신력석', 'Spirit stones'), TT('신력 탭 · 기술 별 올리기에 써요', 'Spirit tab · used to star up skills'), ['power', TT('신력 탭 열기', 'Open Spirit'), 'p']);
    if (L.lsh > 0) rows += row(ic('star'), L.lsh, TT('전설 조각', 'Legend shards'), TT('상점 탭 · 100개 = 전설 장비 선택 상자', 'Shop tab · 100 = Legendary gear chest'), ['shop', TT('상점에서 보기', 'View in Shop'), 'y'],
      '<div class="dgr-lb"><span>' + TT('모은 조각', 'Shards held') + '</span><b>' + ln + '/' + LSH_NEED + '</b><i><i style="width:' + Math.min(100, ln / LSH_NEED * 100) + '%"></i></i></div>');
    if (hn > 0) rows += row(ic('tComp'), hn, TT('영웅 조각', 'Hero shards'), TT('영웅 탭 · 아래 영웅들에게 들어갔어요', 'Heroes tab · went to these heroes'), ['comp', TT('영웅 탭 열기', 'Open Heroes'), 'g'],
      '<div class="dgr-hs">' + hs.map(id => { const c = COMP[id] || {}; return '<span><i style="background-image:url(' + c.img + ')"></i><em>' + (c.n || id) + '</em><b>+' + H[id] + '</b></span>'; }).join('') + '</div>');
    modal('<h3 class="stroke">' + (dead ? TT('탐험 실패', 'Run Over') : TT('탐험 종료', 'Run Ended')) + '</h3><div style="text-align:center;font-size:var(--fs-tag)">' + TT('도달한 층 ', 'Floors cleared ') + '<b style="color:#ffe27a">' + f + '</b></div>' +
      '<div class="dgr-h stroke-s">' + TT('받은 것', 'You got') + '</div>' + (rows || '<p style="text-align:center;opacity:.8">' + TT('받은 것이 없어요', 'Nothing gained') + '</p>') +
      (rows.indexOf('dgrGo') >= 0 ? '<p class="dgr-hint">' + TT('단추를 누르면 그곳으로 가요', 'Tap a button to go there') + '</p>' : '') +
      (nRel ? '<p class="dgr-hint" style="color:#bfe3ff;opacity:.9">' + TT('유물은 탐험이 끝나면 사라져요', 'Relics vanish when the run ends') + '</p>' : '') +
      '<div class="row"><div class="btn y" data-act="dg">' + TT('확인', 'OK') + '</div></div>');
  }
  function couponModal() {
    modal('<h3 class="stroke">쿠폰 입력</h3><p style="text-align:center">행사 코드를 입력하세요</p>' +
      '<div class="row"><input id="cpnIn" class="xcpn" type="text" maxlength="32" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="쿠폰 코드"></div>' +
      '<div class="row"><div class="btn y" data-act="cpnUse">확인</div></div>');
    const i = $('#cpnIn', root); if (i) setTimeout(() => i.focus(), 60);
  }
  function useCoupon() {   /* SEC2-use 서버 판정만. 서버 기록(Firestore)이 안 될 때만 기기 기록(S.cpn)으로 한 번 */
    const i = $('#cpnIn', root), code = (i ? i.value : '').trim().toUpperCase();
    if (!code) return;
    S.cpn = S.cpn || {};
    const grant = (kk, rw) => {
      if (rw.allHero) { for (const cc of COMPS) { const x = S.comps[cc.id]; if (x && !x.own) { x.own = true; x.lv = Math.max(x.lv || 1, 1); x.star = Math.max(x.star || 1, 1); } } S.cpn[kk] = (S.cpn[kk] || 0) + 1; save(); closeModal(); refresh(); toast(window.IS_EN ? 'Admin coupon: all heroes unlocked' : '관리자 쿠폰: 모든 영웅을 쓸 수 있어요'); return; }
      if (rw.mbow) { if (S.mbow) { toast('신화 활은 계정당 한 번이에요'); return; } S.cpn[kk] = 1; closeModal(); grantMbow(); return; }
      if (rw.starter) { if (S.starter) { toast('스타트팩은 계정당 한 번이에요'); return; } S.cpn[kk] = 1; grantStarter(); return; }
      const jade = Math.max(0, Math.min(100000, Math.floor(+rw.jade || 0)));
      S.cpn[kk] = (S.cpn[kk] || 0) + 1; S.jade += jade; save(); closeModal(); toast('쿠폰 보상: 옥 ' + fmt(jade)); refresh();
    };
    const u = accUser();
    if (!u || typeof u.getIdToken !== 'function') { toast(accOnline() ? '로그인하면 쿠폰을 쓸 수 있어요' : 'hankuk-in.com 에서 로그인하면 쿠폰을 쓸 수 있어요'); return; }
    if (useCoupon.busy) return; useCoupon.busy = 1;
    (async () => {
      let r = null;
      try {
        const tk = await Promise.race([u.getIdToken(), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 6000))]);
        const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
        const res = await fetch('/api/kzcoupon/redeem', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tk }, body: JSON.stringify({ code }), signal: ctl.signal });
        clearTimeout(tm); r = await res.json().catch(() => null);
      } catch (e) { r = null; }
      useCoupon.busy = 0;
      if (!r) { toast('쿠폰 서버에 연결하지 못했어요. 잠시 뒤 다시 해 주세요'); return; }
      if (!r.ok) { toast(r.code === 'USED' ? '이미 쓴 코드예요' : r.code === 'NO_COUPON' ? '없는 코드예요' : r.code === 'ADMIN_ONLY' ? '관리자만 쓸 수 있는 코드예요' : r.code === 'LOGIN_REQUIRED' ? '다시 로그인해 주세요' : '쿠폰을 확인하지 못했어요'); return; }
      const kk = String(r.key || ''); if (!kk || !r.receipt || !r.reward) { toast('쿠폰을 확인하지 못했어요'); return; }
      S.cpnR = S.cpnR || {}; const rid = String(r.receipt.sig || '').slice(0, 16); if (!rid || S.cpnR[rid]) return; S.cpnR[rid] = 1;
      if (r.mode !== 'server' && S.cpn[kk] && !r.reward.rep) { toast('이미 쓴 코드예요'); return; }
      grant(kk, r.reward);
    })();
  }
  /* SET1-modal 설정 창: 어두운 단색 판·묶음 머리글·한 줄 '이름 ··· 값'·강조색 금색 하나·머리 고정. 글자는 12개 언어 직접(번역층은 hkacc 클래스로 건너뜀).
     항목·동작은 예전 그대로: UG1-lang 언어, KZRUN1-fb 의견 보내기, FEEL1-shake 화면 흔들림, SM1-exitbtn 게임 종료(앱에서만), 음악·효과음 음량(11-27) */
  const XS_LI = { ko: 0, en: 1, zh: 2, 'zh-TW': 3, ja: 4, vi: 5, fr: 6, es: 7, pt: 8, id: 9, th: 10, ar: 11 };
  const XS_T = {
    title: ['설정', 'Settings', '设置', '設定', '設定', 'Cài đặt', 'Paramètres', 'Ajustes', 'Configurações', 'Pengaturan', 'การตั้งค่า', 'الإعدادات'],
    sound: ['소리', 'Sound', '声音', '聲音', 'サウンド', 'Âm thanh', 'Son', 'Sonido', 'Som', 'Suara', 'เสียง', 'الصوت'],
    music: ['음악', 'Music', '音乐', '音樂', '音楽', 'Nhạc', 'Musique', 'Música', 'Música', 'Musik', 'เพลง', 'الموسيقى'],
    sfx: ['효과음', 'Sound effects', '音效', '音效', '効果音', 'Hiệu ứng âm thanh', 'Effets sonores', 'Efectos de sonido', 'Efeitos sonoros', 'Efek suara', 'เอฟเฟกต์เสียง', 'المؤثرات الصوتية'],
    vib: ['진동', 'Vibration', '振动', '震動', '振動', 'Rung', 'Vibration', 'Vibración', 'Vibração', 'Getaran', 'การสั่น', 'الاهتزاز'],
    disp: ['화면·조작', 'Display & controls', '画面与操作', '畫面與操作', '画面・操作', 'Màn hình & điều khiển', 'Affichage et commandes', 'Pantalla y controles', 'Tela e controles', 'Layar & kontrol', 'หน้าจอและการควบคุม', 'الشاشة والتحكم'],
    gfx: ['화질', 'Graphics', '画质', '畫質', '画質', 'Đồ họa', 'Graphismes', 'Gráficos', 'Gráficos', 'Grafis', 'กราฟิก', 'الرسومات'],
    gH: ['높음', 'High', '高', '高', '高', 'Cao', 'Élevée', 'Alta', 'Alta', 'Tinggi', 'สูง', 'عالية'],
    gM: ['보통', 'Medium', '中', '中', '中', 'Trung bình', 'Moyenne', 'Media', 'Média', 'Sedang', 'กลาง', 'متوسطة'],
    gL: ['낮음(빠름)', 'Low (fast)', '低（流畅）', '低（流暢）', '低（軽い）', 'Thấp (nhanh)', 'Basse (rapide)', 'Baja (rápida)', 'Baixa (rápida)', 'Rendah (cepat)', 'ต่ำ (เร็ว)', 'منخفضة (أسرع)'],
    shake: ['화면 흔들림', 'Screen shake', '屏幕震动', '畫面震動', '画面の揺れ', 'Rung màn hình', "Tremblement d'écran", 'Temblor de pantalla', 'Tremor da tela', 'Guncangan layar', 'หน้าจอสั่น', 'اهتزاز الشاشة'],
    sN: ['보통', 'Normal', '正常', '正常', '標準', 'Bình thường', 'Normal', 'Normal', 'Normal', 'Normal', 'ปกติ', 'عادي'],
    sW: ['약하게', 'Weak', '减弱', '減弱', '弱め', 'Nhẹ', 'Faible', 'Suave', 'Fraco', 'Lemah', 'เบา', 'خفيف'],
    sO: ['끄기', 'Off', '关闭', '關閉', 'オフ', 'Tắt', 'Désactivé', 'Desactivado', 'Desligado', 'Mati', 'ปิด', 'إيقاف'],
    cutin: ['영웅 컷인', 'Hero cut-in', '英雄特写', '英雄特寫', 'ヒーローカットイン', 'Cảnh cắt anh hùng', 'Cinématique de héros', 'Escena de héroe', 'Cena de herói', 'Cut-in pahlawan', 'คัตอินฮีโร่', 'لقطة البطل'],
    lang: ['언어', 'Language', '语言', '語言', '言語', 'Ngôn ngữ', 'Langue', 'Idioma', 'Idioma', 'Bahasa', 'ภาษา', 'اللغة'],
    acct: ['계정', 'Account', '账号', '帳號', 'アカウント', 'Tài khoản', 'Compte', 'Cuenta', 'Conta', 'Akun', 'บัญชี', 'الحساب'],
    guest: ['로그인 안 함', 'Not signed in', '未登录', '未登入', '未ログイン', 'Chưa đăng nhập', 'Non connecté', 'Sin iniciar sesión', 'Não conectado', 'Belum masuk', 'ยังไม่ได้เข้าสู่ระบบ', 'لم يتم تسجيل الدخول'],
    local: ['이 기기에 저장 중', 'Saved on this device', '保存在本设备', '儲存在本裝置', 'この端末に保存中', 'Lưu trên thiết bị này', 'Enregistré sur cet appareil', 'Guardado en este dispositivo', 'Salvo neste dispositivo', 'Tersimpan di perangkat ini', 'บันทึกในอุปกรณ์นี้', 'محفوظ على هذا الجهاز'],
    offHint: ['hankuk-in.com 에서 로그인할 수 있어요', 'Sign in at hankuk-in.com', '可在 hankuk-in.com 登录', '可在 hankuk-in.com 登入', 'hankuk-in.com でログインできます', 'Đăng nhập tại hankuk-in.com', 'Connexion sur hankuk-in.com', 'Inicia sesión en hankuk-in.com', 'Entre em hankuk-in.com', 'Masuk di hankuk-in.com', 'เข้าสู่ระบบที่ hankuk-in.com', 'سجّل الدخول عبر hankuk-in.com'],
    synced: ['계정에 저장 중', 'Saved to your account', '已保存到账号', '已儲存到帳號', 'アカウントに保存中', 'Đã lưu vào tài khoản', 'Enregistré sur le compte', 'Guardado en la cuenta', 'Salvo na conta', 'Tersimpan di akun', 'บันทึกในบัญชี', 'محفوظ في الحساب'],
    google: ['구글 로그인', 'Google', 'Google 登录', 'Google 登入', 'Google', 'Google', 'Google', 'Google', 'Google', 'Google', 'Google', 'Google'],
    email: ['이메일', 'Email', '邮箱', '電子郵件', 'メール', 'Email', 'E-mail', 'Correo', 'E-mail', 'Email', 'อีเมล', 'البريد'],
    saveNow: ['기록 맞추기', 'Sync now', '立即同步', '立即同步', '今すぐ同期', 'Đồng bộ', 'Synchroniser', 'Sincronizar', 'Sincronizar', 'Sinkronkan', 'ซิงค์ตอนนี้', 'مزامنة الآن'],
    logout: ['로그아웃', 'Sign out', '退出登录', '登出', 'ログアウト', 'Đăng xuất', 'Déconnexion', 'Cerrar sesión', 'Sair', 'Keluar', 'ออกจากระบบ', 'تسجيل الخروج'],
    support: ['정보·지원', 'Info & support', '信息与支持', '資訊與支援', '情報・サポート', 'Thông tin & hỗ trợ', 'Infos et assistance', 'Información y soporte', 'Informações e suporte', 'Info & dukungan', 'ข้อมูลและการสนับสนุน', 'المعلومات والدعم'],
    coupon: ['쿠폰 입력', 'Enter coupon', '输入兑换码', '輸入兌換碼', 'クーポン入力', 'Nhập mã quà', 'Saisir un code', 'Canjear cupón', 'Resgatar cupom', 'Masukkan kupon', 'ใส่คูปอง', 'إدخال قسيمة'],
    fb: ['의견 보내기', 'Send feedback', '发送反馈', '傳送意見', 'ご意見を送る', 'Gửi góp ý', 'Envoyer un avis', 'Enviar comentarios', 'Enviar feedback', 'Kirim masukan', 'ส่งความคิดเห็น', 'إرسال ملاحظات'],
    runlog: ['판 기록', 'Run log', '对局记录', '對局紀錄', 'プレイ記録', 'Nhật ký trận', 'Historique des parties', 'Registro de partidas', 'Histórico de partidas', 'Riwayat main', 'บันทึกการเล่น', 'سجل الجولات'],
    opening: ['오프닝 다시 보기', 'Replay opening', '重看开场', '重看開場', 'オープニング再生', 'Xem lại mở đầu', "Revoir l'intro", 'Ver la introducción', 'Rever a abertura', 'Putar ulang pembuka', 'ดูฉากเปิดอีกครั้ง', 'إعادة المقدمة'],
    terms: ['유료 상품 안내·환불', 'Purchases & refunds', '付费商品与退款', '付費商品與退款', '有料商品・返金', 'Mua hàng & hoàn tiền', 'Achats et remboursements', 'Compras y reembolsos', 'Compras e reembolsos', 'Pembelian & pengembalian dana', 'การซื้อและการคืนเงิน', 'المشتريات والاسترداد'],
    privacy: ['개인정보 처리방침', 'Privacy policy', '隐私政策', '隱私權政策', 'プライバシーポリシー', 'Chính sách quyền riêng tư', 'Confidentialité', 'Privacidad', 'Privacidade', 'Kebijakan privasi', 'นโยบายความเป็นส่วนตัว', 'سياسة الخصوصية'],
    ver: ['버전', 'Version', '版本', '版本', 'バージョン', 'Phiên bản', 'Version', 'Versión', 'Versão', 'Versi', 'เวอร์ชัน', 'الإصدار'],
    reset: ['처음부터 다시', 'Start over', '从头开始', '從頭開始', '最初からやり直す', 'Chơi lại từ đầu', 'Recommencer', 'Empezar de nuevo', 'Recomeçar', 'Mulai dari awal', 'เริ่มใหม่ตั้งแต่ต้น', 'البدء من جديد'],
    exit: ['게임 종료', 'Quit game', '退出游戏', '退出遊戲', 'ゲーム終了', 'Thoát game', 'Quitter le jeu', 'Salir del juego', 'Sair do jogo', 'Keluar game', 'ออกจากเกม', 'الخروج من اللعبة']
  };
  const xsT = k => { const a = XS_T[k] || [k]; const i = XS_LI[window.JZL || 'ko']; return a[i == null ? 1 : i] || a[1] || a[0]; };
  const xsE = s => String(s == null ? '' : s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
  const XS_CHK = '<svg class="xs-ch" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
  function xsCss() {   /* SET1-css 설정 창 전용(.xset 안에서만) */
    if (document.getElementById('xsetCss')) return;
    const st = document.createElement('style'); st.id = 'xsetCss';
    st.textContent = '.mbox.xset{width:600px;max-height:1010px;padding:0!important;display:flex;flex-direction:column;overflow:hidden;background:#161a23!important;border:2px solid #2f3544!important;border-radius:22px!important;box-shadow:0 18px 44px rgba(0,0,0,.6)!important;font-weight:600;letter-spacing:-.2px;color:#e5e8ef}' +
      '.mbox.xset.xs-re,.modal.xs-re{animation:none!important}' +
      '.xset .xs-hd{flex:0 0 auto;position:relative;height:80px;display:flex;align-items:center;justify-content:center;gap:10px;border-bottom:1px solid #272d3a;padding:0 84px}' +
      '.xset .xs-hd h3{margin:0;font-size:var(--fs-body);font-weight:800;color:#f1f3f7;text-shadow:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.xset .xs-bk{position:absolute;left:12px;top:12px;width:56px;height:56px;display:flex;align-items:center;justify-content:center;color:#9aa2b3;cursor:pointer;border-radius:12px;transform:scaleX(-1)}' +
      '.mbox.xset>.x{right:12px!important;top:12px!important;left:auto!important;width:56px!important;height:56px!important;background:none!important;box-shadow:none!important;border:0!important;border-radius:12px!important;color:#9aa2b3!important;font-size:var(--fs-body)!important;font-weight:400!important;text-shadow:none!important;filter:none!important}' +
      '.mbox.xset>.x:active,.xset .xs-bk:active{background:rgba(255,255,255,.06)!important;transform:none}' +
      '.xset .xs-bd{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:2px 28px 22px;scrollbar-width:thin;scrollbar-color:#3a4150 transparent}' +
      '.xset .xs-h{margin:16px 0 2px;font-size:var(--fs-tag);font-weight:700;color:#7d8699;letter-spacing:.2px}' +
      '.xset .xs-r{display:flex;align-items:center;gap:16px;min-height:58px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.065);font-size:var(--fs-tag);color:#e5e8ef}' +
      '.xset .xs-r.xs-a{cursor:pointer}.xset .xs-r.xs-a:active{background:rgba(255,255,255,.04)}' +
      '.xset .xs-l{flex:1 1 auto;min-width:0;line-height:1.2;overflow-wrap:anywhere}' +
      '.xset .xs-l small{display:block;margin-top:3px;font-size:var(--fs-tag);font-weight:500;color:#8b93a5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.xset .xs-v{flex:0 1 auto;min-width:0;display:flex;align-items:center;gap:14px;color:#9ba3b4;font-size:var(--fs-tag)}' +
      '.xset .xs-v>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.xset .xs-ch{flex:0 0 auto;color:#6c7486}' +
      '.xset input[type=range]{width:190px;height:30px;margin:0;accent-color:#e2b64e;background:none}' +
      '.xset input[type=range].dim{opacity:.35}' +
      '.xset select{height:46px;min-width:150px;max-width:250px;padding:0 38px 0 14px;font:inherit;font-size:var(--fs-tag);font-weight:600;color:#e5e8ef;background:#1e2330 url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%238b93a5%27 stroke-width=%272.4%27%3E%3Cpath d=%27M6 9l6 6 6-6%27/%3E%3C/svg%3E") no-repeat right 12px center/18px;border:1px solid #363d4e;border-radius:10px;-webkit-appearance:none;appearance:none;text-overflow:ellipsis}' +
      '.xset select option{background:#1e2330;color:#e5e8ef}' +
      '.xset .xs-sw{position:relative;flex:0 0 auto;width:62px;height:34px;border-radius:17px;background:#353b49;cursor:pointer;transition:background .15s}' +
      '.xset .xs-sw i{position:absolute;top:4px;left:4px;width:26px;height:26px;border-radius:50%;background:#aeb4c2;transition:left .15s,background .15s}' +
      '.xset .xs-sw.on{background:#e2b64e}.xset .xs-sw.on i{left:32px;background:#fff}' +
      '.xset .xs-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 16px;border:1px solid #3a4253;border-radius:12px;background:#1e2330;color:#e5e8ef;font-size:var(--fs-tag);font-weight:700;cursor:pointer;white-space:nowrap;text-align:center;line-height:1.1;min-width:0}' +
      '.xset .xs-b:active{background:#262c3b}.xset .xs-b.dg{color:#ff7d73}' +
      '.xset .xs-b .gi{display:inline-block;width:20px;height:20px;border-radius:50%;flex:0 0 auto;background:conic-gradient(from -45deg,#c9ced9 0 100%);-webkit-mask:radial-gradient(circle,transparent 38%,#000 40%);mask:radial-gradient(circle,transparent 38%,#000 40%)}' +
      '.xset .xacc.xs-acc{padding:0;margin:0;text-align:start;background:none;border:0;box-shadow:none}.xset .xs-acc .xs-v{flex:0 0 auto;gap:8px}.xset .xs-sp{flex:0 0 62px}' +
      '.xset .xs-g{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.xset .xs-g .xs-b{height:54px;white-space:normal;padding:0 10px}' +
      '.xset .xs-lk{display:flex;justify-content:center;flex-wrap:wrap;gap:6px 22px;margin-top:14px;font-size:var(--fs-tag)}.xset .xs-lk a{color:#8b93a5;text-decoration:underline;text-underline-offset:3px}' +
      '.xset .xs-dz{display:flex;gap:10px;margin-top:18px}.xset .xs-dz .xs-b{flex:1;height:52px;white-space:normal}' +
      '.xset .xs-ft{margin-top:12px;text-align:center;font-size:var(--fs-tag);color:#646c7d;direction:ltr}' +
      '.xset .xs-lg{display:flex;align-items:center;gap:12px;min-height:58px;padding:0 6px;border-bottom:1px solid rgba(255,255,255,.065);font-size:var(--fs-tag);cursor:pointer;color:#e5e8ef}' +
      '.xset .xs-lg.cur{color:#e2b64e}.xset .xs-lg span{flex:1}.xset .xs-lg b{font-weight:700;color:#e2b64e}' +
      '.xset[dir=rtl]>.x{right:auto!important;left:12px!important}.xset[dir=rtl] .xs-bk{left:auto;right:12px;transform:none}.xset[dir=rtl] .xs-ch{transform:scaleX(-1)}' +
      '.xset[dir=rtl] select{padding:0 14px 0 38px;background-position:left 12px center}' +
      '.xset[dir=rtl] .xs-sw i{left:auto;right:4px;transition:right .15s,background .15s}.xset[dir=rtl] .xs-sw.on i{right:32px}' +
      '.xset[dir=rtl] .xs-r,.xset[dir=rtl] .xs-h,.xset[dir=rtl] .xs-l{text-align:right}';
    document.head.appendChild(st);
  }
  function xsOpen(html) {   /* 다시 그릴 때(토글) 튀는 모양 없이·스크롤 자리 그대로 */
    const o = $('#mdl .mbox.xset', root), bd0 = o && o.querySelector('.xs-bd'), sc = bd0 ? bd0.scrollTop : 0;
    xsCss(); modal(html, 'xset hkaccXs');
    const m = $('#mdl', root), bx = m && m.querySelector('.mbox'); if (!bx) return;
    if ((window.JZL || 'ko') === 'ar') bx.setAttribute('dir', 'rtl');
    if (o) { m.classList.add('xs-re'); bx.classList.add('xs-re'); const bd = bx.querySelector('.xs-bd'); if (bd) bd.scrollTop = sc; }
  }
  function settingsModal() {
    const t = xsT, sw = (on, act) => '<div class="xs-sw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + (on ? 'true' : 'false') + '" data-act="' + act + '"><i></i></div>';
    const row = (lb, v, x) => '<div class="xs-r' + (x || '') + '"><div class="xs-l">' + lb + '</div><div class="xs-v">' + v + '</div></div>';
    const gv = k => { let v = NaN; try { v = parseFloat(localStorage.getItem(k)); } catch (e) {} return isNaN(v) ? 1 : v; };
    const rng = (k, fn, dim) => '<input type="range" min="0" max="1" step="0.05" value="' + gv(k) + '"' + (dim ? ' class="dim"' : '') + ' oninput="' + fn + '(this.value)">';
    let vibOff = false, cutOff = false, shk = '1'; try { vibOff = localStorage.getItem('kz_vib') === '0'; cutOff = localStorage.getItem('kz_cutin_off') === '1'; shk = localStorage.getItem('kz_shake') || '1'; } catch (e) {}
    let h = '<div class="xs-hd"><h3>' + t('title') + '</h3></div><div class="xs-bd">';
    /* 소리 */
    h += '<div class="xs-h">' + t('sound') + '</div>' +
      row(t('music'), rng('kz_bgmv', 'KZVOLM', !S.music) + sw(S.music, 'toggleMusic')) +
      /*MUS1-set 옛 음악(예전 전투곡) 비교용*/ row((window.IS_EN ? 'Classic battle music' : '옛 음악(예전 전투곡)'), sw((() => { try { return localStorage.getItem('kz_musold') === '1'; } catch (e) { return false; } })(), 'toggleMusOld')) +
      row(t('sfx'), rng('kz_sfxv', 'KZVOLS') + '<span class="xs-sp"></span>') +
      row(t('vib'), sw(!vibOff, 'toggleVib'));
    /* 화면·조작 */
    h += '<div class="xs-h">' + t('disp') + '</div>';
    if (window.KZQ) h += row(t('gfx'), '<select onchange="KZQ.set(this.value)">' + [['high', 'gH'], ['mid', 'gM'], ['low', 'gL']].map(o => '<option value="' + o[0] + '"' + (KZQ.lv === o[0] ? ' selected' : '') + '>' + t(o[1]) + '</option>').join('') + '</select>');
    h += row(t('shake'), '<select onchange="try{localStorage.setItem(\'kz_shake\',this.value)}catch(e){};window.KZSHK&amp;&amp;KZSHK(this.value)">' + [['1', 'sN'], ['0.5', 'sW'], ['0', 'sO']].map(o => '<option value="' + o[0] + '"' + (o[0] === shk ? ' selected' : '') + '>' + t(o[1]) + '</option>').join('') + '</select>') +
      row(t('cutin'), sw(!cutOff, 'toggleCutin'));
    /* 언어 */
    if (window.JZLANGS && window.JZsetLang) { const cur = (window.JZLANGS.find(o => o[0] === window.JZL) || ['', ''])[1];
      h += '<div class="xs-h">' + t('lang') + '</div><div class="xs-r xs-a" onclick="KZSETL()"><div class="xs-l">' + t('lang') + '</div><div class="xs-v"><span dir="auto">' + xsE(cur) + '</span>' + XS_CHK + '</div></div>'; }
    /* 계정 (watchAcc 가 .xacc 를 보고 로그인 바뀌면 다시 그림) */
    { const u = accUser(); let a;
      if (!accOnline()) a = row(t('local') + '<small>' + t('offHint') + '</small>', '');
      else if (u) a = row(xsE(accName()) + '<small>' + xsE(u.email || t('synced')) + '</small>', '<div class="xs-b" data-act="accSave">' + t('saveNow') + '</div><div class="xs-b" data-act="accOut">' + t('logout') + '</div>');
      else a = row(t('guest') + '<small>' + t('local') + '</small>', '<div class="xs-b" data-act="gLogin"><i class="gi"></i>' + t('google') + '</div><div class="xs-b" data-act="eLogin">' + t('email') + '</div>');
      h += '<div class="xs-h">' + t('acct') + '</div><div class="xacc xs-acc">' + a + '</div>'; }
    /* 정보·지원 */
    h += '<div class="xs-h">' + t('support') + '</div><div class="xs-g">' +
      '<div class="xs-b" data-act="coupon">' + t('coupon') + '</div>' +
      (window.KZFB ? '<div class="xs-b" onclick="KZFB()">' + t('fb') + '</div>' : '') +
      '<div class="xs-b" data-act="runlog">' + t('runlog') + '</div>' +
      '<div class="xs-b" data-act="musCred">' + (window.IS_EN ? 'Music credits' : '음악 크레딧') + '</div>' + /*MUS1-cred*/
      '<div class="xs-b" data-act="opening">' + t('opening') + '</div>' + '<div class="xs-b" data-act="lvGet" data-v="nb">' + lvT('noticeBox') + '</div><div class="xs-b" data-act="lvGet" data-v="faq">' + lvT('faq') + '</div></div>' + /* LIVE1-set 공지함·FAQ */
      '<div class="xs-lk"><a href="pay/terms.html" target="_blank" rel="noopener">' + t('terms') + '</a><a href="privacy.html" target="_blank" rel="noopener">' + t('privacy') + '</a></div>' +
      '<div class="xs-dz"><div class="xs-b dg" data-act="reset">' + t('reset') + '</div>' + (kzAppMode() ? '<div class="xs-b dg" data-act="exitApp">' + t('exit') + '</div>' : '') + '</div>';
    { let v = ''; try { const sc = document.querySelector('script[src*="meta.js"]'), m = sc && /[?&]v=([^&#]+)/.exec(sc.src); v = m ? m[1] : ''; } catch (e) {} h += '<div class="xs-ft">' + t('ver') + ' ' + xsE(v || '-') + '</div>'; }
    xsOpen(h + '</div>');
  }
  window.KZSETL = function () {   /* SET1-lang 언어 목록(12개). 고르면 JZsetLang(다시 불러옴) */
    const L = window.JZLANGS || [];
    xsOpen('<div class="xs-hd"><div class="xs-bk" data-act="settings">' + XS_CHK + '</div><h3>' + xsT('lang') + '</h3></div><div class="xs-bd">' +
      L.map(o => '<div class="xs-lg' + (o[0] === window.JZL ? ' cur' : '') + '" lang="' + o[0] + '" onclick="' + (o[0] === window.JZL ? 'KZSETL()' : 'JZsetLang(\'' + o[0] + '\')') + '"><span dir="auto">' + xsE(o[1]) + '</span>' + (o[0] === window.JZL ? '<b>✓</b>' : '') + '</div>').join('') + '</div>');
  };


  /* ---------------- 판 기록 (재미 점검용) ----------------
     battle.js가 판마다 이 기기에 남긴 기록(kz_runlog)을 장별로 묶어 보여 준다.
     로그인한 사람은 장마다 요약 한 줄을 서버에도 남긴다. 새 컬렉션 없이 leaderboards 보드만 쓴다.
       kzrun-c{장} (악몽은 kzrun-n{장}) : 내 줄 하나
         score = 도전 수*1e6 + 승리 수*1e4 + 마지막 판 도달 밤*100 + 그 장의 밤 수 (도전·승리는 99까지)
         name  = 영웅 번호/무기/판 등급/마지막 판 분 (예: h0.5/bow/1.2/7m) */
  const T = (ko, en) => window.IS_EN ? en : ko;
  function runSync(r) {
    if (!r || !r.chapter || (r.mode && r.mode !== 'adventure')) return;
    const key = (r.nightmare ? 'n' : 'c') + r.chapter;
    S.runAgg = S.runAgg || {}; const a = S.runAgg[key] = S.runAgg[key] || { t: 0, w: 0 };
    a.t = Math.min(99, a.t + 1); if (r.win) a.w = Math.min(99, a.w + 1); save();
    if (!accUser()) return;
    const L = r.log || {}, hs = (L.heroes || []).map(h => COMPS.findIndex(c => c.id === h)).filter(i => i >= 0).join('.');
    const nm = 'h' + (hs || '-') + '/' + String(L.weapon || '-').slice(0, 4) + '/' + (L.tierK || 1) + '/' + Math.round((r.time || 0) / 60) + 'm';
    putEntry('kzrun-' + key, nm, a.t * 1e6 + a.w * 1e4 + Math.min(99, r.wave | 0) * 100 + Math.min(99, r.waves | 0)).catch(e => console.warn('runSync', e));
  }
  const rlRuns = () => { const J = window.JZB; try { return (J && J.runLog ? J.runLog() : []).filter(x => x && (x.mode || 'adventure') === 'adventure'); } catch (e) { return []; } };
  const rlSk = id => { const D = window.JZD; if (id.indexOf('ev_') === 0) return ((D && D.EVO && D.EVO[id.slice(3)]) || {}).n || id; const s = D && D.SKILLS ? D.SKILLS.find(x => x.id === id) : null; if (s) return s.n; if (id.indexOf('h_') === 0 && COMP[id.slice(2)]) return COMP[id.slice(2)].n + T(' 카드', ' card'); return id; };
  const rlTur = k => { const D = window.JZD; return (D && D.TUR && D.TUR[k] && D.TUR[k].name) || ({ hq: T('본부', 'HQ'), wall: T('성벽', 'Wall') })[k] || k; };
  const rlHero = ids => (ids || []).map(id => (COMP[id] || {}).n || id).join('+') || T('없음', 'None');
  const rlWhy = w => w === 'win' ? T('승리', 'Win') : w === 'shrine' ? T('사당 무너짐', 'Shrine fell') : w === 'player' ? T('처용 쓰러짐', 'Cheoyong fell') : String(w || '-');
  const rlPct = (a, b) => b ? Math.round(a / b * 100) + '%' : '-';
  const rlTd = 'style="padding:4px 6px;border-bottom:1px solid rgba(255,255,255,.12);text-align:center"';
  const rlTable = (head, rows) => '<table style="width:100%;border-collapse:collapse;font-size:var(--fs-tag);margin:6px 0"><tr>' + head.map(h => '<th ' + rlTd + '>' + h + '</th>').join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => '<td ' + rlTd + '>' + c + '</td>').join('') + '</tr>').join('') + '</table>';
  function runLogModal(view) {
    const tabs = '<div class="row"><div class="btn ' + (view === 'all' ? 'b' : 'g') + '" data-act="runlog">' + T('내 기록', 'My runs') + '</div><div class="btn ' + (view === 'all' ? 'g' : 'b') + '" data-act="runlogAll">' + T('모든 이용자', 'All players') + '</div><div class="btn p" data-act="runlogDl">' + T('내려받기', 'Download') + '</div></div>';
    if (view === 'all') { modal('<h3 class="stroke">' + T('판 기록', 'Run log') + '</h3>' + tabs + '<div class="xscroll" id="rlAll"><p style="text-align:center">' + T('불러오는 중...', 'Loading...') + '</p></div>', 'xwide'); runLogAllLoad(); return; }
    const R = rlRuns();
    if (!R.length) { modal('<h3 class="stroke">' + T('판 기록', 'Run log') + '</h3>' + tabs + '<p style="text-align:center">' + T('아직 기록이 없어요. 모험을 한 판 하면 여기에 쌓여요.', 'No runs yet. Play an adventure and it shows up here.') + '</p>', 'xwide'); return; }
    /* 장별 묶음 */
    const by = {}; for (const r of R) { const k = (r.nm ? T('악몽 ', 'NM ') : '') + r.ch; (by[k] = by[k] || []).push(r); }
    const avg = (a, f) => a.length ? a.reduce((s, x) => s + (f(x) || 0), 0) / a.length : 0;
    const chRows = Object.keys(by).sort((a, b) => (parseInt(a.replace(/\D/g, '')) - parseInt(b.replace(/\D/g, ''))) || a.length - b.length).map(k => { const a = by[k], w = a.filter(x => x.win).length, lose = a.filter(x => !x.win), why = {}; lose.forEach(x => { const y = rlWhy(x.why); why[y] = (why[y] || 0) + 1; }); const top = Object.keys(why).sort((p, q) => why[q] - why[p])[0];
      return [T(k + '장', 'Ch ' + k), a.length, w, rlPct(w, a.length), avg(a, x => x.wave).toFixed(1) + '/' + (a[0].waves || '-'), Math.round(avg(a, x => x.time) / 60) + T('분', 'm'), fmt(Math.round(avg(a, x => x.earned))), fmt(Math.round(avg(a, x => x.spent))), top || '-']; });
    /* 난이도 기준 점검 */
    const crit = (f) => { const a = R.filter(f), w = a.filter(x => x.win).length; return a.length ? w + '/' + a.length + ' (' + rlPct(w, a.length) + ')' : T('기록 없음', 'No data'); };
    const dokOnly = x => !x.nm && x.ch <= 2 && (x.heroes || []).length === 1 && x.heroes[0] === 'dokkaebi';
    const withHong = x => !x.nm && x.ch <= 10 && (x.heroes || []).indexOf('honggildong') >= 0;
    /* 엽전 부족: 밤이 시작될 때 가진 엽전과 세운 건물 수 */
    const dusk = {}; for (const r of R) for (const s of (r.nights || [])) if (s.k === 'dusk') { const d = dusk[s.n] = dusk[s.n] || { n: 0, gold: 0, tw: 0, sh: 0 }; d.n++; d.gold += s.gold; d.tw += s.tw; }
    const duskRows = Object.keys(dusk).map(Number).sort((a, b) => a - b).slice(0, 10).map(n => { const d = dusk[n]; return [n + T('번째 밤', ''), d.n, fmt(Math.round(d.gold / d.n)), (d.tw / d.n).toFixed(1)]; });
    /* 기술 카드: 나온 횟수 대비 고른 횟수 */
    const off = {}, pk = {}; for (const r of R) { for (const o of (r.offers || [])) for (const id of o) off[id] = (off[id] || 0) + 1; for (const s of (r.skills || [])) pk[s[0]] = (pk[s[0]] || 0) + 1; }
    const skIds = Object.keys(off).filter(id => off[id] >= 3).sort((a, b) => (pk[b] || 0) / off[b] - (pk[a] || 0) / off[a]);
    const skRow = id => [rlSk(id), off[id], pk[id] || 0, rlPct(pk[id] || 0, off[id])];
    const low = skIds.filter(id => (pk[id] || 0) / off[id] < 0.15);
    /* 건물 */
    const bt = {}; for (const r of R) { for (const b of (r.builds || [])) bt[b[0]] = (bt[b[0]] || 0) + 1; }
    const btRows = Object.keys(bt).sort((a, b) => bt[b] - bt[a]).map(k => [rlTur(k), bt[k]]);
    const recent = R.slice(-12).reverse().map(r => { const d = new Date(r.at || 0); return [(d.getMonth() + 1) + '/' + d.getDate() + ' ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'), (r.nm ? T('악몽 ', 'NM ') : '') + r.ch + T('장', ''), r.win ? '<b style="color:#8f8">' + T('승리', 'Win') + '</b>' : '<b style="color:#f88">' + rlWhy(r.why) + '</b>', r.wave + '/' + r.waves, rlHero(r.heroes), Math.round((r.time || 0) / 60) + T('분', 'm'), fmt(r.earned || 0) + '/' + fmt(r.spent || 0)]; });
    modal('<h3 class="stroke">' + T('판 기록', 'Run log') + '</h3>' + tabs + '<div class="xscroll">' +
      '<p style="text-align:center;font-size:var(--fs-tag)">' + T('이 기기에서 한 모험 ', 'Adventures on this device: ') + R.length + T('판 (최근 100판까지 보관)', ' (last 100 kept)') + '</p>' +
      '<h4 class="stroke-s">' + T('난이도 기준 점검', 'Difficulty targets') + '</h4>' + rlTable([T('기준', 'Target'), T('이긴 판/한 판', 'Won/Played')], [[T('1~2장, 도깨비만', 'Ch.1-2, Dokkaebi only'), crit(dokOnly)], [T('10장까지, 홍길동 포함', 'Up to ch.10, with Hong Gildong'), crit(withHong)], [T('모든 모험', 'All adventures'), crit(() => true)]]) +
      '<h4 class="stroke-s">' + T('장별 결과', 'By chapter') + '</h4>' + rlTable([T('장', 'Ch'), T('판', 'Runs'), T('승', 'Won'), T('승률', 'Win %'), T('평균 밤', 'Avg night'), T('평균 시간', 'Avg time'), T('번 엽전', 'Coins in'), T('쓴 엽전', 'Coins spent'), T('주된 패배', 'Main loss')], chRows) +
      '<h4 class="stroke-s">' + T('밤이 시작될 때 엽전과 건물', 'Coins and buildings at dusk') + '</h4>' + rlTable([T('밤', 'Night'), T('판', 'Runs'), T('가진 엽전', 'Coins'), T('건물 수', 'Buildings')], duskRows) +
      '<h4 class="stroke-s">' + T('기술 카드 고른 비율 (3번 이상 나온 것)', 'Skill pick rate (offered 3+ times)') + '</h4>' + rlTable([T('기술', 'Skill'), T('나옴', 'Offered'), T('고름', 'Picked'), T('비율', 'Rate')], skIds.slice(0, 14).map(skRow)) +
      (low.length ? '<p style="font-size:var(--fs-tag);color:#ffb0a0">' + T('거의 안 고르는 기술: ', 'Rarely picked: ') + low.map(rlSk).join(', ') + '</p>' : '') +
      '<h4 class="stroke-s">' + T('많이 지은 건물', 'Most built') + '</h4>' + rlTable([T('건물', 'Building'), T('지은 수', 'Built')], btRows.slice(0, 10)) +
      '<h4 class="stroke-s">' + T('최근 판', 'Recent runs') + '</h4>' + rlTable([T('때', 'When'), T('장', 'Ch'), T('결과', 'Result'), T('밤', 'Night'), T('영웅', 'Heroes'), T('시간', 'Time'), T('엽전 번/씀', 'Coins in/out')], recent) +
      '</div>', 'xwide');
  }
  async function runLogAllLoad() {
    const box = () => $('#rlAll', root) || document.getElementById('rlAll');
    try {
      const n = chapters().length, out = [];
      let bad = 0, lastErr = null; const res = await Promise.all(Array.from({ length: n }, (_, i) => listBoard('kzrun-c' + (i + 1), 300).catch(e => { bad++; lastErr = e; return []; })));
      if (bad === n) throw lastErr || new Error('server');
      let players = new Set();
      res.forEach((L, i) => { if (!L.length) return; let t = 0, w = 0, reach = 0; const hc = {}; L.forEach(e => { players.add(e.id); const s = e.score || 0; t += Math.floor(s / 1e6); w += Math.floor(s / 1e4) % 100; const nn = s % 100, wv = Math.floor(s / 100) % 100; reach += nn ? wv / nn : 0; const h = String(e.name || '').split('/')[0]; hc[h] = (hc[h] || 0) + 1; });
        const topH = Object.keys(hc).sort((a, b) => hc[b] - hc[a])[0] || ''; const hn = topH.replace(/^h/, '').split('.').map(x => (COMPS[+x] || {}).n).filter(Boolean).join('+') || '-';
        out.push([T((i + 1) + '장', 'Ch ' + (i + 1)), L.length, t, w, rlPct(w, t), Math.round(reach / L.length * 100) + '%', hn]); });
      const b = box(); if (!b) return;
      b.innerHTML = out.length ? '<p style="text-align:center;font-size:var(--fs-tag)">' + T('로그인한 이용자 ', 'Signed-in players: ') + players.size + T('명의 장별 누적 (한 사람당 장마다 한 줄)', ' (one row per player per chapter)') + '</p>' + rlTable([T('장', 'Ch'), T('사람', 'Players'), T('도전', 'Tries'), T('승리', 'Win'), T('승률', 'Win %'), T('마지막 판 진행', 'Last-run progress'), T('많이 쓴 영웅', 'Top heroes')], out) + '<p style="font-size:var(--fs-tag);opacity:.8">' + T('마지막 판 진행: 각자 마지막으로 한 판에서 몇 번째 밤까지 갔는지의 평균이에요.', 'Last-run progress: average share of nights reached in each player\'s latest run.') + '</p>' : '<p style="text-align:center">' + T('아직 서버에 모인 기록이 없어요. 로그인한 이용자가 모험을 하면 쌓여요.', 'No server data yet.') + '</p>';
    } catch (e) { const b = box(); if (b) b.innerHTML = '<p style="text-align:center">' + T('서버에 연결하지 못했어요 (', 'Could not reach the server (') + esc(String(e && e.code || e)) + ')</p>'; }
  }
  function runLogDownload() {
    const R = (window.JZB && window.JZB.runLog ? window.JZB.runLog() : []);
    if (!R.length) { toast(T('아직 기록이 없어요', 'No runs yet')); return; }
    try { const d = new Date(), nm = 'kzombi_runlog_' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.json';
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ game: 'K-ZOMBIE', at: Date.now(), runs: R }, null, 1)], { type: 'application/json' })); a.download = nm; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast(T('기록 파일을 내려받았어요', 'Run log downloaded')); }
    catch (e) { toast(T('내려받지 못했어요', 'Download failed')); }
  }

  /* ---------------- 바깥 콘텐츠: 시즌 패스, 업적, 도감, 기간 이벤트, 랭킹, 친구, 문파 ---------------- */
  const monthKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1); };
  const weekKey = () => { const d = new Date(), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = t.getUTCFullYear(); return y + '-W' + Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7); };
  function xinit() {
    S.st = Object.assign({ kills: 0, wins: 0, games: 0, gacha: 0, upg: 0, boss: 0 }, S.st || {});
    if (S.pass && S.pass.paid && !S.pass.end && S.pass.season === monthKey()) S.pass.end = Date.now() + 30 * 864e5;   /*ECO2-pass 황금 패스는 산 날부터 30일(이미 산 패스는 지금부터 30일 보존). 무료 줄만 쓰면 달마다 새 시즌*/
    if (!S.pass || (S.pass.paid && S.pass.end ? S.pass.end <= Date.now() : S.pass.season !== monthKey())) S.pass = { season: monthKey(), xp: 0, f: {}, p: {}, paid: false };
    S.ach = S.ach || {}; S.codex = Object.assign({ hero: {}, zom: {}, item: {}, seenZ: {}, seenI: {} }, S.codex || {});
    if (!S.ev || S.ev.id !== monthKey()) S.ev = { id: monthKey(), got: 0, last: '' };
    if (!S.wk || S.wk.key !== weekKey()) S.wk = { key: weekKey(), score: 0 };
    S.friends = S.friends || []; S.guild = S.guild || null; if (!S.myCode) S.myCode = Math.random().toString(36).slice(2, 8).toUpperCase();
    for (const it of S.inv) S.codex.seenI[it.slot + it.g] = 1;
    try { msCheck(); } catch (e) {}
  }
  const RIC = { jade: 'jade', coin: 'coin', stone: 'stone', torch: 'torch', lsh: 'star', lbox: 'gift' };
  function give(k, v) { if (k === 'jade') S.jade += v; else if (k === 'coin') S.gold += v; else if (k === 'stone') S.stone += v; else if (k === 'torch') S.torch += v; else if (k === 'lsh') S.lsh = (S.lsh || 0) + v; else if (k === 'lbox') S.lbox = (S.lbox || 0) + v; }
  const rwBox = (k, v, g, sm) => '<div class="rw" style="border-color:' + GR[g || 2].c + ';background:rgba(0,0,0,.4);' + (sm ? 'width:84px;height:84px' : '') + '">' + ic(RIC[k]) + '<b class="stroke-s">' + fmt(v) + '</b></div>';
  /* 전투가 끝날 때 */
  function xOnEnd(r) {
    xinit(); const k = r.kills || 0, win = !!r.win;
    S.st.games++; S.st.kills += k; if (win) S.st.wins++; if (win && r.wave >= r.waves) S.st.boss++;
    S.pass.xp += (win ? 120 : 50) + Math.floor(k / 10);
    const C = (window.JZD && JZD.CHAPTERS) || []; const ch = C[(r.chapter || 1) - 1];
    if (ch) { for (const z of [...ch.pool, ch.elite]) S.codex.seenZ[z] = 1; if (win) S.codex.seenZ[ch.boss] = 1; }
    S.wk.score += k + (win ? 300 : 0); S.wk.kills = (S.wk.kills || 0) + k;
    try { lvKill(k); } catch (e) {} /* LIVE1-killh */
    try { const Rc = raceSt(); if (Rc.id && k > 0) { Rc.k += k; if (accUser()) putEntry('kzrace-' + Rc.id, accName(), Rc.k).catch(() => {}); } } catch (e) {}
    try { if (S.guild && accUser()) putEntry('kzgw-' + S.wk.key, S.guild.id, S.wk.kills).catch(() => {}); } catch (e) {}
    try { const A = window.HKAccount; if (A && A.user && A.submitScore && S.wk.score > 0) A.submitScore('kzombi-' + S.wk.key, S.wk.score, accName()).catch(() => {}); } catch (e) {}
  }
  /* 시즌 패스: 30단계, 단계마다 100점. 유료 줄은 990원(결제 준비 중) */
  const PASS_N = 30, PASS_XP = 700; /*ECO1-pass 하루 1시간 약 3주에 30단계*/
  const passFree = i => [['coin', 2000], ['jade', 30], ['stone', 5], ['torch', 5]][i % 4];
  const passPaid = i => i === PASS_N - 1 || i === 14 ? ['lbox', 1] : /*ECO2-passp 15·30단계 전설 선택 상자*/ i % 5 === 2 ? ['lsh', 5] : [['jade', 60], ['coin', 5000], ['stone', 12], ['jade', 80], ['torch', 10]][i % 5];   /*ECO1-passp 전설 조각 5×6 + 30단계 전설 선택 상자*/
  function passModal() {
    xinit(); const lv = Math.min(PASS_N, Math.floor(S.pass.xp / PASS_XP)), into = S.pass.xp % PASS_XP;
    let rows = '';
    for (let i = 0; i < PASS_N; i++) {
      const ok = lv > i, [fk, fv] = passFree(i), [pk, pv] = passPaid(i);
      const fs = S.pass.f[i] ? '<i class="xchk">✔</i>' : ok ? '<div class="btn g xget" data-act="passGet" data-v="f' + i + '">받기</div>' : '';
      const ps = S.pass.p[i] ? '<i class="xchk">✔</i>' : ok && S.pass.paid ? '<div class="btn g xget" data-act="passGet" data-v="p' + i + '">받기</div>' : '<i class="xlock">' + ic('lock') + '</i>';
      rows += '<div class="xprow' + (ok ? ' on' : '') + '"><div class="xpn stroke-s">' + (i + 1) + '</div><div class="xpc">' + rwBox(fk, fv, 2, 1) + fs + '</div><div class="xpc paid">' + rwBox(pk, pv, 4, 1) + ps + '</div></div>';
    }
    modal('<h3 class="stroke">시즌 패스</h3>' + allBtn('passAll', passReady().length) + '<p style="text-align:center;margin:0 0 8px">' + (S.pass.paid && S.pass.end ? '<span>황금 패스 남은 날</span> <b>' + Math.max(1, Math.ceil((S.pass.end - Date.now()) / 864e5)) + '</b> <span>· 전투를 하면 패스 점수가 쌓여요</span>' : S.pass.season.replace('-', '년 ') + '월 시즌 · 전투를 하면 패스 점수가 쌓여요') /*ECO2-passt*/ + '</p>' +
      '<div class="xbar"><i style="width:' + (lv >= PASS_N ? 100 : Math.round(into * 100 / PASS_XP)) + '%"></i><span class="stroke-s">' + lv + '단계 · ' + (lv >= PASS_N ? '최고' : into + '/' + PASS_XP) + '</span></div>' +
      '<div class="xphd"><span>단계</span><span>무료</span><span>황금 패스</span></div><div class="xscroll">' + rows + '</div>' +
      '<div class="row">' + (S.pass.paid ? '<div class="btn y" style="min-width:300px">황금 패스 사용 중</div>' : '<div class="btn p" data-act="passBuy" style="min-width:320px;flex-direction:column;gap:0"><span><span>황금 패스 열기</span> <span>' + payPriceTxt('pass2') + '</span></span><small style="font-size:var(--fs-tag)">' + payNote() + '</small></div>') + '</div>', 'xwide');
  }
  /* 업적 */
  const ACH = [
    { id: 'k1', n: '좀비 100마리 물리치기', v: () => S.st.kills, need: 100, r: ['jade', 30] }, { id: 'k2', n: '좀비 1,000마리 물리치기', v: () => S.st.kills, need: 1000, r: ['jade', 80] }, { id: 'k3', n: '좀비 10,000마리 물리치기', v: () => S.st.kills, need: 10000, r: ['jade', 200] },
    { id: 'w1', n: '첫 승리', v: () => S.st.wins, need: 1, r: ['coin', 3000] }, { id: 'w2', n: '10번 승리', v: () => S.st.wins, need: 10, r: ['jade', 60] }, { id: 'w3', n: '50번 승리', v: () => S.st.wins, need: 50, r: ['jade', 150] },
    { id: 'c1', n: '챕터 3 열기', v: () => S.chap, need: 3, r: ['stone', 20] }, { id: 'c2', n: '챕터 5 열기', v: () => S.chap, need: 5, r: ['jade', 100] }, { id: 'c3', n: '챕터 10 열기', v: () => S.chap, need: 10, r: ['jade', 200] },
    { id: 'h1', n: '영웅 3명 모으기', v: () => COMPS.filter(c => S.comps[c.id] && S.comps[c.id].own).length, need: 3, r: ['jade', 50] }, { id: 'h2', n: '영웅 8명 모으기', v: () => COMPS.filter(c => S.comps[c.id] && S.comps[c.id].own).length, need: 8, r: ['jade', 150] },
    { id: 'g1', n: '뽑기 10번', v: () => S.st.gacha, need: 10, r: ['stone', 15] }, { id: 'g2', n: '뽑기 50번', v: () => S.st.gacha, need: 50, r: ['jade', 100] },
    { id: 'u1', n: '장비 강화 20번', v: () => S.st.upg, need: 20, r: ['coin', 8000] },
  ];
  const passDot = () => { xinit(); const lv = Math.min(PASS_N, Math.floor(S.pass.xp / PASS_XP)); for (let i = 0; i < lv; i++) if (!S.pass.f[i]) return true; return false; };
  const achDot = () => { xinit(); return ACH.some(a => !S.ach[a.id] && a.v() >= a.need); };
  function achModal() {
    xinit();
    const list = ACH.map(a => { const v = Math.min(a.need, a.v()), done = S.ach[a.id], ok = v >= a.need;
      return '<div class="xrow box"><div class="xn"><b class="stroke-s">' + a.n + '</b><div class="xbar sm"><i style="width:' + (v / a.need * 100) + '%"></i><span class="stroke-s">' + fmt(v) + '/' + fmt(a.need) + '</span></div></div>' + rwBox(a.r[0], a.r[1], 3, 1) +
        (done ? '<i class="xchk">✔</i>' : '<div class="btn ' + (ok ? 'g' : 'b no') + ' xget" data-act="achGet" data-v="' + a.id + '">' + (ok ? '받기' : '진행') + '</div>') + '</div>'; }).join('');
    modal('<h3 class="stroke">업적</h3>' + allBtn('achAll', achReady().length) + '<div class="xscroll">' + list + '</div>', 'xwide');
  }
  /* 도감 */
  let cdTab = 'hero', MAN = null;
  function codexItems() {
    if (cdTab === 'hero') return COMPS.map(c => ({ k: c.id, n: c.n, own: S.comps[c.id] && S.comps[c.id].own, img: '<div class="xcimg" style="background-image:url(' + c.img + ')"></div>', g: c.g, r: 20 + c.g * 10 }));
    if (cdTab === 'zom') { const EN = (window.JZD && JZD.EN) || {}; return Object.keys(EN).map(k => ({ k, n: EN[k].n || k, own: !!S.codex.seenZ[k], img: zimg(k), g: 2, r: 10 })); }
    const out = []; for (const s of SLOTS) for (let g = 0; g < 6; g++) out.push({ k: s.id + g, n: (s.names && s.names[g]) || s.n, own: !!S.codex.seenI[s.id + g], img: '<img src="img/items/' + (s.id === 'weapon' ? 'weapon_g' + g : s.id + '_g' + g) + '.webp" style="width:70%;height:70%;object-fit:contain" onerror="this.style.display=\'none\'">', g, r: 5 + g * 5 }); return out;
  }
  function zimg(k) { const m0 = MAN && MAN[k], m = m0 && m0.cq && window.__kzCQ !== false ? Object.assign({}, m0, m0.cq) : m0; /* MX1-codex 도감도 새 그림 */ if (!m) return '<div class="xcimg">' + ic('lock') + '</div>'; const fr = m.frames || 1, dr = m.dirs || 1; return '<div class="xcimg" style="background-image:url(sprites/' + m.src + ');background-size:' + (fr * 100) + '% ' + (dr * 100) + '%;background-position:0 ' + (dr > 1 ? (2 / (dr - 1) * 100) : 0) + '%"></div>'; }
  function codexModal() {
    xinit(); if (!MAN) { fetch('sprites/manifest.json').then(r => r.json()).then(j => { MAN = j; if ($('#mdl', root) && $('.xcodex', root)) codexModal(); }).catch(() => { MAN = {}; }); }
    const list = codexItems(), have = list.filter(x => x.own).length, box = S.codex[cdTab];
    const cells = list.map(x => { const got = box[x.k]; return '<div class="xcell' + (x.own ? '' : ' off') + '" style="border-color:' + GR[Math.min(6, x.g)].c + '"' + (x.own && !got ? ' data-act="cdGet" data-v="' + x.k + '"' : '') + '>' + x.img + '<div class="nm stroke-s">' + (x.own ? x.n : '???') + '</div>' + (x.own && !got ? '<i class="dot"></i><div class="xrw stroke-s">옥 ' + x.r + '</div>' : got ? '<i class="xchk sm">✔</i>' : '') + '</div>'; }).join('');
    modal('<h3 class="stroke">도감</h3>' + allBtn('cdAll', cdReady().length) + '<div class="xtabs">' + [['hero', '영웅'], ['zom', '좀비'], ['item', '장비']].map(([k, n]) => '<div class="btn ' + (k === cdTab ? 'y' : 'b') + '" data-act="cdTab" data-v="' + k + '">' + n + '</div>').join('') + '<div class="btn g" data-act="storyBook">이야기</div></div>' +
      '<p style="text-align:center;margin:6px 0">모은 것 ' + have + '/' + list.length + ' · 새로 모은 칸을 누르면 옥을 받아요</p><div class="xscroll xcodex">' + cells + '</div>', 'xwide');
  }
  const cdDot = () => { xinit(); for (const t of ['hero', 'zom', 'item']) { const o = cdTab; cdTab = t; const any = codexItems().some(x => x.own && !S.codex[t][x.k]); cdTab = o; if (any) return true; } return false; };
  /* ---------------- 비동기 아레나: 다른 처용의 '방어 편성'과 결투 ----------------
     kzar-{주}  : name=닉네임, score=아레나 점수(주마다 1000에서 시작)
     kzard-{주} : name=편성 요약(전투력36.의상.영웅.영웅 앞 4글자), score=전투력
     남의 점수는 쓸 수 없으니 내 점수만 엘로식으로 바뀐다. 가상 상대는 언제나 '연습 상대(가상 AI)'로 표시하고 순위표엔 넣지 않는다 */
  const AR_FREE = 5, AR_K = 32; let arList = [], lastAR = null;
  function arDay() { xinit(); const d = today(); if (!S.ar) S.ar = { pts: 1000, best: 1000, wk: S.wk.key, day: d, n: 0, w: 0, l: 0, played: 0 }; const A = S.ar;
    if (A.day !== d) { A.day = d; A.n = 0; A.foes = null; }
    { const s2 = ms2('ar'); if (A.wk === S.wk.key && !!A.s2 !== s2) Object.assign(A, { pts: 1000, best: 1000, w: 0, l: 0, played: 0, foes: null, dsB: 0 }); A.s2p = A.s2; A.s2 = s2; } /*MODE-ar1 전투 방식 바뀌면 이번 주 점수 다시*/ if (A.wk !== S.wk.key) { if (A.played) A.prev = { wk: A.wk, pts: A.pts, got: false, s2: !!A.s2p }; A.dsB = 0; Object.assign(A, { wk: S.wk.key, pts: 1000, best: 1000, w: 0, l: 0, played: 0, foes: null }); }
    return A; }
  const arTeam = () => S.team.filter(id => S.comps[id] && S.comps[id].own).slice(0, 2);
  const arDef = () => Math.round(stats().power).toString(36) + '.' + String(S.skin || 'base').slice(0, 3) + arTeam().map(id => '.' + id.slice(0, 4)).join('');
  const arParse = s => { const p = String(s || '').split('.'), sk = SKINS.find(x => x.id.slice(0, 3) === p[1]); return { pow: parseInt(p[0], 36) || 0, skin: sk && sk.id !== 'base' ? sk.id : null, heroes: p.slice(2, 4).map(x => (COMPS.find(c => c.id.slice(0, 4) === x) || {}).id).filter(Boolean) }; };
  const arElo = (me, op, win) => { const e = 1 / (1 + Math.pow(10, ((op || 1000) - me) / 400)); let d = Math.round(AR_K * ((win ? 1 : 0) - e)); if (win && d < 3) d = 3; if (!win && d > -3) d = -3; return d; };
  const arAI = () => { const p = Math.max(1, stats().power), own = COMPS.map(c => c.id); return [['연습 허수아비', 0.75, null], ['연습 목각 처용', 1, 'seonbi'], ['연습 그림자 처용', 1.3, 'jeoseung']].map(([n, k, sk], i) => ({ ai: 1, name: n, pts: 0, pow: Math.round(p * k), tgt: [9000, 14000, 19000][i] /*MODE-ar12 연습 상대 방어 점수*/, skin: sk, heroes: [own[(i * 2 + 3) % own.length], own[(i * 2 + 4) % own.length]] })); };
  function arFoeHtml(list) { arList = list; const A = arDay();
    return list.map((f, i) => '<div class="box arfoe"><div class="arf1"><b class="stroke-s" style="font-size:var(--fs-sub);color:' + (f.ai ? '#cdd6ff' : '#ff9a8a') + '">' + esc(f.name) + '</b>' + (f.ai ? '<span class="arai stroke-s">연습 상대 · 가상 AI (실제 사람 아님)</span>' : '<span class="stroke-s" style="color:#ffe27a">점수 ' + fmt(f.pts || 1000) + '</span>') + '<span class="stroke-s" style="font-size:var(--fs-tag)">' + (A.s2 ? mdT('arTgt') + ' ' + fmt(f.ai ? (f.tgt | 0) : (f.dsc | 0)) : '전투력 ' + fmt(f.pow)) /*MODE-ar11*/ + '</span></div>' +
      '<div class="arh">' + (f.heroes || []).map(id => COMP[id] ? '<div class="mini" style="background-image:url(' + COMP[id].img + ')"></div>' : '').join('') + '</div>' +
      '<div class="btn ' + (f.ai ? 'b' : A.n >= AR_FREE ? 'b dis' : 'r') + '" data-act="arGo" data-v="' + i + '">' + (f.ai ? '연습' : A.n >= AR_FREE ? '내일' : '결투') + '</div></div>').join(''); }
  async function arModal() {
    const A = arDay(), st = stats(), tm = arTeam().map(id => COMP[id].n).join(', ') || '없음';
    modal('<h3 class="stroke">아레나 결투</h3><div class="box" style="padding:10px 16px;font-size:var(--fs-tag)"><p style="margin:2px 0">내 방어 편성 · 전투력 <b style="color:#ffe27a">' + fmt(st.power) + '</b> · 영웅 ' + esc(tm) + '</p><p style="margin:2px 0">이번 주(' + S.wk.key + ') 점수 <b style="color:#ffe27a">' + fmt(A.pts) + '</b> · ' + A.w + '승 ' + A.l + '패 · 오늘 결투 ' + A.n + '/' + AR_FREE + '</p><p style="margin:2px 0;font-size:var(--fs-tag)">' + (A.s2 ? '<b style="color:#7df06a">' + mdT('s2new') + '</b><br>' + mdT('arDesc2') + ' · ' + mdT('arMine') + ' ' + fmt(A.dsB || 0) : '90초 안에 상대 처용을 쓰러뜨리면 승리. 이기면 점수가 오르고 지면 내려가요. 남이 나에게 도전해도 내 점수는 줄지 않아요.') /*MODE-ar10*/ + '</p></div>' +
      '<p style="text-align:center;font-size:var(--fs-tag);margin:6px 0">주간 보상: 1위 옥 800 · 2~3위 500 · 4~10위 300 · 11~50위 150 · 참여 50 (다음 주 첫 접속 때)</p><div id="arfoe"><p style="text-align:center">상대를 찾는 중...</p></div><h4 class="stroke-s" style="text-align:center;margin:8px 0 2px">이번 주 아레나 순위</h4><div class="xscroll" id="arbox" style="max-height:260px"></div>', 'xwide');
    const fb = () => $('#arfoe', root), box = () => $('#arbox', root);
    const s2 = await socialReady(); if (!fb()) return;
    if (s2 !== 'ok') { fb().innerHTML = arFoeHtml(arAI()); box().innerHTML = s2 === 'login' ? loginBox('진짜 처용들과 결투하고 주간 순위에 올라요. 지금은 연습 상대(가상 AI)만 열려요.') : s2 === 'offline' ? offBox : errBox(); return; }
    try { const me = accUser().uid, wk = S.wk.key;
      if (A.prev && !A.prev.got) { const pl = (await listBoard((A.prev.s2 ? 'kzar-s2-' : 'kzar-') + A.prev.wk, 300) /*MODE-ar2*/).sort((a, b) => b.score - a.score); const rk = pl.findIndex(e => e.id === me) + 1; const j = rk === 1 ? 800 : rk && rk <= 3 ? 500 : rk && rk <= 10 ? 300 : rk && rk <= 50 ? 150 : 50; S.jade += j; A.prev.got = true; save(); toast('지난주 아레나 ' + (rk ? rk + '위' : '참여') + ' 보상: 옥 ' + j); refresh(); }
      if (A.s2) { await putEntry('kzar-s2-' + wk, accName(), A.pts); if (A.dsB > 0) await putEntry('kzard-s2-' + wk, arDef(), Math.min(300000, A.dsB | 0)); } else { await putEntry('kzar-' + wk, accName(), A.pts); await putEntry('kzard-' + wk, arDef(), Math.round(st.power)); } /*MODE-ar3 새 전투: 방어 기록 점수 = 이번 주 최고 방어 점수*/
      const L = (await listBoard((A.s2 ? 'kzar-s2-' : 'kzar-') + wk, 300)) /*MODE-ar4*/.sort((a, b) => b.score - a.score);
      if (!A.foes || !A.foes.length) { const cand = L.filter(e => e.id !== me).sort((a, b) => Math.abs(a.score - A.pts) - Math.abs(b.score - A.pts)).slice(0, 6).sort(() => Math.random() - 0.5).slice(0, 3); const foes = [];
        for (const e of cand) { const d = await getEntry((A.s2 ? 'kzard-s2-' : 'kzard-') + wk, e.id); if (!d) continue; const P = arParse(d.name); foes.push({ uid: e.id, name: nm20(e.name), pts: e.score || 1000, pow: P.pow || (A.s2 ? 1 : d.score) || 1, dsc: A.s2 ? (d.score | 0) : 0, skin: P.skin, heroes: P.heroes }); /*MODE-ar5*/ }
        A.foes = foes.sort((a, b) => b.pts - a.pts); save(); }
      if (!fb()) return;
      fb().innerHTML = A.foes.length ? arFoeHtml(A.foes) + '<div class="row"><div class="btn b" data-act="arRe">상대 다시 찾기</div></div>' : '<p style="text-align:center">아직 이번 주에 편성을 올린 다른 처용이 없어요. 내 편성은 올라갔으니 곧 누군가 도전해 올 거예요. 그동안 연습해 보세요.</p>' + arFoeHtml(arAI());
      box().innerHTML = L.length ? L.slice(0, 50).map((e, i) => '<div class="xrk' + (e.id === me ? ' me' : '') + '"><b class="stroke-s">' + (i + 1) + '</b><span class="stroke-s">' + esc(e.name) + '</span><em class="stroke-s">' + fmt(e.score || 0) + '</em></div>').join('') : '<p style="text-align:center">아직 이번 주 기록이 없어요.</p>';
    } catch (e) { console.warn(e); if (fb()) { fb().innerHTML = arFoeHtml(arAI()); box().innerHTML = errBox(); } }
  }
  function arGo(i) { const A = arDay(), f = arList[i]; if (!f) return; if (!f.ai && A.n >= AR_FREE) { toast('오늘 결투를 다 했어요 (하루 ' + AR_FREE + '번)'); return; }
    if (!f.ai) A.n++; const myP = Math.max(1, stats().power);
    S.nextMode = 'arena'; S.nextAR = { name: f.name, pw: Math.max(0.4, Math.min(3, (f.pow || myP) / myP)), skin: f.skin || null, heroes: f.heroes || [], ai: f.ai ? 1 : 0, tgt: f.ai ? (f.tgt | 0) : (f.dsc | 0), wk: S.wk.key }; /*MODE-ar6 새 전투: 상대 방어 점수·이번 주 성*/ lastAR = f; save();
    startBattle(Math.max(1, Math.min(S.chap, chapters().length))); }
  /* MODE-ar8 새 전투 아레나 승패: 내 방어 점수 > 상대 이번 주 최고 방어 점수(연습 상대는 정해진 점수) */
  function arWin(r, f) { if (!(r && r.mdScore != null && r.mode === 'arena' && ms2('ar'))) return !!(r && r.win); const A = arDay(), sc = r.mdScore | 0, tg = f ? (f.ai ? (f.tgt | 0) : (f.dsc | 0)) : 0; if (!f || !f.ai) { if (sc > (A.dsB || 0)) { A.dsB = sc; try { if (accUser() && A.s2) putEntry('kzard-s2-' + S.wk.key, arDef(), Math.min(300000, sc)).catch(() => {}); } catch (e) {} } } r.arTg = tg; return sc > tg; }
  function arEnd(r) {
    meta.classList.remove('off'); try { window.JZB && window.JZB.hide && window.JZB.hide(); } catch (e) {}
    const f = lastAR || { ai: 1, name: '' }, A = arDay(), win = arWin(r, f); /*MODE-ar7*/ lastAR = null; let d = 0, gold = 0;
    if (!f.ai) { d = arElo(A.pts, f.pts, win); A.pts = Math.max(0, A.pts + d); A.best = Math.max(A.best || 0, A.pts); if (win) A.w++; else A.l++; A.played = 1; A.foes = null; gold = win ? 1500 : 400; S.gold += gold; S.quests.arena = (S.quests.arena || 0) + 1;
      try { if (accUser()) putEntry((A.s2 ? 'kzar-s2-' : 'kzar-') + S.wk.key, accName(), A.pts).catch(() => {}); } catch (e) {} } /*MODE-ar9*/
    save(); tab = 'home'; renderLobby(); show('s-lobby'); try { music('bgm_lobby'); } catch (e) {}
    modal('<h3 class="stroke" style="color:' + (win ? '#7df06a' : '#ff7a6a') + '">' + (win ? '결투 승리!' : '결투 패배') + '</h3>' + (r.arTg != null ? '<p style="text-align:center">' + mdT('arMine') + ' <b style="color:#ffe27a">' + fmt(r.mdScore | 0) + '</b> · ' + mdT('arTgt') + ' ' + fmt(r.arTg) + '</p>' : '') /*MODE-ar13*/ + '<p style="text-align:center;font-size:var(--fs-sub)">상대 ' + esc(f.name) + (f.ai ? ' (연습 상대 · 가상 AI)' : '') + '</p>' +
      (f.ai ? '<p style="text-align:center">연습 결투는 점수와 보상이 없어요.</p>' : '<p style="text-align:center;font-size:var(--fs-body)">아레나 점수 <b style="color:#ffe27a">' + fmt(A.pts) + '</b> (' + (d >= 0 ? '+' : '−') + Math.abs(d) + ')</p><p style="text-align:center">엽전 +' + fmt(gold) + ' · 오늘 결투 ' + A.n + '/' + AR_FREE + '</p>') +
      '<div class="row"><div class="btn y" data-act="ar">아레나로</div></div>');
  }

  /* ---------------- 한정 레이스: 매주 금~일, 물리친 좀비 수 경쟁 (kzrace-{금요일 날짜}) ---------------- */
  const RACE_ST = [[500, 'jade', 30], [2000, 'stone', 20], [5000, 'jade', 80], [10000, 'coin', 20000], [20000, 'jade', 200]];
  const ymd = d => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  function raceNow() { const d = new Date(), wd = d.getDay(), back = wd === 5 ? 0 : wd === 6 ? 1 : wd === 0 ? 2 : -1;
    if (back < 0) return { on: false, next: new Date(d.getFullYear(), d.getMonth(), d.getDate() + (5 - wd)).getTime() };
    const fr = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back); return { on: true, id: ymd(fr), end: new Date(fr.getFullYear(), fr.getMonth(), fr.getDate() + 3).getTime() }; }
  function raceSt() { const R = raceNow(); S.race = S.race || { id: '', k: 0, got: {} }; const c = S.race;
    if (c.id && (!R.on || R.id !== c.id)) { let auto = 0; RACE_ST.forEach(([need, k, v], i) => { if (c.k >= need && !c.got[i]) { give(k, v); auto++; } }); if (auto) setTimeout(() => toast('지난 레이스 단계 보상 ' + auto + '개를 받았어요'), 600); if (c.k > 0) c.prev = { id: c.id, k: c.k, got: false }; c.id = ''; c.k = 0; c.got = {}; save(); }
    if (R.on && !c.id) { c.id = R.id; c.k = 0; c.got = {}; }
    return c; }
  const raceDot = () => { try { const c = raceSt(); return !!c.id && RACE_ST.some(([need], i) => c.k >= need && !c.got[i]); } catch (e) { return false; } };
  const raceLeft = () => { const R = raceNow(), ms = Math.max(0, (R.on ? R.end : R.next) - Date.now()), h = Math.floor(ms / 36e5); return { on: R.on, s: (h >= 24 ? Math.floor(h / 24) + '일 ' : '') + (h % 24) + '시간 ' + Math.floor(ms / 6e4) % 60 + '분', short: h >= 24 ? Math.floor(h / 24) + '일' : h >= 1 ? h + '시간' : Math.floor(ms / 6e4) + '분' }; };
  const evTabs = t => '<div class="xtabs" style="margin-bottom:6px;flex-wrap:wrap"><div class="btn ' + (!t || t === 'fest' ? 'y' : 'b') + '" data-act="evTab" data-v="fest">출석 축제</div><div class="btn ' + (t === 'race' ? 'y' : 'b') + '" data-act="evTab" data-v="race">한정 레이스' + (raceDot() ? ' •' : '') + '</div>' + lvTabs(t) + '</div>'; /* LIVE1-tabs 특별 이벤트·공지 탭 */
  async function raceModal() {
    const c = raceSt(), T = raceLeft();
    const stg = RACE_ST.map(([need, k, v], i) => { const ok = c.k >= need, got = c.got[i]; return '<div class="xev' + (got ? ' got' : ok ? ' now' : '') + '"' + (ok && !got ? ' data-act="raceGet" data-v="' + i + '"' : '') + '><div class="stroke-s" style="font-size:var(--fs-tag)">' + fmt(need) + '마리</div>' + rwBox(k, v, i >= 4 ? 5 : 3, 1) + (got ? '<i class="xchk">✔</i>' : '') + '</div>'; }).join('');
    modal(evTabs('race') + '<h3 class="stroke">한정 레이스 · 좀비 사냥</h3><p style="text-align:center">' + (T.on ? '금~일 사흘 동안 물리친 좀비 수로 겨뤄요. 모든 전투가 들어가요.<br><b style="color:#ffe27a">남은 시간 ' + T.s + '</b> · 내 기록 <b style="color:#ffe27a">' + fmt(c.k) + '마리</b>' : '레이스는 매주 금요일 0시부터 일요일 밤 12시까지 열려요.<br><b style="color:#ffe27a">다음 레이스까지 ' + T.s + '</b>') + '</p>' +
      (T.on ? '<div class="xevs">' + stg + '</div>' : '') + '<p style="text-align:center;font-size:var(--fs-tag)">순위 보상: 1위 옥 1000 · 2~3위 600 · 4~10위 300 · 11~50위 150 · 참여 50 (끝난 뒤 첫 접속 때)</p><div class="xscroll" id="rcbox" style="max-height:280px"><p style="text-align:center">' + (T.on ? '순위 불러오는 중...' : '') + '</p></div>', 'xwide');
    const box = () => $('#rcbox', root); const s2 = await socialReady(); if (!box()) return;
    if (s2 !== 'ok') { box().innerHTML = s2 === 'login' ? loginBox('레이스 순위에 이름이 올라가고 순위 보상을 받아요.') : s2 === 'offline' ? offBox : errBox(); return; }
    try { const me = accUser().uid;
      if (c.prev && !c.prev.got) { const pl = (await listBoard('kzrace-' + c.prev.id, 300)).sort((a, b) => b.score - a.score); const rk = pl.findIndex(e => e.id === me) + 1; const j = rk === 1 ? 1000 : rk && rk <= 3 ? 600 : rk && rk <= 10 ? 300 : rk && rk <= 50 ? 150 : 50; S.jade += j; c.prev.got = true; save(); toast('지난 레이스 ' + (rk ? rk + '위' : '참여') + ' 보상: 옥 ' + j); refresh(); }
      if (!T.on) { box().innerHTML = '<p style="text-align:center">레이스가 열리면 순위가 보여요.</p>'; return; }
      if (c.k > 0) await putEntry('kzrace-' + c.id, accName(), c.k);
      const L = (await listBoard('kzrace-' + c.id, 300)).sort((a, b) => b.score - a.score).slice(0, 50); if (!box()) return;
      box().innerHTML = L.length ? L.map((e, i) => '<div class="xrk' + (e.id === me ? ' me' : '') + '"><b class="stroke-s">' + (i + 1) + '</b><span class="stroke-s">' + esc(e.name) + '</span><em class="stroke-s">' + fmt(e.score || 0) + '</em></div>').join('') : '<p style="text-align:center">아직 이번 레이스 기록이 없어요. 첫 번째가 되어 보세요!</p>';
    } catch (e) { console.warn(e); if (box()) box().innerHTML = errBox(); }
  }
  function raceGet(i) { const c = raceSt(), s = RACE_ST[i]; if (!s || !c.id || c.got[i] || c.k < s[0]) return; c.got[i] = 1; give(s[1], s[2]); save(); toast('레이스 단계 보상을 받았어요'); raceModal(); refresh(); }

  /* 기간 이벤트: 이달의 7일 출석 축제 */
  const EVR = [['jade', 50], ['coin', 5000], ['stone', 15], ['torch', 15], ['jade', 80], ['coin', 10000], ['jade', 150]];
  const evDot = () => { xinit(); return S.ev.got < 7 && S.ev.last !== today(); };
  function evModal(tab) {
    if (tab === 'race') return raceModal();
    if (tab === 'live') return lvModal(); if (tab === 'notice') return lvNoticeBox(); /* LIVE1-evm */
    xinit(); const d = new Date(), end = new Date(d.getFullYear(), d.getMonth() + 1, 0), left = end.getDate() - d.getDate();
    const cells = EVR.map(([k, v], i) => { const got = i < S.ev.got, now = i === S.ev.got && S.ev.last !== today(); return '<div class="xev' + (got ? ' got' : now ? ' now' : '') + '"' + (now ? ' data-act="evGet"' : '') + '><div class="stroke-s" style="font-size:var(--fs-tag)">' + (i + 1) + '일째</div>' + rwBox(k, v, i === 6 ? 5 : 3, 1) + (got ? '<i class="xchk">✔</i>' : '') + '</div>'; }).join('');
    modal(evTabs('fest') + '<h3 class="stroke">처용 맞이 축제</h3><p style="text-align:center">이번 달 안에 7일을 들르면 날마다 선물을 받아요. 하루에 한 칸씩!<br><b style="color:#ffe27a">남은 기간 ' + left + '일</b></p><div class="xevs">' + cells + '</div>' + (S.ev.got >= 7 ? '<p style="text-align:center;color:#7df06a">이번 축제 선물을 모두 받았어요</p>' : ''));
  }
  /* LIVE1-core 운영(라이브옵스) 체계 (12-02): 코드 배포 없이 관리자 페이지 '운영' 탭에서 공지·이벤트·우편·점검·시즌을 켜고 끈다.
     - 읽기: /api/kzlive/config (서버가 Firestore kz_live/config·events·notices 를 서비스 계정으로 읽고 60초 캐시). 게임 시작 1번 + 로비 30분 간격. 실패하면 마지막 값(localStorage kz_live_cache).
     - 시각은 서버 시각(now) 기준(기기 시계를 바꿔도 이벤트가 열리지 않게).
     - 시험: 관리자 기기만 localStorage kz_live_test=1(또는 주소 ?livetest=1) → test 표시 항목·점검 무시.
     - 보상 중복 방지: 이 저장(S.lv1.got)에 '이벤트 id + 단계' 기록. 우편·시즌은 로그인하면 서버(kz_live_claim)가 계정당 1번 확인.
     - 글자: 운영자는 한국어·영어만 써도 됨(그 밖 언어는 영어로). 고정 글자는 아래 12개 언어 표. */
  var LV = null, lvAt = 0, lvBusy = 0;
  try { LV = JSON.parse(localStorage.getItem('kz_live_cache') || 'null'); } catch (e) { LV = null; }
  function lvTest() { try { if (/[?&]livetest=1/.test(location.search)) localStorage.setItem('kz_live_test', '1'); if (/[?&]livetest=0/.test(location.search)) localStorage.removeItem('kz_live_test'); return localStorage.getItem('kz_live_test') === '1'; } catch (e) { return false; } }
  function lvNow() { return Date.now() + ((LV && LV.off) || 0); }
  function lvLang() { const L = window.JZL || (window.IS_EN ? 'en' : 'ko'); return XS_LI[L] != null ? L : 'en'; }
  var LVT = {
    ev: ['특별 이벤트', 'Special Events', '特别活动', '特別活動', '特別イベント', 'Sự kiện đặc biệt', 'Événements', 'Eventos especiales', 'Eventos especiais', 'Event Spesial', 'กิจกรรมพิเศษ', 'فعاليات خاصة'],
    notice: ['공지', 'Notice', '公告', '公告', 'お知らせ', 'Thông báo', 'Annonce', 'Aviso', 'Aviso', 'Pengumuman', 'ประกาศ', 'إعلان'],
    noticeBox: ['공지함', 'Notices', '公告栏', '公告欄', 'お知らせ一覧', 'Hộp thông báo', 'Annonces', 'Avisos', 'Avisos', 'Kotak pengumuman', 'กล่องประกาศ', 'الإعلانات'],
    noNotice: ['공지가 없어요', 'No notices yet', '暂无公告', '暫無公告', 'お知らせはありません', 'Chưa có thông báo', 'Aucune annonce', 'No hay avisos', 'Sem avisos', 'Belum ada pengumuman', 'ยังไม่มีประกาศ', 'لا توجد إعلانات'],
    hideToday: ['오늘 안 보기', "Don't show today", '今日不再显示', '今日不再顯示', '今日は表示しない', 'Không hiện hôm nay', "Ne plus afficher aujourd'hui", 'No mostrar hoy', 'Não mostrar hoje', 'Jangan tampilkan hari ini', 'ไม่แสดงวันนี้', 'لا تظهر اليوم'],
    close: ['닫기', 'Close', '关闭', '關閉', '閉じる', 'Đóng', 'Fermer', 'Cerrar', 'Fechar', 'Tutup', 'ปิด', 'إغلاق'],
    get: ['받기', 'Claim', '领取', '領取', '受け取る', 'Nhận', 'Récupérer', 'Reclamar', 'Resgatar', 'Klaim', 'รับ', 'استلام'],
    left: ['남은 시간', 'Time left', '剩余时间', '剩餘時間', '残り時間', 'Còn lại', 'Temps restant', 'Tiempo restante', 'Tempo restante', 'Sisa waktu', 'เวลาที่เหลือ', 'الوقت المتبقي'],
    d: ['일', 'd', '天', '天', '日', 'ng', 'j', 'd', 'd', 'h', 'วัน', 'ي'],
    h: ['시간', 'h', '小时', '小時', '時間', 'g', 'h', 'h', 'h', 'j', 'ชม.', 'س'],
    m: ['분', 'm', '分', '分', '分', 'p', 'min', 'min', 'min', 'm', 'นาที', 'د'],
    x2: ['보상 배율', 'Reward boost', '奖励加成', '獎勵加成', '報酬アップ', 'Tăng thưởng', 'Bonus de récompense', 'Bonificación', 'Bônus de recompensa', 'Bonus hadiah', 'โบนัสรางวัล', 'مضاعفة المكافآت'],
    x2on: ['지금 적용 중', 'Active now', '正在生效', '正在生效', '適用中', 'Đang áp dụng', 'Actif', 'Activo ahora', 'Ativo agora', 'Aktif sekarang', 'กำลังใช้งาน', 'مفعّل الآن'],
    x2off: ['적용 요일이 아니에요', 'Not active today', '今天未生效', '今天未生效', '本日は対象外', 'Hôm nay không áp dụng', "Inactif aujourd'hui", 'Hoy no está activo', 'Inativo hoje', 'Tidak aktif hari ini', 'วันนี้ไม่ใช้งาน', 'غير مفعّل اليوم'],
    gold: ['엽전', 'Coins', '铜钱', '銅錢', '銭', 'Xu', 'Pièces', 'Monedas', 'Moedas', 'Koin', 'เหรียญ', 'العملات'],
    exp: ['경험치', 'EXP', '经验', '經驗', '経験値', 'EXP', 'EXP', 'EXP', 'EXP', 'EXP', 'EXP', 'الخبرة'],
    kills: ['처치한 좀비', 'Zombies defeated', '击败僵尸', '擊敗殭屍', '倒したゾンビ', 'Zombie đã hạ', 'Zombies vaincus', 'Zombis derrotados', 'Zumbis derrotados', 'Zombi dikalahkan', 'ซอมบี้ที่กำจัด', 'الزومبي المهزومون'],
    day: ['일째', 'Day ', '第', '第', '日目', 'Ngày ', 'Jour ', 'Día ', 'Dia ', 'Hari ', 'วันที่ ', 'اليوم '],
    loginEv: ['기간 중 접속할 때마다 하루 한 칸씩 받아요', 'Log in during the event to claim one reward per day', '活动期间每天登录可领取一格奖励', '活動期間每天登入可領取一格獎勵', '期間中ログインすると1日1つ受け取れます', 'Đăng nhập mỗi ngày để nhận 1 phần thưởng', 'Connectez-vous chaque jour pour une récompense', 'Conéctate cada día para reclamar una recompensa', 'Entre todo dia para resgatar uma recompensa', 'Masuk setiap hari untuk klaim satu hadiah', 'เข้าเกมทุกวันเพื่อรับรางวัลวันละ 1 ช่อง', 'سجّل الدخول يوميًا لاستلام مكافأة واحدة'],
    none: ['지금 열린 특별 이벤트가 없어요', 'No special events right now', '目前没有特别活动', '目前沒有特別活動', '現在開催中の特別イベントはありません', 'Hiện chưa có sự kiện đặc biệt', 'Aucun événement en ce moment', 'No hay eventos ahora', 'Nenhum evento agora', 'Belum ada event', 'ยังไม่มีกิจกรรมพิเศษ', 'لا توجد فعاليات حاليًا'],
    maint: ['점검 중', 'Maintenance', '维护中', '維護中', 'メンテナンス中', 'Đang bảo trì', 'Maintenance', 'Mantenimiento', 'Manutenção', 'Pemeliharaan', 'ปิดปรับปรุง', 'صيانة'],
    maintMsg: ['서버 점검 중이라 지금은 게임을 시작할 수 없어요.', 'The game is under maintenance. You cannot start a battle right now.', '服务器维护中，暂时无法开始游戏。', '伺服器維護中，暫時無法開始遊戲。', 'メンテナンス中のため、今はプレイできません。', 'Đang bảo trì, hiện chưa thể bắt đầu trận.', 'Maintenance en cours, impossible de lancer une partie.', 'Mantenimiento en curso; no puedes empezar ahora.', 'Em manutenção; não é possível jogar agora.', 'Sedang pemeliharaan, belum bisa mulai bermain.', 'กำลังปิดปรับปรุง ยังเริ่มเล่นไม่ได้', 'اللعبة قيد الصيانة ولا يمكن البدء الآن.'],
    until: ['끝나는 때', 'Ends', '结束时间', '結束時間', '終了', 'Kết thúc', 'Fin', 'Termina', 'Termina', 'Berakhir', 'สิ้นสุด', 'ينتهي'],
    mail: ['운영 우편', 'Mail from the team', '运营邮件', '營運郵件', '運営からのメール', 'Thư từ nhà phát hành', "Courrier de l'équipe", 'Correo del equipo', 'Correio da equipe', 'Surat dari tim', 'จดหมายจากทีมงาน', 'رسالة من الفريق'],
    loginNeed: ['로그인하면 받을 수 있어요', 'Log in to claim', '登录后可领取', '登入後可領取', 'ログインすると受け取れます', 'Đăng nhập để nhận', 'Connectez-vous pour récupérer', 'Inicia sesión para reclamar', 'Entre para resgatar', 'Masuk untuk klaim', 'เข้าสู่ระบบเพื่อรับ', 'سجّل الدخول للاستلام'],
    used: ['이미 받았어요', 'Already claimed', '已领取', '已領取', '受け取り済み', 'Đã nhận', 'Déjà récupéré', 'Ya reclamado', 'Já resgatado', 'Sudah diklaim', 'รับแล้ว', 'تم الاستلام'],
    fail: ['잠시 뒤 다시 해 주세요', 'Please try again later', '请稍后再试', '請稍後再試', 'しばらくしてからもう一度', 'Vui lòng thử lại sau', 'Réessayez plus tard', 'Inténtalo más tarde', 'Tente mais tarde', 'Coba lagi nanti', 'โปรดลองใหม่ภายหลัง', 'حاول لاحقًا'],
    gotIt: ['보상을 받았어요', 'Reward claimed', '已领取奖励', '已領取獎勵', '報酬を受け取りました', 'Đã nhận thưởng', 'Récompense obtenue', 'Recompensa obtenida', 'Recompensa recebida', 'Hadiah diterima', 'รับรางวัลแล้ว', 'تم استلام المكافأة'],
    season: ['시즌', 'Season', '赛季', '賽季', 'シーズン', 'Mùa', 'Saison', 'Temporada', 'Temporada', 'Musim', 'ซีซั่น', 'الموسم'],
    seasonNote: ['시즌이 끝나면 주간 랭킹 점수 합계 순위로 칭호와 옥을 줘요 (로그인 필요)', 'When the season ends, top players by total weekly ranking score get a title and jade (login required)', '赛季结束后按周排行总分发放称号和玉（需登录）', '賽季結束後依週排行總分發放稱號與玉（需登入）', 'シーズン終了時、週間ランキング合計で称号と玉がもらえます（ログイン必要）', 'Hết mùa, xếp hạng theo tổng điểm tuần sẽ nhận danh hiệu và ngọc (cần đăng nhập)', 'En fin de saison, titres et jade selon le score hebdo total (connexion requise)', 'Al final, títulos y jade según la puntuación semanal total (requiere sesión)', 'No fim, títulos e jade pela pontuação semanal total (login necessário)', 'Akhir musim: gelar dan giok berdasarkan total skor mingguan (perlu masuk)', 'จบซีซั่นรับฉายาและหยกตามคะแนนรายสัปดาห์รวม (ต้องเข้าสู่ระบบ)', 'في نهاية الموسم: ألقاب ويشم حسب مجموع النقاط الأسبوعية (يتطلب الدخول)'],
    seasonGot: ['시즌 보상', 'Season reward', '赛季奖励', '賽季獎勵', 'シーズン報酬', 'Thưởng mùa', 'Récompense de saison', 'Recompensa de temporada', 'Recompensa da temporada', 'Hadiah musim', 'รางวัลซีซั่น', 'مكافأة الموسم'],
    rank: ['위', '#', '名', '名', '位', '#', '#', '#', '#', '#', 'อันดับ', '#'],
    t0: ['패왕', 'Overlord', '霸王', '霸王', '覇王', 'Bá vương', 'Suzerain', 'Soberano', 'Soberano', 'Penguasa', 'จ้าวแห่งศึก', 'السيد الأعلى'],
    t1: ['명장', 'Master General', '名将', '名將', '名将', 'Danh tướng', 'Grand général', 'Gran general', 'Grande general', 'Jenderal Agung', 'ขุนพลเลื่องชื่อ', 'القائد العظيم'],
    t2: ['용사', 'Champion', '勇士', '勇士', '勇士', 'Dũng sĩ', 'Champion', 'Campeón', 'Campeão', 'Juara', 'ผู้กล้า', 'البطل'],
    t3: ['수호자', 'Guardian', '守护者', '守護者', '守護者', 'Người bảo hộ', 'Gardien', 'Guardián', 'Guardião', 'Penjaga', 'ผู้พิทักษ์', 'الحارس'],
    ask: ['문의하기', 'Contact us', '联系我们', '聯絡我們', 'お問い合わせ', 'Liên hệ', 'Nous contacter', 'Contactar', 'Fale conosco', 'Hubungi kami', 'ติดต่อเรา', 'اتصل بنا'],
    faq: ['자주 묻는 질문', 'FAQ', '常见问题', '常見問題', 'よくある質問', 'Câu hỏi thường gặp', 'FAQ', 'Preguntas frecuentes', 'Perguntas frequentes', 'FAQ', 'คำถามที่พบบ่อย', 'الأسئلة الشائعة'],
    fq1: ['결제했는데 보상이 안 들어왔어요', 'I paid but did not get my item', '付款后没有收到物品', '付款後沒有收到物品', '支払ったのにアイテムが届きません', 'Đã thanh toán nhưng chưa nhận vật phẩm', "J'ai payé mais rien reçu", 'Pagué y no recibí el objeto', 'Paguei e não recebi o item', 'Sudah bayar tapi item belum masuk', 'จ่ายเงินแล้วแต่ไม่ได้รับของ', 'دفعت ولم أستلم العنصر'],
    fa1: ['게임을 껐다 다시 켜면 자동으로 다시 확인해요. 그래도 안 되면 설정 > 의견 보내기에서 [결제]를 골라 보내 주세요. 주문번호가 함께 붙어요.', 'Restart the game; it re-checks automatically. If it still fails, go to Settings > Send feedback, choose [Payment] and send. Your order number is attached.', '重新启动游戏会自动重新确认。仍不行请在 设置 > 意见反馈 选择[支付]发送，会自动附上订单号。', '重新啟動遊戲會自動重新確認。仍不行請在 設定 > 意見回饋 選擇[付款]送出，會自動附上訂單號。', 'ゲームを再起動すると自動で再確認します。それでもだめなら 設定 > ご意見 で[決済]を選んで送ってください。注文番号が付きます。', 'Mở lại game sẽ tự kiểm tra lại. Nếu vẫn lỗi, vào Cài đặt > Gửi ý kiến, chọn [Thanh toán]. Mã đơn hàng sẽ được đính kèm.', 'Relancez le jeu : la vérification est automatique. Sinon, Paramètres > Avis, choisissez [Paiement]. Le n° de commande est joint.', 'Reinicia el juego; se vuelve a comprobar solo. Si sigue, ve a Ajustes > Opinión, elige [Pago]. Se adjunta el n.º de pedido.', 'Reinicie o jogo; a verificação é automática. Se falhar, vá em Configurações > Opinião, escolha [Pagamento]. O nº do pedido vai junto.', 'Buka ulang game, akan dicek otomatis. Jika masih gagal, Pengaturan > Kirim masukan, pilih [Pembayaran]. Nomor pesanan ikut terlampir.', 'เปิดเกมใหม่ ระบบจะตรวจซ้ำอัตโนมัติ หากยังไม่ได้ ไปที่ ตั้งค่า > ส่งความคิดเห็น เลือก [ชำระเงิน] ระบบแนบเลขคำสั่งซื้อให้', 'أعد تشغيل اللعبة للتحقق تلقائيًا. إن استمرت المشكلة: الإعدادات > إرسال رأي، اختر [الدفع]، ويُرفق رقم الطلب.'],
    fq2: ['환불하고 싶어요', 'I want a refund', '我想退款', '我想退款', '返金したい', 'Tôi muốn hoàn tiền', 'Je veux un remboursement', 'Quiero un reembolso', 'Quero reembolso', 'Saya ingin refund', 'ต้องการขอคืนเงิน', 'أريد استرداد المال'],
    fa2: ['앱 결제는 Google Play 주문 내역에서 환불을 요청해요(48시간 안). 쓰지 않은 상품은 의견 보내기 [결제]로 알려 주시면 확인해 드려요.', 'For app purchases, request a refund from your Google Play order history (within 48 hours). For unused items, send feedback with [Payment] and we will check.', '应用内购买请在 Google Play 订单记录中申请退款（48小时内）。未使用商品请通过[支付]反馈告知。', '應用內購買請在 Google Play 訂單紀錄申請退款（48小時內）。未使用商品請透過[付款]回饋告知。', 'アプリ内購入は Google Play の注文履歴から返金を申請（48時間以内）。未使用の商品は[決済]で送ってください。', 'Mua trong app: yêu cầu hoàn tiền tại lịch sử đơn Google Play (trong 48 giờ). Vật phẩm chưa dùng: gửi ý kiến [Thanh toán].', "Achats dans l'app : demandez le remboursement dans l'historique Google Play (48 h). Article non utilisé : envoyez un avis [Paiement].", 'Compras en la app: pide el reembolso en tu historial de Google Play (48 h). Si no lo usaste, envía opinión [Pago].', 'Compras no app: peça reembolso no histórico do Google Play (48 h). Itens não usados: envie opinião [Pagamento].', 'Pembelian di aplikasi: ajukan refund di riwayat pesanan Google Play (48 jam). Item belum dipakai: kirim masukan [Pembayaran].', 'ซื้อในแอป: ขอคืนเงินในประวัติคำสั่งซื้อ Google Play (ภายใน 48 ชม.) ของที่ยังไม่ใช้: ส่งความคิดเห็น [ชำระเงิน]', 'مشتريات التطبيق: اطلب الاسترداد من سجل طلبات Google Play (خلال 48 ساعة). للعناصر غير المستخدمة: أرسل رأيًا [الدفع].'],
    fq3: ['기록이 사라질까 걱정돼요', 'Will my progress be lost?', '担心存档丢失', '擔心存檔遺失', 'データが消えないか心配', 'Sợ mất dữ liệu', 'Ma progression peut-elle être perdue ?', '¿Se perderá mi progreso?', 'Vou perder meu progresso?', 'Takut progres hilang', 'กลัวข้อมูลหาย', 'هل سيضيع تقدمي؟'],
    fa3: ['기록은 이 기기에 자동 저장돼요. 설정 > 계정에서 로그인하면 계정에도 저장돼서 브라우저를 지우거나 기기가 고장 나도 되살릴 수 있어요.', 'Progress is saved on this device automatically. Log in under Settings > Account to also save to your account, so you can recover it even if the browser or device is lost.', '进度会自动保存在本机。在 设置 > 账号 登录后也会存到账号，清除浏览器或换坏设备也能恢复。', '進度會自動保存在本機。在 設定 > 帳號 登入後也會存到帳號，清除瀏覽器或裝置損壞也能恢復。', '記録はこの端末に自動保存されます。設定 > アカウントでログインするとアカウントにも保存され、端末が壊れても復元できます。', 'Dữ liệu tự lưu trên máy. Đăng nhập ở Cài đặt > Tài khoản để lưu cả vào tài khoản, mất máy vẫn khôi phục được.', 'La progression est sauvegardée sur cet appareil. Connectez-vous (Paramètres > Compte) pour la sauvegarder aussi sur votre compte.', 'Se guarda en este dispositivo. Inicia sesión en Ajustes > Cuenta para guardarlo también en tu cuenta y recuperarlo.', 'Salvo neste aparelho. Entre em Configurações > Conta para salvar também na conta e recuperar depois.', 'Progres tersimpan di perangkat ini. Masuk di Pengaturan > Akun agar juga tersimpan di akun dan bisa dipulihkan.', 'ข้อมูลบันทึกในเครื่องอัตโนมัติ เข้าสู่ระบบที่ ตั้งค่า > บัญชี เพื่อบันทึกลงบัญชีด้วยและกู้คืนได้', 'يُحفظ التقدم على هذا الجهاز تلقائيًا. سجّل الدخول من الإعدادات > الحساب ليُحفظ في حسابك أيضًا ويمكن استعادته.'],
    fq4: ['기기를 바꾸고 싶어요', 'I am changing devices', '我要换设备', '我要換裝置', '機種変更したい', 'Tôi muốn đổi máy', "Je change d'appareil", 'Voy a cambiar de dispositivo', 'Vou trocar de aparelho', 'Saya ganti perangkat', 'ต้องการเปลี่ยนเครื่อง', 'سأغيّر جهازي'],
    fa4: ['예전 기기에서 설정 > 계정 > 로그인 후 [지금 저장]을 누르고, 새 기기에서 같은 계정으로 로그인하면 기록을 불러와요. 두 기기 기록이 다르면 고르는 창이 떠요.', 'On the old device: Settings > Account, log in and tap [Save now]. On the new device, log in with the same account to load it. If records differ, you will be asked to choose.', '在旧设备 设置 > 账号 登录后点[立即保存]，在新设备用同一账号登录即可读取。记录不同时会让你选择。', '在舊裝置 設定 > 帳號 登入後按[立即儲存]，在新裝置用同一帳號登入即可讀取。紀錄不同時會讓你選擇。', '旧端末で 設定 > アカウント にログインし[今すぐ保存]、新端末で同じアカウントにログインすると読み込みます。記録が違えば選択画面が出ます。', 'Máy cũ: Cài đặt > Tài khoản, đăng nhập rồi bấm [Lưu ngay]. Máy mới: đăng nhập cùng tài khoản để tải. Nếu khác nhau sẽ cho chọn.', 'Ancien appareil : Paramètres > Compte, connectez-vous et touchez [Sauvegarder]. Nouvel appareil : même compte. En cas de conflit, vous choisirez.', 'En el antiguo: Ajustes > Cuenta, inicia sesión y pulsa [Guardar ahora]. En el nuevo, entra con la misma cuenta. Si difieren, podrás elegir.', 'No antigo: Configurações > Conta, entre e toque [Salvar agora]. No novo, entre com a mesma conta. Se diferirem, você escolhe.', 'Di perangkat lama: Pengaturan > Akun, masuk lalu ketuk [Simpan sekarang]. Di perangkat baru masuk dengan akun yang sama. Jika beda, Anda memilih.', 'เครื่องเก่า: ตั้งค่า > บัญชี เข้าสู่ระบบแล้วกด [บันทึกตอนนี้] เครื่องใหม่: เข้าสู่ระบบบัญชีเดิม หากข้อมูลต่างกันจะให้เลือก', 'على الجهاز القديم: الإعدادات > الحساب، سجّل الدخول واضغط [حفظ الآن]. على الجديد سجّل بنفس الحساب. إن اختلف السجلان ستختار.']
  };
  function lvT(k) { const a = LVT[k]; return a ? (a[XS_LI[lvLang()]] || a[1]) : k; }
  function lvTx(o) { if (!o) return ''; if (typeof o === 'string') return o; const L = lvLang(); return o[L] || (L === 'ko' ? o.ko : o.en) || o.en || o.ko || ''; }   /* 운영 글: 그 언어 → 영어 → 한국어 */
  function lvEsc(s) { return String(s == null ? '' : s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])).replace(/\n/g, '<br>'); }
  function lvLeft(end) { const ms = Math.max(0, end - lvNow()), h = Math.floor(ms / 36e5); return h >= 24 ? Math.floor(h / 24) + lvT('d') + ' ' + (h % 24) + lvT('h') : h >= 1 ? h + lvT('h') + ' ' + Math.floor(ms / 6e4) % 60 + lvT('m') : Math.max(1, Math.floor(ms / 6e4)) + lvT('m'); }
  function lvShort(end) { const ms = Math.max(0, end - lvNow()), h = Math.floor(ms / 36e5); return h >= 24 ? Math.floor(h / 24) + lvT('d') : h >= 1 ? h + lvT('h') : Math.max(1, Math.floor(ms / 6e4)) + lvT('m'); }
  function lvOn(x, extra) { if (!x || x.on === false || (x.test && !lvTest())) return false; const n = lvNow(); if (x.start && n < Date.parse(x.start)) return false; if (x.end && n > Date.parse(x.end) + (extra || 0)) return false; if (x.until && n > Date.parse(x.until)) return false; return true; }
  function lvSt() { S.lv1 = S.lv1 || { got: {}, k: {}, lg: {}, seen: {}, hide: '' }; const s = S.lv1; s.got = s.got || {}; s.k = s.k || {}; s.lg = s.lg || {}; s.seen = s.seen || {}; return s; }
  function lvFetch(force) {
    if (lvBusy || (!force && Date.now() - lvAt < 30 * 60e3)) return; lvBusy = 1; lvAt = Date.now();
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
    fetch('/api/kzlive/config' + (lvTest() ? '?test=1' : ''), { cache: 'no-store', signal: ctl.signal }).then(r => r.ok ? r.json() : null).then(j => {
      clearTimeout(tm); lvBusy = 0;
      if (!j || !j.ok) { lvAt = Date.now() - 25 * 60e3; return; }   /* 실패: 마지막 값 그대로, 5분 뒤 다시 */
      j.off = (+j.now || Date.now()) - Date.now(); LV = j; try { localStorage.setItem('kz_live_cache', JSON.stringify(j)); } catch (e) {}
      try { if ($('#s-lobby').classList.contains('on') && !$('#mdl', root)) { renderLobby(); setTimeout(lvPop, 800); } } catch (e) {}
    }).catch(() => { clearTimeout(tm); lvBusy = 0; lvAt = Date.now() - 25 * 60e3; });
  }
  function lvEvents() { return ((LV && LV.events && LV.events.list) || []).filter(e => e && ['x2', 'kill', 'login'].includes(e.type)); }
  function lvKstDay(t) { return new Date(t + 9 * 36e5).getUTCDay(); }
  function lvX2Now(e) { return lvOn(e) && (!Array.isArray(e.wd) || !e.wd.length || e.wd.includes(lvKstDay(lvNow()))); }
  function lvMul(k) { let m = 1; try { for (const e of lvEvents()) if (e.type === 'x2' && lvX2Now(e)) m = Math.max(m, Math.min(5, +e[k] || 1)); } catch (e) {} return m; }   /* LIVE1-x2 여러 개면 큰 값 하나(곱하지 않음) */
  function lvX2End(e) { const end = e.end ? Date.parse(e.end) : Infinity; if (!Array.isArray(e.wd) || !e.wd.length) return end; let t = Math.floor((lvNow() + 9 * 36e5) / 864e5 + 1) * 864e5 - 9 * 36e5; while (t < end && e.wd.includes(lvKstDay(t)) && t - lvNow() < 8 * 864e5) t += 864e5; return Math.min(t, end); }
  function lvKill(k) { if (!(k > 0)) return; const s = lvSt(); for (const e of lvEvents()) if (e.type === 'kill' && lvOn(e)) s.k[e.id] = (s.k[e.id] || 0) + k; }   /* LIVE1-kill 진행 중 기간에만 쌓임 */
  function lvKillReady(e) { const s = lvSt(), n = s.k[e.id] || 0; return (e.st || []).some(([need], i) => n >= need && !s.got[e.id + ':' + i]); }
  function lvLoginReady(e) { const s = lvSt(), g = s.lg[e.id] || { n: 0, d: '' }; return lvOn(e) && g.d !== today() && g.n < (e.days || []).length; }
  function lvAny() { return lvEvents().some(e => lvOn(e, e.type === 'kill' ? 3 * 864e5 : 0)) || lvSeasonOn(); }
  function lvDot() { try { const s = lvSt(); return lvEvents().some(e => (e.type === 'kill' && lvOn(e, 3 * 864e5) && lvKillReady(e)) || (e.type === 'login' && lvLoginReady(e))) || (lvAny() && !rdSeen('lv')) || lvNotices().some(n => !s.seen[n.id]); } catch (e) { return false; } }
  function lvBadge() { try { let best = Infinity; for (const e of lvEvents()) { if (!lvOn(e)) continue; const t = e.type === 'x2' ? (lvX2Now(e) ? lvX2End(e) : Infinity) : e.end ? Date.parse(e.end) : Infinity; best = Math.min(best, t); } return best < Infinity ? '<i class="rcb stroke-s">' + lvShort(best) + '</i>' : ''; } catch (e) { return ''; } }
  function lvSeasonOn() { const s = LV && LV.config && LV.config.season; return !!(s && s.no && lvOn(s)); }
  function lvRw(rw) { return Object.entries(rw || {}).filter(([k, v]) => RIC[k] && v > 0).map(([k, v]) => rwBox(k, v, 3, 1)).join(''); }
  function lvGive(rw) { for (const [k, v] of Object.entries(rw || {})) if (RIC[k] && v > 0) give(k, Math.min(k === 'coin' ? 1e7 : 1e5, Math.floor(v))); }
  function lvTabs(t) { return (lvAny() ? '<div class="btn ' + (t === 'live' ? 'y' : 'b') + '" data-act="evTab" data-v="live">' + lvT('ev') + (lvDot() ? ' •' : '') + '</div>' : '') + '<div class="btn ' + (t === 'notice' ? 'y' : 'b') + '" data-act="evTab" data-v="notice">' + lvT('notice') + (lvNotices().some(n => !lvSt().seen[n.id]) ? ' •' : '') + '</div>'; }
  function lvModal() {
    rdMark('lv'); const s = lvSt(); let h = '';
    const ss = LV && LV.config && LV.config.season;
    if (lvSeasonOn()) h += '<div class="box" style="padding:10px;margin:6px 0;text-align:center"><b class="stroke-s" style="font-size:var(--fs-tag);color:#ffe27a">' + lvT('season') + ' ' + (ss.no | 0) + '</b>' + (ss.end ? ' · ' + lvT('left') + ' ' + lvLeft(Date.parse(ss.end)) : '') + '<p style="margin:4px 0 0;font-size:var(--fs-tag)">' + lvT('seasonNote') + '</p></div>';
    for (const e of lvEvents()) {
      if (!lvOn(e, e.type === 'kill' ? 3 * 864e5 : 0)) continue;
      const end = e.end ? Date.parse(e.end) : 0, title = lvEsc(lvTx(e.title)) || lvT(e.type === 'x2' ? 'x2' : e.type === 'kill' ? 'kills' : 'ev');
      h += '<div class="box" style="padding:10px;margin:8px 0"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b class="stroke-s" style="font-size:var(--fs-tag)">' + title + '</b>' + (end ? '<span class="stroke-s" style="color:#ffe27a;font-size:var(--fs-tag)">' + lvT('left') + ' ' + lvLeft(end) + '</span>' : '') + '</div>' + (e.desc ? '<p style="margin:4px 0;font-size:var(--fs-tag)">' + lvEsc(lvTx(e.desc)) + '</p>' : '');
      if (e.type === 'x2') h += '<p style="margin:6px 0;text-align:center;font-size:var(--fs-tag)">' + lvT('gold') + ' x' + (+e.gold || 1) + ' · ' + lvT('exp') + ' x' + (+e.exp || 1) + ' — <b style="color:' + (lvX2Now(e) ? '#7df06a' : '#aaa') + '">' + lvT(lvX2Now(e) ? 'x2on' : 'x2off') + '</b></p>';
      if (e.type === 'kill') { const n = s.k[e.id] || 0, st = e.st || [], goal = st.length ? st[st.length - 1][0] : 1;
        h += '<div class="xbar" style="margin:6px 0"><i style="width:' + Math.min(100, n / goal * 100) + '%"></i><span class="stroke-s">' + lvT('kills') + ' ' + fmt(n) + ' / ' + fmt(goal) + '</span></div><div class="xevs">' +
          st.map(([need, rw], i) => { const ok = n >= need, got = s.got[e.id + ':' + i]; return '<div class="xev' + (got ? ' got' : ok ? ' now' : '') + '"' + (ok && !got ? ' data-act="lvGet" data-v="k:' + lvEsc(e.id) + ':' + i + '"' : '') + '><div class="stroke-s" style="font-size:var(--fs-tag)">' + fmt(need) + '</div>' + lvRw(rw) + (got ? '<i class="xchk">✔</i>' : '') + '</div>'; }).join('') + '</div>'; }
      if (e.type === 'login') { const g = s.lg[e.id] || { n: 0, d: '' };
        h += '<p style="margin:4px 0;text-align:center;font-size:var(--fs-tag)">' + lvT('loginEv') + '</p><div class="xevs">' + (e.days || []).map((rw, i) => { const got = i < g.n, now = i === g.n && g.d !== today() && lvOn(e); return '<div class="xev' + (got ? ' got' : now ? ' now' : '') + '"' + (now ? ' data-act="lvGet" data-v="l:' + lvEsc(e.id) + '"' : '') + '><div class="stroke-s" style="font-size:var(--fs-tag)">' + (lvLang() === 'ko' || lvLang() === 'ja' ? (i + 1) + lvT('day') : lvT('day') + (i + 1)) + '</div>' + lvRw(rw) + (got ? '<i class="xchk">✔</i>' : '') + '</div>'; }).join('') + '</div>'; }
      h += '</div>';
    }
    modal(evTabs('live') + '<h3 class="stroke">' + lvT('ev') + '</h3>' + '<div class="xscroll" style="max-height:min(560px,64vh)">' + (h || '<p style="text-align:center">' + lvT('none') + '</p>') + '</div>', 'xwide');
  }
  function lvNotices() { return ((LV && LV.notices && LV.notices.list) || []).filter(n => lvOn(n)).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || String(b.start || b.id).localeCompare(String(a.start || a.id))); }
  function lvNoticeBox(open) {
    const L = lvNotices(), s = lvSt(); L.forEach(n => { s.seen[n.id] = 1; }); save();
    const body = n => '<div style="font-size:var(--fs-tag);line-height:1.45;margin-top:6px">' + lvEsc(lvTx(n.body)) + '</div>';
    modal(evTabs('notice') + '<h3 class="stroke">' + lvT('noticeBox') + '</h3><div class="xscroll" style="max-height:440px">' + (L.length ? L.map(n => '<details class="box" style="padding:10px;margin:6px 0"' + (n.id === open || L.length === 1 ? ' open' : '') + '><summary class="stroke-s" style="font-size:var(--fs-tag);cursor:pointer">' + (n.pin ? '📌 ' : '') + lvEsc(lvTx(n.title)) + '</summary>' + body(n) + '</details>').join('') : '<p style="text-align:center">' + lvT('noNotice') + '</p>') + '</div>', 'xwide');
  }
  function lvMaint() { const m = LV && LV.config && LV.config.maint; if (!m || !m.on || lvTest()) return null; const n = lvNow(); if (m.start && n < Date.parse(m.start)) return null; if (m.end && n > Date.parse(m.end)) return null; return m; }
  function lvMaintHtml(m) { return '<h3 class="stroke" style="color:#ffb35a">' + lvT('maint') + '</h3><p style="text-align:center;font-size:var(--fs-tag)">' + (lvEsc(lvTx(m.msg)) || lvT('maintMsg')) + '</p>' + (m.end ? '<p style="text-align:center;color:#ffe27a">' + lvT('until') + ': ' + new Date(Date.parse(m.end)).toLocaleString() + ' (' + lvLeft(Date.parse(m.end)) + ')</p>' : ''); }
  function lvBlock() { try { const m = lvMaint(); if (!m) return false; modal(lvMaintHtml(m)); return true; } catch (e) { return false; } }   /* LIVE1-maint 점검이면 전투 시작 막고 안내 */
  function lvPop() { if (window.kzQuiet && !window.kzQuiet()) { if (!lvPop.w) { lvPop.w = 1; kzWhenQuiet(() => { lvPop.w = 0; lvPop(); }); } return; } /*MD2-pop 공지·점검 팝업은 조용할 때*/
    try {
      if (!$('#s-lobby').classList.contains('on') || $('#mdl', root) || document.getElementById('kzFb') || document.getElementById('kzAsk')) return;
      const m = lvMaint(); if (m) { modal(lvMaintHtml(m)); return; }
      const s = lvSt(); if (s.hide === today()) return;
      const n = lvNotices().find(x => x.pop !== false && !s.seen[x.id]); if (!n) return;
      s.seen[n.id] = 1; save();
      modal('<h3 class="stroke">' + lvEsc(lvTx(n.title)) + '</h3><div class="xscroll" style="max-height:360px;font-size:var(--fs-tag);line-height:1.5;padding:4px 6px">' + lvEsc(lvTx(n.body)) + '</div><div class="row" style="gap:8px;flex-wrap:wrap"><div class="btn b" data-act="lvGet" data-v="hide">' + lvT('hideToday') + '</div><div class="btn b" data-act="lvGet" data-v="nb">' + lvT('noticeBox') + '</div><div class="btn y" data-act="close">' + lvT('close') + '</div></div>', 'xwide');
    } catch (e) {}
  }
  /* 우편: 전체 / 기기(did:) / 계정(uid: → 서버가 대상 확인) */
  function lvDid() { try { return localStorage.getItem('kz_did') || ''; } catch (e) { return ''; } }
  var lvUh = '', lvUhFor = '';
  function lvUhCalc() { try { const u = accUser(), id = u && u.uid; if (!id) { lvUh = ''; lvUhFor = ''; return; } if (lvUhFor === id || !(window.crypto && crypto.subtle)) return; lvUhFor = id; crypto.subtle.digest('SHA-256', new TextEncoder().encode('kzu:' + id)).then(b => { lvUh = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 12); try { if ($('#s-lobby').classList.contains('on') && !$('#mdl', root)) renderLobby(); } catch (e) {} }); } catch (e) {} }
  function lvMails() { lvUhCalc(); const s = lvSt(), did = lvDid(); return ((LV && LV.config && LV.config.mails) || []).filter(m => m && lvOn(m) && !s.got['m:' + m.id] && (!(m.toN > 0) || (m.dids || []).includes(did) || (lvUh && (m.uh || []).includes(lvUh)))); }
  function lvMailDot() { try { return lvMails().length > 0; } catch (e) { return false; } }
  function lvMailHtml() { try { const L = lvMails(); return L.map(m => '<div class="box" style="padding:12px;margin:6px 0"><div class="stroke-s" style="font-size:var(--fs-tag)">' + (lvEsc(lvTx(m.title)) || lvT('mail')) + '</div>' + (m.body ? '<p style="margin:4px 0">' + lvEsc(lvTx(m.body)) + '</p>' : '') + '<div class="rewl">' + lvRw(m.rw) + '</div><div class="row"><div class="btn y" data-act="lvGet" data-v="m:' + lvEsc(m.id) + '">' + lvT('get') + '</div></div></div>').join(''); } catch (e) { return ''; } }
  async function lvSrvClaim(kind, id) {
    const u = accUser(); if (!u || typeof u.getIdToken !== 'function') return { code: 'LOGIN' };
    try { const tk = await Promise.race([u.getIdToken(), new Promise((_, no) => setTimeout(() => no(new Error('t')), 6000))]); const r = await fetch('/api/kzlive/claim', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tk }, body: JSON.stringify({ kind, id }) }); return await r.json().catch(() => ({ code: 'NOFS' })); } catch (e) { return { code: 'NOFS' }; }
  }
  async function lvMailGet(id) {
    const s = lvSt(), m = lvMails().find(x => String(x.id) === id); if (!m || s.got['m:' + id] || lvMailGet.busy) return;
    const mine = (m.dids || []).includes(lvDid());
    if (!mine && ((m.uh || []).length || accUser())) {   /* FIN2-mail 이 기기(did) 우편은 로그인해도 기기에서 바로 받음(서버는 기기번호를 몰라 '없음'으로 거절 → 아무것도 못 받던 것) */
      lvMailGet.busy = 1; const r = await lvSrvClaim('mail', id); lvMailGet.busy = 0;
      if (r.ok) { s.got['m:' + id] = 1; lvGive(r.rw); save(); toast(lvT('gotIt')); }
      else if (r.code === 'USED' || r.code === 'NONE') { s.got['m:' + id] = 1; save(); toast(lvT('used')); }
      else if (r.code === 'LOGIN') { toast(lvT('loginNeed')); return; }
      else if (!(m.toN > 0) || mine) { s.got['m:' + id] = 1; lvGive(m.rw); save(); toast(lvT('gotIt')); }   /* 서버가 안 될 때: 전체·이 기기 우편만 기기 기록으로 1번 */
      else { toast(lvT('fail')); return; }
    } else { s.got['m:' + id] = 1; lvGive(m.rw); save(); toast(lvT('gotIt')); }
    mailModal(); refresh();
  }
  async function lvSeason() {   /* LIVE1-season 마감된 시즌 보상: 로그인 계정만, 서버 결과(kz_live_season)에서 내 순위 → 칭호·옥, 계정당 1번 */
    try { const ss = LV && LV.config && LV.config.season, done = (ss && ss.done) || []; if (!accUser() || lvSeason.busy) return; const s = lvSt();
      for (const no of done.slice(-3)) { const k = 's' + no; if (s.got[k]) continue; lvSeason.busy = 1; const r = await lvSrvClaim('season', k); lvSeason.busy = 0;
        if (r.ok) { s.got[k] = 1; lvGive(r.rw); const tl = lvT('season') + ' ' + no + ' ' + lvT('t' + (r.ti | 0)); S.title = tl; save(); refresh(); modal('<h3 class="stroke">' + lvT('seasonGot') + '</h3><p style="text-align:center;font-size:var(--fs-tag)">' + lvT('season') + ' ' + no + ' · ' + (lvLang() === 'ko' || lvLang() === 'ja' || lvLang().startsWith('zh') ? r.rank + lvT('rank') : '#' + r.rank) + '</p><p style="text-align:center;font-size:var(--fs-sub);color:#ffe27a">' + lvEsc(tl) + '</p><div class="rewl">' + lvRw(r.rw) + '</div>'); return; }
        if (r.code === 'USED' || r.code === 'NONE') { s.got[k] = 1; save(); } }
    } catch (e) { lvSeason.busy = 0; }
  }
  function lvFaq() { modal('<h3 class="stroke">' + lvT('faq') + '</h3><div class="xscroll" style="max-height:460px">' + [1, 2, 3, 4].map(i => '<details class="box" style="padding:10px;margin:6px 0"><summary class="stroke-s" style="font-size:var(--fs-tag);cursor:pointer">' + lvT('fq' + i) + '</summary><p style="font-size:var(--fs-tag);line-height:1.5;margin:6px 0 0">' + lvT('fa' + i) + '</p></details>').join('') + '</div>' + (window.KZFB ? '<div class="row"><div class="btn y" onclick="KZFB()">' + lvT('ask') + '</div></div>' : ''), 'xwide hkaccXs'); }
  function lvAct(v) {
    const s = lvSt(), p = String(v || '').split(':');
    if (v === 'hide') { s.hide = today(); save(); closeModal(); return; }
    if (v === 'nb') return lvNoticeBox();
    if (v === 'faq') return lvFaq();
    if (p[0] === 'm') return lvMailGet(p[1]);
    const e = lvEvents().find(x => String(x.id) === p[1]); if (!e) return;
    if (p[0] === 'k') { const i = +p[2], st = (e.st || [])[i]; const key = e.id + ':' + i; if (!st || s.got[key] || (s.k[e.id] || 0) < st[0] || !lvOn(e, 3 * 864e5)) return; s.got[key] = 1; lvGive(st[1]); save(); toast(lvT('gotIt')); }
    if (p[0] === 'l') { if (!lvLoginReady(e)) return; const g = s.lg[e.id] = s.lg[e.id] || { n: 0, d: '' }; const rw = (e.days || [])[g.n]; const key = e.id + ':d' + g.n; if (s.got[key]) return; s.got[key] = 1; g.n++; g.d = today(); lvGive(rw); save(); toast(lvT('gotIt')); }
    lvModal(); refresh();
  }
  setTimeout(() => { try { lvFetch(true); } catch (e) {} }, 1500);   /* 게임 시작 때 1번 */
  /* 랭킹: 같은 HANKUKIN 계정·Firestore의 주간 순위표. 가짜 순위는 만들지 않는다 */
  async function rankKillModal() {
    xinit();
    modal('<h3 class="stroke">주간 랭킹</h3><p style="text-align:center">이번 주(' + S.wk.key + ') 물리친 좀비 수 + 승리 300점 · 내 점수 <b style="color:#ffe27a">' + fmt(S.wk.score) + '</b></p><div class="xscroll" id="rkbox"><p style="text-align:center">불러오는 중...</p></div>', 'xwide');
    const box = () => $('#rkbox', root); let A = window.HKAccount; for (let i = 0; i < 20 && !(A && A.topScores); i++) { await new Promise(r => setTimeout(r, 250)); A = window.HKAccount; }
    if (!box()) return;
    if (!A || !A.topScores || A.disabled) { box().innerHTML = '<p style="text-align:center">온라인 순위표에 연결되지 않았어요.<br>hankuk-in.com 에서 열면 순위가 보여요.</p>'; return; }
    const bid = 'kzombi-' + S.wk.key;
    if (A.user && S.wk.score > 0) { try { await A.submitScore(bid, S.wk.score, accName()); } catch (e) {} }
    let arr = []; try { arr = await A.topScores(bid, 50); } catch (e) { if (box()) box().innerHTML = '<p style="text-align:center">순위를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</p>'; return; }
    if (!box()) return; const me = A.user && A.user.uid;
    box().innerHTML = (arr.length ? arr.map((e, i) => '<div class="xrk' + (e.uid === me || e.id === me ? ' me' : '') + '"><b class="stroke-s">' + (i + 1) + '</b><span class="stroke-s">' + String(e.name || '처용').replace(/[<>&]/g, '') + '</span><em class="stroke-s">' + fmt(e.score || 0) + '</em></div>').join('') : '<p style="text-align:center">아직 이번 주 기록이 없어요. 첫 번째가 되어 보세요!</p>') +
      (A.user ? '' : '<div class="xgoogle" data-act="gLogin"><i class="g"></i>구글로 로그인하고 내 점수 올리기</div>');
  }
  /* ---------------- 랭킹 4종(전투력·진행 × 일일·주간) + 순위 보상 + 공개 프로필 + 전설 조각 (사용자 11-27) ----------------
     보드: kzrk-pw-d-{날} · kzrk-pw-w-{주} : score=전투력(stats 계산값, 한 번에 3배 넘게 뛰면 3배까지만)
           kzrk-pg-d-{날} · kzrk-pg-w-{주} : score=진행 장*1e4 + 별 합(실제 클리어 기록에서만)
           kzpf : 공개 프로필 요약. name=부호(의상·영웅2·장비 등급6·진행 장·칭호·레벨), score=전투력. 이메일·개인정보 없음.
     읽기는 누구나(비로그인 포함), 쓰기는 로그인한 본인 문서만(기존 leaderboards 규칙 그대로). */
  const TT = (ko, en) => window.IS_EN ? en : ko;
  const LSH_NEED = 150, LSH_WK = () => Math.floor(Date.now() / 864e5 / 14), LSH_SV = [0, 0, 0, 1, 3, 5, 8];
  const RK_D = [[1, 1, 300, 0], [2, 3, 200, 0], [4, 10, 100, 0], [11, 50, 50, 0], [51, 9999, 10, 0]]; /*ECO1-rk 일일 조각 없음*/
  const RK_W = [[1, 1, 1500, 5], [2, 3, 1000, 0], [4, 10, 500, 0], [11, 50, 200, 0], [51, 100, 100, 0]];
  const rkReward = (tbl, rk) => { const r = tbl.find(x => rk >= x[0] && rk <= x[1]); return r ? { jade: r[2], lsh: r[3] } : null; };
  const dKeyOf = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  const wKeyOf = d => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = t.getUTCFullYear(); return y + '-W' + Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7); };
  const RKB = { pwD: () => 'kzrk-pw-d-' + today(), pwW: () => 'kzrk-pw-w-' + weekKey(), pgD: () => 'kzrk-pg-d-' + today(), pgW: () => 'kzrk-pg-w-' + weekKey(), dgW: () => msBd('kzrk-dg-w-', 'kzrk-dg-w-s2-', 'dg') + weekKey() /*DG2-rkb*/ /*MODE-rkb2*/, dc: () => msBd('kzrk-dc-', 'kzrk-dc-s2-', 'dc') + mdDay(), enW: () => msBd('kzrk-en-w-', 'kzrk-en-w-s2-', 'en') + weekKey() /*MD1-rkb*/ /*MODE-rkb*/ };
  const RKN = { pwD: ['전투력 · 오늘', 'Power · Today'], pwW: ['전투력 · 주간', 'Power · Week'], pgD: ['진행 · 오늘', 'Progress · Today'], pgW: ['진행 · 주간', 'Progress · Week'], dgW: ['탐험 · 주간', 'Cave · Week'] /*DG2-rkn*/, dc: [mdT('dc'), mdT('dc')], enW: [mdT('enW'), mdT('enW')] /*MD1-rkn*/ };
  const rkName = () => { const u = accUser(); return nm20((u && u.displayName) || S.name || '처용'); };   /* 표시 이름만(이메일은 쓰지 않음) */
  const starSum = () => { let s = 0; for (const k in (S.stars || {})) s += S.stars[k] | 0; for (const k in ((S.nm && S.nm.stars) || {})) s += S.nm.stars[k] | 0; return Math.min(9999, s); };
  const pgScore = () => progCh() * 1e4 + starSum();
  const chText = c => c > 30 ? TT('악몽 ' + (c - 30) + '장', 'NM Ch ' + (c - 30)) : TT(c + '장', 'Ch ' + c);
  const pgText = sc => chText(Math.floor((sc || 0) / 1e4)) + ' · ★' + ((sc || 0) % 1e4);
  const rkTitle = () => S.rkTitle && S.rkTitle.until > Date.now() ? S.rkTitle.s : '';
  const b36 = n => Math.max(0, n | 0).toString(36);
  const pfCode = () => { const sk = Math.max(0, SKINS.findIndex(s => s.id === (S.skin || 'base'))); const hs = (S.team || []).filter(id => S.comps[id] && S.comps[id].own).slice(0, 2).map(id => b36(COMPS.findIndex(c => c.id === id)).slice(-1)); while (hs.length < 2) hs.push('-'); const gs = SLOTS.map(s => { const it = S.equip && byUid(S.equip[s.id]); return it ? Math.min(9, it.g | 0) : '-'; }).join(''); return (b36(sk).slice(-1) + hs.join('') + '.' + gs + '.' + b36(progCh()).padStart(2, '0') + (rkTitle() ? (S.rkTitle.k === 'pg' ? '2' : '1') : '0') + b36(S.lv).padStart(2, '0')).slice(0, 20); };
  const pfParse = s => { const m = /^(\w)(\w|-)(\w|-)\.([\d-]{6})\.(\w\w)(\d)(\w\w)$/.exec(String(s || '')); if (!m) return null; const hi = x => x === '-' ? null : (COMPS[parseInt(x, 36)] || null); return { sk: SKINS[parseInt(m[1], 36)] || null, h: [hi(m[2]), hi(m[3])].filter(Boolean), g: m[4].split('').map(x => x === '-' ? -1 : +x), ch: parseInt(m[5], 36), tf: +m[6], lv: parseInt(m[7], 36) }; };
  async function listTop(board, n) {
    try { const { fs: F, db } = await fbDb(); const qs = await F.getDocs(F.query(F.collection(db, 'leaderboards', board, 'entries'), F.orderBy('score', 'desc'), F.limit(n || 50))); const out = []; qs.forEach(d => out.push(Object.assign({ id: d.id }, d.data()))); return out; }
    catch (e) { if (String(e && e.message) === 'noapp') throw e; return (await listBoard(board, 300)).sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, n || 50); }
  }
  let rkBusy = 0, rkTab = 'pwD', rkLast = [];
  async function rkPost(force) {
    const u = accUser(); if (!u || rkBusy) return; if (!force && Date.now() - (S.rkAt || 0) < 120000) return; rkBusy = 1;
    try {
      const pw0 = Math.round(stats().power), pw = S.rkPw > 0 ? Math.min(pw0, Math.round(S.rkPw * 3)) : pw0; S.rkPw = pw; S.rkAt = Date.now();   /* 갑자기 크게 뛴 값은 한 번에 3배까지만 */
      const nm = rkName(), pg = pgScore();
      await Promise.all([putEntry(RKB.pwD(), nm, pw), putEntry(RKB.pwW(), nm, pw), putEntry(RKB.pgD(), nm, pg), putEntry(RKB.pgW(), nm, pg), putEntry('kzpf', pfCode(), pw)].concat(S.dg && S.dg.wkBest ? [putEntry(RKB.dgW(), nm, S.dg.wkBest)] : [])); /*DG2-post*/ save(); try { mdPost(); } catch (e) {} /*MD1-post*/
    } catch (e) { console.warn('rkPost', e); }
    rkBusy = 0;
  }
  /* 지난 기간 순위 보상: 다음 접속 때 한 번 확인하고 지급(받은 기록 S.rkGot 으로 중복 방지) */
  async function rkSettle() {
    if (!accUser() || rkSettle.done) return; rkSettle.done = 1; S.rkGot = S.rkGot || {};
    const y = new Date(Date.now() - 864e5), w = new Date(Date.now() - 7 * 864e5), me = accUser().uid, out = [];
    const jobs = [['kzrk-pw-d-' + dKeyOf(y), RK_D, TT('어제 전투력', 'Yesterday · Power'), 0], ['kzrk-pg-d-' + dKeyOf(y), RK_D, TT('어제 진행', 'Yesterday · Progress'), 0], ['kzrk-pw-w-' + wKeyOf(w), RK_W, TT('지난주 전투력', 'Last week · Power'), 'pw'], ['kzrk-pg-w-' + wKeyOf(w), RK_W, TT('지난주 진행', 'Last week · Progress'), 'pg'], ['kzrk-dg-w-' + wKeyOf(w), RK_W, TT('지난주 탐험', 'Last week · Cave'), 'dg'], ['kzrk-dg-w-s2-' + wKeyOf(w), RK_W, TT('지난주 탐험', 'Last week · Cave'), 'dg'] /*MODE-st1 새 전투 보드도 정산*/].concat(mdJobs(w)); /*MD1-settle*/ /*DG2-settle*/
    for (const [bd, tbl, label, wk] of jobs) {
      if (S.rkGot[bd]) continue;
      try {
        const L = await listTop(bd, 100); let rk = L.findIndex(e => e.id === me) + 1;
        if (!rk) { const mine = await getEntry(bd, me); if (!mine) { S.rkGot[bd] = 1; continue; } rk = 9999; }
        const r = rkReward(tbl, rk); S.rkGot[bd] = 1; if (!r) continue; if (tbl === RK_D || tbl === RK_W) { const np = rk >= 9999 ? 100 : L.length, pw = bd.indexOf('-pw-') > 0; r.jade = Math.max(1, Math.round(r.jade * Math.min(1, Math.max(0.2, np / 50)) * (pw ? 0.3 : 1))); if (np < 20 || pw) r.lsh = 0; }   /*ECO1-rks 참가자 비례·20명 미만 조각 없음·전투력은 칭호+적은 옥*/
        S.jade += r.jade; S.lsh = (S.lsh || 0) + r.lsh;
        if (wk && rk === 1) S.rkTitle = { s: wk === 'pw' ? TT('주간 전투력 1위', 'Weekly Power #1') : wk === 'dg' ? TT('주간 탐험 1위', 'Weekly Cave #1') /*DG2-title*/ : TT('주간 진행 1위', 'Weekly Progress #1'), k: wk, until: Date.now() + 7 * 864e5 };
        out.push([label, rk, r]);
      } catch (e) { console.warn('rkSettle', bd, e); }
    }
    const ks = Object.keys(S.rkGot); if (ks.length > 40) for (const k of ks.slice(0, ks.length - 40)) delete S.rkGot[k];
    save(); if (!out.length) return; try { refresh(); } catch (e) {}
    kzWhenQuiet(() => modal( /*MD2-rk*/'<h3 class="stroke">' + TT('랭킹 보상', 'Ranking rewards') + '</h3>' + out.map(([l, rk, r]) => '<div class="rk-got"><b>' + l + '</b><span>' + (rk >= 9999 ? TT('참가', 'Joined') : rk + TT('위', ' place')) + '</span><em>' + TT('옥 ', 'Jade ') + fmt(r.jade) + (r.lsh ? ' · ' + TT('전설 조각 ', 'Legend shards ') + r.lsh : '') + '</em></div>').join('') + (rkTitle() ? '<p class="rk-ttl">' + TT('칭호 획득', 'Title earned') + ' 〈' + rkTitle() + '〉 ' + TT('7일', '7 days') + '</p>' : '') + '<div class="row"><div class="btn y" data-act="close">' + TT('받기', 'Collect') + '</div></div>')); /*MD2-rk2*/
  }
  /* ---------------- MD1-blk 새 모드: 오늘의 도전(daily) · 무한의 밤(endless+en) — 모드 고르기 창·결과·순위 탭 ----------------
     오늘의 도전: 한국 시각 날짜로 장·규칙·대여 영웅 2명·시작 기술 3개를 정함(모두 같음). 장비·레벨·옷 효과 없이 고정 힘. 하루 3번 무료.
       점수 = 버틴 밤 × 처치 × 시간 보너스(1~1.5). 보드 kzrk-dc-{날짜(KST)}, 하루 최고만.
     무한의 밤: 내 힘 그대로(장비·영웅). 그 장 첫 밤부터 밤마다 세짐(5밤 우두머리·10밤 숙적·3밤마다 기술). 하루 1번 무료, 그 뒤 횃불 5.
       점수 = 버틴 밤 × 10000 + 처치(9999까지). 보드 kzrk-en-w-{주}.
     순위 보상: 다음 접속 때 rkSettle 이 구간 보상(옥·전설 조각). 운영 설정 config.modes.dc/en === false 면 끔. 7장을 깨야 열림. */
  var rkFr = 0;
  function mdT(k) { const T = mdT.T || (mdT.T = {"modes":["모드","Modes","模式","模式","モード","Chế độ","Modes","Modos","Modos","Mode","โหมด","الأوضاع"],"pick":["모드 고르기","Choose a mode","选择模式","選擇模式","モード選択","Chọn chế độ","Choisir un mode","Elegir modo","Escolher modo","Pilih mode","เลือกโหมด","اختر الوضع"],"main":["본편","Story","主线","主線","ストーリー","Cốt truyện","Histoire","Historia","História","Cerita","เนื้อเรื่อง","القصة"],"mainD":["지금 장 이어서 하기","Continue the story","继续当前章节","繼續目前章節","今のステージを続ける","Tiếp tục chương hiện tại","Continuer l'histoire","Continuar la historia","Continuar a história","Lanjutkan cerita","เล่นบทปัจจุบันต่อ","تابع القصة"],"dg":["역병 굴 탐험","Plague Cavern","瘟疫洞穴","瘟疫洞穴","疫病の洞窟","Hang Dịch Bệnh","Caverne de la peste","Caverna de la plaga","Caverna da praga","Gua Wabah","ถ้ำโรคระบาด","كهف الوباء"],"dgD":["갈림길을 골라 깊이 내려가기","Pick rooms and go deeper","选择岔路，深入探索","選擇岔路，深入探索","分かれ道を選んで深く進む","Chọn phòng và đi sâu hơn","Choisissez des salles et descendez","Elige salas y baja más","Escolha salas e desça mais","Pilih ruang dan turun lebih dalam","เลือกห้องแล้วลงลึกไปเรื่อยๆ","اختر الغرف وانزل أعمق"],"dc":["오늘의 도전","Daily Challenge","每日挑战","每日挑戰","今日のチャレンジ","Thử thách hôm nay","Défi du jour","Desafío diario","Desafio diário","Tantangan Harian","ภารกิจท้าทายประจำวัน","تحدي اليوم"],"dcD":["모두 같은 조건 · 실력 겨루기","Same setup for all · pure skill","所有人条件相同 · 比拼实力","所有人條件相同 · 比拼實力","全員同じ条件 · 実力勝負","Cùng điều kiện · so tài thật sự","Mêmes conditions · pur talent","Mismas condiciones · pura habilidad","Mesmas condições · pura habilidade","Kondisi sama · adu keahlian","เงื่อนไขเดียวกัน · วัดฝีมือล้วน","نفس الشروط للجميع · مهارة خالصة"],"en":["무한의 밤","Endless Night","无尽之夜","無盡之夜","無限の夜","Đêm vô tận","Nuit sans fin","Noche infinita","Noite infinita","Malam Tanpa Akhir","ราตรีไร้สิ้นสุด","الليل اللانهائي"],"enD":["끝없는 밤 · 내 힘으로 버티기","Endless nights · your own power","无尽黑夜 · 用自己的实力坚持","無盡黑夜 · 用自己的實力堅持","終わらない夜 · 自分の力で耐える","Đêm không dứt · bằng sức của bạn","Nuits sans fin · avec votre force","Noches sin fin · con tu poder","Noites sem fim · com seu poder","Malam tanpa henti · dengan kekuatanmu","คืนไม่รู้จบ · ด้วยพลังของคุณ","ليالٍ بلا نهاية · بقوتك أنت"],"enW":["무한의 밤 · 주간","Endless · Week","无尽之夜 · 每周","無盡之夜 · 每週","無限の夜 · 週間","Đêm vô tận · Tuần","Nuit sans fin · Semaine","Noche infinita · Semana","Noite infinita · Semana","Malam Tanpa Akhir · Mingguan","ราตรีไร้สิ้นสุด · รายสัปดาห์","الليل اللانهائي · أسبوعي"],"start":["시작","Start","开始","開始","スタート","Bắt đầu","Commencer","Empezar","Começar","Mulai","เริ่ม","ابدأ"],"rank":["순위","Ranking","排行榜","排行榜","ランキング","Xếp hạng","Classement","Clasificación","Classificação","Peringkat","อันดับ","الترتيب"],"left":["남은 도전","Tries left","剩余次数","剩餘次數","残り回数","Lượt còn lại","Essais restants","Intentos restantes","Tentativas restantes","Sisa percobaan","สิทธิ์ที่เหลือ","المحاولات المتبقية"],"best":["최고","Best","最佳","最佳","ベスト","Cao nhất","Record","Mejor","Melhor","Terbaik","สูงสุด","الأفضل"],"week":["이번 주","This week","本周","本週","今週","Tuần này","Cette semaine","Esta semana","Esta semana","Minggu ini","สัปดาห์นี้","هذا الأسبوع"],"free":["무료","Free","免费","免費","無料","Miễn phí","Gratuit","Gratis","Grátis","Gratis","ฟรี","مجاني"],"map":["지도","Map","地图","地圖","マップ","Bản đồ","Carte","Mapa","Mapa","Peta","แผนที่","الخريطة"],"rule":["규칙","Rule","规则","規則","ルール","Luật","Règle","Regla","Regra","Aturan","กฎ","القاعدة"],"heroes":["대여 영웅","Loaned heroes","租借英雄","租借英雄","レンタル英雄","Anh hùng cho mượn","Héros prêtés","Héroes prestados","Heróis emprestados","Pahlawan pinjaman","ฮีโร่ยืม","أبطال مُعارون"],"skills":["시작 기술","Starting skills","初始技能","初始技能","初期スキル","Kỹ năng khởi đầu","Compétences de départ","Habilidades iniciales","Habilidades iniciais","Skill awal","สกิลเริ่มต้น","مهارات البداية"],"resetAt":["매일 0시(한국 시각)에 바뀌어요","Changes daily at 00:00 KST","每天韩国时间0点更新","每天韓國時間0點更新","毎日0時(韓国時間)に更新","Đổi lúc 0h hằng ngày (giờ Hàn)","Change chaque jour à 0 h (heure de Séoul)","Cambia cada día a las 0:00 (hora de Corea)","Muda todo dia às 0h (horário da Coreia)","Berganti setiap pukul 00:00 KST","เปลี่ยนทุกวันเวลา 00:00 (เวลาเกาหลี)","يتغير يوميًا الساعة 00:00 بتوقيت كوريا"],"fair":["장비·레벨은 쓰지 않아요 · 모두 같은 힘","No gear or levels · everyone has equal power","不使用装备和等级 · 所有人实力相同","不使用裝備和等級 · 所有人實力相同","装備・レベルは使わない · 全員同じ力","Không dùng trang bị, cấp độ · ai cũng ngang sức","Ni équipement ni niveau · même puissance pour tous","Sin equipo ni nivel · todos con el mismo poder","Sem equipamento nem nível · todos com o mesmo poder","Tanpa perlengkapan dan level · kekuatan sama","ไม่ใช้อุปกรณ์และเลเวล · ทุกคนพลังเท่ากัน","بدون عتاد أو مستوى · الجميع بنفس القوة"],"score":["점수 = 버틴 밤 × 처치 × 시간 보너스","Score = nights survived × kills × time bonus","得分 = 坚持夜数 × 击杀 × 时间奖励","得分 = 堅持夜數 × 擊殺 × 時間獎勵","スコア = 耐えた夜 × 撃破 × 時間ボーナス","Điểm = số đêm trụ × số hạ gục × thưởng thời gian","Score = nuits tenues × éliminations × bonus de temps","Puntos = noches resistidas × bajas × bono de tiempo","Pontos = noites resistidas × abates × bônus de tempo","Skor = malam bertahan × kill × bonus waktu","คะแนน = คืนที่รอด × จำนวนที่กำจัด × โบนัสเวลา","النقاط = الليالي × القتلى × مكافأة الوقت"],"enRule":["5밤마다 우두머리 · 10밤마다 숙적 · 3밤마다 기술 고르기 · 쓰러지면 끝","Boss every 5 nights · nemesis every 10 · pick a skill every 3 · ends when you fall","每5夜首领 · 每10夜宿敌 · 每3夜选技能 · 倒下即结束","每5夜首領 · 每10夜宿敵 · 每3夜選技能 · 倒下即結束","5夜ごとにボス · 10夜ごとに宿敵 · 3夜ごとにスキル選択 · 倒れたら終了","Trùm mỗi 5 đêm · kẻ thù truyền kiếp mỗi 10 đêm · chọn kỹ năng mỗi 3 đêm · ngã là hết","Boss toutes les 5 nuits · némésis toutes les 10 · compétence toutes les 3 · fin si vous tombez","Jefe cada 5 noches · némesis cada 10 · habilidad cada 3 · termina si caes","Chefe a cada 5 noites · nêmesis a cada 10 · habilidade a cada 3 · acaba se cair","Bos tiap 5 malam · musuh bebuyutan tiap 10 · pilih skill tiap 3 · selesai jika tumbang","บอสทุก 5 คืน · ศัตรูคู่แค้นทุก 10 คืน · เลือกสกิลทุก 3 คืน · ล้มเมื่อไรจบ","زعيم كل 5 ليالٍ · عدو لدود كل 10 · مهارة كل 3 · تنتهي عند السقوط"],"enMine":["내 장비·영웅 그대로","Uses your own gear and heroes","使用你自己的装备和英雄","使用你自己的裝備和英雄","自分の装備と英雄で挑む","Dùng trang bị và anh hùng của bạn","Avec votre équipement et vos héros","Con tu equipo y tus héroes","Com seu equipamento e heróis","Pakai perlengkapan dan pahlawanmu","ใช้อุปกรณ์และฮีโร่ของคุณเอง","بعتادك وأبطالك"],"enCost":["하루 1번 무료 · 그 뒤 횃불 5","1 free run a day · then 5 torches","每天免费1次 · 之后消耗5火把","每天免費1次 · 之後消耗5火把","1日1回無料 · 以降たいまつ5","Miễn phí 1 lần/ngày · sau đó 5 đuốc","1 partie gratuite par jour · puis 5 torches","1 gratis al día · luego 5 antorchas","1 grátis por dia · depois 5 tochas","1x gratis per hari · lalu 5 obor","ฟรีวันละ 1 ครั้ง · จากนั้นใช้คบเพลิง 5","مرة مجانية يوميًا · ثم 5 مشاعل"],"noTries":["오늘 도전을 다 썼어요 · 내일 0시에 다시","No tries left · new ones at 00:00 KST","今日次数已用完 · 明天0点再来","今日次數已用完 · 明天0點再來","今日の回数を使い切りました · 明日0時に回復","Hết lượt hôm nay · có lại lúc 0h","Plus d’essais · nouveaux à 0 h","Sin intentos · nuevos a las 0:00","Sem tentativas · novas às 0h","Percobaan habis · baru pukul 00:00","สิทธิ์วันนี้หมดแล้ว · ได้ใหม่ 00:00","انتهت المحاولات · جديدة عند 00:00"],"off":["지금은 쉬는 중이에요","Currently closed","暂时关闭","暫時關閉","現在お休み中","Tạm đóng","Fermé pour le moment","Cerrado por ahora","Fechado no momento","Sedang ditutup","ปิดชั่วคราว","مغلق حاليًا"],"lock":["7장을 깨면 열려요","Unlocks after Chapter 7","通关第7章后开放","通關第7章後開放","第7章クリアで解放","Mở sau chương 7","Débloqué après le chapitre 7","Se desbloquea tras el capítulo 7","Libera após o capítulo 7","Terbuka setelah Bab 7","ปลดล็อกหลังผ่านบทที่ 7","يُفتح بعد الفصل 7"],"nights":["밤"," nights","夜","夜","夜"," đêm"," nuits"," noches"," noites"," malam"," คืน"," ليالٍ"],"ch":["장","Ch ","章","章","章","Chương ","Ch. ","Cap. ","Cap. ","Bab ","บทที่ ","الفصل "],"kills":["처치","Kills","击杀","擊殺","撃破","Hạ gục","Éliminations","Bajas","Abates","Kill","กำจัด","القتلى"],"survived":["버틴 밤","Nights survived","坚持夜数","堅持夜數","耐えた夜","Số đêm trụ được","Nuits tenues","Noches resistidas","Noites resistidas","Malam bertahan","คืนที่รอด","الليالي المنجزة"],"timeB":["시간 보너스","Time bonus","时间奖励","時間獎勵","時間ボーナス","Thưởng thời gian","Bonus de temps","Bono de tiempo","Bônus de tempo","Bonus waktu","โบนัสเวลา","مكافأة الوقت"],"pts":["점수","Score","得分","得分","スコア","Điểm","Score","Puntos","Pontos","Skor","คะแนน","النقاط"],"newBest":["최고 기록!","New best!","新纪录！","新紀錄！","自己ベスト！","Kỷ lục mới!","Nouveau record !","¡Nuevo récord!","Novo recorde!","Rekor baru!","สถิติใหม่!","رقم قياسي جديد!"],"got":["받은 엽전","Coins earned","获得铜钱","獲得銅錢","獲得した銭","Tiền nhận được","Pièces gagnées","Monedas ganadas","Moedas ganhas","Koin didapat","เหรียญที่ได้","العملات المكتسبة"],"again":["다시 고르기","Modes","再选一次","再選一次","モード選択へ","Chọn lại","Modes","Modos","Modos","Pilih lagi","เลือกใหม่","الأوضاع"],"close":["닫기","Close","关闭","關閉","閉じる","Đóng","Fermer","Cerrar","Fechar","Tutup","ปิด","إغلاق"],"friends":["친구","Friends","好友","好友","フレンド","Bạn bè","Amis","Amigos","Amigos","Teman","เพื่อน","الأصدقاء"],"dcSub":["오늘(한국 시각) · 0시 마감 · 같은 조건","Today (KST) · ends at 00:00 · same setup","今天(韩国时间) · 0点结算 · 条件相同","今天(韓國時間) · 0點結算 · 條件相同","今日(韓国時間) · 0時締切 · 同じ条件","Hôm nay (giờ Hàn) · kết thúc 0h · cùng điều kiện","Aujourd'hui (Séoul) · fin à 0 h · mêmes conditions","Hoy (Corea) · cierra a las 0:00 · mismas condiciones","Hoje (Coreia) · fecha às 0h · mesmas condições","Hari ini (KST) · tutup 00:00 · kondisi sama","วันนี้ (เวลาเกาหลี) · ปิด 00:00 · เงื่อนไขเดียวกัน","اليوم (كوريا) · ينتهي 00:00 · نفس الشروط"],"enSub":["최고 밤 기록 · 월요일 마감","Best nights · ends Monday","最高夜数 · 周一结算","最高夜數 · 週一結算","最高夜数 · 月曜締切","Kỷ lục đêm · kết thúc thứ Hai","Meilleures nuits · fin lundi","Mejores noches · cierra el lunes","Melhores noites · fecha segunda","Rekor malam · tutup Senin","สถิติคืนสูงสุด · ปิดวันจันทร์","أفضل الليالي · ينتهي الاثنين"],"rw":["순위 보상은 기간이 끝난 뒤 다음 접속 때 받아요(로그인)","Rank rewards arrive on your next visit after it ends (sign-in)","排名奖励在结算后下次登录时领取（需登录）","排名獎勵在結算後下次登入時領取（需登入）","順位報酬は締切後の次回ログイン時に受け取り","Phần thưởng hạng nhận ở lần vào sau khi kết thúc (cần đăng nhập)","Récompenses au prochain passage après la fin (connexion)","Premios al volver tras el cierre (iniciar sesión)","Prêmios na próxima visita após o fim (login)","Hadiah peringkat diterima saat masuk berikutnya (login)","รับรางวัลอันดับเมื่อเข้าเกมครั้งถัดไปหลังปิด (ล็อกอิน)","تصلك المكافآت في زيارتك التالية بعد الانتهاء (سجّل الدخول)"],"yDc":["어제 오늘의 도전","Yesterday · Daily","昨日 · 每日挑战","昨日 · 每日挑戰","昨日 · 今日のチャレンジ","Hôm qua · Thử thách","Hier · Défi du jour","Ayer · Desafío diario","Ontem · Desafio diário","Kemarin · Tantangan","เมื่อวาน · ภารกิจท้าทาย","أمس · تحدي اليوم"],"wEn":["지난주 무한의 밤","Last week · Endless","上周 · 无尽之夜","上週 · 無盡之夜","先週 · 無限の夜","Tuần trước · Đêm vô tận","Semaine passée · Nuit sans fin","Semana pasada · Noche infinita","Semana passada · Noite infinita","Minggu lalu · Malam Tanpa Akhir","สัปดาห์ที่แล้ว · ราตรีไร้สิ้นสุด","الأسبوع الماضي · الليل اللانهائي"],"rwD":["오늘의 도전 (하루)","Daily Challenge (day)","每日挑战（每日）","每日挑戰（每日）","今日のチャレンジ（日）","Thử thách hôm nay (ngày)","Défi du jour (jour)","Desafío diario (día)","Desafio diário (dia)","Tantangan Harian (hari)","ภารกิจท้าทาย (วัน)","تحدي اليوم (يوم)"],"rwW":["무한의 밤 (주간)","Endless Night (week)","无尽之夜（每周）","無盡之夜（每週）","無限の夜（週）","Đêm vô tận (tuần)","Nuit sans fin (semaine)","Noche infinita (semana)","Noite infinita (semana)","Malam Tanpa Akhir (minggu)","ราตรีไร้สิ้นสุด (สัปดาห์)","الليل اللانهائي (أسبوع)"],"torch":["횃불 5","5 torches","火把5","火把5","たいまつ5","5 đuốc","5 torches","5 antorchas","5 tochas","5 obor","คบเพลิง 5","5 مشاعل"],"noTorch":["횃불이 모자라요","Not enough torches","火把不足","火把不足","たいまつが足りません","Không đủ đuốc","Pas assez de torches","Faltan antorchas","Tochas insuficientes","Obor tidak cukup","คบเพลิงไม่พอ","المشاعل غير كافية"],"r_mirror":["거울 · 가끔 좌우가 뒤집혀요","Mirror · left and right flip at times","镜像 · 左右不时颠倒","鏡像 · 左右不時顛倒","鏡 · 時々左右が反転","Gương · đôi khi trái phải đảo ngược","Miroir · gauche et droite s’inversent parfois","Espejo · a veces se invierten izquierda y derecha","Espelho · às vezes esquerda e direita invertem","Cermin · kiri-kanan kadang terbalik","กระจก · ซ้ายขวาสลับเป็นครั้งคราว","مرآة · ينقلب اليمين واليسار أحيانًا"],"r_sandstorm":["모래바람 · 처용이 느리고 시야가 흐려요","Sandstorm · slower and hazy","沙暴 · 处容变慢，视野模糊","沙暴 · 處容變慢，視野模糊","砂嵐 · 処容が遅く視界が悪い","Bão cát · chậm hơn, khó nhìn","Tempête de sable · plus lent, vue brouillée","Tormenta de arena · más lento y borroso","Tempestade de areia · mais lento e turvo","Badai pasir · lebih lambat, pandangan kabur","พายุทราย · ช้าลงและมองไม่ชัด","عاصفة رملية · أبطأ والرؤية ضبابية"],"r_longnight":["긴 밤 · 밤이 1.5배 길어요","Long Night · nights last 1.5×","长夜 · 夜晚延长1.5倍","長夜 · 夜晚延長1.5倍","長い夜 · 夜が1.5倍長い","Đêm dài · đêm dài gấp 1,5","Longue nuit · nuits 1,5× plus longues","Noche larga · noches 1,5× más largas","Noite longa · noites 1,5× mais longas","Malam panjang · malam 1,5× lebih lama","คืนยาว · กลางคืนยาวขึ้น 1.5 เท่า","ليل طويل · الليالي أطول 1.5×"],"r_nogold":["빈 주머니 · 시작 엽전 0","Empty Purse · start with 0 coins","空钱袋 · 初始铜钱为0","空錢袋 · 初始銅錢為0","空の財布 · 初期銭0","Túi rỗng · bắt đầu với 0 xu","Bourse vide · 0 pièce au départ","Bolsa vacía · empiezas con 0 monedas","Bolsa vazia · começa com 0 moedas","Kantong kosong · mulai 0 koin","กระเป๋าว่าง · เริ่มด้วย 0 เหรียญ","جيب فارغ · تبدأ بلا عملات"],"r_heroes":["영웅만 · 건물을 지을 수 없어요","Heroes Only · no buildings","仅英雄 · 不能建造","僅英雄 · 不能建造","英雄のみ · 建設不可","Chỉ anh hùng · không được xây","Héros seuls · pas de bâtiments","Solo héroes · sin edificios","Só heróis · sem construções","Hanya pahlawan · tak bisa membangun","ฮีโร่เท่านั้น · สร้างอาคารไม่ได้","الأبطال فقط · لا مبانٍ"]}); const r = T[k]; if (!r) return k; const L = window.JZL || (window.IS_EN ? 'en' : 'ko'), i = typeof XS_LI !== 'undefined' ? XS_LI[L] : (L === 'ko' ? 0 : 1); return r[i != null ? i : 1] || r[1]; }
  window.KZMDT = mdT; mdT('modes'); Object.assign(mdT.T, {"nightN":["{n}번째 밤","Night {n}","第{n}夜","第{n}夜","{n}夜目","Đêm {n}","Nuit {n}","Noche {n}","Noite {n}","Malam {n}","คืนที่ {n}","الليلة {n}"],"bossIn":["{n}밤 뒤 우두머리","Boss in {n}","{n}夜后首领","{n}夜後首領","ボスまで{n}夜","Trùm sau {n} đêm","Boss dans {n} nuits","Jefe en {n} noches","Chefe em {n} noites","Bos dalam {n} malam","บอสอีก {n} คืน","الزعيم بعد {n} ليالٍ"],"nemIn":["{n}밤 뒤 숙적","Nemesis in {n}","{n}夜后宿敌","{n}夜後宿敵","宿敵まで{n}夜","Kẻ thù truyền kiếp sau {n} đêm","Némésis dans {n} nuits","Némesis en {n} noches","Nêmesis em {n} noites","Musuh bebuyutan dalam {n} malam","ศัตรูคู่แค้นอีก {n} คืน","العدو اللدود بعد {n} ليالٍ"],"bossNow":["우두머리의 밤!","Boss night!","首领之夜！","首領之夜！","ボスの夜！","Đêm trùm!","Nuit du boss !","¡Noche del jefe!","Noite do chefe!","Malam bos!","คืนบอส!","ليلة الزعيم!"],"nemNow":["숙적의 밤!","Nemesis night!","宿敌之夜！","宿敵之夜！","宿敵の夜！","Đêm kẻ thù truyền kiếp!","Nuit de la némésis !","¡Noche de la némesis!","Noite da nêmesis!","Malam musuh bebuyutan!","คืนศัตรูคู่แค้น!","ليلة العدو اللدود!"]}); /*MD2-tx*/ Object.assign(mdT.T, {"score2":["점수 = 승리 5,000 + 버틴 밤×2,000 + 사당 남은 %×100 + 시간 보너스 − 새어 든 적×40","Score = win 5,000 + nights×2,000 + shrine %×100 + time bonus − leaks×40","得分 = 胜利5,000 + 坚持夜数×2,000 + 祠堂剩余%×100 + 时间奖励 − 漏进的敌人×40","得分 = 勝利5,000 + 堅持夜數×2,000 + 祠堂剩餘%×100 + 時間獎勵 − 漏進的敵人×40","スコア = 勝利5,000 + 耐えた夜×2,000 + 祠の残り%×100 + 時間ボーナス − 侵入した敵×40","Điểm = thắng 5.000 + số đêm×2.000 + % miếu còn lại×100 + thưởng thời gian − địch lọt vào×40","Score = victoire 5 000 + nuits×2 000 + % du sanctuaire×100 + bonus de temps − fuites×40","Puntos = victoria 5.000 + noches×2.000 + % del santuario×100 + bono de tiempo − fugas×40","Pontos = vitória 5.000 + noites×2.000 + % do santuário×100 + bônus de tempo − vazamentos×40","Skor = menang 5.000 + malam×2.000 + % kuil tersisa×100 + bonus waktu − musuh lolos×40","คะแนน = ชนะ 5,000 + คืน×2,000 + % ศาลที่เหลือ×100 + โบนัสเวลา − ศัตรูที่หลุดเข้ามา×40","النقاط = الفوز 5,000 + الليالي×2,000 + نسبة المزار×100 + مكافأة الوقت − المتسللون×40"],"enRule2":["5밤마다 우두머리 · 10밤마다 입구 하나 더 · 3밤마다 새벽 카드 한 장 더 · 사당이 무너지면 끝","Boss every 5 nights · a new gate every 10 · an extra dawn card every 3 · ends when the shrine falls","每5夜首领 · 每10夜多一个入口 · 每3夜多一张黎明卡 · 祠堂倒塌即结束","每5夜首領 · 每10夜多一個入口 · 每3夜多一張黎明卡 · 祠堂倒塌即結束","5夜ごとにボス · 10夜ごとに入口が1つ増える · 3夜ごとに夜明けカード+1 · 祠が崩れたら終了","Trùm mỗi 5 đêm · thêm 1 cổng mỗi 10 đêm · thêm 1 thẻ bình minh mỗi 3 đêm · miếu sập là hết","Boss toutes les 5 nuits · une porte de plus toutes les 10 · une carte d'aube de plus toutes les 3 · fin si le sanctuaire tombe","Jefe cada 5 noches · una entrada más cada 10 · una carta del alba extra cada 3 · termina si cae el santuario","Chefe a cada 5 noites · mais uma entrada a cada 10 · uma carta da aurora extra a cada 3 · acaba se o santuário cair","Bos tiap 5 malam · tambah 1 gerbang tiap 10 · kartu fajar ekstra tiap 3 · selesai jika kuil runtuh","บอสทุก 5 คืน · ทางเข้าเพิ่ม 1 ทุก 10 คืน · การ์ดรุ่งอรุณเพิ่มทุก 3 คืน · ศาลพังเมื่อไรจบ","زعيم كل 5 ليالٍ · بوابة إضافية كل 10 · بطاقة فجر إضافية كل 3 · تنتهي عند سقوط المزار"],"shrP":["사당 남은 체력","Shrine HP left","祠堂剩余体力","祠堂剩餘體力","祠の残り体力","Máu miếu còn lại","PV du sanctuaire","Vida del santuario","Vida do santuário","Sisa HP kuil","พลังศาลที่เหลือ","صحة المزار المتبقية"],"leakN":["새어 든 적","Enemies leaked","漏进的敌人","漏進的敵人","侵入した敵","Địch lọt vào","Ennemis passés","Enemigos filtrados","Inimigos que passaram","Musuh lolos","ศัตรูที่หลุดเข้ามา","الأعداء المتسللون"],"r2_mirror":["거울 · 지도가 좌우로 뒤집혀요","Mirror · the map is flipped","镜像 · 地图左右翻转","鏡像 · 地圖左右翻轉","鏡 · マップが左右反転","Gương · bản đồ bị lật ngang","Miroir · la carte est inversée","Espejo · el mapa está invertido","Espelho · o mapa é invertido","Cermin · peta dibalik","กระจก · แผนที่กลับซ้ายขวา","مرآة · الخريطة مقلوبة"],"r2_sandstorm":["모래바람 · 처용 이동·다시 쌓기가 느려요","Sandstorm · Cheoyong moves and rebuilds slower","沙暴 · 处容移动和重建变慢","沙暴 · 處容移動和重建變慢","砂嵐 · 処容の移動と再建が遅い","Bão cát · Cheoyong di chuyển và xây lại chậm hơn","Tempête de sable · Cheoyong bouge et reconstruit plus lentement","Tormenta de arena · Cheoyong se mueve y reconstruye más lento","Tempestade de areia · Cheoyong anda e reconstrói mais devagar","Badai pasir · Cheoyong bergerak dan membangun ulang lebih lambat","พายุทราย · ชอยงเดินและซ่อมช้าลง","عاصفة رملية · تشويونغ أبطأ في الحركة وإعادة البناء"],"r2_longnight":["긴 밤 · 적 1.3배, 엽전 1.2배","Long Night · 1.3× enemies, 1.2× coins","长夜 · 敌人1.3倍，铜钱1.2倍","長夜 · 敵人1.3倍，銅錢1.2倍","長い夜 · 敵1.3倍、銭1.2倍","Đêm dài · địch ×1,3, xu ×1,2","Longue nuit · ennemis ×1,3, pièces ×1,2","Noche larga · enemigos ×1,3, monedas ×1,2","Noite longa · inimigos ×1,3, moedas ×1,2","Malam panjang · musuh ×1,3, koin ×1,2","คืนยาว · ศัตรู ×1.3 เหรียญ ×1.2","ليل طويل · الأعداء ×1.3 والعملات ×1.2"],"r2_nogold":["빈 주머니 · 시작 엽전 절반","Empty Purse · half starting coins","空钱袋 · 初始铜钱减半","空錢袋 · 初始銅錢減半","空の財布 · 初期銭が半分","Túi rỗng · xu khởi đầu còn một nửa","Bourse vide · moitié des pièces de départ","Bolsa vacía · mitad de monedas iniciales","Bolsa vazia · metade das moedas iniciais","Kantong kosong · koin awal setengah","กระเป๋าว่าง · เหรียญเริ่มต้นครึ่งเดียว","جيب فارغ · نصف عملات البداية"],"r2_heroes":["장수만 · 탑을 못 지어요, 장수 칸 +1","Generals Only · no towers, +1 general slot","仅将领 · 不能建塔，将领位+1","僅將領 · 不能建塔，將領位+1","武将のみ · 塔は建てられない、武将枠+1","Chỉ tướng · không xây tháp, +1 ô tướng","Généraux seuls · pas de tours, +1 place de général","Solo generales · sin torres, +1 hueco de general","Só generais · sem torres, +1 vaga de general","Hanya jenderal · tanpa menara, +1 slot jenderal","แม่ทัพเท่านั้น · สร้างหอไม่ได้ ช่องแม่ทัพ +1","القادة فقط · لا أبراج، خانة قائد إضافية"],"shrine":["사당","Shrine","祠堂","祠堂","祠","Miếu","Sanctuaire","Santuario","Santuário","Kuil","ศาล","المزار"],"fx_fire":["탑 피해","Tower damage","塔伤害","塔傷害","塔の攻撃力","Sát thương tháp","Dégâts des tours","Daño de torres","Dano das torres","Damage menara","ความแรงหอ","ضرر الأبراج"],"fx_water":["금줄 튼튼","Sacred rope toughness","禁绳耐久","禁繩耐久","しめ縄の丈夫さ","Độ bền dây thiêng","Solidité de la corde","Resistencia de la cuerda","Resistência da corda","Ketahanan tali suci","ความทนเชือก","متانة الحبل"],"fx_thunder":["탑 공격 속도","Tower attack speed","塔攻击速度","塔攻擊速度","塔の攻撃速度","Tốc độ bắn tháp","Cadence des tours","Velocidad de torres","Velocidade das torres","Kecepatan menara","ความเร็วหอ","سرعة الأبراج"],"fx_light":["장수 공격","General attack","将领攻击","將領攻擊","武将の攻撃","Tấn công của tướng","Attaque des généraux","Ataque de generales","Ataque dos generais","Serangan jenderal","พลังโจมตีแม่ทัพ","هجوم القادة"],"fx_metal":["성벽 튼튼","Wall toughness","城墙耐久","城牆耐久","城壁の丈夫さ","Độ bền tường","Solidité des remparts","Resistencia de murallas","Resistência das muralhas","Ketahanan tembok","ความทนกำแพง","متانة الأسوار"],"fx_wind":["탑 사거리","Tower range","塔射程","塔射程","塔の射程","Tầm bắn tháp","Portée des tours","Alcance de torres","Alcance das torres","Jangkauan menara","ระยะหอ","مدى الأبراج"],"fx_dark":["기술 위력","Skill power","技能威力","技能威力","スキル威力","Sức mạnh kỹ năng","Puissance des compétences","Poder de habilidades","Poder das habilidades","Kekuatan skill","พลังสกิล","قوة المهارات"],"fx_nature":["장수 체력","General HP","将领体力","將領體力","武将の体力","Máu của tướng","PV des généraux","Vida de generales","Vida dos generais","HP jenderal","พลังชีวิตแม่ทัพ","صحة القادة"],"wbDesc2":["거신이 성으로 걸어와요. 150초 동안(사당이 무너지면 그때까지) 준 피해로 이번 주 순위를 겨뤄요. 거신은 쓰러지지 않고 매주 바뀌어요.","A giant marches on your fortress. Compete this week with the damage you deal in 150 seconds (or until the shrine falls). The giant never falls and changes every week.","巨神正走向城池。以150秒内（或祠堂倒塌前）造成的伤害争夺本周排名。巨神不会倒下，每周更换。","巨神正走向城池。以150秒內（或祠堂倒塌前）造成的傷害爭奪本週排名。巨神不會倒下，每週更換。","巨神が城へ迫ってくる。150秒間（祠が崩れるまで）に与えたダメージで今週の順位を競う。巨神は倒れず、毎週変わる。","Một gã khổng lồ tiến về thành. Thi xếp hạng tuần bằng sát thương gây ra trong 150 giây (hoặc đến khi miếu sập). Gã khổng lồ không gục và đổi mỗi tuần.","Un géant marche sur votre forteresse. Classement de la semaine selon les dégâts infligés en 150 s (ou jusqu'à la chute du sanctuaire). Le géant ne tombe jamais et change chaque semaine.","Un gigante avanza hacia tu fortaleza. Compite esta semana con el daño que hagas en 150 s (o hasta que caiga el santuario). El gigante no cae y cambia cada semana.","Um gigante marcha contra sua fortaleza. Dispute o ranking da semana com o dano causado em 150 s (ou até o santuário cair). O gigante não cai e muda toda semana.","Raksasa berjalan menuju bentengmu. Bersaing minggu ini dengan damage dalam 150 detik (atau sampai kuil runtuh). Raksasa tak bisa tumbang dan berganti tiap minggu.","ยักษ์กำลังเดินมาที่ป้อม แข่งอันดับสัปดาห์นี้ด้วยความเสียหายใน 150 วินาที (หรือจนศาลพัง) ยักษ์ไม่ล้มและเปลี่ยนทุกสัปดาห์","عملاق يزحف نحو حصنك. تنافس هذا الأسبوع بالضرر الذي تحدثه خلال 150 ثانية (أو حتى يسقط المزار). العملاق لا يسقط ويتغير كل أسبوع."],"arDesc2":["이번 주 모두 같은 성·같은 힘으로 막아요. 내 방어 점수가 상대의 이번 주 최고 점수보다 높으면 승리. 이기면 점수가 오르고 지면 내려가요. 남이 나에게 도전해도 내 점수는 줄지 않아요.","This week everyone defends the same fortress with equal power. Beat your rival's best defense score this week to win. Win to gain points, lose to drop. Others challenging you never lowers your points.","本周所有人以相同的城池和相同实力防守。你的防守得分高于对手本周最高分即获胜。胜利加分，失败扣分。别人挑战你不会让你掉分。","本週所有人以相同的城池和相同實力防守。你的防守得分高於對手本週最高分即獲勝。勝利加分，失敗扣分。別人挑戰你不會讓你掉分。","今週は全員が同じ城・同じ力で守る。自分の防衛スコアが相手の今週最高スコアを上回れば勝ち。勝てば上がり、負ければ下がる。挑戦されても自分のスコアは減らない。","Tuần này mọi người giữ cùng một thành với sức mạnh như nhau. Điểm phòng thủ cao hơn điểm cao nhất tuần của đối thủ là thắng. Thắng được điểm, thua bị trừ. Bị người khác thách đấu không làm bạn mất điểm.","Cette semaine, tous défendent la même forteresse à puissance égale. Battez le meilleur score de défense de votre rival pour gagner. Victoire = points, défaite = perte. Être défié ne vous fait jamais perdre de points.","Esta semana todos defienden la misma fortaleza con el mismo poder. Supera la mejor puntuación de defensa de tu rival para ganar. Ganar suma, perder resta. Que te desafíen nunca te quita puntos.","Nesta semana todos defendem a mesma fortaleza com o mesmo poder. Supere a melhor pontuação de defesa do rival para vencer. Vencer soma, perder tira. Ser desafiado nunca tira seus pontos.","Minggu ini semua bertahan di benteng yang sama dengan kekuatan setara. Kalahkan skor pertahanan terbaik lawan minggu ini untuk menang. Menang naik, kalah turun. Ditantang orang lain tidak mengurangi poinmu.","สัปดาห์นี้ทุกคนป้องกันป้อมเดียวกันด้วยพลังเท่ากัน คะแนนป้องกันสูงกว่าคะแนนสูงสุดของคู่แข่งในสัปดาห์นี้ถือว่าชนะ ชนะได้แต้ม แพ้เสียแต้ม การถูกท้าไม่ทำให้แต้มลด","هذا الأسبوع يدافع الجميع عن الحصن نفسه بالقوة نفسها. تفوّق على أفضل نقاط دفاع لخصمك هذا الأسبوع لتفوز. الفوز يرفع نقاطك والخسارة تخفضها. تحدي الآخرين لك لا يُنقص نقاطك."],"arTgt":["상대 방어 점수","Rival defense score","对手防守得分","對手防守得分","相手の防衛スコア","Điểm phòng thủ đối thủ","Score de défense adverse","Defensa del rival","Defesa do rival","Skor pertahanan lawan","คะแนนป้องกันคู่แข่ง","نقاط دفاع الخصم"],"arMine":["내 방어 점수","My defense score","我的防守得分","我的防守得分","自分の防衛スコア","Điểm phòng thủ của tôi","Mon score de défense","Mi defensa","Minha defesa","Skor pertahananku","คะแนนป้องกันของฉัน","نقاط دفاعي"],"s2new":["새 전투 · 순위표 새로 시작","New battle · fresh leaderboard","新战斗 · 排行榜重新开始","新戰鬥 · 排行榜重新開始","新バトル · ランキング新規開始","Trận chiến mới · bảng xếp hạng mới","Nouveau combat · nouveau classement","Nueva batalla · clasificación nueva","Nova batalha · ranking novo","Pertarungan baru · peringkat baru","การต่อสู้ใหม่ · ตารางอันดับเริ่มใหม่","معركة جديدة · ترتيب جديد"],"nt_t":["모드가 새 전투로 바뀌었어요","Modes now use the new battle","模式已改为新战斗","模式已改為新戰鬥","モードが新しいバトルになりました","Các chế độ đã dùng trận chiến mới","Les modes passent au nouveau combat","Los modos usan la nueva batalla","Os modos agora usam a nova batalha","Mode kini memakai pertarungan baru","โหมดต่างๆ เปลี่ยนเป็นการต่อสู้แบบใหม่แล้ว","الأوضاع تستخدم الآن المعركة الجديدة"],"nt_b":["오늘의 도전·무한의 밤·역병 굴·월드 보스·문파 보스·아레나가 '성벽과 금줄' 전투로 바뀌었어요. 점수 계산이 달라져서 이번 기간부터 순위표가 새로 시작해요. 지난 기간 순위 보상은 그대로 받아요. 열쇠·횃불·보상은 모두 그대로예요.","Daily Challenge, Endless Night, Plague Cavern, World Boss, Clan Boss and Arena now use the new 'Walls & Sacred Rope' battle. Scores are calculated differently, so leaderboards start fresh from this period. Last period's ranking rewards are still paid. Keys, torches and rewards stay the same.","每日挑战、无尽之夜、瘟疫洞穴、世界首领、门派首领和竞技场已改为全新的“城墙与禁绳”战斗。由于计分方式改变，排行榜从本期重新开始。上期排名奖励照常发放。钥匙、火把和奖励全部不变。","每日挑戰、無盡之夜、瘟疫洞穴、世界首領、門派首領和競技場已改為全新的「城牆與禁繩」戰鬥。由於計分方式改變，排行榜從本期重新開始。上期排名獎勵照常發放。鑰匙、火把和獎勵全部不變。","今日のチャレンジ・無限の夜・疫病の洞窟・ワールドボス・門派ボス・アリーナが新バトル「城壁としめ縄」になりました。スコアの計算が変わったため、今期からランキングは新しく始まります。前期のランキング報酬はそのまま受け取れます。鍵・たいまつ・報酬はすべてそのままです。","Thử thách hôm nay, Đêm vô tận, Hang Dịch Bệnh, Trùm thế giới, Trùm môn phái và Đấu trường đã chuyển sang trận chiến mới \"Tường thành & Dây thiêng\". Cách tính điểm thay đổi nên bảng xếp hạng bắt đầu lại từ kỳ này. Phần thưởng xếp hạng kỳ trước vẫn được trao. Chìa khóa, đuốc và phần thưởng giữ nguyên.","Le Défi du jour, la Nuit sans fin, la Caverne de la peste, le Boss mondial, le Boss de clan et l'Arène passent au nouveau combat « Remparts et Corde sacrée ». Le calcul des scores change : les classements repartent de zéro à partir de cette période. Les récompenses de la période précédente sont toujours versées. Clés, torches et récompenses restent les mêmes.","El Desafío diario, la Noche infinita, la Caverna de la plaga, el Jefe mundial, el Jefe de clan y la Arena ahora usan la nueva batalla «Murallas y Cuerda sagrada». La puntuación se calcula de otra forma, así que las clasificaciones empiezan de cero en este periodo. Los premios del periodo anterior se entregan igual. Llaves, antorchas y premios no cambian.","Desafio diário, Noite infinita, Caverna da praga, Chefe mundial, Chefe de clã e Arena agora usam a nova batalha \"Muralhas e Corda sagrada\". A pontuação é calculada de outro jeito, então os rankings recomeçam neste período. Os prêmios do período anterior continuam sendo pagos. Chaves, tochas e prêmios continuam iguais.","Tantangan Harian, Malam Tanpa Akhir, Gua Wabah, Bos Dunia, Bos Klan, dan Arena kini memakai pertarungan baru \"Tembok & Tali Suci\". Cara hitung skor berubah, jadi papan peringkat dimulai ulang mulai periode ini. Hadiah peringkat periode lalu tetap diberikan. Kunci, obor, dan hadiah tetap sama.","ภารกิจท้าทายประจำวัน ราตรีไร้สิ้นสุด ถ้ำโรคระบาด บอสโลก บอสสำนัก และอารีนา เปลี่ยนเป็นการต่อสู้แบบใหม่ \"กำแพงและเชือกศักดิ์สิทธิ์\" แล้ว วิธีคิดคะแนนเปลี่ยนไป ตารางอันดับจึงเริ่มใหม่ตั้งแต่รอบนี้ รางวัลอันดับรอบที่แล้วยังได้รับตามเดิม กุญแจ คบเพลิง และรางวัลยังเหมือนเดิมทั้งหมด","أصبح تحدي اليوم والليل اللانهائي وكهف الوباء وزعيم العالم وزعيم العشيرة والساحة تستخدم المعركة الجديدة «الأسوار والحبل المقدس». تغيّرت طريقة حساب النقاط، لذا تبدأ لوحات الترتيب من جديد في هذه الفترة. تُصرف مكافآت ترتيب الفترة السابقة كالمعتاد. المفاتيح والمشاعل والمكافآت تبقى كما هي."]}); /*MODE-tx 새 전투 모드 글 12개 언어*/
  /* MODE-s2 새 전투 모드: 이 기기에서 그 모드가 새 전투로 돌 때(SGMODE.live)만 새 보드 이름(-s2-)·새 점수. 옛 전투·옛 기간은 옛 이름 그대로 */
  function ms2(k) { try { return !!(window.SGMODE && window.SGMODE.live && window.SGMODE.live(k)); } catch (e) { return false; } }
  function msBd(a, b, k) { return ms2(k) ? b : a; } window.KZ_ms2 = ms2;
  /* MD2-wait 자동으로 뜨는 창은 화면이 조용할 때(window.kzQuiet)만. 아니면 1.5초마다 다시 봄(15분까지) */
  function kzWhenQuiet(fn, n) { n = n | 0; let q = true; try { q = window.kzQuiet ? window.kzQuiet() : !$('#mdl', root); } catch (e) {} if (q) { try { fn(); } catch (e) { console.warn(e); } return; } if (n < 600) setTimeout(() => kzWhenQuiet(fn, n + 1), 1500); }
  const RK_DC = [[1, 1, 300, 8], [2, 3, 200, 5], [4, 10, 120, 3], [11, 50, 60, 1], [51, 9999, 20, 0]];
  const RK_EN = [[1, 1, 1200, 30], [2, 3, 800, 20], [4, 10, 400, 10], [11, 50, 150, 4], [51, 100, 80, 0]];
  const MD_RULES = ['mirror', 'sandstorm', 'longnight', 'nogold', 'heroes'];
  function mdOn(k) { try { const m = LV && LV.config && LV.config.modes; return !(m && m[k] === false); } catch (e) { return true; } }
  function mdUnl() { return (S.chap || 1) > 7 || progCh() > 7; }
  function mdTabOk(k) { return k === 'dc' ? mdOn('dc') && mdUnl() : k === 'enW' ? mdOn('en') && mdUnl() : true; }
  function mdDayOf(ms) { const d = new Date(ms + 9 * 36e5); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); }
  function mdDay() { return mdDayOf(lvNow()); }
  function mdHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mdRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function dcDef(day) { day = day || mdDay(); const R = mdRng(mdHash('kzdc|' + day)), pk = a => a[Math.floor(R() * a.length)];
    const ch = 5 + Math.floor(R() * 20), rule = pk(MD_RULES), hs = COMPS.map(c => c.id).filter(id => COMP[id]).sort(), h1 = pk(hs), h2 = pk(hs.filter(x => x !== h1));
    const D = window.JZD || {}, s0 = (D.SKILLS || []).filter(s => s.kind === 'atk' && (!D.skUnlocked || D.skUnlocked(s.id, ch, null))).map(s => s.id).sort(), sk = [];
    for (let i = 0; i < 40 && sk.length < 3 && sk.length < s0.length; i++) { const x = pk(s0); if (!sk.includes(x)) sk.push(x); }
    return { day, ch, rule, heroes: [h1, h2], sk }; }
  window.KZ_dcDef = dcDef;   /* 시험용: 같은 날짜 → 같은 조건 */
  function mdSt() { S.md = S.md || {}; const st = S.md, d = mdDay(), wk = weekKey();
    if (!st.dc || st.dc.day !== d) st.dc = { day: d, n: 0, best: 0 }; { const s2 = ms2('dc'); if (!!st.dc.s2 !== s2) { st.dc.s2 = s2; st.dc.best = 0; st.dc.pend = 0; } } /*MODE-sd 전투 방식이 바뀌면 오늘 최고 다시*/
    if (!st.en) st.en = { best: 0 }; if (st.en.day !== d) { st.en.day = d; st.en.n = 0; } if (st.en.wk !== wk) { st.en.wk = wk; st.en.wkSc = 0; st.en.wkBest = 0; } { const s2 = ms2('en'); if (!!st.en.s2w !== s2) { st.en.s2w = s2; st.en.wkSc = 0; st.en.wkBest = 0; st.en.pend = 0; } } /*MODE-se*/ return st; }
  function mdCfg(cfg, X) { const u = accUser(); cfg.mdU = u ? u.uid : '';
    if (X.k === 'dc') { const d = dcDef(X.day), EQ = 1 + 0.11 * (d.ch - 1), h = d.heroes;
      Object.assign(cfg, { chapter: d.ch, heroLv: 10, atk: EQ * 1.25, hp: EQ * 1.25, items: [], itemsFxOnly: true, afx: {}, sets: {}, skillStars: {}, weapon: 'bow', mount: null, companions: h.slice(), heroG: { [h[0]]: 3, [h[1]]: 3 }, heroSk: { [h[0]]: [3, 3], [h[1]]: [3, 3] }, dcSk: d.sk.slice(), dcRule: d.rule, mdk: 'dc:' + d.day, firstPlay: false, retryLv: 0, guardLv: 0 }); }
    else { cfg.en = 1; cfg.mdk = 'en:' + weekKey(); } }
  function mdCss() { if (document.getElementById('mdCss')) return; const st = document.createElement('style'); st.id = 'mdCss';
    st.textContent = '.md-lob{position:absolute;left:calc(100% + 12px);bottom:0;width:116px;height:120px;border-radius:22px;background:#161a23;border:2px solid #3a4150;color:#f1f3f7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-weight:800;font-size:var(--fs-tag);cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.45)}.md-lob svg{width:42px;height:42px}.md-lob small{font-size:var(--fs-tag);color:#e8c868;font-weight:700;line-height:1.1;text-align:center;padding:0 4px}.md-lob .md-dot{position:absolute;top:8px;right:8px;width:14px;height:14px;border-radius:50%;background:#ff4a3a;box-shadow:0 0 0 2px #161a23}' +
      '.xset .md-c{background:#1c212c;border:1px solid #2c3241;border-radius:16px;padding:14px 16px;margin:12px 0}.xset .md-h{display:flex;align-items:center;gap:12px}.xset .md-h i{flex:0 0 6px;align-self:stretch;border-radius:3px;background:#e8c868}.xset .md-h b{display:block;font-size:var(--fs-sub);color:#f1f3f7}.xset .md-h small{display:block;font-size:var(--fs-tag);color:#9aa2b3;margin-top:2px}' +
      '.xset .md-r{display:flex;justify-content:space-between;gap:12px;font-size:var(--fs-tag);padding:6px 0;border-bottom:1px solid #262b37;color:#cfd4df}.xset .md-r span{color:#9aa2b3;flex:0 0 auto}.xset .md-r em{font-style:normal;text-align:right;color:#f1f3f7}.xset .md-r em.g{color:#e8c868;font-weight:800}.xset .md-n{font-size:var(--fs-tag);color:#8b93a5;margin-top:8px;line-height:1.4}' +
      '.xset .md-bs{display:flex;gap:8px;margin-top:12px}.xset .md-go{flex:1;text-align:center;padding:13px 8px;border-radius:12px;background:#e8c868;color:#1b1406;font-weight:800;font-size:var(--fs-tag);cursor:pointer}.xset .md-go.s{flex:0 0 auto;background:transparent;border:1px solid #3a4150;color:#cfd4df;font-size:var(--fs-tag);padding:13px 14px}.xset .md-go.dis{background:#2a2f3b;color:#6d7484;pointer-events:none}.xset .md-big{font-size:var(--fs-h2);font-weight:900;color:#e8c868;text-align:center;margin:6px 0 2px}.xset .md-nb{text-align:center;color:#7df06a;font-weight:800;font-size:var(--fs-tag)}';
    document.head.appendChild(st); }
  function mdLobBtn() { try { if (!mdUnl() || (!mdOn('dc') && !mdOn('en'))) return ''; mdCss(); const st = mdSt(); return '<div class="md-lob" data-act="mdOpen"><svg viewBox="0 0 24 24" fill="none" stroke="#e8c868" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>' + mdT('modes') + (mdOn('dc') && st.dc.n < 3 ? '<i class="md-dot"></i>' : '') + '</div>'; } catch (e) { return ''; } }
  function mdRow(a, b, g) { return '<div class="md-r"><span>' + a + '</span><em' + (g ? ' class="g"' : '') + '>' + b + '</em></div>'; }
  function mdChName(ch) { const c = chapters()[ch - 1] || {}; return (window.IS_EN ? mdT('ch') + ch : ch + mdT('ch')) + ' · ' + (c.name || ''); }
  function mdEnCh() { return Math.max(1, Math.min(chapters().length, (S.chap || 1) - 1)); }
  function mdOpen() { if (!mdUnl()) { toast(mdT('lock')); return; } if (ms2('dc') && !S.mdNt2) { S.mdNt2 = 1; save(); xsCss(); mdCss(); modal('<div class="xs-hd"><h3>' + mdT('nt_t') + '</h3></div><div class="xs-bd"><div class="md-c"><div class="md-n" style="font-size:var(--fs-sub);line-height:1.5;color:#f1f3f7">' + mdT('nt_b') + '</div><div class="md-bs"><div class="md-go" data-act="mdOpen">' + mdT('pick') + '</div></div></div></div>', 'xset'); return; } /*MODE-nt*/ xsCss(); mdCss(); const st = mdSt(), N = window.IS_EN ? '' : '';
    const card = (k, t, sub, body, btns) => '<div class="md-c" data-k="' + k + '"><div class="md-h"><i></i><div><b>' + t + '</b><small>' + sub + '</small></div></div>' + (body || '') + '<div class="md-bs">' + btns + '</div></div>';
    let h = '<div class="xs-hd"><h3>' + mdT('pick') + '</h3></div><div class="xs-bd">';
    if (mdOn('dc')) { const d = dcDef(), left = Math.max(0, 3 - st.dc.n);
      h += card('dc', mdT('dc'), mdT('dcD'), mdRow(mdT('map'), mdChName(d.ch)) + mdRow(mdT('rule'), mdT((ms2('dc') ? 'r2_' : 'r_') + d.rule)) /*MODE-o2*/ + mdRow(mdT('heroes'), d.heroes.map(id => (COMP[id] || {}).n || id).join(' · ')) + mdRow(mdT('skills'), d.sk.map(rlSk).join(' · ')) + mdRow(mdT('left'), left + ' / 3', 1) + mdRow(mdT('best'), fmt(st.dc.best || 0)) + '<div class="md-n">' + (ms2('dc') ? '<b style="color:#7df06a">' + mdT('s2new') + '</b><br>' : '') + mdT('fair') + '<br>' + (ms2('dc') ? mdT('score2') : mdT('score')) /*MODE-o1*/ + '<br>' + mdT('resetAt') + '</div>',
        '<div class="md-go' + (left > 0 ? '' : ' dis') + '" data-act="mdGo" data-v="dc">' + (left > 0 ? mdT('start') + ' · ' + mdT('free') : mdT('noTries')) + '</div><div class="md-go s" data-act="mdRk" data-v="dc">' + mdT('rank') + '</div>'); }
    if (mdOn('en')) { const free = st.en.n < 1;
      h += card('en', mdT('en'), mdT('enD'), mdRow(mdT('map'), mdChName(mdEnCh())) + mdRow(mdT('best'), (st.en.best || 0) + mdT('nights'), 1) + mdRow(mdT('week'), (st.en.wkBest || 0) + mdT('nights')) + '<div class="md-n">' + (ms2('en') ? '<b style="color:#7df06a">' + mdT('s2new') + '</b><br>' + mdT('enRule2') : mdT('enRule')) /*MODE-o3*/ + '<br>' + mdT('enMine') + '<br>' + mdT('enCost') + '</div>',
        '<div class="md-go" data-act="mdGo" data-v="en">' + mdT('start') + ' · ' + (free ? mdT('free') : mdT('torch')) + '</div><div class="md-go s" data-act="mdRk" data-v="enW">' + mdT('rank') + '</div>'); }
    h += card('dg', mdT('dg'), mdT('dgD'), '', '<div class="md-go s" style="flex:1" data-act="mdGo" data-v="dg">' + mdT('dg') + '</div>');
    h += card('main', mdT('main'), mdT('mainD'), '', '<div class="md-go s" style="flex:1" data-act="mdGo" data-v="main">' + mdT('main') + '</div>');
    h += '<div class="md-n" style="text-align:center">' + mdT('rw') + '</div></div>';
    modal(h, 'xset'); }
  function mdGo(v) {
    if (v === 'main') { closeModal(); startBattle(S.sel); return; }
    if (v === 'dg') { closeModal(); try { rdMark('dg'); } catch (e) {} dgModal(); return; }
    if (lvBlock()) return; const st = mdSt();
    if (v === 'dc') { if (!mdOn('dc')) { toast(mdT('off')); return; } if (st.dc.n >= 3) { toast(mdT('noTries')); return; } const d = dcDef(); st.dc.n++; S.nextMode = 'daily'; S.nextMD = { k: 'dc', day: d.day }; save(); closeModal(); startBattle(d.ch); return; }
    if (v === 'en') { if (!mdOn('en')) { toast(mdT('off')); return; }
      if (st.en.n >= 1) { tickTorch(); if (S.torch < 5) { toast(mdT('noTorch')); return; } if (S.torch >= TORCH_MAX) S.torchT = now(); S.torch -= 5; }
      st.en.n++; S.nextMode = 'endless'; S.nextMD = { k: 'en' }; save(); closeModal(); startBattle(mdEnCh()); return; } }
  function mdEnd(r) { meta.classList.remove('off'); try { window.JZB && window.JZB.hide && window.JZB.hide(); } catch (e) {}
    try { xOnEnd(r || {}); } catch (e) { console.warn(e); }
    const st = mdSt(), dc = r.mode === 'daily', sc = r.mdScore | 0, sv = r.mdSv | 0; let nb = false, gold = 0;
    if (dc) { const day = String(r.mdk || '').slice(3); if (day === st.dc.day && sc > (st.dc.best || 0)) { st.dc.best = sc; st.dc.pend = 1; nb = true; } gold = 150 * sv; }
    else { if (sv > (st.en.best || 0)) { st.en.best = sv; nb = true; } if (sc > (st.en.wkSc || 0)) { st.en.wkSc = sc; st.en.wkBest = sv; st.en.pend = 1; } gold = Math.min(30000, 250 * sv + Math.round((r.gold || 0) * 0.5)); }
    S.gold += gold; try { eqx(); } catch (e) {} save(); refresh(); setTimeout(() => { try { mdPost(); } catch (e) {} }, 800);
    xsCss(); mdCss();
    modal('<div class="xs-hd"><h3>' + (dc ? mdT('dc') : mdT('en')) + '</h3></div><div class="xs-bd"><div class="md-c">' + '<div class="md-big">' + (dc ? fmt(sc) : sv + mdT('nights')) + '</div>' + (nb ? '<div class="md-nb">' + mdT('newBest') + '</div>' : '') +
      mdRow(mdT('survived'), sv + mdT('nights')) + mdRow(mdT('kills'), fmt(r.kills || 0)) + (dc ? (r.mdSt ? mdRow(mdT('shrP'), (r.mdSt.shr | 0) + '%') + mdRow(mdT('leakN'), fmt(r.mdSt.leak | 0)) + mdRow(mdT('timeB'), '+' + fmt(r.mdTb || 0)) : mdRow(mdT('timeB'), '×' + (r.mdTb || 1))) /*MODE-me*/ + mdRow(mdT('pts'), fmt(sc), 1) + mdRow(mdT('best'), fmt(st.dc.best || 0)) + mdRow(mdT('left'), Math.max(0, 3 - st.dc.n) + ' / 3') : mdRow(mdT('best'), (st.en.best || 0) + mdT('nights'), 1) + mdRow(mdT('week'), (st.en.wkBest || 0) + mdT('nights'))) + mdRow(mdT('got'), fmt(gold)) +
      (accUser() ? '' : '<div class="md-n">' + TT('로그인하면 순위에 올라가요', 'Sign in to join the ranking') + '</div>') +
      '<div class="md-bs"><div class="md-go" data-act="mdOpen">' + mdT('again') + '</div><div class="md-go s" data-act="mdRk" data-v="' + (dc ? 'dc' : 'enW') + '">' + mdT('rank') + '</div><div class="md-go s" data-act="close">' + mdT('close') + '</div></div></div></div>', 'xset'); }
  async function mdPost() { if (!accUser() || mdPost.busy) return; mdPost.busy = 1; const st = mdSt(), nm = rkName();
    try { if (st.dc.pend && st.dc.best > 0 && st.dc.day === mdDay()) { await putEntry((st.dc.s2 ? 'kzrk-dc-s2-' : 'kzrk-dc-') + st.dc.day, nm, st.dc.best); /*MODE-p1*/ st.dc.pend = 0; save(); } } catch (e) { console.warn('mdPost dc', e && e.code || e); }
    try { if (st.en.pend && st.en.wkSc > 0 && st.en.wk === weekKey()) { await putEntry((st.en.s2w ? 'kzrk-en-w-s2-' : 'kzrk-en-w-') + st.en.wk, nm, st.en.wkSc); /*MODE-p2*/ st.en.pend = 0; save(); } } catch (e) { console.warn('mdPost en', e && e.code || e); }
    mdPost.busy = 0; }
  async function mdFrTop(board) { const u = accUser(), ids = Object.keys((S.fr && S.fr.list) || {}).slice(0, 30); if (u) ids.push(u.uid); const L = (await Promise.all(ids.map(id => getEntry(board, id).catch(() => null)))).filter(Boolean); return L.sort((a, b) => (b.score || 0) - (a.score || 0)); }
  function mdEnTxt(sc) { sc = sc || 0; return Math.floor(sc / 1e4) + mdT('nights') + ' · ' + mdT('kills') + ' ' + fmt(sc % 1e4); }
  function mdMine(tab) { const st = mdSt(); return tab === 'dc' ? (st.dc.best || 0) : (st.en.wkSc || 0); }
  function mdJobs(w) { if (!mdUnl()) return []; return [['kzrk-dc-' + mdDayOf(lvNow() - 864e5), RK_DC, mdT('yDc'), 0], ['kzrk-en-w-' + wKeyOf(w), RK_EN, mdT('wEn'), 0], ['kzrk-dc-s2-' + mdDayOf(lvNow() - 864e5), RK_DC, mdT('yDc'), 0], ['kzrk-en-w-s2-' + wKeyOf(w), RK_EN, mdT('wEn'), 0]]; } /*MODE-st2*/
  function mdRwTables(row) { if (!mdUnl()) return ''; return '<p class="rk-h">' + mdT('rwD') + '</p><table class="rk-tb">' + RK_DC.map(t => row(t)).join('') + '</table><p class="rk-h">' + mdT('rwW') + '</p><table class="rk-tb">' + RK_EN.map(t => row(t)).join('') + '</table>'; }
  async function rankModal(tb) {
    xinit(); if (tb && RKN[tb]) rkTab = tb;
    const isPg = rkTab.startsWith('pg'), daily = rkTab.endsWith('D');
    const tabs = '<div class="rk-tabs">' + Object.keys(RKN).filter(mdTabOk) /*MD1-tabs*/.map(k => '<div class="rk-tab' + (k === rkTab ? ' on' : '') + '" data-act="rkTab" data-v="' + k + '">' + TT(RKN[k][0], RKN[k][1]) + '</div>').join('') + '</div>';
    modal('<h3 class="stroke">' + TT('랭킹', 'Ranking') + '</h3>' + tabs +
      '<div class="rk-sub"><span>' + (rkTab === 'dc' ? mdT('dcSub') : rkTab === 'enW' ? mdT('enSub') + ' · ' + weekKey() /*MD1-sub*/ : daily ? TT('오늘 기록한 사람끼리 · 자정 마감', 'Players active today · ends at midnight') : TT('이번 주 ' + weekKey() + ' · 월요일 마감', 'Week ' + weekKey() + ' · ends Monday')) + '</span>' + (rkTab === 'dc' || rkTab === 'enW' ? '<div class="rk-chip" data-act="mdFr" style="' + (rkFr ? 'background:#ffe08a;color:#2a1a05' : '') + '">' + mdT('friends') + (rkFr ? ' ✓' : '') + '</div>' : '') /*MD1-chip*/ + '<div class="rk-chip" data-act="rkRw">' + TT('보상표', 'Rewards') + '</div><div class="rk-chip" data-act="rkKill">' + TT('처치 순위', 'Kills') + '</div></div>' +
      '<div class="rk-list" id="rkbox"><p class="rk-msg">' + TT('불러오는 중...', 'Loading...') + '</p></div><div id="rkme"></div>', 'xwide');
    const box = () => $('#rkbox', root);
    for (let i = 0; i < 16 && !window.HKAccount; i++) await new Promise(r => setTimeout(r, 250));
    const me = accUser() && accUser().uid; if (me) await rkPost(false);
    let L = []; try { L = (rkTab === 'dc' || rkTab === 'enW') && rkFr ? await mdFrTop(RKB[rkTab]()) /*MD1-list 친구만*/ : await listTop(RKB[rkTab](), 50); } catch (e) { if (box()) box().innerHTML = '<p class="rk-msg">' + TT('순위를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.', 'Could not load the ranking. Please try again.') + '</p>'; return; }
    if (!box()) return; rkLast = L;
    const isDg = rkTab === 'dgW', val = sc => rkTab === 'enW' ? mdEnTxt(sc) : rkTab === 'dc' ? fmt(sc || 0) /*MD1-val*/ : isDg ? TT((sc || 0) + '층', 'F' + (sc || 0)) : isPg ? pgText(sc) : fmt(sc || 0); /*DG2-val*/
    box().innerHTML = L.length ? L.map((e, i) => '<div class="rk-row' + (e.id === me ? ' me' : '') + (i < 3 ? ' t' + (i + 1) : '') + '" data-act="rkWho" data-v="' + esc(e.id) + '"><b>' + (i + 1) + '</b><i class="rk-av">' + esc((e.name || '?')[0]) + '</i><span>' + esc(e.name || '처용') + '</span><em>' + val(e.score) + '</em></div>').join('') : '<p class="rk-msg">' + TT('아직 기록이 없어요. 첫 번째가 되어 보세요!', 'No records yet. Be the first!') + '</p>';
    const my = me ? L.findIndex(e => e.id === me) + 1 : 0, mb = $('#rkme', root); if (!mb) return;
    mb.innerHTML = me ? '<div class="rk-row me fix"><b>' + (my || '50+') + '</b><i class="rk-av">' + esc(rkName()[0]) + '</i><span>' + TT('나', 'Me') + (rkTitle() ? ' <small>〈' + rkTitle() + '〉</small>' : '') + '</span><em>' + val(rkTab === 'dc' || rkTab === 'enW' ? mdMine(rkTab) /*MD1-me*/ : rkTab === 'dgW' ? ((S.dg && S.dg.wkBest) || 0) : isPg ? pgScore() : Math.round(stats().power)) /*DG2-me*/ + '</em></div>'
      : '<div class="xgoogle" data-act="gLogin"><i class="g"></i>' + TT('로그인하면 랭킹에 참여하고 보상을 받아요', 'Sign in to join and earn rewards') + '</div>';
  }
  async function rkWho(uid) {
    if (!uid) return; const e = rkLast.find(x => x.id === uid) || {};
    modal('<h3 class="stroke">' + TT('프로필', 'Profile') + '</h3><div id="pfbox"><p class="rk-msg">' + TT('불러오는 중...', 'Loading...') + '</p></div><div class="row"><div class="btn b" data-act="rkTab" data-v="' + rkTab + '">' + TT('랭킹으로', 'Back') + '</div></div>');
    let pf = null, pp = null; try { [pf, pp] = await Promise.all([getEntry('kzpf', uid).catch(() => null), getEntry('kzp', uid).catch(() => null)]); } catch (er) {}
    const b = $('#pfbox', root); if (!b) return; const P = pf && pfParse(pf.name);
    if (!P) { b.innerHTML = '<p class="rk-msg">' + TT('아직 공개 정보가 없어요.', 'No public profile yet.') + '</p>'; return; }
    const lv = pp ? lvOf(pp.score) : P.lv, pw = pf.score || 0, ttl = P.tf === 1 ? TT('주간 전투력 1위', 'Weekly Power #1') : P.tf === 2 ? TT('주간 진행 1위', 'Weekly Progress #1') : '';
    const av = P.sk && P.sk.id !== 'base' ? '<div class="pf-av" style="background-image:url(img/skins/' + P.sk.id + '.png)"></div>' : '<div class="pf-av txt">' + esc((e.name || '?')[0]) + '</div>';
    b.innerHTML = '<div class="pf-card"><div class="pf-top">' + av + '<div class="pf-id"><b>' + esc(e.name || TT('처용', 'Cheoyong')) + '</b>' + (ttl ? '<em>〈' + ttl + '〉</em>' : '') + '<small>Lv ' + lv + ' · ' + TT('전투력', 'Power') + ' <i>' + fmt(pw) + '</i></small><small>' + TT('최고 진행', 'Best') + ' <i>' + chText(P.ch) + '</i></small></div></div>' +
      '<div class="pf-sec"><span>' + TT('대표 영웅', 'Heroes') + '</span><div class="pf-heroes">' + (P.h.length ? P.h.map(c => '<div class="pf-h" style="border-color:' + GR[c.g].c + '"><i style="background-image:url(' + c.img + ')"></i><small>' + esc(c.n || c.id) + '</small></div>').join('') : '<p class="rk-msg">-</p>') + '</div></div>' +
      '<div class="pf-sec"><span>' + TT('착용 장비', 'Gear') + '</span><div class="pf-gear">' + SLOTS.map((s, i) => { const g = P.g[i]; return g < 0 ? '<div class="pf-g empty"></div>' : '<div class="pf-g" style="border-color:' + GR[g].c + ';box-shadow:inset 0 0 14px ' + GR[g].c + '55"><img src="' + itemSrc({ slot: s.id, g }) + '" onerror="this.style.display=\'none\'"><small style="color:' + GR[g].c + '">' + GR[g].n + '</small></div>'; }).join('') + '</div></div></div>';
  }
  function rkRwModal() {
    const row = (t, r) => '<tr><td>' + (t[0] === t[1] ? t[0] + TT('위', '') : t[1] >= 9999 ? TT(t[0] + '위~ (참가)', t[0] + '+ (joined)') : t[0] + '~' + t[1] + TT('위', '')) + '</td><td>' + TT('옥 ', 'Jade ') + fmt(t[2]) + (t[3] ? ' + ' + TT('전설 조각 ', 'shards ') + t[3] : '') + (r && t[0] === 1 ? ' + ' + TT('칭호(7일)', 'title (7d)') : '') + '</td></tr>';
    modal('<h3 class="stroke">' + TT('랭킹 보상표', 'Ranking rewards') + '</h3><p class="rk-h">' + TT('일일 (전투력·진행 각각)', 'Daily (Power and Progress each)') + '</p><table class="rk-tb">' + RK_D.map(t => row(t)).join('') + '</table><p class="rk-h">' + TT('주간 (전투력·진행 각각)', 'Weekly (Power and Progress each)') + '</p><table class="rk-tb">' + RK_W.map(t => row(t, 1)).join('') + '</table>' + mdRwTables(row) /*MD1-rwt*/ + '<p class="rk-msg">전투력 랭킹은 칭호와 적은 옥(30%)이에요. 참가 50명 미만이면 옥이 줄고, 20명 미만이면 전설 조각이 없어요.</p><p class="rk-msg">' + TT('기간이 끝난 뒤 다음 접속 때 자동으로 받아요 (로그인 필요). 주간 1위는 이름 옆에 칭호가 7일 동안 붙어요.', 'Rewards arrive automatically on your next visit after the period ends (sign-in needed). Weekly #1 gets a 7-day title.') + '</p><div class="row"><div class="btn b" data-act="rkTab" data-v="' + rkTab + '">' + TT('랭킹으로', 'Back') + '</div></div>');
  }
  /* 전설 조각: 무과금도 꾸준히 하면 1막 안에 전설 하나 (약 15일 계산: 하루 임무 2 + 출석 7일째 20 + 새 장 첫 클리어 1 + 10·20장 이정표 20) */
  function msCheck() {
    S.msGot = S.msGot || {}; const got = [];
    for (const m of [10, 20]) if ((S.chap || 1) > m && !S.msGot[m]) { S.msGot[m] = 1; S.lsh = (S.lsh || 0) + 10; got.push(ftL('ch10', { m })); /*ECO1-ms*/   /* FT1-ms 10개 언어 */ }
    if (!S.msGot[30] && ((S.stars || {})[30] | 0) >= 2) { S.msGot[30] = 1; S.lbox = (S.lbox || 0) + 1; got.push(TT('1막 완주: 전설 장비 선택 상자 +1', 'Act 1 complete: Legendary gear chest +1')); }
    if (got.length) setTimeout(() => { try { ftToast(got.join('\n')); } catch (e) {} }, 1200); /* FT1-mst */
  }
  function qShard() { if (QUESTS.every(q => (S.quests.got || {})[q.id]) && !S.quests.lsh) { S.quests.lsh = 1; S.lsh = (S.lsh || 0) + 1; setTimeout(() => toast('오늘의 임무 모두 완료! 전설 조각 +1'), 500); /*ECO1-q*/ } }
  function lshNote() { return '<p style="font-size:var(--fs-tag);color:#ffb04a">확률 없이 전설을 얻는 길: 전설 조각 150개 = 전설 장비 선택 상자(부위 선택, 지금 진행 장의 장비 단계, 품질 85~100%). 조각은 오늘의 임무 모두 완료 1 · 7일 출석 7일째 10 · 새 장 첫 클리어 2장에 1 · 10장·20장 첫 클리어 10 · 탐험 12층마다 1 · 영웅 이상 장비 분해(영웅 1, 전설 3, 유니크 5, 신화 8) · 상점 교환(옥 2,000 → 10, 2주에 1번) · 주간 랭킹 1위(참가 20명 이상) 5에서 얻어요. 1막(30장) 완주 때 전설 상자 1개 확정, 출석 2일째 전설 무기 1개 확정.</p>'; }   /*ECO1-lsh*/
  function lshHtml() {
    const n = S.lsh || 0, bx = S.lbox || 0;
    return '<div class="sect stroke">' + TT('전설 조각', 'Legend shards') + ' <small>' + '150개 = 전설 장비 선택 상자' + '</small></div><div class="lsh"><div class="lsh-ic"></div><div class="lsh-bar"><i style="width:' + Math.min(100, n * 100 / LSH_NEED) + '%"></i><b>' + n + ' / ' + LSH_NEED + '</b></div>' +
      (bx ? '<div class="lsh-btn open" data-act="lboxOpen">' + TT('상자 열기', 'Open') + ' ×' + bx + '</div>' : '<div class="lsh-btn' + (n >= LSH_NEED ? '' : ' dis') + '" data-act="lshEx">' + TT('교환', 'Exchange') + '</div>') + '<div class="lsh-q" data-act="lshHow">?</div></div>';
  }
  function lboxModal() {
    if (!(S.lbox > 0)) return;
    modal('<h3 class="stroke">' + TT('전설 장비 선택 상자', 'Legendary gear chest') + '</h3><p class="rk-msg">' + TT('원하는 부위를 골라요 · 장비 단계 T' + curTier() + ' · 품질 85~100%', 'Pick a slot · Tier T' + curTier() + ' · quality 85-100%') + '</p><div class="lbox-grid">' + SLOTS.map(s => '<div class="lbox-c" data-act="lboxPick" data-v="' + s.id + '"><img src="' + itemSrc({ slot: s.id, g: 4 }) + '" onerror="this.style.display=\'none\'"><b>' + TT(s.n, s.id) + '</b></div>').join('') + '</div>');
  }
  /* ---------------- 친구 · 문파 (HANKUKIN 계정 Firestore) ----------------
     새 컬렉션 없이 이미 열려 있는 두 곳만 쓴다.
     - leaderboards/{보드}/entries/{내 uid} : 내 문서만 쓰고 누구나 읽는다. 필드는 {name, score, at}만.
     - unique/{키} : 먼저 만든 사람이 영구 소유 (친구 코드, 문파 이름)
     보드 이름 약속 (kz = K Zombi)
       kzp                 내 공개 정보: name=이름, score=레벨*1e6+전투력, at=마지막 접속
       kzf-{상대uid}       친구 신청/수락: 내가 상대 보드에 한 줄 (score 1=신청, 2=수락)
       kzg-{상대uid}-{날}  횃불 선물: 내가 상대에게 오늘 보낸 선물
       kzguilds            문파 목록: 문주가 씀. name=문파이름, score=문양*1000+인원 (0=해산)
       kzgm-{문파}         문파원: 내가 씀. score=레벨*1e6+전투력 (0=탈퇴)
       kzgk-{문파}-{uid}   강퇴 표시: 문주가 씀
       kzga-{문파}-{날}    문파 출석
       kzgw-{주}           문파 주간 공헌: name=문파이름, score=그 주 처치 수 → 문파별로 합쳐 순위 */
  const GEMB = ['龍', '虎', '鳳', '龜', '劍', '月', '火', '山'];
  const FB = { db: null, fs: null };
  async function fbDb() {
    if (FB.db) return FB;
    const appM = await import('https://www.gstatic.com/firebasejs/' + FB_VER + '/firebase-app.js');
    const fsM = await import('https://www.gstatic.com/firebasejs/' + FB_VER + '/firebase-firestore.js');
    const app = appM.getApps()[0]; if (!app) throw new Error('noapp');
    FB.fs = fsM; FB.db = fsM.getFirestore(app); return FB;
  }
  const esc = s => String(s == null ? '' : s).replace(/[<>&"]/g, '');
  const dayKey = () => today();
  const nm20 = s => String(s || '처용').replace(/[|<>&"]/g, '').slice(0, 20);
  async function putEntry(board, name, score) {
    const u = accUser(); if (!u) throw new Error('login');
    const { fs: F, db } = await fbDb();
    await F.setDoc(F.doc(db, 'leaderboards', board, 'entries', u.uid), { name: nm20(name), score: Math.max(0, Math.min(99999999, Math.floor(score) || 0)), at: Date.now() });
  }
  async function getEntry(board, uid) { if (!uid) return null; const { fs: F, db } = await fbDb(); const s = await F.getDoc(F.doc(db, 'leaderboards', board, 'entries', uid)); return s.exists() ? Object.assign({ id: uid }, s.data()) : null; }
  async function listBoard(board, n) { const { fs: F, db } = await fbDb(); const qs = await F.getDocs(F.query(F.collection(db, 'leaderboards', board, 'entries'), F.limit(n || 100))); const out = []; qs.forEach(d => out.push(Object.assign({ id: d.id }, d.data()))); return out; }
  const myScoreVal = () => { const st = stats(); return S.lv * 1e6 + Math.min(999999, Math.round(st.power)); };
  const lvOf = sc => Math.floor((sc || 0) / 1e6), pwOf = sc => (sc || 0) % 1e6;
  const ago = t => { if (!t) return '-'; const m = Math.floor((Date.now() - t) / 60000); return m < 5 ? '접속 중' : m < 60 ? m + '분 전' : m < 1440 ? Math.floor(m / 60) + '시간 전' : Math.floor(m / 1440) + '일 전'; };
  let socialErr = '';
  async function socialReady(depth) {
    if (!accOnline()) return 'offline'; const u = accUser(); if (!u) return 'login';
    S.fr = S.fr || { list: {}, rej: {}, sent: {}, gotDay: '', gotN: 0, got: {} };
    try {
      await putEntry('kzp', accName(), myScoreVal());
      if (S.codeOk && S.codeOk !== u.uid) { S.codeOk = null; S.myCode = Math.random().toString(36).slice(2, 8).toUpperCase(); }
      /* 친구 코드 → uid: 누구나 읽을 수 있는 보드 kzc-{코드} 에 내 줄을 둔다 */
      if (!S.codeOk) { for (let i = 0; i < 5; i++) { const ex = (await listBoard('kzc-' + S.myCode, 3)).filter(r => r.id !== u.uid); if (!ex.length) { await putEntry('kzc-' + S.myCode, accName(), 1); S.codeOk = u.uid; break; } S.myCode = Math.random().toString(36).slice(2, 8).toUpperCase(); } save(); }
      return 'ok';
    } catch (e) { socialErr = String(e && e.code || e); console.warn('[social]', e); return 'err'; }
  }
  const loginBox = what => '<div class="xsoon box"><b class="stroke-s">로그인이 필요해요</b><p>구글 로그인하면 ' + what + '</p></div><div class="xgoogle" data-act="gLogin"><i class="g"></i>구글로 가입·로그인</div>';
  const offBox = '<div class="xsoon box"><b class="stroke-s">온라인 연결 안 됨</b><p>hankuk-in.com 에서 열면 친구·문파를 쓸 수 있어요.</p></div>';
  const errBox = () => '<div class="xsoon box"><b class="stroke-s">서버에 연결하지 못했어요</b><p>잠시 뒤 다시 열어 주세요. (' + esc(socialErr.replace('firestore/', '')) + ')</p></div>';

  /* ---- 친구 ---- */
  async function friendModal() {
    xinit();
    modal('<h3 class="stroke">친구</h3><div id="frbox"><p style="text-align:center">불러오는 중...</p></div>', 'xwide');
    const st = await socialReady(), box = () => $('#frbox', root); if (!box()) return;
    if (st === 'offline') { box().innerHTML = offBox; return; } if (st === 'login') { box().innerHTML = loginBox('친구 코드로 친구를 맺고 날마다 횃불을 주고받을 수 있어요.') + inviteBox(); return; } if (st === 'err') { box().innerHTML = errBox(); return; }
    const me = accUser().uid, d = dayKey(); if (S.fr.gotDay !== d) { S.fr.gotDay = d; S.fr.gotN = 0; S.fr.got = {}; }
    try { await inviteeSettle(); await inviterSettle(); } catch (e) { console.warn('[invite]', e); } if (!box()) return;
    let inbox = []; try { inbox = await listBoard('kzf-' + me, 100); } catch (e) { socialErr = String(e.code || e); box().innerHTML = errBox(); return; }
    /* 상대가 내 보드에 남긴 줄: 신청(1) 또는 수락(2) */
    for (const r of inbox) if (r.score === 2 && S.fr.sent[r.id]) { S.fr.list[r.id] = 1; delete S.fr.sent[r.id]; }
    const reqs = inbox.filter(r => r.score === 1 && !S.fr.list[r.id] && !S.fr.rej[r.id]);
    const ids = Object.keys(S.fr.list).slice(0, 30); save();
    const prof = {}, gifts = {}, begs = {}; await Promise.all(ids.map(async id => { try { prof[id] = await getEntry('kzp', id); } catch (e) {} try { gifts[id] = await getEntry('kzg-' + me + '-' + d, id); } catch (e) {} try { begs[id] = await getEntry('kzb-' + me + '-' + d, id); } catch (e) {} }));
    const begSent = S.fr.begDay === d ? S.fr.begTo || {} : {};
    if (!box()) return;
    const giftSent = S.fr.giftDay === d ? S.fr.giftTo || {} : {};
    const rows = ids.map(id => { const p = prof[id] || {}, g = gifts[id], got = S.fr.got[id];
      return '<div class="xfr box"><div class="xav stroke">' + esc((p.name || '?')[0]) + '</div><div class="xfi"><b class="stroke-s">' + esc(p.name || '알 수 없음') + (begs[id] && !giftSent[id] ? ' <span class="xbeg">🙏 횃불 조름</span>' : '') + '</b><small>레벨 ' + lvOf(p.score) + ' · 전투력 ' + fmt(pwOf(p.score)) + ' · ' + ago(p.at) + '</small></div>' +
        '<div class="xfb">' + (begSent[id] ? '' : '<div class="btn p sm" data-act="frBeg" data-v="' + id + '">🙏</div>') + (g && !got ? '<div class="btn y sm" data-act="frTake" data-v="' + id + '">🔥 받기</div>' : '') + (giftSent[id] ? '<div class="btn b sm dis">보냄</div>' : '<div class="btn g sm" data-act="frGift" data-v="' + id + '">🔥 보내기</div>') + '</div></div>'; }).join('');
    box().innerHTML = '<div class="box xmycode"><span>내 친구 코드</span><b class="stroke" style="color:#ffe27a">' + S.myCode + '</b></div>' + inviteBox() +
      '<div class="row xfadd"><input id="frIn" class="xcpn" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="친구 코드 6자리"><div class="btn p" data-act="frAdd">신청</div></div>' +
      (reqs.length ? '<div class="sect stroke-s">받은 신청 ' + reqs.length + '</div>' + reqs.map(r => '<div class="xfr box"><div class="xav stroke">' + esc((r.name || '?')[0]) + '</div><div class="xfi"><b class="stroke-s">' + esc(r.name) + '</b><small>' + ago(r.at) + '</small></div><div class="xfb"><div class="btn g sm" data-act="frOk" data-v="' + r.id + '">수락</div><div class="btn r sm" data-act="frNo" data-v="' + r.id + '">거절</div></div></div>').join('') : '') +
      '<div class="sect stroke-s">친구 ' + ids.length + '/30 · 오늘 받은 횃불 ' + S.fr.gotN + '/10</div><div class="xscroll xfrl">' + (rows || '<p style="text-align:center">아직 친구가 없어요. 친구 코드를 주고받아 보세요!</p>') + '</div>';
  }
  async function frAct(a, v) {
    const me = accUser() && accUser().uid; if (!me) return;
    try {
      if (a === 'frAdd') {
        const code = (($('#frIn', root) || {}).value || '').trim().toUpperCase(); if (code.length < 4) { toast('친구 코드를 넣어 주세요'); return; }
        if (code === S.myCode) { toast('내 코드예요'); return; }
        const hit = (await listBoard('kzc-' + code, 3)).sort((x, y) => (x.at || 0) - (y.at || 0))[0], u2 = hit ? { uid: hit.id } : null; if (!u2) { toast('없는 친구 코드예요'); return; }
        if (u2.uid === me) { toast('내 코드예요'); return; }
        if (S.fr.list[u2.uid]) { toast('이미 친구예요'); return; } if (Object.keys(S.fr.list).length >= 30) { toast('친구는 30명까지예요'); return; }
        const back = await getEntry('kzf-' + me, u2.uid);   /* 상대가 먼저 나에게 신청했으면 바로 친구 */
        await putEntry('kzf-' + u2.uid, accName(), back ? 2 : 1);
        if (back) { S.fr.list[u2.uid] = 1; toast('친구가 되었어요!'); } else { S.fr.sent[u2.uid] = 1; toast('친구 신청을 보냈어요'); }
      } else if (a === 'frOk') { if (Object.keys(S.fr.list).length >= 30) { toast('친구는 30명까지예요'); return; } await putEntry('kzf-' + v, accName(), 2); S.fr.list[v] = 1; toast('친구가 되었어요!'); }
      else if (a === 'frNo') { S.fr.rej[v] = 1; toast('신청을 거절했어요'); }
      else if (a === 'frGift') { const d = dayKey(); await putEntry('kzg-' + v + '-' + d, accName(), 1); if (S.fr.giftDay !== d) { S.fr.giftDay = d; S.fr.giftTo = {}; } S.fr.giftTo[v] = 1; toast('횃불을 선물했어요'); }
      else if (a === 'frTake') { if (S.fr.gotN >= 10) { toast('오늘은 10개까지 받을 수 있어요'); return; } S.fr.got[v] = 1; S.fr.gotN++; addTorch(1); toast('횃불 +1'); }
      else if (a === 'frBeg') { const d = dayKey(); await putEntry('kzb-' + v + '-' + d, accName(), 1); if (S.fr.begDay !== d) { S.fr.begDay = d; S.fr.begTo = {}; } S.fr.begTo[v] = 1; toast('횃불을 졸랐어요'); }
      save(); friendModal(); refresh();
    } catch (e) { console.warn(e); toast('실패했어요: ' + String(e && e.code || e).replace('firestore/', '')); }
  }

  /* ---- 문파 ---- */
  const GCOST = 5000;
  const gidOf = n => String(n).trim().replace(/\s+/g, ' ').replace(/[\/|<>&"#?.\[\]*~]/g, '').slice(0, 12);
  async function guildMembers(g) {
    const rows = (await listBoard('kzgm-' + g.id, 60)).filter(r => r.score > 0);
    const kicked = {}; await Promise.all(rows.map(async r => { if (r.id === g.owner) return; try { if (await getEntry('kzgk-' + g.id + '-' + r.id, g.owner)) kicked[r.id] = 1; } catch (e) {} }));
    return rows.filter(r => !kicked[r.id]);
  }
  let gTab = 'mine';
  async function guildModal(tab) {
    xinit(); if (tab) gTab = tab;
    modal('<h3 class="stroke">문파</h3><div id="gdbox"><p style="text-align:center">불러오는 중...</p></div>', 'xwide');
    const st = await socialReady(), box = () => $('#gdbox', root); if (!box()) return;
    if (st === 'offline') { box().innerHTML = offBox; return; } if (st === 'login') { box().innerHTML = loginBox('문파를 세우거나 들어가 문파원과 함께 출석 보상과 주간 순위를 겨룰 수 있어요.'); return; } if (st === 'err') { box().innerHTML = errBox(); return; }
    const me = accUser().uid;
    try {
      if (S.guild) {
        if (S.guild.owner !== me && await getEntry('kzgk-' + S.guild.id + '-' + me, S.guild.owner)) { toast('문파에서 내보내졌어요'); S.guild = null; save(); return guildModal('find'); }
        if (S.guild.owner !== me) { const gl = await getEntry('kzguilds', S.guild.owner); if (gl && gl.score === 0) { toast('문파가 해산되었어요'); S.guild = null; save(); return guildModal('find'); } }
        if (S.guild) { await putEntry('kzgm-' + S.guild.id, accName(), myScoreVal()); await putEntry('kzgw-' + S.wk.key, S.guild.id, S.wk.kills || 0); }
      }
      if (!S.guild || gTab !== 'mine') {
        const all = (await listBoard('kzguilds', 200)).filter(g => g.score > 0);
        const q = gTab === 'find' ? (S.gq || '') : '';
        const list = all.filter(g => !q || String(g.name).includes(q)).sort((a, b) => (b.score % 1000) - (a.score % 1000)).slice(0, 40);
        let rank = [];
        if (gTab === 'rank') { const wk = await listBoard('kzgw-' + S.wk.key, 500), sum = {}; for (const r of wk) if (all.some(g => g.name === r.name)) sum[r.name] = (sum[r.name] || 0) + (r.score || 0); rank = Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 20); }
        if (!box()) return;
        const tabs = '<div class="xgtabs">' + (S.guild ? '<div class="btn b sm" data-act="gTab" data-v="mine">내 문파</div>' : '') + '<div class="btn ' + (gTab === 'rank' ? 'b' : 'p') + ' sm" data-act="gTab" data-v="find">문파 찾기</div><div class="btn ' + (gTab === 'rank' ? 'p' : 'b') + ' sm" data-act="gTab" data-v="rank">주간 순위</div></div>';
        if (gTab === 'rank') {
          box().innerHTML = tabs + '<p style="text-align:center">이번 주(' + S.wk.key + ') 문파원이 물리친 좀비 수 합계</p><div class="xscroll xfrl">' + (rank.length ? rank.map(([n, v], i) => { const g = all.find(x => x.name === n); return '<div class="xrk' + (S.guild && S.guild.id === n ? ' me' : '') + '"><b class="stroke-s">' + (i + 1) + '</b><span class="stroke-s">' + (g ? '<i class="xemb sm">' + GEMB[Math.floor(g.score / 1000) % GEMB.length] + '</i> ' : '') + esc(n) + '</span><em class="stroke-s">' + fmt(v) + '</em></div>'; }).join('') : '<p style="text-align:center">이번 주 문파 기록이 아직 없어요</p>') + '</div>';
          return;
        }
        box().innerHTML = tabs + '<div class="row xfadd"><input id="gqIn" class="xcpn" maxlength="12" autocomplete="off" placeholder="문파 이름 검색" value="' + esc(q) + '"><div class="btn p" data-act="gFind">검색</div></div>' +
          '<div class="xscroll xfrl">' + (list.length ? list.map(g => '<div class="xfr box"><i class="xemb">' + GEMB[Math.floor(g.score / 1000) % GEMB.length] + '</i><div class="xfi"><b class="stroke-s">' + esc(g.name) + '</b><small>문파원 ' + (g.score % 1000) + '/20 · ' + ago(g.at) + '</small></div><div class="xfb">' + (S.guild ? '' : '<div class="btn g sm" data-act="gJoin" data-v="' + esc(g.name) + '|' + g.id + '">가입</div>') + '</div></div>').join('') : '<p style="text-align:center">문파가 없어요. 직접 세워 보세요!</p>') + '</div>' +
          (S.guild ? '' : '<div class="sect stroke-s">문파 세우기 (엽전 ' + fmt(GCOST) + ')</div><div class="xembs">' + GEMB.map((e, i) => '<i class="xemb' + ((S.gemb | 0) === i ? ' on' : '') + '" data-act="gEmb" data-v="' + i + '">' + e + '</i>').join('') + '</div><div class="row xfadd"><input id="gnIn" class="xcpn" maxlength="12" autocomplete="off" placeholder="문파 이름 (2~12자)"><div class="btn y" data-act="gMake">세우기</div></div>');
        return;
      }
      /* 내 문파 */
      const g = S.guild, mem = await guildMembers(g), d = dayKey(), att = await listBoard('kzga-' + g.id + '-' + d, 60), attIds = new Set(att.map(x => x.id).filter(id => mem.some(m => m.id === id)));
      const wk = (await listBoard('kzgw-' + S.wk.key, 500)).filter(r => r.name === g.id && mem.some(m => m.id === r.id)), wsum = wk.reduce((s, r) => s + (r.score || 0), 0);
      if (g.owner === me) { try { await putEntry('kzguilds', g.id, (g.emb | 0) * 1000 + Math.min(20, mem.length)); } catch (e) {} }
      if (!box()) return;
      const did = attIds.has(me), claimed = S.gAttGot === d, n = attIds.size;
      box().innerHTML = '<div class="xgtabs"><div class="btn p sm">내 문파</div><div class="btn b sm" data-act="gTab" data-v="find">문파 찾기</div><div class="btn b sm" data-act="gTab" data-v="rank">주간 순위</div></div>' +
        '<div class="box xghd"><i class="xemb big">' + GEMB[(g.emb | 0) % GEMB.length] + '</i><div><b class="stroke" style="font-size:var(--fs-body);color:#ffe27a">' + esc(g.id) + '</b><small>문파원 ' + mem.length + '/20 · 이번 주 공헌 ' + fmt(wsum) + '마리</small></div></div>' +
        (await gbBox(g, me)) +
        '<div class="box xgatt"><div><b class="stroke-s">문파 출석 ' + n + '/' + mem.length + '</b><small>출석한 문파원이 많을수록 모두의 보상이 커져요 (엽전 200×출석 인원, 5명 이상이면 옥 20 추가)</small></div>' +
        (!did ? '<div class="btn y" data-act="gAtt">출석</div>' : claimed ? '<div class="btn b dis">받음</div>' : '<div class="btn g" data-act="gAttGet">보상 받기</div>') + '</div>' +
        '<div class="sect stroke-s">문파원</div><div class="xscroll xfrl">' + mem.sort((x, y) => y.score - x.score).map(m => { const w = wk.find(r => r.id === m.id);
          return '<div class="xfr box"><div class="xav stroke">' + esc((m.name || '?')[0]) + '</div><div class="xfi"><b class="stroke-s">' + esc(m.name) + (m.id === g.owner ? ' <span class="xboss">문주</span>' : '') + (attIds.has(m.id) ? ' ✔' : '') + '</b><small>레벨 ' + lvOf(m.score) + ' · 전투력 ' + fmt(pwOf(m.score)) + ' · 이번 주 ' + fmt(w ? w.score : 0) + '마리 · ' + ago(m.at) + '</small></div>' +
            '<div class="xfb">' + (g.owner === me && m.id !== me ? '<div class="btn r sm" data-act="gKick" data-v="' + m.id + '">강퇴</div>' : '') + '</div></div>'; }).join('') + '</div>' +
        '<div class="row"><div class="btn r" data-act="gLeave">' + (g.owner === me ? '문파 해산' : '탈퇴') + '</div></div>';
    } catch (e) { socialErr = String(e && e.code || e); console.warn('[guild]', e); if (box()) box().innerHTML = errBox(); }
  }
  async function gAct(a, v) {
    const me = accUser() && accUser().uid; if (!me) return;
    try {
      if (a === 'gTab') { guildModal(v); return; }
      if (a === 'gFind') { S.gq = (($('#gqIn', root) || {}).value || '').trim(); guildModal('find'); return; }
      if (a === 'gEmb') { S.gemb = +v; root.querySelectorAll('.xembs .xemb').forEach((e, i) => e.classList.toggle('on', i === +v)); return; }
      if (a === 'gMake') {
        const id = gidOf(($('#gnIn', root) || {}).value || ''); if (id.length < 2) { toast('문파 이름은 2~12자예요'); return; }
        if (S.gold < GCOST) { toast('엽전이 모자라요'); return; }
        const taken = (await listBoard('kzguilds', 300)).some(g => g.name === id && g.score > 0 && g.id !== me); if (taken) { toast('이미 있는 문파 이름이에요'); return; }
        const r = await window.HKAccount.claimUnique('kzguild-' + id, { g: 'kzombi', name: id }); if (!r.ok && r.reason === 'taken' && !/permission/.test(String(r.err || '')) && r.owner && r.owner.uid !== me) { toast('이미 있는 문파 이름이에요'); return; }
        S.gold -= GCOST; S.guild = { id, owner: me, emb: S.gemb | 0 }; save();
        await putEntry('kzguilds', id, (S.gemb | 0) * 1000 + 1); await putEntry('kzgm-' + id, accName(), myScoreVal());
        toast('문파 「' + id + '」를 세웠어요!'); guildModal('mine'); refresh(); return;
      }
      if (a === 'gJoin') {
        const [id, owner] = String(v).split('|'); const mem = (await listBoard('kzgm-' + id, 60)).filter(r => r.score > 0); if (mem.length >= 20) { toast('문파원이 가득 찼어요'); return; }
        if (await getEntry('kzgk-' + id + '-' + me, owner)) { toast('이 문파에는 들어갈 수 없어요'); return; }
        const gl = await getEntry('kzguilds', owner); S.guild = { id, owner, emb: gl ? Math.floor(gl.score / 1000) : 0 }; save();
        await putEntry('kzgm-' + id, accName(), myScoreVal()); toast('「' + id + '」에 들어왔어요!'); guildModal('mine'); return;
      }
      if (a === 'gAtt') { await putEntry('kzga-' + S.guild.id + '-' + dayKey(), accName(), 1); toast('문파 출석!'); guildModal('mine'); return; }
      if (a === 'gAttGet') { if (S.gAttGot === dayKey()) return; const att = await listBoard('kzga-' + S.guild.id + '-' + dayKey(), 60), n = Math.max(1, Math.min(20, att.length)); S.gold += 200 * n; if (n >= 5) S.jade += 20; S.gAttGot = dayKey(); save(); toast('문파 출석 보상: 엽전 ' + fmt(200 * n) + (n >= 5 ? ', 옥 20' : '')); guildModal('mine'); refresh(); return; }
      if (a === 'gKick') { if (!confirm('이 문파원을 내보낼까요?')) return; await putEntry('kzgk-' + S.guild.id + '-' + v, 'kick', 1); toast('내보냈어요'); guildModal('mine'); return; }
      if (a === 'gLeave') {
        const boss = S.guild.owner === me; if (!confirm(boss ? '문파를 해산할까요? 문파 이름은 다시 쓸 수 없어요.' : '문파에서 나갈까요?')) return;
        await putEntry('kzgm-' + S.guild.id, accName(), 0); if (boss) await putEntry('kzguilds', S.guild.id, 0);
        S.guild = null; save(); toast(boss ? '문파를 해산했어요' : '문파에서 나왔어요'); guildModal('find'); return;
      }
    } catch (e) { console.warn(e); toast('실패했어요: ' + String(e && e.code || e).replace('firestore/', '')); }
  }
  /* ---- 친구 초대 (애니팡 하트처럼) ----
     초대 링크: /game/kzombi/?ref={내 친구 코드}
     초대받은 사람: 처음 들어오면 코드를 기억 → 로그인하면 kzi-{초대자코드} 보드에 자기 줄을 쓰고 환영 선물(횃불 10, 옥 100) + 초대자와 자동 친구
     초대한 사람: kzi-{내코드} 를 읽어 새 사람마다 횃불 5, 옥 50 + 3·5·10명 달성 보상
     선물·초대로 받은 횃불은 최대치(30)를 넘어 99까지 쌓인다 */
  const INV_MS = [[3, 300], [5, 500], [10, 1000]];
  const TORCH_CAP = 99;
  const addTorch = n => { S.torch = Math.min(TORCH_CAP, (S.torch || 0) + n); };
  (function catchRef() { try { const r = /[?&]ref=([A-Za-z0-9]{4,8})\b/.exec(location.search); if (r && localStorage.getItem('kz_ref_done') !== '1') localStorage.setItem('kz_ref', r[1].toUpperCase()); } catch (e) {} })();
  const refCode = () => { try { return localStorage.getItem('kz_ref_done') === '1' ? null : localStorage.getItem('kz_ref'); } catch (e) { return null; } };
  const inviteUrl = () => 'https://www.hankuk-in.com/game/kzombi/?ref=' + S.myCode;
  async function shareInvite() {
    xinit(); const url = inviteUrl() + (window.IS_EN ? '&lang=' + (window.JZL || 'en') : '') /* I18N2m2 */, text = window.IS_EN ? 'Help Cheoyong hold off the Joseon zombies! Join with this link for 10 torches and 100 Jade. Friend code: ' + S.myCode : '처용과 함께 조선 좀비를 막아 줘! 이 링크로 들어오면 횃불 10개와 옥 100개를 선물로 받아요. 친구 코드: ' + S.myCode;
    try { if (navigator.share) { await navigator.share({ title: 'K-ZOMBIE 처용, 조선좀비', text, url }); toast('초대 링크를 보냈어요'); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text + '\n' + url); toast('초대 링크를 복사했어요. 카카오톡에 붙여넣어 보내 주세요'); return; } catch (e) {}
    modal('<h3 class="stroke">친구 초대</h3><p style="text-align:center">아래 링크를 길게 눌러 복사한 뒤 카카오톡에 붙여넣어 보내 주세요</p><div class="row"><input class="xcpn" readonly value="' + esc(url) + '" onclick="this.select()"></div>');
  }
  function inviteBox() {
    xinit(); S.invt = S.invt || {}; S.invt.got = S.invt.got || {}; S.invt.ms = S.invt.ms || {}; const n = Object.keys(S.invt.got).length, nx = INV_MS.find(([k]) => n < k);
    return '<div class="box xinv"><div><b class="stroke-s">친구 초대 ' + n + '명</b><small>초대한 친구가 들어오면 나는 횃불 5·옥 50, 친구는 횃불 10·옥 100!' + (nx ? ' · ' + nx[0] + '명 달성 시 옥 ' + nx[1] : '') + (accUser() ? '' : '<br>보상은 구글 로그인 뒤에 정산돼요') + '</small></div><div class="btn y" data-act="frInvite">초대하기</div></div>';
  }
  let socialT = 0;
  async function socialTick(force) {
    if (!accUser() || (!force && Date.now() - socialT < 60000)) return; socialT = Date.now();
    try { if (await socialReady() !== 'ok') return; await inviteeSettle(); await inviterSettle(); } catch (e) { console.warn('[invite]', e); }
  }
  async function inviteeSettle() {
    const code = refCode(), me = accUser() && accUser().uid; if (!code || !me) return;
    if (code === S.myCode) { localStorage.setItem('kz_ref_done', '1'); return; }
    const hit = (await listBoard('kzc-' + code, 3)).sort((x, y) => (x.at || 0) - (y.at || 0))[0]; if (!hit) return;   /* 초대자가 아직 로그인 전: 나중에 다시 */
    const inviter = hit.id; if (inviter === me) { localStorage.setItem('kz_ref_done', '1'); return; }
    const was = await getEntry('kzi-' + code, me);   /* 같은 계정이 다른 기기에서 이미 받았으면 선물은 없음 */
    await putEntry('kzi-' + code, accName(), 1);
    await putEntry('kzf-' + inviter, accName(), 2); S.fr.list[inviter] = 1; delete S.fr.sent[inviter];
    localStorage.setItem('kz_ref_done', '1'); localStorage.removeItem('kz_ref');
    if (!was && !S.invWelcome) { S.invWelcome = 1; addTorch(10); S.jade += 100; save(); modal('<h3 class="stroke">환영 선물</h3><p style="text-align:center">친구 초대로 들어왔어요! <b style="color:#ffe27a">' + esc(hit.name) + '</b>님과 친구가 되었어요.</p><div class="xrwd">' + ic('torch') + '<b class="stroke-s">10</b>' + ic('jade') + '<b class="stroke-s">100</b></div>'); refresh(); }
    else save();
  }
  async function inviterSettle() {
    S.invt = S.invt || {}; S.invt.got = S.invt.got || {}; S.invt.ms = S.invt.ms || {}; const me = accUser() && accUser().uid; if (!me || S.codeOk !== me) return;
    const rows = await listBoard('kzi-' + S.myCode, 200), fresh = rows.filter(r => r.id !== me && !S.invt.got[r.id]);
    if (!fresh.length) return;
    for (const r of fresh) { S.invt.got[r.id] = 1; S.fr.list[r.id] = 1; addTorch(5); S.jade += 50; }
    const n = Object.keys(S.invt.got).length; let bonus = 0; for (const [k, j] of INV_MS) if (n >= k && !S.invt.ms[k]) { S.invt.ms[k] = 1; S.jade += j; bonus += j; }
    save(); refresh();
    toast((fresh.length === 1 ? esc(fresh[0].name) + '님이' : esc(fresh[0].name) + '님 외 ' + (fresh.length - 1) + '명이') + ' 초대로 들어왔어요! 횃불 +' + 5 * fresh.length + ', 옥 +' + (50 * fresh.length + bonus));
  }
  function refWelcome() {
    const code = refCode(); if (!code || accUser() || sessionStorage.getItem('kz_refw')) return; sessionStorage.setItem('kz_refw', '1');
    modal('<h3 class="stroke">친구 초대로 왔어요!</h3><p style="text-align:center">구글 로그인하면 환영 선물 <b style="color:#ffe27a">횃불 10개 · 옥 100개</b>를 받고, 초대한 친구와 자동으로 친구가 돼요.</p>' + (accOnline() ? '<div class="xgoogle" data-act="gLogin"><i class="g"></i>구글로 가입·로그인</div>' : '<p style="text-align:center">hankuk-in.com 에서 열어 주세요</p>') + '<div class="row"><div class="btn b" data-act="close">나중에</div></div>');
  }
  function torchHelp() {
    modal('<h3 class="stroke">횃불</h3><p>챕터에 들어갈 때 5개를 써요. 6분마다 1개씩 최대 30개까지 차요. 친구 선물과 초대로 받은 횃불은 30개를 넘어 99개까지 쌓여요.</p>' +
      '<div class="row"><div class="btn y" data-act="frInvite">친구 초대하기</div><div class="btn g" data-act="friend">친구에게 받기</div></div><div class="row"><div class="btn r" data-act="buy" data-v="torch30">옥 40으로 30개</div></div>');
  }
  /* 온라인 계정(hankuk-in.com 에서만): 순위표용 */
  (function loadAccount() { /* REC1-acc 계정(account-core.js)은 게임 스크립트가 다 뜬 뒤 따로 불러옴. 실패하면 3초·6초 뒤 다시(주소 바꿔), 10초 넘게 걸리면 기록만. 끝내 못 오면 손님 모드 그대로(로그인·순위표만 안 됨) */ try { if (!/hankuk-in\.com$/.test(location.hostname) || document.querySelector('script[src*="/game/account.js"]') || window.HKAccount) return; window.__HKACC_CFG = window.__HKACC_CFG || { game: 'kzombi', prefix: 'jz_save' }; let n = 0; const st = (a, b, c) => { try { window.kzStep && window.kzStep(a, b, c); } catch (e) {} }; const go = () => { if (window.HKAccount) return; const t0 = Date.now(), to = setTimeout(() => st('acc_slow', n), 10000); import('/game/account-core.js?v=' + Math.floor(Date.now() / 600000) + (n ? '&r=' + n : '')).then(() => { clearTimeout(to); if (n || Date.now() - t0 > 10000) st('acc_ok', n, Date.now() - t0); }, e => { clearTimeout(to); n++; if (window.HKAccount) return; if (n <= 2) setTimeout(go, 3000 * n); else { window.__kzAccFail = 1; st('acc_fail', n, String(e && e.message || e).slice(0, 50)); } }); }; if (document.readyState !== 'loading') setTimeout(go, 0); else document.addEventListener('DOMContentLoaded', () => setTimeout(go, 0), { once: true }); } catch (e) {} })();


  /* ---------------- 계정: HANKUKIN PLAY 공용 계정(Anibrix·ASCEND와 같은 Firebase) + 구글 로그인 ----------------
     - 로그인 안 해도 지금처럼 이 기기(localStorage jz_save)에 저장된다
     - 로그인하면 account-core가 jz_save 를 계정(users/{uid}/saves)에 올리고, 다른 기기에서 내려받는다
     - 공용 계정창은 이메일만 있어서, 구글 로그인은 같은 Firebase 앱(같은 모듈 주소)에 직접 붙인다 */
  const FB_VER = '10.12.2';
  const accUser = () => { try { const A = window.HKAccount; return A && !A.disabled ? A.user : null; } catch (e) { return null; } };
  const accName = () => { const u = accUser(); return (u && (u.displayName || (u.email || '').split('@')[0])) || S.name; };
  const accOnline = () => !!(window.HKAccount && !window.HKAccount.disabled);
  /* SEC2-sync 두 기기 덮어쓰기 막기(12-02). account-core.js(공용)는 그대로 두고 조선좀비 쪽에서만 처리.
     SEC3-sync(12-02 저녁) 고침: 같은 기록인데 '다른 기기에서 새로 저장했어요' 창이 뜨던 문제.
     - 이 기기 번호(localStorage kz_dev_id, 동기 대상 아님)를 저장(S.svDev)에 넣고, 이 기기가 쓴 기록이 되돌아오면 무시.
     - 내용 비교(레벨·최고 장·엽전·옥·영웅·장비 요약)가 같으면 창 없이 조용히 맞춤.
     - 엽전만 조금 다르고 10분 안이면 엽전 더 많은 쪽 자동 선택 + 작은 알림.
     - 판 안(밤·낮 준비·결과 포함)에서는 창도, 기록 바꾸기도 안 함: 이 기기 저장만 멈추고 로비로 돌아오면 판단.
     - 창은 다른 기기가 더 앞서거나 같은데 이 기기도 바뀐 진짜 충돌에서만. 두 기록의 다른 줄만 굵게. */
  (function kzSyncGuard() {
    if (!/hankuk-in\.com$/.test(location.hostname) && !window.__kzSyncTest) return;
    const MK = 'hk_sync_kzombi', E = () => !!window.IS_EN, DEV = kzDevId();
    window.HKAccountCAS = { on: true, onConflict: c => { try { log('clash', { cv: c && c.ver }); onCloud({ exists: () => true, metadata: { hasPendingWrites: false }, data: () => c }, uidOn || ((accUser() || {}).uid) || ''); } catch (e) { console.warn('kzSync', e); } } };   /* FIN2-on 저장에 버전 번호+조건부 쓰기 켜기(account-core). 막히면 계정 기록을 받은 것처럼 판단 */
    const adopt = c => { try { const m2 = getMark(); if (m2 && c && c.ver != null && !(+m2.ver >= +c.ver)) setMark(Object.assign({}, m2, { ver: +c.ver })); } catch (e) {} };   /* FIN2-adopt 이 계정 기록 버전을 봤음(다음 저장은 그 위에) */
    const kzHash = obj => { const s = JSON.stringify(Object.keys(obj).sort().map(k => [k, obj[k]])); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + s.length; };
    const localData = () => { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('jz_save')) o[k] = localStorage.getItem(k); } } catch (e) {} return o; };
    const getMark = () => { try { return JSON.parse(localStorage.getItem(MK) || 'null'); } catch (e) { return null; } };
    const setMark = m => { try { localStorage.setItem(MK, JSON.stringify(m)); } catch (e) {} };
    const pj = s => { try { const p = JSON.parse(s || 'null'); return p && typeof p === 'object' ? p : null; } catch (e) { return null; } };
    const prog = p => { try { const nm = p.nm || {}, a3 = p.a3 || {}, ax = p.ax || {}; return Math.max(1, (p.chap || 1) - 1, nm.chap > 1 ? 30 + nm.chap - 1 : 0, nm.stars && (nm.stars[30] || 0) >= 1 ? 60 : 0, a3.chap > 1 ? 60 + a3.chap - 1 : 0, ...Object.keys(ax).map(k => ax[k] && ax[k].stars && (ax[k].stars[30] || 0) >= 1 ? 30 * k : ax[k] && ax[k].chap > 1 ? 30 * (k - 1) + ax[k].chap - 1 : 0)); } catch (e) { return 1; } };
    const dig = p => { try { const cm = p.comps || {}, inv = Array.isArray(p.inv) ? p.inv : [], eq = p.equip || {};   /* SEC3-dig 영웅·장비 요약 */
      const hs = Object.keys(cm).filter(k => cm[k] && cm[k].own).sort().map(k => k + ':' + (cm[k].lv || 1) + '.' + (cm[k].star || 1));
      const es = Object.keys(eq).sort().map(sl => { const it = inv.find(i => i && i.uid === eq[sl]); return sl + ':' + (it ? (it.g || 0) + '.' + (it.lv || 1) + '.' + (it.s || 0) : '-'); });
      return kzHash({ h: hs.join(','), e: es.join(','), n: inv.length }); } catch (e) { return ''; } };
    const sumP = (p, t) => p ? { lv: +p.lv || 1, ch: prog(p), gold: Math.floor(+p.gold || 0), jade: Math.floor(+p.jade || 0), dg: dig(p), t: +p.svAt || t || 0 } : null;
    const sum = (data, t) => sumP(pj((data || {}).jz_save), t);
    const score = x => x ? x.ch * 1e4 + x.lv : -1;
    const same = (a, b) => !!(a && b && a.lv === b.lv && a.ch === b.ch && a.gold === b.gold && a.jade === b.jade && a.dg === b.dg);
    const small = (a, b) => !!(a && b && a.lv === b.lv && a.ch === b.ch && a.jade === b.jade && a.dg === b.dg && Math.abs(a.gold - b.gold) <= Math.max(5000, 0.1 * Math.max(a.gold, b.gold)) && Math.abs((a.t || 0) - (b.t || 0)) <= 600000);
    const tTxt = ms => { try { return ms ? new Date(ms).toLocaleString(E() ? undefined : 'ko-KR', { dateStyle: 'medium', timeStyle: 'short' }) : '-'; } catch (e) { return '-'; } };
    const line = (lb, x, o) => {   /* SEC3-diff 다른 줄만 굵게 */
      if (!x) return '<div style="margin:6px 0;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.06);font-size:14px"><b>' + lb + '</b><br>' + (E() ? 'No save' : '기록 없음') + '</div>';
      const r = (d, t) => '<div style="' + (d ? 'font-weight:800;color:#ffd36b' : 'color:#aebbd8') + '">' + t + '</div>';
      const df = k => !!(o && o[k] !== x[k]);
      return '<div style="margin:6px 0;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.06);font-size:14px;line-height:1.5"><b>' + lb + '</b>' +
        r(df('lv'), (E() ? 'Lv ' : '레벨 ') + x.lv) + r(df('ch'), E() ? 'Best Ch ' + x.ch : '최고 ' + x.ch + '장') + r(df('gold'), (E() ? 'Coins ' : '엽전 ') + fmt(x.gold)) + r(df('jade'), (E() ? 'Jade ' : '옥 ') + fmt(x.jade)) +
        (df('dg') ? r(true, E() ? 'Heroes/gear differ' : '영웅·장비 다름') : '') + r(false, (E() ? 'Last saved ' : '마지막 저장 ') + tTxt(x.t)) + '</div>';
    };
    const inBattle = () => { try { const st = document.getElementById('stage'); return !!(window.JZB && window.JZB.G && st && st.style.display !== 'none'); } catch (e) { return false; } };
    const inRun = () => { try { return inBattle() || !!(meta && meta.classList.contains('off')) || !!(root && root.querySelector('.gacha,.fakebattle')); } catch (e) { return false; } };   /* SEC3-run 판 안 */
    const log = (k, o) => { try { const L = (window.__kzSyncLog = window.__kzSyncLog || []); L.push(Object.assign({ t: Date.now(), k }, o || {})); if (L.length > 60) L.splice(0, L.length - 60); } catch (e) {} };
    let unsub = null, uidOn = '', asking = false, pend = null, held = false, lastSync = null;   /* SEC3-last 마지막으로 계정과 맞춘 기록 요약(이 기기 바뀜 판단은 저장 시각이 아니라 내용으로) */
    function writeLocal(data) { try { const cur = localData(); for (const k in cur) if (!(k in data)) localStorage.removeItem(k); for (const k in data) localStorage.setItem(k, data[k]); } catch (e) {} }
    function hold() { held = true; window.__kzSyncHold = true; }
    function release() { const w = held; held = false; window.__kzSyncHold = false; pend = null; asking = false; if (w) { try { save(); } catch (e) {} } }
    function reloadNow() { window.__kzSyncHold = true; try { sessionStorage.setItem('hk_reloaded_kzombi', '1'); } catch (e) {} location.reload(); }
    function bakLocal() { try { localStorage.setItem('hkbak_kzombi_local', JSON.stringify({ at: Date.now(), from: 'local', data: Object.assign({}, pend && pend.loc || localData(), { jz_save: JSON.stringify(S) }) })); } catch (e) {} }
    function bakCloud(c) { try { localStorage.setItem('hkbak_kzombi', JSON.stringify({ at: Date.now(), from: 'cloud', updatedAtMs: c.updatedAtMs || 0, data: c.data })); } catch (e) {} }
    function useCloud(p, msg) { bakLocal(); writeLocal(p.c.data); setMark({ uid: p.uid, at: p.c.updatedAtMs || Date.now(), hash: p.c.hash, ver: p.c.ver }); if (msg) toast(msg); log('cloud');   /* FIN2-uc */ setTimeout(reloadNow, msg ? 900 : 0); }
    function keepMine(p, msg) { bakCloud(p.c); adopt(p.c);   /* FIN2-keep 본 계정 기록 버전 위에 이 기기 것을 올림 */ writeLocal(Object.assign({}, p.loc, { jz_save: JSON.stringify(S) })); held = false; window.__kzSyncHold = false; pend = null; asking = false; try { save(); window.HKAccount && window.HKAccount.saveNow && window.HKAccount.saveNow(); } catch (e) {} if (msg) toast(msg); log('mine'); }
    function ask(p, cs, ls) {
      asking = true; hold(); log('ask', { cs, ls });
      const ov = document.createElement('div'); ov.className = 'hkacc-ov kzsync-ov'; ov.style.cssText = 'position:fixed;inset:0;z-index:2147483001;background:rgba(5,8,18,.78);display:flex;align-items:center;justify-content:center;padding:16px';
      ov.innerHTML = '<div style="width:100%;max-width:390px;background:#121a30;border:1px solid rgba(120,150,220,.3);border-radius:18px;padding:20px;color:#e9eefc;font-family:system-ui,sans-serif"><h3 style="margin:0 0 6px;font-size:20px">' + (E() ? 'Another device saved newer progress' : '다른 기기에서 더 진행했어요') + '</h3><p style="margin:0 0 8px;color:#9fb0d4;font-size:13.5px">' + (E() ? 'Pick the save to keep. Highlighted lines differ. The other one is kept as a backup on this device.' : '어느 기록을 쓸까요? 노란 굵은 줄이 서로 다른 곳이에요. 고르지 않은 기록은 이 기기에 한 벌 보관돼요.') + '</p>' +
        line(E() ? 'Other device (account)' : '다른 기기(계정 기록)', cs, ls) + line(E() ? 'This device' : '이 기기 기록', ls, cs) +
        '<button type="button" data-k="cloud" style="display:block;width:100%;margin-top:10px;padding:12px;border-radius:12px;border:0;font-weight:800;font-size:16px;background:linear-gradient(90deg,#3b82f6,#8b5cf6);color:#fff">' + (E() ? 'Use other device' : '다른 기기 기록 쓰기') + '</button>' +
        '<button type="button" data-k="local" style="display:block;width:100%;margin-top:8px;padding:12px;border-radius:12px;border:1px solid #2f4470;background:transparent;color:#cfdaf5;font-size:14px">' + (E() ? 'Keep this device' : '이 기기 기록 쓰기') + '</button></div>';
      ov.addEventListener('click', e => { const k = e.target && e.target.getAttribute && e.target.getAttribute('data-k'); if (!k) return; ov.remove(); if (k === 'cloud') useCloud(p); else keepMine(p, E() ? 'Kept this device\'s progress' : '이 기기 기록으로 계정을 맞췄어요'); });
      document.body.appendChild(ov);
    }
    /* 로비에서만 판단(판 안에서는 기다림) */
    function decide() {
      const p = pend; if (!p || asking) return;
      const cs = sum(p.c.data, p.c.updatedAtMs), ls = sumP(S, Date.now());
      const changed = p.changed || (p.ls0 != null && !same(ls, p.ls0));
      if (!cs) { release(); return; }
      if (same(cs, ls)) { log('same'); lastSync = cs; release(); setMark({ uid: p.uid, at: p.c.updatedAtMs || Date.now(), hash: kzHash(localData()), ver: p.c.ver }); return; }   /* FIN2-same */
      if (!changed) { useCloud(p, E() ? 'Loading newer progress from your other device' : '다른 기기의 새 기록을 불러와요'); return; }
      if (small(cs, ls)) { log('small', { cs, ls }); if (cs.gold > ls.gold || (cs.gold === ls.gold && cs.t > ls.t)) useCloud(p, E() ? 'Synced with your other device' : '다른 기기 기록(엽전 조금 더 많음)으로 맞췄어요'); else keepMine(p, E() ? 'Synced: this device is ahead' : '이 기기 기록으로 맞췄어요'); return; }
      if (changed && score(ls) > score(cs)) { keepMine(p, E() ? 'This device is further ahead · saved to account' : '이 기기가 더 앞서 계정에 올렸어요'); return; }
      ask(p, cs, ls);
    }
    function onCloud(snap, uid) {
      if (!snap.exists() || snap.metadata.hasPendingWrites || asking || document.querySelector('.hkacc-ov .hkacc-box')) { log('skip0'); return; }   /* 공용 충돌 창이 떠 있으면 그쪽에 맡김 */
      const c = snap.data() || {}, m = getMark();
      if (!m || m.uid !== uid || !c.data) { log('skipM'); return; }                                   /* 첫 동기 전: account-core 가 처리 */
      const cp = pj(c.data.jz_save);
      if (cp && cp.svDev === DEV) { lastSync = sumP(cp, c.updatedAtMs); adopt(c); log('own'); return; }   /* FIN2-own */                            /* SEC3-own 이 기기가 쓴 기록이 되돌아온 것 */
      if (c.hash === m.hash) { adopt(c); log('skipOld'); return; }
      if (c.ver != null && m.ver != null ? +c.ver <= +m.ver : (c.updatedAtMs || 0) <= (m.at || 0)) { log('skipOld'); return; }   /* FIN2-ver 옛 기록 판단은 버전 번호로(기기 시각이 서로 달라 1초 안 겹친 저장을 '옛것'으로 버리던 것) */        /* 내가 쓴 것·옛 기록 */
      const loc = pend ? pend.loc : localData(); if (c.hash === kzHash(loc)) { adopt(c); log('skipEq'); return; }   /* FIN2-eq */  /* 같은 내용 */
      const cs = sumP(cp, c.updatedAtMs), ls = sumP(S, Date.now());
      if (!pend && same(cs, ls)) { lastSync = cs; log('same0'); setMark({ uid, at: c.updatedAtMs || Date.now(), hash: kzHash(loc), ver: c.ver }); return; }   /* FIN2-s0 */   /* 같은 기록: 창 없이 조용히 */
      if (pend) { pend.c = c; log('pend+'); return; }                               /* 이미 기다리는 중: 가장 새 계정 기록만 기억 */
      pend = { c, uid, loc, changed: lastSync ? !same(ls, lastSync) : kzHash(loc) !== m.hash, ls0: null };
      if (inRun()) {   /* 판 안: 이 기기 저장만 멈추고, 이 기기 저장칸은 계정 기록으로 맞춰 두어(자동 올리기가 와도 계정 기록 그대로) 로비에서 판단 */
        pend.ls0 = ls; hold(); bakLocal(); writeLocal(c.data); setMark({ uid, at: c.updatedAtMs || Date.now(), hash: c.hash, ver: c.ver }); log('wait', { cs, ls }); return;   /* FIN2-w */
      }
      decide();
    }
    setInterval(() => { if (pend && !asking && !inRun()) { try { decide(); } catch (e) { console.warn('kzSync', e); } } }, 1000);   /* SEC3-wait 로비로 돌아오면 */
    async function watch(u) {
      const id = u && u.uid || '';
      if (id === uidOn) return; uidOn = id; if (unsub) { try { unsub(); } catch (e) {} unsub = null; }
      if (!id) return;
      try { const { fs: F, db } = await fbDb(); if (uidOn !== id) return; let first = true; unsub = F.onSnapshot(F.doc(db, 'users', id, 'saves', 'kzombi'), snap => { if (first) { first = false; try { const d = snap.exists() ? snap.data() : null; if (d && d.data) lastSync = sum(d.data, d.updatedAtMs); } catch (e) {} return; } /* 처음 상태는 account-core 가 맞춤 */ try { onCloud(snap, id); } catch (e) { console.warn('kzSync', e); } }, e => console.warn('kzSync', e)); } catch (e) { console.warn('kzSync', e); }
    }
    /* 공용 '기록이 두 개' 창에 요약 붙이기 */
    async function decorate(ov) {
      try {
        const box = ov.querySelector('.hkacc-box'); if (!box || box.querySelector('.kzsum')) return;
        const u = accUser(); if (!u) return; const { fs: F, db } = await fbDb(); const sn = await F.getDoc(F.doc(db, 'users', u.uid, 'saves', 'kzombi')); const c = sn.exists() ? sn.data() : {};
        const a = sum(c.data, c.updatedAtMs), b = sum(localData());
        const pickBtn = re => [...box.querySelectorAll('button')].find(x => re.test(x.textContent || ''));
        const auto = same(a, b) ? 'l' : small(a, b) ? (a.gold > b.gold ? 'c' : 'l') : '';
        if (auto) { const k = auto === 'c' ? pickBtn(/계정|account/i) : pickBtn(/이 기기|this device/i); if (k) { ov.style.display = 'none'; log(auto === 'c' ? 'smallStart' : 'sameStart'); if (auto === 'c') toast(E() ? 'Synced with your other device' : '다른 기기 기록(엽전 조금 더 많음)으로 맞췄어요'); k.click(); return; } }   /* SEC3-start 처음 켤 때 공용 '기록이 두 개' 창도 같은 기록이면 조용히 이 기기 것으로(내용 같음) */
        const d = document.createElement('div'); d.className = 'kzsum'; d.innerHTML = line(E() ? 'Account save' : '계정 기록', a, b) + line(E() ? 'This device' : '이 기기 기록', b, a);
        const bt = box.querySelector('button'); if (bt) box.insertBefore(d, bt); else box.appendChild(d);
      } catch (e) { console.warn('kzSync sum', e); }
    }
    try { new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList && n.classList.contains('hkacc-ov') && n.querySelector('.hkacc-box')) decorate(n); }).observe(document.body || document.documentElement, { childList: true }); } catch (e) {}
    let tries = 0; const t = setInterval(() => { const A = window.HKAccount; if (A && A.onChange) { clearInterval(t); if (!A.disabled) A.onChange(u => { watch(u); }); } else if (++tries > 120) clearInterval(t); }, 500);
    window.KZSYNC = { log: () => window.__kzSyncLog || [], sum: () => sumP(S), dev: DEV, held: () => held, pend: () => !!pend, inRun };   /* 시험용 */
  })();

  async function googleLogin() {
    if (!accOnline()) { toast('hankuk-in.com 에서 열어야 로그인할 수 있어요'); return; }
    try {
      const appM = await import('https://www.gstatic.com/firebasejs/' + FB_VER + '/firebase-app.js');
      const authM = await import('https://www.gstatic.com/firebasejs/' + FB_VER + '/firebase-auth.js');
      const app = appM.getApps()[0]; if (!app) { toast('계정 연결을 준비 중이에요. 잠시 뒤 다시 눌러 주세요'); return; }
      const auth = authM.getAuth(app), pv = new authM.GoogleAuthProvider(); pv.setCustomParameters({ prompt: 'select_account' });
      try { await authM.signInWithPopup(auth, pv); toast('구글 계정으로 로그인했어요'); }
      catch (e) {
        const c = String(e && e.code || e);
        if (/popup-blocked|operation-not-supported/.test(c)) { await authM.signInWithRedirect(auth, pv); return; }
        if (/popup-closed|cancelled-popup/.test(c)) return;
        if (/unauthorized-domain/.test(c)) toast('이 주소에서는 구글 로그인이 아직 허용되지 않았어요');
        else if (/operation-not-allowed/.test(c)) toast('구글 로그인이 아직 켜지지 않았어요 (관리자 설정 필요)');
        else if (/account-exists-with-different-credential/.test(c)) toast('이 이메일은 이메일 로그인으로 가입돼 있어요. 이메일로 로그인해 주세요');
        else toast('로그인하지 못했어요: ' + c.replace('auth/', ''));
        console.warn('[google login]', e);
      }
    } catch (e) { console.warn(e); toast('로그인 모듈을 불러오지 못했어요'); }
  }
  function accountBox() {
    const u = accUser();
    if (!accOnline()) return '<div class="xacc box"><b class="stroke-s">계정</b><p>지금은 이 기기에만 저장돼요. hankuk-in.com 에서 열면 구글 계정으로 저장할 수 있어요.</p></div>';
    if (u) return '<div class="xacc box"><b class="stroke-s">☁ ' + String(accName()).replace(/[<>&]/g, '') + '</b><p>' + String(u.email || '').replace(/[<>&]/g, '') + '<br>엽전·장비·영웅 기록이 계정에 저장되고, 다른 기기에서 로그인하면 이어서 할 수 있어요.</p><div class="row"><div class="btn b" data-act="accSave">지금 저장</div><div class="btn r" data-act="accOut">로그아웃</div></div></div>';
    return '<div class="xacc box"><b class="stroke-s">계정</b><p>로그인하지 않아도 이 기기에 저장돼요. 로그인하면 다른 기기에서도 이어서 할 수 있어요. (Anibrix·ASCEND와 같은 계정)</p>' +
      '<div class="xgoogle" data-act="gLogin"><i class="g"></i>구글로 가입·로그인</div><div class="row"><div class="btn b" data-act="eLogin" style="min-width:260px">이메일로 로그인</div></div></div>';
  }
  (function watchAcc() { let n = 0; const t = setInterval(() => { const A = window.HKAccount; if (A && A.onChange) { clearInterval(t); A.onChange(() => { try { if (accUser()) setTimeout(() => { try { rkSettle(); rkPost(true); } catch (e) {} }, 1500); } catch (e) {} try { if (accUser()) setTimeout(() => socialTick(true), 500); } catch (e) {} try { if ($('#s-lobby') && $('#s-lobby').classList.contains('on') && !$('#gacha', root)) { const m = $('#mdl', root), set = m && m.querySelector('.xacc'); renderLobby(); if (set) settingsModal(); } } catch (e) {} }); } else if (++n > 80) clearInterval(t); }, 250); })();

  (function preItems() { setTimeout(() => { const L = []; for (const s of SLOTS) for (let g = 0; g < 6; g++) L.push(s.id === 'weapon' ? 'weapon_g' + g : s.id + '_g' + g); for (const w of ['nogi', 'jochong', 'seungja']) L.push('w_' + w); for (const k in SG) L.push(SG[k].img); window.__itemImgs = L.map(n => { const i = new Image(); i.src = 'img/items/' + n + '.webp'; return i; }); }, 1500); })();
  /* ---------------- 누르기 처리 ---------------- */
  function onClick(e) {
    const t = e.target.closest('[data-act]'); if (!t) return;
    const a = t.dataset.act, v = t.dataset.v;
    switch (a) {
      case 'enter': { if (window.__kzEnterT && Date.now() - window.__kzEnterT < 2500) break; window.__kzEnterT = Date.now(); /* EG1 두 번 처리 막기 */ const go = () => { music('bgm_lobby'); tab = 'home'; renderLobby(); setTimeout(() => { if ((S.plays | 0) >= 2) { refWelcome(); socialTick(true); } /* OC2-pop 환영·소셜 팝업은 2판 뒤부터 */ try { rkSettle(); rkPost(false); } catch (e) {} try { lvFetch(false); lvSeason(); setTimeout(lvPop, 1800); } catch (e) {} /* LIVE1-enter */ }, 900); }; if (!S.seenOp && !(S.plays > 0) && (S.chap || 1) <= 1) { /* OC1-enter 첫 방문: 한 번 터치로 바로 1장 */ S.ocFirst = 1; S.dlg = S.dlg || {}; S.dlg[1] = 1; save(); startBattle(1); setTimeout(ocHand, 900); } else if (!S.seenOp) { S.seenOp = 1; S.ocFirst = 0; save(); storyOpening(go); } else go(); break; }
      case 'opening': closeModal(); storyOpening(null); break;
      case 'dlg': closeModal(); chDlg(+v, null, true); break;
      case 'gameEnd': closeModal(); gameEnding(null); break; /* META4-case */ case 'ending': closeModal(); storyCuts(END_CUTS, i => 'end' + (i + 1), null); break;
      case 'storyBook': storyBook(); break;
      case 'actCard': closeModal(); actTitleCard(+v); break;
      case 'actEndV': closeModal(); actEndCuts(+v); break;
      case 'tab': tab = v; dgrSeen(v); /*DGR1-seen*/ if (v === 'equip') { let ch = 0; for (const it of S.inv) if (it.nw) { it.nw = 0; ch = 1; } if (ch) save(); } /* RD-BADGE */ closeModal(); renderLobby(); break;
      case 'goShop': tab = 'shop'; renderLobby(); break;
      case 'buyTorch': torchHelp(); break;
      case 'buyTorchOld': modal('<h3 class="stroke">횃불</h3><p>챕터에 들어갈 때 5개를 써요. 6분마다 1개씩 차오르고 최대 30개예요.</p><div class="row"><div class="btn r" data-act="buy" data-v="torch30">옥 40으로 30개</div></div>'); break;
      case 'close': closeModal(); try { refresh(); } catch (e2) {} break;   /* 보상을 받고 닫으면 빨간 점·재화를 바로 다시 계산 */
      case 'pass': passModal(); break;
      case 'passGet': { xinit(); const row = v[0], i = +v.slice(1), lv = Math.floor(S.pass.xp / PASS_XP); if (lv <= i) break; if (row === 'f' && !S.pass.f[i]) { const [k, n] = passFree(i); give(k, n); S.pass.f[i] = 1; toast('패스 선물을 받았어요'); } else if (row === 'p' && S.pass.paid && !S.pass.p[i]) { const [k, n] = passPaid(i); give(k, n); S.pass.p[i] = 1; toast('황금 패스 선물을 받았어요'); } save(); try { refresh(); } catch (e2) {} passModal(); break; }
      case 'passBuy': payModal('pass2'); break; /*ECO1-passb*/
      case 'payBuy': payModal(v); break;
      case 'mythBuy': mythModal(v); break;
      case 'growMap': closeModal(); renderMap(); break;   /*ECO2-act*/   /*ECO1-act*/
      case 'mythPick': { const [k2, v2] = String(v).split(':'); S.mythPick = S.mythPick || {}; S.mythPick[k2] = v2; save(); mythModal(k2); break; }
      case 'monGet': monClaim(false); break;
      case 'hselPick': hselModal(v); break;
      case 'hselGo': { const [k3, id3] = String(v).split(':'), key3 = k3 === 'M' ? 'hselM' : 'hsel', c3 = COMPS.find(c => c.id === id3); if (!c3 || (S[key3] || 0) < 10 || c3.g !== (k3 === 'M' ? 6 : 4) || !S.comps[id3]) break; S[key3] -= 10; S.comps[id3].sh += 10; save(); closeModal(); toast(c3.n + ' +10'); try { refresh(); } catch (e2) {} break; }
      case 'payGo': payGo(v); break;
      case 'ach': achModal(); break;
      case 'achGet': { xinit(); const a = ACH.find(x => x.id === v); if (!a || S.ach[a.id] || a.v() < a.need) break; S.ach[a.id] = 1; give(a.r[0], a.r[1]); save(); toast('업적 보상을 받았어요'); try { refresh(); } catch (e2) {} achModal(); break; }
      case 'codex': codexModal(); break;
      case 'cdTab': cdTab = v; codexModal(); break;
      case 'cdGet': { xinit(); const x = codexItems().find(o => o.k === v); if (!x || !x.own || S.codex[cdTab][v]) break; S.codex[cdTab][v] = 1; S.jade += x.r; save(); toast('도감 보상 옥 ' + x.r); try { refresh(); } catch (e2) {} codexModal(); break; }
      case 'lvGet': lvAct(v); break; /* LIVE1-act */
      case 'event': evModal(); break;
      case 'evGet': { xinit(); if (S.ev.got >= 7 || S.ev.last === today()) break; const [k, n] = EVR[S.ev.got]; give(k, n); S.ev.got++; S.ev.last = today(); save(); toast('축제 선물을 받았어요'); evModal(); break; }
      case 'rank': rankModal(); break;
      case 'rkTab': rankModal(v); break;
      case 'mdOpen': mdOpen(); break; case 'mdGo': mdGo(v); break; case 'mdRk': rankModal(v); break; case 'mdFr': rkFr = rkFr ? 0 : 1; rankModal(); break; /*MD1-act*/
      case 'rkKill': rankKillModal(); break;
      case 'rkWho': rkWho(v); break;
      case 'rkRw': rkRwModal(); break;
      case 'lshHow': modal('<h3 class="stroke">' + TT('전설 조각', 'Legend shards') + '</h3>' + lshNote()); break;
      case 'lshEx': { if ((S.lsh || 0) < LSH_NEED) { toast(TT('전설 조각이 모자라요', 'Not enough shards')); break; } S.lsh -= LSH_NEED; S.lbox = (S.lbox || 0) + 1; save(); lboxModal(); break; }
      case 'lboxOpen': lboxModal(); break;
      case 'lboxPick': { if (!(S.lbox > 0) || !SLOTS.some(s => s.id === v)) break; S.lbox--; ITEM_SRC = '전설 조각 상자'; ITEM_CH = progCh(); const it = mkItem(v, 4); ITEM_CH = 0; ITEM_SRC = ''; it.q = Math.round(85 + Math.random() * 15); S.inv.push(it); RARE_HIT = 4; rareShow(it); save(); closeModal(); refresh(); break; }
      case 'rkLogin': try { window.HKAccount && window.HKAccount.openLogin && window.HKAccount.openLogin(); } catch (e) {} break;
      case 'friend': friendModal(); break;
      case 'frAdd': case 'frOk': case 'frNo': case 'frGift': case 'frTake': case 'frBeg': frAct(a, v); break;
      case 'frInvite': shareInvite(); break;
      case 'gTab': case 'gFind': case 'gEmb': case 'gMake': case 'gJoin': case 'gAtt': case 'gAttGet': case 'gKick': case 'gLeave': gAct(a, v); break;
      case 'gLogin': googleLogin(); break;
      case 'eLogin': try { window.HKAccount.openLogin(); } catch (e) {} break;
      case 'accOut': try { if (confirm('로그아웃할까요? 이 기기 저장은 그대로 남아요.')) window.HKAccount.logout(); } catch (e) {} closeModal(); break;
      case 'accSave': try { save(); window.HKAccount.saveNow(); toast('계정에 저장했어요'); } catch (e) {} break;
      case 'acc': settingsModal(); break;
      case 'guild': guildModal(); break;
      case 'mode': { const p = v.split(':'); S.nextMode = p[0]; S.modeCh = +p[1]; startBattle(+p[1]); break; }
      case 'chap': { const LB = lobSel(); S.sel = Math.max(1, Math.min(LB.P, S.sel + (+v))); refresh(); break; }   /* UG1-chap */
      case 'map': renderMap(); break;
      case 'lobby': renderLobby(); break;
      case 'actPick': { const OA = [3, 4, 5, 6, 7, 8, 9, 10].filter(actOpen); if (!isA3() || OA.length < 2) { S.mapNM = false; S.mapA3 = true; S.mapAct = +v; save(); renderMap(); maybeActCard(+v); break; } modal('<h3 class="stroke">' + TT('막 고르기', 'Choose an act') + '</h3>' + OA.map(N => '<div class="row"><div class="btn ' + (N === curAct() ? 'y' : 'b') + '" data-act="actGo" data-v="' + N + '" style="width:100%">' + actTT(N) + '</div></div>').join('')); break; }
      case 'actGo': closeModal(); S.mapNM = false; S.mapA3 = true; S.mapAct = +v; save(); renderMap(); maybeActCard(+v); break;
      case 'mapNM': S.mapNM = v === '1'; S.mapA3 = +v >= 3; S.mapAct = +v >= 3 ? +v : 0; save(); renderMap(); maybeActCard(+v >= 3 ? +v : v === '1' ? 2 : 0); break;
      case 'node': { const n = +v; if (n > (isA3() ? actSt(curAct()).chap : isNM() ? S.nm.chap : S.chap)) { toast('앞 챕터를 먼저 깨야 해요'); break; } S.sel = n; S.selM = lobMode(); /* UG1-node */ save(); chapModal(n); break; }
      case 'chest': e.stopPropagation(); S.chest[v] = 1; S.jade += 50; S.stone += 5; save(); toast('보상 상자: 옥 50, 신력석 5'); renderMap(); break;
      case 'start': startBattle(S.sel); break;
      case 'go': startBattle(+v); break;
      case 'patrol': patrolModal(); break;
      case 'patrolGet': { const p = patrol(); S.gold += p.gold; S.stone += p.stone; S.jade += p.jade; const up = addExp(p.exp); S.patrolT = now(); closeModal(); toast('엽전 ' + fmt(p.gold) + ' 받았어요' + (up ? ' · 레벨 올라감!' : '')); refresh(); break; }
      case 'patrolFast': { if (S.torch < 5) { toast('횃불이 모자라요'); break; } S.torch -= 5; const c = Math.max(1, S.chap); S.gold += 480 * c; S.stone += 3; addExp(80 * c); closeModal(); toast('빠른 순찰: 엽전 ' + fmt(480 * c)); refresh(); break; }
      case 'att': attModal(); break;
      case 'attGet': { const R = attModal.R, k = S.att % 7, [i, val] = R[k]; if (i === 'coin') S.gold += val; else if (i === 'jade') S.jade += val; else S.stone += val; S.att++; S.attDay = today(); if (k === 6) { S.lsh = (S.lsh || 0) + 10; setTimeout(() => toast('전설 조각 +10'), 600); } if (S.att === 2 && !S.hook1) { S.hook1 = 1; ITEM_SRC = '출석 2일째 선물'; ITEM_CH = progCh(); const hw = mkItem('weapon', 4); ITEM_CH = 0; ITEM_SRC = ''; hw.q = 85; S.inv.push(hw); } save();   /*ECO1-att 7일째 조각 10, 첫 전설 출석 2일째 확정*/ closeModal(); toast(k + 1 + '일째 출석 보상을 받았어요'); refresh(); break; }
      case 'quest': questModal(); break;
      case 'achAll': { xinit(); const L = achReady(); for (const a of L) { S.ach[a.id] = 1; give(a.r[0], a.r[1]); } save(); toast('업적 보상 ' + L.length + '개를 받았어요'); try { refresh(); } catch (e2) {} achModal(); break; }
      case 'passAll': { xinit(); const L = passReady(); for (const k of L) { const i = +k.slice(1); if (k[0] === 'f') { const [a, b] = passFree(i); give(a, b); S.pass.f[i] = 1; } else { const [a, b] = passPaid(i); give(a, b); S.pass.p[i] = 1; } } save(); toast('패스 선물 ' + L.length + '개를 받았어요'); try { refresh(); } catch (e2) {} passModal(); break; }
      case 'cdAll': { xinit(); const L = cdReady(); let j = 0; for (const [t, x] of L) { S.codex[t][x.k] = 1; j += x.r; } S.jade += j; save(); toast('도감 보상 옥 ' + fmt(j)); try { refresh(); } catch (e2) {} codexModal(); break; }
      case 'qAll': { const L = qReady(); S.quests.got = S.quests.got || {}; let j = 0; for (const q of L) { S.quests.got[q.id] = 1; j += q.r; } S.jade += j; S.stone += 5 * L.length; qShard(); save(); toast('임무 보상 옥 ' + fmt(j)); try { refresh(); } catch (e2) {} questModal(); break; }
      case 'qGet': { const q = QUESTS.find(x => x.id === v); S.quests.got = S.quests.got || {}; S.quests.got[v] = 1; S.jade += q.r; S.stone += 5; qShard(); save(); questModal(); refresh(); break; }
      case 'mailbox': mailModal(); break;
      case 'mailGet': S.mail = true; S.jade += 500; S.gold += 5000; S.stone += 30; closeModal(); toast('첫 선물을 받았어요'); refresh(); break;
      case 'settings': settingsModal(); break;
      case 'exitApp': kzExitAsk(); break; case 'exitYes': closeModal(); kzExitApp(); break; /*SM1-acts 게임 종료 확인*/
      case 'coupon': couponModal(); break;
      case 'runlog': runLogModal('me'); break;
      case 'runlogAll': runLogModal('all'); break;
      case 'runlogDl': runLogDownload(); break;
      case 'starter': rdMark('st'); starterModal(); break;
      case 'mbow': mbowModal(false); break;
      case 'cpnUse': useCoupon(); break;
      case 'dg': rdMark('dg'); dgModal(); break;
      case 'dgrGo': dgrGo(v); break; /*DGR1-go*/ case 'dgNew': dgNew(); break;
      case 'dgKey': { const d = dgSt(); if (d.buyDay !== today()) { d.buyDay = today(); d.buyN = 0; } if ((d.buyN || 0) >= 2) { toast(TT('오늘은 더 살 수 없어요', 'Daily limit reached')); break; } if (v === 't') { tickTorch(); if (S.torch < 30) { toast(TT('횃불이 모자라요', 'Not enough torches')); break; } S.torch -= 30; } else { if (S.jade < 50) { toast(TT('옥이 모자라요', 'Not enough jade')); break; } S.jade -= 50; } d.keys = (d.keys || 0) + 1; d.buyN = (d.buyN || 0) + 1; save(); refresh(); toast(TT('탐험 열쇠 +1', 'Cave key +1')); dgModal(); break; } /*DG2-keyact*/
      case 'dgGo': dgGo(+v); break;
      case 'dgQuit': closeModal(); dgFinish(false); break;
      case 'dgRel': dgGain(v); closeModal(); dgAfterRoom(TT('유물 획득', 'Relic gained')); break;
      case 'dgShrine': { const run = dgSt().run; if (run) { if (v === 'heal') run.hpF = Math.min(1, run.hpF + 0.4); else { const c = dgRandRel(run, 1)[0]; if (c) dgGain(c.id); } } closeModal(); dgAfterRoom(); break; }
      case 'dgBuy': { const run = dgSt().run, [id, p] = String(v).split(':'); if (run && run.coin >= +p) { run.coin -= +p; dgGain(id); closeModal(); dgAfterRoom(TT('유물 구입', 'Relic bought')); } break; }
      case 'dgSkip': closeModal(); dgAfterRoom(); break;
      case 'dgEv': { const run = dgSt().run, E = dgGo.ev, o = E && E[2][+v] && E[2][+v][2]; if (run && o) { if (o.hp) run.hpF = Math.max(0.1, Math.min(1, run.hpF + o.hp)); if (o.gold) run.coin += o.gold; if (o.stone) run.loot.stone += o.stone; if (o.relic) { const c = dgRandRel(run, 1)[0]; if (c) dgGain(c.id); } if (o.gamble) { if (Math.random() < 0.5) { const c = dgRandRel(run, 1)[0]; if (c) dgGain(c.id); toast(TT('이겼다! 유물 획득', 'Won! Relic gained')); } else { run.hpF = Math.max(0.1, run.hpF - 0.2); toast(TT('졌다… 체력 −20%', 'Lost… HP −20%')); } } } closeModal(); dgAfterRoom(); break; }
      case 'skset': skSetModal(); break;
      case 'kiunUp': { S.kiunLv = S.kiunLv || {}; const lv = S.kiunLv[v] || 1, cost = 3000 * lv, st = 2 * lv; if (lv >= 5) break; if (S.gold < cost || S.stone < st) { toast(TT('엽전이나 신력석이 모자라요', 'Not enough coins or stones')); break; } S.gold -= cost; S.stone -= st; S.kiunLv[v] = lv + 1; save(); toast(TT('기운 숙련 Lv', 'Mastery Lv') + (lv + 1)); refresh(); break; }
      case 'skTog': { const L = skSet(), i = L.indexOf(v); if (i >= 0) L.splice(i, 1); else if (L.length < 8) L.push(v); else { toast(TT('8개까지 고를 수 있어요', 'Up to 8')); break; } try { localStorage.setItem('kz_skset', JSON.stringify(L)); } catch (e) {} skSetModal(); break; }
      case 'skAuto': try { localStorage.removeItem('kz_skset'); } catch (e) {} skSetModal(); break;
      case 'skDone': { const L = skSet(); if (L.length && L.length < 4) { toast(TT('4개 이상 고르거나 자동으로 두세요', 'Pick at least 4, or Auto')); break; } closeModal(); chapModal(window.__lastChap || S.sel); break; }
      case 'toggleVib': { const off = localStorage.getItem('kz_vib') === '0'; localStorage.setItem('kz_vib', off ? '1' : '0'); if (off && navigator.vibrate) navigator.vibrate(40); settingsModal(); break; }
      case 'toggleCutin': try { localStorage.setItem('kz_cutin_off', localStorage.getItem('kz_cutin_off') === '1' ? '0' : '1'); } catch (e) {} settingsModal(); break;
      case 'toggleMusic': S.music = !S.music; save(); if (S.music) music('bgm_lobby'); else stopMusic(); settingsModal(); break;
      /*MUS1-act 옛 음악 켜기/끄기 · 음악 크레딧 창*/ case 'toggleMusOld': { try { localStorage.setItem('kz_musold', localStorage.getItem('kz_musold') === '1' ? '0' : '1'); } catch (e) {} try { if (window.KZMUSRE) KZMUSRE(); } catch (e) {} settingsModal(); break; }
      case 'musCred': { const E = !!window.IS_EN; xsOpen('<div class="xs-hd"><div class="xs-bk" data-act="settings">' + XS_CHK + '</div><h3>' + (E ? 'Music credits' : '음악 크레딧') + '</h3></div><div class="xs-bd"><div class="xs-h">' + (E ? 'Battle music' : '전투 음악') + '</div>' + '<div class="xs-r"><div class="xs-l">' + (E ? 'Day' : '낮') + '<small style="white-space:normal">Atlas • North Korea</small></div><div class="xs-v"><small>Vadim_Makes_Sound · Pixabay</small></div></div>' + '<div class="xs-r"><div class="xs-l">' + (E ? 'Night' : '밤') + '<small style="white-space:normal">Atlas • South Korea</small></div><div class="xs-v"><small>Vadim_Makes_Sound · Pixabay</small></div></div>' + '<div class="xs-r"><div class="xs-l">' + (E ? 'Night (ch.6+)' : '밤(6장~)') + '<small style="white-space:normal">Korean-inspired cinematic action</small></div><div class="xs-v"><small>RibhavAgrawal · Pixabay</small></div></div>' + '<div class="xs-r"><div class="xs-l">' + (E ? 'Boss' : '우두머리') + '<small style="white-space:normal">Primitive battle groove with rhythmic Taiko drums, handclaps</small></div><div class="xs-v"><small>DesiFreeMusic · Pixabay</small></div></div>' + '<div class="xs-r"><div class="xs-l">' + (E ? 'Nemesis' : '역신') + '<small style="white-space:normal">Dramatic Asian Cinematic Trailer</small></div><div class="xs-v"><small>alexrockbeat · Pixabay</small></div></div>' + '<div class="xs-ft">' + (E ? 'Pixabay Content License' : 'Pixabay 콘텐츠 라이선스') + ' · <a href="https://pixabay.com/service/license-summary/" target="_blank" rel="noopener">pixabay.com</a><br>' + (E ? 'Classic music, title and lobby: original (Suno)' : '옛 음악·첫 화면·로비 음악: 자체 제작(Suno)') + '</div></div>'); break; }
      case 'reset': if (confirm('저장을 모두 지우고 처음부터 할까요?')) { localStorage.removeItem(KEY); load(); closeModal(); tab = 'home'; renderLobby(); } break;
      case 'profile': { const st = stats(); modal('<h3 class="stroke">처용</h3>' + (S.title ? '<p style="text-align:center;color:#ff7a6a;font-size:var(--fs-sub)">〈' + S.title + '〉</p>' : '') + '<p>레벨 ' + S.lv + ' (경험 ' + S.exp + '/' + needExp(S.lv) + ')</p><p>공격력 ' + fmt(st.atk) + ' · 체력 ' + fmt(st.hp) + ' · 전투력 ' + fmt(st.power) + '</p><p>깬 챕터 ' + (S.chap - 1) + ' · 도전 ' + S.plays + '번</p>' +
        '<div class="row"><div class="btn b" data-act="settings">설정</div><div class="btn p" data-act="coupon">쿠폰 입력</div></div>'); break; }
      case 'item': IUP = false; itemModal(+v); break;
      case 'itemUpTog': IUP = !IUP; itemModal(+v); break;
      case 'equip': { const it = byUid(+v); S.equip[it.slot] = it.uid; it.nw = 0; closeModal(); refresh(); toast(itemName(it) + ' 착용'); break; }
      case 'unequip': { const it = byUid(+v); if (it && S.equip[it.slot] === it.uid) { delete S.equip[it.slot]; closeModal(); refresh(); toast(itemName(it) + ' 해제'); } break; }
      case 'swap': closeModal(); eqF = v; eqBig = true; renderLobby(); toast('바꿀 장비를 눌러 착용해요'); break;
      case 'lock': { const it = byUid(+v); if (it) { it.lk = !it.lk; save(); itemModal(+v); renderLobby(); } break; }
      case 'itemUp10': { const it = byUid(+v); if (it) { upItem(it, 10); itemModal(+v); renderLobby(); } break; }
      case 'itemUpMax': { const it = byUid(+v); if (it) { upItem(it, 999); itemModal(+v); renderLobby(); } break; }
      case 'eqF': eqF = v; renderLobby(); break;
      case 'eqSort': eqSortK = ({ g: 'lv', lv: 'new', new: 'g' })[eqSortK]; renderLobby(); break;
      case 'eqBig': eqBig = !eqBig; renderLobby(); break;
      case 'bulkSalv': bulkSalvModal(); break;
      case 'bsTog': eqx(); S.bsG[+v] = S.bsG[+v] ? 0 : 1; save(); bulkSalvModal(); break;
      case 'bulkGo': { eqx(); const L = bsList(); let gold = 0, ore = 0, ls = 0; for (const it of L) { const sv = salvVal(it); gold += sv.gold; ore += sv.ore; ls += LSH_SV[it.g] || 0; } S.inv = S.inv.filter(i => !L.includes(i)); S.gold += gold; S.ore += ore; if (ls) S.lsh = (S.lsh || 0) + ls; save(); closeModal(); refresh(); toast(L.length + '개 분해 · 엽전 ' + fmt(gold) + ' · 정련석 ' + fmt(ore) + (ls ? ' · ' + TT('전설 조각 +', 'Legend shards +') + ls : '')); break; }
      case 'itemUp': { const it = byUid(+v); if (it) { upItem(it, 1); itemModal(+v); renderLobby(); } break; }
      case 'autoEq': for (const s of SLOTS) { let best = byUid(S.equip[s.id]), bp = best ? stats().power : -1; for (const i of S.inv.filter(i => i.slot === s.id)) { const p = powerWith(i).power; if (p > bp) { bp = p; best = i; } } if (best) S.equip[s.id] = best.uid; } refresh(); toast('가장 좋은 장비를 입었어요'); break;
      case 'merge': { let made = 0; ITEM_SRC = '승급(합성)';
        const free = it => !Object.values(S.equip).includes(it.uid);
        for (const s of SLOTS) for (let g = 0; g < 7; g++) {
          if (g + 1 > maxG(progCh()) && g < 6) continue;   /* 승급도 그 장 문을 넘지 않음 */
          if (g < 4) { const keys = {}; for (const it of S.inv) if (it.slot === s.id && it.g === g && !it.sg && free(it)) { const k = (it.w || '') + (it.set || ''); (keys[k] = keys[k] || []).push(it); }
            for (const k in keys) { const pool = keys[k], mN = g === 3 ? 5 : 3; /*ECO1-merge 영웅→전설 5개*/ while (pool.length >= mN) { const use = pool.splice(0, mN); S.inv = S.inv.filter(i => !use.includes(i)); const n = mkItem(s.id, g + 1, use[0].w); n.set = use[0].set || n.set; n.lv = Math.max(...use.map(u => u.lv)); S.inv.push(n); made++; } } }
          else { let tgt; while ((tgt = S.inv.filter(i => i.slot === s.id && i.g === g && (g < 6 || (i.s || 0) < STAR_MAX(g))).sort((a, b) => (b.s || 0) - (a.s || 0) || b.lv - a.lv)[0])) { const fod = S.inv.filter(i => i !== tgt && i.slot === s.id && i.g === g && free(i) && !i.sg && (i.s || 0) === 0).slice(0, 2); if (fod.length < 2) break; S.inv = S.inv.filter(i => !fod.includes(i)); if ((tgt.s || 0) < STAR_MAX(g)) tgt.s = (tgt.s || 0) + 1; else { tgt.g = g + 1; tgt.s = 0; } made++; if (g === 6 && tgt.s >= STAR_MAX(6)) break; } }
        }
        ITEM_SRC = ''; refresh(); toast(made ? '승급 ' + made + '번 성공!' : '승급할 장비가 없어요'); break; }
      case 'salvage': { eqx(); const it = byUid(+v); if (!it || isEq(it) || it.lk) break; const sv = salvVal(it), ls = LSH_SV[it.g] || 0; S.ore += sv.ore; S.gold += sv.gold; if (ls) S.lsh = (S.lsh || 0) + ls; S.inv = S.inv.filter(i => i !== it); save(); closeModal(); refresh(); toast('분해: 엽전 ' + fmt(sv.gold) + ' · 정련석 ' + sv.ore + (ls ? ' · ' + TT('전설 조각 +', 'Legend shards +') + ls : '')); break; }
      case 'comp': selComp = v; infoFold = false; renderLobby(); break;
      case 'infoFold': infoFold = v === '1'; renderLobby(); break;
      case 'team': { const i = S.team.indexOf(v); if (i >= 0) S.team.splice(i, 1); else { if (S.team.length >= 2) S.team.shift(); S.team.push(v); } refresh(); break; }
      case 'unteam': S.team = S.team.filter(x => x !== v); refresh(); break;
      case 'hsk': case 'hul': { const c = S.comps[v], key = a === 'hsk' ? 'skl' : 'ull', l = c[key] || 1, cc = hsCost(l, COMP[v].g || 0); if (!c.own || l >= 5 || S.gold < cc.gold || c.sh < cc.sh) break; S.gold -= cc.gold; c.sh -= cc.sh; c[key] = l + 1; save(); refresh(); toast(COMP[v].n + (a === 'hsk' ? (window.IS_EN ? ' skill Lv' : ' 고유 기술 Lv') : (window.IS_EN ? ' ultimate Lv' : ' 궁극기 Lv')) + (l + 1)); break; }
      case 'compUp': { const c = S.comps[v], lc = 300 * c.lv * (COMP[v].g + 1); if (S.gold < lc || c.lv >= c.star * 10) break; S.gold -= lc; c.lv++; refresh(); toast(COMP[v].n + ' 레벨 ' + c.lv); break; }
      case 'compStar': { const c = S.comps[v], sc = c.star * 10; if (c.sh < sc || c.star >= 5) break; c.sh -= sc; c.star++; refresh(); toast(COMP[v].n + ' 별 ' + c.star + '개!'); break; }
      case 'compUnlock': { const c = S.comps[v]; if (c.sh < 10) break; c.sh -= 10; c.own = true; refresh(); toast(COMP[v].n + '이(가) 함께해요!'); break; }
      case 'pwTab': S._pwTab = v; refresh(); break;
      case 'skUp': { const lv = S.skills[v] || 1, cost = lv * 15, gc = lv * 400; if (S.stone < cost || S.gold < gc || lv >= 5) break; S.stone -= cost; S.gold -= gc; S.skills[v] = lv + 1; refresh(); break; }
      case 'skins': skinModal(); break;
      case 'mounts': mountModal(); break;
      case 'mountOn': if (mOwn(v)) { S.mount = v; save(); toast('탈것에 올랐어요'); mountModal(); refresh(); } break;
      case 'mountOff': S.mount = null; save(); mountModal(); refresh(); break;
      case 'mountBuy': { const m = MOUNTS.find(x => x.id === v); if (!m || mOwn(v)) break; if (S.jade < m.price) { toast('옥이 모자라요'); break; } S.jade -= m.price; S.mounts = S.mounts || {}; S.mounts[v] = 1; S.mount = v; save(); toast(m.n + '을(를) 얻었어요!'); mountModal(); refresh(); break; }
      case 'wb': rdMark('wb'); wbModal(); break;
      case 'wbGo': closeModal(); wbGo(v); break;
      case 'ar': rdMark('ar'); arModal(); break;
      case 'arGo': closeModal(); arGo(+v); break;
      case 'arRe': { arDay().foes = null; save(); arModal(); break; }
      case 'evTab': evModal(v); break;
      case 'raceGet': raceGet(+v); break;
      case 'gbGet': { const s = wbDay(), i = +v; s.gGot = s.gGot || {}; if (s.gGot[i]) break; const [, kk, vv] = GB_STAGE[i]; give(kk, vv); s.gGot[i] = 1; save(); toast('문파 보스 단계 보상!'); refresh(); guildModal(); break; }
      case 'skinBuy': { const s = SKINS.find(x => x.id === v); if (!s || skinOwn(v)) break; if (S.jade < s.price) { toast('옥이 모자라요'); break; } S.jade -= s.price; S.skins = S.skins || {}; S.skins[v] = 1; S.skin = v; save(); toast(s.n + ' 의상을 얻었어요!'); if ($('#mdl', root)) skinModal(); refresh(); break; }
      case 'skinWear': if (skinOwn(v)) { S.skin = v; save(); toast('의상을 바꿨어요'); if ($('#mdl', root)) skinModal(); refresh(); } break;
      case 'buyLeg': { if (S.legWk === LWK()) { toast('이번 주 전설 무기는 이미 샀어요'); break; } if (!legWeek().includes(v)) break; if (S.jade < LEG_PRICE) { toast('옥이 모자라요'); break; } S.jade -= LEG_PRICE; S.legWk = LWK(); ITEM_SRC = '전설 무기 상점(확정)'; ITEM_CH = progCh(); const it = mkItem('weapon', 4, v); ITEM_CH = 0; ITEM_SRC = ''; it.q = Math.round(90 + Math.random() * 15); if (!it.uq || !it.uq.length) it.uq = [rnd(Object.keys(UQ))]; S.inv.push(it); RARE_HIT = 4; rareShow(it); save(); refresh(); break; }
      case 'buy': {
        if (v === 'freeGold') { if (S.freeGold === today()) break; S.freeGold = today(); S.gold += 500; toast('엽전 500'); }
        else if (v === 'gold3k') { if (S.jade < 50) { toast('옥이 부족해요'); break; } S.jade -= 50; S.gold += 5000; toast('엽전 5,000'); }
        else if (v === 'stone20') { if (S.jade < 80) { toast('옥이 부족해요'); break; } S.jade -= 80; S.stone += 20; toast('신력석 20'); }
        else if (v === 'torch30') { if (S.jade < 40) { toast('옥이 부족해요'); break; } S.jade -= 40; S.torch = Math.min(99, S.torch + 30); toast('횃불 30'); closeModal(); }
        else if (v === 'starterPk') { starterModal(); break; }
        else if (/^j\d+$/.test(v) || v === 'jade300' || v === 'jade1k') { payModal(v); break; }   /*ECO1-buy*/
        else if (v === 'lsh10') { if (S.lshShop === LSH_WK()) { toast('이번 2주 교환은 이미 했어요'); break; } if (S.jade < 2000) { toast('옥이 부족해요'); break; } S.jade -= 2000; S.lshShop = LSH_WK(); S.lsh = (S.lsh || 0) + 10; save(); toast('전설 조각 +10'); }   /* 유료 상품: 결제가 붙기 전에는 지급하지 않는다 */
        refresh(); if ($('#s-map').classList.contains('on')) renderMap(); break;
      }
      case 'prob': probModal(v); break;
      case 'gacha': doGacha(v); break;
      case 'gclose': { const g = $('#gacha', root); if (g) g.remove(); refresh(); break; }
      case 'adx2': { if (!lastRw || lastRw.dbl || qwDblLeft() <= 0) break; lastRw.dbl = true; S.dblN = (S.dblN | 0) + 1; /*QW1-x2b 하루 10번*/ S.gold += lastRw.gold; S.stone += lastRw.stone; save(); $('#rewl').innerHTML = rewHtml(lastRw); t.classList.add('dis'); try { const b2 = (t.closest && t.closest('#adx2')) || t, sm = b2.querySelector('small'); if (sm) sm.textContent = qwDblLeft() + '/' + QW_DBL_MAX; } catch (e) {} /* PERF2-qw 누른 그 화면에서 남은 횟수 바로 줄임 */ toast('보상이 2배가 됐어요'); break; }
      case 'retryGo': tab = 'home'; renderLobby(); startBattle(+v); break;   /* RT3 */
      case 'rok': { const rvA0 = S.rvAt, enP = S.endPend; /* META4-rok 게임 엔딩이 이어지면 앱 리뷰 요청은 엔딩 뒤로, 별점 창은 건너뜀 */ if (!enP) qwRvFire(); /*QW1-rvf*/ const wR = window.__kzWinR && S.rvAt === rvA0 && !S.opPend && !enP; window.__kzWinR = 0; if (wR) setTimeout(() => { try { window.KZASK && KZASK.after && KZASK.after(); } catch (e) {} }, 700); } /* META2-rok 별점 창(FB1): 이긴 판 확인 직후에만, 그 판에 앱 리뷰 요청(QW1)이 나갔거나 첫 판 이야기가 이어지면 안 띄움 */ tab = 'home'; renderLobby(); S.growPend = 0; S.mbowPend = 0; /*MD2-mbow*/ /*ECO2-rok*/ /* META1-rok 결과 '확인' → 로비 그대로(예전: 0.5초 뒤 '이렇게 강해지세요' 창 + 그 바로 아래 '상점' 글자 → 이어 누르면 상점으로 감). 강해지는 방법은 결과 화면 안에 */ if (S.opPend) { S.opPend = 0; S.seenOp = 1; save(); try { storyOpening(() => { tab = 'home'; renderLobby(); }); } catch (e) {} } if (S.endPend) { S.endPend = 0; save(); setTimeout(() => { try { gameEnding(() => { try { qwRvFire(); } catch (e) {} }); } catch (e) { console.warn(e); } }, 300); } /* META4-go */ break;   /* BF3 */
    }
  }

  /* ---------------- 시작 ---------------- */
  function boot() {
    load(); dailyReset(); build();
    try { if (window.JZB && window.JZB.hide) window.JZB.hide(); else { const st = document.getElementById('stage'); if (st) st.style.visibility = 'hidden'; } } catch (e) {}
    renderTitle();
    // 시간 표시 갱신(횃불 타이머, 순찰 막대)
    setInterval(() => {
      if (!$('#s-lobby').classList.contains('on') || $('#mdl', root) || $('#gacha', root)) return;
      tickTorch(); const tv = $('#torchv'), tt = $('#torcht');
      if (tv) tv.textContent = S.torch + '/' + TORCH_MAX;
      if (tt) { const r = TORCH_SEC - Math.floor((now() - S.torchT) / 1000) % TORCH_SEC; tt.textContent = S.torch >= TORCH_MAX ? '가득' : String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0'); }
    }, 1000);
    // 첫 화면 음악은 첫 터치 때 (브라우저 규칙)
    const first = () => { if ($('#s-title').classList.contains('on')) music('bgm_title'); removeEventListener('pointerdown', first, true); };
    addEventListener('pointerdown', first, true);
    window.JZMeta = { testChap: n => chapModal(n), show: () => { meta.classList.remove('off'); renderLobby(); }, onEnd, save: () => S, reset: () => { localStorage.removeItem(KEY); load(); } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* UI3-dom 화면 글자 속 이모지 → 그린 아이콘 <i class="kzic">(img/ui2/ic_sheet.webp 한 장 묶음). 번역(i18n) 다음에 돌고, 새로 붙는 글자만 봄. 입력칸·선택 목록·계정 창은 그대로 */
(function () {
  'use strict';
  const MAP = {"🔥":0,"⚡":1,"💧":2,"☀":3,"⚔":4,"🌀":5,"☾":6,"🌿":7,"🔒":8,"🔓":9,"📜":10,"☁":11,"🙏":12,"✨":13,"👹":14,"💀":15,"🎁":16,"⛩":17,"🏮":18,"❓":19,"🎬":20,"💬":21,"💡":22,"📌":23,"🛡":24,"⚠":25,"👆":26,"👇":27,"❄":2}, RE = new RegExp("(🔥|💧|🌀|🌿|🔒|🔓|📜|🙏|👹|💀|🎁|🏮|🎬|💬|💡|📌|🛡|👆|👇|⚡|☀|⚔|☾|☁|✨|⛩|❓|⚠|❄)\\uFE0F?"), RG = new RegExp("(🔥|💧|🌀|🌿|🔒|🔓|📜|🙏|👹|💀|🎁|🏮|🎬|💬|💡|📌|🛡|👆|👇|⚡|☀|⚔|☾|☁|✨|⛩|❓|⚠|❄)\\uFE0F?", 'g'), Q = /[\u2600-\u27BF]|\uD83C|\uD83D/;
  const pos = i => ((i % 7) * 100 / 6).toFixed(3) + '% ' + (Math.floor(i / 7) * 100 / 3).toFixed(3) + '%';
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, SELECT: 1, TITLE: 1, CANVAS: 1 };
  const bad = e => { for (let p = e; p && p.nodeType === 1; p = p.parentElement) { if (SKIP[p.tagName] || p.isContentEditable || p.id === 'kzLangMenu' || (typeof p.className === 'string' && p.className.indexOf('hkacc') >= 0) || p.namespaceURI !== 'http://www.w3.org/1999/xhtml') return true; } return false; };
  function one(t) { const v = t.data; if (!v || !Q.test(v) || !RE.test(v)) return; const pe = t.parentElement; if (!pe || bad(pe)) return;
    if (pe.classList.contains('kzic')) { const m = RE.exec(v); if (m) pe.style.backgroundPosition = pos(MAP[m[1]]); t.remove(); return; } /* 코드가 아이콘 칸의 글자를 바꾼 경우(👆↔👇) */
    const fr = document.createDocumentFragment(); let l = 0; RG.lastIndex = 0; let m;
    while ((m = RG.exec(v))) { if (m.index > l) fr.appendChild(document.createTextNode(v.slice(l, m.index))); const i = document.createElement('i'); i.className = 'kzic'; i.setAttribute('aria-hidden', 'true'); i.style.backgroundPosition = pos(MAP[m[1]]); fr.appendChild(i); l = m.index + m[0].length; }
    if (l < v.length) fr.appendChild(document.createTextNode(v.slice(l))); t.parentNode.replaceChild(fr, t); }
  function conv(n) { if (!n) return; if (n.nodeType === 3) return one(n); if (n.nodeType !== 1 || SKIP[n.tagName]) return; if (!Q.test(n.textContent || '')) return; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), L = []; let t; while ((t = w.nextNode())) if (Q.test(t.data)) L.push(t); for (const x of L) one(x); }
  window.KZicConv = conv;
  function start() { try { conv(document.body); new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') conv(m.target); else for (const a of m.addedNodes) conv(a); } }).observe(document.body, { subtree: true, childList: true, characterData: true }); } catch (e) { console.warn('UI3-dom', e); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(start, 0)); else setTimeout(start, 0);
})();
/* UI3-dom-end */
