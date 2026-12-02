/* 조선좀비 웹 결제 승인 (Cloudflare Pages Functions)
   POST /api/kzpay/confirm  { paymentKey, orderId, amount, item }
   SEC2(12-02) 시험 결제 경로 차단:
   - 실서버: 환경변수 TOSS_SECRET_KEY 가 실결제 키(live_)이고 KZPAY_HMAC 이 있어야만 승인한다. 없으면 503 not_configured (시험 키 대체 없음).
   - 시험 키(test_)는 localhost 에서 돌린 서버이거나, 관리자(메일 해시 목록) 로그인 토큰을 붙인 요청에서만 쓴다. 시험 영수증에는 test:1 이 붙고 게임은 실서버에서 시험 영수증을 지급하지 않는다.
   - 가격은 서버 표(PRICES)로 다시 확인(브라우저 금액을 믿지 않음). 토스 승인 응답의 상태(DONE)·금액·주문번호가 맞아야만 서명 영수증을 준다.
   - 이미 승인된 결제(ALREADY_PROCESSED_PAYMENT)는 토스에서 결제를 다시 조회해 같은 확인을 거친다. */
const PROJECT = 'hankukin-play';
const PRICES = { jade300: [500, '옥 주머니 (옥 300)'], jade1k: [990, '옥 상자 (옥 1,000)'], starter: [990, '신규 스타트팩'], pass: [990, '황금 패스'], mbow: [4900, '신화 활 · 천궁'], mbowl: [990, '신화 활 · 천궁 (출시 기념)'],
  /* ECO1-pay(12-03) 가격표 추천안 — 웹 결제도 같은 값(게임은 옛 상품을 더 팔지 않음) */ starter2: [1900, '초심자 세트'], month: [3300, '월정액'], pass2: [4900, '황금 패스'], mythw: [4900, '신화 무기'], mytha: [4900, '신화 방어구'], j1900: [1900, '옥 2,000'], j4900: [4900, '옥 5,500'], j9900: [9900, '옥 12,000'], j29900: [29900, '옥 40,000'] };
const ITEM_OUT = { mbowl: 'mbowL', mythw: 'mythW', mytha: 'mythA' };
const ADMIN_H = ['1e0c8a2cfea8762da8a66aa642bd97ee25ffc1fbe7c68ebe066178b99e9b7e17'];
const J = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const enc = s => new TextEncoder().encode(s);
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const b64uDec = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
async function hmac(key, msg) { const k = await crypto.subtle.importKey('raw', enc(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc(msg))); }
const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', enc(String(s).toLowerCase())));
let JWKS = null;
async function verifyIdToken(tok) {
  const p = String(tok || '').split('.'); if (p.length !== 3) throw new Error('BAD_TOKEN');
  const head = JSON.parse(new TextDecoder().decode(b64uDec(p[0]))), body = JSON.parse(new TextDecoder().decode(b64uDec(p[1])));
  const now = Math.floor(Date.now() / 1000);
  if (head.alg !== 'RS256' || body.aud !== PROJECT || body.iss !== 'https://securetoken.google.com/' + PROJECT || !body.sub || body.exp < now || body.iat > now + 300) throw new Error('BAD_TOKEN');
  if (!JWKS || JWKS.exp < Date.now()) { const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'); JWKS = { keys: (await r.json()).keys || [], exp: Date.now() + 3600e3 }; }
  const jwk = JWKS.keys.find(k => k.kid === head.kid); if (!jwk) throw new Error('BAD_TOKEN');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uDec(p[2]), enc(p[0] + '.' + p[1])))) throw new Error('BAD_TOKEN');
  return body;
}
async function isAdminReq(request) {
  try { const u = await verifyIdToken((request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')); return !!(u.email && u.email_verified && ADMIN_H.includes(await sha256(u.email))); } catch (e) { return false; }
}
const isLocal = request => { try { return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(new URL(request.url).hostname); } catch (e) { return false; } };
export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch (e) { return J({ ok: false, code: 'BAD_JSON' }, 400); }
  const { paymentKey, orderId } = b || {}; const amount = Number(b && b.amount); const item = String((b && b.item) || '').toLowerCase();
  const P = PRICES[item];
  if (!P || typeof paymentKey !== 'string' || paymentKey.length < 6 || paymentKey.length > 200 || !/^kz-[a-z0-9]+-[A-Za-z0-9_-]{6,40}$/.test(orderId || '')) return J({ ok: false, code: 'BAD_REQ' }, 400);
  if (amount !== P[0]) return J({ ok: false, code: 'BAD_AMOUNT' }, 400);
  if (orderId.split('-')[1] !== item) return J({ ok: false, code: 'ITEM_MISMATCH' }, 400);
  const sk = String(env.TOSS_SECRET_KEY || ''), live = /^live_sk_/.test(sk);
  if (!env.KZPAY_HMAC || !sk) return J({ ok: false, code: 'not_configured' }, 503);
  if (!live && !(isLocal(request) || await isAdminReq(request))) return J({ ok: false, code: 'not_configured' }, 503);   /* 시험 키는 localhost·관리자만 */
  const H = { Authorization: 'Basic ' + btoa(sk + ':'), 'Content-Type': 'application/json' };
  const r = await fetch('https://api.tosspayments.com/v1/payments/confirm', { method: 'POST', headers: Object.assign({ 'Idempotency-Key': orderId }, H), body: JSON.stringify({ paymentKey, orderId, amount }) });
  let t = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (t.code !== 'ALREADY_PROCESSED_PAYMENT') return J({ ok: false, code: t.code || 'CONFIRM_FAIL', message: t.message || '' }, 400);
    const g = await fetch('https://api.tosspayments.com/v1/payments/' + encodeURIComponent(paymentKey), { headers: H });
    t = await g.json().catch(() => ({})); if (!g.ok) return J({ ok: false, code: 'LOOKUP_FAIL' }, 400);
  }
  if (t.status !== 'DONE' || Number(t.totalAmount) !== P[0] || t.orderId !== orderId || (t.currency && t.currency !== 'KRW')) return J({ ok: false, code: 'NOT_PAID' }, 400);
  const at = Date.now(), it = ITEM_OUT[item] || item, test = live ? 0 : 1;
  const sig = await hmac(env.KZPAY_HMAC, [orderId, it, P[0], at, test].join('|'));
  return J({ ok: true, live, receipt: { orderId, item: it, amount: P[0], at, method: t.method || '', test, sig } });
}
export const onRequestGet = ({ env }) => J({ ok: true, service: 'kzpay', live: /^live_sk_/.test(String(env.TOSS_SECRET_KEY || '')) });
