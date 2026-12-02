/* ASCEND 앱(구글 플레이) 결제 확인 (Cloudflare Pages Functions)
   POST /api/ascpay/play-verify  { productId, purchaseToken, packageName }
   - 비밀 환경변수: GP_SA_JSON (구글 서비스 계정 키 JSON, 조선좀비와 같은 계정), KZPAY_HMAC (영수증 서명 키, 같은 값 재사용). 없으면 503 not_configured.
   - Google Play Developer API 로 구매를 확인(purchaseState 0)하고 소모(consume)한 뒤 서명 영수증을 돌려준다.
   - 가격과 상품은 서버 표(PRODUCTS)로만 정한다. 게임은 영수증의 주문번호마다 한 번만 지급한다.
   - 같은 구매를 다시 확인하면(이미 소모됨) again:true 와 같은 주문번호를 돌려준다. */
const PKG = 'com.hankukin.ascend';
const PRODUCTS = {
  asc_phoenix: ['phoenix', 1000], asc_gem100: ['gem100', 1000], asc_starter: ['starter', 3900], asc_drone: ['drone', 1000],
  asc_skin_m_striker: ['skin_m_striker', 1000], asc_skin_m_samurai: ['skin_m_samurai', 1000], asc_skin_m_artillery: ['skin_m_artillery', 1000],
  asc_skin_m_sky: ['skin_m_sky', 1000], asc_skin_m_origin: ['skin_m_origin', 1000]
};
const J = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const enc = s => new TextEncoder().encode(s);
const b64u = buf => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const b64uStr = str => b64u(enc(str));
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', enc(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, enc(msg));
  return [...new Uint8Array(s)].map(b => b.toString(16).padStart(2, '0')).join('');
}
let TOK = null;
async function accessToken(sa) {
  if (TOK && TOK.exp > Date.now() + 60000) return TOK.v;
  const now = Math.floor(Date.now() / 1000);
  const head = b64uStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64uStr(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const pem = String(sa.private_key || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc(head + '.' + claim));
  const jwt = head + '.' + claim + '.' + b64u(sig);
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + jwt });
  const t = await r.json().catch(() => ({}));
  if (!r.ok || !t.access_token) throw new Error('TOKEN_FAIL');
  TOK = { v: t.access_token, exp: Date.now() + (t.expires_in || 3600) * 1000 };
  return TOK.v;
}
export async function onRequestPost({ request, env }) {
  if (!env.GP_SA_JSON || !env.KZPAY_HMAC) return J({ ok: false, code: 'not_configured' }, 503);
  let b; try { b = await request.json(); } catch (e) { return J({ ok: false, code: 'BAD_JSON' }, 400); }
  const productId = b && b.productId, token = b && b.purchaseToken, pkg = (b && b.packageName) || PKG;
  const P = PRODUCTS[productId];
  if (!P || pkg !== PKG || typeof token !== 'string' || token.length < 10 || token.length > 2048) return J({ ok: false, code: 'BAD_REQ' }, 400);
  let sa; try { sa = JSON.parse(env.GP_SA_JSON); } catch (e) { return J({ ok: false, code: 'not_configured' }, 503); }
  let at; try { at = await accessToken(sa); } catch (e) { return J({ ok: false, code: 'AUTH_FAIL' }, 502); }
  const base = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + PKG + '/purchases/products/' + encodeURIComponent(productId) + '/tokens/' + encodeURIComponent(token);
  const r = await fetch(base, { headers: { Authorization: 'Bearer ' + at } });
  const p = await r.json().catch(() => ({}));
  if (!r.ok) return J({ ok: false, code: r.status === 404 || r.status === 400 ? 'NOT_FOUND' : r.status === 401 || r.status === 403 ? 'NO_PERMISSION' : 'VERIFY_FAIL', status: r.status }, 400);
  if (p.purchaseState !== 0) return J({ ok: false, code: p.purchaseState === 2 ? 'PENDING' : 'NOT_PURCHASED' }, 400);
  let again = false;
  if (p.consumptionState === 1) again = true;
  else {
    const c = await fetch(base + ':consume', { method: 'POST', headers: { Authorization: 'Bearer ' + at } });
    if (!c.ok) return J({ ok: false, code: 'CONSUME_FAIL' }, 502);
  }
  const orderId = 'gp-' + (p.orderId || token.slice(0, 40)), item = P[0], amount = P[1], ts = Date.now();
  const sig = await hmac(env.KZPAY_HMAC, ['asc', orderId, item, amount, ts].join('|'));
  return J({ ok: true, live: p.purchaseType !== 0, again, receipt: { orderId, item, amount, at: ts, method: 'play', sig } });
}
export const onRequestGet = ({ env }) => J({ ok: true, service: 'ascpay-play', configured: !!(env.GP_SA_JSON && env.KZPAY_HMAC), products: Object.keys(PRODUCTS) });
