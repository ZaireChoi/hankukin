/* ASCEND v5.09 — Google Play 결제 (사용자 12-02: "지금 Google Play 결제를 붙여")
   게임의 구매 단추들은 이미 window.ASCEND_PAY.buy(상품키, 가격) → Promise<지급할지> 를 부른다(불사조, 크리스탈 100, 스타트팩, 드론 상자, 스킨 5종).
   · 앱(TWA, com.hankukin.ascend): Digital Goods API + Payment Request 로 구글 결제창 → 서버(/api/ascpay/play-verify)가 구글에 확인·소모 →
     영수증 주문번호를 기록(같은 주문은 한 번만 지급) → true 를 돌려주면 단추 쪽 코드가 지급한다.
   · 확인 전에 앱이 꺼지거나 인터넷이 끊기면: 다음 실행 때 보류 목록과 구글에 남은 미소모 구매를 다시 확인해 여기서 직접 지급한다.
   · 웹: 결제는 앱에서만. 안내 창과 플레이 스토어 연결을 보여 준다(관리자 계정은 예전처럼 시험 지급).
   · 결제 전 확인 창: 구글 가격, 디지털 상품 즉시 지급, 7일 안 쓰지 않은 상품 청약 철회 안내. */
(function () {
  'use strict';
  if (window.ASCEND_PAY) return;
  var PKG = 'com.hankukin.ascend', SKU = function (k) { return 'asc_' + k; }, ITEM = function (sku) { return String(sku || '').replace(/^asc_/, ''); };
  var STORE = 'https://play.google.com/store/apps/details?id=' + PKG;
  var KO = function () { try { return typeof LANG === 'undefined' || LANG === 'ko'; } catch (e) { return true; } };
  var L2 = function (ko, en) { return KO() ? ko : en; };
  var R = function () { try { return window.__rpgF && window.__rpgF.R(); } catch (e) { return null; } };
  var save = function () { try { saveP(); } catch (e) { } };
  var say = function (t) { try { toast(t); } catch (e) { try { console.log(t); } catch (er) { } } };
  var NAMES = { phoenix: ['불사조 기체', 'Phoenix frame'], gem100: ['크리스탈 100', '100 crystals'], starter: ['스타트팩', 'Starter pack'], drone: ['드론 보급 상자', 'Drone supply crate'] };
  var nm = function (k) { var n = NAMES[k]; if (n) return L2(n[0], n[1]); if (/^skin_/.test(k)) return L2('스킨', 'Skin') + ' · ' + k.slice(5); return k; };
  var isApp = function () {
    try { if (/[?&]src=app\b/.test(location.search) || /^android-app:\/\//.test(document.referrer || '')) sessionStorage.setItem('asc_app', '1'); return sessionStorage.getItem('asc_app') === '1'; } catch (e) { return /[?&]src=app\b/.test(location.search); }
  };
  isApp();
  var canPlay = function () { return isApp() && ('getDigitalGoodsService' in window) && !!window.PaymentRequest; };
  // claimed order numbers live in the save (follow the account) and in this device
  var claimed = function (id) { var r = R(); var a = (r && r.payClaims) || []; if (a.indexOf(id) >= 0) return true; try { return JSON.parse(localStorage.getItem('asc_pay_claims') || '[]').indexOf(id) >= 0; } catch (e) { return false; } };
  var claim = function (rc) { var r = R(); if (r) { r.payClaims = (r.payClaims || []).concat([rc.orderId]).slice(-200); r.payLog = (r.payLog || []).concat([{ o: rc.orderId, i: rc.item, a: rc.amount, t: rc.at }]).slice(-100); } try { var a = JSON.parse(localStorage.getItem('asc_pay_claims') || '[]'); a.push(rc.orderId); localStorage.setItem('asc_pay_claims', JSON.stringify(a.slice(-200))); } catch (e) { } save(); };
  var pend = function (fn) { var a = []; try { a = JSON.parse(localStorage.getItem('asc_play_pend') || '[]'); } catch (e) { } if (fn) { a = fn(a) || a; try { localStorage.setItem('asc_play_pend', JSON.stringify(a.slice(-10))); } catch (e) { } } return a; };
  // grants used only when a purchase is recovered on a later launch (the buy buttons grant on their own otherwise)
  var GRANT = {
    phoenix: function () { return window.__phxGrant ? window.__phxGrant() : false; },
    gem100: function () { var r = R(); if (!r) return false; r.gem = (r.gem || 0) + 100; return true; },
    starter: function () { try { return typeof starterGrant === 'function' ? starterGrant() : false; } catch (e) { return false; } },
    drone: function () { var r = R(); if (!r || typeof mkDrone !== 'function') return false; for (var i = 0; i < 3; i++) r.inv.push(mkDrone(null, Math.random() < .25 ? 2 : 1)); return true; }
  };
  var grantLater = function (item) { try { if (/^skin_/.test(item)) { var P0 = window.__ascend && window.__ascend.P(); if (!P0) return false; P0.skins = P0.skins || []; if (P0.skins.indexOf(item.slice(5)) < 0) P0.skins.push(item.slice(5)); return true; } var g = GRANT[item]; return g ? !!g() : false; } catch (e) { return false; } };
  // server check
  var verify = function (sku, token) {
    return fetch('/api/ascpay/play-verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId: sku, purchaseToken: token, packageName: PKG }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.__s = r.status; return j; }); })
      .catch(function () { return { ok: false, code: 'network' }; });
  };
  // prices from Google (shown in the confirm box)
  var PRICE = {};
  var loadPrices = function () { if (!canPlay()) return; window.getDigitalGoodsService('https://play.google.com/billing').then(function (svc) { return svc.getDetails(['phoenix', 'gem100', 'starter', 'drone', 'skin_m_striker', 'skin_m_samurai', 'skin_m_artillery', 'skin_m_sky', 'skin_m_origin'].map(SKU)); })
    .then(function (det) { (det || []).forEach(function (d) { if (d && d.price) { try { PRICE[ITEM(d.itemId)] = new Intl.NumberFormat(KO() ? 'ko-KR' : undefined, { style: 'currency', currency: d.price.currency }).format(Number(d.price.value)); } catch (e) { } } }); }).catch(function () { }); };
  setTimeout(loadPrices, 1500);
  // small dialog
  var box = function (html, btns) {
    return new Promise(function (res) {
      var o = document.createElement('div'); o.id = 'ascPayOv';
      o.style.cssText = 'position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:rgba(3,6,14,.78);font-family:"Noto Sans KR",sans-serif;padding:12px';
      o.innerHTML = '<div style="width:min(440px,94vw);max-height:92vh;overflow:auto;border-radius:14px;padding:16px 18px;background:linear-gradient(180deg,#121c32,#0a1020);border:1px solid rgba(255,209,102,.45);color:#e8f0ff;box-shadow:0 18px 50px rgba(0,0,0,.6)">' + html +
        '<div style="display:flex;gap:8px;margin-top:14px">' + btns.map(function (b, i) { return '<button data-i="' + i + '" style="flex:1;padding:11px 8px;border-radius:10px;font:800 14px \'Noto Sans KR\',sans-serif;cursor:pointer;' + (b.pri ? 'border:0;background:linear-gradient(180deg,#ffe08a,#e0b04a);color:#1a1204' : 'border:1px solid rgba(200,215,240,.3);background:rgba(10,16,30,.85);color:#cfe0ff') + '">' + b.l + '</button>'; }).join('') + '</div></div>';
      document.body.appendChild(o);
      [].forEach.call(o.querySelectorAll('button'), function (b) { b.onclick = function () { o.remove(); res(+b.getAttribute('data-i')); }; });
    });
  };
  var refundTxt = function () { return '<p style="font-size:12.5px;line-height:1.6;color:#aebbd6;margin:10px 0 0">' + L2('결제하면 바로 지급되는 디지털 상품입니다. 결제 후 7일 안에 쓰지 않은 상품은 구글 플레이에서 환불(청약 철회)을 요청할 수 있습니다. 지급된 상품을 쓰면 환불이 제한될 수 있습니다. 미성년자는 보호자 동의 없이 결제하면 취소할 수 있습니다.', 'Digital goods delivered right after payment. Unused items can be refunded through Google Play within 7 days. Refunds may be limited once an item is used.') + ' <a href="/game/ascend/terms.html" target="_blank" rel="noopener" style="color:#7df9ff">' + L2('유료 상품 이용 안내 · 환불 정책 · 판매자 정보', 'Paid items · refund policy · seller information') + '</a></p>'; };
  var busy = false;
  var buyApp = function (key, price) {
    var sku = SKU(key), res = null;
    return box('<b style="font-size:17px;color:#ffd166">' + nm(key) + '</b><div style="font:900 26px Rajdhani,\'Noto Sans KR\',sans-serif;margin-top:6px">' + (PRICE[key] || (window.ascPrice ? window.ascPrice(price) : ('₩' + Number(price || 0).toLocaleString()))) + '</div>' + refundTxt(),
      [{ l: L2('취소', 'Cancel') }, { l: L2('구글 플레이로 결제', 'Pay with Google Play'), pri: 1 }]).then(function (i) {
      if (i !== 1) return false;
      var req; try { req = new PaymentRequest([{ supportedMethods: 'https://play.google.com/billing', data: { sku: sku } }], { total: { label: 'Total', amount: { currency: 'KRW', value: '0' } } }); } catch (e) { say(L2('결제창을 열지 못했습니다', 'Could not open the payment sheet')); return false; }
      return req.show().then(function (r) {
        res = r; var token = r.details && r.details.purchaseToken;
        if (!token) { r.complete('fail').catch(function () { }); say(L2('결제 정보를 받지 못했습니다', 'No purchase information')); return false; }
        pend(function (a) { a.push({ sku: sku, token: token, t: Date.now() }); return a; });
        return verify(sku, token).then(function (j) {
          var ok = !!(j.ok && j.receipt);
          r.complete(ok ? 'success' : 'fail').catch(function () { });
          if (!ok) { say(j.code === 'PENDING' ? L2('결제가 아직 처리 중입니다. 완료되면 지급됩니다', 'Payment pending. It will arrive when complete') : j.code === 'not_configured' ? L2('결제 확인을 준비 중입니다. 다음 실행 때 자동으로 지급됩니다', 'Payment check is not ready. It will be delivered automatically later') : L2('결제 확인에 실패했습니다. 다음 실행 때 자동으로 다시 확인합니다', 'Could not confirm the payment. It will be checked again next launch')); return false; }
          pend(function (a) { return a.filter(function (p) { return p.token !== token; }); });
          if (claimed(j.receipt.orderId)) { say(L2('이미 지급된 구매입니다', 'This purchase was already delivered')); return false; }
          claim(j.receipt); return true;
        });
      }).catch(function (e) { if (res) res.complete('fail').catch(function () { }); say(e && e.name === 'AbortError' ? L2('결제를 취소했습니다', 'Payment cancelled') : L2('결제창을 열지 못했습니다', 'Could not open the payment sheet')); return false; });
    });
  };
  window.ASCEND_PAY = {
    app: isApp, ready: canPlay,
    buy: function (key, price) {
      if (busy) return Promise.resolve(false);
      if (canPlay()) { busy = true; return buyApp(key, price).then(function (v) { busy = false; return v; }, function () { busy = false; return false; }); }
      try { var A = window.HKAccount; if (A && A.user && window.__adm && window.__adm(A.user)) { say(L2('(관리자 시험 지급)', '(admin test grant)')); return Promise.resolve(true); } } catch (e) { }
      return box('<b style="font-size:17px;color:#ffd166">' + nm(key) + ' · ' + (window.ascPrice ? window.ascPrice(price) : ('₩' + Number(price || 0).toLocaleString())) + '</b><p style="font-size:14px;line-height:1.6;margin:8px 0 0">' + (isApp() ? L2('이 기기에서는 앱 결제를 쓸 수 없습니다. 구글 플레이 스토어에서 앱을 최신으로 업데이트해 주세요.', 'In-app payment is not available on this device. Please update the app from Google Play.') : L2('구매는 ASCEND 앱(구글 플레이)에서 할 수 있습니다. 같은 계정으로 로그인하면 기록이 이어집니다.', 'Purchases are made in the ASCEND app on Google Play. Log in with the same account to keep your progress.')) + '</p>',
        [{ l: L2('닫기', 'Close') }, { l: L2('구글 플레이 열기', 'Open Google Play'), pri: 1 }]).then(function (i) { if (i === 1) try { window.open(STORE, '_blank'); } catch (e) { } return false; });
    }
  };
  // recovery: purchases paid but not confirmed (pending list + unconsumed purchases Google still holds)
  setTimeout(function () {
    if (!canPlay()) return;
    var list = pend();
    window.getDigitalGoodsService('https://play.google.com/billing').then(function (svc) { return svc.listPurchases(); }).catch(function () { return []; }).then(function (ex) {
      (ex || []).forEach(function (p) { if (p.purchaseToken && !list.some(function (x) { return x.token === p.purchaseToken; })) list.push({ sku: p.itemId, token: p.purchaseToken }); });
      return list.reduce(function (pr, p) { return pr.then(function () { return verify(p.sku, p.token).then(function (j) {
        if (!(j.ok && j.receipt)) return; pend(function (a) { return a.filter(function (x) { return x.token !== p.token; }); });
        if (claimed(j.receipt.orderId)) return;
        if (grantLater(j.receipt.item)) { claim(j.receipt); say(L2('결제한 상품이 지급되었습니다: ', 'Purchase delivered: ') + nm(j.receipt.item)); try { render(); } catch (e) { } }
      }); }); }, Promise.resolve());
    });
  }, 4000);
})();
